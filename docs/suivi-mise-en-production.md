# Suivi de préparation à la mise en production — Sens Solidaires

Document évolutif de référence pour le traitement des constats de l'[audit du 7 décembre 2026](./audit-production-2026-12-07.md) (rapport figé) : arbitrages, statut de chaque constat, preuves, décisions, ordre des travaux et checklist finale. Les tâches sont suivies dans [`planning.md`](./planning.md), Phase 4, par leur numéro.

*Dernière mise à jour : 9 décembre 2026 (intégration des 14 arbitrages)*

---

## 1. Comment utiliser ce document

- Le rapport d'audit ne change jamais. **Ici**, on met à jour statut, preuve et date à chaque avancée.
- **Une décision validée n'est pas une correction faite.** Un constat n'est clôturé qu'avec une preuve : commit, test, entrée du journal de bord, vérification en production — ou confirmation explicite de Gwen, notée comme telle.
- Les questions pour Delphine sont rédigées dans [`questions-cliente.md`](./questions-cliente.md) (sections 8, 9 et 10) ; ce document n'en garde que la référence (L1, V1, M1…).
- Chaque correction est accompagnée de tests adaptés à son risque, lancés sur l'environnement de test isolé (tâche 214).

### Statuts

| Statut | Sens |
|---|---|
| Traité avant l'audit | Fait avant le 7 décembre, preuve dans le journal ou Git |
| Validé sur preuve | Fait après l'audit, preuve citée (commit, test) |
| Confirmé par Gwen | Fait, sans trace écrite antérieure : confirmation explicite de Gwen, datée |
| Décision validée, réalisation à faire | Solution arbitrée, code ou configuration à faire |
| En attente de Delphine | Bloqué ou ajusté par une réponse de la cliente |
| En attente d'arbitrage technique | Méthode à présenter à Gwen et à valider avant exécution |
| À vérifier lors du déploiement | Se règle ou se contrôle sur le serveur de production |
| Facultatif ou reporté | Sans risque réel pour la mise en ligne |
| Non applicable | Choix assumé, rien à faire |

**Priorités** : P0 bloquant · P1 avant la mise en ligne · P2 après la mise en ligne · P3 facultatif.

---

## 2. Les arbitrages validés (A1 à A14 le 9 décembre 2026, A15 et A16 le 10 décembre, réalisés et validés le 11 décembre)

Principe commun : solutions minimales suffisantes, standards et éprouvées. La faible fréquentation ne justifie jamais une insuffisance de sécurité, de confidentialité, d'intégrité des données ou de fiabilité. Le site doit pouvoir être repris par un autre développeur sans dépendre de Gwen.

| N° | Objet | Décision | Constats | Tâches |
|---|---|---|---|---|
| A1 | Anciens secrets dans Git | Incident historique clôturé (preuves + confirmation de Gwen) ; pas de purge ; secrets de production neufs exigés par 140 | SEC-01 | 140 |
| A2 | Questions à Delphine | Questions ajoutées dans `questions-cliente.md` (sections 8, 9, 10), en langage non technique | — | — |
| A3 | Hébergement | VPS OVH, Docker Compose, configuration dev / prod distinctes, 3 conteneurs (Nginx + front compilé, backend en production, PostgreSQL sur réseau privé), HTTPS renouvelé automatiquement, volumes persistants, sauvegardes externalisées, rotation des logs | DEP-01 | 138, 139 |
| A4 | Maintenance après livraison | Association propriétaire de ses comptes et données ; maintenance fonctionnelle par Delphine et les utilisateurs du dashboard ; maintenance technique possible sans Gwen ; documentation de transmission ; transmission sécurisée des accès hors Git ; pas d'interface de maintenance dans le dashboard | — | 219, 145 |
| A5 | Isolation des tests | Prérequis **avant toute correction applicative** : base de test dédiée, identifiants distincts, garde-fou, fichiers et services externes isolés | TEST-01 | 214 |
| A6 | Comptes et sessions | Deux comptes (Administrateur, Service civique), mêmes droits sur les contenus au départ, rôles distincts techniquement ; gestion des comptes réservée à l'administrateur ; **sessions multiples simultanées** ; refresh concurrent corrigé ; révocation ciblée ; désactivation d'un accès | SEC-03, DEP-02 | 203, 217, 207, 218 |
| A7 | Transactions | DB-03 passe en P1 : transactions Prisma là où plusieurs écritures doivent réussir ensemble ; gestion des échecs pour les appels multiples et les fichiers ; modifications concurrentes | DB-03 | 212 |
| A8 | Validation des URL | SEC-08 passe en P1 : recensement des champs, protocoles autorisés par usage, validation backend + frontend, contrôle sans modification des URL déjà en base | SEC-08 | 213 |
| A9 | Conservation et fichiers | DB-02 entièrement en P1 ; règles de conservation définies avant la mise en ligne ; cycle de vie des fichiers sûr ; inventaire avant tout nettoyage | DB-02, RGPD-03 | 206, 215 |
| A10 | Supervision | OPS-01 entièrement en P1 : disponibilité du site et de l'API, base dans `/api/health`, rotation des logs, échecs de sauvegarde, disque, certificat ; alertes reçues par Delphine aussi | OPS-01 | 142, 216 |
| A11 | Traduction | Besoin exprimé ; **mode de traduction décidé le 10/12** : version anglaise avec traduction assistée par DeepL (tâche 135) ; modèle de données défini à l'implémentation ; ~~V1 en français, version anglaise après la mise en ligne~~ **rectifié le 12/12 (décision 78) : version anglaise (textes fixes et contenus éditoriaux) avant la mise en ligne de la V1**, recette FR / EN avant le GO | — | 135 |
| A12 | Uploads publics | SEC-02 et SEC-06 en P1 : limites de débit, IP réelle derrière Nginx, 5 Mo, contrôle du contenu et des dimensions des images, légitimité du fichier associé, photos non exposées avant modération, nettoyage des envois abandonnés | SEC-02, SEC-06 | 202, 205 |
| A13 | Base et migrations | Modèle conservé (dont `Media` polymorphe) ; 183 n'est pas une refonte ; dérive locale résolue proprement et sans destruction ; transfert répété en environnement isolé ; procédure et retour arrière documentés | DB-01, DB-04 | 211, 183, 141 |
| A14 | Sauvegardes | P0. Base + fichiers + configuration de production ; secrets conservés à part ; sessions exclues ; chiffrées, externes, rotation, alertes ; restauration testée avant production puis tous les 6 mois | BAK-01 | 210 |
| A15 | Isolation stricte des connexions PostgreSQL | Comptes de développement refusés sur la base de test, comptes de test refusés sur la base de développement : droit `CONNECT` par défaut (`PUBLIC`) retiré sur les deux bases, reproductible (`roles.sql`, `test-database.sql`) ; tests de permissions stricts (seul le refus PostgreSQL 42501 prouve l'isolation). **Réalisé et validé le 11 décembre** | TEST-01 | 214 |
| A16 | Verrou de l'environnement de test (G7) | Verrou consultatif PostgreSQL commun (base `postgres`, une seule clé) pour les tests d'intégration, la préparation et la réinitialisation de la base de test et le nettoyage de ses fichiers ; refus immédiat « Environnement de test occupé par une autre session. » ; non contournable par une variable ; libéré en fin normale, erreur ou interruption ; opération arrêtée si le verrou est perdu ; restes d'une opération précédente détectés. Aucun effet sur l'application en production. **Réalisé et validé le 11 décembre** | TEST-01 | 214 |

### Détail des arbitrages

**A1 — SEC-01.** Gwen confirme (9 décembre) que `JWT_SECRET`, `JWT_REFRESH_SECRET`, le mot de passe administrateur et le mot de passe PostgreSQL ont été renouvelés après l'incident de juillet. Pas de nouvelle rotation des secrets de développement sans raison nouvelle. Pas de purge de l'historique. Les valeurs ne sont jamais affichées ni reproduites. Les secrets de production neufs (140) sont un prérequis du déploiement, pas la correction d'un incident ouvert.

**A3 — Hébergement.** Conteneurs ou mécanismes complémentaires ponctuels seulement si leur nécessité est démontrée (par exemple pour les migrations). Dimensionnement du VPS et détails de configuration : étudiés pendant le chantier de déploiement. Protections minimales du VPS : SSH sécurisé, pare-feu, ports strictement nécessaires, mises à jour de sécurité, permissions, secrets, procédure de déploiement et de retour arrière. **À ne pas faire** : Kubernetes, Redis, microservices, haute disponibilité.

**A4 — Maintenance.** Gwen développe bénévolement : intervention ponctuelle possible, sans engagement permanent ni délai garanti. Delphine doit pouvoir faire appel à un autre développeur ou prestataire. Documentation à fournir : installation, déploiement, mises à jour, migrations, sauvegardes, restauration, gestion des incidents.

**A5 — Isolation des tests.** Base dédiée (une base séparée dans l'instance PostgreSQL locale suffit si l'isolation est réelle), identifiants distincts, protection contre une exécution sur une base de développement ou de production, fichiers envoyés pendant les tests isolés, aucun appel réel à un service externe, réutilisation des mécanismes de la CI, vérification que contenus et fichiers réels restent intacts. Distinct de l'augmentation facultative de la couverture de tests.

**A6 — Comptes et sessions.** Droits initiaux identiques pour les deux rôles (consulter, créer, modifier, supprimer, publier, modérer) ; restrictions futures selon Delphine, sans moteur de permissions personnalisables. Exigences : plusieurs appareils et onglets, plusieurs sessions pour un même compte, deux comptes simultanés, fermeture d'une session sans fermer les autres, révocation pour raison de sécurité, désactivation d'un volontaire, nettoyage des sessions expirées. Vérifier toutes les routes protégées avec deux rôles. En attente de Delphine : restrictions (V2), validation avant publication (V3), comptes individuels (V4), nombre de volontaires (V5), changement de mot de passe (V7). Le socle se prépare sans attendre ces réponses.

**A7 — Transactions.** À examiner : galeries, suppression des actions terrain, médias associés, missions avec tarifs et PDF, autres écritures interdépendantes. Une transaction PostgreSQL ne protège pas les fichiers. Pas de généralisation des transactions, pas de refonte des services. Tests qui reproduisent les échecs et vérifient l'état final.

**A8 — URL.** Pas de service de détection de liens malveillants, de vérification de disponibilité des sites ni de liste blanche de domaines sans justification métier.

**A9 — Conservation (proposition).** Témoignages en attente : jusqu'au traitement, avec suivi de ceux qui restent longtemps non modérés. Acceptés : tant qu'ils sont utiles et publiés. Refusés : 6 mois au plus (à valider, M5). Supprimés : suppression des données actives. Photos d'anciens membres, fichiers remplacés : supprimés quand plus utilisés. Messages de contact : toujours pas stockés en base ; conservation dans la messagerie et chez Resend à clarifier (M7, 209). Sessions expirées ou révoquées : nettoyage périodique. Sauvegardes : A14. Ces durées ne sont pas des durées légales universelles. **Fichiers** : un fichier encore référencé ne peut pas être supprimé ; un fichier supprimé ou remplacé n'est plus accessible ; les envois jamais associés sont repérés ; un échec d'enregistrement ne fait pas perdre un fichier utile ; inventaire des orphelins avant tout nettoyage ; pas de suppression d'un fichier en cours d'association. **Aucune suppression massive sans inventaire et autorisation explicite de Gwen.** Pas de tableau de bord RGPD, de corbeille généralisée ni de moteur de conservation paramétrable.

**A10 — Supervision.** Outils standards et fonctions natives de l'hébergement, sans frais si possible. Réponse publique de `/api/health` sans détail technique. Gwen ne doit pas être la seule destinataire des alertes (M9). Modalités précises fixées pendant le déploiement. **À ne pas faire** : Grafana, Prometheus, Sentry, centralisation des logs.

**A11 — Traduction.** Questions L1 à L6. Les autres chantiers continuent sans attendre. **Mise à jour du 10 décembre** : traduction assistée par DeepL décidée (décision 75 de `decisions.md`, tâche 135) : clé API côté serveur uniquement, proposition relue avant enregistrement, aucun appel pendant la navigation publique, saisie manuelle toujours possible quand le quota gratuit est épuisé. DeepL devient un service tiers : il reçoit les textes à traduire (contenus destinés à être publiés), à mentionner dans la politique de confidentialité (188) ; conditions d'utilisation des textes par l'offre gratuite à vérifier avant la mise en service ; clé ajoutée aux secrets de production (140). Réponses du même jour : bouton FR / EN pour tous les visiteurs, dashboard en français, fiche non traduite affichée en français, PDF anglais facultatif (sinon PDF français), **V1 en français et version anglaise ajoutée après la mise en ligne**. D'ici là, ne rien figer dans la base qui gênerait l'ajout des champs anglais (183). **Rectification du 12 décembre (décision 78)** : textes fixes et contenus éditoriaux en anglais réalisés avant la mise en ligne de la V1 ; DeepL reste une aide dans le dashboard, relue avant enregistrement.

**A12 — Uploads publics.** Limite de 5 Mo conservée. Réencodage WebP et protections existantes conservés. Un fichier ne peut pas être rattaché abusivement à un autre contenu. Tests des usages normaux et des tentatives d'abus. **À ne pas faire** : CAPTCHA systématique, analyse d'images externe, quotas complexes, nouvelle infrastructure de stockage temporaire sans besoin démontré.

**A13 — Base et migrations.** Origine de la dérive à documenter (§ 4), méthode non destructive présentée et validée avant exécution. Pas d'index sans besoin démontré. Vérifier que les migrations reconstruisent une base vierge. Après import : contenus, relations, identifiants, séquences, fichiers associés, fonctionnement. **Aucun reset, aucune suppression de table, aucune modification manuelle de l'historique Prisma sans autorisation explicite de Gwen.**

**A14 — Sauvegardes (politique proposée, à confirmer avec Delphine : M1, M2).** Chaque nuit ; quotidiennes gardées 7 jours, hebdomadaires 4 semaines, mensuelles 3 mois. Objectifs : au plus 24 h de données perdues (RPO), remise en service en 1 à 2 jours ouvrés (RTO) — objectifs, pas un engagement de Gwen. Exclus : données des sessions (structure conservée : une restauration oblige à se reconnecter), fichiers temporaires, logs. Exigences : chiffrement, transfert sécurisé, stockage indépendant du VPS, accès restreint, cohérence base / fichiers, rotation, alerte en cas d'échec, protection contre une suppression accidentelle ou un serveur compromis, clés de déchiffrement conservées à part, restauration documentée et réalisable sans Gwen. Fournisseur et outils choisis pendant le chantier, après comparaison des offres OVH et d'autres fournisseurs. **À ne pas faire** : système maison complexe, restauration depuis le dashboard, réplication permanente, serveur de secours.

---

## 3. Registre des constats

Tous les identifiants du rapport initial sont présents (22 constats).

| ID | Constat initial (résumé) | Statut | G | P initiale → révisée | Arbitrage | Tâches | Dépend de |
|---|---|---|---|---|---|---|---|
| SEC-01 | Anciens secrets dans l'historique Git public | **Clôturé** — traité avant l'audit (Resend, retrait du `.env`) + confirmé par Gwen (autres secrets) | Critique si réutilisés | P0 → clôturé | A1 | (140 : exigence de déploiement) | — |
| SEC-02 | Aucune limite de débit | Décision validée, réalisation à faire | Élevée | P1 | A12 | 202 | 214 ; IP réelle : 139 |
| SEC-03 | Session unique, refresh concurrents, saisie perdue | Décision validée, réalisation à faire + en attente de Delphine (V2 à V7) | Élevée | P1, **périmètre élargi** | A6 | 203, 217, 218 | 214, 211 |
| SEC-04 | Messages d'erreur tous masqués en production | Validé sur preuve + à vérifier lors du déploiement | Modérée | P1 | — | 190 | — |
| SEC-05 | CORS de développement actif en production | Décision validée, réalisation à faire | Faible | P1 | — | 204 | 214 ; architecture finale (138) |
| SEC-06 | Validation incomplète du témoignage public | Décision validée, réalisation à faire | Modérée | P1, **périmètre élargi** | A12 | 205 | 214, 206 |
| SEC-07 | Dépendances vulnérables, Node 20 | Partiel : `npm audit fix` validé sur preuve ; Node LTS à faire | Modérée | P1 | — | 201 | 214 |
| SEC-08 | Liens saisis dans le dashboard non vérifiés | Décision validée, réalisation à faire | Faible | **P2 → P1** | A8 | 213 | 214 |
| API-01 | Contact : expéditeur de test, destinataire personnel codé en dur | Décision validée, réalisation à faire + en attente de Delphine (M3, M4) | Élevée | P0 | — | 209 | 139, accès DNS |
| DB-01 | Dérive de migrations dans la base locale | **Résolu le 12/12** (211) | Modérée | P1 | A13 | 211, 141 | 214 |
| DB-02 | Fichiers jamais supprimés du disque | Décision validée, réalisation à faire | Modérée | **P1 en partie → P1 entier** | A9 | 206 | 214, 212 |
| DB-03 | Enregistrements en plusieurs étapes non atomiques | Décision validée, réalisation à faire | Faible à modérée | **P2 → P1** | A7 | 212 | 214, 203 / 217 (concurrence) |
| DB-04 | `Media` sans clé étrangère, statuts en texte libre | Non applicable (choix conservé) ; contraintes utiles seulement via 183 réduite | Faible | P3 | A13 | 183 | 211 |
| DEP-01 | Aucune configuration de production | Décision validée, réalisation à faire + à vérifier lors du déploiement | Critique | P0, **précisé** (A3 + sécurité du VPS) | A3 | 138, 139, 140 | Étapes 2 à 10 terminées |
| DEP-02 | Seed affichant le mot de passe ; pas de changement de mot de passe | Décision validée, réalisation à faire + en attente de Delphine (V7) | Modérée | P1, **périmètre élargi** (2 comptes) | A6 | 207, 218 | 217 |
| BAK-01 | Fichiers hors sauvegarde ; rien d'automatisé ni d'externe | Décision validée, réalisation à faire + en attente de Delphine (M1, M2, M3) | Élevée | P0, **précisé** | A14 | 210 | 139, 203 (table des sessions) |
| RGPD-01 | Google Fonts et Maps sans consentement ; bouton cookies sans effet | Décision validée, réalisation à faire (bouton : déjà planifié avant l'audit) | Modérée | P1 | — | 208, 186 | — |
| RGPD-02 | Mentions légales et confidentialité incomplètes | En attente de Delphine (M6, M7) | Modérée | P1 | — | 188 | Réponses M6, M7 ; 215 |
| RGPD-03 | Conservation des témoignages refusés | Décision validée (proposition 6 mois) + en attente de Delphine (M5) | Faible | **P2 → P1** | A9 | 215 | 214 |
| OPS-01 | Supervision et logs | Décision validée, réalisation à faire + en attente de Delphine (M9) | Modérée | **P1 en partie → P1 entier** | A10 | 142, 216 | 139, 210 |
| TEST-01 | Scénarios critiques non couverts ; tests locaux sur la vraie base | **Clôturé le 11 décembre** : isolation réalisée (214, A15, A16), CI distante verte, contre-expertise de ChatGPT : GO, validée par Gwen | Modérée | **P2 → P1 prérequis** (isolation) ; couverture en plus : facultative | A5 | 214 | — |
| QUAL-01 | Avertissements lint ; vidéo dans une `<iframe>` | Facultatif ou reporté (réévalué seulement en cas de risque réel) | Faible | P2 / P3 | — | 129B | — |

---

## 4. Fiches des constats

Pour chaque constat : preuves, critères de validation, tests nécessaires, condition de clôture.

### SEC-01 — Clôturé
- **Preuves écrites** : journal [`2026-07-05_alison.md`](./journal-de-bord/2026-07-05_alison.md), § 5 : clé Resend révoquée et régénérée, `backend/.env` retiré du suivi (commit `b190339`), `.env.example` versionné ; [`veille.md`](./veille.md).
- **Confirmation de Gwen (9 décembre 2026)** : `JWT_SECRET`, `JWT_REFRESH_SECRET`, mot de passe administrateur et mot de passe PostgreSQL renouvelés après l'incident. Pas de trace écrite antérieure : la confirmation fait foi.
- **BUG-66** concerne le CV, pas les secrets ; la décision de ne pas réécrire l'historique couvre les deux.
- **Reste, hors SEC-01** : secrets de production générés à neuf (140), vérifiés au déploiement (§ 9).

### SEC-02 — Limites de débit
- **Critères** : connexion, contact, témoignage et envoi public de photo limités avec des seuils adaptés aux usages réels ; l'adresse IP réelle du visiteur est utilisée derrière Nginx ; envois publics et authentifiés distingués.
- **Tests** : dépassement → 429 ; usage normal jamais bloqué ; un visiteur bloqué ne bloque pas les autres.
- **Clôture** : tests verts + vérification derrière Nginx en production.

### SEC-03 — Comptes et sessions
- **Preuve liée** : déconnexion révoquée côté serveur (22 novembre, journal du 21-23 novembre) ; ne traite pas ce constat.
- **Critères** : sessions indépendantes par appareil et par compte ; un seul renouvellement de jeton à la fois par session, plus de déconnexion injustifiée ni de saisie perdue ; fermeture d'une session sans fermer les autres ; révocation ; compte désactivable ; sessions expirées nettoyées ; toutes les routes protégées acceptent les deux rôles, la gestion des comptes est réservée à l'administrateur.
- **Tests** : renouvellements simultanés (plusieurs appels, plusieurs onglets) ; deux appareils ; deux comptes ; révocation ; compte désactivé refusé ; route de gestion des comptes refusée au rôle Service civique.
- **Clôture** : socle livré et testé ; restrictions éventuelles du rôle Service civique selon Delphine (V2, V3).

### SEC-04 — Messages d'erreur
- **Preuve** : tâche 190, commit `a1d59d8` (7 décembre), `backend/src/utils/errorResponse.js` testé, CI verte.
- **Reste** : vérification finale en production — messages de saisie compréhensibles, aucune information technique divulguée, erreurs inattendues masquées (§ 9).

### SEC-05 — CORS
- **Critères** : aucune origine de développement en production ; configuration adaptée à l'architecture finale (Nginx sert le site et l'API sur le même domaine : autorisations minimales).
- **Tests** : origine ngrok refusée en mode production ; origine du site acceptée.

### SEC-06 — Témoignages et photos publiques
- **Critères** : tous les champs validés côté serveur (types, longueurs, valeurs autorisées, mission existante) ; contenu réel de l'image contrôlé, dimensions et ressources de décodage bornées ; un témoignage ne peut être associé qu'à une photo envoyée pour lui, existante et non rattachée ailleurs ; photo non accessible publiquement avant modération si cela compromet sa confidentialité ; envois abandonnés nettoyés (avec 206).
- **Tests** : saisies valides ; champ invalide → 400 (jamais 500) ; fichier déguisé en image refusé ; image démesurée refusée ; photo d'un autre contenu refusée ; photo en attente inaccessible.

### SEC-07 — Dépendances et Node
- **Preuve** : `npm audit fix` du 7 décembre (commit `da5c404`) : `cross-spawn` corrigé, frontend sans vulnérabilité.
- **Critères** : même version LTS de Node en développement, tests, CI et production ; compatibilité React, Vite, Express, Prisma vérifiée ; vulnérabilités restantes (`effect`) analysées selon leur exploitabilité réelle ; aucune mise à jour forcée.
- **Tests** : toutes les suites + build sur la nouvelle version, CI verte.

### SEC-08 — URL
- **Critères** : liste des champs URL établie ; protocole autorisé selon l'usage (`https`, page interne, `mailto` si besoin) ; validation backend (règle partagée avec le front) ; liste des URL déjà en base non conformes remise à Gwen, sans modification automatique.
- **Tests** : `javascript:` et protocoles non prévus refusés ; adresses valides acceptées.

### API-01 — Formulaire de contact
- **Critères** : domaine de l'association validé dans Resend ; expéditeur du domaine ; destinataire configuré explicitement, aucune adresse personnelle dans le code ; démarrage refusé si une configuration obligatoire manque ; erreurs d'envoi gérées ; abus limités (202).
- **Tests** : configuration manquante détectée ; envoi en échec → message compréhensible ; **test réel de réception** avant la mise en ligne.

### DB-01 — Dérive des migrations
- **Origine retrouvée** : le journal du [21 septembre](./journal-de-bord/2026-09-21.md) (refonte Service Civique) indique : « Nouveau modèle retenu : pas de nouvelle table, réutilisation de `Mission` (`type: service_civique`) ». La migration `20260921110313_add_service_civique_destination` (horodatée ce matin-là, 11 h 03) correspond à l'hypothèse abandonnée : appliquée à la base locale, puis son dossier retiré **avant tout commit** (aucune trace dans l'historique Git). La table `ServiceCiviqueDestination` est restée, vide (0 ligne au 7 décembre).
- **Non encore vérifié** (base arrêtée le 9 décembre) : colonnes, contraintes et propriétaire de la table, état de la ligne dans `_prisma_migrations`.
- **Méthode à présenter à Gwen avant toute exécution** (en attente d'arbitrage technique) : sauvegarde `pg_dump` d'abord ; inspection en lecture ; puis choix entre plusieurs options (par exemple documenter et neutraliser à l'import, ou retirer la table vide et la ligne d'historique avec autorisation explicite).
- **Critères** : base locale et dépôt cohérents (`prisma migrate status` sans écart) ; une base vierge se reconstruit avec `migrate deploy` (déjà prouvé par la CI) ; aucune donnée perdue.
- **Résolution (12 décembre, G3 tranchée par Gwen)** : procédure `docs/procedure-211-derive-migrations.md`, répétée sur une copie isolée (retour arrière et restauration complète prouvés), puis exécutée sur feu vert : table vide `ServiceCiviqueDestination` et sa ligne d'historique retirées en une transaction. Preuves : `prisma migrate status` « up to date » (38 migrations), structure identique à une base reconstruite par `migrate deploy`, 19 tables de contenu identiques (comptes et empreintes), tests d'intégration 285 / 285. Sauvegardes gardées dans `backups/` jusqu'à la mise en production.

### DB-02 — Cycle de vie des fichiers
- **Critères** : voir A9 (fichier référencé protégé, fichier inutilisé supprimé, envois jamais associés repérés, inventaire avant nettoyage, cohérence avec les sauvegardes).
- **Tests** : suppression et remplacement d'une photo ; fichier partagé par deux contenus conservé ; échec d'enregistrement sans perte ; nettoyage qui épargne un envoi récent.
- **Clôture** : inventaire des orphelins existants remis à Gwen ; aucun nettoyage réel sans son autorisation.

### DB-03 — Transactions et concurrence
- **Critères** : opérations listées en A7 atomiques ou rattrapables ; formulaire mission cohérent après un échec partiel ; risque de modifications concurrentes traité selon le risque réel (deux comptes, plusieurs sessions).
- **Tests** : panne simulée au milieu d'une opération → état final cohérent ; deux modifications concurrentes sans perte silencieuse.

### DB-04 — Contraintes de la base
- **Arbitrage** : `Media` polymorphe et choix documentés conservés ; 183 limitée aux contraintes réellement utiles (longueurs, valeurs autorisées, bornes), pas d'index sans besoin démontré, pas de refonte.

### DEP-01 — Configuration de production
- **Critères** : A3 appliqué ; PostgreSQL et port 5555 inaccessibles depuis Internet ; `NODE_ENV=production` ; HTTPS renouvelé automatiquement ; VPS durci (SSH par clé, pare-feu, mises à jour) ; procédure de déploiement et de retour arrière écrite et testée.
- **Clôture** : vérifications du § 9.

### DEP-02 — Comptes initiaux et seed
- **Critères** : seed sans mot de passe affiché ; création des comptes Administrateur et Service civique ; relancer le seed ne réinitialise ni un compte existant, ni un mot de passe, ni une donnée ; procédures de changement et de récupération d'accès documentées.
- **Tests** : double exécution du seed sans effet sur un compte existant.
- **En attente** : changement de mot de passe dans le dashboard (V7, tâche 218).

### BAK-01 — Sauvegardes
- **Preuve existante** : procédure `pg_dump` et restauration testées en local (`sauvegarde-restauration.md`, 8 novembre).
- **Critères** : A14 appliqué ; restauration complète (base + fichiers) testée avant la mise en ligne depuis la copie externe, application vérifiée après restauration, procédure suivable sans Gwen.
- **Clôture** : test réel réussi et daté ; alerte d'échec testée.

### RGPD-01 — Services tiers et cookies
- **Critères** : polices servies par le site ; carte chargée au clic ; lecteur YouTube toujours chargé au clic seulement (à revérifier) ; bouton de réinitialisation fonctionnel ; inventaire réel des cookies, traceurs et connexions tierces. **Le bandeau n'est ni supprimé ni simplifié avant cet inventaire.**
- **Tests** : aucune connexion vers Google ou YouTube au chargement d'une page (onglet Réseau) ; test du bouton.

### RGPD-02 — Mentions légales et confidentialité
- **Critères** : contenus complétés avec les réponses de Delphine (M6, M7) : sous-traitants, données collectées, durées de conservation (A9), droits des personnes, éventuelles obligations suisses. Le code ne permet pas de certifier la conformité juridique.

### RGPD-03 — Conservation
- **Critères** : règles A9 écrites dans la politique de confidentialité et appliquées (témoignages refusés, sessions).

### OPS-01 — Supervision
- **Critères** : A10 appliqué ; alerte testée par un arrêt volontaire ; Delphine (ou une personne de l'association) reçoit les alertes (M9).

### TEST-01 — Isolation et couverture
- **Critères** : A5 appliqué. **Clôture** : suites d'intégration vertes sur la base de test ; lancement refusé si la configuration désigne une autre base ; contenus et fichiers réels identiques avant et après (comptage comparé).
- **Réalisation (9 décembre 2026, tâche 214)** : base `sensolidaire_test` + comptes `sensolidaire_test_owner` / `sensolidaire_test_app` (`backend/prisma/test-database.sql`), structure par les 38 migrations versionnées, compte admin de test seul (aucune donnée réelle) ; garde-fous dans `backend/tests/setup/` (nom de base fixé dans le code, refus d'une configuration absente / invalide / ambiguë, vérification réelle base + compte + marqueur + absence de droits d'administration avant tout test et avant migrations / seed, refus d'un lancement sans la configuration d'intégration) ; fichiers dans un dossier temporaire (`UPLOADS_DIR`), suppression encadrée ; Resend sans clé et `fetch` bloqué ; CI alignée sur les mêmes scripts. Détail : journal du 9 décembre, `backend/README.md` (Tests).
- **Preuves** : 121 tests unitaires, 244 tests d'intégration (3 passages, dont un après réinitialisation de la base de test), 165 tests frontend, lint 0 erreur, build ; refus constatés (configuration absente, ambiguë, lancement contourné, script SQL sur une autre base : code 3) ; empreintes MD5 des 21 tables de la base de développement et SHA-256 des 286 fichiers identiques avant / après ; sauvegarde restaurée dans une base jetable avec empreinte identique.
- **Clôture (11 décembre 2026)** : commits `0ecaf9a` (code et tests) et `59fef24` (documentation) poussés sur `dev` ; CI distante verte sur le dernier push (exécution 48579079525 : tests unitaires backend, tests d'intégration backend avec 256 tests et verrou obtenu, frontend lint, tests et build) ; contre-expertise indépendante de ChatGPT sur GitHub : GO, aucune correction demandée ; clôture validée par Gwen.
- **Limites acceptées et documentées** (`backend/README.md`, section Tests) : mot de passe de `sensolidaire_test_owner` non renouvelé après son affichage pendant les essais (compte de test isolé, sans donnée réelle : risque accepté par Gwen, lignes de processus désormais coupées dans les diagnostics) ; contrôle des processus restants limité au conteneur backend ; `docker exec` sans `-it` ne transmet pas Ctrl+C ; blocage de `fetch` qui n'est pas un pare-feu ; processus terminés non « ramassés » dans le conteneur backend jusqu'à son redémarrage.
- **Constat annexe du 9 décembre, traité le 10 décembre (arbitrage A15)** : les comptes de test pouvaient ouvrir une connexion à `sensolidaire` (droit `CONNECT` accordé par défaut à `PUBLIC`), sans droit sur ses tables. Corrigé : `REVOKE CONNECT ON DATABASE sensolidaire FROM PUBLIC` appliqué sur la base locale (seule modification, droits uniquement) et ajouté à `roles.sql` (CI, production). Comptes légitimes vérifiés par de vraies connexions : API (`sensolidaire_app`), migrations et `pg_dump` (`sensolidaire_owner`), sauvegarde (`postgres`). Retour arrière : `GRANT CONNECT ON DATABASE sensolidaire TO PUBLIC;`.
- **Finalisation (10 décembre, contre-expertise ChatGPT)** : tests de permissions stricts (refus exigé avec le code PostgreSQL 42501 ; réseau, authentification ou base absente ne valent pas preuve ; régression volontaire détectée : 3 échecs) ; format strict de `backend/.env.test`, lu à l'identique par le shell et par `dotenv`, contrôlé avant toute opération ; portée du blocage `fetch` documentée (pas un pare-feu) ; dépendance `pg` déclarée (commit 864828d). 139 tests unitaires, 252 tests d'intégration verts ; base de développement et fichiers réels identiques avant / après (empreintes).
- **Sessions Claude simultanées (10 décembre)** : l'environnement de test (base, dossier temporaire) est partagé ; deux lancements simultanés se gêneraient (faux échecs, sans risque pour les données réelles). Verrou commun validé par Gwen (G7) et réalisé le même jour (arbitrage A16).
- **Verrou (A16, 10 décembre)** : `backend/tests/setup/testLock.js` (tests : du `globalSetup` à la fin du processus Jest ; préparation : du début à la fin, migrations et seed compris) et `prisma/test-database.sql` (réinitialisation). Pas de trou entre réinitialisation et préparation : la base est créée « en préparation » et les tests la refusent tant que la préparation n'est pas terminée. Verrou perdu : Jest s'arrête, la préparation arrête ses migrations (groupe de processus). Restes d'une opération tuée (`kill -9`) : connexions des comptes de test ou processus encore actifs détectés, refus. **Preuves** : 146 tests unitaires et 256 tests d'intégration verts (dont 4 tests du verrou et 7 tests unitaires), 18 scénarios de concurrence et d'interruption reproduits sur l'environnement de test (journal du 10 décembre) ; vraies données préservées (écarts d'empreintes expliqués par l'usage du dashboard pendant la séance).
- **Couverture supplémentaire** : facultative, au fil des corrections.

### QUAL-01 — Qualité
- 129B et la vidéo dans une `<iframe>` restent facultatifs ; réévalués seulement s'ils ont une conséquence fonctionnelle, de sécurité ou de maintenabilité. Pas de refonte générale.

---

## 5. Exigences ajoutées par les arbitrages

| Exigence | Origine | Tâches | Statut |
|---|---|---|---|
| Documentation de transmission (installation, déploiement, mises à jour, migrations, sauvegardes, restauration, incidents) | A4 | 219 | Décision validée, réalisation à faire |
| Transmission sécurisée des accès et secrets, hors Git | A4 | 145 | À vérifier lors du déploiement |
| Compte Service civique (nouveau périmètre) | A6 | 217 | Décision validée, réalisation à faire |
| Traduction français / anglais | A11 | 135 | Décidée (DeepL, 10/12) ; réalisation avant la mise en ligne de la V1 (rectifié le 12/12, décision 78) |
| Procédure de transfert des données et fichiers, répétée, avec retour arrière | A13 | 141 | Décision validée, réalisation à faire |

---

## 6. Ordre des travaux

Ordre de référence du 9 décembre, repris dans le planning (Phase 4). **Une modification validée par Gwen le 9 décembre (G1)** : la résolution de la dérive des migrations (211) passe de l'étape 9 à l'étape 3, car l'étape 4 ajoutera de nouvelles migrations (sessions, rôles) : mieux vaut partir d'un historique cohérent. La revue des contraintes (183) reste à l'étape 9.

| Étape | Contenu | Tâches | Attend Delphine ? |
|---|---|---|---|
| 1 | Consolidation documentaire des arbitrages (terminée le 9 décembre) | 222 | Non |
| 2 | Isolation de l'environnement de test (terminée le 11 décembre) | 214 | Non |
| 3 | Fondations : Node LTS, versions harmonisées ; dérive des migrations | 201, 211 | Non |
| 4 | Authentification, comptes, rôles, sessions ; seed | 203, 217, 207 (218 si demandé) | Socle : non. Restrictions, comptes individuels, mot de passe : oui (V2 à V7) |
| 5 | Routes publiques, témoignages, envois de photos | 202, 205 | Non |
| 6 | Validation des URL, CORS | 213, 204 | Non |
| 7 | Intégrité des données, transactions, concurrence | 212 | Non |
| 8 | Cycle de vie des fichiers, conservation | 206, 215 | Durée des refusés : oui (M5), sans bloquer le mécanisme |
| 9 | Revue des contraintes de la base (réduite) | 183 | Non |
| 10 | RGPD et services tiers | 208, 186, 188 | Contenus légaux : oui (M6, M7) |
| 11 | Besoins fonctionnels à confirmer | 172E, 184, 185, 187, 132 (+ 133, 129B facultatifs) ; 135 (version anglaise) déplacée après la mise en ligne de la V1 le 10/12, puis remise avant la mise en ligne le 12/12 (décision 78) | Oui pour 172E, 184 |
| 12 | Configuration de production, VPS, secrets | 138, 139, 140 | Accès OVH (M3) |
| 13 | Formulaire de contact et services externes | 209 | Oui (M3, M4) |
| 14 | Sauvegardes et restauration | 210 | Oui (M1, M2, M3) |
| 15 | Supervision, maintenance, documentation de transmission | 142, 216, 219, 144, 145 | Oui (M8, M9) |
| 16 | Répétition du transfert des données et fichiers | 141 | Non |
| 17 | Recette technique, fonctionnelle et de sécurité | 192, 134, 136, 193, 194, 220, 146 | Recette : oui |
| 18 | Décision GO / NO GO | 221 | Non |
| 19 | Mise en production, après autorisation | 147 | Non |
| 20 | Vérifications après déploiement | 143 | Non |
| En parallèle | Contenus réels (Bloc F), à terminer avant l'étape 16 ; revue de code 191 (suspension levée le 11 décembre, reprise sur décision de Gwen, G2) | 119A…200, 191 | Oui pour les contenus |

---

## 7. Décisions

### Déjà validées

- Les 14 arbitrages du § 2 (9 décembre 2026).
- Pas de réécriture de l'historique Git (5 juillet, 8 novembre).
- Messages d'erreur : seules les 500 masquées (tâche 190).
- `Media` polymorphe conservé (CLAUDE.md § 6).
- Jeton d'accès en `localStorage` limité à 15 minutes : risque accepté, réévalué à l'audit de sécurité (192).
- Hébergement : VPS OVH + Docker Compose (A3).
- Référencement (12 décembre) : page « Page introuvable » FR / EN, adresse propre des articles, `sitemap.xml` et domaine de référence www réalisés, prêts pour la recette commune sur le commit candidat. **Limite connue acceptée** : une adresse de mission (ou de lieu, d'action, d'article) de forme valide mais inexistante ou en pause (`/missions/mission-inexistante`) affiche « Page introuvable » avec un **statut HTTP 200** (le serveur web ne peut pas savoir qu'elle n'existe pas) ; la page porte `noindex`, Google la traite comme une « soft 404 » et ne l'indexe pas. Les adresses de forme inconnue reçoivent un vrai 404. Chantier non rouvert, sauf écart constaté sur une redirection de lancement ou soft 404 nombreuses signalées par la Search Console.
- G1 (9 décembre) : 211 réalisée à l'étape 3, avant les nouvelles migrations des comptes, rôles et sessions.
- G2 (9 décembre) : revue de code 191 suspendue jusqu'à la validation complète de l'isolation des tests (214). **Suspension levée le 11 décembre** (214 validée) ; 191 n'est pas reprise automatiquement.
- G7 (10 décembre) : verrou commun de l'environnement de test validé et réalisé (arbitrage A16) ; règles de travail à deux sessions dans CLAUDE.md § 1. **Clôturée le 11 décembre** (CI verte, contre-expertise : GO).

### À prendre par Gwen

| N° | Question | Quand |
|---|---|---|
| G3 | Méthode de remise en cohérence de la dérive DB-01 | **Tranchée et réalisée le 12/12** (retrait de la table vide et de la ligne d'historique, voir DB-01) |
| G4 | Photos des témoignages en attente de modération : où les garder pour qu'elles ne soient pas publiques, sans nouvelle infrastructure (A12) | À arbitrer pendant le chantier 205 |
| G5 | Case « Se souvenir de moi » (187) : avec les sessions multiples, la garder (durée de session plus longue) ou la retirer | À arbitrer pendant le chantier 203 |
| G6 | Fournisseur du stockage externe des sauvegardes, dimensionnement du VPS | À arbitrer pendant les chantiers 139 et 210 |

### En attente de Delphine

Dans `questions-cliente.md` : **L1 à L6** (traduction), **V1 à V7** (comptes et Service civique), **M1 à M9** (perte de données acceptable, délai de remise en service, propriété des comptes, accès DNS, témoignages refusés, Suisse, mentions légales, maintenance, alertes). Restent aussi les questions plus anciennes sans réponse (logo blanc, SIRET, droits à l'image…), les délégations orphelines (184) et les contenus de la tâche 200.

---

## 8. Incohérences et dépendances relevées

| Point | Effet | Traitement |
|---|---|---|
| L'ordre du 7 décembre plaçait le bilingue avant la revue de la base ; A11 interdit d'anticiper le modèle de données | 183 passe avant la décision sur la traduction | Accepté : si la traduction est confirmée, les nouveaux champs recevront leurs contraintes à leur création |
| CLAUDE.md demandait de conserver les origines ngrok et 192.168.x dans le CORS | Contraire à SEC-05 | CLAUDE.md mis à jour : réservées au développement |
| `authMiddleware` refuse tout rôle autre que `admin` | Le compte Service civique serait refusé partout | À traiter dans 217, avec la vérification de toutes les routes |
| Tests d'intégration en série (`--runInBand`) parce qu'une seule session est possible | Peut changer après 203 | À réévaluer dans 203, sans obligation |
| Politique de sauvegarde de `sauvegarde-restauration.md` (7 jours + 1 mensuel gardé 6 mois) différente de A14 | Deux politiques écrites | `sauvegarde-restauration.md` renvoie désormais à A14 |
| Backlog 166 « compte admin + compte invité » | Recoupe A6 | Repris dans 217 |
| Photo du témoignage envoyée avant la soumission, servie publiquement | Contraire à A12 (exposition avant modération) | Chantier 205, avec G4 |
| Témoignage refusé : durée en attente de Delphine | Ne bloque pas le mécanisme de nettoyage | Durée paramétrable par une constante, pas par un écran |
| Bloc F (contenus) saisi en local avant le transfert | L'étape 16 transfère ce qui est en base à ce moment | Terminer le Bloc F avant l'étape 16, ou prévoir une reprise après la mise en ligne |

---

## 9. Vérifications au moment du déploiement

| Vérification | Constat |
|---|---|
| `NODE_ENV=production` : cookie `Secure`, erreurs 500 masquées, erreurs de saisie lisibles | DEP-01, SEC-04 |
| PostgreSQL et port 5555 inaccessibles depuis Internet ; seuls les ports web et SSH ouverts | DEP-01 |
| SSH par clé, pare-feu actif, mises à jour de sécurité automatiques | DEP-01 |
| Tous les secrets de production générés à neuf (base, JWT, Resend, mots de passe des deux comptes), aucun dans Git | A1, DEP-02 |
| Message de contact reçu par l'association, expéditeur sur `sensolidaire.org` | API-01 |
| `prisma migrate status` sans écart ; contenus, relations, séquences et fichiers vérifiés après import | DB-01 |
| Limites de débit actives avec l'adresse IP réelle du visiteur | SEC-02 |
| Origines de développement refusées | SEC-05 |
| Connexion sur deux appareils, deux comptes, révocation | SEC-03 |
| Sauvegarde de la nuit présente hors du serveur ; restauration testée ; alerte d'échec testée | BAK-01 |
| Alertes de disponibilité, disque et certificat reçues par Delphine et Gwen | OPS-01 |
| Aucun appel vers Google au chargement d'une page | RGPD-01 |
| Content-Security-Policy compatible avec YouTube (`veille.md`) | — |

---

## 10. Checklist finale de mise en production

Statuts : Validé · À vérifier · À corriger · Décision nécessaire · Non applicable. **Aucun GO tant qu'une ligne essentielle n'est pas validée.**

| Domaine | Point | Statut | Référence |
|---|---|---|---|
| Sécurité des accès | Routes admin protégées | Validé (à revérifier avec deux rôles) | Audit § 5, 217 |
| Sécurité des accès | Limites de débit | À corriger | SEC-02, 202 |
| Sécurité des accès | CORS de production minimal | À corriger | SEC-05, 204 |
| Comptes et sessions | Comptes Administrateur et Service civique | À corriger | A6, 217 |
| Comptes et sessions | Sessions multiples, refresh concurrent, révocation, désactivation | À corriger | SEC-03, 203 |
| Permissions | Gestion des comptes réservée à l'administrateur ; restrictions du rôle Service civique | À corriger + Décision nécessaire (V2, V3) | 217 |
| Validation des entrées | Témoignage public validé côté serveur | À corriger | SEC-06, 205 |
| Validation des entrées | URL validées selon l'usage | À corriger | SEC-08, 213 |
| Uploads | Contenu et dimensions des images contrôlés ; fichier associé légitime ; pas d'exposition avant modération | À corriger | A12, 205 |
| Intégrité | Transactions et modifications concurrentes | À corriger | DB-03, 212 |
| Intégrité | Contraintes utiles de la base | À corriger | DB-04, 183 |
| Migrations | Dérive locale résolue ; base vierge reconstruite par `migrate deploy` | Fait le 12/12 (dérive résolue ; reconstruction validée par la CI) | DB-01, 211 |
| Fichiers | Cycle de vie des fichiers ; inventaire des orphelins | À corriger | DB-02, 206 |
| Tests | Environnement de test isolé | Fait : validé le 11 décembre (isolation stricte A15, verrou A16, CI distante verte, contre-expertise de ChatGPT : GO) | TEST-01, 214 |
| Tests | Tests unitaires, front et d'intégration verts | Vert en local au 9 décembre (base de test) ; CI distante à revérifier après push | CI |
| Configuration | Dockerfiles et Compose de production, `NODE_ENV=production` | À corriger | DEP-01, 138 |
| Sécurité du VPS | SSH, pare-feu, ports, mises à jour, permissions | À corriger | DEP-01, 139 |
| HTTPS | Certificat et renouvellement automatique surveillé | À corriger | DEP-01, 139, 142 |
| Secrets | Secrets de production neufs, conservés hors Git | À corriger | A1, 140 |
| Dépendances | Node LTS harmonisé ; `npm audit` analysé | À corriger | SEC-07, 201 |
| Services externes | Comptes au nom de l'association | Décision nécessaire (M3) | A4 |
| Formulaire de contact | Domaine, expéditeur, destinataire, test réel de réception | À corriger | API-01, 209 |
| Données personnelles | Règles de conservation appliquées | À corriger + Décision nécessaire (M5) | RGPD-03, 215 |
| Données personnelles | Polices et carte sans appel tiers ; bouton cookies ; inventaire des traceurs | À corriger | RGPD-01, 208, 186 |
| Mentions légales | Mentions et politique de confidentialité complètes | Décision nécessaire (M6, M7) | RGPD-02, 188 |
| Messages d'erreur | Lisibles en production, sans détail technique | À vérifier (en production) | SEC-04, 190 |
| Traduction | Version anglaise | Dans la V1 (rectifié le 12/12, décision 78) : textes fixes et contenus éditoriaux en anglais, recette FR / EN avant le GO | A11, 135 |
| Sauvegardes | Base + fichiers, automatiques, chiffrées, externes, rotation, alerte | À corriger + Décision nécessaire (M1 à M3) | BAK-01, 210 |
| Restauration | Restauration complète testée, réalisable sans Gwen | À vérifier | BAK-01, 210 |
| Supervision | Disponibilité, API, base, disque, certificat, sauvegardes ; destinataires | À corriger + Décision nécessaire (M9) | OPS-01, 142, 216 |
| Documentation | Documentation de transmission ; guide utilisateur du dashboard | À corriger | A4, 219, 144 |
| Transmission | Accès remis de façon sécurisée ; association propriétaire | À vérifier | A4, 145 |
| Données | Transfert des données et fichiers répété en environnement isolé | À corriger | A13, 141 |
| Recette | Recette technique, fonctionnelle et de sécurité ; recette avec Delphine | À vérifier | 192, 220 |
| Décision | GO / NO GO prononcé par Gwen | À vérifier | 221 |
| Après déploiement | Vérifications du § 9 | À vérifier | 143 |
| Hors audit | Pages `/france` et `/suisse` | Décision nécessaire (prévue avant la livraison, contenus attendus) | 172E |

---

## 11. Historique de ce document

| Date | Modification |
|---|---|
| 8 décembre 2026 | Création : audit confronté aux journaux de bord, au planning et à la veille ; tâches 202 à 216 ajoutées au planning |
| 9 décembre 2026 | Intégration des 14 arbitrages : SEC-01 clôturé, priorités révisées (SEC-08, DB-02, DB-03, RGPD-03, OPS-01, TEST-01), compte Service civique et sessions multiples, ordre des travaux en 20 étapes, tâches 217 à 222, origine de DB-01, checklist étendue |
| 9 décembre 2026 | Décisions de Gwen : G1 validée (211 à l'étape 3), G2 (191 suspendue jusqu'à la validation de 214), G3 à G6 à arbitrer pendant leurs chantiers ; tâche 222 terminée |
| 9 décembre 2026 | TEST-01 : isolation des tests réalisée (tâche 214), en attente de validation de Gwen et de la CI distante |
| 10 décembre 2026 | Arbitrage A15 (isolation stricte des connexions) intégré et appliqué ; finalisation de 214 après contre-expertise ; décision G7 (verrou) ajoutée |
| 10 décembre 2026 | G7 validée : verrou de l'environnement de test réalisé (arbitrage A16), règles de travail à deux sessions ajoutées à CLAUDE.md |
| 11 décembre 2026 | Tâche 214 terminée et TEST-01 clôturé : A15 et A16 réalisés et validés, G7 clôturée, CI distante verte, contre-expertise de ChatGPT : GO ; suspension de la revue de code 191 levée (G2), sans reprise automatique |
| 12 décembre 2026 | Référencement réalisé (page introuvable, adresse des articles, `sitemap.xml`) ; limite connue des adresses de mission inexistantes (statut 200 + `noindex`) consignée au § 7 ; tâche 135 remise avant la mise en ligne (décision 78) |
