-- Restrict current_role() to signed-in users. The function is used by
-- authenticated application flows and must not be callable by anon/PUBLIC.
REVOKE ALL ON FUNCTION public.current_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_role() FROM anon;
GRANT EXECUTE ON FUNCTION public.current_role() TO authenticated;
