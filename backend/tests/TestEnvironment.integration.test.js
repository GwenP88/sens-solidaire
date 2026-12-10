// tests/TestEnvironment.integration.test.js
// Vérifie l'isolation des tests d'intégration (tâche 214) : base visée, refus de la base de développement, droits PostgreSQL, fichiers, réseau.
//
// Toutes les vérifications sur la base de développement sont en LECTURE SEULE (catalogue PostgreSQL) :
// aucune requête n'écrit, ne crée ni ne supprime quoi que ce soit dans une autre base que sensolidaire_test.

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

// ── DROITS DES COMPTES DE TEST SUR LA BASE DE DÉVELOPPEMENT ──────────────────
// Connexion refusée = meilleur cas. Connexion acceptée (droit CONNECT par défaut de PostgreSQL) :
// on vérifie dans le catalogue qu'aucune table n'est lisible ni modifiable et qu'aucune table ne peut être créée.
describe.each([
  ["applicatif", () => process.env.DATABASE_URL],
  ["propriétaire", () => process.env.MIGRATE_DATABASE_URL],
])("Compte de test %s face à la base de développement", (_label, getUrl) => {
  it("aucun accès en lecture ni en écriture", async () => {
    const client = new pg.Client({ connectionString: urlToDatabase(getUrl(), PROTECTED_DB) })
    try {
      await client.connect()
    } catch {
      return // connexion refusée : aucun accès possible
    }

    try {
      const { rows: tables } = await client.query(`
        SELECT c.relname
          FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
         WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p', 'v', 'm')
           AND (has_table_privilege(current_user, c.oid, 'SELECT')
             OR has_table_privilege(current_user, c.oid, 'INSERT')
             OR has_table_privilege(current_user, c.oid, 'UPDATE')
             OR has_table_privilege(current_user, c.oid, 'DELETE')
             OR has_table_privilege(current_user, c.oid, 'TRUNCATE'))`)
      expect(tables).toEqual([])

      const { rows: [schema] } = await client.query(
        "SELECT has_schema_privilege(current_user, 'public', 'CREATE') AS can_create")
      expect(schema.can_create).toBe(false)
    } finally {
      await client.end()
    }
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
