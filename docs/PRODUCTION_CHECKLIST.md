# Checklist de mise en production TchadPay

## Déjà vérifié dans le code

- [x] `SUPABASE_KEY`, les secrets OTP, les clés provider et les clés d’administration restent côté serveur.
- [x] `.env.example` contient uniquement des placeholders et aucune valeur utilisable.
- [x] Les documents KYC utilisent un stockage privé et des URLs signées à durée limitée.
- [x] Le PIN est hashé avec scrypt côté serveur.
- [x] Les actions de création, recharge et révélation utilisent un jeton step-up à usage unique.
- [x] Les erreurs PIN sont limitées et auditées.
- [x] Les gels et dégels de cartes sont persistés et audités.
- [x] Le fallback KYC AsyncStorage est désactivé lorsque `NODE_ENV=production`.
- [x] Les tests TypeScript, unitaires et le build backend passent avant livraison.

## À faire avec les prestataires

- [ ] Renseigner `OTP_HMAC_SECRET`, `OTP_SMS_URL` et `OTP_SMS_API_KEY` dans le gestionnaire de secrets.
- [ ] Valider l’envoi OTP réel sur les plages opérateurs tchadiennes.
- [ ] Configurer les comptes marchands Airtel Money et Moov Money.
- [ ] Déployer les webhooks signés et leur déduplication idempotente.
- [ ] Choisir et configurer le provider de cartes virtuelles.
- [ ] Confirmer que le provider révèle les données sensibles sans exposer le PAN/CVV à TchadPay.
- [ ] Activer FCM/APNs, WhatsApp Business et le monitoring des paiements.

## Contrôles avant ouverture

- [ ] Exécuter les tests de rate limiting avec des adresses IP et `device_id` distincts.
- [ ] Tester les OTP expirés, réutilisés, verrouillés et les cooldowns.
- [ ] Tester les jetons step-up expirés, réutilisés et associés à une mauvaise action.
- [ ] Vérifier les tentatives d’accès direct aux tables Supabase avec les rôles `anon` et `authenticated`.
- [ ] Vérifier qu’un document KYC n’est jamais accessible sans URL signée.
- [ ] Vérifier les alertes sur les échecs OTP, le card testing et les événements provider.
- [ ] Évaluer Play Integrity sur Android et App Attest sur iOS avant d’exiger une attestation serveur.
- [ ] Faire relire les paramètres de conservation, suppression et export des données personnelles.

## Commandes de validation

```bash
pnpm check
pnpm test
pnpm build
NODE_ENV=production pnpm start
```
