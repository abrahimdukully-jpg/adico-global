-- These SECURITY DEFINER routines are trigger-only. They must not be callable
-- directly through the Supabase Data API by anonymous or signed-in users.
revoke all on function public.enforce_supplier_submission_local_country() from public, anon, authenticated;
revoke all on function public.prevent_supplier_country_change_with_submissions() from public, anon, authenticated;
