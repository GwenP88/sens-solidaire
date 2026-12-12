// tests/Locations.admin.test.js
// Tests d'intégration du CRUD admin Lieux partenaires (tâche 126) — scénario commun : helpers/adminCrud.js
//
// Prérequis : base Docker démarrée et seedée — docker exec sensolidaire_backend npm test

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { it, expect, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { describeAdminCrud, loginAsAdmin, TEST_MARKER } from "./helpers/adminCrud.js"

// Pays fictif : la liste publique est filtrée par pays, et aucun vrai lieu n'y est rattaché
const COUNTRY = "Pays-jest-test"

const cleanup = async () => {
  const locations = await prisma.location.findMany({ where: { slug: { contains: TEST_MARKER } }, select: { id: true } })
  const ids = locations.map(l => l.id)
  if (ids.length === 0) return
  await prisma.media.deleteMany({ where: { entity_type: "location", entity_id: { in: ids } } })
  await prisma.location.deleteMany({ where: { id: { in: ids } } })
}

afterAll(async () => {
  await prisma.$disconnect()
})

describeAdminCrud({
  label: "Lieux partenaires",
  adminPath: "/api/admin/locations",
  key: "location",
  validBody: () => ({ slug: `lieu-${TEST_MARKER}`, name: `Lieu ${TEST_MARKER}`, country: COUNTRY, description: "Description de test." }),
  invalidBody: () => ({ slug: `lieu-${TEST_MARKER}`, country: COUNTRY, description: "Sans nom" }), // pas de nom
  updateBody: () => ({ name: `Lieu ${TEST_MARKER} modifié`, website_url: "https://example.org" }),
  checkUpdated: (location) => {
    expect(location.name).toBe(`Lieu ${TEST_MARKER} modifié`)
    expect(location.website_url).toBe("https://example.org")
  },
  publicList: { path: `/api/locations?country=${encodeURIComponent(COUNTRY)}`, extract: (body) => body.locations },
  cleanup,
  extraTests: ({ created }) => {
    it("lieu en pause → sa page publique répond 404", async () => {
      const res = await request(app).get(`/api/locations/${created().slug}`)
      expect(res.status).toBe(404)
    })
  },
})

// ── Version anglaise (tâche 135) : champs _en, lecture publique, modification partielle ──
it("version anglaise : enregistrée, utilisée avec ?lang=en, conservée si non envoyée, vidée → français", async () => {
  const token = await loginAsAdmin()
  const auth = { Authorization: `Bearer ${token}` }
  const slug = `lieu-en-${TEST_MARKER}`
  const created = await request(app).post("/api/admin/locations").set(auth).send({
    slug, name: `Lieu ${TEST_MARKER} anglais`, country: COUNTRY, description: "Description française.",
    description_en: "English description.", image_alt_en: "English alt",
  })
  expect(created.status).toBe(201)
  expect(created.body.location.description_en).toBe("English description.")
  expect(created.body.location.translated).toBe(true)
  const id = created.body.location.id

  const en = await request(app).get(`/api/locations/${slug}?lang=en`)
  expect(en.body.description).toBe("English description.")
  expect(en.body.image_alt).toBe("English alt")
  const fr = await request(app).get(`/api/locations/${slug}`)
  expect(fr.body.description).toBe("Description française.")

  const partial = await request(app).patch(`/api/admin/locations/${id}`).set(auth).send({ mission_ss_en: "Mission" })
  expect(partial.status).toBe(200)
  expect(partial.body.location.description_en).toBe("English description.")
  expect(partial.body.location.mission_ss_en).toBe("Mission")

  const emptied = await request(app).patch(`/api/admin/locations/${id}`).set(auth).send({ description_en: "" })
  expect(emptied.body.location.description_en).toBeNull()
  expect(emptied.body.location.translated).toBe(false)
  const back = await request(app).get(`/api/locations/${slug}?lang=en`)
  expect(back.body.description).toBe("Description française.")

  await cleanup()
})

// ── Galerie : légende anglaise d'une photo, conservée si non envoyée ──
it("galerie d'un lieu : légende anglaise enregistrée, conservée si non envoyée", async () => {
  const token = await loginAsAdmin()
  const auth = { Authorization: `Bearer ${token}` }
  const created = await request(app).post("/api/admin/locations").set(auth).send({
    slug: `lieu-galerie-${TEST_MARKER}`, name: `Lieu ${TEST_MARKER} galerie`, country: COUNTRY, description: "Texte.",
  })
  const id = created.body.location.id
  const url = `/uploads/images/${TEST_MARKER}-photo.webp`

  await request(app).put(`/api/admin/locations/${id}/media`).set(auth).send({ images: [{ file_url: url, label: "Puits", label_en: "Well" }] })
  let [photo] = await prisma.media.findMany({ where: { entity_type: "location", entity_id: id } })
  expect(photo.label_en).toBe("Well")
  expect(photo.lang).toBe("fr")

  await request(app).put(`/api/admin/locations/${id}/media`).set(auth).send({ images: [{ file_url: url, label: "Le puits" }] })
  ;[photo] = await prisma.media.findMany({ where: { entity_type: "location", entity_id: id } })
  expect(photo.label).toBe("Le puits")
  expect(photo.label_en).toBe("Well")

  await cleanup()
})
