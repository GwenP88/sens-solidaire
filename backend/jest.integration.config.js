// jest.integration.config.js
// Configuration Jest des tests d'INTÉGRATION : base sensolidaire_test vérifiée avant tout test, fichiers et services externes isolés (tâche 214).
export default {
  testEnvironment: "node",
  transform: {},
  // Les tests d'intégration sont à la racine de tests/ (tests/unit a sa propre configuration)
  testMatch: ["<rootDir>/tests/*.test.js"],
  // Une fois avant tout : connexion réelle vérifiée (base, compte, marqueur), dossier de fichiers temporaire recréé
  globalSetup: "<rootDir>/tests/setup/globalSetup.js",
  // Une fois après tout : dossier de fichiers temporaire supprimé (après garde-fou)
  globalTeardown: "<rootDir>/tests/setup/globalTeardown.js",
  // Avant chaque fichier : variables de test appliquées, appels réseau sortants bloqués
  setupFiles: ["<rootDir>/tests/setup/perFile.js"],
}
