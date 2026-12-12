// tests/FieldActions.admin.test.js
// Tests d'intégration du CRUD admin Actions terrain (tâche 126) — scénario commun : helpers/adminCrud.js
//
// Prérequis : base Docker démarrée et seedée — docker exec sensolidaire_backend npm test

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { it, expect, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { describeAdminCrud, loginAsAdmin, TEST_MARKER } from "./helpers/adminCrud.js"

const SLUG = `action-${TEST_MARKER}`

const fullBody = (title) => ({
  slug: SLUG,
  title,
  description: "Résumé de test",
  content: "Contenu de test.",
  countries: ["Kenya"],
  odds: [13, 15],
})

// Tags, ODD et pays ont une clé étrangère vers l'action : on les supprime d'abord
const cleanup = async () => {
  const actions = await prisma.fieldAction.findMany({ where: { slug: { contains: TEST_MARKER } }, select: { id: true } })
  const ids = actions.map(a => a.id)
  if (ids.length === 0) return
  await prisma.fieldActionTag.deleteMany({ where: { action_id: { in: ids } } })
  await prisma.fieldActionODD.deleteMany({ where: { action_id: { in: ids } } })
  await prisma.fieldActionCountry.deleteMany({ where: { action_id: { in: ids } } })
  await prisma.media.deleteMany({ where: { entity_type: "field_action", entity_id: { in: ids } } })
  await prisma.fieldAction.deleteMany({ where: { id: { in: ids } } })
}

afterAll(async () => {
  await prisma.$disconnect()
})

describeAdminCrud({
  label: "Actions terrain",
  adminPath: "/api/admin/field-actions",
  key: "action",
  validBody: () => fullBody(`Action ${TEST_MARKER}`),
  invalidBody: () => ({ slug: SLUG, title: `Action ${TEST_MARKER}`, description: "Résumé" }), // pas de contenu
  // Le formulaire envoie toujours l'action complète (pays et ODD sont recréés à chaque modification)
  updateBody: () => ({ ...fullBody(`Action ${TEST_MARKER} modifiée`), countries: ["Pérou"] }),
  checkUpdated: (action) => {
    expect(action.title).toBe(`Action ${TEST_MARKER} modifiée`)
  },
  publicList: { path: "/api/field-actions", extract: (body) => body },
  cleanup,
  extraTests: ({ created }) => {
    it("action en pause → sa page publique répond 404", async () => {
      const res = await request(app).get(`/api/field-actions/${created().slug}`)
      expect(res.status).toBe(404)
    })
  },
})

// ── Cas propre aux actions : adresse déjà prise ──
it("deux actions avec la même adresse → 409", async () => {
  const token = await loginAsAdmin()
  const body = fullBody(`Action ${TEST_MARKER} doublon`)

  const first = await request(app).post("/api/admin/field-actions").set("Authorization", `Bearer ${token}`).send(body)
  expect(first.status).toBe(201)
  const second = await request(app).post("/api/admin/field-actions").set("Authorization", `Bearer ${token}`).send(body)
  expect(second.status).toBe(409)

  await cleanup()
})

// ── Rattachement France / Suisse (tâche 172D) ──
it("rattachement : enregistré, refusé s'il est inconnu, conservé si non envoyé", async () => {
  const token = await loginAsAdmin()
  const created = await request(app).post("/api/admin/field-actions").set("Authorization", `Bearer ${token}`)
    .send({ ...fullBody(`Action ${TEST_MARKER} rattachement`), rattachement: "SUISSE" })
  expect(created.status).toBe(201)
  expect(created.body.action.rattachement).toBe("SUISSE")
  const id = created.body.action.id

  const refused = await request(app).patch(`/api/admin/field-actions/${id}`).set("Authorization", `Bearer ${token}`)
    .send({ ...fullBody(`Action ${TEST_MARKER} rattachement`), rattachement: "ALLEMAGNE" })
  expect(refused.status).toBe(400)

  const kept = await request(app).patch(`/api/admin/field-actions/${id}`).set("Authorization", `Bearer ${token}`)
    .send(fullBody(`Action ${TEST_MARKER} rattachement modifiée`))
  expect(kept.status).toBe(200)
  expect(kept.body.action.rattachement).toBe("SUISSE")

  await cleanup()
})

// ── Version anglaise (tâche 135) : titre, résumé et texte en anglais, légende des photos ──
it("version anglaise : enregistrée, utilisée avec ?lang=en, conservée si non envoyée, vidée → français", async () => {
  const token = await loginAsAdmin()
  const auth = { Authorization: `Bearer ${token}` }
  const body = fullBody(`Action ${TEST_MARKER} anglais`)
  const english = { title_en: "English action", description_en: "English summary", content_en: "English content." }

  const created = await request(app).post("/api/admin/field-actions").set(auth).send({ ...body, ...english })
  expect(created.status).toBe(201)
  expect(created.body.action.title_en).toBe("English action")
  expect(created.body.action.translated).toBe(true)
  const id = created.body.action.id

  const en = await request(app).get(`/api/field-actions/${SLUG}?lang=en`)
  expect(en.body.title).toBe("English action")
  expect(en.body.content).toBe("English content.")
  expect(en.body.translated).toBe(true)
  const fr = await request(app).get(`/api/field-actions/${SLUG}`)
  expect(fr.body.title).toBe(body.title)

  // Le formulaire renvoie l'action complète mais sans les champs anglais : ils restent
  const partial = await request(app).patch(`/api/admin/field-actions/${id}`).set(auth).send(body)
  expect(partial.body.action.content_en).toBe("English content.")

  const emptied = await request(app).patch(`/api/admin/field-actions/${id}`).set(auth).send({ ...body, content_en: "" })
  expect(emptied.body.action.content_en).toBeNull()
  expect(emptied.body.action.translated).toBe(false)
  const back = await request(app).get(`/api/field-actions/${SLUG}?lang=en`)
  expect(back.body.content).toBe(body.content)
  expect(back.body.translated).toBe(false)

  // Photos : légende anglaise
  const gallery = await request(app).put(`/api/admin/field-actions/${id}/media`).set(auth)
    .send({ images: [{ file_url: `/uploads/images/${TEST_MARKER}.webp`, label: "Puits", label_en: "Well" }] })
  expect(gallery.status).toBe(200)
  const withPhoto = await request(app).get(`/api/field-actions/${SLUG}?lang=en`)
  expect(withPhoto.body.gallery[0].label).toBe("Well")

  await cleanup()
})
