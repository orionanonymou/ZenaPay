-- Server-backed mobile sessions for OTP/PIN authentication.
-- OAuth and cron sessions remain supported by the existing JWT path.

create table if not exists public.user_sessions (
  session_id uuid primary key,
  family_id uuid not null,
  user_open_id varchar(128) not null,
  device_id varchar(128),
  access_token_hash varchar(64) not null unique,
  refresh_token_hash varchar(64) not null unique,
  access_expires_at timestamptz not null,
  refresh_expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  replaced_by_session_id uuid,
  constraint user_sessions_expiry_order check (refresh_expires_at > access_expires_at),
  constraint user_sessions_hash_format check (
    access_token_hash ~ '^[a-f0-9]{64}$' and refresh_token_hash ~ '^[a-f0-9]{64}$'
  )
);

create index if not exists user_sessions_user_active_idx
  on public.user_sessions(user_open_id, revoked_at, refresh_expires_at);
create index if not exists user_sessions_refresh_expiry_idx
  on public.user_sessions(refresh_expires_at);

alter table public.user_sessions enable row level security;
revoke all on public.user_sessions from public, anon, authenticated;

-- Atomic single-use refresh rotation. Reusing a rotated token is rejected.
create or replace function public.rotate_user_session(
  p_refresh_token_hash varchar,
  p_new_session_id uuid,
  p_new_access_token_hash varchar,
  p_new_refresh_token_hash varchar,
  p_access_expires_at timestamptz,
  p_refresh_expires_at timestamptz,
  p_device_id varchar default null
)
returns table(user_open_id varchar, session_family_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  previous public.user_sessions%rowtype;
begin
  if p_refresh_token_hash is null or p_refresh_token_hash !~ '^[a-f0-9]{64}$'
     or p_new_session_id is null
     or p_new_access_token_hash is null or p_new_access_token_hash !~ '^[a-f0-9]{64}$'
     or p_new_refresh_token_hash is null or p_new_refresh_token_hash !~ '^[a-f0-9]{64}$'
     or p_access_expires_at is null or p_refresh_expires_at is null
     or p_refresh_expires_at <= p_access_expires_at then
    raise exception 'SESSION_ROTATION_ARGUMENTS_INVALID';
  end if;

  select * into previous
  from public.user_sessions
  where refresh_token_hash = p_refresh_token_hash
    and revoked_at is null
    and refresh_expires_at > clock_timestamp()
  for update;

  if not found then
    raise exception 'SESSION_REFRESH_INVALID';
  end if;

  update public.user_sessions
  set revoked_at = clock_timestamp(),
      replaced_by_session_id = p_new_session_id,
      last_seen_at = clock_timestamp()
  where session_id = previous.session_id;

  insert into public.user_sessions(
    session_id, family_id, user_open_id, device_id,
    access_token_hash, refresh_token_hash,
    access_expires_at, refresh_expires_at
  ) values (
    p_new_session_id, previous.family_id, previous.user_open_id, coalesce(p_device_id, previous.device_id),
    p_new_access_token_hash, p_new_refresh_token_hash,
    p_access_expires_at, p_refresh_expires_at
  );

  return query select previous.user_open_id, previous.family_id;
end;
$$;

revoke all on function public.rotate_user_session(varchar, uuid, varchar, varchar, timestamptz, timestamptz, varchar) from public, anon, authenticated;
grant execute on function public.rotate_user_session(varchar, uuid, varchar, varchar, timestamptz, timestamptz, varchar) to service_role;

create or replace function public.purge_user_sessions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.user_sessions
  where (refresh_expires_at < clock_timestamp() - interval '1 day')
     or (revoked_at is not null and revoked_at < clock_timestamp() - interval '1 day');
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.purge_user_sessions() from public, anon, authenticated;
grant execute on function public.purge_user_sessions() to service_role;

-- Add the session purge to the existing daily cleanup schedule.
do $$
begin
  if not exists (select 1 from cron.job where jobname = 'zenapay-user-session-purge') then
    perform cron.schedule(
      'zenapay-user-session-purge',
      '47 3 * * *',
      'select public.purge_user_sessions();'
    );
  end if;
end;
$$;
