-- ZenaPay: one business KYC state for card eligibility.
-- Existing standard/advanced values are normalized before the constraint is replaced.
update public.users
set kyc_tier = case when kyc_tier in ('standard', 'advanced', 'verified') then 'verified' else 'unverified' end;

alter table public.users drop constraint if exists users_kyc_tier_check;
alter table public.users add constraint users_kyc_tier_check check (kyc_tier in ('unverified', 'verified'));

create or replace function public.enforce_card_kyc_tier()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare tier varchar(16);
begin
  select kyc_tier into tier from public.users where id = new.user_id;
  if tier <> 'verified' then
    raise exception 'KYC_VERIFIED_REQUIRED';
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_card_kyc_tier() from public, anon, authenticated;

-- Keep legacy document columns for retention/audit, but they no longer represent a KYC level.
comment on column public.kyc_submissions.advanced_id_document_key is 'Optional additional review document; not a separate KYC tier.';
comment on column public.kyc_submissions.advanced_selfie_holding_key is 'Optional additional review selfie; not a separate KYC tier.';
