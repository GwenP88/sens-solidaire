# Planning de développement — Sens Solidaires
*Gwen Pichot · Alison Amblard (jusqu'à fin août 2026)*

**Légende** : ✅ Fait · 🔵 Partiel · ❌ Pas fait · ➡️ Repris dans une autre tâche (numéro indiqué)

Ce qui reste à faire est regroupé dans la **[Phase 4](#phase-4--finalisation-avant-livraison-à-partir-du-7-décembre-2026)**, dans l'ordre de réalisation.

---

## Phase 1 — MVP (28 mai › 3 juillet 2026)

### Semaine 1 — 28 › 30 mai · Initialisation

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 1 | Gwen | Repo GitHub + monorepo + branches | ✅ |
| 2 | Gwen | React + Tailwind CSS v4 + Vite + React Router | ✅ |
| 3 | Alison | Node.js + Express + route /api/health | ✅ |
| 4 | Alison | PostgreSQL + Prisma v7 + tables MVP | ✅ |
| 5 | Ensemble | Docker Compose + Dockerfiles dev | ✅ |
| 6 | Ensemble | .env + .gitignore + test docker compose up | ✅ |

### Semaine 2 — 2 › 6 juin · Fondations frontend + authentification

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 7 | Gwen | Système de composants Figma complet | ✅ |
| 8 | Gwen | Page Accueil assemblée dans Figma | ✅ |
| 9 | Gwen | Tailwind — design system | ✅ |
| 10 | Gwen | Composants de base : Button, Badge, Modal | ✅ |
| 11 | Gwen | Layout global : Navbar + Footer + Outlet | ✅ |
| 12 | Gwen | Page Accueil statique | ✅ |
| 13 | Gwen | Page Login admin | ✅ |
| 14 | Alison | Auth JWT : login / logout / refresh token | ✅ |
| 15 | Alison | Middleware authMiddleware | ✅ |
| 16 | Alison | Route POST /api/auth/login + bcrypt | ✅ |
| 17 | Alison | Seed BDD — données de test | ✅ |
| 18 | Ensemble | Test connexion front ↔ back + Docker | ✅ |

### Semaine 3 — 9 › 13 juin · Missions

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 19 | Gwen | Page Accueil connectée API | ✅ |
| 20 | Gwen | Page /missions — 4 sections + filtres + AnchorNav | ✅ |
| 21 | Gwen | Page /missions/:slug — détail mission | ✅ |
| 22 | Alison | Seed BDD — données réalistes | ✅ |
| 23 | Alison | GET /api/missions | ✅ |
| 24 | Alison | GET /api/missions/:slug complet | ✅ |
| 25 | Alison | Service + Controller missions | ✅ |

### Semaine 4 — 16 › 20 juin · Témoignages + Contact + Pages secondaires

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 26 | Gwen | Page /temoignages | ✅ |
| 27 | Gwen | GET + POST /api/testimonials | ✅ |
| 28 | Gwen | Page /contact + ContactForm + RGPD | ✅ |
| 29 | Gwen | POST /api/contact + Resend | ✅ |
| 30 | Gwen | Pages légales | ✅ |
| 31 | Gwen | Page /soutenir | ✅ |
| 32 | Gwen | Page /rapports-activite | ✅ |
| 33 | Gwen | Page /a-propos | ✅ |
| 34 | Gwen | Page /equipe | ✅ |
| 35 | Alison | CRUD /api/admin/missions (back) | ✅ |
| 36 | Alison | Dashboard admin — sidebar + layout + routes protégées | ✅ |
| 37 | Alison | PATCH modération témoignages | ✅ |
| 38 | Ensemble | Flux soumission → modération → affichage | ✅ |

### Semaine 5 — 23 › 27 juin · Dashboard + Responsive

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 39 | Alison | Dashboard : CRUD missions front | ✅ |
| 40 | Alison | Dashboard : modération témoignages | ✅ |
| 41 | Alison | Dashboard : routage email contact | ✅ |
| 42 | Gwen | Responsive mobile-first toutes pages MVP | ✅ |
| 43 | Gwen | Harmonisation CSS | ✅ |

### Semaine 6 — 30 juin › 3 juillet · Finalisation du MVP

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 44 | Gwen | Migration pages restantes | ✅ |
| 45 | Gwen | LocationDetail enrichi | ✅ |
| 46 | Gwen | BDD — 5 migrations | ✅ |
| 47 | Gwen | Seed refacto | ✅ |
| 48 | Gwen | FooterCta dynamique par route | ✅ |
| 49 | Gwen | Education.jsx refonte | ✅ |
| 50 | Gwen | Renommage "Sens Solidaire" → "Sens Solidaires" | ✅ |
| 51 | Gwen | Home — CTA + actualités + logos partenaires | ✅ |
| 52 | Ensemble | Merge dev-front → dev | ✅ |
| 53 | Ensemble | Livraison du MVP (validé par la cliente en démo) | ✅ |
| 54 | Gwen | Navbar dropdown missions dynamique | ✅ |
| 55 | Gwen | MissionFormPage complet (9 blocs) | ✅ |
| 56 | Gwen | pricingService + mediaService + routes | ✅ |
| 57 | Gwen | MissionDetail refonte complète | ✅ |
| 58 | Gwen | Seed reformaté (texte brut + JSON) | ✅ |

---

## Phase 2 — Dashboard étendu + qualité (7 juillet › 1er août 2026)

### Semaine 7 — 7 › 11 juillet · Dashboard étendu

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 59 | Alison | Dashboard : gestion médias → repris en 124 | ➡️ |
| 60 | Alison | Dashboard : gestion équipe (CRUD) → repris en 118 | ➡️ |
| 61 | Alison | Dashboard : gestion rapports d'activité → repris en 119 | ➡️ |
| 62 | Alison | Dashboard : CRUD actions terrain + pays + tags → repris en 122 | ➡️ |
| 63 | Alison | Dashboard : responsive → repris en 125 | ➡️ |
| 64 | Alison | APIs restantes : locations, équipe → repris en 116 et 118 | ➡️ |
| 65 | Gwen | Upload Multer | ✅ |
| 66 | Alison | Tests d'intégration dashboard → repris en 126 | ➡️ |

### Semaine 7 (suite) · Documentation, qualité et dette technique

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 67 | Gwen & Alison | README.md complet | ✅ |
| 68 | Alison | FK mission_id sur MissionReport | ✅ |
| 69 | Gwen | Extraction LignesToPuces réutilisable | ✅ |
| 70 | Gwen | Setup Vitest + React Testing Library | ✅ |
| 71 | Gwen | Tests unitaires frontend | ✅ |
| 72 | Gwen | Résolution vulnérabilité npm audit | ✅ |

### Semaine 8 — 14 › 18 juillet · Finitions front

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 73 | Gwen | Accessibilité basique → repris en 173 | ➡️ |
| 74 | Gwen | SEO basique → repris en 174 | ➡️ |
| 75 | Gwen | Lazy loading → repris en 130 | ➡️ |
| 76 | Gwen | maxLength 280 textarea témoignage → repris en 132 | ➡️ |
| 77 | Gwen | Buffer API (V2) → repris en 150 | ➡️ |
| 78 | Gwen | PageLayout — factorisation → repris en 133 | ➡️ |
| 79 | Ensemble | Corrections bugs post-recette → repris en 191 (revue de code) | ➡️ |
| 80 | Ensemble | Gel du code — pause estivale (18 juillet) | ✅ |

### 1er août · Reprise

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 81 | Gwen | Hard delete missions (transaction) | ✅ |
| 82 | Gwen | Location ↔ Mission many-to-many | ✅ |
| 83 | Gwen | ServiceCiviqueFormPage + ServiceCiviquePage | ✅ |
| 84 | Gwen | ServiceCiviqueDetail.jsx (page publique) | ✅ |
| 85 | Gwen | country_preposition éditable | ✅ |
| 86 | Gwen | Champs competences + info_service_civique_url | ✅ |
| 87 | Gwen | Garde-fou type Mission/ServiceCiviqueDetail | ✅ |
| 88 | Gwen | FormElements.jsx — composants formulaire partagés | ✅ |

### Août 2026

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 89 | Alison | Audit sécurité 26/08 (7 failles, droits BDD séparés) | ✅ |

---

## Phase 3 — Développement solo (18 septembre › 23 novembre 2026)

### Bloc A — UX dashboard

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 90 | Gwen | Modal dashboard réutilisable | ✅ |
| 91 | Gwen | Bouton pause/reprise → modale perso | ✅ |
| 92 | Gwen | Retirer bouton "Voir toutes les actions" (Impact) | ✅ |
| 93 | Gwen | Corriger doublon "Réserver le vol" | ✅ |
| 94 | Gwen | Revoir mise en page MissionDetail (inclus/tarifs) | ✅ |
| 95 | Gwen | Upload dashboard — redimensionnement + WebP | ✅ |
| 96 | Gwen | Saisir contenu des 5 missions existantes | ✅ |
| 97 | Gwen | Optimiser tous les placeholders | ✅ |
| 98 | Gwen | Description courte auto (marqueur `---`) | ✅ |
| 99 | Gwen | ~~Drag & drop galerie (annulé, absorbé ailleurs)~~ | ✅ |
| 100 | Gwen | ~~Gras/souligné dashboard (annulé, remplacé par TipTap)~~ | ✅ |
| 101 | Gwen | Lien formulaire contact — étape "Comment partir" | ✅ |
| 102 | Gwen | ~~Retirer légende upload hero (annulé, utile si inversion des deux images uploadée entre hero et illustration section mission)~~ | ✅ |
| 103 | Gwen | Bug alternance couleurs MissionDetail | ✅ |
| 104 | Gwen | Palette de couleurs dédiée au dashboard | ✅ |
| 105 | Gwen | Navigation par ancre MissionFormPage | ✅ |
| 106 | Gwen | Refonte galerie — migration BDD | ✅ |
| 107 | Gwen | Refonte galerie — MissionFormPage simplifié | ✅ |
| 108 | Gwen | Refonte galerie — nouvelle page Galerie dashboard | ✅ |
| 109 | Gwen | Passer de 10 à 15-20 photos galerie publique → repris en 148 | ➡️ |
| 110 | Gwen | Fusionner Service Civique dans Missions (sidebar) | ✅ |
| 111 | Gwen | Supprimer MissionForm.jsx (code mort) | ✅ |
| 112 | Gwen | Pré-remplir tarifs/inclus standards | ✅ |
| 113 | Gwen | Formulaire témoignage avec pays Service Civique, ancres de démo supprimées | ✅ |
| 115 | Gwen | Galerie Groupe jeunes / Congé solidaire | ✅ |

### Bloc B — Dashboard : CRUD manquants

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 116 | Gwen | CRUD Location (admin) | ✅ |
| 117 | Gwen | Délégation créée et modifiée depuis le formulaire d'un lieu (liste, pause et suppression : voir 184) | 🔵 |
| 117A | Gwen | Réintégrer en base les vraies données Lieux/Délégations via le dashboard | ✅ |
| 117B | Gwen | Nettoyer `seed.js` (délégation, ancres, lieux) | ✅ |
| 117C | Gwen | Page Lieu détail — bloc infos pratiques étiré sur toute la hauteur des 2 blocs de gauche | ✅ |
| 118 | Gwen | CRUD TeamMember (admin) | ✅ |
| 119 | Gwen | CRUD ActivityReport (admin) | ✅ |
| 120 | Gwen | CRUD Logo/partenaire (admin) | ✅ |
| 120A | Gwen | Remplir le site : logos | ✅ |
| 121 | Gwen | CRUD Testimonial + rapport de mission (admin) | ✅ |
| 121A | Gwen | Bouton « Vous êtes partis en mission ? Racontez-nous » sur la page Témoignages | ✅ |
| 121B | Gwen | Même bouton sur MissionDetail (visible même sans témoignage) | ✅ |
| 121D | Gwen | Code mort retiré : pages ServiceCiviqueDetail (public) et ServiceCiviquePage (dashboard), inaccessibles depuis la fusion Service Civique dans Missions | ✅ |
| 122 | Gwen | CRUD FieldAction + pays + tags (admin) | ✅ |
| 124 | Gwen | CRUD MediaPost / articles (admin) | ✅ |

### Priorités de novembre

| N° | Qui | Tâche | Statut |
|---|---|---|---|
| 124B | Gwen | Envoi de fichiers mp3 / mp4 + adresse réelle d'un fichier envoyé (`isUploadedFile`) | ✅ |
| 124C | Gwen | `MediaCard` / `MediaDetail` : `<a href>` → `<Link>` pour les liens internes | ✅ |
| 127 | Gwen | `alert()` remplacés par `ErrorModal` + messages `ADMIN_ERRORS` (8 pages) ; formulaire témoignage public : erreur affichée dans le formulaire | ✅ |
| 170 | Gwen | Filtres pays dérivés des vraies données (`buildCountryOptions`) au lieu d'une liste figée, sans nouvelle route (voir décision 60) | ✅ |
| 128 | Gwen | Découper `services/api.js` (1 125 lignes) en un fichier par ressource dans `services/api/` + `index.js` | ✅ |
| 125 | Gwen | Dashboard sur téléphone — modération des témoignages et publication d'articles, barre de navigation en haut, avertissement sur les autres pages | ✅ |
| 126 | Gwen | Tests d'intégration (CRUD du dashboard, auth, routes publiques, sécurité, contact) + tests unitaires back / front | ✅ |
| 126B | Gwen | Erreur 500 → 404 sur un id inexistant (erreurs Prisma traduites dans `app.js`) ; CORS refusé → 403 | ✅ |
| 129 | Gwen | Ménage : commentaires traduits, imports inutilisés, fichiers de test et CV retirés du suivi Git | ✅ |
| 123 | Gwen | Vidéos YouTube dans le carrousel des articles (miniature, lecteur youtube-nocookie au clic, portrait conservé) | ✅ |
| 175 | Gwen | Docker installé directement dans WSL : sauvegarde `pg_dump`, recréation des comptes PostgreSQL, restauration | ✅ |
| 176 | Gwen | Intégration continue GitHub Actions (lint, tests, build, tests d'intégration sur base jetable) ; `main` protégée | ✅ |
| 177 | Gwen | `npm audit fix` front et back : plus aucune vulnérabilité critical ni high | ✅ |

### Bloc C — Page Éducation et sensibilisation

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 172 | Gwen | Contenu dynamique — **une section type** (`EducationSection`) que la cliente crée, ordonne, masque : petit titre, titre, texte mis en forme, infos pratiques (public, tarif en € et en CHF), 3 boutons max (lien ou PDF), photos et cartes en carrousel. Fixes : hero, menu d'ancres, bloc ODD, appel à contacter | ✅ |
| 172A | Gwen | CRUD dashboard — formulaire de section, cartes créées à part et reliées à une section | ✅ |
| 172C | Gwen | Tests d'intégration (sections, cartes, rattachement) + tests front | ✅ |
| 172D | Gwen | Rattachement France / Suisse / Commun sur les sections Éducation, les actions terrain et les articles — « Pays concerné » dans les 3 formulaires et les 3 listes | ✅ |
| 172E | Gwen | Pages `/france` et `/suisse` → Phase 4, étape 4 | ➡️ |
| 178 | Gwen | Section ODD partagée : `SectionODD` (Notre impact, Éducation) et `BandeauODD` (accueil) | ✅ |

### Bloc D — Finitions front

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 173 | Gwen | Accessibilité basique (boutons-liens, lien d'évitement, focus visible, modales, icônes nommées) | ✅ |
| 174 | Gwen | SEO basique (`useSEO` sur toutes les pages publiques) | ✅ |
| 130 | Gwen | Lazy loading des pages et des images | ✅ |
| 131 | Gwen | Images statiques en WebP | ✅ |
| 132 | Gwen | maxLength des textarea → Phase 4, étape 4 | ➡️ |
| 133 | Gwen | PageLayout — factorisation → Phase 4, étape 4 | ➡️ |
| 137 | Gwen | ~~Seed avec les contenus réels~~ — abandonné : les contenus se saisissent dans le dashboard (Bloc F) | ➡️ |

### 21 › 23 novembre · Corrections après démonstration

| # | Dev | Tâche | Statut |
|---|---|---|---|
| — | Gwen | Rechargement silencieux : témoignages à modérer (retour sur l'onglet + toutes les 60 s), pages publiques au retour sur l'onglet (`useRefreshOnFocus`) | ✅ |
| — | Gwen | Adresse de page déjà utilisée : message clair et champ encadré en rouge (formulaire mission) | ✅ |
| — | Gwen | Photo des témoignages dans le carrousel de l'accueil ; galerie de la page mission masquée sans photo | ✅ |
| — | Gwen | Déconnexion révoquée côté serveur (refresh token effacé en base, cookie supprimé), déconnexion locale garantie même si le serveur ne répond pas | ✅ |

---

## Phase 4 — Finalisation avant livraison (à partir du 7 décembre 2026)

Ordre réorganisé le 9 décembre après l'audit de préparation à la mise en production : rapport figé dans [`audit-production-2026-12-07.md`](./audit-production-2026-12-07.md), arbitrages, statut de chaque constat (SEC-01, DB-02…) et checklist finale dans [`suivi-mise-en-production.md`](./suivi-mise-en-production.md). Chaque étape s'appuie sur la précédente ; les étapes qui attendent une réponse de Delphine ne bloquent pas les autres. Les tâches dont le périmètre ou la priorité a changé le 9 décembre portent la mention **(9/12)**.

Ce qui était déjà fait avant cette réorganisation :

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 179 | Gwen | Retrait des documents liés à la formation, README réécrits, docs nettoyées (`decisions.md`, guide de style, commandes, planning, veille, CLAUDE.md) | ✅ |
| 180 | Gwen | Journal de bord des 21 › 23 novembre (commits non documentés) | ✅ |
| 181 | Gwen | Merge `dev-front` → `dev` → `main` (pull request #2, CI verte, 7 décembre) | ✅ |
| 189 | Gwen | Tous les appels HTTP passent par `services/api` : `ContactForm.jsx` utilise désormais `sendContactMessage` (`services/api/contact.js`) et affiche le message d'erreur du serveur | ✅ |
| 190 | Gwen | Messages d'erreur conservés en production : `app.js` remplace aujourd'hui **tous** les messages par « Une erreur est survenue » quand `NODE_ENV=production`, y compris les erreurs de saisie (400, 409) dont la cliente a besoin. Ne masquer que les erreurs 500 → fait : `utils/errorResponse.js` (testé), plus de `code` technique sur une 500 (audit SEC-04, à revérifier en production) | ✅ |

### En cours — Revue de code

**Suspendue le 9 décembre** jusqu'à la validation complète de l'isolation des tests (214) : décision de Gwen (suivi, § 7, G2).

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 191 | Gwen | Cohérence et redondance du code, en 6 étapes : **A** en-têtes manquants (11 fichiers) ✅ · **B** icônes centralisées dans `utils/icons.js` et harmonisées en famille Feather (fermer, menu, flèches, valider / refuser, lieu) ✅ · **C** code dupliqué (jscpd : 4,2 %, 1 263 lignes) : **C1** blocs témoignages / actions / galerie de la page Missions → `MissionType*` ✅ · **C2** modales pause / suppression du dashboard → `PauseConfirmModal` et `DeleteConfirmModal` (18 modales, 7 pages) ✅, puis texte commun à toutes les modales de confirmation (`utils/confirmMessage.js` : action + type, nom, conséquence) ✅ · **C4** hook `useAdminForm` (8 formulaires) ✅ · **C5** formulaire incomplet : même comportement sur les 8 formulaires (remonter en haut + message « Complétez ou corrigez les champs signalés. », aussi en cas de refus du serveur), `useAdminForm` (`failValidation`, `showFormError`) et bandeau `FormErrorBanner` partagé ✅ · C3 (modales d'édition) mis de côté, à revoir selon le contenu · **D** code mort (mesuré avec knip ; garder `Dashboard.jsx` et `ModerationCard.jsx`) : 6 fonctions d'appel à l'API et 8 icônes inutilisées supprimées ; dépendances : `react-world-flags` et `ts-node` retirées, `pg` et `@jest/globals` déclarées (utilisées directement) ; gardés volontairement : `optimize-images.js` + `sharp`, `deleteFile` (206), copie backend des règles YouTube ✅ · **E** découpage des fichiers de plus de 400 lignes · **F** en-têtes raccourcis à 1-2 lignes (le détail va à côté du code concerné) | 🔵 |

### Étape 1 — Consolidation documentaire des arbitrages

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 222 | Gwen | Arbitrages de l'audit intégrés : `suivi-mise-en-production.md`, `questions-cliente.md` (sections 8 à 10), planning, CLAUDE.md, `decisions.md`, `sauvegarde-restauration.md` — relus et validés par Gwen le 9 décembre, décisions G1 à G6 intégrées | ✅ |

### Étape 2 — Isolation de l'environnement de test (prérequis de toute correction applicative)

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 214 | Gwen | **(9/12, avancée du backlog, prérequis)** Environnement de test isolé (audit TEST-01, arbitrage A5) : base de test dédiée dans l'instance PostgreSQL locale, identifiants distincts, garde-fou qui refuse de lancer les tests sur une autre base, fichiers envoyés pendant les tests isolés, aucun appel réel à un service externe, mécanismes de la CI réutilisés, contenus et fichiers réels vérifiés intacts avant / après → **réalisé le 9 décembre** (base `sensolidaire_test`, garde-fous `tests/setup/`, 244 tests d'intégration verts), en attente de validation de Gwen, du commit technique et de la CI distante | 🔵 |

### Étape 3 — Fondations techniques

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 201 | Gwen | Passer de Node.js 20 (plus maintenu depuis avril 2026) à une version LTS maintenue : Dockerfiles et CI, puis tous les tests (voir `veille.md`, 07/12). Mettre aussi à jour les actions GitHub `actions/checkout@v4` et `actions/setup-node@v4`, signalées comme obsolètes par la CI. **(9/12)** Même version en développement, tests, CI et production ; compatibilité React, Vite, Express, Prisma vérifiée ; vulnérabilités restantes (`effect`) analysées selon leur exploitabilité réelle, sans mise à jour forcée (audit SEC-07) | ❌ |
| 211 | Gwen | **(9/12, avancée de l'étape 9 — validé par Gwen, G1)** Dérive des migrations (audit DB-01, arbitrage A13) : migration `20260921110313_add_service_civique_destination` et table vide `ServiceCiviqueDestination` présentes en base locale, absentes du dépôt (origine : hypothèse abandonnée le 21 septembre). Sauvegarde, inspection en lecture, méthode non destructive **présentée à Gwen et validée avant exécution (G3)**, puis `prisma migrate status` sans écart. Avant l'étape 4, qui ajoute des migrations | ❌ |

### Étape 4 — Authentification, comptes, rôles et sessions

Le socle se prépare sans attendre Delphine ; les restrictions du rôle Service civique viendront de ses réponses (`questions-cliente.md`, V1 à V7).

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 203 | Gwen | **(9/12, périmètre élargi)** Sessions (audit SEC-03, arbitrage A6) : plusieurs sessions indépendantes par compte (ordinateur, téléphone, onglets), un seul renouvellement du jeton à la fois, plus de déconnexion injustifiée ni de saisie perdue, fermeture d'une session sans fermer les autres, révocation, nettoyage des sessions expirées. Tests de concurrence (appels, onglets, appareils, comptes) | ❌ |
| 217 | Gwen | **(9/12, nouvelle, reprend 166)** Compte Service civique (arbitrage A6) : rôles Administrateur et Service civique distincts, mêmes droits sur les contenus au départ (consulter, créer, modifier, supprimer, publier, modérer), gestion des comptes réservée à l'administrateur, désactivation d'un accès, toutes les routes protégées vérifiées (aujourd'hui `authMiddleware` n'accepte que `admin`). Pas de moteur de permissions personnalisables | ❌ |
| 207 | Gwen | **(9/12, périmètre élargi)** Seed (audit DEP-02) : ne plus afficher le mot de passe ; créer les deux comptes ; une relance ne réinitialise ni compte, ni mot de passe, ni donnée ; procédures de changement et de récupération des accès écrites dans `commandes.md` | ❌ |
| 218 | Gwen | **(9/12, nouvelle)** Changement de mot de passe depuis le dashboard — seulement si Delphine le demande (V7) | ❌ |

### Étape 5 — Routes publiques, témoignages et envois de photos

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 202 | Gwen | Limites de débit sur la connexion, le contact, le dépôt de témoignage et l'envoi public de photo (audit SEC-02). **(9/12)** Seuils adaptés aux usages réels, adresse IP réelle du visiteur derrière Nginx, envois publics et authentifiés distingués (arbitrage A12) | ❌ |
| 205 | Gwen | **(9/12, périmètre élargi)** Dépôt de témoignage public (audit SEC-06, arbitrage A12) : tous les champs validés côté serveur ; contenu réel et dimensions des images contrôlés (5 Mo, réencodage WebP conservé) ; photo associée légitime (envoyée pour ce témoignage, non rattachée à un autre contenu) ; photo non publique avant modération ; envois abandonnés nettoyés avec 206. Tests d'abus | ❌ |

### Étape 6 — Validation des URL et CORS

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 213 | Gwen | **(9/12, avancée du backlog en P1)** Validation des URL (audit SEC-08, arbitrage A8) : champs recensés, protocoles autorisés selon l'usage, validation backend et frontend (règle partagée), URL déjà en base contrôlées et signalées sans modification automatique | ❌ |
| 204 | Gwen | CORS : origines ngrok et 192.168.x autorisées seulement hors production (audit SEC-05). **(9/12)** Configuration adaptée à l'architecture finale, sans autorisation excessive | ❌ |

### Étape 7 — Intégrité des données, transactions et opérations concurrentes

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 212 | Gwen | **(9/12, avancée du backlog en P1)** Transactions (audit DB-03, arbitrage A7) : galeries, suppression d'une action terrain, médias associés, mission avec tarifs et PDF, autres écritures interdépendantes ; échecs partiels et nouvelles tentatives côté formulaire ; modifications concurrentes (deux comptes, plusieurs sessions) ; formulaire mission en mode modification après création. Pas de généralisation. Tests qui reproduisent les échecs | ❌ |

### Étape 8 — Cycle de vie des fichiers et conservation des données

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 206 | Gwen | **(9/12, périmètre élargi à tous les fichiers)** Cycle de vie des fichiers (audit DB-02, arbitrage A9) : fichier référencé jamais supprimé, fichier supprimé ou remplacé plus accessible, envois jamais associés repérés, aucune perte en cas d'échec d'enregistrement. **Inventaire des orphelins existants remis à Gwen avant tout nettoyage ; aucune suppression massive sans son autorisation**. **Décision de Gwen (10/12) : aucun fichier orphelin. Supprimer un contenu (mission, lieu, section, carte, projet, publication, membre, partenaire, rapport, témoignage, photo de galerie) supprime aussi ses fichiers du serveur.** Les modales de suppression annoncent déjà « supprimées » (10/12, `frontend/src/utils/confirmMessage.js`) : **tâche à terminer avant la mise en ligne**, sinon ces textes sont inexacts | ❌ |
| 215 | Gwen | **(9/12, avancée du backlog en P1)** Règles de conservation (audit RGPD-03, arbitrage A9) : témoignages refusés (6 mois proposés, M5), témoignages en attente suivis, sessions expirées ou révoquées nettoyées ; règles reportées dans la politique de confidentialité (188). **Décision de Gwen (10/12) : aucun fichier orphelin. Un témoignage effacé à la fin de sa durée de conservation l'est avec sa photo, y compris sur le serveur (voir 206)** | ❌ |

### Étape 9 — Revue des contraintes de la base (Prisma)

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 183 | Gwen | **(9/12, périmètre réduit)** Contraintes réellement utiles (audit DB-04, arbitrage A13) : longueurs maximales, valeurs autorisées, bornes (ODD 1-17, mois 1-12, années), unicités nécessaires, `onDelete` là où un besoin est constaté. `Media` polymorphe et choix documentés conservés ; pas d'index sans besoin démontré ; pas de refonte. Migrations en SQL, données existantes vérifiées avant chaque contrainte | ❌ |

### Étape 10 — RGPD et services tiers

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 208 | Gwen | Polices hébergées sur le site (plus de Google Fonts) et carte Google Maps chargée au clic (audit RGPD-01, avec 186). **(9/12)** Lecteur YouTube au clic revérifié ; inventaire réel des cookies, traceurs et connexions tierces ; bandeau conservé tant que cet inventaire n'est pas fait | ❌ |
| 186 | Gwen | Bouton « Réinitialiser mes préférences de cookies » sans effet : `Cookies.jsx` efface la clé `cookieConsent`, la bannière enregistre `cookie_consent` | ❌ |
| 188 | Gwen | Mentions légales : vrai numéro RNA (en attente de la cliente, voir `questions-cliente.md`) ; domaine corrigé (« senssolidaire.org »), e-mail cliquable ; politique de confidentialité : sous-traitants (Resend, OVH, Google, YouTube) (audit RGPD-02). **(9/12)** Données collectées, durées de conservation (215), droits, éventuelles obligations suisses (M6, M7) | ❌ |

### Étape 11 — Besoins fonctionnels restants

Plusieurs tâches attendent Delphine : elles avancent dès que les réponses arrivent, sans bloquer les étapes suivantes.

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 172E | Gwen | Pages `/france` et `/suisse` : filtre par pays dans l'API, tarif dans la devise du pays, encart « Liens financeurs » avec bouton Copier dans le dashboard | ❌ |
| 184 | Gwen | Délégations : liste, pause et suppression dans le dashboard (aujourd'hui seulement créées et modifiées depuis un lieu ; supprimer un lieu laisse sa délégation orpheline). Au 7 décembre : 2 délégations orphelines en base (Sénégal : « Campement de l'Ile d'Effrane », « ONG AGADA »), à garder ou supprimer avec Delphine | ❌ |
| 185 | Gwen | Vue d'ensemble du dashboard (`/admin`, aujourd'hui « à construire ») | ❌ |
| 187 | Gwen | Case « Se souvenir de moi » (connexion) décorative : aucune logique branchée. La retirer ou la faire fonctionner. **(9/12)** À trancher avec 203 (durée des sessions) | ❌ |
| 132 | Gwen | `maxLength` sur les textarea publics (témoignage fait ; formulaire de contact à faire) | 🔵 |
| 133 | Gwen | PageLayout — factorisation des pages publiques. **(9/12)** Facultatif (audit QUAL-01) | ❌ |
| 129B | Gwen | Lint : 21 avertissements `react-hooks` (`set-state-in-effect`, dépendances des `useEffect`) — refonte des chargements de données. **(9/12)** Facultatif, réévalué seulement en cas de risque réel (audit QUAL-01) | ❌ |

### Étape 12 — Configuration de production

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 138 | Gwen | Dockerfile production (multi-stage). **(9/12)** Compose de production distinct (arbitrage A3) : Nginx + frontend compilé, backend en production, PostgreSQL sur réseau privé, volumes persistants (base, fichiers envoyés), rotation des logs | ❌ |
| 139 | Gwen | VPS + Docker + Nginx + SSL. **(9/12)** VPS OVH, HTTPS renouvelé automatiquement ; sécurité du VPS : SSH par clé, pare-feu, ports strictement nécessaires, mises à jour de sécurité, permissions ; procédure de déploiement et de retour arrière (audit DEP-01) | ❌ |
| 140 | Gwen | Variables d'environnement de production + secrets : **tous** générés à neuf, mots de passe des comptes compris, conservés hors Git. **(9/12)** Prérequis du déploiement ; l'incident historique SEC-01 est clôturé (arbitrage A1) | ❌ |

### Étape 13 — Formulaire de contact et services externes

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 209 | Gwen | Formulaire de contact : domaine `sensolidaire.org` validé dans Resend (DNS OVH), expéditeur du domaine, destinataire obligatoire sans valeur par défaut (audit API-01). **(9/12)** Compte au nom de l'association (M3, M4), configuration vérifiée au démarrage, erreurs d'envoi gérées, conservation des messages chez Resend clarifiée, **test réel de réception** | ❌ |

### Étape 14 — Sauvegardes et restauration (bloquant)

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 210 | Gwen | **(9/12, précisée)** Sauvegardes de production (audit BAK-01, arbitrage A14) : base, fichiers envoyés et configuration de production ; secrets conservés à part ; sessions exclues ; chaque nuit, chiffrées, externes au VPS, rotation (7 jours / 4 semaines / 3 mois, à confirmer : M1, M2), alerte d'échec ; fournisseur comparé (OVH et autres) ; restauration complète testée avant la mise en ligne puis tous les 6 mois ; procédure suivable sans Gwen | ❌ |

### Étape 15 — Supervision, maintenance et documentation de transmission

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 142 | Gwen | Surveillance (UptimeRobot) + tests HTTPS + rotation des logs Docker (audit OPS-01). **(9/12, entier en P1)** Disponibilité du site et de l'API, échecs de sauvegarde, espace disque, certificat ; alertes reçues aussi par l'association (M9) | ❌ |
| 216 | Gwen | **(9/12, avancée du backlog en P1)** `/api/health` vérifie aussi la base, sans détail technique dans la réponse publique (audit OPS-01) | ❌ |
| 219 | Gwen | **(9/12, nouvelle)** Documentation de transmission (arbitrage A4) : installation, déploiement, mises à jour, migrations, sauvegardes, restauration, gestion des incidents — reprise possible par un autre développeur. Aucun identifiant dans Git | ❌ |
| 144 | Gwen | Guide utilisateur du dashboard (PDF) | ❌ |
| 145 | Gwen | Remise des accès à la cliente. **(9/12)** Transmission sécurisée des accès et secrets, comptes au nom de l'association (arbitrage A4) | ❌ |

### Étape 16 — Transfert des données et des fichiers

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 141 | Gwen | Migration BDD production (voir le point d'attention ci-dessous) : structure par `migrate deploy`, puis import des **données seules** (audit DB-01, après 211). **(9/12)** Fichiers envoyés transférés ; vérification des contenus, relations, identifiants, séquences et fichiers ; procédure et retour arrière documentés ; **répétition complète dans un environnement isolé** avant la production (arbitrage A13) | ❌ |

### Étape 17 — Recette technique, fonctionnelle et de sécurité

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 192 | Gwen | Audit de sécurité complet (après les étapes 2 à 16) | ❌ |
| 134 | Gwen | Audit Lighthouse (objectif > 90) — corrections faites, nouvelle mesure à faire | 🔵 |
| 136 | Gwen | Accessibilité WCAG 2.1 AA — audit complet | ❌ |
| 193 | Gwen | SEO : audit complet (sitemap, robots.txt, balises, pages pays, version anglaise) | ❌ |
| 194 | Gwen | Responsive : vérification de toutes les pages et du dashboard (375 / 768 / 1024 / 1440) | ❌ |
| 220 | Gwen | **(9/12, nouvelle)** Recette complète avant la mise en ligne, avec Delphine : parcours du site et du dashboard (deux comptes, plusieurs appareils), contenus, checklist du suivi (§ 10) | ❌ |
| 146 | Gwen | Corrections finales | ❌ |

### Étapes 18 à 20 — Décision, mise en production, vérifications

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 221 | Gwen | **(9/12, nouvelle)** Décision GO / NO GO sur la checklist finale du suivi (§ 10) : aucun GO tant qu'une exigence essentielle n'est pas validée | ❌ |
| 147 | Gwen | Livraison officielle : mise en production, seulement après le GO | ❌ |
| 143 | Gwen | Tests complets en production. **(9/12)** Vérifications après déploiement (suivi, § 9) | ❌ |

### En parallèle — Bloc F : remplir le site avec les données existantes

Tout se saisit dans le dashboard, jamais dans le seed. **Urgent avant la fermeture de l'ancien site** : les fichiers encore hébergés sur WordPress (`wp-content`) disparaîtront avec lui. **À terminer avant l'étape 16** (le transfert emporte ce qui est en base à ce moment-là).

État de la base au 7 décembre : 8 missions, 9 lieux, 10 délégations, 3 témoignages, 10 rapports de mission, 5 rapports d'activité, 17 membres de l'équipe, 22 partenaires, 6 actions terrain, 6 articles, 3 sections et 4 cartes Éducation.

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 119A | Gwen | Équipe et rapports d'activité (17 membres et 5 rapports en base : vérifier avec Delphine qu'il ne manque rien) | 🔵 |
| 121C | Gwen | Rapports de mission et témoignages (10 rapports, 3 témoignages en base) | 🔵 |
| 122A | Gwen | Actions terrain (6 en base) | 🔵 |
| 124A | Gwen | Articles (médias et actualités, 6 en base) | 🔵 |
| 172B | Gwen | Éducation (3 sections, 4 cartes en base) | 🔵 |
| 164 | Gwen | Récupérer tous les PDF de l'ancien site (avancé depuis le backlog V2 : ils disparaîtront avec lui) | ❌ |
| 195 | Gwen | Rapports d'activité : les 5 PDF pointent encore vers l'ancien site WordPress → les télécharger puis les renvoyer via le dashboard | ❌ |
| 196 | Gwen | Fiches PDF des 4 cartes Éducation (ateliers) : encore sur l'ancien site → télécharger puis renvoyer | ❌ |
| 197 | Gwen | 1 article dont la photo ou le lien pointe vers l'ancien site → télécharger puis renvoyer | ❌ |
| 198 | Gwen | « Pays concerné » à renseigner : 6 actions terrain et 6 articles (aucun n'est renseigné) | ❌ |
| 199 | Gwen | 4 cartes Éducation à réenregistrer une fois (recalcul de leur résumé, noté le 12 novembre — à vérifier) | ❌ |
| 200 | Gwen | Contenus encore écrits dans le code, à fournir par Delphine : chiffres clés de l'accueil (StatsBar), page Soutenir, textes de la page À propos (valeurs, activités), texte et chiffres des pages `/france` et `/suisse` | ❌ |

---

> **Point d'attention — Données et déploiement**
>
> - Les données saisies (missions, lieux, témoignages...) vivent dans PostgreSQL : le dashboard n'est qu'une interface, pas un stockage à part.
> - **Une migration Prisma n'est pas un transfert de données.** Appliquer les migrations en production recrée la structure des tables, jamais leur contenu.
> - Base actuelle : PostgreSQL dans Docker, volume `postgres_data`. Les données survivent à `docker compose down`, mais **pas** à la suppression du volume (`down -v`).
> - Au déploiement, la base de production sera une **base neuve** : le contenu actuel ne s'y retrouve pas tout seul.
> - **Plan retenu pour 141** : export de la base locale → création de la base de production → application des migrations (structure) → import des données. Étape par étape, jamais en une seule commande automatique.
> - **Depuis le 9 décembre (arbitrage A13)** : transfert d'abord répété en entier dans un environnement isolé, avec procédure et retour arrière écrits ; fichiers envoyés (`backend/public/uploads/`) transférés et vérifiés avec la base.

---

## Après la mise en ligne de la V1 — Version anglaise

V1 mise en ligne en français seulement ; version anglaise ajoutée ensuite (décision du 10 décembre, L6). Elle ne bloque pas le GO (221).

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 135 | Gwen | **Version anglaise avec traduction assistée par DeepL** (décisions validées le 10/12, détail : `decisions.md` n° 75, `questions-cliente.md` § 8). **1. Traduction initiale** : à partir des nouveaux contenus français de la refonte (anciens textes anglais de WordPress écartés) ; textes fixes de React (menus, boutons, libellés) traduits hors quota API et conservés dans les fichiers de traduction du frontend ; contenus dynamiques déjà saisis traduits, relus, puis enregistrés en anglais dans PostgreSQL, rattachés au contenu d'origine. **2. Dashboard** : champs anglais modifiables dans les formulaires de contenu éditorial ; bouton « Traduire en anglais » = proposition DeepL en anglais britannique, appel via Express (clé API côté serveur uniquement), affichée dans le formulaire pour relecture et correction ; « Enregistrer » sauvegarde les textes anglais, proposés par DeepL, saisis ou collés à la main ; seuls les champs à traduire ou à mettre à jour sont envoyés (un champ modifié est renvoyé en entier) ; une proposition ne devient publique qu'après enregistrement. **3. Site public** : tout visiteur choisit le français ou l'anglais avec le bouton FR / EN ; le choix « EN » affiche les textes fixes anglais et les contenus anglais enregistrés ; un contenu pas encore traduit s'affiche en français (marqué `lang="fr"`) ; la navigation publique n'appelle jamais DeepL. Le dashboard reste en français. **PDF** : version anglaise facultative fournie par Delphine pour chaque PDF (guide du volontaire, rapports d'activité, documents des publications) ; la version anglaise du site propose le PDF anglais, sinon le PDF français ; pas de traduction de fichiers par DeepL (quota, mise en page, absence de relecture). **4. Quota** : DeepL API Developer (1 million de caractères gratuits au total) ; volume des nouveaux contenus mesuré avant la traduction initiale ; quota épuisé = message clair dans le formulaire, saisie manuelle et enregistrement toujours possibles, traductions publiées toujours visibles ; forfait payant seulement sur décision explicite de Delphine, le site reste utilisable en saisie manuelle. **Reste à définir à l'implémentation** : modèle de données, liste des champs traduits par formulaire, bibliothèque de traduction du frontend. **Calendrier (L6, 10/12)** : V1 mise en ligne en français seulement, version anglaise ajoutée ensuite : la tâche ne bloque pas le GO (221). Elle sera suivie de sa propre recette (sécurité, données, fonctionnalités, contenus, référencement). D'ici là, ne rien figer qui gênerait l'ajout des champs anglais (183) | ❌ |

## Backlog V2 — Après la livraison

| # | Dev | Tâche | Statut |
|---|---|---|---|
| 148 | Gwen | Passer de 10 à 15-20 photos dans la galerie publique (à voir avec la cliente) | 🔵 |
| 149 | Gwen | Contenu générique éditable | ❌ |
| 150 | Gwen | Buffer API — brouillon réseaux sociaux à la publication d'un article | ❌ |
| 151 | Gwen | Instagram oEmbed | ❌ |
| 152 | Gwen | Latitude / longitude sur Location | ❌ |
| 153 | Gwen | Intégration Google Maps propre | ❌ |
| 154 | Gwen | `location_id` sur Delegation | ❌ |
| 155 | Gwen | Sélection manuelle des actions terrain de l'accueil | ❌ |
| 156 | Gwen | TipTap — éditeur riche | ❌ |
| 157 | Gwen | Chiffres clés de l'accueil (StatsBar) modifiables depuis le dashboard | ❌ |
| 158 | Gwen | Suisse / France sur l'éducation → repris en 172D et 172E | ➡️ |
| 159 | Gwen | Congé solidaire Sumatra | ❌ |
| 160 | Gwen | `MissionFieldAction` (many-to-many) | ❌ |
| 161 | Gwen | `mission_id` sur MediaPost | ❌ |
| 162 | Gwen | Seed non autonome — sans objet : le seed ne crée plus que le compte admin | ✅ |
| 163 | Gwen | Recadrage d'image côté dashboard | ❌ |
| 164 | Gwen | Récupérer tous les PDF de l'ancien site → avancé en Phase 4, Bloc F | ➡️ |
| 165 | Gwen | HEIC non supporté par Sharp | ❌ |
| 166 | Gwen | Compte admin + compte invité (rôles) → repris en Phase 4, tâche 217 (compte Service civique, 9 décembre) | ➡️ |
| 167 | Gwen | Infobulles stylées dans le dashboard (au lieu du `title` natif) | ❌ |
| 168 | Gwen | Défilement restauré au mauvais endroit après F5 (pages à chargement dynamique) | ❌ |
| 169 | Gwen | Découper `api.js` par domaine → fait en 128 | ➡️ |
| 171 | Gwen | Fabrique générique `createResourceApi('team-members')` pour les fonctions CRUD standard | ❌ |
