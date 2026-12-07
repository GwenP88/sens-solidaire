# Frontend — Sens Solidaires

Application React qui contient le site public et le dashboard d'administration de Sens Solidaires.

## Stack

| Élément | Technologie |
|---|---|
| Framework | React 19 |
| Outil de build | Vite 8 |
| Style | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Routage | React Router v7 |
| Carrousels | Swiper 12 |
| Icônes | react-icons, react-world-flags |
| Tests | Vitest + React Testing Library |

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement Vite |
| `npm run build` | build de production (`dist/`) |
| `npm run preview` | sert le build de production (port 4173, utilisé pour les mesures Lighthouse) |
| `npm run lint` | vérification ESLint (0 erreur exigée par la CI) |
| `npm test` | tests Vitest en mode surveillance |
| `npm run test:run` | tests Vitest, une seule fois |

En développement, tout tourne dans Docker : le serveur Vite démarre avec le conteneur `sensolidaire_frontend`. Ne pas lancer `npm run dev` sur la machine hôte (un second serveur prendrait le port 5174). Exemple : `docker exec sensolidaire_frontend npm run test:run`.

## Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── layout/        Navbar, Footer, Layout, Hero, HeroPage, StatsBar
│   │   ├── ui/            Button, Modal, Carousel, Section, CTASection, cartes de base,
│   │   │                  SectionODD, BandeauODD, TexteMisEnForme, CookieBanner, PageLoader...
│   │   ├── admin/         composants du dashboard : DashboardLayout, DashboardTable,
│   │   │                  FormElements, AdminFileUpload, modales, RattachementField...
│   │   ├── navigation/    AnchorNav, filtres, ProtectedRoute, RouteScrollReset
│   │   ├── missions/ media/ education/ actions/ team/ locations/ testimonials/ forms/
│   ├── pages/             une page par route publique
│   │   └── admin/         pages du dashboard
│   ├── services/api/      tous les appels HTTP : un fichier par ressource,
│   │                      client.js (authFetch), index.js qui réexporte tout
│   ├── hooks/             useSEO, useCountUp, useRefreshOnFocus
│   ├── utils/             fonctions et constantes partagées (filtres, validation, ODD, YouTube...)
│   └── index.css          design system : @theme (couleurs, polices) et @utility
├── tests/                 unit/, components/, pages/ (+ quelques tests à la racine)
├── scripts/               optimize-images.js : photos statiques en WebP
└── public/images/         images statiques
```

## Routes

### Site public

| Route | Page |
|---|---|
| `/` | Accueil |
| `/missions` | Missions (4 types) |
| `/missions/:slug` | Détail d'une mission |
| `/lieux/:slug` | Détail d'un lieu |
| `/temoignages` | Témoignages et rapports de mission |
| `/notre-impact` | Actions terrain |
| `/notre-impact/:slug` | Détail d'une action terrain |
| `/medias-et-actualites` | Médias et actualités |
| `/medias/:slug` | Détail d'un article |
| `/education-sensibilisation` | Éducation et sensibilisation |
| `/education-sensibilisation/:slug` | Détail d'une carte (atelier…) |
| `/a-propos` | À propos |
| `/equipe` | Équipe et délégations |
| `/rapports-activite` | Rapports d'activité |
| `/soutenir` | Soutenir l'association |
| `/contact` | Contact |
| `/mentions-legales`, `/confidentialite`, `/cookies` | Pages légales |

### Dashboard (protégé par `ProtectedRoute`, sauf la connexion)

| Route | Page |
|---|---|
| `/admin/login` | Connexion |
| `/admin` | Accueil du dashboard (vue d'ensemble à construire) |
| `/admin/temoignages-rapports` | Témoignages (modération) et rapports de mission |
| `/admin/missions` (+ `new`, `:id/edit`) | Missions |
| `/admin/service-civique/new`, `/:id/edit` | Mission Service Civique |
| `/admin/lieux` (+ `new`, `:id/edit`) | Lieux et délégations |
| `/admin/medias` (+ `new`, `:id/edit`) | Médias et actualités |
| `/admin/actions-terrain` (+ `new`, `:id/edit`) | Actions terrain |
| `/admin/education` | Page Éducation |
| `/admin/education/sections/new`, `/:id/edit` | Section de la page Éducation |
| `/admin/education/cartes/new`, `/:id/edit` | Carte de la page Éducation |
| `/admin/a-propos` | Équipe, partenaires, rapports d'activité |
| `/admin/a-propos/equipe/new`, `/:id/edit` | Membre de l'équipe |
| `/admin/galerie` | Galeries par type de mission |

Toutes les pages sauf l'accueil sont chargées à la demande (`lazy()` dans `App.jsx`).

## Conventions

- **Tailwind v4** : pas de `tailwind.config.js`, toute la configuration est dans `src/index.css`. Toujours utiliser les tokens de couleur, jamais de code hexadécimal en dur. Une couleur venant de la base passe par `style={{ }}` (Tailwind ne génère pas de classe à l'exécution).
- **Appels API** : uniquement via `services/api` (`import { ... } from '../services/api'`). Aucun `fetch()` dans les composants.
- **Liens** : `<Link>` pour les liens internes, `<a target="_blank" rel="noopener noreferrer">` pour les liens externes. Un lien qui ressemble à un bouton : `<Button to="..." />` ou `<Button href="..." />`.
- **Référencement** : chaque page publique appelle `useSEO({ title, description, image })` ; le dashboard est en `noindex`.
- **Icônes** : toujours importées depuis `utils/icons.js`, nommées par leur sens (`IconDelete`, `IconClose`...), jamais directement depuis `react-icons`. Un seul dessin par concept (famille Feather pour la navigation et les actions). Exception : `components/admin/dashboardNav.js`, source unique des icônes du menu du dashboard.
- **Images statiques** : référencer la version `.webp` produite par `scripts/optimize-images.js`.
- **Dashboard** : formulaires construits avec `FormElements.jsx` et `AdminFileUpload` ; modales `DashboardModal`, `ConfirmModal`, `ErrorModal` (jamais d'`alert` ni de `window.confirm`) ; textes vouvoyés, sans vocabulaire technique.
- **Règles dupliquées avec le backend** (`validation`, `youtube`, `odds`, `shortDescription`) : toute modification se fait des deux côtés. Le test `tests/unit/duplicatedRules.test.js` le vérifie.
- **Commentaires** en français, avec un en-tête de 1 à 2 lignes en haut de chaque fichier.

## Design system

Référence : [`docs/guide-de-style.md`](../docs/guide-de-style.md) et `src/index.css`.

## Tests

```bash
docker exec sensolidaire_frontend npm run test:run
```

Détail des tests : [README racine](../README.md#tests).
