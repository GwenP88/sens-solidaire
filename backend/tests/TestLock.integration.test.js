// tests/TestLock.integration.test.js
// Verrou de l'environnement de test (arbitrage A16) : détenu pendant le lancement, seconde opération refusée immédiatement sans rien modifier.

import "./setup/integrationGuard.js"
import { describe, it, expect, beforeAll, afterAll } from "@jest/globals"
import { spawn } from "child_process"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import pg from "pg"
import {
  acquireTestLock, lockConnectionString, TestLockBusyError, TEST_LOCK_KEY, TEST_LOCK_BUSY_MESSAGE, TEST_LOCK_APPLICATION_NAME,
} from "./setup/testLock.js"
import { TEST_UPLOADS_DIR, TEST_DB_MARKER } from "./setup/testEnv.js"

const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const SENTINEL = path.join(TEST_UPLOADS_DIR, "temoin-verrou.txt")
// Lancer un processus Node (Jest, Prisma) prend quelques secondes
const CHILD_TIMEOUT = 60000

// ── OUTILS ───────────────────────────────────────────────────────────────────
// Une requête sur une connexion dédiée, refermée aussitôt
const queryOnce = async (connectionString, sql, params = []) => {
  const client = new pg.Client({ connectionString })
  await client.connect()
  try {
    return (await client.query(sql, params)).rows
  } finally {
    await client.end()
  }
}

// Lance une opération concurrente comme le ferait une autre session ; sortie capturée
const runConcurrent = (args) => new Promise((resolve) => {
  const child = spawn(process.execPath, args, { cwd: BACKEND_ROOT, env: { ...process.env }, stdio: ["ignore", "pipe", "pipe"] })
  let output = ""
  child.stdout.on("data", (chunk) => { output += chunk })
  child.stderr.on("data", (chunk) => { output += chunk })
  child.on("close", (code) => resolve({ code, output }))
})

// Empreinte de l'environnement de test : un schéma recréé change d'identifiant (oid), même s'il est identique
const fingerprint = async () => {
  const [db] = await queryOnce(process.env.DATABASE_URL, `
    SELECT (SELECT oid::text FROM pg_namespace WHERE nspname = 'public') AS schema_oid,
           shobj_description(d.oid, 'pg_database') AS marker,
           (SELECT count(*)::int FROM "_prisma_migrations") AS migrations,
           (SELECT count(*)::int FROM "Admin") AS admins
      FROM pg_database d WHERE d.datname = current_database()`)
  return { ...db, files: fs.readdirSync(TEST_UPLOADS_DIR).sort(), sentinel: fs.readFileSync(SENTINEL, "utf8") }
}

// ── TESTS ────────────────────────────────────────────────────────────────────
describe("Verrou de l'environnement de test (A16)", () => {
  beforeAll(() => fs.writeFileSync(SENTINEL, "témoin du lancement en cours"))
  afterAll(() => fs.rmSync(SENTINEL, { force: true }))

  it("est détenu par ce lancement, dans la base d'administration", async () => {
    const rows = await queryOnce(lockConnectionString(process.env.DATABASE_URL), `
      SELECT a.application_name, a.datname
        FROM pg_locks l JOIN pg_stat_activity a ON a.pid = l.pid
       WHERE l.locktype = 'advisory' AND l.classid = 0 AND l.objid = $1 AND l.objsubid = 1 AND l.granted`,
    [TEST_LOCK_KEY])
    expect(rows).toEqual([{ application_name: TEST_LOCK_APPLICATION_NAME, datname: "postgres" }])
  })

  it("refuse immédiatement une seconde acquisition, avec le message exact", async () => {
    const start = Date.now()
    const attempt = acquireTestLock({ connectionString: process.env.DATABASE_URL, onLost: () => {} })
    await expect(attempt).rejects.toThrow(TestLockBusyError)
    await expect(attempt).rejects.toThrow(TEST_LOCK_BUSY_MESSAGE)
    // Pas d'attente du verrou : refus en moins de 2 secondes
    expect(Date.now() - start).toBeLessThan(2000)
  })

  it("refuse une préparation de la base demandée pendant les tests, sans rien modifier", async () => {
    const before = await fingerprint()
    const { code, output } = await runConcurrent(["scripts/prepare-test-db.js"])
    expect(code).not.toBe(0)
    expect(output).toContain(TEST_LOCK_BUSY_MESSAGE)
    expect(output).not.toContain("Base de test prête")
    const after = await fingerprint()
    expect(after).toEqual(before)
    expect(after.marker).toBe(TEST_DB_MARKER)
  }, CHILD_TIMEOUT)

  it("refuse un second lancement des tests d'intégration, sans rien modifier", async () => {
    const before = await fingerprint()
    const { code, output } = await runConcurrent([
      "--experimental-vm-modules", "node_modules/jest/bin/jest.js",
      "--config", "jest.integration.config.js", "--runInBand", "tests/TestEnvironment.integration.test.js",
    ])
    expect(code).not.toBe(0)
    expect(output).toContain(TEST_LOCK_BUSY_MESSAGE)
    // Aucun test exécuté, dossier des fichiers de test ni vidé ni supprimé
    expect(output).not.toMatch(/Tests:\s+\d+ passed/)
    expect(await fingerprint()).toEqual(before)
  }, CHILD_TIMEOUT)
})
