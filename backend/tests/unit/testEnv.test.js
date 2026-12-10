// tests/unit/testEnv.test.js
// Garde-fous de configuration des tests d'intégration (tâche 214) : refus d'une configuration absente, invalide ou ambiguë, suppression de dossier encadrée.

import { describe, it, expect } from "@jest/globals"
import os from "os"
import path from "path"
import {
  buildTestConfig, assertRemovableUploadsDir, checkEnvTestFile, TestEnvError,
  TEST_DB_NAME, TEST_DB_APP_USER, TEST_DB_OWNER_USER, TEST_UPLOADS_DIR, REAL_UPLOADS_DIR,
} from "../setup/testEnv.js"

const VALID = { TEST_DB_HOST: "postgres", TEST_DB_APP_PASSWORD: "mdp-app-factice", TEST_DB_OWNER_PASSWORD: "mdp-owner-factice" }

describe("buildTestConfig — configuration valide", () => {
  it("construit les 2 adresses vers sensolidaire_test avec les comptes de test", () => {
    const config = buildTestConfig({}, VALID)
    const app = new URL(config.databaseUrl)
    const owner = new URL(config.migrateDatabaseUrl)
    expect(app.pathname).toBe(`/${TEST_DB_NAME}`)
    expect(app.username).toBe(TEST_DB_APP_USER)
    expect(owner.pathname).toBe(`/${TEST_DB_NAME}`)
    expect(owner.username).toBe(TEST_DB_OWNER_USER)
    expect(app.port).toBe("5432")
  })

  it("ignore un DATABASE_URL hérité qui vise la base de développement", () => {
    const config = buildTestConfig({ DATABASE_URL: "postgresql://sensolidaire_app:x@postgres:5432/sensolidaire" }, VALID)
    expect(new URL(config.databaseUrl).pathname).toBe(`/${TEST_DB_NAME}`)
  })

  it("accepte la même valeur dans l'environnement et dans le fichier", () => {
    expect(() => buildTestConfig({ TEST_DB_HOST: "postgres" }, VALID)).not.toThrow()
  })

  it("la description affichable ne contient pas le mot de passe", () => {
    const config = buildTestConfig({}, VALID)
    expect(config.describe(TEST_DB_APP_USER)).not.toContain(VALID.TEST_DB_APP_PASSWORD)
  })
})

describe("buildTestConfig — refus", () => {
  it.each(["TEST_DB_HOST", "TEST_DB_APP_PASSWORD", "TEST_DB_OWNER_PASSWORD"])("%s absent → refus", (key) => {
    const vars = { ...VALID }
    delete vars[key]
    expect(() => buildTestConfig({}, vars)).toThrow(TestEnvError)
  })

  it("aucune configuration → refus", () => {
    expect(() => buildTestConfig({}, {})).toThrow(/configuration absente/)
  })

  it("mot de passe vide → refus", () => {
    expect(() => buildTestConfig({}, { ...VALID, TEST_DB_APP_PASSWORD: "  " })).toThrow(TestEnvError)
  })

  it("NODE_ENV=production → refus", () => {
    expect(() => buildTestConfig({ NODE_ENV: "production" }, VALID)).toThrow(/production/)
  })

  it("deux valeurs différentes (environnement / fichier) → refus pour ambiguïté", () => {
    expect(() => buildTestConfig({ TEST_DB_HOST: "autre-serveur" }, VALID)).toThrow(/deux valeurs différentes/)
  })

  it.each(["post gres", "hote/chemin", "a@b", ""])("hôte invalide %p → refus", (host) => {
    expect(() => buildTestConfig({}, { ...VALID, TEST_DB_HOST: host })).toThrow(TestEnvError)
  })

  it.each(["0", "70000", "abc", "54 32"])("port invalide %p → refus", (port) => {
    expect(() => buildTestConfig({}, { ...VALID, TEST_DB_PORT: port })).toThrow(TestEnvError)
  })

  it("le message de refus ne contient jamais de mot de passe", () => {
    try {
      buildTestConfig({ TEST_DB_APP_PASSWORD: "secret-environnement" }, VALID)
    } catch (error) {
      expect(error.message).not.toContain("secret-environnement")
      expect(error.message).not.toContain(VALID.TEST_DB_APP_PASSWORD)
      return
    }
    throw new Error("un refus était attendu")
  })
})

describe("buildTestConfig — caractères des mots de passe", () => {
  it.each(['"guillemets"', "avec espace", "a#b", "a$b", "a/b", "a@b", "é"])("mot de passe %p → refus", (password) => {
    expect(() => buildTestConfig({}, { ...VALID, TEST_DB_APP_PASSWORD: password })).toThrow(/caractères non autorisés/)
  })

  it("valeurs de la CI (variables d'environnement) acceptées", () => {
    const ci = { TEST_DB_HOST: "localhost", TEST_DB_PORT: "5432", TEST_DB_APP_PASSWORD: "app-test-ci", TEST_DB_OWNER_PASSWORD: "owner-test-ci" }
    expect(() => buildTestConfig(ci, {})).not.toThrow()
  })
})

// Format lu de façon identique par reset-test-db.sh (grep / cut) et par dotenv
describe("checkEnvTestFile — format strict de backend/.env.test", () => {
  const VALID_FILE = [
    "# commentaire",
    "",
    "TEST_DB_HOST=postgres",
    "TEST_DB_PORT=5432",
    "TEST_DB_APP_PASSWORD=0a1b2c3d4e5f",
    "TEST_DB_OWNER_PASSWORD=f5e4d3c2b1a0",
    "AUTRE_VARIABLE=\"ignorée\"",
  ].join("\n")

  it("fichier conforme (et fins de ligne Windows) accepté", () => {
    expect(() => checkEnvTestFile(VALID_FILE)).not.toThrow()
    expect(() => checkEnvTestFile(VALID_FILE.replaceAll("\n", "\r\n"))).not.toThrow()
  })

  it.each([
    ["déclaration répétée", "TEST_DB_APP_PASSWORD=abc\nTEST_DB_APP_PASSWORD=def", /plusieurs fois/],
    ["valeur entre guillemets", 'TEST_DB_APP_PASSWORD="abc"', /forme/],
    ["espaces autour de =", "TEST_DB_APP_PASSWORD = abc", /forme/],
    ["commentaire en fin de ligne", "TEST_DB_APP_PASSWORD=abc # note", /forme/],
    ["préfixe export", "export TEST_DB_APP_PASSWORD=abc", /forme/],
    ["espace en début de ligne", "  TEST_DB_APP_PASSWORD=abc", /forme/],
    ["caractère spécial", "TEST_DB_APP_PASSWORD=ab$c", /forme/],
    ["variable inconnue (faute de frappe)", "TEST_DB_APP_PASWORD=abc", /inconnue/],
  ])("%s → refus", (_label, text, message) => {
    expect(() => checkEnvTestFile(text)).toThrow(message)
  })

  it("le message de refus ne contient pas la valeur", () => {
    expect(() => checkEnvTestFile('TEST_DB_APP_PASSWORD="secret-fichier"')).toThrow(TestEnvError)
    try { checkEnvTestFile('TEST_DB_APP_PASSWORD="secret-fichier"') } catch (error) {
      expect(error.message).not.toContain("secret-fichier")
    }
  })
})

describe("assertRemovableUploadsDir — suppression encadrée", () => {
  it("accepte le dossier temporaire des tests", () => {
    expect(() => assertRemovableUploadsDir(TEST_UPLOADS_DIR)).not.toThrow()
  })

  it.each([
    ["le vrai dossier uploads", REAL_UPLOADS_DIR],
    ["un sous-dossier du vrai dossier uploads", path.join(REAL_UPLOADS_DIR, "images")],
    ["le dossier temporaire du système", os.tmpdir()],
    ["la racine", "/"],
    ["un chemin détourné par ..", path.join(TEST_UPLOADS_DIR, "..", "..")],
    ["un autre dossier temporaire", path.join(os.tmpdir(), "autre-dossier")],
  ])("refuse %s", (_label, dir) => {
    expect(() => assertRemovableUploadsDir(dir)).toThrow(TestEnvError)
  })
})
