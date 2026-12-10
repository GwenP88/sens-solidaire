// tests/setup/testDatabase.js
// Vérifie, par une connexion réelle et en lecture seule, que la base visée est bien la base de test autorisée (tâche 214).

import pg from "pg"
import { TEST_DB_NAME, TEST_DB_MARKER, TEST_DB_PREPARING_MARKER, refuse } from "./testEnv.js"

// connectionString : adresse de connexion (jamais affichée)
// expectedUser     : compte attendu (sensolidaire_test_app ou sensolidaire_test_owner)
// label            : description sans mot de passe, pour les messages
// allowPreparing   : accepte aussi une base « en préparation » (seulement pour scripts/prepare-test-db.js)
export const assertTestDatabase = async (connectionString, expectedUser, label, { allowPreparing = false } = {}) => {
  const client = new pg.Client({ connectionString })

  try {
    await client.connect()
  } catch (error) {
    refuse(`connexion impossible à ${label} (${error.code || error.message}). La base de test existe-t-elle ? Voir backend/README.md, section Tests.`)
  }

  try {
    // Une seule requête de lecture : base, compte, marqueur de la base, privilèges du compte
    const { rows } = await client.query(`
      SELECT current_database() AS database,
             current_user AS account,
             shobj_description(d.oid, 'pg_database') AS marker,
             r.rolsuper, r.rolcreatedb, r.rolcreaterole, r.rolbypassrls
        FROM pg_database d, pg_roles r
       WHERE d.datname = current_database() AND r.rolname = current_user`)
    const info = rows[0]

    if (info.database !== TEST_DB_NAME) refuse(`la connexion vise la base "${info.database}" au lieu de "${TEST_DB_NAME}".`)
    if (info.account !== expectedUser) refuse(`la connexion utilise le compte "${info.account}" au lieu de "${expectedUser}".`)
    if (info.marker === TEST_DB_PREPARING_MARKER && !allowPreparing) {
      refuse("la base de test est inachevée (préparation en cours ou interrompue). Relancez bash backend/scripts/reset-test-db.sh (voir backend/README.md, section Tests).")
    }
    const accepted = allowPreparing ? [TEST_DB_MARKER, TEST_DB_PREPARING_MARKER] : [TEST_DB_MARKER]
    if (!accepted.includes(info.marker)) refuse(`la base "${info.database}" ne porte pas le marqueur des tests (créez-la avec prisma/test-database.sql).`)
    if (info.rolsuper || info.rolcreatedb || info.rolcreaterole || info.rolbypassrls) {
      refuse(`le compte "${info.account}" a des droits d'administration : un compte de test ne doit en avoir aucun.`)
    }
  } finally {
    await client.end()
  }
}
