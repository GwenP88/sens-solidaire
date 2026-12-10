// scripts/prepare-test-db.js
// Construit la base de test sous le verrou de l'environnement de test : schéma recréé, migrations versionnées, compte admin de test (tâches 214, A16).
//
// Lancer : npm run test:db:prepare (dans le conteneur backend, ou en CI), après prisma/test-database.sql.
// Ne s'exécute que si la connexion vise réellement sensolidaire_test (voir tests/setup/testDatabase.js).
// Option --verifier-configuration : contrôle seulement backend/.env.test (format strict, valeurs), sans connexion ;
// utilisée par reset-test-db.sh AVANT de créer les comptes, pour que les deux scripts lisent les mêmes valeurs.
//
// Verrou (A16) : pris avant toute écriture, gardé jusqu'à la fin. Pendant la construction, la base porte le marqueur
// « en préparation » : si la préparation s'arrête avant la fin, les tests refusent la base jusqu'à la prochaine préparation.
// Migrations et seed tournent dans leur propre groupe de processus, arrêté en cas d'interruption ou de verrou perdu.

import { spawn } from "child_process"
import path from "path"
import { fileURLToPath } from "url"
import pg from "pg"
import {
  applyTestEnv, TEST_DB_NAME, TEST_DB_APP_USER, TEST_DB_OWNER_USER, TEST_DB_MARKER, TEST_DB_PREPARING_MARKER,
} from "../tests/setup/testEnv.js"
import { assertTestDatabase } from "../tests/setup/testDatabase.js"
import { acquireTestLock } from "../tests/setup/testLock.js"

const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
// Délai laissé à un processus enfant pour s'arrêter proprement avant d'être tué
const CHILD_GRACE_MS = 5000

let lock = null
let child = null
let childExit = null
let stopping = false

// ── ARRÊT ────────────────────────────────────────────────────────────────────
// Arrête le groupe de processus de l'enfant en cours (npx, prisma, moteur de migration…), puis attend sa fin
const stopChild = async () => {
  if (!child) return
  const group = -child.pid
  try { process.kill(group, "SIGTERM") } catch { /* déjà terminé */ }
  const killer = setTimeout(() => {
    try { process.kill(group, "SIGKILL") } catch { /* déjà terminé */ }
  }, CHILD_GRACE_MS)
  await childExit
  clearTimeout(killer)
}

// Toute sortie anticipée passe ici : enfants arrêtés d'abord, verrou rendu ensuite, puis fin du processus
const abort = async (code, message) => {
  if (stopping) return
  stopping = true
  if (message) console.error(message)
  await stopChild()
  await lock?.release()
  process.exit(code)
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => abort(130, `Préparation interrompue (${signal}) : la base de test reste inachevée, relancez la préparation.`))
}

// ── ÉTAPES ───────────────────────────────────────────────────────────────────
// Lance une commande avec l'environnement de test, dans son propre groupe de processus (detached) :
// le groupe entier peut être arrêté, et un Ctrl+C du terminal n'atteint que ce script, qui décide de l'arrêt.
const run = (command, args) => new Promise((resolve, reject) => {
  child = spawn(command, args, { cwd: BACKEND_ROOT, env: process.env, stdio: "inherit", detached: true })
  childExit = new Promise((done) => child.once("exit", done))
  child.once("error", reject)
  child.once("exit", (status, signal) => {
    child = null
    if (status === 0) resolve()
    else reject(new Error(`Échec : ${command} ${args.join(" ")} (${signal || `code ${status}`})`))
  })
})

// Schéma public recréé vide, en une transaction, par le compte propriétaire de la base de test (aucun droit
// d'administration nécessaire). Même règles de droits qu'en développement (roles.sql) : lignes seulement pour l'API.
const rebuildSchema = async (connectionString) => {
  const client = new pg.Client({ connectionString })
  await client.connect()
  try {
    await client.query("BEGIN")
    await client.query(`COMMENT ON DATABASE ${TEST_DB_NAME} IS '${TEST_DB_PREPARING_MARKER}'`)
    await client.query("DROP SCHEMA IF EXISTS public CASCADE")
    await client.query("CREATE SCHEMA public")
    await client.query("REVOKE ALL ON SCHEMA public FROM PUBLIC")
    await client.query(`GRANT USAGE ON SCHEMA public TO ${TEST_DB_APP_USER}`)
    await client.query(`ALTER DEFAULT PRIVILEGES FOR ROLE ${TEST_DB_OWNER_USER} IN SCHEMA public
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${TEST_DB_APP_USER}`)
    await client.query(`ALTER DEFAULT PRIVILEGES FOR ROLE ${TEST_DB_OWNER_USER} IN SCHEMA public
      GRANT USAGE, SELECT ON SEQUENCES TO ${TEST_DB_APP_USER}`)
    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    throw error
  } finally {
    await client.end()
  }
}

// Marqueur final : la base devient utilisable par les tests
const markReady = async (connectionString) => {
  const client = new pg.Client({ connectionString })
  await client.connect()
  try {
    await client.query(`COMMENT ON DATABASE ${TEST_DB_NAME} IS '${TEST_DB_MARKER}'`)
  } finally {
    await client.end()
  }
}

// ── PROGRAMME ────────────────────────────────────────────────────────────────
try {
  const config = applyTestEnv()

  if (process.argv.includes("--verifier-configuration")) {
    console.log("Configuration de test valide.")
    process.exit(0)
  }

  // 1. Verrou AVANT toute écriture ; perdu en cours de route : enfants arrêtés, sortie en erreur
  lock = await acquireTestLock({
    connectionString: config.migrateDatabaseUrl,
    onLost: (message) => abort(1, message),
  })

  // 2. Garde-fous : les 2 comptes visent la base de test marquée (prête, ou en préparation)
  await assertTestDatabase(config.migrateDatabaseUrl, TEST_DB_OWNER_USER, config.describe(TEST_DB_OWNER_USER), { allowPreparing: true })
  await assertTestDatabase(config.databaseUrl, TEST_DB_APP_USER, config.describe(TEST_DB_APP_USER), { allowPreparing: true })

  // 3. Base marquée « en préparation », schéma recréé vide
  await rebuildSchema(config.migrateDatabaseUrl)
  // 4. Structure : migrations versionnées du dépôt (compte propriétaire, via MIGRATE_DATABASE_URL)
  await run("npx", ["prisma", "migrate", "deploy"])
  // 5. Compte admin de la base de test (compte applicatif, mot de passe factice)
  await run("node", ["prisma/seed.js"])
  // 6. Base prête, puis verrou rendu
  await markReady(config.migrateDatabaseUrl)
  await lock.release()

  console.log("Base de test prête.")
} catch (error) {
  // Environnement occupé (TestLockBusyError) ou garde-fou : message seul ; enfants arrêtés et verrou rendu s'ils existent
  await abort(1, error.message)
}
