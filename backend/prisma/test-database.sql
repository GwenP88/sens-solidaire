-- backend/prisma/test-database.sql
-- Crée ou recrée la base des tests d'intégration (sensolidaire_test) et ses 2 comptes (tâche 214).
--
-- Ne vise QUE la base sensolidaire_test : son nom est écrit en dur, jamais lu d'une variable,
-- pour qu'aucune erreur de configuration ne puisse faire supprimer une autre base.
-- La base de développement (sensolidaire) et ses comptes ne sont jamais modifiés.
--
-- À lancer avec le super-utilisateur, connecté à la base d'administration "postgres" :
--   en local : backend/scripts/reset-test-db.sh (lit les mots de passe dans backend/.env.test)
--   en CI    : .github/workflows/ci.yml
-- Mots de passe injectés par -v test_owner_password=... -v test_app_password=..., jamais écrits ici.
--
-- Ensuite : schéma, structure par les migrations versionnées + compte admin de test
-- (npm run test:db:prepare), jamais par une copie des données réelles.
--
-- Verrou de l'environnement de test (arbitrage A16) : pris au début, gardé jusqu'à la fin de cette session psql.
-- La base est créée avec le marqueur « en préparation » : entre la fin de ce script et la fin de
-- npm run test:db:prepare, les tests la refusent. Seule la préparation peut la rendre utilisable.

\set ON_ERROR_STOP on
-- Messages d'erreur sur une ligne (sans contexte PL/pgSQL)
\set VERBOSITY terse

-- ── Garde-fou : connecté à la base d'administration ─────────────────────────
-- DROP DATABASE est impossible depuis la base visée ; on exige "postgres" pour être explicite.
SELECT current_database() = 'postgres' AS sur_base_admin \gset
\if :sur_base_admin
\else
  -- Exception + ON_ERROR_STOP : arrêt immédiat avec un code d'erreur (le script appelant s'arrête aussi)
  DO $$ BEGIN RAISE EXCEPTION 'Refus : ce script doit être lancé connecté à la base "postgres".'; END $$;
\endif

-- ── Verrou de l'environnement de test (A16) ─────────────────────────────────
-- Même clé que tests/setup/testLock.js (TEST_LOCK_KEY), dans la même base "postgres" (vérifié par
-- tests/unit/testLock.test.js). Pris AVANT toute modification ; libéré à la fin de la session psql,
-- y compris en cas d'erreur ou d'interruption.
SELECT pg_try_advisory_lock(2140016) AS verrou_obtenu \gset
\if :verrou_obtenu
\else
  DO $$ BEGIN RAISE EXCEPTION 'Environnement de test occupé par une autre session.'; END $$;
\endif

-- Une opération précédente encore connectée à la base de test (processus resté actif après
-- l'arrêt de son lanceur) : refus plutôt que couper ses connexions, car il continuerait de tourner.
SELECT count(*) = 0 AS aucun_reste
  FROM pg_stat_activity
 WHERE datname = 'sensolidaire_test' AND usename IN ('sensolidaire_test_app', 'sensolidaire_test_owner') \gset
\if :aucun_reste
\else
  DO $$ BEGIN RAISE EXCEPTION 'Une opération de test précédente est encore connectée à la base de test : attendez sa fin ou arrêtez-la (voir backend/README.md, section Tests).'; END $$;
\endif

-- ── Comptes de test ─────────────────────────────────────────────────────────
-- Mêmes rôles que la séparation de roles.sql (propriétaire / application), mais distincts :
--   sensolidaire_test_owner : propriétaire de la base de test, applique les migrations
--   sensolidaire_test_app   : utilisé par l'API pendant les tests (droits sur les lignes uniquement)
-- Aucun des deux n'est super-utilisateur ni ne peut créer de base ou de rôle.
SELECT 'CREATE ROLE sensolidaire_test_owner LOGIN'
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sensolidaire_test_owner') \gexec
SELECT 'CREATE ROLE sensolidaire_test_app LOGIN'
 WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sensolidaire_test_app') \gexec

ALTER ROLE sensolidaire_test_owner WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD :'test_owner_password';
ALTER ROLE sensolidaire_test_app   WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD :'test_app_password';

-- ── Base de test, recréée vide ──────────────────────────────────────────────
-- WITH (FORCE) ferme les connexions restantes d'autres comptes (ex. une console psql ouverte) ;
-- celles des comptes de test ont été refusées ci-dessus.
DROP DATABASE IF EXISTS sensolidaire_test WITH (FORCE);
CREATE DATABASE sensolidaire_test OWNER sensolidaire_test_owner;

-- Marqueur vérifié par les garde-fous des tests (tests/setup/testDatabase.js) : « en préparation » ici,
-- remplacé par 'sensolidaire-tests-automatises' à la fin de npm run test:db:prepare.
-- Les tests refusent toute base qui ne porte pas ce dernier.
COMMENT ON DATABASE sensolidaire_test IS 'sensolidaire-tests-en-preparation';

-- Personne d'autre que les 2 comptes de test (et le super-utilisateur) ne s'y connecte :
-- les comptes de développement sensolidaire_owner / sensolidaire_app n'y ont pas accès.
REVOKE ALL ON DATABASE sensolidaire_test FROM PUBLIC;
GRANT CONNECT ON DATABASE sensolidaire_test TO sensolidaire_test_app;

-- Droits à l'intérieur de la base (schéma public, droits par défaut des tables) : posés par
-- npm run test:db:prepare avec le compte propriétaire, qui recrée le schéma à chaque préparation.

\echo 'Base sensolidaire_test créée (inachevée). Étape suivante : npm run test:db:prepare'
