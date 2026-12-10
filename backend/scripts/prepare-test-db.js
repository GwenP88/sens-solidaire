// scripts/prepare-test-db.js
// Construit la base de test après prisma/test-database.sql : cible vérifiée, migrations versionnées appliquées, compte admin de test créé (tâche 214).
//
// Lancer : npm run test:db:prepare (dans le conteneur backend, ou en CI).
// Ne s'exécute que si la connexion vise réellement sensolidaire_test (voir tests/setup/testDatabase.js).

import { spawnSync } from "child_process"
import path from "path"
import { fileURLToPath } from "url"
import { applyTestEnv, TEST_DB_APP_USER, TEST_DB_OWNER_USER } from "../tests/setup/testEnv.js"
import { assertTestDatabase } from "../tests/setup/testDatabase.js"

const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

// Lance une commande avec l'environnement de test ; arrête tout au premier échec
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: BACKEND_ROOT, env: process.env, stdio: "inherit" })
  if (result.status !== 0) {
    console.error(`Échec : ${command} ${args.join(" ")}`)
    process.exit(result.status ?? 1)
  }
}

try {
  const config = applyTestEnv()

  // Garde-fous AVANT toute écriture : les 2 comptes doivent viser la base de test marquée
  await assertTestDatabase(config.migrateDatabaseUrl, TEST_DB_OWNER_USER, config.describe(TEST_DB_OWNER_USER))
  await assertTestDatabase(config.databaseUrl, TEST_DB_APP_USER, config.describe(TEST_DB_APP_USER))

  // 1. Structure : migrations versionnées du dépôt (compte propriétaire, via MIGRATE_DATABASE_URL)
  run("npx", ["prisma", "migrate", "deploy"])
  // 2. Compte admin de la base de test (compte applicatif, mot de passe factice)
  run("node", ["prisma/seed.js"])

  console.log("Base de test prête.")
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
