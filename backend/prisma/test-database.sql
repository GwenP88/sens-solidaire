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
-- Ensuite : structure par les migrations versionnées + compte admin de test
-- (npm run test:db:prepare), jamais par une copie des données réelles.

\set ON_ERROR_STOP on

-- ── Garde-fou : connecté à la base d'administration ─────────────────────────
-- DROP DATABASE est impossible depuis la base visée ; on exige "postgres" pour être explicite.
SELECT current_database() = 'postgres' AS sur_base_admin \gset
\if :sur_base_admin
\else
  -- Exception + ON_ERROR_STOP : arrêt immédiat avec un code d'erreur (le script appelant s'arrête aussi)
  DO $$ BEGIN RAISE EXCEPTION 'Refus : ce script doit être lancé connecté à la base "postgres".'; END $$;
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
-- WITH (FORCE) ferme les connexions restées ouvertes (un test interrompu, par exemple).
DROP DATABASE IF EXISTS sensolidaire_test WITH (FORCE);
CREATE DATABASE sensolidaire_test OWNER sensolidaire_test_owner;

-- Marqueur vérifié par les garde-fous des tests (tests/setup/testDatabase.js) :
-- les tests refusent toute base qui ne le porte pas.
COMMENT ON DATABASE sensolidaire_test IS 'sensolidaire-tests-automatises';

-- Personne d'autre que les 2 comptes de test (et le super-utilisateur) ne s'y connecte :
-- les comptes de développement sensolidaire_owner / sensolidaire_app n'y ont pas accès.
REVOKE ALL ON DATABASE sensolidaire_test FROM PUBLIC;
GRANT CONNECT ON DATABASE sensolidaire_test TO sensolidaire_test_app;

-- ── Droits à l'intérieur de la base de test ─────────────────────────────────
\connect sensolidaire_test

-- Le schéma public appartient au propriétaire de la base de test : lui seul crée des tables.
ALTER SCHEMA public OWNER TO sensolidaire_test_owner;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO sensolidaire_test_app;

-- Tables créées ensuite par les migrations : lignes seulement pour le compte applicatif,
-- comme sensolidaire_app en développement (roles.sql).
ALTER DEFAULT PRIVILEGES FOR ROLE sensolidaire_test_owner IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO sensolidaire_test_app;
ALTER DEFAULT PRIVILEGES FOR ROLE sensolidaire_test_owner IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO sensolidaire_test_app;

\echo 'Base sensolidaire_test prête (vide). Étape suivante : npm run test:db:prepare'
