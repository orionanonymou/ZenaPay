-- Distributed, atomic rate limiting for all API processes.
create table if not exists public.rate_limit_buckets (
  scope varchar(80) not null,
  key_hash varchar(64) not null,
  window_started_at timestamptz not null default now(),
  hit_count integer not null default 0 check (hit_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (scope, key_hash)
);

alter table public.rate_limit_buckets enable row level security;
revoke all on public.rate_limit_buckets from anon, authenticated;
revoke all on public.rate_limit_buckets from public;

create or replace function public.consume_rate_limit(
  p_scope varchar,
  p_key_hash varchar,
  p_limit integer,
  p_window_seconds integer
)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_bucket public.rate_limit_buckets%rowtype;
  now_value timestamptz := clock_timestamp();
  window_expired boolean;
  next_count integer;
  retry_after integer;
begin
  if p_scope is null or length(p_scope) = 0 or length(p_scope) > 80
     or p_key_hash is null or p_key_hash !~ '^[a-f0-9]{64}$'
     or p_limit < 1 or p_limit > 10000
     or p_window_seconds < 1 or p_window_seconds > 604800 then
    raise exception 'RATE_LIMIT_ARGUMENTS_INVALID';
  end if;

  select * into current_bucket
  from public.rate_limit_buckets
  where scope = p_scope and key_hash = p_key_hash
  for update;

  if not found then
    insert into public.rate_limit_buckets(scope, key_hash, window_started_at, hit_count, updated_at)
    values (p_scope, p_key_hash, now_value, 1, now_value);
    return query select true, p_window_seconds;
    return;
  end if;

  window_expired := current_bucket.window_started_at <= now_value - make_interval(secs => p_window_seconds);
  next_count := case when window_expired then 1 else current_bucket.hit_count + 1 end;
  retry_after := greatest(1, ceil(extract(epoch from (current_bucket.window_started_at + make_interval(secs => p_window_seconds) - now_value)))::integer);

  update public.rate_limit_buckets
  set window_started_at = case when window_expired then now_value else window_started_at end,
      hit_count = next_count,
      updated_at = now_value
  where scope = p_scope and key_hash = p_key_hash;

  return query select next_count <= p_limit, case when next_count <= p_limit then retry_after else retry_after end;
end;
$$;

revoke all on function public.consume_rate_limit(varchar, varchar, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(varchar, varchar, integer, integer) to service_role;

create index if not exists rate_limit_buckets_updated_idx
  on public.rate_limit_buckets(updated_at);
