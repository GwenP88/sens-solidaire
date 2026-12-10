// tests/setup/testLock.js
// Verrou commun de l'environnement de test (arbitrage A16) : une seule opération à la fois sur la base de test et ses fichiers.
//
// Opérations protégées : lancement des tests d'intégration (globalSetup → globalTeardown), préparation de la base
// (scripts/prepare-test-db.js), réinitialisation (prisma/test-database.sql). Les tests unitaires et frontend n'y touchent pas.
// Mécanisme : verrou consultatif PostgreSQL de session (pg_try_advisory_lock), pris dans la base d'administration
// "postgres" (un verrou consultatif ne vaut que dans sa base : tout le monde doit le prendre au même endroit).
// PostgreSQL le libère seul quand la connexion se ferme : fin normale, erreur, interruption, processus tué.
// Aucune variable d'environnement ne permet de s'en passer.

import fs from "fs"
import path from "path"
import pg from "pg"
import { TEST_DB_NAME, TEST_DB_APP_USER, TEST_DB_OWNER_USER, TestEnvError } from "./testEnv.js"

// ── VALEURS FIXES ────────────────────────────────────────────────────────────
// Même clé et même message dans prisma/test-database.sql (vérifié par tests/unit/testLock.test.js)
export const TEST_LOCK_KEY = 2140016
export const TEST_LOCK_BUSY_MESSAGE = "Environnement de test occupé par une autre session."
export const TEST_LOCK_DATABASE = "postgres"
// Nom visible dans pg_stat_activity : repère la connexion qui détient le verrou
export const TEST_LOCK_APPLICATION_NAME = "sensolidaire-verrou-tests"
// Vérification régulière que le verrou est toujours détenu (connexion vivante)
const HEARTBEAT_MS = 2000

export class TestLockBusyError extends Error {
  constructor() {
    super(TEST_LOCK_BUSY_MESSAGE)
    this.name = "TestLockBusyError"
    // Message seul, sans pile d'appels : c'est une situation normale, pas un bogue
    this.stack = TEST_LOCK_BUSY_MESSAGE
  }
}

// Même serveur, même compte, mais base d'administration "postgres"
export const lockConnectionString = (connectionString) => {
  const url = new URL(connectionString)
  url.pathname = `/${TEST_LOCK_DATABASE}`
  return url.toString()
}

// ── RESTES D'UNE OPÉRATION PRÉCÉDENTE ────────────────────────────────────────
// PostgreSQL libère le verrou dès que la connexion du détenteur se ferme, mais n'arrête pas les processus
// que ce détenteur avait lancés (ex. migrations d'une préparation tuée avec kill -9). Après avoir obtenu
// le verrou, on refuse donc de continuer si une trace d'opération précédente est encore active.

// Processus encore porteurs de l'environnement de test (variable SENSOLIDAIRE_TEST_ENV transmise aux
// processus enfants), hors processus courant et ses parents. Linux uniquement (/proc) ; ailleurs : liste vide.
export const findResidualProcesses = (procDir = "/proc", ownPid = process.pid) => {
  if (!fs.existsSync(procDir)) return []

  const parentOf = (pid) => {
    try {
      // Format : pid (nom) état ppid ... — le nom peut contenir espaces et parenthèses
      const stat = fs.readFileSync(path.join(procDir, String(pid), "stat"), "utf8")
      return Number(stat.slice(stat.lastIndexOf(")") + 2).split(" ")[1])
    } catch {
      return 0
    }
  }
  const ownLine = new Set()
  for (let pid = ownPid; pid > 0 && !ownLine.has(pid); pid = parentOf(pid)) ownLine.add(pid)

  const residual = []
  for (const entry of fs.readdirSync(procDir)) {
    if (!/^\d+$/.test(entry) || ownLine.has(Number(entry))) continue
    try {
      const environ = fs.readFileSync(path.join(procDir, entry, "environ"), "utf8").split("\0")
      if (environ.includes("SENSOLIDAIRE_TEST_ENV=actif")) residual.push(Number(entry))
    } catch {
      // Processus terminé entre-temps, ou illisible : ignoré
    }
  }
  return residual
}

// Connexions des comptes de test encore ouvertes sur la base de test (visible sans droit particulier)
const countResidualConnections = async (client) => {
  const { rows } = await client.query(
    "SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname = $1 AND usename = ANY($2) AND pid <> pg_backend_pid()",
    [TEST_DB_NAME, [TEST_DB_APP_USER, TEST_DB_OWNER_USER]],
  )
  return rows[0].n
}

// ── ACQUISITION ──────────────────────────────────────────────────────────────
// connectionString : adresse d'un compte de test (jamais affichée), la base est remplacée par "postgres"
// onLost           : appelé une seule fois si le verrou est perdu (connexion coupée) : l'appelant doit tout arrêter
// Renvoie { release, keepUntilExit } ; lève TestLockBusyError si le verrou est déjà pris, TestEnvError si un reste est actif.
export const acquireTestLock = async ({ connectionString, onLost }) => {
  const client = new pg.Client({
    connectionString: lockConnectionString(connectionString),
    application_name: TEST_LOCK_APPLICATION_NAME,
    keepAlive: true,
  })
  // Erreur de connexion après coup : gérée par le suivi ci-dessous, jamais d'exception non rattrapée
  client.on("error", () => {})

  try {
    await client.connect()
  } catch (error) {
    throw new TestEnvError(`connexion impossible au serveur PostgreSQL pour le verrou des tests (${error.code || error.message}).`)
  }

  const { rows } = await client.query("SELECT pg_try_advisory_lock($1) AS acquired", [TEST_LOCK_KEY])
  if (!rows[0].acquired) {
    await client.end().catch(() => {})
    throw new TestLockBusyError()
  }

  let released = false
  let timer = null
  let afterLoss = onLost

  const release = async () => {
    if (released) return
    released = true
    clearInterval(timer)
    // Libération explicite, puis fermeture (qui libérerait de toute façon le verrou)
    await client.query("SELECT pg_advisory_unlock($1)", [TEST_LOCK_KEY]).catch(() => {})
    await client.end().catch(() => {})
  }

  const lost = (reason) => {
    if (released) return
    released = true
    clearInterval(timer)
    client.end().catch(() => {})
    afterLoss(`Verrou de l'environnement de test perdu (${reason}) : opération arrêtée.`)
  }

  // Garde le verrou jusqu'à la fin du processus, sans l'empêcher de se terminer : utilisé par Jest, dont le processus
  // vit encore quelques secondes après les tests (connexions de l'application en cours de fermeture). Une libération
  // explicite laisserait ces connexions ouvertes sans verrou ; ici, PostgreSQL le libère quand le processus disparaît.
  const keepUntilExit = () => {
    clearInterval(timer)
    client.connection?.stream?.unref?.()
    // Verrou perdu pendant cette fin : arrêt immédiat, ce qui ferme aussi les connexions restantes
    // (le code de sortie reste celui que Jest a fixé)
    afterLoss = () => process.exit()
  }

  // Connexion coupée (serveur arrêté, session terminée, réseau) : arrêt immédiat de l'opération
  client.on("error", (error) => lost(error.code || error.message))
  client.on("end", () => lost("connexion fermée"))
  // Coupure silencieuse : la vérification régulière échoue ou ne trouve plus le verrou
  timer = setInterval(async () => {
    try {
      const check = await client.query(
        `SELECT count(*)::int AS n FROM pg_locks
          WHERE locktype = 'advisory' AND classid = 0 AND objid = $1 AND objsubid = 1
            AND pid = pg_backend_pid() AND granted`,
        [TEST_LOCK_KEY],
      )
      if (check.rows[0].n !== 1) lost("verrou absent")
    } catch (error) {
      lost(error.code || error.message)
    }
  }, HEARTBEAT_MS)
  timer.unref()

  // Restes d'une opération précédente : refus, rien n'a encore été modifié
  try {
    const connections = await countResidualConnections(client)
    const processes = findResidualProcesses()
    if (connections > 0 || processes.length > 0) {
      const details = [
        connections > 0 ? `${connections} connexion(s) à la base de test` : null,
        processes.length > 0 ? `processus ${processes.join(", ")}` : null,
      ].filter(Boolean).join(", ")
      throw new TestEnvError(`une opération de test précédente est encore active (${details}). Attendez sa fin ou arrêtez-la (voir backend/README.md, section Tests).`)
    }
  } catch (error) {
    await release()
    throw error
  }

  return { release, keepUntilExit }
}
