-- Trigger functions are invoked by PostgreSQL, not through PostgREST RPC.
revoke execute on function public.prevent_audit_mutation() from public, anon, authenticated;
revoke execute on function public.prevent_security_audit_mutation() from public, anon, authenticated;
