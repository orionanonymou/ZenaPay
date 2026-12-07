# Intégrations production restantes

Les parcours d’interface et les contrats tRPC principaux sont maintenant présents dans le prototype. Les providers réels ne sont pas activés, car ils nécessitent les comptes marchands et clés privées de TchadPay.

## Authentification OTP

Remplacer le formulaire de démonstration par un provider SMS compatible Tchad. Le contrat attendu est `POST /auth/otp/request` puis `POST /auth/otp/verify`, avec limitation de fréquence, expiration courte, nombre maximal d’essais et journalisation sans stocker le code en clair.

## Mobile Money

Brancher Airtel Money et Moov Money derrière un adapter commun. Le devis doit calculer la commission de 3 %, créer une référence idempotente, initier le paiement et attendre un webhook signé. Le mobile ne doit afficher la réussite qu’après confirmation serveur.

## Cartes virtuelles

Brancher le provider de cartes retenu derrière `createCard`, `freezeCard`, `unfreezeCard`, `getCardStatus` et `getSecureDetails`. Les numéros complets et CVV doivent rester chiffrés côté serveur ou tokenisés par le provider ; le mobile ne doit recevoir les données sensibles que pour une session temporaire protégée par PIN/biométrie.

## Persistance

Le starter utilise la base gérée du projet et le schéma utilisateur fourni. Les tables métier à migrer sont `virtual_cards`, `wallet_transactions`, `mobile_money_payments`, `packs`, `tutorials`, `support_tickets` et `user_preferences`. Les resolvers actuels renvoient des fixtures pour permettre le preview et doivent être remplacés par ces repositories.

## Notifications et support

Configurer Firebase Cloud Messaging côté mobile et les notifications de confirmation côté serveur. Remplacer l’alerte WhatsApp par le numéro officiel validé et conserver le formulaire de signalement comme fallback avec un SLA visible.


## KYC Standard

Le schéma `kyc_submissions` conserve uniquement les clés d’objets privés, jamais une URL publique. `kyc.uploadDocument` exige une session, limite chaque fichier à 8 Mo et écrit sous `private/kyc/{userId}`. L’interface admin demande une URL signée au moment de la consultation et chaque consultation/décision est écrite dans `kyc_audit_logs`.

Le provider de cartes doit appeler `getLatestKyc(userId)` et refuser toute création ou recharge lorsque le statut n’est pas `approved`. Cette vérification serveur est l’autorité : l’état local sans session dans la preview ne peut pas autoriser un appel provider.

Le contrat `server/kyc-notifications.ts` sépare les adaptateurs push et WhatsApp. Il faut brancher FCM/APNs, le registre de tokens, l’API WhatsApp Business, les retries idempotents et les templates approuvés avant production. La procédure admin renvoie explicitement l’état `pending` tant que ces adaptateurs ne sont pas configurés.

Le plugin Expo Image Picker est configuré pour les permissions natives caméra et galerie. Les fichiers sont convertis en base64 uniquement pendant l’upload protégé ; le serveur conserve les clés privées.

### Nettoyage EXIF et antivirus

`server/kyc-security.ts` réoriente l’image selon son EXIF, la ré-encode avec `sharp` et ne recopie pas les métadonnées EXIF/XMP/IPTC/GPS. Le fichier original et le fichier nettoyé sont tous deux envoyés à ClamAV via le protocole `clamd INSTREAM`. Le pipeline est en refus fermé : sans `CLAMAV_HOST`, avec un daemon indisponible, en timeout ou sur détection `FOUND`, le document n’est pas stocké.

La configuration serveur requise est `CLAMAV_HOST`, `CLAMAV_PORT` (défaut `3310`) et, facultativement, `CLAMAV_TIMEOUT_MS` (défaut 15 secondes). ClamAV doit être déployé sur un réseau privé, sans exposer le port 3310 à Internet, avec ses signatures régulièrement mises à jour. Aucun document réel ne doit être utilisé dans le preview ou les tests locaux.
