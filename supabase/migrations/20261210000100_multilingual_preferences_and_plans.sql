alter table public.users
  add column if not exists preferred_locale varchar(2) not null default 'fr';
alter table public.users
  drop constraint if exists users_preferred_locale_check;
alter table public.users
  add constraint users_preferred_locale_check check (preferred_locale in ('fr', 'ar'));

alter table public.card_plans
  add column if not exists description_fr text,
  add column if not exists description_ar text;

update public.card_plans
set description_fr = coalesce(description_fr, description),
    description_ar = coalesce(description_ar, description)
where description_fr is null or description_ar is null;

alter table public.card_plans
  alter column description_fr set not null,
  alter column description_ar set not null;

alter table public.card_plans enable row level security;
