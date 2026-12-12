# Revue ciblée du lot Préproduction

Lot préparé le 12 décembre 2026 (tâches 138 à 141, 209, 210, migration SEO de WordPress, recette FR/EN). Aucun fichier de l'application n'est modifié par ce lot : il ajoute `deploy/` et de la documentation.

Pour chaque fichier, ce qu'une relecture doit vérifier en priorité. Les essais déjà faits sont dans `docs/preproduction.md`.

---

## 1. Sécurité (à relire en premier)

| Fichier | Points à vérifier |
|---|---|
| `deploy/preprod/compose.yml` | Ports publiés sur `127.0.0.1` uniquement ; base sur un réseau interne, sans port ; aucun volume partagé avec le développement |
| `deploy/preprod/env.example` | Aucune valeur réelle ; le vrai `.env` est exclu par `.gitignore` (règle `**/.env`, droits 600) |
| `deploy/scripts/lib-preprod.sh` | `dc` ne peut viser que le projet de préproduction ; configuration Docker séparée (`docker-config`) |
| `deploy/scripts/preprod-init-base.sh`, `preprod-mise-a-niveau.sh` | Mot de passe transmis par variable d'environnement, jamais en argument ; sortie filtrée (aucune adresse de connexion affichée) ; refus d'une base remplie (init) ou vide (mise à niveau) |
| `deploy/scripts/copie-base-travail.sh` | Lecture seule sur la base de travail ; refus si les migrations diffèrent de celles du commit candidat |
| `deploy/scripts/sauvegarde.sh`, `restauration.sh` | Aucun secret dans la sauvegarde ; empreintes vérifiées avant toute action ; refus sur une instance déjà remplie ; droits de connexion A15 rétablis |
| `deploy/nginx/site.conf`, `sans-cache.conf` | En-têtes de sécurité présents aussi dans les blocs qui en ajoutent d'autres (Nginx ne les hérite pas) ; `/admin` en `noindex` ; aucune Content-Security-Policy pour l'instant (tâche 208) |

## 2. Construction des images

| Fichier | Points à vérifier |
|---|---|
| `deploy/docker/backend.Dockerfile` | Utilisateur non root (`node`), dépendances de production seulement (`npm ci --omit=dev`), `NODE_VERSION` à changer avec la tâche 201 |
| `deploy/docker/frontend.Dockerfile` | Deux étapes : build Vite, puis Nginx seul ; aucune variable secrète dans le JavaScript livré |
| `deploy/scripts/preprod-snapshot.sh` | Copie par `git archive` d'un commit : jamais l'arbre de travail, ni un fichier non suivi |

## 3. Référencement et adresses

| Fichier | Points à vérifier |
|---|---|
| `deploy/nginx/site.conf` | Vraie 404 pour une forme d'adresse inconnue ; barre finale retirée en 301 avec les paramètres ; `/sitemap.xml` transmis à l'API |
| `deploy/nginx/redirections-wordpress.conf` | 52 lignes actives, chacune vers une page qui existe ; lignes en attente de Delphine bien commentées |
| `deploy/nginx/domaine-production.conf` | Domaine nu et `http` vers `https://www.sensolidaire.org` en un seul saut, ancienne adresse WordPress comprise ; chemin du certificat à confirmer (tâche 139) |

## 4. Contrôles automatiques

| Fichier | Points à vérifier |
|---|---|
| `deploy/scripts/recette-candidat.sh` | Lecture seule ; code de sortie 1 au moindre écart ; « NON DISPO » réservé aux fonctions absentes de la version testée |
| `deploy/scripts/verifier-redirections.sh` | Lit le fichier de redirections lui-même : une ligne ajoutée est contrôlée sans autre modification |
| `deploy/scripts/tester-domaine.sh` | Mode `local` : Nginx jetable, aucun accès à Internet ; mode `public` réservé à l'après-bascule |
| `deploy/scripts/preprod-donnees-factices.sh` | Données factices uniquement (préfixe « [FACTICE] ») ; refus si la base contient déjà de vrais contenus |

## 5. Documentation

| Fichier | Pour qui | Points à vérifier |
|---|---|---|
| `docs/preproduction.md` | Développement | Commandes exactes, résultats datés, constats ouverts |
| `docs/checklist-bascule.md` | Mise en ligne | Ordre des étapes, retour arrière, DNS et messagerie chez IONOS |
| `docs/seo-migration-wordpress.md` | Développement | Décisions D3 à D11, correspondance avec le fichier de redirections |
| `docs/recette-fr-en.md` | Recette | Grille du navigateur cohérente avec la règle « fiche traduite ou en repli » (lot 135) |
| `docs/anciennes-pages-a-valider.md` | Delphine | Vocabulaire non technique, vouvoiement, choix A / B clairs |

---

## Essais déjà passés (commit `5606e82`, données factices)

- Pages : 43 contrôles conformes ; redirections : 52 conformes, 0 écart ; domaine : 12 contrôles, 0 écart.
- Restauration validée en 30 s ; même recette sur l'instance restaurée : 0 écart.
- Contrôles des fiches traduites et des PDF essayés en lecture seule sur le serveur de développement migré : 31 fiches en repli, cohérentes avec le plan du site ; 5 rapports d'activité encore liés à WordPress, signalés.

## À relire après le commit candidat

La recette complète (`docs/preproduction.md`, section 6) se relance sur le commit qui contient ce lot et le lot 135.
