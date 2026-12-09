-- Supabase linter hardening for ZenaPay.
-- RLS remains intentionally deny-by-default: the application server uses the
-- service role and no mobile client receives direct table privileges.

alter function public.prevent_audit_mutation() set search_path = pg_catalog, public;
alter function public.prevent_security_audit_mutation() set search_path = pg_catalog, public;

-- These functions are trigger/internal functions, not public RPC endpoints.
revoke execute on function public.enforce_card_kyc_tier() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- Cover every foreign key reported by the Supabase performance linter.
create index if not exists admin_audit_logs_admin_user_id_idx
  on public.admin_audit_logs(admin_user_id);
create index if not exists admin_sessions_user_id_idx
  on public.admin_sessions(user_id);
create index if not exists card_transactions_virtual_card_id_idx
  on public.card_transactions(virtual_card_id);
create index if not exists kyc_audit_logs_admin_user_id_idx
  on public.kyc_audit_logs(admin_user_id);
create index if not exists kyc_audit_logs_submission_id_idx
  on public.kyc_audit_logs(submission_id);
create index if not exists kyc_submissions_reviewed_by_idx
  on public.kyc_submissions(reviewed_by);
create index if not exists virtual_cards_card_plan_id_idx
  on public.virtual_cards(card_plan_id);
