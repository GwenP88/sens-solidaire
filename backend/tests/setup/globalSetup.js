// tests/setup/globalSetup.js
// Exécuté une fois avant tous les tests d'intégration : vérifie la base de test, prépare le dossier de fichiers temporaire (tâche 214).

import { applyTestEnv, resetTestUploadsDir, TEST_DB_APP_USER, TEST_UPLOADS_DIR } from "./testEnv.js"
import { assertTestDatabase } from "./testDatabase.js"

export default async () => {
  const config = applyTestEnv()

  // Si la base n'est pas la base de test autorisée, Jest s'arrête ici : aucun test, aucune écriture
  await assertTestDatabase(config.databaseUrl, TEST_DB_APP_USER, config.describe(TEST_DB_APP_USER))

  resetTestUploadsDir()
  console.log(`\nBase de test vérifiée : ${config.describe(TEST_DB_APP_USER)}\nFichiers envoyés pendant les tests : ${TEST_UPLOADS_DIR}\n`)
}
