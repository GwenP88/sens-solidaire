// tests/setup/perFile.js
// Chargé avant chaque fichier de test d'intégration : variables de test appliquées, appels réseau sortants bloqués (tâche 214).

import { applyTestEnv } from "./testEnv.js"

// Avant tout import de src/ : le code de l'application ne voit que la configuration de test
applyTestEnv()

// ── SERVICES EXTERNES ────────────────────────────────────────────────────────
// Resend (et tout autre service appelé par fetch) ne peut rien recevoir pendant les tests.
// Supertest et PostgreSQL n'utilisent pas fetch : ils ne sont pas concernés.
// Les adresses bloquées sont gardées pour que les tests puissent le vérifier.
globalThis.__blockedNetworkCalls = []

globalThis.fetch = async (input) => {
  const url = typeof input === "string" ? input : input?.url ?? String(input)
  globalThis.__blockedNetworkCalls.push(url)
  let host = "adresse inconnue"
  try { host = new URL(url).host } catch { /* adresse illisible : on garde le libellé générique */ }
  throw new Error(`Appel réseau externe bloqué pendant les tests (${host})`)
}
