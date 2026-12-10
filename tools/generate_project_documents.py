from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION_START
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.style import WD_STYLE_TYPE

OUT = Path('/home/ubuntu/tchadpay/docs/zenapay')
OUT.mkdir(parents=True, exist_ok=True)

NAVY='17365D'; BLUE='5B9BD5'; LIGHT='D9EAF7'; GREY='666666'

def set_cell_shading(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr(); shd = tcPr.find(qn('w:shd'))
    if shd is None: shd = OxmlElement('w:shd'); tcPr.append(shd)
    shd.set(qn('w:fill'), fill)

def set_cell_text(cell, text, bold=False, color=None, size=12):
    cell.text=''; p=cell.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.LEFT
    r=p.add_run(text); r.bold=bold; r.font.name='Times New Roman'; r._element.rPr.rFonts.set(qn('w:eastAsia'),'Times New Roman'); r.font.size=Pt(size)
    if color: r.font.color.rgb=__import__('docx').shared.RGBColor.from_string(color)
    cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER

def configure(doc, title):
    sec=doc.sections[0]; sec.page_width=Cm(21); sec.page_height=Cm(29.7); sec.top_margin=Cm(2.5); sec.bottom_margin=Cm(2.5); sec.left_margin=Cm(2.5); sec.right_margin=Cm(2.5)
    styles=doc.styles
    normal=styles['Normal']; normal.font.name='Times New Roman'; normal._element.rPr.rFonts.set(qn('w:eastAsia'),'Times New Roman'); normal.font.size=Pt(14); normal.paragraph_format.line_spacing=1.5; normal.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY; normal.paragraph_format.space_after=Pt(6)
    for name,size,color in [('Title',22,NAVY),('Heading 1',18,NAVY),('Heading 2',16,BLUE),('Heading 3',14,NAVY)]:
        st=styles[name]; st.font.name='Times New Roman'; st._element.rPr.rFonts.set(qn('w:eastAsia'),'Times New Roman'); st.font.size=Pt(size); st.font.bold=True; st.font.color.rgb=__import__('docx').shared.RGBColor.from_string(color); st.paragraph_format.space_before=Pt(14); st.paragraph_format.space_after=Pt(8); st.paragraph_format.line_spacing=1.5
    footer=sec.footer.paragraphs[0]; footer.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=footer.add_run('ZenaPay — Document de travail professionnel | '); r.font.name='Times New Roman'; r.font.size=Pt(10); fld=OxmlElement('w:fldSimple'); fld.set(qn('w:instr'),'PAGE'); footer._p.append(fld)
    doc.core_properties.title=title; doc.core_properties.author='Équipe ZenaPay'

def cover(doc, title, subtitle):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(50)
    r=p.add_run('ZENAPAY'); r.bold=True; r.font.name='Times New Roman'; r.font.size=Pt(30); r.font.color.rgb=__import__('docx').shared.RGBColor.from_string(NAVY)
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(30)
    r=p.add_run(title); r.bold=True; r.font.name='Times New Roman'; r.font.size=Pt(23); r.font.color.rgb=__import__('docx').shared.RGBColor.from_string(NAVY)
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run(subtitle); r.italic=True; r.font.name='Times New Roman'; r.font.size=Pt(15)
    doc.add_paragraph(); p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run('Document destiné au porteur du projet et aux investisseurs'); r.font.name='Times New Roman'; r.font.size=Pt(14)
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run('Version de travail — Décembre 2026'); r.font.name='Times New Roman'; r.font.size=Pt(14)
    doc.add_page_break()

def para(doc,text,style=None):
    p=doc.add_paragraph(style=style); p.add_run(text); p.paragraph_format.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY; return p

def bullets(doc, items):
    for x in items: doc.add_paragraph(x, style='List Bullet')

def table(doc, headers, rows, widths=None):
    t=doc.add_table(rows=1, cols=len(headers)); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.style='Table Grid'
    for i,h in enumerate(headers): set_cell_text(t.rows[0].cells[i],h,True,'FFFFFF',12); set_cell_shading(t.rows[0].cells[i],NAVY)
    for row in rows:
        cells=t.add_row().cells
        for i,v in enumerate(row): set_cell_text(cells[i],str(v),False,None,11)
    return t

def toc(doc, items):
    doc.add_heading('Sommaire',0)
    for x in items: para(doc,x)
    doc.add_page_break()

# Cahier des charges
c=Document(); configure(c,'Cahier des charges ZenaPay'); cover(c,'CAHIER DES CHARGES','Plateforme technique et distributrice de cartes virtuelles au Tchad')
toc(c,['I. Présentation du cadre du projet','   1. Domaine d’activité et statut du projet','   2. Mission et vision','   3. Périmètre géographique','   4. Organisation du projet','II. Présentation du thème','   1. Présentation de ZenaPay','   2. Problématique','   3. Méthodologie','   4. Hypothèses','   5. Objectifs','   6. Résultats attendus','III. Étude de l’existant','IV. Évaluation des solutions','V. Solution retenue','VI. Planning','VII. Détail fonctionnel par module','VIII. Évolutivité et vision'])
c.add_heading('I. Présentation du cadre du projet',1); c.add_heading('1. Domaine d’activité et statut du projet',2); para(c,"ZenaPay est une application mobile Expo/React Native avec un panel d’administration web. Elle agit comme plateforme technique et distributrice de cartes virtuelles émises par un prestataire tiers. ZenaPay ne se présente pas comme un établissement de paiement et ne conserve pas les fonds des clients ni les numéros PAN ou CVV complets."); c.add_heading('2. Mission et vision',2); para(c,"La mission de ZenaPay est de simplifier l’accès aux cartes virtuelles et aux opérations associées dans un cadre adapté au contexte tchadien. Sa vision est de devenir une interface locale fiable, sécurisée et accessible en français et en arabe."); c.add_heading('3. Périmètre géographique',2); para(c,"Le lancement est centré sur les utilisateurs disposant d’un numéro tchadien au format +235. L’architecture permet une extension ultérieure à d’autres marchés, sous réserve de conformité et de raccordement de prestataires compétents."); c.add_heading('4. Organisation du projet',2); bullets(c,['Porteur du projet : coordination produit et validation fonctionnelle.','Équipe technique : développement mobile, web et backend.','Administration : contrôle KYC, catalogue des cartes, audit et support.','Prestataire tiers : émission des cartes et exécution des services effectivement contractualisés.'])
c.add_heading('II. Présentation du thème',1); c.add_heading('1. Présentation de ZenaPay',2); para(c,"ZenaPay permet la création d’un compte par téléphone, l’authentification par code PIN ou biométrie locale, la consultation du profil, la gestion de la langue, la soumission KYC, la consultation des cartes virtuelles et le suivi des opérations."); c.add_heading('2. Problématique',2); para(c,"Les utilisateurs rencontrent des difficultés pour accéder à des cartes virtuelles, comprendre les frais, suivre leurs opérations et obtenir une assistance dans un environnement de confiance. Les solutions proposées doivent aussi protéger les données d’identité et limiter l’exposition des données sensibles de carte."); c.add_heading('3. Méthodologie',2); bullets(c,['Analyse des besoins du porteur de projet et des utilisateurs.','Conception modulaire mobile, web et backend.','Développement itératif avec tests TypeScript, tests automatisés et vérification des migrations.','Validation progressive des règles métier et de la sécurité.'])
c.add_heading('4. Hypothèses',2); bullets(c,['La majorité des utilisateurs accèdent au service depuis un téléphone.','Le français et l’arabe couvrent le périmètre linguistique prioritaire.','L’émission et les opérations de carte dépendent d’un prestataire tiers.','La validation KYC manuelle reste nécessaire pour les niveaux de carte définis.'])
c.add_heading('5. Objectifs',2); c.add_heading('a. Objectif général',3); para(c,'Mettre à disposition une application fiable pour distribuer des cartes virtuelles dans un cadre sécurisé, lisible et adapté au contexte tchadien.'); c.add_heading('b. Objectifs spécifiques',3); bullets(c,['Reconnaître automatiquement un client existant par son téléphone.','Permettre l’accès par PIN ou biométrie locale après activation.','Gérer les niveaux KYC unverified, standard et advanced.','Limiter les cartes Express et Standard selon le niveau KYC.','Proposer un catalogue Express 1 mois et Standard 3 mois.','Fournir une expérience FR/AR avec direction LTR/RTL.'])
c.add_heading('6. Résultats attendus',2); bullets(c,['Application mobile Expo fonctionnelle et panel web réutilisant le même backend.','Base Supabase structurée avec préférences locales et descriptions bilingues.','KYC privé dans le bucket kyc-documents avec contrôle admin et URLs signées courtes.','Journalisation des décisions administratives et des événements de sécurité.'])
c.add_heading('III. Étude de l’existant',1); para(c,"Les parcours de paiement et de cartes virtuelles sont souvent fragmentés. Les informations tarifaires sont parfois difficiles à comparer, les documents KYC peuvent être exposés par erreur et les utilisateurs ne distinguent pas toujours le rôle de la plateforme de celui de l’émetteur de carte."); c.add_heading('IV. Évaluation des solutions',1); table(c,['Élément','Choix retenu','Avantage','Point de vigilance'],[['Mobile/Web','Expo, React Native, Expo Router','Réutilisation du code','Compatibilité mobile et web'],['Backend','Express, tRPC, Supabase','Contrats typés et base centralisée','Gestion stricte des droits'],['Données','PostgreSQL Supabase','Contraintes SQL et RLS','Migrations contrôlées'],['Stockage KYC','Supabase Storage privé','Pas d’exposition publique','URLs signées et courtes'],['Sécurité locale','PIN et biométrie du terminal','Réduction de l’exposition du secret','Dépendance au matériel']])
c.add_heading('V. Solution retenue',1); c.add_heading('1. Justification du choix',2); para(c,"La solution retenue sépare l’interface, les règles métier et la persistance. Cette séparation facilite les tests et permet de changer de prestataire de cartes sans réécrire l’application."); c.add_heading('2. Description de la solution',2); bullets(c,['Authentification : lookup téléphone, OTP pour nouveau numéro, PIN ou biométrie pour client reconnu.','Cartes : catalogue, émission selon KYC, gel/dégel, recharge et historique.','KYC : informations civiles, adresse, pièce, selfie, revue manuelle et resoumission.','Administration : utilisateurs, KYC, plans, audit et contrôle d’accès renforcé.','Langues : français et arabe, persistance de preferred_locale, direction automatique.'])
c.add_heading('VI. Planning',1); table(c,['Période','Activité'],[['Étape 1','Validation du périmètre et des règles métier'],['Étape 2','Développement mobile et backend'],['Étape 3','Migrations Supabase et sécurisation'],['Étape 4','Panel admin et parcours KYC'],['Étape 5','Traduction FR/AR et RTL/LTR'],['Étape 6','Tests, build, revue et déploiement']])
c.add_heading('VII. Détail fonctionnel par module',1)
modules=[('1. Authentification et profil','Le téléphone est identifié sans être modifiable depuis le profil. Un nouveau numéro passe par OTP. Un client existant utilise son PIN ou sa biométrie locale. Le changement de PIN exige l’ancien PIN.'),('2. Catalogue et cartes','Deux offres sont prévues : Express 1 mois et Standard 3 mois. Le catalogue contient frais, limites, durée et descriptions française/arabe. Express exige KYC standard ou advanced ; Standard exige KYC advanced.'),('3. KYC et sécurité','Les statuts de soumission sont pending, approved et rejected. Les niveaux de compte sont unverified, standard et advanced. Les documents avancés restent privés. Les accès sont contrôlés par le serveur et audités.'),('4. Transactions','Les recharges entrantes sont vertes, les achats sortants rouges. Chaque opération peut présenter son détail, sa référence, ses frais et son statut. Le reçu PDF est généré côté client à partir des données autorisées.'),('5. Multilingue','Les écrans mobiles et web doivent employer des clés FR/AR. Les nombres, téléphones, OTP, montants FCFA et cartes masquées restent en direction LTR.'),('6. Administration','Le panel admin permet la revue KYC, la génération d’URLs signées, l’édition du catalogue bilingue et la consultation des audits.')]
for h,b in modules: c.add_heading(h,2); para(c,b)
c.add_heading('VIII. Évolutivité et vision',1); para(c,"ZenaPay pourra intégrer d’autres prestataires de cartes, des notifications réelles et des canaux WhatsApp Business après contractualisation et tests. Toute nouvelle intégration devra être isolée derrière une interface, journalisée et soumise à une revue de sécurité.")
c.save(OUT/'Cahier_des_charges_ZenaPay.docx')

# Business plan
b=Document(); configure(b,'Business plan ZenaPay'); cover(b,'BUSINESS PLAN','ZenaPay — plateforme technique de distribution de cartes virtuelles')
toc(b,['1. Résumé exécutif','2. Présentation du projet','3. Business model','4. Stratégie et plan','5. Plan financier prévisionnel sur trois ans','6. Analyse des risques','7. Analyse SWOT','8. Perspectives de développement','9. Annexes'])
b.add_heading('1. Résumé exécutif',1); para(b,"ZenaPay répond au besoin d’accès simple à des cartes virtuelles et à un suivi clair des opérations au Tchad. Le produit combine une application mobile, un panel d’administration et un backend Supabase. La plateforme distribue des cartes émises par un prestataire tiers et ne conserve pas les fonds des utilisateurs."); b.add_heading('Proposition de valeur',2); bullets(b,['Parcours mobile centré sur le téléphone tchadien.','Accès client existant par PIN ou biométrie locale.','Catalogue lisible en français et en arabe.','KYC manuel et règles d’émission selon le niveau de vérification.','Suivi des recharges, achats, frais et références.'])
b.add_heading('2. Présentation du projet',1); b.add_heading('Genèse',2); para(b,"Le projet est né d’un besoin de simplifier l’utilisation des cartes virtuelles et de rendre les étapes de sécurité compréhensibles. Le produit est conçu par une équipe technique qui avance par lots testés, avec Supabase comme base principale."); b.add_heading('Équipe et gouvernance',2); para(b,"Le porteur du projet assure la vision produit et la coordination. Les responsabilités techniques couvrent le mobile, le web, le backend, la base de données, le KYC et la sécurité. Les décisions sensibles sont documentées dans les audits d’administration.")
b.add_heading('3. Business model',1); b.add_heading('Clients cibles',2); table(b,['Segment','Besoin principal','Réponse ZenaPay'],[['Particuliers','Accéder à une carte virtuelle','Parcours mobile et catalogue simple'],['Utilisateurs actifs en ligne','Payer et suivre leurs opérations','Carte virtuelle et historique'],['Professionnels et partenaires','Distribuer un service fiable','Interface admin et règles d’accès'],['Prestataire émetteur','Recevoir des demandes conformes','Abstraction provider et contrôles KYC']])
b.add_heading('Sources de revenus à valider',2); para(b,"Les revenus pourront provenir des frais d’émission, des frais de recharge, de services partenaires ou d’une commission contractuelle. Les montants définitifs dépendront du prestataire de cartes, des coûts opérationnels et du cadre réglementaire applicable. Aucun revenu de fournisseur externe n’est présenté comme déjà actif.")
b.add_heading('4. Stratégie et plan',1); bullets(b,['Phase 1 : stabiliser l’authentification, le KYC, le catalogue et les langues.','Phase 2 : finaliser le raccordement du prestataire de cartes et les confirmations de recharge.','Phase 3 : ouvrir progressivement le service à un groupe pilote.','Phase 4 : mesurer activation, rétention, incidents, délais KYC et coût par utilisateur.'])
b.add_heading('Stratégie de confiance',2); para(b,"La confiance repose sur la clarté du rôle de ZenaPay, la validation KYC, l’audit des décisions, le stockage privé des justificatifs et la limitation des données sensibles. Le PIN n’est jamais affiché et le changement de PIN exige une vérification préalable.")
b.add_heading('5. Plan financier prévisionnel sur trois ans',1); para(b,"Le tableau ci-dessous constitue un cadre de travail. Il doit être recalé avec les devis du prestataire de cartes, les coûts d’hébergement, la fiscalité et le budget d’acquisition."); table(b,['Poste','Année 1','Année 2','Année 3'],[['Développement et maintenance','À chiffrer','À chiffrer','À chiffrer'],['Hébergement et outils','À chiffrer','À chiffrer','À chiffrer'],['KYC, conformité et sécurité','À chiffrer','À chiffrer','À chiffrer'],['Acquisition et support','À chiffrer','À chiffrer','À chiffrer'],['Revenus','Scénario pilote','Scénario croissance','Scénario extension']])
b.add_heading('6. Analyse des risques',1); table(b,['Risque','Impact','Mesure de maîtrise'],[['Fraude ou identité usurpée','Élevé','KYC manuel, audit, limitation des niveaux'],['Fuite de documents KYC','Très élevé','Bucket privé, accès serveur et URLs signées courtes'],['Compromission du PIN','Élevé','Hash serveur, step-up et biométrie locale'],['Dépendance au provider','Élevé','Interface d’abstraction et idempotence'],['Mauvaise compréhension des frais','Moyen','Catalogue bilingue et détails de transaction'],['Panne ou indisponibilité','Moyen','Tests, logs, reprise et supervision']])
b.add_heading('7. Analyse SWOT',1); table(b,['Forces','Faiblesses'],[['Produit mobile spécialisé','Dépendance à un prestataire tiers'],['Supabase et règles SQL','Marque encore en construction'],['KYC et audit intégrés','Coûts réels à confirmer'],['FR/AR et RTL/LTR','Intégrations externes non livrées']]); table(b,['Opportunités','Menaces'],[['Demande de services numériques locaux','Fraude et attaques ciblées'],['Partenariats avec émetteurs','Évolution réglementaire'],['Extension régionale','Pannes provider ou réseau'],['Services B2B','Concurrence mieux financée']])
b.add_heading('8. Perspectives de développement',1); bullets(b,['Raccordement d’un provider de cartes réellement contractualisé.','Notifications push et WhatsApp Business via intégrations testées.','Amélioration du support et des rapports de risque.','Extension géographique après validation du marché tchadien.','Automatisation limitée de contrôles KYC sans supprimer la décision humaine.'])
b.add_heading('9. Annexes',1); bullets(b,['Architecture fonctionnelle et technique.','Flux d’authentification et de KYC.','Règles de catalogue Express et Standard.','Matrice des risques et contrôles de sécurité.'])
b.save(OUT/'Business_plan_ZenaPay.docx')

# BMC docx landscape
m=Document(); configure(m,'Business Model Canvas ZenaPay'); sec=m.sections[0]; sec.orientation=1; sec.page_width=Cm(29.7); sec.page_height=Cm(21); sec.left_margin=Cm(1.2); sec.right_margin=Cm(1.2); cover(m,'BUSINESS MODEL CANVAS','ZenaPay — plateforme technique et distributrice de cartes virtuelles')
items=[('Partenaires clés',['Émetteur de cartes tiers','Supabase et hébergement','Opérateurs Mobile Money','Prestataires KYC et conformité','Support et partenaires locaux']),('Activités clés',['Développement mobile/web','Gestion du catalogue','Contrôle KYC manuel','Support utilisateur','Sécurité, audit et tests']),('Proposition de valeur',['Accès simple aux cartes virtuelles','Parcours FR/AR','PIN et biométrie locale','KYC compréhensible','Suivi clair des opérations']),('Relations clients',['Self-service dans l’application','Support et FAQ','Notifications de statut','Signalement d’opérations','Accompagnement KYC']),('Segments clients',['Particuliers tchadiens','Clients utilisant des paiements en ligne','Professionnels et partenaires','Diaspora à terme']),('Ressources clés',['Équipe produit et technique','Application Expo','Backend tRPC','Base Supabase','Marque et procédures de sécurité']),('Canaux',['Application mobile','Panel web admin','Support numérique','Partenariats locaux','Communication digitale']),('Structure de coûts',['Développement et maintenance','Hébergement et stockage','KYC et conformité','Support et acquisition','Frais du provider']),('Sources de revenus',['Frais d’émission','Frais de recharge','Services partenaires','Commissions contractuelles','Offres B2B à valider'])]
m.add_heading('Canvas économique',1); t=m.add_table(rows=3,cols=5); t.style='Table Grid'; t.alignment=WD_TABLE_ALIGNMENT.CENTER
positions=[(0,0),(0,1),(0,2),(0,3),(0,4),(1,0),(1,1),(1,3),(1,4)]
for idx,(h,vals) in enumerate(items):
    r,cx=positions[idx]; cell=t.cell(r,cx); set_cell_shading(cell, LIGHT); cell.text=''; p=cell.paragraphs[0]; rr=p.add_run(h); rr.bold=True; rr.font.name='Times New Roman'; rr.font.size=Pt(13); rr.font.color.rgb=__import__('docx').shared.RGBColor.from_string(NAVY)
    for v in vals:
        pp=cell.add_paragraph('• '+v); pp.paragraph_format.line_spacing=1.15; pp.paragraph_format.space_after=Pt(2); pp.runs[0].font.name='Times New Roman'; pp.runs[0].font.size=Pt(10)
# merge blank central lower cell intentionally label cost/revenue
m.save(OUT/'Business_Model_Canvas_ZenaPay.docx')

# Mermaid diagrams
diagrams={
'01_architecture_zenapay.mmd':'''flowchart LR\n  U[Utilisateur mobile] --> A[Expo / React Native]\n  A --> API[Express + tRPC]\n  API --> DB[(Supabase PostgreSQL)]\n  API --> ST[(Storage privé kyc-documents)]\n  API --> P[Provider cartes tiers]\n  ADMIN[Panel admin web] --> API\n  API --> AUDIT[Audits sécurité et décisions KYC]\n''',
'02_kyc_security_flow.mmd':'''sequenceDiagram\n  participant U as Utilisateur\n  participant App as Application\n  participant API as Backend\n  participant S as Supabase Storage\n  participant Admin as Administrateur\n  U->>App: Saisit identité et prend les photos\n  App->>API: Soumet le dossier\n  API->>S: Stocke les documents dans un bucket privé\n  API-->>Admin: Dossier pending et audit\n  Admin->>API: Approuve ou rejette avec motif\n  API->>API: Met à jour le niveau KYC\n  API-->>U: Statut et motif éventuel\n  Admin->>API: Demande une URL signée courte\n  API->>S: Génère l’accès contrôlé\n''',
'03_authentication_flow.mmd':'''flowchart TD\n  S[Numéro +235 saisi] --> L{Téléphone connu ?}\n  L -- Non --> O[OTP dans la langue préférée] --> C[Création du compte]\n  L -- Oui --> P[PIN à 4 chiffres] --> V[Connexion]\n  P --> B{Biométrie activée ?}\n  B -- Oui --> BV[Biométrie locale] --> V\n  B -- Non --> V\n  C --> K[Définition du PIN]\n  K --> V\n''',
'04_security_controls.mmd':'''mindmap\n  root((ZenaPay sécurité))\n    Données\n      Supabase PostgreSQL\n      RLS et contraintes SQL\n      Storage KYC privé\n    Identité\n      OTP nouveau numéro\n      PIN hashé côté serveur\n      Biométrie locale\n      Step-up sensible\n    Administration\n      Session admin renforcée\n      Audit KYC\n      URLs signées courtes\n    Exploitation\n      Tests automatisés\n      Migrations versionnées\n      Abstraction provider\n'''
}
for name,content in diagrams.items(): (OUT/name).write_text(content)
print(OUT)
