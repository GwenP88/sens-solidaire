// tests/missions.admin.test.js
// ============================================================
// Tests automatisés du CRUD admin missions (Jest + Supertest)
// ------------------------------------------------------------
// Ce que ça vérifie, sans Postman, en une commande :
//   - santé de l'API
//   - login admin (récupération du token)
//   - POST   /api/admin/missions        (create)
//   - PATCH  /api/admin/missions/:id     (update partiel)
//   - DELETE /api/admin/missions/:id     (soft delete)
//   - les cas d'erreur attendus (401 / 400 / 404 / 409)
//
// Supertest envoie de vraies requêtes HTTP sur l'app Express
// SANS démarrer un serveur réel (il utilise `export default app`).
//
// ⚠️ PRÉREQUIS pour lancer :
//   - la base Postgres doit tourner (conteneur Docker up + seedée)
//   - lancer DANS le conteneur backend (sinon "postgres" n'est pas résolu) :
//       docker exec sensolidaire_backend npm test
// ============================================================

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { describe, it, expect, beforeAll, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"

// Identifiants de l'admin du seed
// Admin de la base de test : mot de passe fixé par tests/setup/testEnv.js
const ADMIN = { email: "admin@sensolidaire.org", password: process.env.ADMIN_PASSWORD }

// Slug dédié aux tests — on le nettoie avant ET après pour repartir propre
const TEST_SLUG = "mission-test-jest"

let token       // token admin récupéré au login
let createdId   // id de la mission créée pendant les tests

// ── AVANT TOUS LES TESTS ──────────────────────────────────────────────────────
beforeAll(async () => {
  // Nettoyage défensif : si un run précédent a laissé la mission de test
  // (même soft-deleted), on la supprime VRAIMENT pour éviter un faux 409.
  await prisma.mission.deleteMany({ where: { slug: TEST_SLUG } })

  // Login pour obtenir un token admin valide
  const res = await request(app).post("/api/auth/login").send(ADMIN)
  // Le nom du champ peut être accessToken ou token selon ton login
  token = res.body.accessToken || res.body.token
})

// ── APRÈS TOUS LES TESTS ──────────────────────────────────────────────────────
afterAll(async () => {
  // On efface pour de bon la mission de test (hard delete) → base propre
  await prisma.mission.deleteMany({ where: { slug: TEST_SLUG } })
  // On ferme la connexion Prisma, sinon Jest "pend" à la fin
  await prisma.$disconnect()
})

// ============================================================
// SANTÉ + AUTH
// ============================================================
describe("Santé & authentification", () => {
  it("GET /api/health → 200", async () => {
    const res = await request(app).get("/api/health")
    expect(res.status).toBe(200)
    expect(res.body.status).toBe("ok")
  })

  it("login admin → renvoie un token", () => {
    // token a été récupéré dans beforeAll
    expect(token).toBeDefined()
    expect(typeof token).toBe("string")
  })
})

// ============================================================
// CREATE — POST /api/admin/missions
// ============================================================
describe("POST /api/admin/missions (create)", () => {

  it("sans token → 401", async () => {
    const res = await request(app)
      .post("/api/admin/missions")
      .send({ title: "X", country: "Kenya", slug: TEST_SLUG, short_description: "x" })
    expect(res.status).toBe(401)
  })

  it("champ obligatoire manquant → 400", async () => {
    const res = await request(app)
      .post("/api/admin/missions")
      .set("Authorization", `Bearer ${token}`)
      .send({ country: "Kenya", slug: TEST_SLUG, short_description: "x" }) // pas de title
    expect(res.status).toBe(400)
  })

  it("type invalide → 400", async () => {
    const res = await request(app)
      .post("/api/admin/missions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "X", country: "Kenya", slug: TEST_SLUG,
        short_description: "x", type: "licorne",
      })
    expect(res.status).toBe(400)
  })

  it("données valides → 201 + mission créée", async () => {
    const res = await request(app)
      .post("/api/admin/missions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Mission test Jest",
        country: "Kenya",
        slug: TEST_SLUG,
        short_description: "Mission creee par les tests automatises",
        type: "volontariat_individuel",
      })
    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.mission.slug).toBe(TEST_SLUG)
    // On mémorise l'id pour les tests PATCH et DELETE
    createdId = res.body.mission.id
  })

  it("slug déjà pris → 409 + code SLUG_TAKEN", async () => {
    const res = await request(app)
      .post("/api/admin/missions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Doublon",
        country: "Kenya",
        slug: TEST_SLUG, // déjà créé juste avant
        short_description: "doublon",
        type: "volontariat_individuel",
      })
    expect(res.status).toBe(409)
    expect(res.body.code).toBe("SLUG_TAKEN")
  })
})

// ============================================================
// UPDATE — PATCH /api/admin/missions/:id
// ============================================================
describe("PATCH /api/admin/missions/:id (update partiel)", () => {

  it("modification valide → 200 + champ mis à jour", async () => {
    const res = await request(app)
      .patch(`/api/admin/missions/${createdId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Titre modifie par Jest" })
    expect(res.status).toBe(200)
    expect(res.body.mission.title).toBe("Titre modifie par Jest")
  })

  it("id inexistant → 404 + code MISSION_NOT_FOUND", async () => {
    const res = await request(app)
      .patch("/api/admin/missions/99999")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "peu importe" })
    expect(res.status).toBe(404)
    expect(res.body.code).toBe("MISSION_NOT_FOUND")
  })
})

// ============================================================
// DELETE (soft) — DELETE /api/admin/missions/:id
// ============================================================
describe("DELETE /api/admin/missions/:id (soft delete)", () => {

  it("suppression → 200 + is_active = false", async () => {
    const res = await request(app)
      .delete(`/api/admin/missions/${createdId}`)
      .set("Authorization", `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.mission.is_active).toBe(false)
  })

  it("la mission soft-deletée disparaît du public → 404", async () => {
    // Route publique par slug : ne doit plus la trouver (filtre is_active)
    const res = await request(app).get(`/api/missions/${TEST_SLUG}`)
    expect(res.status).toBe(404)
  })

  it("id inexistant → 404", async () => {
    const res = await request(app)
      .delete("/api/admin/missions/99999")
      .set("Authorization", `Bearer ${token}`)
    expect(res.status).toBe(404)
  })
})

// ============================================================
// VERSION ANGLAISE (tâche 135) — champs _en, tarifs, guide PDF anglais
// ============================================================
describe("Version anglaise d'une mission (tâche 135)", () => {
  const EN_SLUG = "mission-test-jest-en"
  const auth = () => ({ Authorization: `Bearer ${token}` })
  let id

  beforeAll(async () => {
    const old = await prisma.mission.findMany({ where: { slug: EN_SLUG }, select: { id: true } })
    if (old.length) {
      await prisma.media.deleteMany({ where: { entity_type: "mission", entity_id: { in: old.map(m => m.id) } } })
      await prisma.missionPricing.deleteMany({ where: { mission_id: { in: old.map(m => m.id) } } })
      await prisma.mission.deleteMany({ where: { slug: EN_SLUG } })
    }
  })

  afterAll(async () => {
    if (!id) return
    await prisma.media.deleteMany({ where: { entity_type: "mission", entity_id: id } })
    await prisma.missionPricing.deleteMany({ where: { mission_id: id } })
    await prisma.mission.deleteMany({ where: { id } })
  })

  it("création avec champs anglais → enregistrés, résumé anglais déduit, translated vrai", async () => {
    const res = await request(app).post("/api/admin/missions").set(auth()).send({
      title: "Mission jest-test anglais", country: "Kenya", slug: EN_SLUG, type: "volontariat_individuel",
      description: "Résumé français.---Suite française.",
      title_en: "  English jest-test mission  ",
      description_en: "English summary.---English rest.",
      volunteer_role_en: "Volunteer role",
    })
    expect(res.status).toBe(201)
    id = res.body.mission.id
    expect(res.body.mission.title_en).toBe("English jest-test mission") // espaces retirés
    expect(res.body.mission.short_description_en).toBe("English summary.")
    expect(res.body.mission.volunteer_role_en).toBe("Volunteer role")
    expect(res.body.mission.translated).toBe(true)
  })

  it("lecture publique : ?lang=en → anglais, sans lang → français", async () => {
    const en = await request(app).get(`/api/missions/${EN_SLUG}?lang=en`)
    expect(en.status).toBe(200)
    expect(en.body.mission.title).toBe("English jest-test mission")
    expect(en.body.mission.short_description).toBe("English summary.")
    expect(en.body.mission.volunteer_role).toBe("Volunteer role")
    expect(en.body.mission.translated).toBe(true)

    const fr = await request(app).get(`/api/missions/${EN_SLUG}`)
    expect(fr.body.mission.title).toBe("Mission jest-test anglais")
    expect(fr.body.mission.short_description).toBe("Résumé français.")
  })

  it("modification partielle : les champs anglais non envoyés sont conservés", async () => {
    const res = await request(app).patch(`/api/admin/missions/${id}`).set(auth()).send({ programme_en: "Programme" })
    expect(res.status).toBe(200)
    expect(res.body.mission.programme_en).toBe("Programme")
    expect(res.body.mission.title_en).toBe("English jest-test mission")
    expect(res.body.mission.short_description_en).toBe("English summary.")
  })

  it("texte anglais vidé → null, repli sur le français et translated faux", async () => {
    const res = await request(app).patch(`/api/admin/missions/${id}`).set(auth()).send({ title_en: "  " })
    expect(res.status).toBe(200)
    expect(res.body.mission.title_en).toBeNull()
    expect(res.body.mission.translated).toBe(false)

    const en = await request(app).get(`/api/missions/${EN_SLUG}?lang=en`)
    expect(en.body.mission.title).toBe("Mission jest-test anglais")
    expect(en.body.mission.translated).toBe(false)
  })

  it("description anglaise vidée → résumé anglais vidé aussi", async () => {
    const res = await request(app).patch(`/api/admin/missions/${id}`).set(auth()).send({ description_en: "" })
    expect(res.body.mission.description_en).toBeNull()
    expect(res.body.mission.short_description_en).toBeNull()
  })

  it("tarifs : libellé anglais enregistré et utilisé sur le site anglais", async () => {
    const res = await request(app).put(`/api/admin/missions/${id}/pricing`).set(auth())
      .send({ lines: [{ duration_label: "2 semaines", duration_label_en: "2 weeks", price: 900 }, { duration_label: "1 mois", price: 1200 }] })
    expect(res.status).toBe(200)

    const en = await request(app).get(`/api/missions/${EN_SLUG}?lang=en`)
    const labels = en.body.mission.pricing.map(p => p.duration_label).sort()
    expect(labels).toEqual(["1 mois", "2 weeks"]) // sans anglais → français
  })

  it("guide PDF anglais : enregistré à part du français, chacun sur son site", async () => {
    const fr = await request(app).put(`/api/admin/missions/${id}/media`).set(auth())
      .send({ pdf: { file_url: "/uploads/documents/jest-test-guide.pdf", label: "Guide", label_en: "Guide (French)" } })
    expect(fr.status).toBe(200)
    const en = await request(app).put(`/api/admin/missions/${id}/media`).set(auth())
      .send({ pdf_en: { file_url: "/uploads/documents/jest-test-guide-en.pdf", label: "Guide anglais", label_en: "Volunteer guide" } })
    expect(en.status).toBe(200)

    const rows = await prisma.media.findMany({ where: { entity_type: "mission", entity_id: id, file_type: "pdf" } })
    expect(rows.map(r => r.lang).sort()).toEqual(["en", "fr"]) // le PDF anglais n'a pas effacé le français

    const siteEn = await request(app).get(`/api/missions/${EN_SLUG}?lang=en`)
    const pdfEn = siteEn.body.mission.media.filter(m => m.file_type === "pdf")
    expect(pdfEn.map(m => m.file_url)).toEqual(["/uploads/documents/jest-test-guide-en.pdf"])
    expect(pdfEn[0].label).toBe("Volunteer guide")

    const siteFr = await request(app).get(`/api/missions/${EN_SLUG}`)
    const pdfFr = siteFr.body.mission.media.filter(m => m.file_type === "pdf")
    expect(pdfFr.map(m => m.file_url)).toEqual(["/uploads/documents/jest-test-guide.pdf"])

    // Retrait du guide anglais seul : le français reste
    await request(app).put(`/api/admin/missions/${id}/media`).set(auth()).send({ pdf_en: null })
    const left = await prisma.media.findMany({ where: { entity_type: "mission", entity_id: id, file_type: "pdf" } })
    expect(left.map(r => r.lang)).toEqual(["fr"])
  })

  it("guide PDF anglais : refusé sans guide français, retiré avec lui (le français est la référence)", async () => {
    const guideEn = { file_url: "/uploads/documents/jest-test-guide-en.pdf", label: "Guide anglais" }
    // Guide français retiré dans la même demande : l'anglais seul est refusé
    const alone = await request(app).put(`/api/admin/missions/${id}/media`).set(auth()).send({ pdf: null, pdf_en: guideEn })
    expect(alone.status).toBe(400)
    expect(alone.body.message).toMatch(/d'abord le guide en français/)

    // Avec un guide français déjà enregistré : accepté ; puis le français retiré emporte l'anglais
    await request(app).put(`/api/admin/missions/${id}/media`).set(auth()).send({ pdf: { file_url: "/uploads/documents/jest-test-guide.pdf" } })
    expect((await request(app).put(`/api/admin/missions/${id}/media`).set(auth()).send({ pdf_en: guideEn })).status).toBe(200)
    await request(app).put(`/api/admin/missions/${id}/media`).set(auth()).send({ pdf: null })
    const left = await prisma.media.count({ where: { entity_type: "mission", entity_id: id, file_type: "pdf" } })
    expect(left).toBe(0)

    // Aucun guide français en base : l'anglais seul est refusé
    const none = await request(app).put(`/api/admin/missions/${id}/media`).set(auth()).send({ pdf_en: guideEn })
    expect(none.status).toBe(400)
  })
})
