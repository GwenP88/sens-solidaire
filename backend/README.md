# Backend — Sens Solidaires

API REST du site Sens Solidaires : authentification de l'administratrice, contenus du site public et opérations du dashboard.

## Stack

| Élément | Technologie |
|---|---|
| Environnement | Node.js (ES modules, `"type": "module"`) |
| Framework | Express 5 |
| ORM | Prisma 7 (adaptateur `@prisma/adapter-pg`, connexion dans `prisma.config.ts`) |
| Base de données | PostgreSQL 16 |
| Authentification | `jsonwebtoken` + `bcrypt` |
| Sécurité HTTP | `helmet`, `cors`, `cookie-parser` |
| Envoi de fichiers | `multer` + `sharp` (redimensionnement, conversion WebP) |
| E-mails | `resend` |
| Tests | Jest + Supertest |

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur avec rechargement automatique (`nodemon`) |
| `npm start` | serveur sans rechargement (production) |
| `npm test` | tous les tests (utilise la base) |
| `npm run test:unit` | tests unitaires, sans base |
| `npm run test:integration` | tests d'intégration Supertest (utilise la base) |
| `npm run seed` | crée ou met à jour le compte administrateur |

En développement, tout tourne dans Docker : le serveur démarre avec le conteneur `sensolidaire_backend`. Exemple : `docker exec sensolidaire_backend npm run test:unit`.

## Structure

```
backend/
├── src/
│   ├── app.js           assemblage Express (l'ordre des middlewares compte : Helmet en premier)
│   ├── server.js        point d'entrée : démarre le serveur HTTP
│   ├── routes/          xxxRoutes.js (public) et adminXxxRoutes.js (protégé)
│   ├── controllers/     validation des entrées, codes HTTP, format de la réponse
│   ├── services/        logique métier et accès Prisma (nulle part ailleurs)
│   ├── middlewares/     authMiddleware (JWT), uploadMiddleware (Multer)
│   ├── utils/           validation, slugify, shortDescription, countries, odds,
│   │                    rattachement, youtube, jwt, prismaErrors
│   └── config/db.js     client Prisma (compte sensolidaire_app)
├── prisma/
│   ├── schema.prisma    schéma de la base
│   ├── migrations/      migrations SQL versionnées
│   ├── roles.sql        création des 2 comptes PostgreSQL
│   └── seed.js          compte administrateur uniquement
├── public/uploads/      fichiers envoyés (images, documents, vidéos, audios)
├── tests/               unit/ (sans base) + tests d'intégration + helpers/adminCrud.js
├── prisma.config.ts     configuration Prisma 7 (adresse de connexion, migrations)
└── Dockerfile
```

## Routes

Toutes les routes sont préfixées par `/api`. Les routes `/api/admin/...` exigent un access token valide (`authMiddleware` appliqué à tout le routeur).

### Publiques

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | vérifie que le serveur répond |
| POST | `/auth/login` | connexion : renvoie l'access token, pose le cookie refresh |
| POST | `/auth/refresh` | nouvel access token à partir du cookie refresh |
| GET | `/missions`, `/missions/:slug` | missions actives (filtres `?type=`, `?country=`) |
| GET | `/missions/service-civique/gallery` | galerie Service Civique |
| GET | `/locations`, `/locations/:slug` | lieux |
| GET | `/delegations` | délégations |
| GET | `/testimonials` | témoignages validés |
| POST | `/testimonials` | dépôt d'un témoignage (en attente de modération, consentement obligatoire) |
| GET | `/mission-reports` | rapports de mission |
| GET | `/field-actions`, `/field-actions/:slug` | actions terrain |
| GET | `/media-posts`, `/media-posts/themes`, `/media-posts/:slug` | articles et thèmes |
| GET | `/education-sections` | sections de la page Éducation (avec leurs cartes) |
| GET | `/education-items`, `/education-items/:slug` | cartes de la page Éducation |
| GET | `/team-members` | équipe |
| GET | `/partners` | partenaires |
| GET | `/activity-reports` | rapports d'activité |
| GET | `/gallery/:type` | galerie d'un type de mission |
| POST | `/upload` | envoi d'une photo de témoignage |
| POST | `/contact` | formulaire de contact (e-mail via Resend) |

### Admin (JWT obligatoire)

| Ressource | Routes |
|---|---|
| Auth | `POST /auth/logout`, `GET /auth/verify` |
| Missions | `GET /admin/missions`, `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id` (désactivation), `DELETE /:id/permanent`, `PUT /:id/pricing`, `PUT /:id/media` |
| Témoignages | `GET`, `POST`, `PATCH /:id`, `PATCH /:id/approve`, `PATCH /:id/reject`, `DELETE /:id` |
| Lieux, actions terrain, articles | `GET`, `GET /:id`, `POST`, `PATCH /:id`, `PATCH /:id/toggle`, `PUT /:id/media`, `DELETE /:id` |
| Sections Éducation | idem + `PUT /order` (ordre d'affichage) |
| Cartes Éducation, équipe, partenaires, rapports d'activité, rapports de mission | `GET`, `GET /:id`, `POST`, `PATCH /:id`, `PATCH /:id/toggle`, `DELETE /:id` |
| Délégations | `GET /:id`, `POST`, `PATCH /:id` (gérées depuis le formulaire d'un lieu) |
| Galerie | `GET /admin/gallery/:type`, `PUT /:type/media` |
| Pays | `GET /admin/countries` (liste pour les formulaires) |
| Envoi de fichiers | `POST /admin/upload` (20 Mo maximum) |

`PATCH /:id/toggle` met un contenu en pause ou le réactive ; `DELETE /:id` le supprime définitivement, avec ses médias.

## Authentification

- **Access token** : 15 minutes, envoyé dans l'en-tête `Authorization: Bearer <token>`.
- **Refresh token** : 7 jours, dans un cookie `HttpOnly` + `SameSite=Strict`. Il est stocké **haché** en base et renouvelé à chaque utilisation (l'ancien devient invalide). Une seule session active à la fois.
- Le rôle est vérifié par `authMiddleware` (403 si ce n'est pas `admin`).

## Erreurs

Toutes les erreurs ont le même format JSON :

```json
{ "error": true, "message": "...", "status": 404, "code": "..." }
```

`code` n'est présent que si le service en définit un.

| Statut | Cas |
|---|---|
| 400 | donnée manquante ou invalide, type de fichier refusé |
| 401 | jeton absent, invalide ou expiré |
| 403 | rôle insuffisant, origine refusée par CORS |
| 404 | route ou contenu introuvable (dont l'erreur Prisma `P2025`) |
| 409 | doublon (dont l'erreur Prisma `P2002`) |
| 413 | fichier trop lourd |
| 500 | erreur inattendue |

Les erreurs Prisma sont traduites une seule fois, dans le gestionnaire global de `app.js` (`utils/prismaErrors.js`). En production (`NODE_ENV=production`), seules les erreurs 500 sont masquées (message générique, sans `code`) ; les erreurs de saisie (400, 404, 409, 413...) gardent leur message pour que la personne sache quoi corriger (`utils/errorResponse.js`).

## Base de données

### Migrations : procédure en SQL

`npx prisma migrate dev` ne fonctionne pas : le compte `sensolidaire_owner` n'a pas le droit `CREATEDB` dont Prisma a besoin pour sa base temporaire. Les migrations s'écrivent à la main :

1. Modifier `prisma/schema.prisma`.
2. Créer le dossier `prisma/migrations/AAAAMMJJHHMMSS_nom_de_la_migration/` avec un fichier `migration.sql`.
3. Appliquer le SQL avec le compte propriétaire :
   ```bash
   docker compose exec -T postgres psql -U sensolidaire_owner -d sensolidaire -c 'ALTER TABLE ...;'
   ```
4. Marquer la migration comme appliquée :
   ```bash
   docker compose exec backend npx prisma migrate resolve --applied <nom_du_dossier>
   ```
5. Régénérer le client puis redémarrer :
   ```bash
   docker compose exec backend npx prisma generate
   docker compose restart backend
   ```

Sur une autre machine (ou en production), `npx prisma migrate deploy` rejoue toutes les migrations dans l'ordre.

### Consulter les données

Prisma Studio ne fonctionne pas dans Docker avec Prisma 7. Utiliser `psql` :

```bash
docker compose exec postgres psql -U postgres -d sensolidaire
```

### Seed

`prisma/seed.js` crée ou met à jour le compte `admin@sensolidaire.org` (mot de passe : `ADMIN_PASSWORD`). Il ne contient **aucun** contenu : tout se saisit dans le dashboard, et un seed qui viderait des tables effacerait les données de l'association.

## Envoi de fichiers

- Types autorisés : `middlewares/uploadMiddleware.js` ; extensions et dossiers : `services/storageService.js`.
- Limite : 20 Mo. Les photos sont redimensionnées et converties en WebP.
- Les vidéos longues sont publiées sur YouTube (lien enregistré), pas sur le serveur.

## Variables d'environnement

Modèle : [`.env.example`](./.env.example). Copier vers `.env` et renseigner les valeurs. Ne jamais committer le vrai `.env`.

## Tests

```bash
docker exec sensolidaire_backend npm run test:unit
docker exec sensolidaire_backend npm run test:integration
```

Détail des tests : [README racine](../README.md#tests).
