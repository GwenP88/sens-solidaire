// tests/setup/globalTeardown.js
// Exécuté une fois après tous les tests d'intégration : supprime le dossier de fichiers temporaire, après garde-fou (tâche 214).

import { removeTestUploadsDir } from "./testEnv.js"

export default async () => {
  removeTestUploadsDir()
}
