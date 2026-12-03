-- ADICo Global: local-only supplier fulfilment and identity separation.
-- Suppliers and retailers receive no cross-party identity access. ADICo administrators
-- and country-scoped regional representatives retain operational visibility.

drop policy if exists "profiles regional rep local read" on public.profiles;
create policy "profiles regional rep local read"
on public.profiles for select to authenticated
using (
  public.current_role() = 'regional_rep'
  and country_code is not null
  and exists (
    select 1 from public.profiles me
    where me.id = (select auth.uid())
      and me.role = 'regional_rep'
      and upper(trim(me.country_code)) = upper(trim(profiles.country_code))
  )
);

drop policy if exists "retailer applications regional rep local read" on public.retailer_applications;
create policy "retailer applications regional rep local read"
on public.retailer_applications for select to authenticated
using (
  public.current_role() = 'regional_rep'
  and exists (
    select 1
    from public.profiles applicant
    join public.profiles me on me.id = (select auth.uid())
    where applicant.id = retailer_applications.user_id
      and applicant.role = 'retailer'
      and applicant.country_code is not null
      and upper(trim(applicant.country_code)) = upper(trim(me.country_code))
  )
);

drop policy if exists "supplier submissions regional rep local read" on public.supplier_product_submissions;
create policy "supplier submissions regional rep local read"
on public.supplier_product_submissions for select to authenticated
using (
  public.current_role() = 'regional_rep'
  and supplier_country_code is not null
  and exists (
    select 1 from public.profiles me
    where me.id = (select auth.uid())
      and me.role = 'regional_rep'
      and upper(trim(me.country_code)) = upper(trim(supplier_product_submissions.supplier_country_code))
  )
);

drop policy if exists "supplier interest regional rep local read" on public.supplier_interest_requests;
create policy "supplier interest regional rep local read"
on public.supplier_interest_requests for select to authenticated
using (
  public.current_role() = 'regional_rep'
  and upper(trim(country_code)) = (
    select upper(trim(me.country_code))
    from public.profiles me
    where me.id = (select auth.uid()) and me.role = 'regional_rep'
  )
);

drop policy if exists "retailer interest regional rep local read" on public.retailer_interest_requests;
create policy "retailer interest regional rep local read"
on public.retailer_interest_requests for select to authenticated
using (
  public.current_role() = 'regional_rep'
  and upper(trim(country_code)) = (
    select upper(trim(me.country_code))
    from public.profiles me
    where me.id = (select auth.uid()) and me.role = 'regional_rep'
  )
);

drop policy if exists "Regional reps read local supplier submission images" on storage.objects;
create policy "Regional reps read local supplier submission images"
on storage.objects for select to authenticated
using (
  bucket_id = 'supplier-submissions'
  and exists (
    select 1
    from public.profiles supplier
    join public.profiles me on me.id = (select auth.uid())
    where supplier.id::text = (storage.foldername(name))[1]
      and supplier.role = 'supplier'
      and me.role = 'regional_rep'
      and supplier.country_code is not null
      and upper(trim(supplier.country_code)) = upper(trim(me.country_code))
  )
);

create or replace function public.admin_receive_stock(
  p_product_id uuid,
  p_location_id uuid,
  p_quantity integer,
  p_reference text default null,
  p_notes text default null
) returns uuid
language plpgsql security definer set search_path=public,auth as $$
declare
  v_id uuid;
  v_markets text[];
  v_location_country text;
begin
  if auth.uid() is null or public.current_role() <> 'admin' then
    raise exception 'Administrator access required';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Quantity must be greater than zero';
  end if;
  select available_countries into v_markets
  from public.products where id = p_product_id and active = true for update;
  if not found then raise exception 'Active product not found'; end if;
  if coalesce(cardinality(v_markets), 0) = 0 then
    raise exception 'Product market is not configured; ADICo must assign its approved country before receiving stock';
  end if;
  select upper(trim(country)) into v_location_country
  from public.inventory_locations where id = p_location_id for update;
  if not found then raise exception 'Inventory location not found'; end if;
  if not (v_markets @> array[v_location_country]) then
    raise exception 'Stock must be received in a warehouse within the product''s approved country';
  end if;
  insert into public.stock_movements(product_id,location_id,movement_type,quantity,reference,notes,created_by)
  values(p_product_id,p_location_id,'receipt',p_quantity,
    nullif(left(trim(coalesce(p_reference,'')),120),''),
    nullif(left(trim(coalesce(p_notes,'')),1000),''),auth.uid())
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.enforce_local_consignment_allocation()
returns trigger
language plpgsql security definer set search_path=public,auth as $$
declare
  v_retailer_country text;
  v_location_country text;
  v_markets text[];
begin
  select upper(trim(country_code)) into v_retailer_country
  from public.profiles
  where id = new.retailer_user_id and role = 'retailer';

  if v_retailer_country is null or v_retailer_country !~ '^[A-Z]{2}$' then
    raise exception 'Retailer must have an ADICo-verified country before receiving stock';
  end if;

  if not exists (
    select 1 from public.retailer_applications
    where user_id = new.retailer_user_id and status = 'approved'
  ) then
    raise exception 'Only ADICo-approved retailers may receive consignment stock';
  end if;

  select upper(trim(country)), true into v_location_country, found
  from public.inventory_locations where id = new.location_id;
  if not found then raise exception 'Inventory location not found'; end if;

  select available_countries into v_markets
  from public.products where id = new.product_id and active = true;
  if not found then raise exception 'Active product not found'; end if;

  if coalesce(cardinality(v_markets), 0) = 0
     or not (v_markets @> array[v_retailer_country])
     or v_location_country <> v_retailer_country then
    raise exception 'Cross-country supply is prohibited: product, retailer and warehouse must all be in the same approved country';
  end if;

  return new;
end $$;

drop trigger if exists enforce_local_consignment_allocation on public.consignment_allocations;
create trigger enforce_local_consignment_allocation
before insert or update of retailer_user_id, product_id, location_id
on public.consignment_allocations
for each row execute function public.enforce_local_consignment_allocation();

create or replace function public.admin_allocate_stock(
  p_retailer_user_id uuid,
  p_product_id uuid,
  p_location_id uuid,
  p_quantity integer
) returns uuid
language plpgsql security definer set search_path=public,auth as $$
declare
  v_on_hand bigint;
  v_reserved bigint;
  v_id uuid;
  v_retailer_country text;
  v_location_country text;
  v_markets text[];
begin
  if auth.uid() is null or public.current_role() <> 'admin' then
    raise exception 'Administrator access required';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Quantity must be greater than zero';
  end if;

  select upper(trim(country_code)) into v_retailer_country
  from public.profiles
  where id = p_retailer_user_id and role = 'retailer';
  if v_retailer_country is null or v_retailer_country !~ '^[A-Z]{2}$' then
    raise exception 'Retailer must have an ADICo-verified country before receiving stock';
  end if;
  if not exists (
    select 1 from public.retailer_applications
    where user_id = p_retailer_user_id and status = 'approved'
  ) then
    raise exception 'Retailer must have an approved application and retailer account';
  end if;

  select upper(trim(country)) into v_location_country
  from public.inventory_locations where id = p_location_id for update;
  if not found then raise exception 'Inventory location not found'; end if;
  if v_location_country <> v_retailer_country then
    raise exception 'Retailer and warehouse must be in the same country';
  end if;

  select available_countries into v_markets
  from public.products where id = p_product_id and active = true for update;
  if not found then raise exception 'Active product not found'; end if;
  if coalesce(cardinality(v_markets), 0) = 0
     or not (v_markets @> array[v_retailer_country]) then
    raise exception 'This product is not approved for the retailer''s country';
  end if;

  select coalesce(sum(case
    when movement_type in ('receipt','return') then quantity
    when movement_type in ('dispatch','sale','damage') then -quantity
    when movement_type='adjustment' then quantity else 0 end),0)
  into v_on_hand
  from public.stock_movements
  where product_id=p_product_id and location_id=p_location_id;

  select coalesce(sum(quantity_allocated-quantity_dispatched),0)
  into v_reserved
  from public.consignment_allocations
  where product_id=p_product_id and location_id=p_location_id and status<>'cancelled';

  if p_quantity > v_on_hand-v_reserved then
    raise exception 'Insufficient available stock. Available: %',greatest(v_on_hand-v_reserved,0);
  end if;

  insert into public.consignment_allocations(
    retailer_user_id,product_id,location_id,quantity_allocated,created_by,status
  ) values (
    p_retailer_user_id,p_product_id,p_location_id,p_quantity,auth.uid(),'created'
  ) returning id into v_id;

  insert into public.stock_movements(
    product_id,location_id,movement_type,quantity,reference,created_by
  ) values (
    p_product_id,p_location_id,'allocation',p_quantity,'Consignment allocation '||v_id::text,auth.uid()
  );
  return v_id;
end $$;

revoke all on function public.admin_receive_stock(uuid,uuid,integer,text,text) from public,anon;
revoke all on function public.admin_allocate_stock(uuid,uuid,uuid,integer) from public,anon;
revoke all on function public.enforce_local_consignment_allocation() from public,anon,authenticated;
grant execute on function public.admin_receive_stock(uuid,uuid,integer,text,text) to authenticated;
grant execute on function public.admin_allocate_stock(uuid,uuid,uuid,integer) to authenticated;
notify pgrst, 'reload schema';
