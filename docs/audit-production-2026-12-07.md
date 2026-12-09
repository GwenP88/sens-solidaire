# Audit de préparation à la mise en production — 7 décembre 2026

Photographie du projet au 7 décembre 2026 (branche `dev-front`). **Ce document ne se modifie pas** au fil des corrections : l'avancement est suivi dans [`suivi-mise-en-production.md`](./suivi-mise-en-production.md).

Audit réalisé en lecture seule : aucun fichier, aucune donnée ni configuration modifiés. Texte identique au rapport remis le 7 décembre ; seule la phrase finale de conversation a été retirée.

---

## 1. Synthèse

**Le projet.** Le site vitrine d'une petite association (missions de volontariat, éducation, actions terrain, actualités) avec un tableau de bord d'administration utilisé par **un seul compte**, celui de la cliente. Les données personnelles sont peu nombreuses : témoignages (nom, photo, texte), membres de l'équipe, messages de contact (non stockés). Il n'y a pas de comptes visiteurs, pas de paiement (HelloAsso est un lien externe) et peu de trafic attendu.

**État général : bon.** L'architecture est claire (route → contrôleur → service), il y a deux comptes PostgreSQL, les règles d'authentification sont solides, 90 + 153 tests passent, la CI est en place et la documentation est abondante.

**Principaux risques :**
1. Il n'existe **aucune configuration de production** : les Dockerfiles sont en mode développement, il n'y a ni Nginx ni HTTPS.
2. D'**anciens secrets sont dans l'historique Git public**.
3. Le **formulaire de contact** n'est pas prêt pour la production : expéditeur de test Resend, destinataire par défaut codé en dur.
4. Les **fichiers envoyés (251 Mo)** ne sont couverts par aucune sauvegarde.
5. Aucune **limite de débit** sur la connexion et les formulaires publics.
6. La **session admin est fragile** : déconnexions possibles et perte d'une saisie en cours.

**Niveau de préparation :** le code est presque prêt, l'infrastructure ne l'est pas.

**Limites de l'audit :**
- Tests d'intégration non lancés : en local, ils écrivent dans la vraie base.
- État de la CI GitHub non vérifié : `gh` n'est pas installé.
- Valeurs des `.env` non lues (règle du projet).
- Pas de test en navigateur.

## 2. État des lieux technique

| Élément | Constat |
|---|---|
| Stack | React 19 / Vite 8 / Tailwind 4 — Express 5 / Prisma 7 / PostgreSQL 16 |
| Profils | Visiteur (lecture, témoignage, contact) ; admin unique (`role: "admin"`, tout le CRUD) |
| Données en base | 21 tables, volumes très faibles (220 médias max, 3 témoignages, 1 admin) |
| Services externes | Resend (e-mails), Google Fonts, Google Maps (iframe), YouTube (au clic), HelloAsso (lien) |
| Environnements | Développement (Docker dans WSL) et CI (base jetable). **Pas de production.** |
| Hébergement visé | VPS OVH (planning, tâches 138 à 140 non commencées) |

## 3. Synthèse par domaine

| Domaine | Évaluation | Justification |
|---|---|---|
| A. Sécurité | À améliorer | Auth correcte, mais secrets historiques, pas de limite de débit, CORS de dev |
| B. Base de données | À améliorer | Bon modèle ; dérive de migrations en local ; fichiers jamais supprimés |
| C. Architecture / code | Satisfaisant | Découpage cohérent, conventions suivies, 21 avertissements lint connus |
| D. Cohérence métier | À améliorer | Enregistrements en plusieurs étapes non atomiques |
| E. Backend / API | À améliorer | Messages d'erreur masqués à tort en production, contact non prêt |
| F. Frontend / UX | Satisfaisant | Double clic bloqué, erreurs lisibles, responsive ; reste le risque de session |
| G. Tests | À améliorer | Bonne base ; manques sur la concurrence, le mode production et la validation publique |
| H. Données perso / RGPD | Insuffisant | Tiers chargés sans consentement, mentions légales incomplètes, photos jamais effacées |
| I. Déploiement | Insuffisant | Rien n'existe encore |
| J. Sauvegardes | Insuffisant | Base : procédure testée ; fichiers : rien ; production : rien d'automatisé |
| K. Exploitation | À améliorer | Logs en console seulement, pas de rotation, supervision non mise en place |
| L. Performances | Satisfaisant | WebP, lazy loading, volumes faibles : aucun problème actuel |

## 4. Registre des constats

Légende : **G** = gravité, **P** = priorité.

### SEC-01 — Anciens secrets dans l'historique Git public
- **Type :** problème avéré sur la présence des secrets ; leur exploitabilité reste **à vérifier**.
- **Constat :** `backend/.env` a été versionné du 29/05 au 26/06/2026 (commits `11f6b0e` à `8367923`, retiré en `b190339`). Il contenait `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `RESEND_API_KEY` et `ADMIN_PASSWORD`. Les valeurs n'ont pas été lues.
- **Vérifier :** `git log --all --oneline -- backend/.env`
- **Risque :** si l'un de ces secrets est encore utilisé, n'importe qui peut fabriquer un jeton admin, envoyer des e-mails avec la clé Resend ou se connecter au dashboard.
- **G :** Critique si un secret est réutilisé, sinon Faible. **P0**
- **Solution :** générer **tous** les secrets de production à neuf et révoquer l'ancienne clé Resend dans son interface. **Pas de purge de l'historique** : cela reste conforme à la décision BUG-66.
- **Effort :** faible.
- **Vérification :** Gwen compare elle-même ses valeurs actuelles avec l'historique ; l'ancienne clé apparaît « révoquée » chez Resend.

### SEC-02 — Aucune limite de débit
- **Type :** avéré. Ni `express-rate-limit` ni équivalent.
- **Constat :** quatre routes publiques ne sont pas limitées :
  - `POST /api/auth/login` ;
  - `POST /api/contact` ;
  - `POST /api/testimonials` ;
  - `POST /api/upload`.
- **Risque :**
  - essais de mot de passe illimités sur l'unique compte admin ;
  - spam par le formulaire de contact (quota Resend, boîte de l'association) ;
  - disque rempli par l'envoi public de photos (5 Mo par requête, sans limite, fichiers jamais supprimés).
- **G :** Élevée. **P1**
- **Solution :** limiter ces 4 routes (par exemple 5 connexions par 15 min, quelques envois par heure). Derrière Nginx, ajouter `app.set('trust proxy', 1)`. Autre option : `limit_req` dans Nginx.
- **Effort :** faible.
- **Vérification :** test d'intégration (6e connexion → 429).

### SEC-03 — Session admin unique et refresh non protégé contre la concurrence
- **Constat :**
  - `authService.js` (login) **écrase** le `refresh_token_hash` : un seul appareil connecté à la fois. C'est **avéré**.
  - Au refresh, un jeton différent du hash stocké **révoque tout** : « Token compromis ».
  - Sur l'écran Galerie, `GaleriePage.jsx:122` lance N appels authentifiés en parallèle (`EducationPage.jsx:49` en lance 2). Après 15 min d'inactivité, ils peuvent déclencher plusieurs refresh simultanés. C'est un **risque potentiel**, non reproduit.
  - `client.js:58` redirige alors avec `window.location.href` : **la saisie en cours est perdue**.
- **Risque concret :** la cliente modère sur son téléphone (usage prévu) pendant qu'un article est ouvert sur son PC. Le PC est déconnecté au prochain refresh et l'article en cours est perdu.
- **G :** Élevée (perte de travail de la cliente). **P1**
- **Solution minimale :**
  - côté front, un seul refresh à la fois, partagé entre les appels (faible) ;
  - si plusieurs appareils sont souhaités, une petite table de sessions (moyen). **Décision D3.**
- **Vérification :** test front avec deux 401 simultanés → un seul appel à `/auth/refresh`.

### SEC-04 — Tous les messages d'erreur sont masqués en production
- **Type :** avéré, dans `app.js:163-165`.
- **Constat :** quand `NODE_ENV=production`, **toute** erreur renvoie « Une erreur est survenue », y compris les 400, 404, 409 et 413. Cela concerne par exemple :
  - « adresse de page déjà utilisée » ;
  - « fichier trop lourd » ;
  - « type de fichier non autorisé ».
- **Risque :** la cliente ne comprend plus pourquoi un enregistrement échoue. Les tests ne le voient pas : ils ne tournent pas en mode production.
- **G :** Modérée. **P1**
- **Solution :** masquer le message seulement si `status >= 500`.
- **Effort :** faible.
- **Vérification :** test avec `NODE_ENV=production` → un 409 garde son message.

### SEC-05 — CORS de développement actif en production
- **Constat :** `app.js:62-66` autorise toujours `*.ngrok-free.app`, `*.ngrok.io` et `http://192.168.*`.
- **G :** Faible : le cookie est `SameSite=Strict` et le jeton n'est pas accessible depuis un autre site. **P1**, car la correction est triviale.
- **Solution :** n'autoriser ces origines qu'en dehors de la production.

### SEC-06 — Validation incomplète du témoignage public
- **Constat :** dans `testimonialController.js:38` et `testimonialService.js:30` :
  - `avatar_url` accepte **n'importe quelle URL**, y compris une image hébergée ailleurs ;
  - `mission_id`, `annee`, `mois` et `type` ne sont pas vérifiés : une valeur invalide provoque une erreur 500 ;
  - `author_name` n'a pas de longueur maximale.
- **G :** Modérée (la modération humaine limite le risque). **P1**
- **Solution :** même approche que `contactController.js` : types, longueurs, `avatar_url` commençant par `/uploads/images/`.
- **Effort :** faible.

### SEC-07 — Dépendances et version de Node
- **Constat :**
  - `npm audit --omit=dev` côté backend : 1 critique (`cross-spawn`, ne concerne que Windows) et 3 élevées (`effect`, via la CLI Prisma). Frontend : 0.
  - **Node 20 est en fin de vie depuis avril 2026**. Il est utilisé dans les deux Dockerfiles et dans `ci.yml`.
- **G :** Modérée. **P1**
- **Solution :**
  - `npm audit fix` **sans** `--force` (corrige `cross-spawn`) ;
  - passer à Node 22 ou 24 LTS ;
  - `effect` : surveiller les mises à jour de Prisma (P2).
- **Effort :** faible.

### SEC-08 — Liens saisis dans le dashboard non vérifiés
- **Constat :** `helloasso_url`, `website_url`, `map_url`, `external_url`… acceptent `javascript:`. Seuls les boutons Éducation sont vérifiés (`isValidButtonUrl`).
- **G :** Faible (réservé à l'admin). **P2.** Réutiliser `isValidButtonUrl`.

### API-01 — Formulaire de contact non prêt pour la production
- **Type :** avéré, dans `contactService.js:42-43`.
- **Constat :** l'expéditeur est `onboarding@resend.dev`, l'adresse de **test** de Resend. Le destinataire par défaut est une **adresse personnelle codée en dur**.
- **Risque :** les messages des visiteurs n'arrivent pas à l'association. Si la variable manque, ils partent vers une adresse personnelle.
- **G :** Élevée (fonction centrale du site). **P0**
- **Solution :** valider le domaine `sensolidaire.org` dans Resend (DNS chez OVH), choisir un expéditeur du domaine, supprimer la valeur par défaut, et refuser de démarrer si `CONTACT_EMAIL_TO` est absent.
- **Effort :** faible.
- **Dépend de :** l'accès DNS (décision D5).

### DB-01 — Dérive de migrations dans la base locale
- **Type :** avéré.
- **Constat :** la base locale contient la migration `20260921110313_add_service_civique_destination` et une table `ServiceCiviqueDestination` (0 ligne). Aucune des deux n'existe dans le dépôt.
- **Vérifier :** comparer `ls backend/prisma/migrations` avec `SELECT migration_name FROM _prisma_migrations`.
- **Risque :** le plan prévu (`pg_dump` local vers la production) importerait cette table et l'historique Prisma. `migrate deploy` ou `status` deviendraient alors incohérents en production.
- **G :** Modérée. **P1**
- **Solution :** en production, construire la structure avec `migrate deploy`, puis importer **les données seules**, en excluant `_prisma_migrations` et `ServiceCiviqueDestination`. Faire une répétition sur une base de test.
- **Effort :** faible.

### DB-02 — Fichiers jamais supprimés du disque
- **Type :** avéré. `deleteFile` (`storageService.js:111`) n'est **appelé nulle part**.
- **Risque :**
  - **RGPD** : un témoignage ou un membre de l'équipe supprimé laisse sa photo publique à son adresse ;
  - le disque grossit avec les fichiers orphelins (251 Mo aujourd'hui).
- **G :** Modérée. **P1** pour les photos de personnes, P2 pour le reste.
- **Solution :** appeler `deleteFile` à la suppression ou au remplacement des photos des témoignages et de l'équipe. Un script de nettoyage des orphelins pourra venir plus tard.
- **Effort :** faible.

### DB-03 — Enregistrements en plusieurs étapes non atomiques
- **Type :** risque potentiel.
- **Constat :**
  - côté base : `fieldActionService.hardDelete` et `updateGallery`, ainsi que `mediaService.upsertMedia` et `syncGalleryImages`, enchaînent les opérations sans transaction ;
  - côté formulaire : `MissionFormPage.jsx:284-302` enchaîne 3 appels (mission, tarifs, PDF).
- **Risque :** si l'opération est interrompue, une galerie peut être vidée. Si une mission est créée mais que l'étape des tarifs échoue, une nouvelle tentative renvoie « adresse déjà utilisée ».
- **G :** Faible à modérée. **P2**
- **Solution :** `prisma.$transaction` (faible). Côté formulaire, passer en mode « modification » après la création.

### DB-04 — Contraintes laissées au code
- **Constat :** `Media` est polymorphe sans clé étrangère, et `status`, `type` et `category` sont des textes libres. Ce sont des choix assumés et documentés, validés par les contrôleurs.
- **G :** Faible. **P3** : ne rien changer.

### DEP-01 — Pas de configuration de production
- **Type :** avéré (planning 138 à 140 non commencées).
- **Constat :**
  - les Dockerfiles lancent `nodemon` et `vite dev` ;
  - `docker-compose.yml` publie Postgres (5432) et 5555 sur toutes les interfaces ;
  - `NODE_ENV` n'est pas défini, donc le cookie n'est pas `Secure` ;
  - pas de Nginx, pas de HTTPS ;
  - le proxy Vite n'existe pas en production.
- **G :** Critique. **P0**
- **Solution minimale, sans complexité ajoutée :**
  - un `compose` de production : Postgres sans port publié ; backend `node src/server.js` avec `NODE_ENV=production` ; frontend construit et servi par Nginx, qui redirige `/api` et `/uploads` ;
  - HTTPS avec Let's Encrypt ;
  - rotation des logs Docker.
- **Effort :** moyen.

### DEP-02 — Gestion du mot de passe admin
- **Constat :** `seed.js:41` **affiche le mot de passe en clair** dans la console. Il n'existe pas de changement de mot de passe dans le dashboard : il faut modifier `ADMIN_PASSWORD` puis relancer le seed.
- **G :** Modérée. **P1** pour retirer l'affichage et documenter la procédure ; **P2** pour un écran « changer mon mot de passe » (décision D3).

### BAK-01 — Sauvegardes incomplètes
- **Constat :**
  - la procédure `pg_dump` est documentée et a été testée (bon point) ;
  - mais `docs/sauvegarde-restauration.md` **ne couvre pas `backend/public/uploads/`** : photos et PDF impossibles à recréer ;
  - rien n'est automatisé ;
  - aucun stockage hors du serveur n'est prévu.
- **G :** Élevée. **P0** : pas de mise en ligne sans sauvegarde automatique.
- **Solution :**
  - `pg_dump` quotidien et copie des uploads par `cron` vers un stockage externe (Object Storage OVH ou autre), avec la rétention déjà prévue (7 jours + mensuel) ;
  - un test de restauration avant la mise en ligne.
- **Effort :** faible à moyen.

### RGPD-01 — Tiers chargés sans consentement, bandeau cookies sans effet
- **Constat :**
  - les polices viennent de Google Fonts (`index.html:31-32`) : l'adresse IP des visiteurs est transmise à Google ;
  - l'iframe Google Maps est chargée d'office (`LocationDetail.jsx:244`) ;
  - le bandeau ne conditionne rien, et il affirme « aucun cookie de tracking » ;
  - **bug** : « Réinitialiser mes préférences » efface la clé `cookieConsent` (`Cookies.jsx:63`) alors que le bandeau utilise `cookie_consent` (`CookieBanner.jsx:16`). Le bouton ne fait rien.
- **G :** Modérée. **P1**
- **Solution :**
  - héberger les polices sur le site ;
  - charger la carte au clic, comme YouTube ;
  - corriger la clé.
  - Une fois ces trois points faits, il n'y a plus de traceur tiers et le bandeau peut devenir une simple information.
- **Effort :** faible.

### RGPD-02 — Mentions légales et politique de confidentialité incomplètes
- **Constat :**
  - mentions légales : RNA laissé en exemple (« WXXXXXXXXX »), domaine mal orthographié (« senssolidaire.org »), e-mail sans lien ;
  - politique de confidentialité : sous-traitants absents (Resend, OVH, Google, YouTube).
- **G :** Modérée (les mentions légales sont obligatoires). **P1**
- **Contenu :** à fournir par la cliente.

### RGPD-03 — Durée de conservation
- **Constat :** les témoignages refusés restent en base sans limite de durée.
- **G :** Faible. **P2.** Décision D6.

### OPS-01 — Supervision et logs
- **Constat :**
  - logs `console` uniquement, sans données personnelles (bon point) ;
  - pas de rotation des logs Docker : le disque peut se remplir ;
  - `/api/health` ne vérifie pas la base.
- **G :** Modérée. **P1** pour la rotation et UptimeRobot (déjà prévu) ; P2 pour la vérification de la base dans `/api/health`.

### TEST-01 — Scénarios critiques non couverts
- **Constat :** aucun test sur :
  - le mode production (SEC-04) ;
  - les refresh simultanés (SEC-03) ;
  - la validation du témoignage public (SEC-06) ;
  - les limites de débit.
- Les tests d'intégration locaux écrivent dans la vraie base (risque documenté).
- **G :** Modérée. **P2**
- **Solution :** ajouter un test à chaque correction ci-dessus. En local, utiliser une base `sensolidaire_test` séparée.

### QUAL-01 — Divers
- 21 avertissements lint `react-hooks` (tâche 129B) : **P2**.
- Vidéo envoyée affichée dans une `<iframe>` au lieu d'un `<video>` (`MediaDetail.jsx:96`) : **P3**.

## 5. Ce qu'il faut conserver
- Mots de passe hachés avec bcrypt, message identique pour un e-mail inconnu ou un mauvais mot de passe, jeton de 15 min, refresh en cookie HttpOnly `SameSite=Strict` avec rotation et hash en base.
- `authMiddleware` présent sur **toutes** les routes admin (vérifié une par une) et vérification du rôle.
- Liste blanche des champs (pas de mass assignment), statut des témoignages imposé par le serveur.
- Upload : type MIME vérifié, nom de fichier réécrit, dossier contrôlé, images **toujours réencodées en WebP**. Un SVG piégé est donc neutralisé.
- Aucun `dangerouslySetInnerHTML`, e-mails de contact échappés.
- Deux comptes PostgreSQL, sans droit de structure pour l'API (vérifié en base).
- Erreurs Prisma traduites (404 / 409), contenus masqués filtrés sur **toutes** les routes publiques.
- Seed réduit au compte admin, CI avec base jetable, `main` protégée.
- Bouton d'enregistrement bloqué pendant l'envoi, messages d'erreur réseau compréhensibles.

## 6. Risques de surdéveloppement (à **ne pas** faire)
- Index, cache, pagination publique : quelques centaines de lignes au maximum, aucun besoin.
- Kubernetes, microservices, logger structuré (Winston, Pino), outil type Sentry : disproportionné.
- Clés étrangères sur `Media` ou enums partout : le gain est faible et la migration risquée.
- Purge de l'historique Git : déjà écartée, la rotation des secrets suffit.
- Gestion de rôles multiples : un seul utilisateur.
- Passer le jeton du `localStorage` en mémoire : le risque est faible sans faille XSS (risque accepté).

## 7. Plan d'action

| Étape | Contenu | Constats |
|---|---|---|
| 1. Corrections de code rapides | Messages d'erreur, CORS, validation des témoignages, limites de débit, `npm audit fix`, Node LTS, suppression des photos de personnes, retrait du mot de passe affiché par le seed | SEC-02, 04, 05, 06, 07, DB-02, DEP-02 |
| 2. Session admin | Un seul refresh à la fois (puis décision D3) | SEC-03 |
| 3. RGPD front | Polices locales, carte au clic, clé du bandeau, mentions légales | RGPD-01, 02 |
| 4. Production | Compose de production, Nginx, HTTPS, nouveaux secrets, Resend sur le domaine | DEP-01, SEC-01, API-01 |
| 5. Données | Répétition de la migration (données seules) sur une base de test | DB-01 |
| 6. Sauvegardes | `cron` base + uploads vers l'extérieur, test de restauration | BAK-01 |
| 7. Supervision | UptimeRobot, rotation des logs | OPS-01 |
| 8. Validation | Recette avec la cliente, puis mise en ligne | — |
| Après la mise en ligne | DB-03, SEC-08, TEST-01, RGPD-03, QUAL-01 | P2 |

## 8. Checklist de mise en production

| Point | Statut |
|---|---|
| Routes admin protégées | Validé |
| Compte PostgreSQL de l'API sans droit de structure | Validé |
| Tests unitaires et front (90 + 153) | Validé (lancés pendant l'audit) |
| Tests d'intégration | À vérifier (CI non consultée) |
| Secrets de production générés à neuf, ancienne clé Resend révoquée | À corriger |
| `NODE_ENV=production` (cookie `Secure`) | À corriger |
| Postgres non exposé sur Internet | À corriger |
| HTTPS | À corriger |
| Expéditeur Resend sur le domaine, destinataire configuré | À corriger |
| Limites de débit | À corriger |
| Messages d'erreur lisibles en production | À corriger |
| Node LTS supporté | À corriger |
| Sauvegarde automatique base + uploads hors serveur | À corriger |
| Test de restauration en production | À vérifier |
| Migration des données (données seules) répétée | À corriger |
| Mentions légales complètes | Décision nécessaire (RNA à fournir) |
| Tiers sans consentement (polices, carte) | À corriger |
| Mot de passe admin changé | À corriger |
| Supervision de la disponibilité | À corriger |
| Plusieurs appareils connectés | Décision nécessaire |
| Bilingue, pages `/france` et `/suisse` | Non applicable à cette mise en ligne |

## 9. Décisions à prendre

| N° | Question | Qui |
|---|---|---|
| D1 | Hébergement : VPS OVH avec Docker Compose (comme en développement) ou installation sans Docker ? | Gwen |
| D2 | Qui assure la maintenance après la livraison (mises à jour, incidents, renouvellements) ? | Gwen + cliente |
| D3 | Connexion simultanée sur téléphone et PC nécessaire ? Écran « changer mon mot de passe » ? | Cliente |
| D4 | Perte de données acceptable : proposition d'**au plus 24 h** de données perdues et d'un rétablissement **en 1 à 2 jours** ouvrés. | Cliente |
| D5 | Accès au DNS OVH du domaine, et à qui appartiennent les comptes Resend, OVH et le stockage de sauvegarde ? | Cliente |
| D6 | Durée de conservation des témoignages refusés (proposition : suppression après 6 mois) | Cliente |
| D7 | Le droit suisse (nLPD) s'applique-t-il, vu le public suisse ? Une mention suffit-elle ? | Cliente (avis juridique) |
| D8 | Numéro RNA et contenu définitif des mentions légales | Cliente |

## 10. Conclusion

**Avis : GO sous conditions.**

Le code est sain et proportionné. Ce qui bloque la mise en ligne, ce sont surtout l'infrastructure et la configuration, pas l'application elle-même.

**Conditions pour passer à GO :**
- les points **P0** : DEP-01, SEC-01, API-01, BAK-01 ;
- les points **P1** ;
- puis une recette sur l'environnement de production réel. Cette recette n'a pas pu être faite ici : cet environnement n'existe pas encore.
