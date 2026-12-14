-- Migration approuvée : registre séparé des OTP de récupération PIN.

create table if not exists public.pin_reset_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id bigint not null references public.users(id) on delete cascade,
  phone varchar(16) not null,
  code_hmac varchar(64) not null,
  expires_at timestamptz not null,
  attempts_count integer not null default 0
    check (attempts_count >= 0 and attempts_count <= 5),
  status varchar(16) not null default 'active'
    check (status in ('active', 'verified', 'expired', 'locked')),
  request_ip varchar(64),
  device_id varchar(128),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  constraint pin_reset_phone_chad_check check (phone ~ '^\+235[6-9][0-9]{7}$'),
  constraint pin_reset_code_hmac_check check (code_hmac ~ '^[a-f0-9]{64}$'),
  constraint pin_reset_expiry_check check (expires_at > created_at)
);

create index if not exists pin_reset_phone_created_idx
  on public.pin_reset_challenges(phone, created_at desc);
create index if not exists pin_reset_user_created_idx
  on public.pin_reset_challenges(user_id, created_at desc);
create index if not exists pin_reset_expiry_idx
  on public.pin_reset_challenges(expires_at);

alter table public.pin_reset_challenges enable row level security;
revoke all on public.pin_reset_challenges from public, anon, authenticated;

create or replace function public.confirm_pin_reset(
  p_challenge_id uuid,
  p_code_hmac varchar,
  p_new_pin_hash varchar,
  p_request_ip varchar default null,
  p_device_id varchar default null
)
returns table(result_code varchar, user_id bigint, user_open_id varchar)
language plpgsql
security definer
set search_path = public
as $$
declare
  challenge public.pin_reset_challenges%rowtype;
  resolved_open_id varchar(128);
  next_attempts integer;
begin
  if p_challenge_id is null
     or p_code_hmac is null
     or p_code_hmac !~ '^[a-f0-9]{64}$'
     or p_new_pin_hash is null
     or length(p_new_pin_hash) < 40
     or length(p_new_pin_hash) > 512 then
    return query select 'invalid_arguments'::varchar(32), null::bigint, null::varchar(128);
    return;
  end if;

  select * into challenge
  from public.pin_reset_challenges
  where id = p_challenge_id
  for update;

  if not found then
    return query select 'invalid'::varchar(32), null::bigint, null::varchar(128);
    return;
  end if;

  if challenge.status = 'locked' or challenge.attempts_count >= 5 then
    return query select 'locked'::varchar(32), challenge.user_id, null::varchar(128);
    return;
  end if;

  if challenge.status <> 'active' or challenge.expires_at <= clock_timestamp() then
    update public.pin_reset_challenges
    set status = 'expired'
    where id = challenge.id and status = 'active';
    return query select 'expired'::varchar(32), challenge.user_id, null::varchar(128);
    return;
  end if;

  if challenge.code_hmac <> p_code_hmac then
    next_attempts := challenge.attempts_count + 1;
    update public.pin_reset_challenges
    set attempts_count = next_attempts,
        status = case when next_attempts >= 5 then 'locked' else 'active' end
    where id = challenge.id;

    insert into public.security_audit_logs(
      event_type, user_id, phone_masked, request_ip, device_id, status, metadata
    ) values (
      case when next_attempts >= 5 then 'pin_reset.locked' else 'pin_reset.failed' end,
      challenge.user_id,
      left(challenge.phone, 6) || '****' || right(challenge.phone, 2),
      left(coalesce(p_request_ip, ''), 64),
      left(coalesce(p_device_id, challenge.device_id, ''), 128),
      case when next_attempts >= 5 then 'blocked' else 'rejected' end,
      jsonb_build_object('attempts', next_attempts)
    );

    return query select
      case when next_attempts >= 5 then 'locked' else 'invalid' end::varchar(32),
      challenge.user_id,
      null::varchar(128);
    return;
  end if;

  select open_id into resolved_open_id
  from public.users
  where id = challenge.user_id and status = 'active';

  if resolved_open_id is null then
    return query select 'user_unavailable'::varchar(32), challenge.user_id, null::varchar(128);
    return;
  end if;

  insert into public.user_security(user_id, pin_hash, pin_failed_attempts, pin_locked_until, updated_at)
  values (challenge.user_id, p_new_pin_hash, 0, null, clock_timestamp())
  on conflict (user_id) do update set
    pin_hash = excluded.pin_hash,
    pin_failed_attempts = 0,
    pin_locked_until = null,
    updated_at = clock_timestamp();

  update public.pin_reset_challenges
  set status = 'verified',
      verified_at = clock_timestamp(),
      attempts_count = least(attempts_count, 5)
  where id = challenge.id;

  update public.user_sessions
  set revoked_at = clock_timestamp(),
      last_seen_at = clock_timestamp()
  where user_open_id = resolved_open_id
    and revoked_at is null;

  insert into public.security_audit_logs(
    event_type, user_id, phone_masked, request_ip, device_id, status, metadata
  ) values (
    'pin_reset.completed',
    challenge.user_id,
    left(challenge.phone, 6) || '****' || right(challenge.phone, 2),
    left(coalesce(p_request_ip, ''), 64),
    left(coalesce(p_device_id, challenge.device_id, ''), 128),
    'accepted',
    '{}'::jsonb
  );

  return query select 'success'::varchar(32), challenge.user_id, resolved_open_id;
end;
$$;

revoke all on function public.confirm_pin_reset(uuid, varchar, varchar, varchar, varchar)
  from public, anon, authenticated;
grant execute on function public.confirm_pin_reset(uuid, varchar, varchar, varchar, varchar)
  to service_role;

create or replace function public.purge_pin_reset_challenges()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.pin_reset_challenges
  where expires_at < clock_timestamp() - interval '1 day'
     or (status in ('verified', 'locked') and created_at < clock_timestamp() - interval '1 day');
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.purge_pin_reset_challenges() from public, anon, authenticated;
grant execute on function public.purge_pin_reset_challenges() to service_role;

do $$
begin
  if not exists (
    select 1 from cron.job where jobname = 'zenapay-pin-reset-purge'
  ) then
    perform cron.schedule(
      'zenapay-pin-reset-purge',
      '17 4 * * *',
      'select public.purge_pin_reset_challenges();'
    );
  end if;
end;
$$;
