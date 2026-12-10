// tests/setup/testEnv.js
// Configuration isolée des tests d'intégration (tâche 214) : base de test, dossier de fichiers temporaire, services externes neutralisés.

import fs from "fs"
import os from "os"
import path from "path"
import { fileURLToPath } from "url"
import dotenv from "dotenv"

// ── VALEURS FIXES ────────────────────────────────────────────────────────────
// Le nom de la base et des comptes sont écrits ici, jamais lus de la configuration :
// une variable mal réglée ne peut donc pas faire viser la base de développement.
export const TEST_DB_NAME = "sensolidaire_test"
export const TEST_DB_APP_USER = "sensolidaire_test_app"
export const TEST_DB_OWNER_USER = "sensolidaire_test_owner"
// Commentaire posé sur la base par prisma/test-database.sql, vérifié à la connexion
export const TEST_DB_MARKER = "sensolidaire-tests-automatises"
// Marqueur posé pendant la construction de la base (test-database.sql, prepare-test-db.js, arbitrage A16) :
// une base qui le porte encore est inachevée, les tests la refusent
export const TEST_DB_PREPARING_MARKER = "sensolidaire-tests-en-preparation"
// Mot de passe du compte admin de la base de test (créé par le seed) : valeur factice, comme en CI
export const TEST_ADMIN_PASSWORD = "Admin-test-1234!"

const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
export const ENV_TEST_FILE = path.join(BACKEND_ROOT, ".env.test")
export const REAL_UPLOADS_DIR = path.join(BACKEND_ROOT, "public", "uploads")
// Dossier des fichiers envoyés pendant les tests : hors du dépôt, recréé à chaque lancement
export const TEST_UPLOADS_DIR = path.join(os.tmpdir(), "sensolidaire-tests", "uploads")

// Seules variables réglables : hôte, port et mots de passe des 2 comptes de test
const REQUIRED_KEYS = ["TEST_DB_HOST", "TEST_DB_APP_PASSWORD", "TEST_DB_OWNER_PASSWORD"]
const ALL_KEYS = [...REQUIRED_KEYS, "TEST_DB_PORT"]
const HOST_PATTERN = /^[a-zA-Z0-9.-]{1,253}$/
// Mots de passe : caractères sans signification pour le shell, psql, dotenv ou une adresse de connexion.
// Lus de façon identique par reset-test-db.sh (grep / cut) et par ce fichier (dotenv) : aucun écart possible.
const SAFE_VALUE_PATTERN = /^[A-Za-z0-9._~-]+$/

// ── ERREURS ──────────────────────────────────────────────────────────────────
// Les messages ne contiennent jamais de mot de passe ni d'adresse de connexion complète.
export class TestEnvError extends Error {
  constructor(message) {
    super(`Tests d'intégration refusés : ${message}`)
    this.name = "TestEnvError"
  }
}

export const refuse = (message) => {
  throw new TestEnvError(message)
}

// ── FORMAT STRICT DE backend/.env.test ───────────────────────────────────────
// reset-test-db.sh lit le fichier avec grep / cut, ce fichier avec dotenv : deux lectures qui divergent
// sur les guillemets, espaces, commentaires en fin de ligne ou déclarations répétées. Plutôt qu'un parseur,
// on impose pour les variables TEST_DB_* le seul format que les deux lisent pareil : CLE=valeur, une fois.
// Sans effet de bord, testée en unitaire. text : contenu du fichier.
export const checkEnvTestFile = (text) => {
  const seen = new Set()
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === "" || line.startsWith("#")) continue

    const declared = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line)
    if (!declared || !declared[1].startsWith("TEST_DB_")) continue
    const key = declared[1]

    if (!ALL_KEYS.includes(key)) refuse(`backend/.env.test : variable inconnue ${key} (attendues : ${ALL_KEYS.join(", ")}).`)
    if (seen.has(key)) refuse(`backend/.env.test : ${key} est déclaré plusieurs fois. Gardez une seule ligne.`)
    seen.add(key)

    const strict = new RegExp(`^${key}=([A-Za-z0-9._~-]*)$`).exec(rawLine)
    if (!strict) {
      refuse(`backend/.env.test : la ligne de ${key} doit avoir la forme ${key}=valeur (sans espace, guillemet, commentaire ni « export » ; lettres, chiffres et . _ ~ - uniquement).`)
    }
  }
}

// ── CONSTRUCTION DE LA CONFIGURATION (sans effet de bord, testée en unitaire) ──
// env      : variables d'environnement (process.env)
// fileVars : contenu de backend/.env.test ({} si le fichier n'existe pas)
export const buildTestConfig = (env, fileVars = {}) => {
  if (env.NODE_ENV === "production") refuse('NODE_ENV vaut "production".')

  // Une même variable avec deux valeurs différentes (environnement et fichier) : configuration ambiguë
  const values = {}
  for (const key of ALL_KEYS) {
    const fromEnv = env[key]
    const fromFile = fileVars[key]
    if (fromEnv !== undefined && fromFile !== undefined && fromEnv !== fromFile) {
      refuse(`${key} est défini dans l'environnement et dans backend/.env.test avec deux valeurs différentes. Gardez une seule source.`)
    }
    values[key] = fromEnv ?? fromFile
  }

  const missing = REQUIRED_KEYS.filter((key) => !values[key] || !String(values[key]).trim())
  if (missing.length > 0) {
    refuse(`configuration absente (${missing.join(", ")}). Créez backend/.env.test à partir de backend/.env.test.example (voir backend/README.md, section Tests).`)
  }

  const host = values.TEST_DB_HOST
  if (!HOST_PATTERN.test(host)) refuse("TEST_DB_HOST n'est pas un nom d'hôte valide.")

  // Même règle que pour le fichier, pour les valeurs venant de l'environnement (CI)
  for (const key of ["TEST_DB_APP_PASSWORD", "TEST_DB_OWNER_PASSWORD"]) {
    if (!SAFE_VALUE_PATTERN.test(values[key])) {
      refuse(`${key} contient des caractères non autorisés (lettres, chiffres et . _ ~ - uniquement).`)
    }
  }

  const port = values.TEST_DB_PORT ?? "5432"
  if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    refuse("TEST_DB_PORT n'est pas un numéro de port valide.")
  }

  const buildUrl = (user, password) =>
    `postgresql://${user}:${encodeURIComponent(password)}@${host}:${port}/${TEST_DB_NAME}`

  return {
    databaseUrl: buildUrl(TEST_DB_APP_USER, values.TEST_DB_APP_PASSWORD),
    migrateDatabaseUrl: buildUrl(TEST_DB_OWNER_USER, values.TEST_DB_OWNER_PASSWORD),
    // Version affichable : sans mot de passe
    describe: (user) => `${user}@${host}:${port}/${TEST_DB_NAME}`,
  }
}

// ── APPLICATION À process.env ────────────────────────────────────────────────
// Remplace TOUTES les variables sensibles héritées du conteneur ou du .env de développement.
export const applyTestEnv = () => {
  let fileVars = {}
  if (fs.existsSync(ENV_TEST_FILE)) {
    const text = fs.readFileSync(ENV_TEST_FILE, "utf8")
    checkEnvTestFile(text)
    fileVars = dotenv.parse(text)
  }
  const config = buildTestConfig(process.env, fileVars)

  Object.assign(process.env, {
    NODE_ENV: "test",
    // Base de test : compte applicatif pour l'API, compte propriétaire pour les migrations
    DATABASE_URL: config.databaseUrl,
    MIGRATE_DATABASE_URL: config.migrateDatabaseUrl,
    // Les `import "dotenv/config"` du code lisent ce fichier au lieu du .env de développement
    DOTENV_CONFIG_PATH: ENV_TEST_FILE,
    DOTENV_CONFIG_QUIET: "true",
    // Secrets factices : un jeton créé pendant les tests ne vaut rien ailleurs
    JWT_SECRET: "jwt-secret-tests-uniquement",
    JWT_REFRESH_SECRET: "jwt-refresh-secret-tests-uniquement",
    ADMIN_PASSWORD: TEST_ADMIN_PASSWORD,
    // Aucun e-mail réel : pas de clé Resend, destinataire fictif (domaine réservé .invalid)
    RESEND_API_KEY: "",
    CONTACT_EMAIL_TO: "destinataire@example.invalid",
    // Fichiers envoyés pendant les tests : dossier temporaire (lu par storageService.js)
    UPLOADS_DIR: TEST_UPLOADS_DIR,
    // Repère vérifié par tests/setup/integrationGuard.js
    SENSOLIDAIRE_TEST_ENV: "actif",
  })

  return config
}

// ── DOSSIER DES FICHIERS DE TEST ─────────────────────────────────────────────
// Chemin réel (liens symboliques résolus) d'un chemin, ou de son plus proche parent existant
const realPathOf = (target) => {
  let current = path.resolve(target)
  const rest = []
  while (!fs.existsSync(current)) {
    rest.unshift(path.basename(current))
    current = path.dirname(current)
  }
  return path.join(fs.realpathSync(current), ...rest)
}

// Garde-fou avant toute suppression récursive : seul TEST_UPLOADS_DIR est accepté,
// jamais le vrai dossier uploads ni un dossier qui le contient, même via un lien symbolique.
export const assertRemovableUploadsDir = (dir) => {
  const resolved = path.resolve(dir)
  if (resolved !== TEST_UPLOADS_DIR) refuse("suppression refusée : ce n'est pas le dossier des fichiers de test.")

  const real = realPathOf(resolved)
  const realUploads = realPathOf(REAL_UPLOADS_DIR)
  const expected = path.join(fs.realpathSync(os.tmpdir()), "sensolidaire-tests", "uploads")
  const overlaps = real === realUploads || real.startsWith(realUploads + path.sep) || realUploads.startsWith(real + path.sep)

  if (real !== expected || overlaps) refuse("suppression refusée : le dossier des fichiers de test pointe hors du dossier temporaire.")
  return real
}

// Vide puis recrée le dossier des fichiers de test (début de lancement)
export const resetTestUploadsDir = () => {
  const dir = assertRemovableUploadsDir(TEST_UPLOADS_DIR)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
}

// Supprime le dossier des fichiers de test (fin de lancement)
export const removeTestUploadsDir = () => {
  const dir = assertRemovableUploadsDir(TEST_UPLOADS_DIR)
  fs.rmSync(dir, { recursive: true, force: true })
}
