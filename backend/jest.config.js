// jest.config.js
// Configuration Jest des tests UNITAIRES (sans base de données) ; l'intégration a sa propre configuration, jest.integration.config.js.
//
// transform: {} → pas de Babel : ESM natif de Node, activé par --experimental-vm-modules (scripts du package.json).
// testMatch limité à tests/unit : un `npx jest` sans option ne peut pas lancer un test d'intégration.
export default {
  testEnvironment: "node",
  transform: {},
  testMatch: ["<rootDir>/tests/unit/**/*.test.js"],
}
