-- ADICo Global: allow retailer and product enquiries from any ISO 3166-1 alpha-2 country.
-- Operational activation, payments, products and fulfilment remain subject to local readiness.

alter table public.retailer_interest_requests
  drop constraint if exists retailer_interest_requests_country_code_check;
alter table public.retailer_interest_requests
  add constraint retailer_interest_requests_country_code_check
  check (country_code ~ '^[A-Z]{2}$');

alter table public.sales_product_enquiries
  drop constraint if exists sales_product_enquiries_country_code_check;
alter table public.sales_product_enquiries
  add constraint sales_product_enquiries_country_code_check
  check (country_code ~ '^[A-Z]{2}$');
