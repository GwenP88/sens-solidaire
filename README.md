# Sens Solidaires

Site web de **Sens Solidaires**, association humanitaire et environnementale : missions de volontariat international, Service Civique, groupes jeunes, congés solidaires, éducation à la citoyenneté mondiale et actions terrain.

Le projet comprend le site public et un dashboard d'administration qui permet à l'association de gérer tous ses contenus en autonomie, sans développeur.

## Sommaire

- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Base de données](#base-de-données)
- [Fonctionnalités](#fonctionnalités)
- [Installation](#installation)
- [Structure du dépôt](#structure-du-dépôt)
- [Tests](#tests)
- [Auteures](#auteures)
- [Liens](#liens)

## Stack technique

| Côté | Technologies |
|---|---|
| **Frontend** | React 19 · Vite 8 · Tailwind CSS v4 · React Router v7 · Swiper 12 |
| **Backend** | Node.js (ES modules) · Express 5 · Prisma 7 · PostgreSQL 16 |
| **Authentification** | JWT (access token 15 min + refresh token 7 jours en cookie HTTP-only) · bcrypt |
| **Envoi de fichiers** | Multer + Sharp (redimensionnement et conversion WebP) |
| **E-mails** | Resend (formulaire de contact) |
| **Sécurité** | Helmet · CORS restreint · deux comptes PostgreSQL (moindre privilège) |
| **Infrastructure** | Docker Compose · GitHub Actions (intégration continue) |
| **Tests** | Jest + Supertest (API) · Vitest + React Testing Library (front) · Postman (manuel) |

## Architecture

```mermaid
flowchart TB
    subgraph Client
        Browser[Navigateur]
    end

    subgraph Docker["Docker Compose"]
        subgraph Frontend["Frontend — Vite :5173"]
            React[React 19 + Tailwind v4]
            Proxy[Proxy /api et /uploads]
        end

        subgraph Backend["Backend — Express :3000 (exposé sur 3001)"]
            Public[Routes publiques]
            AuthMW[Middleware JWT]
            Admin[Routes admin]
            Prisma[Prisma Client 7]
        end

        subgraph DB["PostgreSQL :5432"]
            Postgres[(sensolidaire)]
        end
    end

    subgraph External["Service externe"]
        Resend[Resend — envoi d'e-mails]
    end

    Browser -->|HTTP| React
    React --> Proxy
    Proxy -->|API REST| Public
    Proxy -->|API REST + token| AuthMW
    AuthMW --> Admin
    Public --> Prisma
    Admin --> Prisma
    Prisma -->|SQL| Postgres
    Public -->|formulaire de contact| Resend
```

Le frontend et le backend sont deux applications indépendantes, chacune dans son conteneur, qui communiquent uniquement par une **API REST** en JSON.

**Frontend** : une seule application React contient le site public et le dashboard (`/admin/...`). Les appels à l'API sont faits en chemin relatif (`/api`, `/uploads`) ; en développement, le proxy de Vite les redirige vers le backend.

**Backend** : découpage en trois couches pour chaque ressource :
- **route** : déclare l'adresse et applique le middleware JWT pour les routes admin ;
- **controller** : valide les données reçues et renvoie le bon code HTTP ;
- **service** : logique métier et accès à la base (Prisma n'est utilisé nulle part ailleurs).

**Authentification** : deux jetons. L'*access token* (15 minutes) circule dans l'en-tête `Authorization`. Le *refresh token* (7 jours) est stocké dans un cookie HTTP-only, inaccessible au JavaScript, et seulement sous forme hachée en base. Au premier refus (401), le frontend tente un renouvellement silencieux avant de déconnecter.

**Base de données** : deux comptes PostgreSQL. `sensolidaire_owner` exécute les migrations (création et modification des tables) ; `sensolidaire_app`, utilisé par l'API, ne peut que lire et écrire les données.

## Base de données

Schéma complet : [`backend/prisma/schema.prisma`](./backend/prisma/schema.prisma). Les diagrammes ci-dessous montrent les champs principaux.

### Missions

```mermaid
erDiagram
    Mission ||--o{ MissionPricing : "a des tarifs"
    Mission }o--o{ Location : "se déroule à"
    Mission |o--o{ Testimonial : "reçoit"
    Mission |o--o{ MissionReport : "génère"
    Delegation |o--o{ Location : "représente"

    Mission {
        int id PK
        string slug UK
        string type
        string title
        string country
        boolean is_active
    }
    MissionPricing {
        int id PK
        int mission_id FK
        string duration_label
        decimal price
    }
    Location {
        int id PK
        int delegation_id FK
        string slug UK
        string name
        string country
    }
    Delegation {
        int id PK
        string pays
        string flag_code
        string contacts
    }
    Testimonial {
        int id PK
        int mission_id FK
        string author_name
        string status
        boolean show_homepage
    }
    MissionReport {
        int id PK
        int mission_id FK
        string auteur
        string type
        int annee
    }
```

- **Mission ↔ Location** : relation plusieurs-à-plusieurs (un lieu peut accueillir plusieurs missions).
- **Témoignages et rapports de mission** : `mission_id` est facultatif. Un rapport peut exister sans mission en base ; ses champs texte `destination` et `type` servent alors de repli (redondance assumée quand la mission est renseignée).
- **Missions ↔ actions terrain** : lien par correspondance de pays (`Mission.country` / `FieldActionCountry`), sans clé étrangère. Évolution prévue : une table de liaison `MissionFieldAction`.

### Contenu éditorial

```mermaid
erDiagram
    EducationSection |o--o{ EducationItem : "affiche"

    MediaPost {
        int id PK
        string slug UK
        string title
        string theme
        datetime date
        enum rattachement
    }
    EducationSection {
        int id PK
        string slug UK
        string title
        string price_eur
        string price_chf
        enum rattachement
        int display_order
    }
    EducationItem {
        int id PK
        int section_id FK
        string slug UK
        string title
    }
    ActivityReport {
        int id PK
        int annee UK
        string url
    }
```

- **Page Éducation** : la cliente crée, ordonne et masque des sections ; chaque section affiche des cartes (ateliers…). Supprimer une section ne supprime pas ses cartes (`ON DELETE SET NULL`).
- **Thèmes des articles** : pas de table dédiée, de simples suggestions tirées des articles existants.

### Impact terrain

```mermaid
erDiagram
    FieldAction ||--o{ FieldActionCountry : "réalisée en"
    FieldAction ||--o{ FieldActionTag : "porte"
    FieldAction ||--o{ FieldActionODD : "contribue à"

    FieldAction {
        int id PK
        string slug UK
        string title
        enum rattachement
        boolean is_active
    }
    FieldActionCountry {
        int id PK
        int action_id FK
        string country
    }
    FieldActionTag {
        int id PK
        int action_id FK
        string tag
    }
    FieldActionODD {
        int id PK
        int action_id FK
        int odd_number
    }
```

Une action peut avoir été réalisée dans plusieurs pays et contribuer à plusieurs des 17 Objectifs de Développement Durable de l'ONU.

### Communauté, administration et médias

```mermaid
erDiagram
    TeamMember {
        int id PK
        string nom
        string role
        string category
    }
    Partner {
        int id PK
        string name
        string logo_url
    }
    Admin {
        int id PK
        string email UK
        string password_hash
        string refresh_token_hash
    }
    Media {
        int id PK
        string entity_type
        int entity_id
        string file_url
        string file_type
    }
```

- **`Media` polymorphique** : une seule table rattache photos, documents, liens et vidéos YouTube à n'importe quel contenu (`entity_type` + `entity_id`, par exemple `mission` / 12). Contrepartie : pas de clé étrangère, l'intégrité est gérée dans `mediaService.js` (les médias sont supprimés avec leur contenu).
- **`Admin`** : un seul rôle (`admin`) pour l'instant ; le champ `role` prépare une gestion de plusieurs rôles.

### Pays concerné (France / Suisse)

L'enum `Rattachement` (`FRANCE`, `SUISSE`, `COMMUN`) indique sur quelle page financeurs un contenu est mis en avant. Il porte sur les sections Éducation, les actions terrain et les articles. Il est distinct du pays où une action a été réalisée : un puits construit au Sénégal avec des élèves suisses concerne la Suisse.

## Fonctionnalités

### Site public

- Accueil : missions, chiffres clés, témoignages, actions terrain, actualités, partenaires
- Menu « Nos missions » alimenté par l'API
- Missions (`/missions`) : 4 types (volontariat individuel, Service Civique, groupes jeunes, congé solidaire), filtres, menu d'ancres
- Détail d'une mission : programme, tarifs, lieux, témoignages, galerie, infos pratiques
- Détail d'un lieu : délégation, carte, galerie
- Témoignages et rapports de mission, avec dépôt d'un témoignage par les visiteurs (consentement RGPD)
- Notre impact : actions terrain filtrables par pays, thème et ODD
- Médias et actualités : articles, liens, documents, audio, vidéos YouTube (lecteur chargé seulement au clic)
- Éducation et sensibilisation : page entièrement construite depuis le dashboard
- À propos, équipe et délégations, rapports d'activité, soutenir, contact (envoi d'e-mail)
- Pages légales : mentions légales, confidentialité, cookies
- Responsive (375 / 768 / 1024 / 1440), référencement par page (titre, description, aperçu réseaux sociaux), chargement des pages à la demande

> **Langue** : interface en français. Version anglaise prévue après la mise en ligne (traduction assistée par DeepL depuis le dashboard, tâche 135) ; le dashboard reste en français.

### Dashboard d'administration

- Connexion sécurisée, session renouvelée automatiquement
- Missions : formulaire par blocs, tarifs, lieux, galerie, Service Civique
- Lieux et délégations
- Témoignages : modération, mise en avant sur l'accueil ; rapports de mission (PDF)
- Médias et actualités : article, lien externe ou fichier, vidéos YouTube, audio
- Actions terrain : pays, thèmes, ODD, galerie
- Page Éducation : sections (ordre, visibilité, tarifs en euros et en francs suisses, boutons) et cartes
- À propos : équipe, partenaires, rapports d'activité
- Galeries par type de mission
- « Pays concerné » (France / Suisse) sur les sections Éducation, les actions terrain et les articles
- Photos redimensionnées et converties en WebP à l'envoi (20 Mo maximum par fichier)
- Sur téléphone : modération des témoignages et publication d'articles

## Installation

### Prérequis

- Docker et Docker Compose. Sous Windows : Docker Engine installé directement dans WSL (`curl -fsSL https://get.docker.com | sudo sh`, puis `sudo usermod -aG docker $USER`) ; Docker Desktop fonctionne aussi mais consomme beaucoup plus de ressources.
- Git
- Port **5432** libre : si un PostgreSQL est déjà installé sur la machine, l'arrêter (`sudo systemctl stop postgresql`).

### 1. Cloner le dépôt

```bash
git clone https://github.com/GwenP88/sens-solidaire.git
cd sens-solidaire
```

### 2. Variables d'environnement

Deux fichiers `.env` sont nécessaires. Copier les modèles puis renseigner les valeurs :

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

- `.env` (racine) : lu par Docker Compose. Mots de passe PostgreSQL (`POSTGRES_PASSWORD`, `DB_APP_PASSWORD`, `DB_OWNER_PASSWORD`) et secrets JWT.
- `backend/.env` : configuration de l'API (Resend, mot de passe du compte admin, e-mail de contact).

Les secrets JWT se génèrent avec `openssl rand -base64 48` (deux valeurs différentes).

### 3. Lancer les conteneurs

```bash
docker compose up -d --build
```

### 4. Créer les comptes PostgreSQL

À faire une seule fois, à la première installation. Les mots de passe doivent être ceux de `DB_OWNER_PASSWORD` et `DB_APP_PASSWORD` du `.env` racine.

```bash
docker compose exec -T postgres psql -U postgres -d sensolidaire \
  -v owner_password='MOT_DE_PASSE_OWNER' -v app_password='MOT_DE_PASSE_APP' \
  < backend/prisma/roles.sql
```

### 5. Préparer la base de données

```bash
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx prisma generate
docker compose exec backend node prisma/seed.js
```

Le seed crée uniquement le compte administrateur. Tous les contenus se saisissent ensuite dans le dashboard.

### 6. Accéder à l'application

| Service | Adresse |
|---|---|
| Site | http://localhost:5173 |
| Dashboard | http://localhost:5173/admin |
| API (santé) | http://localhost:3001/api/health |

Pour consulter la base directement : `docker compose exec postgres psql -U postgres -d sensolidaire` (Prisma Studio ne fonctionne pas dans Docker avec Prisma 7).

### Connexion au dashboard

- **E-mail** : `admin@sensolidaire.org`
- **Mot de passe** : celui défini dans `ADMIN_PASSWORD` (`backend/.env`)

## Structure du dépôt

```
sens-solidaire/
├── frontend/                  Application React (voir frontend/README.md)
│   ├── src/
│   │   ├── components/        layout, ui, admin, missions, navigation, media, education...
│   │   ├── pages/             une page par route (admin/ : pages du dashboard)
│   │   ├── services/api/      appels HTTP : un fichier par ressource + client.js + index.js
│   │   ├── hooks/             useSEO, useCountUp, useRefreshOnFocus
│   │   ├── utils/             fonctions et constantes partagées
│   │   └── index.css          design system (Tailwind v4 : @theme et @utility)
│   ├── tests/                 Vitest + React Testing Library
│   ├── scripts/               optimisation des images statiques
│   └── public/images/         images statiques
│
├── backend/                   API Express (voir backend/README.md)
│   ├── src/                   routes, controllers, services, middlewares, utils, config
│   ├── prisma/                schema.prisma, migrations SQL, roles.sql, seed.js
│   ├── public/uploads/        fichiers envoyés depuis le dashboard
│   └── tests/                 Jest : unit/ (sans base) + intégration Supertest
│
├── docs/                      documentation (voir docs/README.md)
├── .github/workflows/ci.yml   intégration continue
└── docker-compose.yml         les 3 services : postgres, backend, frontend
```

## Tests

**Plus de 500 tests automatisés** : 121 unitaires et 244 d'intégration côté backend, 165 côté frontend (9 décembre 2026).

| Commande | Ce qu'elle lance | Base de données |
|---|---|---|
| `docker exec sensolidaire_backend npm run test:unit` | tests unitaires backend (146) | Non |
| `docker exec sensolidaire_backend npm run test:integration` | tests d'intégration backend (routes HTTP réelles) | **Base de test** `sensolidaire_test` |
| `docker exec sensolidaire_frontend npm run test:run` | tests frontend (165) | Non |
| `cd frontend && npm run test:run` (sur le poste) | idem + test de cohérence front / back | Non |

> **Tests d'intégration isolés (tâche 214, 9 décembre 2026)** : ils tournent sur une base dédiée, `sensolidaire_test`, avec ses 2 comptes PostgreSQL propres, jamais sur la base de développement. Mise en place et commandes : [`backend/README.md`](./backend/README.md#tests).
> - **Base** : construite par les migrations versionnées, ne contient que le compte admin de test et ce que créent les tests (aucune donnée réelle). Les comptes de test n'ont aucun droit sur la base de développement.
> - **Garde-fous** : avant le premier test, une connexion réelle vérifie la base, le compte et le marqueur de la base de test ; une configuration absente, invalide ou ambiguë arrête tout.
> - **Fichiers** : écrits dans un dossier temporaire du conteneur, jamais dans `backend/public/uploads/`.
> - **Isolation stricte** (arbitrage A15) : les comptes de test ne peuvent pas se connecter à la base de développement, ni l'inverse.
> - **Verrou** (arbitrage A16) : une seule opération à la fois sur l'environnement de test (tests d'intégration, préparation, réinitialisation) ; la seconde est refusée aussitôt avec « Environnement de test occupé par une autre session. » Fonctionnement et marche à suivre : [`backend/README.md`](./backend/README.md#verrou-de-lenvironnement-de-test-arbitrage-a16).
> - **Services externes** : aucune clé Resend, requêtes `fetch` bloquées (le SDK Resend passe par `fetch`) ; aucun e-mail ne part. Ce n'est pas un blocage de tout le réseau.
> - Les enregistrements créés restent marqués `jest-test` et nettoyés avant et après (règle conservée par prudence).

### Backend — tests unitaires (`backend/tests/unit/`)

| Fichier | Ce qui est vérifié |
|---|---|
| `validation.test.js` | `isFilled`, `isValidYear`, `isValidSlug` |
| `slugify.test.js` | accents, ponctuation, longueur maximale, adresse toujours valide |
| `shortDescription.test.js` | repère `---`, coupe en fin de phrase, jamais en plein mot |
| `odds.test.js` | les 17 ODD ont une catégorie, dédoublonnage des thèmes |
| `countries.test.js` | code drapeau, pays inconnu, tri à la française |
| `youtube.test.js` | formats de liens acceptés, liens piégés refusés |
| `prismaErrors.test.js` | `P2025` → 404, `P2002` → 409 |
| `jwt.test.js` | durées des jetons, secrets distincts, jeton expiré ou falsifié refusé |
| `authMiddleware.test.js` | 401 sans jeton ou jeton invalide, 403 si le rôle n'est pas admin |
| `testEnv.test.js` | garde-fous des tests d'intégration : configuration absente, invalide ou ambiguë refusée, aucun mot de passe dans les messages, suppression limitée au dossier de test |
| `testLock.test.js` | verrou de l'environnement de test : même clé et même message côté JavaScript et SQL, base créée « en préparation », détection des processus restants |

### Backend — tests d'intégration (`backend/tests/`)

Un scénario commun ([`tests/helpers/adminCrud.js`](./backend/tests/helpers/adminCrud.js)) est joué sur chaque ressource du dashboard (articles, actions terrain, lieux, équipe, partenaires, rapports d'activité, rapports de mission, sections et cartes Éducation) : refus sans jeton, champ obligatoire manquant, création, lecture, 404 sur un identifiant inexistant, modification, visibilité sur le site public, mise en pause, réactivation, suppression.

| Fichier | Ce qui est vérifié |
|---|---|
| `Auth.integration.test.js` | connexion, même message pour un e-mail inconnu et un mauvais mot de passe, cookie `HttpOnly` + `SameSite=Strict`, rotation du refresh token, déconnexion |
| `Public.integration.test.js` | routes publiques : formats, filtres, aucun contenu en pause ni témoignage non validé exposé |
| `Security.integration.test.js` | en-têtes Helmet, CORS, toutes les routes admin fermées sans jeton |
| `Contact.integration.test.js` | validation du formulaire de contact |
| `Missions.admin.test.js` | CRUD des missions |
| `Testimonials.admin.test.js` | modération, protection contre l'affectation de champs non autorisés |
| `Upload.security.test.js` | nom de fichier piégé, type refusé, envoi admin sans jeton, fichier écrit dans le dossier de test |
| `TestEnvironment.integration.test.js` | isolation (tâche 214) : base et compte réellement utilisés, refus de la base de développement, aucun droit des comptes de test sur celle-ci, dossier de fichiers, aucun e-mail possible |
| `TestLock.integration.test.js` | verrou (A16) : détenu pendant le lancement, seconde acquisition refusée aussitôt, préparation et second lancement des tests refusés sans rien modifier |
| `*.admin.test.js` (autres) | scénario commun + cas propres à chaque ressource (doublons → 409, vidéos YouTube…) |

### Frontend (`frontend/tests/`)

| Dossier | Ce qui est vérifié |
|---|---|
| `unit/` | référencement (`useSEO`), validation, résumé automatique, ODD, texte mis en forme, appels API de la page Éducation, messages d'erreur du dashboard |
| `unit/duplicatedRules.test.js` | les règles dupliquées entre front et back donnent les mêmes résultats (exécuté sur le poste uniquement : le conteneur ne voit pas `backend/`) |
| `components/` | accessibilité, modales, tableau et navigation du dashboard, éléments de formulaire, filtres, liens YouTube |
| `pages/` | avec API simulée : Témoignages, Notre impact, Éducation, liste des lieux, formulaire d'article |
| racine | `Button`, `LignesToPuces`, `TestimonialForm`, `LoginAdmin`, filtres, YouTube |

### Intégration continue (GitHub Actions)

Fichier [`.github/workflows/ci.yml`](./.github/workflows/ci.yml), déclenché à chaque push sur `dev` et `main`, et à chaque pull request vers `dev` ou `main`. Trois blocs en parallèle :

| Bloc | Étapes |
|---|---|
| Frontend | `npm ci` → lint (0 erreur exigée) → tests → build |
| Backend (unitaires) | `npm ci` → `npm run test:unit` |
| Backend (intégration) | serveur PostgreSQL 16 **jetable** → base `sensolidaire` reconstruite comme au déploiement (`prisma migrate deploy` → `roles.sql`) → base de test (`prisma/test-database.sql` → `npm run test:db:prepare`) → `npm run test:integration` |

- Le serveur de la CI est créé vide puis détruit à chaque passage : aucune donnée réelle n'est touchée. Il vérifie aussi que les migrations reconstruisent la base depuis zéro, comme en production.
- Même mécanisme de base de test qu'en local (mêmes scripts, mêmes garde-fous) : seuls l'hôte et les mots de passe (factices) changent.
- La branche `main` est protégée : on n'y arrive que par pull request, mergeable seulement si les 3 blocs sont verts.

### Tests manuels

Runbook Postman : [`docs/test_postman_back.md`](./docs/test_postman_back.md).

### Sécurité des dépendances

`npm audit` (frontend et backend) avant chaque merge sur `dev`. Suivi dans [`docs/veille.md`](./docs/veille.md).

## Auteures

| Personne | Rôle |
|---|---|
| Gwen Pichot | conception UX / UI (maquettes Figma), développement frontend et dashboard, développement depuis septembre 2026 |
| Alison Amblard | développement backend et dashboard, audit de sécurité (jusqu'à fin août 2026) |

## Liens

- **Dépôt GitHub** : [github.com/GwenP88/sens-solidaire](https://github.com/GwenP88/sens-solidaire)
- **Documentation** : [`docs/README.md`](./docs/README.md)
- **Planning** : [`docs/planning.md`](./docs/planning.md)
- **Design system** : [`docs/guide-de-style.md`](./docs/guide-de-style.md)

> **Production** : pas encore déployé. Mise en ligne prévue sur un VPS OVH (domaine `sensolidaire.org`).
