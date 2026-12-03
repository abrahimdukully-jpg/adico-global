-- Register Fouani Brothers as ADICo's first supplier partner in Liberia.
-- Keep ownership metadata in private tables so retailers/customers cannot see supplier identities.
create table if not exists public.supplier_partners (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  status text not null default 'invitation_pending' check (status in ('invitation_pending','application_received','approved','inactive')),
  linked_user_id uuid unique references auth.users(id) on delete set null,
  invitation_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_name,country_code)
);
create table if not exists public.supplier_product_ownership (
  product_id uuid primary key references public.products(id) on delete cascade,
  supplier_partner_id uuid not null references public.supplier_partners(id) on delete restrict,
  created_at timestamptz not null default now()
);
alter table public.supplier_partners enable row level security;
alter table public.supplier_product_ownership enable row level security;
revoke all on public.supplier_partners, public.supplier_product_ownership from anon, public;
grant select on public.supplier_partners, public.supplier_product_ownership to authenticated;
create policy "admins manage supplier partners" on public.supplier_partners for all to authenticated using (public.current_role()='admin') with check (public.current_role()='admin');
create policy "linked suppliers read own partner record" on public.supplier_partners for select to authenticated using (linked_user_id=(select auth.uid()));
create policy "admins manage supplier product ownership" on public.supplier_product_ownership for all to authenticated using (public.current_role()='admin') with check (public.current_role()='admin');
create policy "suppliers read own product ownership" on public.supplier_product_ownership for select to authenticated using (exists(select 1 from public.supplier_partners sp where sp.id=supplier_partner_id and sp.linked_user_id=(select auth.uid())));
insert into public.supplier_partners(company_name,country_code,status) values ('Fouani Brothers','LR','invitation_pending') on conflict (company_name,country_code) do nothing;
insert into public.supplier_product_ownership(product_id,supplier_partner_id)
select p.id,sp.id from public.products p cross join public.supplier_partners sp
where sp.company_name='Fouani Brothers' and sp.country_code='LR' and 'LR'=any(p.available_countries)
on conflict (product_id) do nothing;
-- Extend supplier approval so the exact company/country application links the partner account.
create or replace function private.review_supplier_application(p_application_id uuid,p_decision text,p_admin_notes text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_app public.supplier_applications%rowtype;
begin
  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'::public.account_role) then raise exception 'Administrator access required'; end if;
  if p_decision not in ('under_review','approved','rejected') then raise exception 'Invalid supplier application decision'; end if;
  select * into v_app from public.supplier_applications where id=p_application_id for update;
  if not found then raise exception 'Supplier application not found'; end if;
  if v_app.status in ('approved','rejected') then raise exception 'This supplier application has already been finalised'; end if;
  if p_decision='approved' then
    update public.profiles set role='supplier'::public.account_role,country_code=v_app.country_code where id=v_app.user_id;
    if not found then raise exception 'Applicant profile not found'; end if;
    update public.supplier_partners set linked_user_id=v_app.user_id,status='approved',updated_at=now()
      where lower(trim(company_name))=lower(trim(v_app.company_name)) and country_code=v_app.country_code
      and (linked_user_id is null or linked_user_id=v_app.user_id);
  elsif p_decision='under_review' then
    update public.supplier_partners set status='application_received',updated_at=now()
      where lower(trim(company_name))=lower(trim(v_app.company_name)) and country_code=v_app.country_code and linked_user_id is null;
  end if;
  update public.supplier_applications set status=p_decision,admin_notes=nullif(left(trim(coalesce(p_admin_notes,'')),2000),''),reviewed_by=(select auth.uid()),reviewed_at=now(),updated_at=now() where id=p_application_id;
end;
$$;
revoke all on function private.review_supplier_application(uuid,text,text) from public, anon;
grant execute on function private.review_supplier_application(uuid,text,text) to authenticated;
