// tests/setup/globalTeardown.js
// Exécuté une fois après tous les tests d'intégration (réussis ou non) : supprime le dossier de fichiers temporaire ; le verrou reste détenu jusqu'à la fin du processus (tâches 214, A16).

import { removeTestUploadsDir } from "./testEnv.js"

export default async () => {
  try {
    removeTestUploadsDir()
  } finally {
    // Pas de libération ici : le processus Jest ferme encore les connexions de l'application.
    // Le verrou est libéré par PostgreSQL à la fin du processus, quand plus rien ne touche à l'environnement.
    globalThis.__sensolidaireTestLock?.keepUntilExit()
  }
}
