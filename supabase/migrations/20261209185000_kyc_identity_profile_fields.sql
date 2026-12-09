alter table public.users
  add column if not exists avatar_key varchar(512);

alter table public.kyc_submissions
  add column if not exists first_name text,
  add column if not exists last_name text,
  add column if not exists gender varchar(32),
  add column if not exists date_of_birth date,
  add column if not exists place_of_birth text,
  add column if not exists profession text,
  add column if not exists marital_status varchar(32),
  add column if not exists contact_email varchar(320),
  add column if not exists address_city text,
  add column if not exists address_neighborhood text,
  add column if not exists address_street text,
  add column if not exists id_issued_at date,
  add column if not exists id_number text,
  add column if not exists id_issued_by text,
  add column if not exists id_document_back_key varchar(512),
  add column if not exists id_document_back_sha256 varchar(64);

alter table public.kyc_submissions
  add constraint kyc_gender_values check (gender is null or gender in ('female','male','other')),
  add constraint kyc_marital_status_values check (marital_status is null or marital_status in ('single','married','divorced','widowed'));

create index if not exists kyc_submissions_user_status_idx on public.kyc_submissions(user_id, status, submitted_at desc);
