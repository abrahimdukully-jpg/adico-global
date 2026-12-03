-- Supplier onboarding: applicants register with Supabase Auth, then ADICo
-- reviews and activates the account. Applicant metadata is used only to create
-- a pending application; it never grants a supplier role.
create table if not exists public.supplier_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  company_name text not null check (char_length(trim(company_name)) between 2 and 180),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  supplier_type text not null check (supplier_type in ('manufacturer','wholesaler','distributor','trading_company','other')),
  contact_name text not null check (char_length(trim(contact_name)) between 2 and 120),
  email text,
  phone text,
  consent_to_contact boolean not null default false,
  consented_at timestamptz,
  website text,
  status text not null default 'pending' check (status in ('pending','under_review','approved','rejected')),
  admin_notes text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.supplier_applications enable row level security;
revoke all on public.supplier_applications from anon, public;
grant select, insert on public.supplier_applications to authenticated;
create policy "supplier applicants read own application" on public.supplier_applications for select to authenticated using (user_id = (select auth.uid()));
create policy "supplier applicants create own application" on public.supplier_applications for insert to authenticated with check (user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);
create policy "admins read supplier applications" on public.supplier_applications for select to authenticated using (public.current_role() = 'admin');
create policy "regional reps read local supplier applications" on public.supplier_applications for select to authenticated using (private.is_regional_rep_in_country(country_code));

create or replace function private.capture_supplier_signup_application()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_country text := upper(trim(coalesce(v_meta->>'supplier_country_code','')));
  v_company text := trim(coalesce(v_meta->>'supplier_company_name',''));
  v_contact text := trim(coalesce(v_meta->>'full_name',''));
  v_type text := trim(coalesce(v_meta->>'supplier_type',''));
  v_website text := trim(coalesce(v_meta->>'supplier_website',''));
begin
  if v_meta->>'account_type' <> 'supplier' then return new; end if;
  if v_country !~ '^[A-Z]{2}$' or char_length(v_company) < 2 or char_length(v_company) > 180
     or char_length(v_contact) < 2 or char_length(v_contact) > 120
     or v_type not in ('manufacturer','wholesaler','distributor','trading_company','other')
     or (v_website <> '' and v_website !~* '^https?://') or v_meta->>'supplier_consent' <> 'true' then
    raise exception 'Supplier registration details are invalid';
  end if;
  insert into public.supplier_applications(user_id,company_name,country_code,supplier_type,contact_name,email,phone,website,consent_to_contact,consented_at)
  values (new.id,v_company,v_country,v_type,v_contact,lower(new.email),
    nullif(left(trim(coalesce(v_meta->>'supplier_phone','')),60),''),
    nullif(left(v_website,300),''),true,now()) on conflict (user_id) do nothing;
  return new;
end;
$$;
revoke all on function private.capture_supplier_signup_application() from public, anon, authenticated;
drop trigger if exists on_auth_supplier_signup_application on auth.users;
create trigger on_auth_supplier_signup_application after insert on auth.users
for each row execute function private.capture_supplier_signup_application();

create or replace function private.review_supplier_application(p_application_id uuid,p_decision text,p_admin_notes text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_app public.supplier_applications%rowtype;
begin
  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'::public.account_role) then
    raise exception 'Administrator access required';
  end if;
  if p_decision not in ('under_review','approved','rejected') then raise exception 'Invalid supplier application decision'; end if;
  select * into v_app from public.supplier_applications where id=p_application_id for update;
  if not found then raise exception 'Supplier application not found'; end if;
  if v_app.status in ('approved','rejected') then raise exception 'This supplier application has already been finalised'; end if;
  if p_decision='approved' then
    update public.profiles set role='supplier'::public.account_role,country_code=v_app.country_code where id=v_app.user_id;
    if not found then raise exception 'Applicant profile not found'; end if;
  end if;
  update public.supplier_applications set status=p_decision,admin_notes=nullif(left(trim(coalesce(p_admin_notes,'')),2000),''),reviewed_by=(select auth.uid()),reviewed_at=now(),updated_at=now() where id=p_application_id;
end;
$$;
revoke all on function private.review_supplier_application(uuid,text,text) from public, anon;
grant execute on function private.review_supplier_application(uuid,text,text) to authenticated;
create or replace function public.admin_review_supplier_application(p_application_id uuid,p_decision text,p_admin_notes text default null)
returns void language sql security invoker set search_path = '' as $$
  select private.review_supplier_application(p_application_id,p_decision,p_admin_notes);
$$;
revoke all on function public.admin_review_supplier_application(uuid,text,text) from public, anon;
grant execute on function public.admin_review_supplier_application(uuid,text,text) to authenticated;
