alter table public.card_transactions
  add column if not exists direction varchar(8) not null default 'in' check (direction in ('in','out')),
  add column if not exists merchant_name varchar(160),
  add column if not exists merchant_logo_url varchar(512),
  add column if not exists description text,
  add column if not exists external_reference varchar(255),
  add column if not exists billing_amount_xaf integer,
  add column if not exists transaction_amount numeric(14,2),
  add column if not exists transaction_currency varchar(3),
  add column if not exists merchant_id varchar(120),
  add column if not exists terminal_id varchar(120),
  add column if not exists merchant_city varchar(120),
  add column if not exists merchant_country varchar(120);

alter table public.card_transactions drop constraint if exists card_transactions_type_check;
alter table public.card_transactions add constraint card_transactions_type_check check (type in ('topup','purchase','card_creation','subscription'));
create index if not exists card_transactions_user_direction_created_idx on public.card_transactions(user_id, direction, created_at desc);
