// tests/setup/integrationGuard.js
// Premier import de chaque test d'intégration : refuse de continuer si la configuration de test n'a pas été chargée (tâche 214).
//
// Protège contre un lancement de Jest sans jest.integration.config.js (ex. `npx jest --testMatch ...`) :
// sans cette vérification, le test importerait l'application avec la base de développement du conteneur.

if (process.env.SENSOLIDAIRE_TEST_ENV !== "actif") {
  throw new Error("Tests d'intégration refusés : configuration de test absente. Lancez-les avec `npm run test:integration` (voir backend/README.md, section Tests).")
}
