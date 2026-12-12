# Préproduction locale, sauvegarde, restauration et transfert des données

Préproduction sur le poste de Gwen, isolée du développement, même architecture que la future production (Nginx + backend + PostgreSQL). Tâches 138 (Compose), 141 (transfert), 210 (sauvegarde et restauration), 219 (transmission).

*Créé le 12 décembre 2026 (lot Préproduction, Claude B). Aucune intervention sur OVH, le VPS, le DNS ou le site public.*

---

## 1. Ce qui est isolé du développement

| | Développement | Préproduction | Restauration (tests) |
|---|---|---|---|
| Projet Docker Compose | `sens-solidaire` | `sensolidaire-preprod` | `sensolidaire-restauration…` |
| Ports sur le poste | 5173, 4173, 3001, 5432, 5555 | `127.0.0.1:8088` seulement | `127.0.0.1:8089` |
| Base PostgreSQL | volume `sens-solidaire_postgres_data`, port 5432 ouvert | volume propre, **aucun port**, réseau privé sans Internet | idem |
| Fichiers envoyés | `backend/public/uploads` | volume `…_uploads` | idem |
| Secrets | `.env`, `backend/.env` | `deploy/preprod/.env` (non versionné, générés à neuf) | `~/sensolidaire-preprod/*.env` |
| Code | dossier de travail | **copie propre d'un commit** (`git archive`), hors dépôt | idem |

Garde-fous des scripts : nom de projet et ports du développement refusés ; initialisation et restauration refusées sur une base non vide ; restauration refusée si la sauvegarde est altérée ; copie de la base de travail refusée si ses migrations diffèrent du commit candidat.

La préproduction reste **privée** : elle n'écoute que sur `127.0.0.1`, invisible du réseau local et d'Internet. Si elle devait un jour être placée sur le VPS : accès protégé par mot de passe Nginx et en-tête `X-Robots-Tag: noindex`.

---

## 2. Fichiers

| Fichier | Rôle |
|---|---|
| `deploy/docker/backend.Dockerfile` | Image de production du backend : dépendances de production, compte non root, contrôle de santé |
| `deploy/docker/frontend.Dockerfile` | Compilation Vite puis Nginx (aucun Node.js en fonctionnement) |
| `deploy/nginx/site.conf` | Site compilé, transmission de `/api`, `/uploads` et `/sitemap.xml`, vraie 404 hors des routes de l'application, barre finale retirée (301), `noindex` sur `/admin`, en-têtes de sécurité, cache |
| `deploy/nginx/sans-cache.conf` | En-têtes des réponses `index.html` (pas de cache, sécurité) |
| `deploy/nginx/domaine-production.conf` | Production seulement : `http://` et `sensolidaire.org` → `https://www.sensolidaire.org` en un saut, chemin et paramètres conservés (D11) |
| `deploy/nginx/redirections-wordpress.conf` | Redirections 301 des anciennes adresses WordPress (voir `seo-migration-wordpress.md`) |
| `deploy/preprod/compose.yml` | Les 3 services, volumes, réseaux, rotation des journaux |
| `deploy/preprod/env.example` | Modèle de configuration, sans aucune valeur |
| `deploy/scripts/lib-preprod.sh` | Fonctions communes et garde-fous |
| `deploy/scripts/preprod-snapshot.sh` | Copie propre d'un commit hors du dépôt |
| `deploy/scripts/preprod-init-base.sh` | Base vide : migrations, comptes (`roles.sql`), administrateur |
| `deploy/scripts/preprod-mise-a-niveau.sh` | Nouvelles migrations du commit copié sur une base déjà remplie (répétition d'une mise à jour de production) |
| `deploy/scripts/preprod-donnees-factices.sh` | Contenus `[FACTICE]` et 2 fichiers envoyés par l'API |
| `deploy/scripts/sauvegarde.sh` | Base + fichiers + inventaire + configuration sans secrets |
| `deploy/scripts/restauration.sh` | Restauration dans une instance vide, comparée à l'inventaire |
| `deploy/scripts/copie-base-travail.sh` | Copie en lecture seule du dashboard de travail (transfert 141) |
| `deploy/scripts/tester-domaine.sh` | Redirection vers www : `local` (Nginx jetable, certificat auto-signé) avant la bascule, `public` après |

Hors dépôt : `~/sensolidaire-preprod/` (copies des commits, configuration Docker de la préproduction, configurations des instances de restauration) et `~/sensolidaire-sauvegardes/` (sauvegardes, droits réservés au propriétaire).

---

## 3. Utilisation

Toutes les commandes se lancent depuis la racine du dépôt.

```bash
# 1. Copie propre du commit à tester (défaut : HEAD)
bash deploy/scripts/preprod-snapshot.sh <commit>

# 2. Configuration : une seule fois, secrets générés à neuf
cp deploy/preprod/env.example deploy/preprod/.env && chmod 600 deploy/preprod/.env
#    remplir chaque secret avec : openssl rand -base64 48 | tr -d '/+=' | cut -c1-40

# 3. Construction des images, puis base vide
. deploy/scripts/lib-preprod.sh && charger_config deploy/preprod/.env && dc build
bash deploy/scripts/preprod-init-base.sh deploy/preprod/.env

# 4. Démarrage : http://localhost:8088
. deploy/scripts/lib-preprod.sh && charger_config deploy/preprod/.env && dc up -d --wait

# Arrêt (volumes conservés)
. deploy/scripts/lib-preprod.sh && charger_config deploy/preprod/.env && dc stop
```

`dc` passe toujours par le fichier Compose et la configuration de la préproduction : il ne peut pas viser le développement.

**Après une modification de la configuration Nginx** (`deploy/nginx/*.conf`) : recréer le conteneur web, un simple rechargement ne suffit pas. Un éditeur ou `sed -i` remplace le fichier, et le conteneur continuerait de lire l'ancien (constaté le 12 décembre).

```bash
. deploy/scripts/lib-preprod.sh && charger_config deploy/preprod/.env && dc up -d --no-build --force-recreate web
```

**Recette technique** (lecture seule, rapport dans `~/sensolidaire-preprod/recettes/`) :

```bash
bash deploy/scripts/recette-candidat.sh                 # préproduction (deploy/preprod/.env)
bash deploy/scripts/recette-candidat.sh <fichier .env>  # une instance restaurée
bash deploy/scripts/tester-domaine.sh local             # redirection vers www (Nginx jetable)
```

Elle vérifie :
- les pages FR/EN en accès direct ;
- les vraies 404 et la soft 404 acceptée ;
- les redirections WordPress ;
- chaque fichier cité en base (servi, et aucun lien restant vers l'ancien site) ;
- le plan du site, comparé aux contenus publiés en base ;
- chaque fiche publiée : traduite (présente en `/en` dans le plan du site) ou en repli sur le français (absente) ;
- les PDF : rapport d'activité anglais sur `/en` s'il existe, sinon français ; documents anglais servis.
- les documents du lot « documents anglais » (cartes Éducation, boutons de section, publications, rapports de volontaires) : sur `/en`, le document anglais s'il existe, sinon le français ; même document des deux côtés pour les rapports de volontaires.

Un contrôle « NON DISPO » signale une fonction absente de la version testée (ex. commit `5606e82` : pas de plan du site ni de contenus anglais).

**Docker et Windows** : `~/.docker/config.json` contient encore `credsStore: desktop.exe` (reste de Docker Desktop), qui bloque le téléchargement des images. Les scripts utilisent leur propre configuration Docker (`~/sensolidaire-preprod/docker-config`) sans modifier celle de Gwen. À nettoyer lors de la désinstallation de Docker Desktop.

---

## 4. Sauvegarde et restauration (210)

```bash
bash deploy/scripts/sauvegarde.sh deploy/preprod/.env
bash deploy/scripts/restauration.sh ~/sensolidaire-sauvegardes/<projet>/<date> <configuration de l'instance vide>
```

Une sauvegarde contient : `base.dump` (pg_dump, format personnalisé), `fichiers.tar.gz`, `inventaire-tables.tsv`, `inventaire-migrations.txt`, `inventaire-fichiers.sha256`, `configuration/` (sans secrets), `MANIFESTE.txt` (commit, version PostgreSQL, totaux) et `SHA256SUMS`.

La restauration : contrôle des empreintes → base cible vide → création des 2 comptes (absents d'un pg_dump) → `pg_restore` → droits de connexion de la base (A15) → fichiers → comparaison lignes / migrations / empreintes des fichiers / compteurs d'identifiants / `prisma migrate status` → contrôles HTTP.

**Résultats du 12 décembre 2026 (données factices, commit `5606e82`)**

| Essai | Résultat | Durée |
|---|---|---|
| Restauration dans une instance vide, autres mots de passe | Validée : 20 tables, 38 migrations, 5 fichiers identiques, compteurs cohérents, site et PDF servis | 27 s |
| Même essai après mise en commun des requêtes d'inventaire | Validée | 26 s |
| Restauration sur une instance déjà remplie | Refusée, rien modifié | — |
| Sauvegarde altérée (1 octet ajouté) | Refusée avant toute action | — |

**Reste pour la production (210)** : sauvegarde nocturne automatique, chiffrement, copie hors du serveur, rotation, alerte d'échec, restauration tous les 6 mois (A14). Les secrets de production sont conservés à part, jamais dans la sauvegarde.

---

## 5. Transfert des contenus réels (141)

Gwen saisit les vrais contenus dans son dashboard de travail (Docker de développement). Le transfert en copie une **image figée**, sans jamais modifier la base de travail.

**Prérequis (bloquants)**
1. Schéma candidat : dérive 211 résolue et migrations `20261212181627_contenus_anglais` et `20261212194222_documents_anglais` (135) appliquées dans la base de travail le 12 décembre (session A, 40 migrations). Fait.
2. Commit candidat contenant les deux lots (135 et Préproduction) : SHA donné par Gwen.
3. Feu vert de Gwen pour la répétition avec les vrais contenus.

**Répétition**
1. `bash deploy/scripts/copie-base-travail.sh` : refuse si les migrations de la base de travail diffèrent de celles du commit candidat (testé le 12 décembre : refus sur la ligne de la dérive 211, rien copié). Le manifeste compte les liens encore dirigés vers WordPress.
2. Préparer une instance vide (configuration avec un autre `PREPROD_PROJECT`, secrets neufs).
3. `bash deploy/scripts/restauration.sh <copie> <configuration>` : mêmes contrôles que ci-dessus.
4. Recette dans cette instance (`recette-fr-en.md`, `seo-migration-wordpress.md`).

**Dernière copie avant la bascule**
1. Gwen arrête la saisie (gel des contenus annoncé à Delphine).
2. Nouvelle copie, `liens_wordpress=0` exigé dans le manifeste.
3. Restauration sur le VPS avec la même procédure (feu vert de Gwen).
4. Toute saisie faite ensuite dans l'ancien dashboard de travail est perdue pour la production : la saisie reprend directement en production.

**Retour arrière** : tant que le DNS n'est pas basculé, le site WordPress reste en ligne et rien n'est perdu. Après bascule : remettre l'ancien DNS (WordPress conservé à l'identique jusqu'à la fin de la période d'observation, voir `checklist-bascule.md`).

---

## 6. Candidat commun : reconstruction et recette

Tout se fait sur **un seul commit** : celui donné par Gwen, contenant les lots 135 et Préproduction. Jamais depuis l'arbre de travail.

**Reconstruction** (préproduction 8088, base factice)
1. `bash deploy/scripts/preprod-snapshot.sh <SHA>` : l'étiquette des images suit le commit copié.
2. `bash deploy/scripts/sauvegarde.sh deploy/preprod/.env` (état 38 migrations conservé).
3. Construction des images (`dc build`), puis **mise à niveau** de la base existante, comme lors d'une future mise à jour en production : `bash deploy/scripts/preprod-mise-a-niveau.sh deploy/preprod/.env` (40 migrations attendues ; en cas d'échec : arrêt, Gwen prévenue, l'état d'avant reste disponible dans la sauvegarde de l'étape 2, restaurable dans une instance vide). `preprod-init-base.sh` refuse une base déjà remplie, et la base existante n'est pas supprimée.
4. `dc up -d --wait`, puis `bash deploy/scripts/recette-candidat.sh` : 0 écart et plus aucun « NON DISPO » attendus.

**Répétition du transfert** (vrais contenus, feu vert de Gwen)
1. `copie-base-travail.sh` : migrations identiques à celles du SHA, sinon refus.
2. `restauration.sh <copie> <configuration d'une instance vide>` : « RESTAURATION VALIDÉE ».
3. `recette-candidat.sh <configuration de l'instance>` sur l'instance restaurée.

**Contrôles regroupés**

| Thème | Automatique (`recette-candidat.sh`) | Dans le navigateur (`recette-fr-en.md`) |
|---|---|---|
| Accès direct FR / EN | 16 pages fixes × 2, une fiche de chaque sorte × 2, vraie 404, soft 404 acceptée | Langue affichée, bouton FR / EN, rechargement (F5) sur une page `/en` |
| Fiche traduite ou en repli | Indication de l'API cohérente avec le plan du site | Fiche traduite : texte anglais, hreflang ; fiche en repli : texte français, `noindex` |
| Plan du site | Domaine www, paires FR/EN des pages fixes, nombre de fiches = base, chaque adresse en 200 | — |
| PDF anglais ou français | Rapports d'activité, cartes Éducation, boutons de section, publications, rapports de volontaires : document attendu sur chaque site, fichiers servis | Mention « (PDF in French) », grille D1 à D7 de `recette-fr-en.md` |
| Fichiers | Chaque fichier cité en base servi, aucun lien vers WordPress | Photos visibles sur une fiche de chaque sorte |
| Redirections | 52 adresses WordPress en un seul saut (`verifier-redirections.sh`) | — |
| Restauration | `restauration.sh` : lignes, migrations, empreintes, compteurs | Connexion au dashboard de l'instance restaurée |
| Domaine | `tester-domaine.sh local` (12 contrôles) | Après bascule seulement : `tester-domaine.sh public` |

Avec les données du 12 décembre, le contrôle des PDF signale déjà les 5 rapports d'activité encore liés à WordPress. Ils sont à renvoyer depuis le dashboard (liste dans l'archive des médias, `A-reprendre-dans-le-dashboard.md`).

---

## 7. Constats de la préproduction

- **CORS (SEC-05, tâche 204)** : en mode production, l'API accepte encore les origines `*.ngrok-free.app` et `192.168.*` (vérifié : 200). À corriger côté application avant le GO.
- **Adresse IP réelle (202)** : Nginx transmet `X-Forwarded-For` ; Express doit activer `trust proxy` avec les limites de débit.
- **Page introuvable** : réglée côté Nginx le 12 décembre. Une adresse de forme inconnue reçoit un vrai 404 ; une fiche inexistante reçoit 200 avec `noindex`, limite acceptée. La page « introuvable » de l'application arrive avec le prochain commit (session A).
- **Seed (207)** : affiche encore le mot de passe ; sa sortie est masquée par les scripts.
- **Content-Security-Policy** : non active, à écrire avec 208 et à tester en recette.
- **Node.js** : images en Node 20 comme le développement, à changer le jour de la tâche 201 (`NODE_VERSION`).
