# Journal de veille sécurité — Sens Solidaires

Suivi des vulnérabilités et des évolutions qui concernent le projet : dépendances, authentification, base de données, déploiement. Chaque entrée dit ce qui a été appris, l'effet sur le projet et l'action menée.

Auteures : Alison Amblard (jusqu'à fin août 2026), Gwen Pichot.

---

## Sources

| Source | Ce que j'y suis | Fréquence |
|---|---|---|
| **`npm audit`** (frontend et backend) | Vulnérabilités des dépendances du projet | avant chaque merge sur `dev` |
| **GitHub Security Advisories** | Alertes sur les paquets utilisés | notifications |
| **CERT-FR** — cert.ssi.gouv.fr | Avis et alertes sur Node.js, PostgreSQL, les navigateurs | hebdomadaire |
| **ANSSI** — recommandations pour la sécurisation d'un site web | Bonnes pratiques de référence | ponctuel |
| **OWASP Top 10** — owasp.org/Top10 | Catégories de vulnérabilités applicatives | ponctuel, par thème |
| **CNIL** — guide du développeur | Conformité RGPD | ponctuel |
| **Calendrier de Node.js** — nodejs.org/about/previous-releases | Fin de support des versions de Node.js | à chaque mise à jour de l'image Docker |
| **Changelogs** Prisma, Express, React, Vite | Ruptures de compatibilité et correctifs de sécurité | à chaque montée de version |

---

## Modèle d'entrée

```
## JJ/MM/AAAA — Titre court
**Source :** …
**Ce que j'en retiens :** …
**Impact sur le projet :** …
**Action :** … (ou « aucune »)
```

---

## Entrées

Les plus récentes en premier.

## 07/12/2026 — Fin de support de Node.js 20

**Source :** calendrier des versions de Node.js ; avertissement `EBADENGINE` pendant `npm audit fix` (le paquet `@prisma/streams-local` demande Node 22 au minimum).
**Ce que j'en retiens :** Node.js 20 n'est plus maintenu depuis fin avril 2026 : plus aucun correctif de sécurité. Une version qui n'est plus maintenue ne doit pas partir en production.
**Impact sur le projet :** les deux images Docker (`node:20-alpine`) et la CI (`node-version: 20`) utilisent Node 20.
**Action :** passer à une version LTS maintenue (Node 22 ou 24) dans les Dockerfiles et la CI avant le déploiement, puis relancer tous les tests (tâche ajoutée au planning).

## 07/12/2026 — `npm audit` : nouvelles failles publiées depuis novembre

**Source :** `npm audit` (frontend et backend), avant le merge de `dev-front` sur `dev`.
**Ce que j'en retiens :**
- `cross-spawn` (**critical**, des deux côtés) : injection de commande, uniquement sous Windows. Nos conteneurs tournent sous Linux, mais la correction ne casse rien.
- `effect` (**high**, backend), utilisé par l'outil en ligne de commande de Prisma : expression régulière vulnérable à un déni de service (ReDoS). La seule correction proposée (`--force`) rétrograde Prisma en version 6 : changement cassant.
- `glob`, `minimatch` (moderate) : outils de test et de rechargement (`jest`, `nodemon`, `eslint`), jamais installés en production.

**Impact sur le projet :** faible. Aucune de ces failles ne touche le code exécuté par l'API ou le site en production.
**Action :** `npm audit fix` sans `--force` des deux côtés. Frontend : **0 vulnérabilité**. Backend : `cross-spawn` corrigé ; restent 3 high (`effect`, via Prisma) et 19 moderate (outils de développement), en attente d'une version corrigée de Prisma. Tests (90 + 153), lint et build vérifiés après la mise à jour.

## 22/11/2026 — Déconnexion qui ne fermait pas la session côté serveur

**Source :** revue du code d'authentification.
**Ce que j'en retiens :** une déconnexion qui efface seulement le jeton dans le navigateur laisse la session ouverte côté serveur : le refresh token reste valable jusqu'à son expiration.
**Impact sur le projet :** le bouton « Se déconnecter » du dashboard n'appelait pas `POST /api/auth/logout` ; le refresh token restait valable 7 jours.
**Action :** appel de la route de déconnexion (refresh token effacé en base, cookie supprimé), déconnexion locale garantie même si le serveur ne répond pas. Tests d'intégration sur la base et le cookie.

## 08/11/2026 — `npm audit` avant la mise en place de la CI

**Source :** `npm audit` (frontend et backend).
**Ce que j'en retiens :** 1 critical (`proxy-addr`, via Express) et 16 high, front et back.
**Impact sur le projet :** `proxy-addr` est utilisé par Express en production.
**Action :** `npm audit fix` sans `--force` : plus aucune vulnérabilité critical ni high. Restaient des moderate dans les outils de développement (`jest`, `nodemon`, `eslint`), dont la correction imposait des rétrogradations cassantes.

## 24/08/2026 — Contrôle d'accès insuffisant sur les routes admin

**Source :** OWASP Top 10 — A01:2021 *Broken Access Control*.
**Ce que j'en retiens :** authentifier n'est pas autoriser. Vérifier qu'un jeton est valide ne dit rien sur ce que son porteur a le droit de faire.
**Impact sur le projet :** `authMiddleware` vérifiait la validité du JWT mais pas le rôle.
**Action :** vérification de `role === 'admin'`, réponse **403** (le porteur est authentifié mais pas autorisé). Couvert par `tests/unit/authMiddleware.test.js`.

## Été 2026 — Décisions de sécurité prises pendant la conception

Entrées reconstituées à partir du journal de bord et de l'historique Git, sans date précise.

**Secrets exposés dans l'historique Git.** Un fichier `.env` avait été suivi par Git avant son ajout au `.gitignore`. `.gitignore` n'est pas rétroactif, et une clé poussée sur un dépôt public doit être considérée comme compromise. Action : révocation de la clé, `git rm --cached` du fichier, `.env.example` vide versionné à la place.

**Stockage des jetons d'authentification.** Un jeton en `localStorage` est lisible par tout script de la page, donc exposé en cas de faille XSS ; un cookie `HttpOnly` ne l'est pas. Action : deux jetons, access token court (15 minutes) dans l'en-tête `Authorization`, refresh token (7 jours) en cookie `HttpOnly`, haché en base et renouvelé à chaque utilisation.

**Énumération des comptes sur le formulaire de connexion.** Distinguer « e-mail inconnu » de « mot de passe incorrect » révèle quels comptes existent. Action : message d'erreur identique dans les deux cas (testé dans `Auth.integration.test.js`).

**Affectation de champs non autorisés sur la modération.** Laisser le client envoyer le statut d'un témoignage lui laisse choisir l'état de la ressource. Action : deux routes distinctes, `/approve` et `/reject` ; le serveur ne lit jamais `req.body.status`.

**Audit de sécurité du 26/08/2026** (Alison) : 7 failles corrigées — envoi de fichier (nom de fichier piégé), XSS stocké, durée du JWT ramenée à 15 minutes, injection HTML dans les e-mails de contact, consentement RGPD, séparation des droits PostgreSQL (2 comptes), affectation de champs non autorisés sur la modération.

---

## Points de vigilance ouverts

| Point | Suite prévue |
|---|---|
| Jeton d'accès conservé en `localStorage` | Exposition limitée par sa durée de 15 minutes ; à réévaluer pendant l'audit de sécurité (tâche 192) |
| Messages d'erreur masqués en production | À corriger pour garder les erreurs de saisie lisibles, sans exposer les erreurs internes (tâche 190) |
| `effect` (high) via l'outil Prisma | Mettre à jour Prisma dès qu'une version corrigée sort |
| Node.js 20 en fin de support | Passer à une LTS maintenue avant le déploiement |
| Content-Security-Policy de production | Autoriser `i.ytimg.com` et `www.youtube-nocookie.com` (vidéos des articles) |
