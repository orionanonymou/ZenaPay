-- Retention and scheduled cleanup for distributed rate-limit buckets.
-- The maximum limiter window is seven days; eight days leaves a safety margin.

create extension if not exists pg_cron;

create or replace function public.purge_rate_limit_buckets()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.rate_limit_buckets
  where updated_at < clock_timestamp() - interval '8 days';

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.purge_rate_limit_buckets() from public, anon, authenticated;
grant execute on function public.purge_rate_limit_buckets() to service_role;

-- Keep exactly one application-owned cleanup job when this migration is replayed.
do $$
declare
  existing_job_id bigint;
begin
  select jobid into existing_job_id
  from cron.job
  where jobname = 'zenapay-rate-limit-bucket-purge'
  limit 1;

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;

  perform cron.schedule(
    'zenapay-rate-limit-bucket-purge',
    '17 3 * * *',
    'select public.purge_rate_limit_buckets();'
  );
end;
$$;
