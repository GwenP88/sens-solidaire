# CLAUDE.md — Sens Solidaires

Ce fichier est lu automatiquement par Claude au début de chaque session dans ce dépôt.
Il décrit le projet, la façon de travailler attendue, ce qui a été fait, pourquoi, et ce qui reste à faire.

Dernière mise à jour : 10 décembre 2026 (état du dépôt : branche `dev`, seule branche de développement depuis le 10 décembre — Phase 4 « finalisation avant livraison » réorganisée en 20 étapes après l'audit de préparation à la mise en production et les arbitrages A1 à A16 : `docs/suivi-mise-en-production.md`, `docs/planning.md` ; règles de travail à deux sessions Claude simultanées en section 1).

---

## 1. Règles de travail avec Gwen (à lire en premier)

Ces règles sont **fermes**. Elles priment sur les habitudes par défaut de Claude.

### Communication

- **Tout en français** : réponses, commentaires de code, messages de commit, documentation.
- Gwen a un **TDAH** : messages **courts, aérés, structurés**. **Une seule chose par message.** Pas de bloc « au passage, voici 3 autres trucs ».
- Pas d'emojis dans les documents professionnels (docs, dossiers, README).
- **Expliquer ce qui est fait et pourquoi** à chaque morceau de code. Privilégier la pédagogie, pas le « clé en main ».

### Rythme

- **Une étape à la fois.** Proposer l'étape, l'expliquer, **attendre la validation** avant de passer à la suivante.
- **Validation à chaque commande terminal** : proposer la commande, attendre le OK, puis l'exécuter (ou la laisser l'exécuter).
- **Ne jamais supposer** qu'une étape précédente a été faite sans confirmation explicite. Vérifier (lire le fichier, `git status`, requête SQL) plutôt que présumer.
- Gwen travaille par **petites sessions d'environ 30 minutes**. En fin de session : commandes de commit à donner à Gwen (c'est elle qui commit et push).
- **Journal de bord par semaine** (depuis le 10 décembre) : `docs/journal-de-bord/AAAA-MM-JJ_au_MM-JJ.md` (ex. `2026-06-29_au_07-03.md`), complété jour par jour (« Lundi 7 : …, Mardi 8 : … »), ligne ajoutée à l'index (`README.md` du dossier). Rédigé **seulement sur consigne de Gwen**, jamais proposé d'office ; **relire le journal précédent** avant d'écrire, pour en garder la forme et le contenu.

### Mandat de mise en production de décembre 2026

Actif uniquement dans une session où Gwen donne le feu vert pour un lot précis. Dans ce lot, son feu vert remplace les validations pas à pas pour les lectures, recherches, modifications convenues et tests isolés. Claude annonce le périmètre, enchaîne les actions réversibles, signale les blocages et publie un bilan. Les règles habituelles s'appliquent aux autres sessions.

- **Claude A — application et base** : commencer par le diagnostic 211 en lecture seule. Remettre à Gwen la cause, la méthode sans perte, le plan de vérification et le retour arrière. Après arbitrage, cette session est seule responsable du schéma et des migrations. Continuer avec les fondations et corrections applicatives du planning.
- **Claude B — préproduction** : préparer 138–140, 209–210, 142 et 219 dans des fichiers distincts. Préparer les procédures et une répétition isolée du transfert 141. Coordonner la version Node avec A (201) et la vérification de la base (216) avant de toucher aux dépendances ou aux fichiers applicatifs.
- **Traduction (135)** : travail en parallèle sur les textes fixes et l'inventaire des contenus, puis mise en œuvre coordonnée avec A après 211 pour les champs et fichiers anglais. Prévoir la relecture de Delphine avant la recette.
- **Gwen** tient la liste des lots actifs et tranche les chevauchements. **ChatGPT** relit les changements poussés et les preuves, puis indique les écarts à corriger et les points à faire valider. Gwen décide de la fusion et du GO.
- Au départ, noter le SHA de `origin/dev`, l'état Git local, les fichiers attribués, les ressources partagées et les dépendances. Une branche ou un worktree distinct par lot si Gwen l'autorise. En dossier partagé, une seule session écrit à la fois sur un périmètre donné, ne change pas de branche et laisse l'index libre. Un seul responsable intègre et met à jour planning et suivi.
- Coordonner à l'avance tout Docker partagé, installation de dépendances ou changement de schéma. Les tests d'intégration respectent A16. Si les fichiers se recoupent, si le verrou est pris ou si le socle change, continuer les travaux indépendants et signaler le reste.
- Accord explicite de Gwen pour exécuter la méthode 211, modifier l'environnement de développement partagé, committer ou pousser (un accord par lot peut couvrir les commits et le push de sa branche), fusionner vers `dev` ou `main`, toucher aux données réelles, aux secrets, au VPS, au DNS ou basculer le site public. Les commandes destructives exigent un accord spécifique.
- Bilan court à chaque passage de relais : tâche, branche et SHA, fichiers, commandes et résultats de tests, preuve CI, blocages, prochain responsable. Un lot ne passe en « fait » qu'avec preuve et revue. La branche candidate doit rester identifiable jusqu'à la recette et au GO.

### Modifications de fichiers

- Toujours donner le **chemin depuis la racine du repo** du fichier concerné, avec la commande prête à copier : `code frontend/src/pages/Home.jsx`.
- Avant de modifier un fichier : dire **ce qui va changer et pourquoi**, attendre le OK.
- Penser **responsive** (mobile 375 / tablette 768 / desktop 1024-1440) pour chaque bloc UI livré.
- Chaque fichier commence par **un commentaire d'en-tête de 1 à 2 lignes** qui dit ce qu'il fait (convention du projet, voir les fichiers existants).
- **Réutiliser les composants existants** avant d'en créer un nouveau (voir section 8).
- Pas de « quick fix » non maintenable.

### Répartition des rôles (depuis le 10 décembre 2026)

- **Gwen** : pilote du projet, prend toutes les décisions.
- **Claude** : analyse technique, développement, tests et interventions dans l'environnement local.
- **ChatGPT** : analyse indépendante du code, contre-expertise (sécurité, architecture), confrontation des recommandations. Il a accès au dépôt GitHub mais **ne voit que ce qui est poussé** : pousser `dev` après chaque commit pour qu'il travaille sur l'état réel.
- Principe directeur : une application professionnelle, robuste, fiable, sécurisée, maintenable et transmissible, sans sous-développement ni surdéveloppement.

### Ce que Claude ne fait PAS

- **Ne jamais lancer `npx prisma migrate dev`** (voir section 10).
- **Ne jamais lancer `npm run dev` hors Docker** : tout tourne dans Docker Compose.
- **Ne jamais `docker compose down -v`** sans l'avoir explicitement signalé : ça **supprime la base de données** (volume `postgres_data`), y compris les contenus réels saisis via le dashboard.
- **Ne pas commit / push sans accord explicite.**
- Ne pas relancer le seed sans vérifier qu'il ne contient plus de bloc qui écraserait des données saisies via le dashboard (voir section 11).

### Textes du dashboard

Le dashboard est utilisé par la **cliente, qui n'est pas développeuse**. Tous les libellés, aides et messages d'erreur doivent :

- utiliser un **vocabulaire non technique** (jamais « slug », « hero », « payload »… → « Adresse de la page », « Photo principale »…) ;
- **vouvoyer** ;
- dire **quoi faire**, avec ses mots à elle (ex. « Impossible de contacter le serveur. Vérifiez votre connexion et réessayez. »).

### Deux sessions Claude simultanées (G7, 10 décembre 2026)

Gwen peut faire travailler deux sessions Claude en même temps : même dossier, même branche `dev`, mêmes conteneurs, même index Git.

**Organisation**
- Un chantier identifié par session.
- Annoncer les fichiers et ressources concernés avant d'agir.
- Relire un fichier juste avant de le modifier (l'autre session a pu le changer).
- Ne jamais écraser ni annuler une modification de l'autre session ; signaler à Gwen tout conflit possible.
- Documents partagés (planning, suivi, décisions, journaux, CLAUDE.md, README) : modifications ciblées, jamais de réécriture complète quand une modification locale suffit ; préserver le travail et les décisions de l'autre session.

**Git**
- Une seule session à la fois prépare et réalise un commit (`git add` / `git commit`).
- `git status` avant toute opération Git qui modifie le dépôt ; fichiers sélectionnés un par un ; contenu exact de l'index vérifié (`git diff --cached --stat`) avant chaque commit.
- Jamais `git add -A` ni `git acp` dans ce contexte.
- Pas de `stash`, `reset`, changement de branche, `rebase` ni `push --force` sans autorisation explicite de Gwen ; pas de commit ni de push sans son autorisation.
- L'index Git est commun aux deux sessions : choisir ses fichiers ne rend pas deux commits indépendants si les deux sessions agissent en même temps.

**PostgreSQL et Prisma**
- Migrations : une seule session, désignée par Gwen.
- Administration de la base de développement : une seule session ; jamais de réinitialisation de cette base.
- Environnement de test : le verrou (arbitrage A16) est obligatoire pour les tests d'intégration, la préparation et la réinitialisation de la base de test. Message « Environnement de test occupé par une autre session. » : attendre, ne rien forcer, ne jamais arrêter l'opération de l'autre session (`backend/README.md`, section Tests).

**Docker et dépendances**
- Pas d'arrêt, de redémarrage ni de reconstruction des conteneurs sans coordination et autorisation de Gwen.
- Pas d'installation ni de mise à jour de dépendance pouvant affecter l'autre session sans coordination préalable.

---

## 2. Contexte du projet

- **Projet** : refonte complète du site de **Sens Solidaires**, association humanitaire et environnementale (missions de volontariat international, Service Civique, groupes jeunes, congés solidaires, éducation à la citoyenneté mondiale, actions terrain).
- **Nom** : anciennement « Sens Solidaire », désormais **« Sens Solidaires »** (avec un s). Le code et certains docs contiennent encore les deux formes ; le domaine reste `sensolidaire.org`.
- **Cliente** : Delphine Thibaut, fondatrice de l'association.
- **Équipe** : développé avec **Alison Amblard** (backend + dashboard) jusqu'à fin août 2026. **Gwen (Gwenaëlle Pichot) travaille seule depuis le 18/09/2026.**
- **Ancien site** : WordPress (Elementor / WPBakery) sur `sensolidaire.org`, hébergé chez OVH. Ses fichiers `wp-content` disparaîtront avec lui : tout média encore référencé par une URL WordPress doit être re-téléchargé puis renvoyé via le dashboard.

### Périmètre

- **Site public** : accueil, missions (liste + détail), lieux, témoignages, notre impact (actions terrain), éducation & sensibilisation, médias & actualités, à propos, équipe, rapports d'activité, soutenir / dons, contact, pages légales.
- **Dashboard admin** : authentification JWT, CRUD des contenus (missions, Service Civique, lieux, délégations, équipe, partenaires, rapports, témoignages, actions terrain, médias/articles, galerie), modération des témoignages.
- **Bilingue français / anglais** (tâche 135, `questions-cliente.md` section 8, décision 75 de `docs/decisions.md`) : **traduction assistée par DeepL décidée le 10 décembre**, réalisation à faire. Textes fixes dans les fichiers de traduction du frontend ; contenus éditoriaux avec champs anglais dans le dashboard, bouton « Traduire en anglais » (proposition DeepL en anglais britannique, appel via Express, clé côté serveur) et « Enregistrer » (seul ce qui est enregistré est public) ; aucun appel à DeepL pendant la navigation publique ; saisie manuelle toujours possible (quota gratuit d'un million de caractères, offre payante seulement sur décision de Delphine). Bouton FR / EN pour tous les visiteurs, dashboard en français, contenu non traduit affiché en français, PDF anglais facultatif (sinon PDF français). Modèle de données défini à l'implémentation. **Calendrier : V1 publique bilingue dès la mise en ligne**, à vérifier dans la recette et au GO.
- **Comptes du dashboard** : V1 avec le compte administrateur de Delphine et fiabilisation des sessions (203, 207). V2 : création et désactivation de comptes, notamment Service civique, et droits réglables par Delphine (217).

### Échéances

- **Livraison à la cliente** : souhaitée **avant fin 2026**.
- Le site **n'est pas encore en production**.

---

## 3. Stack technique

| Côté | Technologies |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Swiper 12, react-icons |
| Backend | Node.js (ES modules), Express 5, Prisma v7 (`@prisma/adapter-pg`), PostgreSQL 16 |
| Auth | JWT access token (15 min, header `Authorization`) + refresh token (7 j, cookie HTTP-only), bcrypt |
| Upload | Multer + Sharp (redimensionnement + conversion WebP) |
| Emails | Resend (formulaire de contact) |
| Sécurité | Helmet, CORS restreint, deux comptes PostgreSQL |
| Tests | Jest + Supertest (back), Vitest + React Testing Library (front), Postman (runbook manuel) |
| Infra | Docker Compose (3 services), ngrok pour les démos |
| Design | Figma (design system + maquettes) |

**Particularités à connaître :**

- **Tailwind v4** : pas de `tailwind.config.js`. Toute la config est dans `frontend/src/index.css` via `@theme` et `@utility`.
- **Prisma v7** : l'URL de connexion n'est plus dans `schema.prisma` mais dans `backend/prisma.config.ts` (`defineConfig`).
- **Express 5** (pas 4).

---

## 4. Environnement local

Gwen travaille sous **Windows + WSL (Ubuntu 24.04)**, repo dans `~/sens-solidaire`.

- **Docker est installé directement dans WSL** (Docker Engine + plugin Compose, depuis le 8 novembre) : **Docker Desktop n'est plus utilisé** (trop gourmand). Le service Docker démarre tout seul avec WSL ; `docker` fonctionne sans `sudo` (groupe `docker`). Site toujours sur `localhost:5173` depuis Windows.
- Docker Desktop est encore installé (base d'origine dans son propre volume, plus utilisée) : à désinstaller quand tout est validé. **Ne pas réactiver son intégration WSL** : les deux Docker se marcheraient dessus.
- Un **PostgreSQL natif** est installé dans WSL (autres projets) : **désactivé au démarrage** (`systemctl disable`) car il occupe le port 5432. Pour s'en servir : `docker compose stop` puis `sudo systemctl start postgresql`.

### Services Docker

| Service | Conteneur | Port hôte | Remarque |
|---|---|---|---|
| PostgreSQL 16 | `sensolidaire_db` | 5432 | volume `postgres_data` |
| Backend Express | `sensolidaire_backend` | **3001** → 3000 | hot reload (nodemon), code monté en volume |
| Frontend Vite | `sensolidaire_frontend` | 5173 | hot reload (polling) |

- Le frontend appelle l'API en **relatif** (`/api`, `/uploads`) : le **proxy Vite** (`frontend/vite.config.js`) redirige vers `http://backend:3000`. Pas d'URL backend codée en dur.
- **ngrok** : `ngrok http 5173` suffit (le proxy Vite évite un tunnel backend). Si l'URL ngrok change, mettre à jour `allowedHosts` dans `vite.config.js` puis redémarrer les conteneurs.

### Commandes courantes

```bash
# Démarrer / arrêter
docker compose up -d
docker compose down            # JAMAIS -v sans y penser à deux fois

# Logs (attention : horodatés en UTC)
docker compose logs -f backend

# Accès SQL direct (Prisma Studio ne fonctionne pas dans Docker avec Prisma v7)
docker compose exec postgres psql -U postgres -d sensolidaire

# Tests (détail : section 13)
docker exec sensolidaire_backend npm run test:unit
docker exec sensolidaire_frontend npm run test:run

# Après ajout d'une dépendance : resynchroniser le volume node_modules
docker exec sensolidaire_backend npm install

# Optimisation des images statiques (photos -> WebP, logos partenaires recompressés), dans Docker
docker compose exec --user "$(id -u):$(id -g)" frontend node scripts/optimize-images.js
```

### Variables d'environnement

- `.env` (racine, lu par Docker Compose) : `POSTGRES_PASSWORD`, `DB_APP_PASSWORD`, `DB_OWNER_PASSWORD`, `JWT_SECRET`, `JWT_REFRESH_SECRET`.
- `backend/.env` : Resend, `ADMIN_PASSWORD`, e-mail de contact.
- Modèles : `.env.example` et `backend/.env.example`. **Ne jamais lire, afficher ni committer les vrais `.env`.**

Installation complète d'un poste : voir `README.md` (section Installation).

---

## 5. Architecture

### Structure du repo

```
sens-solidaire/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/        Navbar, Footer*, Hero, HeroPage, Layout, StatsBar
│   │   │   ├── ui/            Button, Modal, Carousel, Section, CTASection, BaseContentCard,
│   │   │   │                  BaseOverlayCard, BadgeODD, SectionODD, BandeauODD, RapportCard, LignesToPuces, CookieBanner, PageLoader...
│   │   │   ├── admin/         DashboardLayout, DashboardSidebar, DashboardMobileNav, dashboardNav.js (liens partagés),
│   │   │   │                  DashboardTable, DashboardModal, ConfirmModal, ErrorModal, FormElements,
│   │   │   │                  AdminFileUpload, YouTubeLinksField, *EditModal, ModerationCard (non branché)
│   │   │   ├── missions/      MissionCard, MissionSection, MissionInfoBar, MissionSteps, MissionCTA...
│   │   │   ├── navigation/    AnchorNav, FilterChips, FilterSelect, Filters, ProtectedRoute, RouteScrollReset
│   │   │   ├── testimonials/  TestimonialCard, TestimonialForm
│   │   │   ├── media/         MediaCard, YouTubeSlide, YouTubeModal
│   │   │   ├── team/ locations/ education/ actions/ forms/
│   │   ├── pages/             une page par route publique
│   │   │   └── admin/         pages du dashboard
│   │   ├── services/api/      TOUS les appels HTTP : un fichier par ressource, client.js (API_URL + authFetch),
│   │   │                      index.js qui réexporte tout (on importe toujours `from '../services/api'`)
│   │   ├── utils/             constantes et fonctions partagées (filters, validation, shortDescription, odds,
│   │   │                      youtube, adminErrors...)
│   │   ├── hooks/             useCountUp, useSEO (titre / description / Open Graph par page)
│   │   └── index.css          design system Tailwind v4 (@theme + @utility)
│   ├── tests/                 Vitest + RTL : unit/, components/, pages/ (+ anciens tests à la racine)
│   ├── scripts/optimize-images.js   photos statiques → WebP, logos partenaires recompressés (tâche 131)
│   └── public/images/         images statiques, classées par contexte métier
├── backend/
│   ├── src/
│   │   ├── app.js             assemblage Express (ordre des middlewares critique)
│   │   ├── server.js
│   │   ├── routes/            xxxRoutes.js (public) / adminXxxRoutes.js (protégé)
│   │   ├── controllers/       validation des entrées + formatage de la réponse
│   │   ├── services/          logique métier + accès Prisma
│   │   ├── middlewares/       authMiddleware (JWT), uploadMiddleware (Multer)
│   │   ├── utils/             validation, slugify, shortDescription, countries, odds, jwt, youtube, prismaErrors
│   │   └── config/db.js       client Prisma (compte sensolidaire_app)
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/        migrations versionnées (SQL)
│   │   ├── roles.sql          création des 2 comptes PostgreSQL
│   │   └── seed.js
│   ├── public/uploads/        fichiers envoyés (images, documents, videos, audios)
│   └── tests/                 Jest : unit/ (sans base) + intégration Supertest (*.admin.test.js,
│                              *.integration.test.js, helpers/adminCrud.js)
├── .github/workflows/ci.yml   intégration continue GitHub Actions (voir section 9)
├── docs/                      documentation de suivi et de conception (voir section 14)
└── docker-compose.yml
```

### Découpage backend : route → controller → service

- **Route** : déclare l'endpoint et applique `authMiddleware` pour les routes admin.
- **Controller** : valide les entrées (`utils/validation.js` : `isFilled`, `isValidYear`, `isValidSlug`), renvoie les bons codes HTTP (400, 401, 404, 409…).
- **Service** : logique métier + requêtes Prisma. Aucun accès Prisma ailleurs.
- Routes publiques sous `/api/...`, routes admin sous `/api/admin/...`.

### Frontend

- Une seule application React pour le site public **et** le dashboard (`/admin/...`, protégé par `ProtectedRoute`).
- `services/api/client.js` : `authFetch` ajoute le token, et au premier 401 tente un **refresh silencieux** via le cookie avant de déconnecter. Les erreurs réseau sont remplacées par un message compréhensible.
- **Liens internes** : `<Link>` (React Router). **Liens externes** : `<a target="_blank" rel="noopener noreferrer">`.
- **Lien qui ressemble à un bouton** : `<Button to="/contact" />` (interne) ou `<Button href="https://…" />` (externe, nouvel onglet). **Jamais** de `<Button>` à l'intérieur d'un `<a>` ou d'un `<Link>` (HTML invalide, double arrêt au clavier).
- **Référencement** : chaque page publique appelle `useSEO({ title, description, image })` (`hooks/useSEO.js`) **avant** ses `return` de chargement ; pages du dashboard : `noindex: true`. Les robots des réseaux sociaux n'exécutant pas JavaScript, `index.html` garde des valeurs Open Graph par défaut.
- **Lazy loading** : toutes les pages sauf `Home` sont chargées à la demande (`lazy()` dans `App.jsx`, `Suspense` + `PageLoader` dans `Layout` et `DashboardLayout`). Toute nouvelle page : `const X = lazy(() => import('./pages/X'))`. Images du site public : `loading="lazy"` (sauf logo de la Navbar).
- **Images statiques** (`public/images/design/`, logo) : toujours référencer la version **`.webp`** produite par `scripts/optimize-images.js` (nouvelle image : la déposer en JPG/PNG puis relancer le script). Exceptions : `logo-partners/` (adresses enregistrées en base dans `Partner.logo_url` → recompressés sur place, même nom) et `og-default.jpg` (aperçu réseaux sociaux, JPEG 1200 × 630).
- **Accessibilité** : lien d'évitement « Aller au contenu » (`Layout`, cible `#contenu`), contour `:focus-visible` global (`index.css`), modales en `role="dialog"` avec gestion du focus, `aria-label` sur toute icône seule (bouton ou lien).
- Règles **dupliquées volontairement** entre front et back (ils ne partagent pas de code) : `utils/validation.js`, `utils/youtube.js`, `utils/odds.js` (correspondance ODD → catégorie), `utils/shortDescription.js`. Toute modification doit être faite **des deux côtés** — le test `frontend/tests/unit/duplicatedRules.test.js` (lancé sur le poste) échoue si les deux copies divergent.
- `/admin` (accueil du dashboard) affiche volontairement « Vue d'ensemble — à construire » : la vue sera construite prochainement. `pages/admin/Dashboard.jsx` et `ModerationCard.jsx` ne sont pas branchés pour l'instant — **ne pas les supprimer**.

### Routes publiques

`/`, `/missions`, `/missions/:slug`, `/lieux/:slug`, `/temoignages`, `/contact`, `/soutenir`, `/rapports-activite`, `/a-propos`, `/equipe`, `/notre-impact`, `/notre-impact/:slug`, `/medias-et-actualites` (article complet en modale, plus de page `/medias/:slug` depuis le 11 décembre), `/education-sensibilisation` (texte complet d'un atelier en modale, plus de page détail depuis le 11 décembre), `/mentions-legales`, `/confidentialite`, `/cookies`.

### Routes dashboard

`/admin/login`, `/admin` (Dashboard), `temoignages-rapports`, `missions` (+ `new`, `:id/edit`), `service-civique/new|:id/edit`, `lieux` (+ formulaire), `medias` (+ formulaire), `equipe/...`, `a-propos` (équipe, délégations, partenaires, rapports d'activité), `galerie`, `actions-terrain` (+ formulaire), `education` (+ `education/sections/new|:id/edit`, `education/cartes/new|:id/edit`).

---

## 6. Base de données

Schéma : `backend/prisma/schema.prisma`. Diagrammes Mermaid à jour dans `README.md` (section Base de données).

| Domaine | Modèles |
|---|---|
| Missions | `Mission`, `MissionPricing`, `Location` (many-to-many avec Mission), `Delegation`, `Testimonial`, `MissionReport` |
| Contenu éditorial | `MediaPost`, `EducationSection`, `EducationItem` (carte, rattachée à une section), `ActivityReport` |
| Impact terrain | `FieldAction`, `FieldActionCountry`, `FieldActionTag`, `FieldActionODD` |
| Communauté | `TeamMember`, `Partner` |
| Admin / médias | `Admin`, `Media` (polymorphique) |

### Choix d'architecture et pourquoi

- **`Media` polymorphique** (`entity_type` + `entity_id`, sans FK) : une seule table pour rattacher des fichiers à n'importe quelle entité. Contrepartie : **pas d'intégrité référentielle en base**, gérée à la main dans `mediaService.js` (penser à supprimer les médias liés quand on supprime une entité).
- **Missions** : historiquement en soft delete (`is_active = false`) pour ne pas casser les témoignages liés ; un **hard delete en transaction** a été ajouté (tâche 81).
- **`FieldAction` ↔ `Mission`** : lien par **correspondance de pays** (`Mission.country` / `FieldActionCountry`), sans FK. Adapté au MVP. V2 prévue : table `MissionFieldAction` (many-to-many).
- **`MissionReport`** : `mission_id` optionnel, champs texte `destination` / `type` conservés en **redondance assumée** (un rapport peut exister sans mission en base).
- **`Mission.image_url` (photo principale) séparée de la galerie `Media`** : unification prévue en V2. En attendant, le formulaire admin simule l'UX côté front (envoi multiple, 1re photo → `image_url`, suivantes → `Media`).
- **Thèmes de `MediaPost`** : pas de table, simples suggestions (`normalizeTheme` limite les doublons, majuscule imposée sur la 1re lettre côté serveur). Limite connue : impossible de corriger la casse d'un thème depuis le formulaire si ce post est le seul à l'utiliser → correction en SQL.
- **Slug** : généré automatiquement, **jamais modifié** ensuite (un lien partagé reste valable). La cliente ne voit jamais le mot « slug » (« Adresse de la page »).
- **Vidéos YouTube des articles** : `Media` avec `file_type = 'youtube'` et le lien dans `file_url` (pas de migration, `file_type` est un texte libre ; `video` reste réservé aux fichiers vidéo). Max 5 par article, lien validé des deux côtés.
- **Page Éducation** : un seul type de section générique (`EducationSection`) que la cliente crée, ordonne (`display_order`) et masque. Photos et boutons d'une section dans `Media` (`entity_type 'education_section'`, `file_type 'image'` / `'link'`, `label` = texte du bouton). Tarif en texte libre, en euros **et** en francs suisses (`price_eur` / `price_chf`). Mise en page écrite dans le texte (ligne vide = paragraphe, « - » = puce) : `TexteMisEnForme`. Supprimer une section ne supprime pas ses cartes (`ON DELETE SET NULL`). Aperçu d'une carte : 300 premiers caractères, coupés sur un mot (`cardPreview`, `utils/education.js`).
- **Rattachement France / Suisse** (`enum Rattachement { FRANCE SUISSE COMMUN }`) sur `EducationSection`, `FieldAction`, `MediaPost` : colonne **facultative en base** (contenus anciens = « À renseigner » dans le dashboard), **obligatoire dans les formulaires** (2 cases « France » / « Suisse », les deux = `COMMUN` : `RattachementField`, `RattachementBadge`). Dans le dashboard on dit « Pays concerné » ; pour les actions terrain, à ne pas confondre avec les pays où le projet a été réalisé.
- **Valeurs calculées à la lecture, non stockées** : résumé de carte (300 caractères pour les médias), temps de lecture (~200 mots/min).
- **Description courte** : marqueur `---` dans le texte long (`utils/shortDescription.js`, des deux côtés). Si le repère est trop loin, l'aperçu `ShortDescriptionPreview` avertit ; pour les actions terrain l'enregistrement est **bloqué** (sinon perte de texte).

### Deux comptes PostgreSQL (moindre privilège)

- `sensolidaire_owner` : migrations (crée / modifie les tables) → `MIGRATE_DATABASE_URL`.
- `sensolidaire_app` : utilisé par l'API (lecture / écriture des données uniquement) → `DATABASE_URL`.
- Créés une seule fois par `backend/prisma/roles.sql`.

---

## 7. Design system

Référence : `docs/guide-de-style.md` + `frontend/src/index.css`.

### Palette (tokens Tailwind)

Trois palettes existent dans `index.css` ; **seule la palette 2 (bleu-vert / terracotta) est active** : la cliente a choisi de remplacer le vert par du bleu au début du développement. Les palettes 1 et 3 sont commentées. **Toujours utiliser les tokens, jamais les hex en dur.**

| Token | Valeur active | Rôle |
|---|---|---|
| `primary` | `#2F5D62` | textes, titres, fonds sombres, boutons secondaires |
| `accent` | `#A44A2F` | terracotta — boutons primaires (CTA) |
| `accent-2` | `#1F4D3A` | accent secondaire |
| `dark` | `#0D2B30` | fond très sombre |
| `surface` / `surface-mid` / `surface-dark` | `#F8F6F1` / `#E8DFD1` / `#D9CBB8` | fonds beiges |

Le **dashboard a sa propre palette** : `dash-action`, `dash-editorial`, `dash-success`, `dash-warning`, `dash-danger`, `dash-title`, `dash-text`, `dash-legend`.

Le `guide-de-style.md` est à jour (7 décembre) ; en cas d'écart, `index.css` fait foi.

### Typographie

Lora (`font-heading`, titres) + Source Sans 3 (`font-body`, corps).

### Utilitaires CSS (`@utility` dans index.css)

`h1-style`, `h2-style`, `h3-style`, `text-body`, `text-lead`, `text-caption`, `text-eyebrow`, `text-label`, `text-mention`, `text-stat`, `text-badge`, `section-subtitle`, `section-header`, `link-nav`, `link-footer`, `link-inline`, `link-cta`, `btn-base`, `padding-x`, `padding-y`, `hero-py`, `hero-page-py`, `filter-py`, `scroll-pb`, `gap-xs/sm/md/lg`, `rich-text`.

**Règle** : les marges après les éléments de texte sont **intégrées dans les utilitaires** — ne pas ajouter de `mb-X` en dur.

### Règles UI

- **Contraste des textes (WCAG AA, 4,5 pour 1)** : sur fond clair, `text-primary/90` minimum (`/80` ne passe pas sur `surface`) ; sur fond `primary`, `text-surface/80` minimum. Logo et nouvelles images : attributs `width` / `height` (place réservée, pas de décalage de la page).
- Tailwind v4 ne génère pas de classes dynamiques : pour une couleur venant de la BDD, utiliser `style={{ ... }}`.
- Témoignages limités à **280 caractères** ; `TestimonialCard` à hauteur fixe `h-[270px]` + `line-clamp`.
- Carousel (Swiper) : navigation custom via `swiperRef.current?.slidePrev()/slideNext()` (le module Navigation officiel entre en conflit), `observer`/`observeParents`, `loop` seulement si `items.length >= 6`, contrôles masqués si peu d'éléments.
- `react-scroll` est incompatible avec React 19 : utiliser le `smoothScrollTo` custom (`requestAnimationFrame`).
- Composants de formulaire du dashboard : **toujours** passer par `components/admin/FormElements.jsx` (`FormSection`, `Field`, `TextareaField`, `FormActionBar` collante, `ShortDescriptionPreview`) et `AdminFileUpload` (prop `error`). Erreurs **par champ**, astérisques sur les champs obligatoires.
- Modales du dashboard : `DashboardModal` / `ConfirmModal` / `ErrorModal` (dialogue accessible : titre relié, focus géré) — **jamais** de `window.confirm` ni d'`alert`. Les messages d'erreur d'action viennent de `utils/adminErrors.js` (`ADMIN_ERRORS.toggle / delete / update / save`).
- Dashboard sur téléphone : seules la modération des témoignages et la publication d'articles sont prévues (`mobile: true` dans `dashboardNav.js`). Barre de navigation **en haut** (le bas est pris par `FormActionBar`). Colonne de tableau masquable sur mobile : `hideOnMobile: true` dans la config de colonnes de `DashboardTable`.
- Filtres pays du site : jamais de liste figée — `buildCountryOptions()` (`utils/filters.js`) à partir des données chargées.
- Section ODD : composant partagé `SectionODD` (Notre impact, Éducation : 17 icônes officielles de l'ONU sur 2 lignes, libellés français, bouton vers le site de l'ONU) et `BandeauODD` (accueil, version compacte). Libellés et adresse des icônes : `utils/odds.js`. Ne pas recopier le bloc dans une page.
- Vidéos : `YouTubeSlide` (miniature, aucun lecteur avant le clic) + `YouTubeModal` (lecteur `youtube-nocookie`, portrait conservé pour les Shorts).

---

## 8. Conventions de code

- Commentaires **en français**, en-tête de fichier de 1 à 2 lignes, sections séparées par des bandeaux `// ── TITRE ───`.
- Logs sans emoji.
- Plus aucun commentaire en anglais dans le code (ménage de la tâche 129) : ne pas en réintroduire.
- Un fichier qui dépasse 300-500 lignes est candidat au découpage.
- Uploads : types autorisés définis dans `uploadMiddleware.js` ; extensions + dossiers dans `storageService.js` ; choix du dossier dans `uploadController.js`. Limite **20 Mo**. Les vidéos longues vont sur YouTube (lien), pas sur le serveur.

---

## 9. Workflow Git

- Branches (organisation simplifiée le 10 décembre, décision 74 de `docs/decisions.md`) : `main` (version stable destinée à la production, protégée) et **`dev` (seule branche de développement : frontend, backend, base, tests, documentation, corrections)**. Une branche temporaire peut être créée ponctuellement si un chantier le justifie, sans que cela devienne systématique. Les anciennes branches `dev-front`, `dev-back` et `fix/audit-securite-aout` ont été intégrées dans `dev` puis supprimées.
- **Commits thématiques** : un commit par changement logique (pas un par session).
- Format des messages : `type(portée): description en français`, ex. `feat(admin): ...`, `fix(api): ...`, `docs: ...`, `chore(seed): ...`, `refactor(medias): ...`.
- Gwen utilise un alias personnel **`git acp "message"`** (add + commit + push).
- Commits et push directement sur `dev` ; `npm audit` (front et back) avant chaque pull request `dev` → `main`.
- **`main` est protégée** (ruleset GitHub « Protection main ») : pas de push direct ; `dev` → `main` **uniquement par pull request**, mergeable seulement si la CI est verte.
- **`dev` est protégée** (ruleset GitHub « Protection dev », 10 décembre) : suppression et réécriture de l'historique (`push --force`) interdites, push direct autorisé.
- **`gh` (GitHub CLI) est installé et connecté** au compte de Gwen depuis le 7 décembre : `gh run list` / `gh run view` pour l'état de la CI, `gh pr create --base main --head dev`, `gh pr checks --watch`, `gh pr merge --merge`.
- **CI GitHub Actions** (`.github/workflows/ci.yml`) à chaque push sur `dev` et `main`, et à chaque PR vers `dev` / `main` — 3 blocs en parallèle : *Frontend* (lint, tests, build), *Backend (tests unitaires)*, *Backend (tests d'intégration)* sur une **base PostgreSQL jetable** (migrations `prisma migrate deploy` + `roles.sql` + seed, mots de passe factices). Le lint doit rester à **0 erreur** (les avertissements ne bloquent pas).
- Piège : `git checkout dev` peut échouer à cause de fichiers créés par Docker (propriétaire `root`) → `sudo chown -R $USER:$USER <dossier>` avant.

---

## 10. Migrations Prisma — procédure obligatoire (SQL brut)

`npx prisma migrate dev` est **bloqué** : le compte `sensolidaire_owner` n'a pas le droit `CREATEDB`, nécessaire à la « shadow database ». Toutes les migrations se font **à la main, en SQL** :

1. Modifier `backend/prisma/schema.prisma` (ajouter le champ / le modèle).
2. Créer le dossier de migration :
   ```bash
   mkdir backend/prisma/migrations/$(date +%Y%m%d%H%M%S)_nom_de_la_migration
   ls backend/prisma/migrations | grep nom_de_la_migration   # récupérer le nom exact
   ```
3. Écrire le SQL :
   ```bash
   cat > backend/prisma/migrations/<nom_exact>/migration.sql << 'EOF'
   ALTER TABLE "MediaPost" ADD COLUMN "author" TEXT;
   EOF
   ```
4. Appliquer le SQL :
   ```bash
   docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -c 'ALTER TABLE ...;'
   ```
5. Marquer la migration comme appliquée :
   ```bash
   docker compose exec backend npx prisma migrate resolve --applied <nom_exact>
   ```
6. Régénérer le client puis redémarrer :
   ```bash
   docker compose exec backend npx prisma generate
   docker compose restart backend
   ```
7. Si des fichiers apparaissent en propriétaire `root` : `sudo chown -R $USER:$USER backend/prisma/migrations/`.

Rappels :
- Attention aux **guillemets doubles** autour des noms de tables/colonnes Prisma (`"MediaPost"`).
- Sur une table déjà remplie, une colonne obligatoire doit avoir une valeur par défaut (ou être facultative).
- **Une migration recrée la structure, jamais les données.**

---

## 11. Seed

`backend/prisma/seed.js` ne crée plus que le compte **admin** (`admin@sensolidaire.org`, mot de passe = `ADMIN_PASSWORD`).

**Tous** les contenus (missions, lieux, délégations, témoignages, médias, équipe, partenaires, rapports, actions terrain, sections et cartes Éducation) sont **gérés via le dashboard** et ne doivent **jamais** revenir dans le seed.

**Règle** : dès qu'un CRUD dashboard existe pour une ressource, retirer son bloc du seed (et la ligne du récap final). Un `deleteMany({})` dans le seed effacerait les vraies données de la cliente.

Vérifier la syntaxe sans exécuter : `node --check prisma/seed.js`.

Sauvegarde / restauration de la base : `docs/sauvegarde-restauration.md` (`pg_dump`, restauration testée dans une base dédiée). Le volume Docker **n'est pas** une sauvegarde.

---

## 12. Sécurité

Audit réalisé par Alison le 26/08/2026 (branche `fix/audit-securite-aout`, mergée) — 7 failles corrigées :

- faille d'upload (path traversal via le nom de fichier) ;
- XSS stocké ;
- durée du JWT access token ramenée à **15 min** ;
- injection HTML dans les e-mails de contact ;
- consentement RGPD codé en dur corrigé ;
- séparation des droits PostgreSQL (2 comptes) ;
- mass assignment sur la modération (statut forcé côté serveur).

Gestion des erreurs HTTP (6 novembre) : les erreurs Prisma sont traduites dans le gestionnaire global de `app.js` (`utils/prismaErrors.js` : `P2025` → 404, `P2002` → 409), une origine CORS refusée renvoie 403. Ne plus rattraper `P2025` service par service.

À conserver : Helmet en premier dans `app.js`, CORS restreint, refresh token en cookie HTTP-only, aucune donnée de `req.body` utilisée pour un champ que le serveur doit imposer. Les origines ngrok et 192.168.x ne servent qu'au développement : en production, seul le domaine du site (tâche 204, audit SEC-05).

**Audit de préparation à la mise en production (7 décembre)** : statut de chaque constat et des arbitrages dans `docs/suivi-mise-en-production.md`. SEC-01 (anciens secrets dans l'historique) est **clôturé** (arbitrage A1) : pas de nouvelle rotation des secrets de développement, pas de purge de l'historique ; les secrets de production sont tous générés à neuf (tâche 140).

Dernier `npm audit` : 07/12/2026, `npm audit fix` front et back. Frontend : 0 vulnérabilité. Backend : restent 3 high (`effect`, via l'outil Prisma, corrigeable seulement en rétrogradant Prisma en v6 avec `--force` : à ne pas faire) et des moderate dans les outils de développement (`jest`, `nodemon`). **Node.js 20 n'est plus maintenu** (tâche 201). Journal de veille : `docs/veille.md`.

**Avant la production** : changer le mot de passe admin.

---

## 13. Tests

Plus de **500 tests** (détail complet : `README.md`, section Tests).

| Commande | Contenu | Base |
|---|---|---|
| `docker exec sensolidaire_backend npm run test:unit` | 146 tests unitaires backend (`tests/unit/` : utils, jwt, authMiddleware, garde-fous et verrou des tests) | Non |
| `docker exec sensolidaire_backend npm run test:integration` | 256 tests Supertest : CRUD des ressources du dashboard (scénario commun `tests/helpers/adminCrud.js`), missions, témoignages, upload, auth, routes publiques, sécurité, contact, isolation, verrou | **Base de test** `sensolidaire_test` |
| `docker exec sensolidaire_frontend npm run test:run` | 165 tests Vitest (9 décembre) : `unit/` (dont `useSEO`), `components/` (dont accessibilité), `pages/` (API simulée) | Non |

Règles :
- **Tests d'intégration isolés (tâche 214, 9 décembre)**, en local comme en CI : base `sensolidaire_test` et comptes `sensolidaire_test_owner` / `sensolidaire_test_app`, sans aucun droit sur la base de développement. Nom de la base et des comptes fixés dans `backend/tests/setup/testEnv.js` ; `backend/.env.test` (jamais versionné, modèle `.env.test.example`) ne règle que l'hôte et les mots de passe. Garde-fous, fichiers en dossier temporaire, réseau sortant bloqué : `backend/README.md`, section Tests.
- Créer ou réinitialiser la base de test : `bash backend/scripts/reset-test-db.sh` (à relancer après chaque nouvelle migration). Il ne vise que `sensolidaire_test`.
- Tout nouveau fichier de test d'intégration commence par `import "./setup/integrationGuard.js"` (refuse un lancement sans `jest.integration.config.js`) et lit le mot de passe admin dans `process.env.ADMIN_PASSWORD` (jamais en dur).
- Le marqueur `jest-test` et l'interdiction des suppressions en masse restent de règle, par prudence.
- La session du dashboard de développement n'est plus affectée par les tests (compte admin de la base de test).
- Aucun test ne doit envoyer de vrai e-mail : pas de clé Resend pendant les tests, `fetch` bloqué (pas un blocage de tout le réseau : un nouveau service externe se neutralise à part). Le test réel de réception se fera dans la tâche 209 (API-01).
- **Isolation stricte des connexions (arbitrage A15, 10 décembre)** : comptes de test refusés sur `sensolidaire`, comptes de développement refusés sur `sensolidaire_test` (`REVOKE CONNECT … FROM PUBLIC` dans `roles.sql` et `test-database.sql`). Ne pas relancer `roles.sql` sur une base existante : appliquer seulement l'instruction concernée.
- `backend/.env.test` : format strict `CLE=valeur` (pas de guillemets), contrôlé avant toute opération.
- **Verrou de l'environnement de test (arbitrage A16, 10 décembre)** : tests d'intégration, préparation et réinitialisation de la base de test prennent un verrou PostgreSQL commun (`backend/tests/setup/testLock.js`, clé aussi écrite dans `prisma/test-database.sql`) ; une seconde opération est refusée avec « Environnement de test occupé par une autre session. ». Ne jamais le contourner ni arrêter l'opération d'une autre session : attendre. `docker exec` sans `-it` ne transmet pas Ctrl+C (les tests continuent et gardent le verrou). Marche à suivre : `backend/README.md`, section Tests.
- Lister les processus de test avec des lignes coupées (`ps … | cut -c1-80`) : Prisma passe l'adresse de connexion, mot de passe compris, en argument au moteur de migration.
- Nouveau CRUD dashboard → appeler `describeAdminCrud()` dans un nouveau `Xxx.admin.test.js`.
- `frontend/tests/unit/duplicatedRules.test.js` n'est exécuté que sur le poste (exclu automatiquement du conteneur, qui ne voit pas `backend/`).
- Manuel : `docs/test_postman_back.md`.

---

## 14. Documents importants à consulter

| Fichier | Quand le lire |
|---|---|
| `README.md` | Installation, architecture, diagrammes BDD à jour, tests |
| `docs/planning.md` | **Source de vérité de ce qui reste à faire** (numéros de tâches, statuts) |
| `backend/README.md`, `frontend/README.md` | Routes, format des erreurs, procédure de migration, conventions de chaque côté |
| `docs/journal-de-bord/` | Journal de bord, **un fichier par semaine** depuis le 10 décembre (`AAAA-MM-JJ_au_MM-JJ.md` ; un par jour du 12 novembre au 9 décembre ; index et modèle dans `README.md`) : décisions, bugs, justification de chaque choix |
| `docs/decisions.md` | Choix techniques et fonctionnels faits en cours de développement, avec leur justification (anciennement `modif-en-cours-de-dev.md`) |
| `docs/bugTracker.md` | Bugs déjà rencontrés et leur solution — **à consulter avant de déboguer** |
| `docs/guide-de-style.md` | Design system (couleurs, utilitaires, composants) — `index.css` fait foi en cas d'écart |
| `docs/questions-cliente.md` | Points en attente de réponse de la cliente |
| `docs/suivi-mise-en-production.md` | **Avant toute correction issue de l'audit** : statut de chaque constat (SEC-01…), preuves, décisions, checklist de mise en ligne — à mettre à jour à chaque correction |
| `docs/audit-production-2026-12-07.md` | Rapport d'audit du 7 décembre 2026, figé : ne jamais le modifier |
| `docs/commandes.md` | Démarrage / arrêt de l'environnement, Git, tests, `psql`, ngrok |
| `docs/sauvegarde-restauration.md` | Procédure `pg_dump` / restauration |
| `docs/veille.md` | Journal de veille sécurité |
| `docs/test_postman_back.md` | Runbook des tests API manuels |

Les documents liés à la formation (guides de conception, annexes, bilans de sprint, schéma physique) ont été retirés du dépôt le 7 décembre 2026 ; Gwen en garde une copie hors du dépôt.

---

## 15. Ce qui a été fait

### Phase 1 — MVP (28 mai › 3 juillet 2026, en binôme)

- Initialisation : monorepo, Docker Compose, React + Tailwind v4 + Vite, Express, Prisma v7 + PostgreSQL.
- Design system Figma complet, maquette de l'accueil, composants de base (Button, Badge, Modal), Layout (Navbar + Footer).
- Auth JWT (access + refresh), middleware, bcrypt.
- Pages : accueil connectée à l'API, `/missions` (4 sections par type, filtres, ancres), détail mission, témoignages (soumission + RGPD), contact (Resend), pages légales, soutenir, rapports, à propos, équipe, lieu.
- Dashboard : CRUD missions (formulaire en 9 blocs), modération des témoignages.
- Responsive mobile-first, Navbar avec dropdown missions dynamique.
- **MVP validé par la cliente en démo.** Périmètre MVP : 5 missions de volontariat international (Pérou, Sénégal, Sri Lanka, Kenya, Sumatra).

### Phase 2 — Dashboard étendu + qualité (juillet › août 2026)

- Upload Multer, FK `mission_id` sur `MissionReport`, `LignesToPuces` réutilisable, Vitest + RTL, README complet.
- Reprise du 1er août : hard delete missions, Location ↔ Mission many-to-many, Service Civique (formulaire + champs dédiés), `FormElements.jsx`.
- Audit sécurité (voir section 12), tests passés de 12 à 20.

### Phase 3 — Développement solo (depuis le 18/09/2026)

- **Bloc A — UX dashboard (terminé)** : modale réutilisable, upload avec redimensionnement + WebP, description courte automatique (`---`), palette dédiée au dashboard, navigation par ancres dans les formulaires, refonte de la galerie (migration + page Galerie dédiée), Service Civique fusionné dans Missions, tarifs/inclus standards pré-remplis (la cliente a harmonisé les tarifs : mêmes prix par durée pour toutes les missions).
- **Bloc B — CRUD manquants (terminé)** : Location, Delegation, TeamMember, ActivityReport (envoi du PDF depuis l'ordinateur), Partner, Testimonial + MissionReport, FieldAction (+ pays, tags, ODD), MediaPost (formulaire unique lien/fichier/article, auteur, source, temps de lecture, photos unifiées, audio mp3/m4a). Seed nettoyé en conséquence.
- Harmonisation du vocabulaire du dashboard (vouvoiement, « Adresse de la page »), erreurs par champ, `FormActionBar` collante, `ShortDescriptionPreview` partagé (4 formulaires), liens internes en `<Link>`.
- Règle `isValidSlug` commune front/back.
- **6 novembre — priorités qualité** : modales d'erreur au lieu des `alert` (127), filtres pays dérivés des données (170), découpage de `api.js` (128), dashboard sur téléphone (125), vidéos YouTube dans les articles (123), ménage du code (129), erreurs Prisma → 404 / 409, suite de tests unitaires + intégration (126). Bugs corrigés au passage : BUG-56 à BUG-65 (`docs/bugTracker.md`).
- **8 novembre — outillage et finitions** : Docker installé dans WSL à la place de Docker Desktop (sauvegarde + restauration de la base), CI GitHub Actions (lint, tests, build, tests d'intégration sur base jetable) et protection de `main`, `npm audit fix`, accessibilité (173 : boutons-liens, lien d'évitement, focus visible, modales, icônes nommées), SEO (174 : `useSEO` sur les 19 pages publiques), lazy loading (130 : JavaScript initial divisé par 2). Bugs : BUG-67 à BUG-72.
- **10 novembre** : images statiques en WebP (131), corrections issues de Lighthouse (134 : libellés du formulaire de contact, contraste, décalage de page, port 4173 pour mesurer la version de production).
- **11-12 novembre — Bloc C** : page Éducation générée depuis le dashboard (sections, cartes, menu d'ancres automatique), « Pays concerné » France / Suisse (172D), seed réduit au compte admin, journal de bord découpé par jour, section ODD partagée (178).

---

## 16. Ce qui reste à faire

Référence : **`docs/planning.md`, Phase 4** (toujours vérifier les statuts là-bas) et **`docs/suivi-mise-en-production.md`** (arbitrages, constats, checklist). Ordre réorganisé le 9 décembre après l'audit, chaque étape s'appuyant sur la précédente ; les étapes en attente de Delphine ne bloquent pas les autres. Déjà fait : 179, 180, 181, 189, 190, 214 (validée le 11 décembre).

| Étape | Contenu | Tâches |
|---|---|---|
| 1 | Consolidation documentaire des arbitrages (terminée le 9 décembre) | 222 |
| 2 | Isolation de l'environnement de test (terminée le 11 décembre : A15, A16, CI verte, contre-expertise GO) | 214 |
| 3 | Fondations : version de Node.js, dérive des migrations (211 avancée, validé par Gwen) | 201, 211 |
| 4 | Authentification du compte administrateur, sessions multiples, seed | 203, 207, 218 |
| 5 | Routes publiques, témoignages, envois de photos | 202, 205 |
| 6 | Validation des URL, CORS | 213, 204 |
| 7 | Intégrité, transactions, opérations concurrentes | 212 |
| 8 | Cycle de vie des fichiers, conservation des données | 206, 215 |
| 9 | Revue des contraintes de la base (périmètre réduit, pas de refonte) | 183 |
| 10 | RGPD et services tiers | 208, 186, 188 |
| 11 | Besoins fonctionnels ; 172E et 185 livrés sur dev, recette à faire | 184, 187, 132, 224–226 (133 et 129B facultatifs) |
| 12 | Configuration de production | 138, 139, 140 |
| 13 | Formulaire de contact et services externes | 209 |
| 14 | Sauvegardes et restauration (bloquant) | 210 |
| 15 | Supervision, maintenance, documentation de transmission | 142, 216, 219, 144, 145 |
| 16 | Transfert des données et des fichiers (répétition isolée d'abord) | 141 |
| 17 | Recette : audits, recette avec Delphine, corrections | 192, 134, 136, 193, 194, 220, 146 |
| 18 à 20 | Décision GO / NO GO, mise en production, vérifications | 221, 147, 143 |

Avant le GO : version bilingue FR / EN avec traduction assistée par DeepL et recette dédiée (135, décision 75). Après la mise en ligne : comptes et droits configurables (217) et édition des blocs actuellement fixes (149).

En parallèle : revue de code 191 (suspension levée le 11 décembre, reprise seulement sur décision de Gwen) et Bloc F (vraies données : 119A, 121C, 122A, 124A, 172B, 164, 195-200), à terminer avant l'étape 16.

### Rattachement pays (France / Suisse) — conception

> Besoin exprimé par Delphine au rdv du 04/11/2026.
> Statut : BDD, API (enregistrement) et dashboard faits (172D). **172E livrée sur dev : filtres API, pages `/france` et `/suisse`, liens dans le dashboard. Restent les textes définitifs (200) et la recette (220).**

#### Besoin

- Les financeurs (subventions) demandent des **liens vers le site**.
- Les financeurs suisses doivent voir les actions liées à la Suisse, les français celles liées à la France.
- Delphine ne veut **pas mettre en avant** les actions d'un pays auprès des financeurs de l'autre.
- Un site public ne peut pas *cacher* un contenu : l'objectif est de **ne pas mettre en avant**, pas de masquer.

#### Décisions

- **Un seul champ** `enum` sur les contenus concernés : `FRANCE` | `SUISSE` | `COMMUN`
  - Obligatoire (sinon le contenu n'apparaît sur aucune page pays)
  - `COMMUN` = apparaît sur `/france` **et** `/suisse`
  - Pas de table de liaison : un contenu n'a qu'un seul rattachement (un financeur ne finance pas si l'autre l'a déjà fait — à faire confirmer par Delphine)
- **Le rattachement ≠ le lieu de l'action.** Ex : puits au Sénégal construit par des élèves suisses → lieu Sénégal, rattachement `SUISSE`.
- **Dans le dashboard** : deux cases « France » / « Suisse » (les deux cochées = `COMMUN`), au moins une obligatoire.

#### Contenus concernés (3 seulement)

| Contenu | Rubrique | Rattachement |
|---|---|---|
| Offres éducatives (ateliers, correspondance scolaire) | Éducation et sensibilisation | souvent `COMMUN` |
| Relais éco-école | Éducation et sensibilisation | `FRANCE` |
| Actions terrain (puits, potager…) | Actions terrain | selon qui porte l'action |
| Actualités / événements (plaidoyer Genève, ONU, La ville est à nous, salons…) | Actualités | `FRANCE` ou `SUISSE` |

**Non concernés** : missions, témoignages, rapports de mission, équipe, dons.

#### Logique « offre / réalisation »

- **Offre** = ce que l'asso *propose* → rubrique Éducation (ou Groupes jeunes), souvent `COMMUN`
- **Réalisation** = ce que l'asso *a fait* → Actualités (et/ou Actions terrain), toujours **un seul pays**
- Ex : « Atelier tri des déchets » = offre `COMMUN` ; « Atelier à l'école X, 30 élèves de CE2 » = actu `FRANCE`
- Un voyage de groupe jeune avec réalisation sur place = **2 contenus** : une actu (le récit) + une action terrain (le concret), même rattachement
  - Ex : école Steiner de Genève → `SUISSE`
  - V1 : lien manuel dans le texte de l'actu vers l'action terrain / V2 : relation en BDD

#### Pages

- `/suisse` et `/france` : une page par pays, alimentée **automatiquement** depuis la BDD, en 3 blocs (Éducation / Actions terrain / Actualités)
  - Hero avec texte de présentation + chiffres clés (contenu à demander à Delphine)
  - Navbar et footer normaux (page classique du site)
  - **Pas de lien vers l'autre pays** sur ces pages
- Pages générales (`/actions`, `/actualites`, `/education`) : **inchangées, mixtes et neutres**, pas de mise en avant d'un pays
- Les cards sont **réutilisées** : un même contenu existe une seule fois en BDD et s'affiche à plusieurs endroits
- Dashboard : encart « Liens financeurs » avec bouton **Copier le lien**

#### Découpage

1. Conception ✅
2. Inventaire des modèles ✅ (sections Éducation, actions terrain, articles)
3. BDD : enum + champ sur les modèles concernés ✅ (11 novembre)
4. API : rattachement enregistré et validé ✅ — **filtre par pays à faire**
5. Dashboard : cases « France » / « Suisse » + colonne « Pays concerné » ✅ — **encart « Liens financeurs » à faire**
6. Front : pages `/france` et `/suisse` (prix en euros sur `/france`, en francs suisses sur `/suisse`)
7. Validation avec Delphine

#### Questions ouvertes pour Delphine

- Une action peut-elle vraiment n'avoir qu'**un seul** pays de rattachement ?
- Pays **séparés partout** sur le site, ou juste **pas mis en avant** côte à côte ?
- Quel contenu en haut des pages pays (texte, chiffres clés) ?
- Lancement de la correspondance scolaire en Suisse confirmé ?

#### Idées en plus

- Bloc « Ils sont partis avec nous » sur la page Groupes jeunes (nécessite une catégorie sur les actualités)
- Relation BDD actu ↔ action terrain
- Encourager Delphine à publier une actu + photo après chaque atelier (preuve pour les financeurs + SEO)

### Déploiement et livraison (étape 8)

- Cible : **VPS OVH** (la cliente est chez OVH, le domaine `sensolidaire.org` y reste).
- Dockerfiles de production (multi-stage), Nginx + SSL, variables d'environnement et secrets de prod, monitoring (UptimeRobot), tests en production, guide utilisateur du dashboard (PDF), remise des accès.
- **Migration des données** (plan retenu) : `pg_dump` de la base locale → création de la base de prod → `prisma migrate deploy` (structure) → import des données. **Étape par étape, jamais en une seule commande automatique.**
- Ne pas oublier : `VITE_API_URL` / proxy (le proxy Vite n'existe qu'en dev), `FRONTEND_URL` pour CORS, mot de passe admin, fichiers de `backend/public/uploads/` à transférer, messages d'erreur en production (tâche 190).

### Points ouverts

- `docs/questions-cliente.md` : plusieurs réponses encore vides (logo blanc, SIRET, RNA, photos HD, droits à l'image…).

### Backlog V2 (après livraison)

Galerie 15-20 photos, contenu générique éditable, Buffer API (brouillon réseaux sociaux à la publication d'un article), Instagram oEmbed, latitude/longitude + embed Google Maps propre, `location_id` sur `Delegation`, sélection manuelle des actions terrain de l'accueil, éditeur riche TipTap, compteurs `StatsBar` éditables, congé solidaire Sumatra, `MissionFieldAction`, `mission_id` sur `MediaPost`, recadrage d'image, récupération des PDF de l'ancien site, support HEIC, tooltips stylées, restauration du scroll après F5, fabrique `createResourceApi`, unification des images de mission dans `Media`.

---

## 17. Pièges connus (gain de temps)

- **Logs Docker en UTC** : vérifier l'heure d'une erreur avant de conclure que la correction n'a pas marché.
- **Dépendance absente dans le conteneur** après ajout : le volume anonyme `node_modules` est périmé → `docker exec <conteneur> npm install` (ou rebuild).
- **Port 5174 au lieu de 5173** : un `npm run dev` manuel tourne en parallèle.
- **Prisma Studio** : « Could not load schema metadata » dans Docker → utiliser `psql`.
- **`npx prisma generate` + `docker compose restart backend`** sont nécessaires après toute modification du schéma.
- **Fichiers en propriétaire root** créés par Docker (migrations, dossiers) → `chown`.
- `vite.config.js` : `allowedHosts` contient l'URL ngrok actuelle ; la changer si ngrok est relancé.
- `docker-compose.yml` expose encore le port 5555 (Prisma Studio) : il ne sert à rien (voir ci-dessus).
- **Tests backend hors Docker** : le client Prisma du poste (`backend/node_modules`) est périmé → `prisma.xxx` undefined. Les tests d'intégration se lancent dans le conteneur ; `npm run test:unit` fonctionne partout.
- **Vitest** refuse un import calculé (chemin dans une variable) hors de `frontend/` : écrire le chemin relatif en entier.
- `git acp` ajoute **tout** : pour des commits thématiques, `git add <fichiers>` puis `git commit`.
- **`ports are not available … 5432`** au démarrage de la base : le PostgreSQL natif de WSL tourne → `sudo systemctl stop postgresql` (BUG-67).
- **Build Vite hors Docker : `EACCES … frontend/dist`** : le dossier a été créé par Docker (propriétaire `root`) → `sudo chown -R $USER:$USER frontend/dist`. Sans effet sur la CI.
- **Restaurer un `pg_dump` dans une base neuve** : recréer d'abord les 2 comptes (`roles.sql`), qu'une sauvegarde ne contient pas (voir `docs/sauvegarde-restauration.md`).
- **Lien vers une ancre d'une autre page** (`/soutenir#don`) : `RouteScrollReset` remonte en haut de page, l'ancre n'est pas atteinte → lier la page seule.

---

## 18. Points d'attention relevés dans le dépôt (à traiter avec Gwen)

- Fichiers de test et CV retirés du suivi Git et du disque (6 novembre). Le CV reste dans l'**historique** du dépôt public (commit `d432efa`) : **décision du 8 novembre de ne pas réécrire l'historique** (BUG-66, risque accepté). Ne pas reproposer la purge.
- Avant la production : si Nginx ajoute une Content-Security-Policy, autoriser `i.ytimg.com` (images) et `www.youtube-nocookie.com` (iframe) ; mentionner YouTube sur la page Cookies.
- `docker-compose.yml` définit `VITE_API_URL: http://localhost:3000` alors que `api.js` utilise `/api` en relatif (variable inutilisée) et que le backend est exposé sur 3001.
- Numérotation du planning dédoublonnée le 8 novembre : 127, 128 et 129 désignent les tâches **terminées** (alert, `api.js`, ménage) ; Bloc C → 172 (172A/B/C), accessibilité → 173, SEO → 174.