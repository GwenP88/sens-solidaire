# Planning de développement — Sens Solidaires
*Gwen Pichot · Alison Amblard (jusqu'à fin août 2026)*

Ce qui a été fait (✅), semaine par semaine, puis ce qui reste à faire, dans l'ordre idéal de réalisation. Une tâche n'apparaît qu'une fois. Le détail des décisions et des constats d'audit (SEC-01, DB-02…) est dans [`suivi-mise-en-production.md`](./suivi-mise-en-production.md) et [`decisions.md`](./decisions.md).

---

## Fait

### 28 › 30 mai
- ✅ 1 · Repo GitHub, monorepo, branches
- ✅ 2 · React, Tailwind CSS v4, Vite, React Router
- ✅ 3 · Node.js, Express, route `/api/health` — Alison
- ✅ 4 · PostgreSQL, Prisma v7, tables du MVP — Alison
- ✅ 5 · Docker Compose et Dockerfiles de développement — ensemble
- ✅ 6 · `.env`, `.gitignore`, premier `docker compose up` — ensemble

### 2 › 6 juin
- ✅ 7 · Système de composants Figma
- ✅ 8 · Page Accueil assemblée dans Figma
- ✅ 9 · Design system Tailwind
- ✅ 10 · Composants de base : Button, Badge, Modal
- ✅ 11 · Layout global : Navbar, Footer, Outlet
- ✅ 12 · Page Accueil statique
- ✅ 13 · Page de connexion du dashboard
- ✅ 14 · Authentification JWT : connexion, déconnexion, refresh token — Alison
- ✅ 15 · Middleware `authMiddleware` — Alison
- ✅ 16 · Route `POST /api/auth/login` et bcrypt — Alison
- ✅ 17 · Seed : données de test — Alison
- ✅ 18 · Connexion front ↔ back dans Docker — ensemble

### 9 › 13 juin
- ✅ 19 · Page Accueil connectée à l'API
- ✅ 20 · Page `/missions` : 4 sections, filtres, menu d'ancres
- ✅ 21 · Page détail d'une mission
- ✅ 22 · Seed : données réalistes — Alison
- ✅ 23 · `GET /api/missions` — Alison
- ✅ 24 · `GET /api/missions/:slug` complet — Alison
- ✅ 25 · Service et controller des missions — Alison

### 16 › 20 juin
- ✅ 26 · Page `/temoignages`
- ✅ 27 · `GET` et `POST /api/testimonials`
- ✅ 28 · Page `/contact`, formulaire et consentement RGPD
- ✅ 29 · `POST /api/contact` avec Resend
- ✅ 30 · Pages légales
- ✅ 31 · Page `/soutenir`
- ✅ 32 · Page `/rapports-activite`
- ✅ 33 · Page `/a-propos`
- ✅ 34 · Page `/equipe`
- ✅ 35 · CRUD `/api/admin/missions` — Alison
- ✅ 36 · Dashboard : menu latéral, mise en page, routes protégées — Alison
- ✅ 37 · Modération des témoignages (`PATCH`) — Alison
- ✅ 38 · Parcours dépôt → modération → affichage d'un témoignage — ensemble

### 23 › 27 juin
- ✅ 39 · Dashboard : CRUD des missions — Alison
- ✅ 40 · Dashboard : modération des témoignages — Alison
- ✅ 41 · Dashboard : destinataire des e-mails de contact — Alison
- ✅ 42 · Responsive mobile-first de toutes les pages du MVP
- ✅ 43 · Harmonisation CSS

### 30 juin › 3 juillet
- ✅ 44 · Migration des pages restantes
- ✅ 45 · Page Lieu enrichie
- ✅ 46 · Base de données : 5 migrations
- ✅ 47 · Seed réorganisé
- ✅ 48 · Appel à l'action du pied de page selon la page
- ✅ 49 · Page Éducation refondue
- ✅ 50 · Renommage « Sens Solidaire » → « Sens Solidaires »
- ✅ 51 · Accueil : appels à l'action, actualités, logos partenaires
- ✅ 52 · Fusion `dev-front` → `dev` — ensemble
- ✅ 53 · Livraison du MVP, validé par la cliente en démonstration — ensemble
- ✅ 54 · Menu déroulant des missions dynamique
- ✅ 55 · Formulaire mission complet (9 blocs)
- ✅ 56 · Services et routes des tarifs et des médias
- ✅ 57 · Page détail d'une mission refondue
- ✅ 58 · Seed reformaté (texte brut et JSON)

### 7 › 11 juillet
- ✅ 65 · Envoi de fichiers (Multer)
- ✅ 67 · README complet — Gwen et Alison
- ✅ 68 · Lien `mission_id` sur les rapports de mission — Alison
- ✅ 69 · Composant `LignesToPuces` réutilisable
- ✅ 70 · Vitest et React Testing Library installés
- ✅ 71 · Tests unitaires du frontend
- ✅ 72 · Vulnérabilité `npm audit` corrigée

### 14 › 18 juillet
- ✅ 80 · Gel du code, pause estivale (18 juillet) — ensemble

### 27 juillet › 2 août
- ✅ 81 · Suppression définitive d'une mission (transaction)
- ✅ 82 · Lieux ↔ missions en plusieurs-à-plusieurs
- ✅ 83 · Formulaire et page Service Civique du dashboard
- ✅ 84 · Page publique Service Civique
- ✅ 85 · Préposition du pays modifiable
- ✅ 86 · Champs compétences et lien d'information Service Civique
- ✅ 87 · Garde-fou sur le type de mission (mission / Service Civique)
- ✅ 88 · `FormElements.jsx` : composants de formulaire partagés

### 24 › 30 août
- ✅ 89 · Audit de sécurité du 26 août (7 failles, droits de la base séparés) — Alison

### 14 › 20 septembre
- ✅ 90 · Modale réutilisable du dashboard
- ✅ 91 · Bouton pause / reprise avec modale
- ✅ 92 · Bouton « Voir toutes les actions » retiré (Notre impact)
- ✅ 93 · Doublon « Réserver le vol » corrigé
- ✅ 94 · Mise en page de la page mission revue (inclus, tarifs)
- ✅ 95 · Envoi de photos : redimensionnement et WebP
- ✅ 96 · Contenu des 5 missions existantes saisi
- ✅ 97 · Images d'attente optimisées
- ✅ 98 · Description courte automatique (repère `---`)
- ✅ 101 · Lien vers le formulaire de contact à l'étape « Comment partir »
- ✅ 104 · Palette de couleurs du dashboard
- ✅ 105 · Menu d'ancres du formulaire mission
- ✅ 106 · Galerie refondue : migration de la base
- ✅ 107 · Galerie refondue : formulaire mission simplifié
- ✅ 108 · Galerie refondue : page Galerie du dashboard

### 21 › 27 septembre
- ✅ 103 · Alternance des couleurs de la page mission corrigée
- ✅ 110 · Service Civique fusionné dans Missions (menu du dashboard)
- ✅ 111 · `MissionForm.jsx` supprimé (code mort)
- ✅ 112 · Tarifs et inclus standards pré-remplis
- ✅ 113 · Formulaire de témoignage avec les pays Service Civique, ancres de démonstration supprimées
- ✅ 115 · Galeries Groupe jeunes et Congé solidaire
- ✅ 116 · CRUD des lieux
- ✅ 117 · Délégation créée et modifiée depuis le formulaire d'un lieu (la suite : 184)
- ✅ 117A · Vraies données des lieux et délégations saisies via le dashboard
- ✅ 117B · `seed.js` nettoyé (délégation, ancres, lieux)
- ✅ 117C · Page lieu : bloc infos pratiques sur toute la hauteur
- ✅ 118 · CRUD de l'équipe
- ✅ 119 · CRUD des rapports d'activité
- ✅ 120 · CRUD des partenaires et de leurs logos
- ✅ 120A · Logos saisis
- ✅ 121 · CRUD des témoignages et des rapports de mission
- ✅ 121A · Bouton « Vous êtes partis en mission ? Racontez-nous » sur la page Témoignages
- ✅ 122 · CRUD des actions terrain (pays, tags)

### 28 septembre › 4 octobre
- ✅ 121B · Même bouton sur la page mission, visible même sans témoignage
- ✅ 121D · Code mort retiré : anciennes pages Service Civique (publique et dashboard)

### 19 › 25 octobre
- ✅ 124 · CRUD des articles (médias et actualités)
- ✅ 124B · Envoi de fichiers mp3 / mp4, adresse réelle d'un fichier envoyé
- ✅ 124C · Liens internes des cartes et pages médias en `<Link>`

### 2 › 8 novembre
- ✅ 123 · Vidéos YouTube dans le carrousel des articles
- ✅ 125 · Dashboard sur téléphone (modération, publication d'articles)
- ✅ 126 · Tests d'intégration et tests unitaires (back et front)
- ✅ 126B · Id inexistant → 404 au lieu de 500 ; CORS refusé → 403
- ✅ 127 · `alert()` remplacés par des modales d'erreur
- ✅ 128 · `services/api.js` découpé en un fichier par ressource
- ✅ 129 · Ménage : commentaires traduits, imports inutilisés, fichiers retirés du suivi Git
- ✅ 170 · Filtres pays construits à partir des vraies données
- ✅ 175 · Docker installé directement dans WSL (sauvegarde et restauration de la base)
- ✅ 176 · Intégration continue GitHub Actions, `main` protégée
- ✅ 177 · `npm audit fix` front et back

### 9 › 15 novembre
- ✅ 130 · Chargement à la demande des pages et des images
- ✅ 131 · Images statiques en WebP
- ✅ 172 · Page Éducation générée depuis le dashboard (sections)
- ✅ 172A · Dashboard : formulaires des sections et des cartes Éducation
- ✅ 172C · Tests des sections, des cartes et du rattachement
- ✅ 172D · « Pays concerné » France / Suisse sur l'Éducation, les actions terrain et les articles
- ✅ 173 · Accessibilité de base (boutons-liens, lien d'évitement, focus visible, modales, icônes nommées)
- ✅ 174 · Référencement de base (`useSEO` sur toutes les pages publiques)
- ✅ 178 · Section ODD partagée

### 16 › 22 novembre
- ✅ Rechargement silencieux : témoignages à modérer, pages publiques au retour sur l'onglet
- ✅ Adresse de page déjà utilisée : message clair et champ encadré en rouge
- ✅ Photos des témoignages dans le carrousel de l'accueil ; galerie de la page mission masquée sans photo
- ✅ Déconnexion révoquée côté serveur, déconnexion locale garantie

---

### 7 › 13 décembre
- ✅ 179 · Documents de formation retirés, README réécrits, documentation nettoyée
- ✅ 180 · Journal de bord des 21 › 23 novembre
- ✅ 181 · Fusion `dev` → `main` (pull request n° 2)
- ✅ 189 · Tous les appels HTTP passent par `services/api`
- ✅ 190 · Messages d'erreur de saisie conservés en production
- ✅ 222 · Arbitrages de l'audit du 7 décembre intégrés à la documentation
- ✅ 191 · Revue de code, étapes A, B, C1, C2, C4, C5, D et E : en-têtes, icônes, blocs de la page Missions, modales de pause et de suppression harmonisées, hook `useAdminForm`, même réaction des formulaires en cas d'échec, code mort et dépendances inutiles retirés, 4 plus gros fichiers découpés (page mission, page Missions, Témoignages et rapports, formulaire mission)
- ✅ Galerie du dashboard ouverte sur tous les types et tous les pays
- ✅ Publications (médias et actualités) : date limitée au mois et à l'année, affichée « mars 2026 »
- ✅ Envoi de fichiers du dashboard par glisser-déposer (tous les formulaires, la Galerie et les fenêtres de modification)
- ✅ Organisation Git simplifiée : `dev` et `main` seulement, `dev` protégée
- ✅ Version anglaise décidée : traduction assistée par DeepL, après la V1 (135)
- ✅ 214 · Tests d'intégration isolés : base `sensolidaire_test`, isolation stricte des connexions (A15), verrou commun de l'environnement de test (A16) ; CI distante verte, contre-expertise de ChatGPT : GO, validée par Gwen le 11 décembre

- ✅ 172E · Pages `/france` et `/suisse`, filtres pays et bloc de liens livrés dans `dev`. Textes définitifs et validation cliente via 200 et 220.
- ✅ 185 · Accueil du dashboard (`/admin`) livré dans `dev`. La fréquentation reste un aperçu.

---

## Reste à faire

### Avant la mise en ligne

**Objectif proposé** : mise en ligne le 23 décembre 2026, avec les jours ouvrés du 28 au 30 décembre en réserve selon les disponibilités.

| Quand | Livrable attendu |
|---|---|
| 14–16 décembre | Diagnostic 211 et méthode validée par Gwen ; lancement de la configuration de préproduction et inventaire WordPress. |
| 16–18 décembre | Corrections prioritaires et demandes confirmées ; démarrer la répétition du transfert et de la restauration dès que la préproduction est utilisable. |
| 21–23 décembre | Recette de Delphine, corrections, preuves de restauration et de retour arrière, GO/NO GO, bascule puis vérifications. |
| 28–30 décembre | Réserve pour corriger les écarts et refaire la recette si les prérequis sont satisfaits. |

Les tâches qui attendent Delphine ne bloquent pas les autres. Si le délai se resserre, Gwen arbitre les finitions reportables. Les prérequis de sécurité, d'intégrité, de restauration et de recette sont vérifiés dans la [checklist de mise en production](./suivi-mise-en-production.md).

**Migrations et photos**
- 211 · Dérive des migrations : migration et table `ServiceCiviqueDestination` absentes du dépôt, à régler sans destruction, méthode validée par Gwen avant exécution. Avant toute nouvelle migration
- 223 · Texte alternatif de chaque photo (référencement, très important pour Delphine) : saisi dans le dashboard, enregistré en base **et** utilisé sur le site. Constat du 10 décembre : la légende de la photo principale des publications et des actions terrain est perdue à l'enregistrement (aucune colonne), celle des lieux n'est pas affichée, cartes Éducation et délégations sans champ. À faire : colonne et champ pour les photos de contenu (publication, action terrain, carte Éducation, délégation) ; nom de la personne ou du partenaire rempli automatiquement pour les portraits et les logos ; chaque image du site lit le texte enregistré. Migration commune avec 163
- 163 · Recadrage des photos (avancé de la V2 le 10 décembre, certaines photos sont mal coupées sur le site) : point de cadrage par photo, choisi dans le dashboard en faisant glisser la photo dans un cadre ; position enregistrée (ex. `30% 20%`), image d'origine jamais coupée ; une colonne facultative par photo (mission, lieu, délégation, membre, témoignage, projet, publication, carte Éducation, photos des galeries ; pas les logos) ; appliquée à tous les affichages recadrés du site. Migration commune avec 223, après 211

**Fondations techniques**
- 201 · Passer de Node.js 20 à une version LTS maintenue (développement, tests, CI, production) et mettre à jour les actions GitHub

**Authentification, comptes et sessions**
- 203 · Plusieurs sessions indépendantes par compte, un seul renouvellement du jeton à la fois, aucune saisie perdue
- 207 · Seed : mot de passe non affiché, compte administrateur initial, relance sans effacer de données, procédures d'accès écrites
- 218 · Changement de mot de passe depuis le dashboard, seulement si Delphine le demande

**Routes publiques et envois de photos**
- 202 · Limites de débit (connexion, contact, témoignage, envoi public de photo), adresse IP réelle derrière Nginx
- 205 · Dépôt de témoignage : tous les champs validés côté serveur, photos contrôlées et non publiques avant modération

**Validation des URL et CORS**
- 213 · Liens saisis validés (protocoles autorisés), des deux côtés, liens déjà en base signalés
- 204 · CORS : ngrok et 192.168.x seulement hors production

**Intégrité des données**
- 212 · Transactions sur les enregistrements en plusieurs étapes, échecs partiels, modifications concurrentes

**Fichiers et conservation**
- 206 · Aucun fichier orphelin : supprimer un contenu supprime ses fichiers du serveur ; inventaire des orphelins remis à Gwen avant tout nettoyage. Les modales annoncent déjà « supprimées » : obligatoire avant la mise en ligne
- 215 · Durées de conservation (témoignages refusés : 6 mois proposés), témoignage effacé avec sa photo

**Contraintes de la base**
- 183 · Contraintes réellement utiles (longueurs, valeurs autorisées, bornes), sans refonte ; ne rien figer qui gênerait les futurs champs anglais

**RGPD et services tiers**
- 208 · Polices hébergées sur le site, Google Maps et YouTube chargés au clic, inventaire des cookies
- 186 · Bouton « Réinitialiser mes préférences de cookies » réparé
- 188 · Mentions légales (RNA, domaine, e-mail) et politique de confidentialité (sous-traitants, durées, droits)

**Besoins fonctionnels**

- 184 · Délégations : liste, pause et suppression dans le dashboard ; 2 délégations orphelines à régler avec Delphine

- 187 · Case « Se souvenir de moi » : la retirer ou la faire fonctionner (avec 203)
- 132 · `maxLength` sur le formulaire de contact
- 224 · Google Maps sur les fiches mission : réutiliser les données de lieu disponibles, confirmer le rendu des missions à plusieurs lieux et obtenir les destinations manquantes. Carte chargée au clic selon 208, avec lien de secours. Toute migration attend 211.
- 225 · Durées et tarifs : permettre de déplacer chaque couple sur le formulaire d'une mission, notamment après ajout d'une durée plus courte. Vérifier la persistance et le même ordre sur la fiche publique ; conserver l'ordre par défaut des fiches existantes.
- 226 · Équipe : confirmer que « Direction » doit devenir « Direction opérationnelle ». Si confirmé, repérer les libellés concernés et conserver les membres et leurs rattachements.

**Version bilingue FR / EN (bloquante pour la V1)**
- 135 · Version anglaise avec traduction assistée par DeepL (décision 75 de `decisions.md`, `questions-cliente.md` § 8) : textes fixes dans les fichiers de traduction ; champs anglais dans les formulaires, boutons « Traduire en anglais » (proposition DeepL relue) et « Enregistrer » ; aucun appel à DeepL pendant la visite ; contenu non traduit affiché en français ; PDF anglais facultatif fourni par l'association et envoyé via le dashboard ; conserver les deux fichiers sur le même document, servir le PDF anglais en mode EN quand il existe et indiquer « PDF en français » en cas de repli ; aucun PDF envoyé à DeepL ; saisie manuelle toujours possible si le quota gratuit est épuisé. Recette dédiée
- Faire valider les pages clés en anglais par Delphine, tester les parcours dans les deux langues et les téléchargements PDF avant le GO.

**Configuration de production**
- 138 · Docker Compose de production : Nginx, frontend compilé, backend, PostgreSQL sur réseau privé, volumes, rotation des logs
- 139 · VPS OVH : HTTPS, SSH par clé, pare-feu, mises à jour, procédure de déploiement et de retour arrière
- 140 · Variables et secrets de production, tous générés à neuf, hors Git

**Formulaire de contact**
- 209 · Domaine validé dans Resend, expéditeur du domaine, test réel de réception

**Sauvegardes (bloquant)**
- 210 · Base, fichiers et configuration sauvegardés chaque nuit, chiffrés, hors du VPS ; restauration testée avant la mise en ligne

**Supervision et transmission**
- 142 · Surveillance : disponibilité, sauvegardes, disque, certificat ; alertes reçues aussi par l'association
- 216 · `/api/health` vérifie aussi la base
- 219 · Documentation de transmission (installation, déploiement, migrations, sauvegardes, incidents)
- 191 · Revue de code, étape F (décidée le 11 décembre : à faire à la fin) : relire tous les fichiers, en-têtes et documents pour qu'ils soient utiles, clairs et courts, afin que n'importe quel développeur puisse reprendre le site
- 144 · Guide utilisateur du dashboard (PDF)
- 145 · Remise des accès à la cliente

**Transfert des données**
- 141 · Base de production : structure par `migrate deploy`, puis données seules et fichiers envoyés ; répétition complète dans un environnement isolé avant la production. Une migration recrée la structure, jamais les données

**Recette**
- 192 · Audit de sécurité complet
- 134 · Nouvelle mesure Lighthouse (objectif > 90)
- 136 · Audit d'accessibilité WCAG 2.1 AA
- 193 · Audit SEO (sitemap, robots.txt, balises, pages pays)
- 194 · Responsive de toutes les pages et du dashboard (375 / 768 / 1024 / 1440)
- 220 · Recette complète avec Delphine
- 146 · Corrections finales

**Mise en production**
- 221 · Décision GO / NO GO sur la checklist du suivi
- 147 · Mise en production, seulement après le GO
- 143 · Vérifications en production

**En parallèle — remplir le site (Bloc F)**

Tout se saisit dans le dashboard. À terminer avant le transfert des données (141), et avant la fermeture de l'ancien site pour les fichiers encore sur WordPress.
- 119A · Équipe et rapports d'activité : vérifier avec Delphine qu'il ne manque rien
- 121C · Rapports de mission et témoignages : vérifier avec Delphine
- 122A · Actions terrain : vérifier avec Delphine
- 124A · Articles : vérifier avec Delphine
- 172B · Sections et cartes Éducation : vérifier avec Delphine
- 164 · Récupérer tous les PDF de l'ancien site
- 195 · Les 5 PDF des rapports d'activité : les télécharger depuis l'ancien site, puis les renvoyer via le dashboard
- 196 · Fiches PDF des 4 cartes Éducation : même chose
- 197 · 1 article dont la photo ou le lien pointe vers l'ancien site : même chose
- 198 · « Pays concerné » à renseigner selon les indications de Delphine, après relevé du nombre actuel de contenus publiés sans pays
- 199 · Les 4 cartes Éducation : ouvrir et enregistrer chacune une fois, pour recalculer leur résumé
- 200 · Contenus à fournir par Delphine : chiffres clés de l'accueil, page Soutenir, page À propos, pages `/france` et `/suisse`

### V2

- 217 · Permettre à Delphine de créer et de désactiver des comptes dashboard, notamment pour le Service civique, et de régler leurs droits. Définir les permissions métier et les vérifier côté serveur avant réalisation.

- 133 · Composant commun aux pages publiques (PageLayout)
- 129B · Avertissements du lint sur le chargement des données (17)
- 148 · Galerie publique : passer de 10 à 15-20 photos (à voir avec Delphine)
- 149 · Permettre à Delphine de modifier les éléments actuellement fixes (hero, titres de pages et de sections, photos, footer) en FR et EN. Étudier un aperçu des vraies pages avec repères cliquables ouvrant le formulaire du bloc, puis enregistrer les contenus de façon structurée. Les éléments communs, comme le footer, s’éditent une seule fois.
- 150 · Brouillon pour les réseaux sociaux à la publication d'un article (Buffer)
- 151 · Publications Instagram intégrées
- 152 · Latitude et longitude des lieux
- 153 · Carte Google Maps des pages Lieu, à coordonner avec 208 et les fiches mission (224)
- 154 · `location_id` sur les délégations
- 155 · Choix manuel des actions terrain de l'accueil
- 156 · Éditeur de texte riche (TipTap)
- 157 · Chiffres clés de l'accueil modifiables depuis le dashboard
- 159 · Congé solidaire à Sumatra
- 160 · Lien direct entre missions et actions terrain
- 161 · `mission_id` sur les articles
- 165 · Photos HEIC
- 167 · Infobulles stylées dans le dashboard
- 168 · Défilement restauré au mauvais endroit après F5
- 171 · Fonctions d'API CRUD générées par une fabrique commune
