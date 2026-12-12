// tests/ActivityReports.admin.test.js
// Tests d'intégration du CRUD admin Rapports d'activité (tâche 126) — scénario commun : helpers/adminCrud.js
//
// Prérequis : base Docker démarrée et seedée — docker exec sensolidaire_backend npm test
//
// Particularité : l'année est UNIQUE (1 rapport par an). On cherche donc une année
// libre au lancement, pour ne jamais toucher aux vrais rapports de la cliente.

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { it, expect, beforeAll, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { describeAdminCrud, loginAsAdmin, TEST_MARKER } from "./helpers/adminCrud.js"

const PDF = `/uploads/documents/${TEST_MARKER}-rapport-activite.pdf` // chemin fictif, sert aussi au nettoyage

let freeYear // 1re année sans rapport, à partir de 2000 (limite basse de isValidYear)

// Le nettoyage cible l'URL de test : un vrai rapport ne peut pas être supprimé par erreur
const cleanup = async () => {
  await prisma.activityReport.deleteMany({ where: { url: PDF } })
}

beforeAll(async () => {
  await cleanup()
  const taken = (await prisma.activityReport.findMany({ select: { annee: true } })).map(r => r.annee)
  freeYear = 2000
  while (taken.includes(freeYear)) freeYear++
})

afterAll(async () => {
  await prisma.$disconnect()
})

describeAdminCrud({
  label: "Rapports d'activité",
  adminPath: "/api/admin/activity-reports",
  key: "report",
  validBody: () => ({ annee: freeYear, url: PDF }),
  invalidBody: () => ({ annee: freeYear }), // pas de PDF
  updateBody: () => ({ url: PDF }),
  checkUpdated: (report) => {
    expect(report.url).toBe(PDF)
    expect(report.annee).toBe(freeYear)
  },
  publicList: { path: "/api/activity-reports", extract: (body) => body },
  cleanup,
})

// ── Cas propre aux rapports : une seule entrée par année ──
it("deux rapports pour la même année → 409", async () => {
  const token = await loginAsAdmin()

  const first = await request(app).post("/api/admin/activity-reports").set("Authorization", `Bearer ${token}`).send({ annee: freeYear, url: PDF })
  expect(first.status).toBe(201)
  const second = await request(app).post("/api/admin/activity-reports").set("Authorization", `Bearer ${token}`).send({ annee: freeYear, url: PDF })
  expect(second.status).toBe(409)

  await cleanup()
})

// ── PDF anglais facultatif (tâche 135) ──
it("PDF anglais : enregistré, utilisé avec ?lang=en, conservé si non envoyé, vidé → PDF français", async () => {
  const token = await loginAsAdmin()
  const auth = { Authorization: `Bearer ${token}` }
  const PDF_EN = `/uploads/documents/${TEST_MARKER}-activity-report.pdf`

  const created = await request(app).post("/api/admin/activity-reports").set(auth).send({ annee: freeYear, url: PDF, url_en: PDF_EN })
  expect(created.status).toBe(201)
  expect(created.body.report.url_en).toBe(PDF_EN)
  const id = created.body.report.id

  const find = (body) => body.find(r => r.id === id)
  expect(find((await request(app).get("/api/activity-reports?lang=en")).body).url).toBe(PDF_EN)
  expect(find((await request(app).get("/api/activity-reports")).body).url).toBe(PDF)

  const partial = await request(app).patch(`/api/admin/activity-reports/${id}`).set(auth).send({ annee: freeYear })
  expect(partial.body.report.url_en).toBe(PDF_EN)

  const emptied = await request(app).patch(`/api/admin/activity-reports/${id}`).set(auth).send({ url_en: "" })
  expect(emptied.status).toBe(200)
  expect(emptied.body.report.url_en).toBeNull()
  expect(find((await request(app).get("/api/activity-reports?lang=en")).body).url).toBe(PDF)

  await cleanup()
})
