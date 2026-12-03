-- Avoid recursive RLS evaluation while granting regional representatives
-- read access to identities and records in their own assigned country.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_regional_rep_in_country(p_country_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles me
    where me.id = (select auth.uid())
      and me.role = 'regional_rep'::public.account_role
      and me.country_code is not null
      and upper(trim(me.country_code)) = upper(trim(p_country_code))
  );
$$;

revoke all on function private.is_regional_rep_in_country(text) from public, anon;
grant execute on function private.is_regional_rep_in_country(text) to authenticated;

drop policy if exists "profiles regional rep local read" on public.profiles;
create policy "profiles regional rep local read"
on public.profiles for select to authenticated
using (private.is_regional_rep_in_country(country_code));

drop policy if exists "retailer applications regional rep local read" on public.retailer_applications;
create policy "retailer applications regional rep local read"
on public.retailer_applications for select to authenticated
using (
  exists (
    select 1 from public.profiles applicant
    where applicant.id = retailer_applications.user_id
      and applicant.role = 'retailer'::public.account_role
      and private.is_regional_rep_in_country(applicant.country_code)
  )
);

drop policy if exists "supplier submissions regional rep local read" on public.supplier_product_submissions;
create policy "supplier submissions regional rep local read"
on public.supplier_product_submissions for select to authenticated
using (private.is_regional_rep_in_country(supplier_country_code));

drop policy if exists "supplier interest regional rep local read" on public.supplier_interest_requests;
create policy "supplier interest regional rep local read"
on public.supplier_interest_requests for select to authenticated
using (private.is_regional_rep_in_country(country_code));

drop policy if exists "retailer interest regional rep local read" on public.retailer_interest_requests;
create policy "retailer interest regional rep local read"
on public.retailer_interest_requests for select to authenticated
using (private.is_regional_rep_in_country(country_code));

drop policy if exists "Regional reps read local supplier submission images" on storage.objects;
create policy "Regional reps read local supplier submission images"
on storage.objects for select to authenticated
using (
  bucket_id = 'supplier-submissions'
  and exists (
    select 1
    from public.profiles supplier
    where supplier.id::text = (storage.foldername(name))[1]
      and supplier.role = 'supplier'::public.account_role
      and private.is_regional_rep_in_country(supplier.country_code)
  )
);
