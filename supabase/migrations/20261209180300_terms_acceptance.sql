alter table public.users
  add column if not exists terms_accepted_at timestamptz;
