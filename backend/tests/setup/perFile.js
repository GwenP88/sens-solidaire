// tests/setup/perFile.js
// Chargé avant chaque fichier de test d'intégration : variables de test appliquées, appels réseau sortants bloqués (tâche 214).

import { applyTestEnv } from "./testEnv.js"

// ── VERROU DE L'ENVIRONNEMENT DE TEST (A16) ──────────────────────────────────
// Le verrou est détenu par le processus Jest principal (globalSetup). Un fichier exécuté ailleurs
// (processus « worker », ou Jest lancé sans globalSetup) ne serait pas arrêté si le verrou était perdu : refus.
if (process.env.SENSOLIDAIRE_TEST_LOCK_PID !== String(process.pid)) {
  throw new Error("Tests d'intégration refusés : ce fichier ne tourne pas dans le processus qui détient le verrou de l'environnement de test. Lancez `npm run test:integration` (voir backend/README.md, section Tests).")
}

// Avant tout import de src/ : le code de l'application ne voit que la configuration de test
applyTestEnv()

// ── SERVICES EXTERNES ────────────────────────────────────────────────────────
// Resend (et tout autre service appelé par fetch) ne peut rien recevoir pendant les tests.
// Limite assumée : seules les requêtes passant par fetch sont bloquées (c'est le cas du SDK Resend actuel).
// Ce n'est pas un pare-feu : http/https, net ou dns de Node restent possibles. Un nouveau service externe
// doit donc être neutralisé à son tour (pas de clé pendant les tests), et vérifié par un test.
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
