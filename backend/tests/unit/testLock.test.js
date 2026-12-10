// tests/unit/testLock.test.js
// Verrou de l'environnement de test (arbitrage A16), sans base : même clé et même message côté JavaScript et SQL, adresse du verrou, détection des processus restants.

import { describe, it, expect, afterEach } from "@jest/globals"
import fs from "fs"
import os from "os"
import path from "path"
import { fileURLToPath } from "url"
import {
  TEST_LOCK_KEY, TEST_LOCK_BUSY_MESSAGE, TEST_LOCK_DATABASE, TestLockBusyError, lockConnectionString, findResidualProcesses,
} from "../setup/testLock.js"
import { TEST_DB_MARKER, TEST_DB_PREPARING_MARKER } from "../setup/testEnv.js"

const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const SQL = fs.readFileSync(path.join(BACKEND_ROOT, "prisma", "test-database.sql"), "utf8")

describe("verrou — mêmes valeurs dans testLock.js et test-database.sql", () => {
  it("la réinitialisation prend le verrou avec la même clé que les tests et la préparation", () => {
    const keys = [...SQL.matchAll(/pg_try_advisory_lock\((\d+)\)/g)].map((match) => Number(match[1]))
    expect(keys).toEqual([TEST_LOCK_KEY])
  })

  it("le message de refus est exactement le même", () => {
    expect(TEST_LOCK_BUSY_MESSAGE).toBe("Environnement de test occupé par une autre session.")
    expect(SQL).toContain(`RAISE EXCEPTION '${TEST_LOCK_BUSY_MESSAGE}'`)
    expect(new TestLockBusyError().message).toBe(TEST_LOCK_BUSY_MESSAGE)
  })

  it("la réinitialisation crée la base « en préparation », jamais directement prête", () => {
    expect(SQL).toContain(`IS '${TEST_DB_PREPARING_MARKER}'`)
    expect(SQL).not.toContain(`IS '${TEST_DB_MARKER}'`)
  })
})

describe("lockConnectionString", () => {
  it("garde le serveur et le compte, vise la base d'administration", () => {
    const url = new URL(lockConnectionString("postgresql://sensolidaire_test_app:mdp-factice@postgres:5432/sensolidaire_test"))
    expect(url.pathname).toBe(`/${TEST_LOCK_DATABASE}`)
    expect(url.username).toBe("sensolidaire_test_app")
    expect(url.host).toBe("postgres:5432")
  })
})

// ── PROCESSUS RESTANTS (faux /proc) ──────────────────────────────────────────
describe("findResidualProcesses", () => {
  let procDir

  // Crée un faux processus : pid, parent, variables d'environnement
  const fakeProcess = (pid, ppid, env) => {
    const dir = path.join(procDir, String(pid))
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, "stat"), `${pid} (node (worker)) S ${ppid} 1 1 0`)
    fs.writeFileSync(path.join(dir, "environ"), env.join("\0") + "\0")
  }

  afterEach(() => fs.rmSync(procDir, { recursive: true, force: true }))

  it("signale un processus resté porteur de l'environnement de test, hors du processus courant et de ses parents", () => {
    procDir = fs.mkdtempSync(path.join(os.tmpdir(), "faux-proc-"))
    fakeProcess(1, 0, ["PATH=/usr/bin"])
    fakeProcess(10, 1, ["SENSOLIDAIRE_TEST_ENV=actif"])   // parent du processus courant : ignoré
    fakeProcess(20, 10, ["SENSOLIDAIRE_TEST_ENV=actif"])  // processus courant : ignoré
    fakeProcess(30, 1, ["SENSOLIDAIRE_TEST_ENV=actif"])   // orphelin d'une opération précédente
    fakeProcess(40, 1, ["SENSOLIDAIRE_TEST_ENV=inactif"])
    fs.mkdirSync(path.join(procDir, "self"))
    expect(findResidualProcesses(procDir, 20)).toEqual([30])
  })

  it("ne signale rien quand aucun processus ne porte l'environnement de test", () => {
    procDir = fs.mkdtempSync(path.join(os.tmpdir(), "faux-proc-"))
    fakeProcess(1, 0, ["PATH=/usr/bin"])
    fakeProcess(20, 1, [])
    expect(findResidualProcesses(procDir, 20)).toEqual([])
  })

  it("renvoie une liste vide sans /proc (système non Linux)", () => {
    procDir = path.join(os.tmpdir(), "dossier-inexistant-verrou")
    expect(findResidualProcesses(procDir, 20)).toEqual([])
  })
})
