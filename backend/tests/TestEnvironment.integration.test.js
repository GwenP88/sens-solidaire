// tests/TestEnvironment.integration.test.js
// Vérifie l'isolation des tests d'intégration (tâche 214, arbitrage A15) : base visée, connexions refusées dans les deux sens, fichiers, réseau.
//
// Aucune requête n'est exécutée sur la base de développement : les comptes de test y sont refusés dès la connexion.
// Les droits des comptes de développement sont lus dans le catalogue PostgreSQL, sans leurs mots de passe
// (jamais présents dans l'environnement des tests) ; leurs connexions réelles se vérifient à part (backend/README.md).

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { describe, it, expect, afterAll } from "@jest/globals"
import path from "path"
import pg from "pg"
import prisma from "../src/config/db.js"
import { UPLOADS_ROOT } from "../src/services/storageService.js"
import { sendContactEmail } from "../src/services/contactService.js"
import { assertTestDatabase } from "./setup/testDatabase.js"
import {
  TEST_DB_NAME, TEST_DB_APP_USER, TEST_DB_OWNER_USER, TEST_UPLOADS_DIR, REAL_UPLOADS_DIR, TestEnvError,
} from "./setup/testEnv.js"

// Nom de la base de développement (et de production) : celle que les tests ne doivent jamais toucher
const PROTECTED_DB = "sensolidaire"

// Même compte et même mot de passe que la configuration de test, mais vers une autre base
const urlToDatabase = (baseUrl, database) => {
  const url = new URL(baseUrl)
  url.pathname = `/${database}`
  return url.toString()
}

afterAll(async () => {
  await prisma.$disconnect()
})

// ── BASE RÉELLEMENT UTILISÉE ─────────────────────────────────────────────────
describe("Base de données des tests", () => {
  it("l'API des tests est connectée à sensolidaire_test avec le compte de test", async () => {
    const [row] = await prisma.$queryRaw`SELECT current_database() AS database, current_user AS account`
    expect(row.database).toBe(TEST_DB_NAME)
    expect(row.account).toBe(TEST_DB_APP_USER)
  })

  it("le garde-fou accepte la base de test", async () => {
    await expect(assertTestDatabase(process.env.DATABASE_URL, TEST_DB_APP_USER, "base de test")).resolves.toBeUndefined()
  })

  it("le garde-fou refuse un compte inattendu sur la base de test", async () => {
    await expect(assertTestDatabase(process.env.DATABASE_URL, TEST_DB_OWNER_USER, "base de test"))
      .rejects.toThrow(TestEnvError)
  })

  it("le garde-fou refuse la base de développement, sans révéler le mot de passe", async () => {
    const devUrl = urlToDatabase(process.env.DATABASE_URL, PROTECTED_DB)
    const password = decodeURIComponent(new URL(process.env.DATABASE_URL).password)

    const error = await assertTestDatabase(devUrl, TEST_DB_APP_USER, "base de développement").catch(e => e)
    expect(error).toBeInstanceOf(TestEnvError)
    expect(error.message).not.toContain(password)
  })
})

// ── ISOLATION STRICTE DES CONNEXIONS (arbitrage A15) ─────────────────────────
// Code SQLSTATE renvoyé par PostgreSQL quand un compte authentifié n'a pas le droit CONNECT sur une base.
// Seul ce code prouve l'isolation : une erreur réseau, un serveur arrêté, un mauvais mot de passe (28P01)
// ou une base absente (3D000) ne prouvent rien et font échouer le test.
const PERMISSION_DENIED = "42501"

const TEST_ACCOUNTS = [
  [TEST_DB_APP_USER, () => process.env.DATABASE_URL],
  [TEST_DB_OWNER_USER, () => process.env.MIGRATE_DATABASE_URL],
]

// Tente une connexion ; renvoie le compte et la base obtenus, ou l'erreur de connexion
const tryConnect = async (connectionString) => {
  const client = new pg.Client({ connectionString })
  try {
    await client.connect()
    const { rows: [row] } = await client.query("SELECT current_user AS account, current_database() AS database")
    return { row }
  } catch (error) {
    return { error }
  } finally {
    await client.end().catch(() => {})
  }
}

describe.each(TEST_ACCOUNTS)("Compte de test %s", (account, getUrl) => {
  it("se connecte à sa propre base, sensolidaire_test", async () => {
    const { row, error } = await tryConnect(getUrl())
    expect(error).toBeUndefined()
    expect(row).toEqual({ account, database: TEST_DB_NAME })
  })

  it("est refusé par PostgreSQL sur la base de développement (permission, code 42501)", async () => {
    const { row, error } = await tryConnect(urlToDatabase(getUrl(), PROTECTED_DB))
    expect(row).toBeUndefined()
    // En cas d'échec, le code affiché indique la vraie cause (réseau, authentification, base absente…)
    expect(error?.code).toBe(PERMISSION_DENIED)
  })
})

// Droits lus dans le catalogue, avec une connexion de test : aucun identifiant de développement nécessaire
describe("Droits de connexion lus dans le catalogue PostgreSQL", () => {
  const canConnect = async (role, database) => {
    const [row] = await prisma.$queryRaw`SELECT has_database_privilege(${role}, ${database}, 'CONNECT') AS allowed`
    return row.allowed
  }

  it.each(["sensolidaire_app", "sensolidaire_owner"])("%s garde son accès à la base de développement", async (role) => {
    expect(await canConnect(role, PROTECTED_DB)).toBe(true)
  })

  it.each(["sensolidaire_app", "sensolidaire_owner"])("%s n'a pas accès à la base de test", async (role) => {
    expect(await canConnect(role, TEST_DB_NAME)).toBe(false)
  })

  it.each([PROTECTED_DB, TEST_DB_NAME])("aucun droit de connexion par défaut (PUBLIC) sur %s", async (database) => {
    expect(await canConnect("public", database)).toBe(false)
  })
})

// ── FICHIERS ─────────────────────────────────────────────────────────────────
describe("Fichiers envoyés pendant les tests", () => {
  it("sont écrits dans le dossier temporaire des tests, jamais dans public/uploads", () => {
    expect(UPLOADS_ROOT).toBe(TEST_UPLOADS_DIR)
    expect(UPLOADS_ROOT.startsWith(REAL_UPLOADS_DIR + path.sep)).toBe(false)
    expect(UPLOADS_ROOT).not.toBe(REAL_UPLOADS_DIR)
  })
})

// ── SERVICES EXTERNES ────────────────────────────────────────────────────────
describe("Services externes", () => {
  it("aucune clé Resend n'est disponible pendant les tests", () => {
    expect(process.env.RESEND_API_KEY).toBe("")
  })

  it("même avec une clé, aucun e-mail ne part : l'appel réseau est bloqué", async () => {
    const before = globalThis.__blockedNetworkCalls.length
    process.env.RESEND_API_KEY = "re_cle_factice_pour_test"
    try {
      await expect(sendContactEmail({
        nom: "Test", prenom: "Jest", email: "jest-test@example.invalid", sujet: "Isolation", message: "Ne doit jamais partir",
      })).rejects.toThrow()
    } finally {
      process.env.RESEND_API_KEY = ""
    }
    expect(globalThis.__blockedNetworkCalls.length).toBe(before + 1)
    expect(globalThis.__blockedNetworkCalls.at(-1)).toContain("resend.com")
  })
})
