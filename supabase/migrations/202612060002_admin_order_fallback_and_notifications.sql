create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references public.profiles(id) on delete cascade,
  notification_type text not null,
  title text not null,
  message text not null,
  related_order_id uuid references public.supply_orders(id) on delete cascade,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists admin_notifications_recipient_created_idx
  on public.admin_notifications(recipient_user_id, created_at desc);
alter table public.admin_notifications enable row level security;
drop policy if exists "Admins read own notifications" on public.admin_notifications;
create policy "Admins read own notifications" on public.admin_notifications
  for select to authenticated
  using (recipient_user_id = auth.uid() and public.current_role() = 'admin');
drop policy if exists "Admins update own notifications" on public.admin_notifications;
create policy "Admins update own notifications" on public.admin_notifications
  for update to authenticated
  using (recipient_user_id = auth.uid() and public.current_role() = 'admin')
  with check (recipient_user_id = auth.uid() and public.current_role() = 'admin');
revoke all on public.admin_notifications from anon, public;
grant select, update on public.admin_notifications to authenticated;

create or replace function public.notify_admins_new_supply_order()
returns trigger language plpgsql security definer set search_path to 'public','auth' as $$
declare v_product text;
begin
  select name into v_product from public.products where id = new.product_id;
  insert into public.admin_notifications(recipient_user_id, notification_type, title, message, related_order_id)
  select id, 'new_supply_order', 'New retailer order: ' || new.order_reference,
    'A retailer submitted an order in ' || coalesce(new.country_code,'an unassigned market') ||
    ' for ' || coalesce(v_product,'a product') || ' (quantity ' || new.quantity::text || ').', new.id
  from public.profiles where role = 'admin';
  return new;
end $$;
drop trigger if exists supply_order_notify_admins on public.supply_orders;
create trigger supply_order_notify_admins after insert on public.supply_orders
for each row execute function public.notify_admins_new_supply_order();

create or replace function public.retailer_place_supply_order(p_product_id uuid, p_quantity integer)
returns uuid language plpgsql security definer set search_path to 'public','auth' as $$
declare v_country text; v_rep uuid; v_supplier uuid; v_price numeric; v_currency text; v_order uuid; v_ref text;
begin
 if auth.uid() is null or public.current_role()<>'retailer' then raise exception 'Approved retailer access required'; end if;
 if p_quantity is null or p_quantity<1 or p_quantity>100000 then raise exception 'Invalid quantity'; end if;
 select upper(country_code) into v_country from public.profiles where id=auth.uid();
 if v_country is null then raise exception 'Your local market is not verified'; end if;
 if not exists(select 1 from public.retailer_applications where user_id=auth.uid() and status='approved') then raise exception 'Retailer application is not approved'; end if;
 select id into v_rep from public.profiles where role='regional_rep' and upper(country_code)=v_country order by created_at limit 1;
 select spo.supplier_partner_id into v_supplier from public.supplier_product_ownership spo
 join public.supplier_partners sp on sp.id=spo.supplier_partner_id
 where spo.product_id=p_product_id and sp.country_code=v_country and sp.status='approved' limit 1;
 if v_supplier is null then raise exception 'No approved local supplier is linked to this product'; end if;
 select retail_price,currency_code into v_price,v_currency from public.product_retail_prices where product_id=p_product_id limit 1;
 if v_price is null then raise exception 'Product price is not yet available'; end if;
 if not exists(select 1 from public.products where id=p_product_id and is_active=true and v_country=any(available_countries)) then raise exception 'Product is not available in your local market'; end if;
 v_ref='AD-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
 insert into public.supply_orders(order_reference,retailer_user_id,country_code,regional_rep_user_id,supplier_partner_id,product_id,quantity,unit_price,currency_code)
 values(v_ref,auth.uid(),v_country,v_rep,v_supplier,p_product_id,p_quantity,v_price,v_currency) returning id into v_order;
 return v_order;
end $$;

create or replace function public.regional_review_supply_order(p_order_id uuid, p_approve boolean, p_notes text default null)
returns void language plpgsql security definer set search_path to 'public','auth' as $$
declare v_role text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 v_role := public.current_role();
 if v_role='regional_rep' then
  update public.supply_orders set status=case when p_approve then 'approved_for_supplier' else 'rejected' end,
   regional_notes=nullif(left(trim(coalesce(p_notes,'')),1000),''), reviewed_by=auth.uid(),reviewer_role='regional_rep',
   approved_at=case when p_approve then now() else null end,updated_at=now()
  where id=p_order_id and regional_rep_user_id=auth.uid() and status='pending_regional_approval';
 elsif v_role='admin' then
  update public.supply_orders set status=case when p_approve then 'approved_for_supplier' else 'rejected' end,
   regional_notes=nullif(left(trim(coalesce(p_notes,'')),1000),''), reviewed_by=auth.uid(),reviewer_role='admin',
   approved_at=case when p_approve then now() else null end,updated_at=now()
  where id=p_order_id and regional_rep_user_id is null and status='pending_regional_approval';
 else raise exception 'Only an assigned regional representative or administrator may process this order'; end if;
 if not found then raise exception 'Order not found, not assigned to your region, or not eligible for administrator fallback'; end if;
end $$;

create or replace function public.regional_update_supply_order(p_order_id uuid, p_action text, p_reference text default null)
returns void language plpgsql security definer set search_path to 'public','auth' as $$
declare v_status text; v_rep uuid; v_role text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 v_role:=public.current_role();
 select status,regional_rep_user_id into v_status,v_rep from public.supply_orders where id=p_order_id for update;
 if not found then raise exception 'Order not found'; end if;
 if v_role='regional_rep' and v_rep=auth.uid() then null;
 elsif v_role='admin' and v_rep is null then null;
 else raise exception 'Only the assigned regional representative or an administrator handling an unassigned order may process this order'; end if;
 if p_action='collect' and v_status='ready_for_collection' then
  update public.supply_orders set status='collected_by_rep',collection_reference=nullif(left(trim(coalesce(p_reference,'')),120),''),collected_at=now(),updated_at=now() where id=p_order_id;
 elsif p_action='deliver' and v_status='collected_by_rep' then
  update public.supply_orders set status='delivered_to_retailer',delivery_reference=nullif(left(trim(coalesce(p_reference,'')),120),''),delivered_at=now(),updated_at=now() where id=p_order_id;
 else raise exception 'Invalid order transition'; end if;
end $$;

revoke all on function public.notify_admins_new_supply_order() from public,anon,authenticated;
revoke all on function public.regional_review_supply_order(uuid,boolean,text) from public,anon;
grant execute on function public.regional_review_supply_order(uuid,boolean,text) to authenticated;
revoke all on function public.regional_update_supply_order(uuid,text,text) from public,anon;
grant execute on function public.regional_update_supply_order(uuid,text,text) to authenticated;
revoke all on function public.retailer_place_supply_order(uuid,integer) from public,anon;
grant execute on function public.retailer_place_supply_order(uuid,integer) to authenticated;
