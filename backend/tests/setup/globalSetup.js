// tests/setup/globalSetup.js
// Exécuté une fois avant tous les tests d'intégration : prend le verrou de l'environnement de test, vérifie la base, prépare le dossier de fichiers temporaire (tâches 214, A16).

import { applyTestEnv, resetTestUploadsDir, TEST_DB_APP_USER, TEST_UPLOADS_DIR } from "./testEnv.js"
import { assertTestDatabase } from "./testDatabase.js"
import { acquireTestLock } from "./testLock.js"

export default async () => {
  const config = applyTestEnv()

  // 1. Verrou AVANT toute vérification ou écriture : si une autre session utilise l'environnement,
  //    refus immédiat (« Environnement de test occupé par une autre session. »), rien n'est modifié.
  //    Connexion perdue pendant les tests : arrêt du processus (les tests tournent dans ce processus, --runInBand).
  const lock = await acquireTestLock({
    connectionString: config.databaseUrl,
    onLost: (message) => {
      console.error(`\n${message}`)
      process.exit(1)
    },
  })

  try {
    // 2. Si la base n'est pas la base de test autorisée (ou est inachevée), Jest s'arrête ici : aucun test, aucune écriture
    await assertTestDatabase(config.databaseUrl, TEST_DB_APP_USER, config.describe(TEST_DB_APP_USER))
    // 3. Dossier des fichiers de test, recréé vide
    resetTestUploadsDir()
  } catch (error) {
    await lock.release()
    throw error
  }

  // Lu par globalTeardown (même processus) : verrou gardé jusqu'à la fin du processus Jest
  globalThis.__sensolidaireTestLock = lock
  // Lu par perFile.js : chaque fichier de test doit tourner dans ce processus, celui qui détient le verrou
  process.env.SENSOLIDAIRE_TEST_LOCK_PID = String(process.pid)

  console.log(`\nVerrou de l'environnement de test obtenu.\nBase de test vérifiée : ${config.describe(TEST_DB_APP_USER)}\nFichiers envoyés pendant les tests : ${TEST_UPLOADS_DIR}\n`)
}
