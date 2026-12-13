-- Priorité 2 : limiter les challenges 2FA et aligner le step-up sur la preuve PIN réelle.
alter table public.admin_sessions
  add column if not exists failed_attempts integer not null default 0,
  add column if not exists locked_until timestamptz;

alter table public.admin_sessions
  drop constraint if exists admin_sessions_failed_attempts_check;
alter table public.admin_sessions
  add constraint admin_sessions_failed_attempts_check check (failed_attempts between 0 and 5);

alter table public.step_up_tokens
  drop constraint if exists step_up_tokens_method_check;
update public.step_up_tokens set method = 'pin' where method = 'biometric';
alter table public.step_up_tokens
  add constraint step_up_tokens_method_check check (method = 'pin');
