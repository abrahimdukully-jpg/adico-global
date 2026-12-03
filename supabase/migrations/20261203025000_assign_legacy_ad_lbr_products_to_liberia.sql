-- Existing AD-LBR catalogue SKUs are the Liberia-market assortment.
-- Assign their market explicitly so local Liberian accounts can see them and
-- warehouse/consignment functions can enforce Liberia-only handling.
update public.products
set available_countries = array['LR']::text[],
    updated_at = now()
where sku like 'AD-LBR-%'
  and coalesce(cardinality(available_countries), 0) = 0;
