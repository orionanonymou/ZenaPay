-- Un seul dossier KYC avancé en attente par utilisateur.
-- La condition sur les deux justificatifs distingue les dossiers standard des dossiers avancés.
create unique index if not exists kyc_submissions_one_pending_advanced_per_user
  on public.kyc_submissions (user_id)
  where status = 'pending'
    and advanced_id_document_key is not null
    and advanced_selfie_holding_key is not null;
