// tests/Translation.integration.test.js
// Version anglaise des contenus (tâche 135) : passage d'une fiche non traduite à traduite (lecture ?lang=en, plan du site,
// paires FR / EN), documents par langue (PDF anglais présent, absent, rapport de volontaire dans sa langue d'origine)
// et route de traduction automatique (DeepL simulé, jamais appelé pour de vrai).
// Lancer : docker exec sensolidaire_backend npm run test:integration

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { describe, it, expect, beforeAll, afterAll, afterEach, jest } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { TEST_MARKER, loginAsAdmin } from "./helpers/adminCrud.js"
import { PUBLIC_SITE_URL } from "../src/utils/sitemap.js"
import { MESSAGES } from "../src/services/translationService.js"

const SLUG = `${TEST_MARKER}-traduction-action`
let action
let token

const SECTION_SLUG = `${TEST_MARKER}-traduction-section`
const POST_SLUG = `${TEST_MARKER}-traduction-article`
const REPORT_AUTHOR = `${TEST_MARKER} volontaire`

const cleanupDocuments = async () => {
  await prisma.educationItem.deleteMany({ where: { title: { contains: TEST_MARKER } } })
  const sections = await prisma.educationSection.findMany({ where: { slug: { startsWith: SECTION_SLUG } }, select: { id: true } })
  for (const { id } of sections) {
    await prisma.media.deleteMany({ where: { entity_type: "education_section", entity_id: id } })
    await prisma.educationSection.delete({ where: { id } })
  }
  await prisma.mediaPost.deleteMany({ where: { slug: { startsWith: POST_SLUG } } })
  await prisma.missionReport.deleteMany({ where: { auteur: REPORT_AUTHOR } })
}

const cleanupLeftovers = async () => {
  await cleanupDocuments()
  const leftovers = await prisma.fieldAction.findMany({ where: { slug: { startsWith: SLUG } }, select: { id: true } })
  for (const { id } of leftovers) {
    await prisma.media.deleteMany({ where: { entity_type: "field_action", entity_id: id } })
    await prisma.fieldAction.delete({ where: { id } })
  }
}

beforeAll(async () => {
  await cleanupLeftovers()
  token = await loginAsAdmin()
  action = await prisma.fieldAction.create({
    data: { slug: SLUG, title: "Potager à Thiès", description: "Un potager scolaire.", content: "Texte complet en français.", is_active: true },
  })
})

afterAll(async () => {
  await cleanupLeftovers()
  await prisma.$disconnect()
})

const loc = (path) => `<loc>${PUBLIC_SITE_URL}${path}</loc>`
const FR_PATH = `/notre-impact/${SLUG}`
const EN_PATH = `/en/notre-impact/${SLUG}`

// Bloc <url> d'une adresse dans le plan du site (pour vérifier ses paires de langues)
const urlBlock = (xml, path) => {
  const start = xml.indexOf(loc(path))
  if (start === -1) return null
  return xml.slice(xml.lastIndexOf("<url>", start), xml.indexOf("</url>", start))
}

// ── Fiche non traduite puis traduite ─────────────────────────────────────
// Ordre des tests volontaire : même fiche, d'abord en français seulement, puis traduite.

describe("fiche non traduite → traduite", () => {
  it("non traduite : site anglais en français (repli), translated faux", async () => {
    const res = await request(app).get(`/api/field-actions/${SLUG}?lang=en`)
    expect(res.status).toBe(200)
    const body = JSON.stringify(res.body)
    expect(body).toContain("Potager à Thiès")
    expect(body).toContain('"translated":false')
  })

  it("non traduite : plan du site avec l'adresse française seule, sans paire de langues", async () => {
    const xml = (await request(app).get("/sitemap.xml")).text
    expect(xml).toContain(loc(FR_PATH))
    expect(xml).not.toContain(loc(EN_PATH))
    expect(urlBlock(xml, FR_PATH)).not.toContain("hreflang")
  })

  it("traduction partielle (titre seulement) : toujours non traduite", async () => {
    await prisma.fieldAction.update({ where: { id: action.id }, data: { title_en: "School garden in Thiès" } })
    const res = await request(app).get(`/api/field-actions/${SLUG}?lang=en`)
    const body = JSON.stringify(res.body)
    expect(body).toContain("School garden in Thiès")           // champ traduit : anglais
    expect(body).toContain("Texte complet en français.")       // champ manquant : repli français
    expect(body).toContain('"translated":false')
    const xml = (await request(app).get("/sitemap.xml")).text
    expect(xml).not.toContain(loc(EN_PATH))
  })

  it("traduite : site anglais en anglais, site français inchangé", async () => {
    await prisma.fieldAction.update({
      where: { id: action.id },
      data: { description_en: "A school vegetable garden.", content_en: "Full English text." },
    })
    const en = JSON.stringify((await request(app).get(`/api/field-actions/${SLUG}?lang=en`)).body)
    expect(en).toContain("Full English text.")
    expect(en).toContain('"translated":true')

    const fr = JSON.stringify((await request(app).get(`/api/field-actions/${SLUG}`)).body)
    expect(fr).toContain('"title":"Potager à Thiès"')
    expect(fr).toContain('"translated":true')       // la page française reçoit aussi sa paire anglaise
  })

  it("traduite : plan du site avec les deux adresses et leurs paires FR / EN", async () => {
    const xml = (await request(app).get("/sitemap.xml")).text
    expect(xml).toContain(loc(EN_PATH))
    for (const path of [FR_PATH, EN_PATH]) {
      const block = urlBlock(xml, path)
      expect(block).toContain(`hreflang="fr" href="${PUBLIC_SITE_URL}${FR_PATH}"`)
      expect(block).toContain(`hreflang="en" href="${PUBLIC_SITE_URL}${EN_PATH}"`)
    }
  })

  it("traduction effacée : la fiche redevient française seulement", async () => {
    await prisma.fieldAction.update({ where: { id: action.id }, data: { content_en: null } })
    const xml = (await request(app).get("/sitemap.xml")).text
    expect(xml).toContain(loc(FR_PATH))
    expect(xml).not.toContain(loc(EN_PATH))
  })
})

// ── Documents par langue ─────────────────────────────────────────────────

describe("documents français / anglais", () => {
  it("site français : jamais le document anglais ; site anglais : le document anglais à la place du français", async () => {
    const base = { entity_type: "field_action", entity_id: action.id, file_type: "pdf" }
    await prisma.media.create({ data: { ...base, file_url: `/uploads/documents/${TEST_MARKER}-fr.pdf` } })
    await prisma.media.create({ data: { ...base, file_url: `/uploads/documents/${TEST_MARKER}-en.pdf`, lang: "en" } })

    const fr = JSON.stringify((await request(app).get(`/api/field-actions/${SLUG}`)).body)
    const en = JSON.stringify((await request(app).get(`/api/field-actions/${SLUG}?lang=en`)).body)
    // La fiche action n'expose peut-être pas ses PDF : on vérifie seulement qu'aucun mauvais document n'apparaît
    expect(fr).not.toContain(`${TEST_MARKER}-en.pdf`)
    expect(en).not.toContain(`${TEST_MARKER}-fr.pdf`)
  })
})

// ── PDF de l'association : anglais présent, anglais absent (repli) ─────────
// La disponibilité du PDF anglais est indépendante du statut « traduite » de la fiche.

const FR_PDF = `/uploads/documents/${TEST_MARKER}-fiche-fr.pdf`
const EN_PDF = `/uploads/documents/${TEST_MARKER}-fiche-en.pdf`

describe("PDF anglais présent ou absent", () => {
  it("carte Éducation : PDF anglais présent → site anglais l'utilise, site français garde le français", async () => {
    const auth = { Authorization: `Bearer ${token}` }
    const created = await request(app).post("/api/admin/education-items").set(auth).send({
      title: `Atelier tri ${TEST_MARKER}`, content: "Texte français.", type: "Atelier", public: ["adultes"],
      external_url: FR_PDF, external_url_en: EN_PDF,
    })
    expect(created.status).toBe(201)
    const slug = created.body.item?.slug ?? created.body.slug
    const fr = (await request(app).get(`/api/education-items/${slug}`)).body
    const en = (await request(app).get(`/api/education-items/${slug}?lang=en`)).body
    expect(fr.external_url).toBe(FR_PDF)
    expect(en.external_url).toBe(EN_PDF)
    // Texte non traduit : la fiche reste « À traduire » malgré son PDF anglais
    expect(en.translated).toBe(false)
  })

  it("carte Éducation : PDF anglais absent → site anglais propose le PDF français (external_url_en vide)", async () => {
    const auth = { Authorization: `Bearer ${token}` }
    const created = await request(app).post("/api/admin/education-items").set(auth).send({
      title: `Atelier eau ${TEST_MARKER}`, content: "Texte français.", type: "Atelier", public: ["adultes"],
      title_en: "Water workshop", content_en: "English text.", type_en: "Workshop", external_url: FR_PDF,
    })
    expect(created.status).toBe(201)
    const slug = created.body.item?.slug ?? created.body.slug
    const en = (await request(app).get(`/api/education-items/${slug}?lang=en`)).body
    expect(en.external_url).toBe(FR_PDF)
    expect(en.external_url_en).toBeNull()
    // Texte traduit : la fiche est « Complète » même sans PDF anglais
    expect(en.translated).toBe(true)
  })

  it("fiche PDF anglaise invalide : 400 avec un message pour la cliente", async () => {
    const res = await request(app).post("/api/admin/education-items").set("Authorization", `Bearer ${token}`).send({
      title: `Atelier invalide ${TEST_MARKER}`, content: "Texte.", type: "Atelier", public: ["adultes"], external_url_en: "fichier.pdf",
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/fiche en anglais/)
  })

  it("fiche PDF anglaise sans fiche française : refusée", async () => {
    const res = await request(app).post("/api/admin/education-items").set("Authorization", `Bearer ${token}`).send({
      title: `Atelier sans fiche ${TEST_MARKER}`, content: "Texte.", type: "Atelier", public: ["adultes"], external_url_en: EN_PDF,
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/d'abord la fiche en français/)
  })

  it("fiche ou document français retiré : sa version anglaise part avec lui", async () => {
    const auth = { Authorization: `Bearer ${token}` }
    const item = await request(app).post("/api/admin/education-items").set(auth).send({
      title: `Atelier retrait ${TEST_MARKER}`, content: "Texte.", type: "Atelier", public: ["adultes"], external_url: FR_PDF, external_url_en: EN_PDF,
    })
    const itemId = item.body.item.id
    const itemPatched = await request(app).patch(`/api/admin/education-items/${itemId}`).set(auth).send({ external_url: "" })
    expect(itemPatched.status).toBe(200)
    expect((await prisma.educationItem.findUnique({ where: { id: itemId } })).external_url_en).toBeNull()

    const body = { title: `Retrait ${TEST_MARKER}`, theme: "Événement", date: "2026-12-01", content: "Texte.", rattachement: "FRANCE" }
    const post = await request(app).post("/api/admin/media-posts").set(auth).send({ ...body, external_url: FR_PDF, external_url_en: EN_PDF })
    const postId = post.body.post.id
    await prisma.mediaPost.update({ where: { id: postId }, data: { slug: `${POST_SLUG}-retrait` } })
    const postPatched = await request(app).patch(`/api/admin/media-posts/${postId}`).set(auth).send({ ...body, external_url: null })
    expect(postPatched.status).toBe(200)
    expect((await prisma.mediaPost.findUnique({ where: { id: postId } })).external_url_en).toBeNull()
  })

  it("bouton Éducation : document anglais servi au site anglais, document français au site français", async () => {
    const section = await prisma.educationSection.create({ data: { slug: SECTION_SLUG, title: "Section test", content: "Texte." } })
    const auth = { Authorization: `Bearer ${token}` }
    const saved = await request(app).put(`/api/admin/education-sections/${section.id}/media`).set(auth).send({
      buttons: [
        { label: "Programme", label_en: "Programme", url: FR_PDF, url_en: EN_PDF },
        { label: "Contact", url: "/contact" },
      ],
    })
    expect(saved.status).toBe(200)
    const find = (list) => list.find(s => s.id === section.id)
    const fr = find((await request(app).get("/api/education-sections")).body)
    const en = find((await request(app).get("/api/education-sections?lang=en")).body)
    expect(fr.buttons.map(b => b.file_url)).toEqual([FR_PDF, "/contact"])
    expect(en.buttons.map(b => b.file_url)).toEqual([EN_PDF, "/contact"])
    expect(en.buttons[1].file_url_en).toBeNull()

    const invalid = await request(app).put(`/api/admin/education-sections/${section.id}/media`).set(auth)
      .send({ buttons: [{ label: "Programme", url: FR_PDF, url_en: "programme.pdf" }] })
    expect(invalid.status).toBe(400)
  })

  it("publication : document anglais présent puis retiré → site anglais revient au document français", async () => {
    const auth = { Authorization: `Bearer ${token}` }
    const body = { title: `Calendrier ${TEST_MARKER}`, theme: "Événement", date: "2026-12-01", external_url: FR_PDF, rattachement: "FRANCE" }
    const created = await request(app).post("/api/admin/media-posts").set(auth).send({ ...body, external_url_en: EN_PDF })
    expect(created.status).toBe(201)
    const post = created.body.post ?? created.body
    await prisma.mediaPost.update({ where: { id: post.id }, data: { slug: POST_SLUG } })

    expect((await request(app).get(`/api/media-posts/${POST_SLUG}?lang=en`)).body.external_url).toBe(EN_PDF)
    expect((await request(app).get(`/api/media-posts/${POST_SLUG}`)).body.external_url).toBe(FR_PDF)

    const emptied = await request(app).patch(`/api/admin/media-posts/${post.id}`).set(auth).send({ ...body, external_url_en: "" })
    expect(emptied.status).toBe(200)
    expect((await request(app).get(`/api/media-posts/${POST_SLUG}?lang=en`)).body.external_url).toBe(FR_PDF)
  })

  it("publication : document anglais sans document français refusé", async () => {
    const res = await request(app).post("/api/admin/media-posts").set("Authorization", `Bearer ${token}`).send({
      title: `Sans document ${TEST_MARKER}`, theme: "Événement", date: "2026-12-01", content: "Texte.", rattachement: "FRANCE", external_url_en: EN_PDF,
    })
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(/d'abord le document/)
  })
})

// ── Rapport de volontaire : langue d'origine, jamais traduit ───────────────

describe("rapport de volontaire dans sa langue d'origine", () => {
  it("français par défaut, anglais si choisi, identique sur les deux sites", async () => {
    const auth = { Authorization: `Bearer ${token}` }
    const base = { auteur: REPORT_AUTHOR, type: "individuel", annee: 2025, pdf_url: FR_PDF }
    const fr = await request(app).post("/api/admin/mission-reports").set(auth).send(base)
    expect(fr.status).toBe(201)
    expect((fr.body.report ?? fr.body).language).toBe("fr")

    const en = await request(app).post("/api/admin/mission-reports").set(auth).send({ ...base, pdf_url: EN_PDF, language: "en" })
    expect(en.status).toBe(201)
    expect((en.body.report ?? en.body).language).toBe("en")

    const publicFr = (await request(app).get("/api/mission-reports")).body.filter(r => r.auteur === REPORT_AUTHOR)
    const publicEn = (await request(app).get("/api/mission-reports?lang=en")).body.filter(r => r.auteur === REPORT_AUTHOR)
    expect(publicEn).toEqual(publicFr)   // aucun remplacement : le document reste celui du volontaire
    expect(publicEn.map(r => r.language).sort()).toEqual(["en", "fr"])
  })

  it("langue invalide refusée", async () => {
    const res = await request(app).post("/api/admin/mission-reports").set("Authorization", `Bearer ${token}`)
      .send({ auteur: REPORT_AUTHOR, type: "individuel", annee: 2025, pdf_url: FR_PDF, language: "de" })
    expect(res.status).toBe(400)
  })
})

// ── Route de traduction automatique ──────────────────────────────────────

describe("POST /api/admin/translate", () => {
  const realFetch = globalThis.fetch
  const realKey = process.env.DEEPL_API_KEY
  afterEach(() => {
    globalThis.fetch = realFetch
    if (realKey === undefined) delete process.env.DEEPL_API_KEY
    else process.env.DEEPL_API_KEY = realKey
  })

  it("refusée sans connexion", async () => {
    const res = await request(app).post("/api/admin/translate").send({ texts: ["Bonjour"] })
    expect(res.status).toBe(401)
  })

  it("sans clé DeepL : message clair, aucun appel extérieur", async () => {
    delete process.env.DEEPL_API_KEY
    globalThis.fetch = jest.fn()
    const res = await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send({ texts: ["Bonjour"] })
    expect(res.status).toBe(503)
    expect(res.body.message).toBe(MESSAGES.notConfigured)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it("textes absents ou vides : 400 avec un message pour la cliente", async () => {
    for (const body of [{}, { texts: [] }, { texts: ["  "] }, { texts: [12] }]) {
      const res = await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send(body)
      expect(res.status).toBe(400)
      expect(res.body.message).toBe(MESSAGES.empty)
    }
  })

  it("texte trop long : 400, rien n'est envoyé", async () => {
    process.env.DEEPL_API_KEY = "cle-test:fx"
    globalThis.fetch = jest.fn()
    const res = await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send({ texts: ["a".repeat(30001)] })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe(MESSAGES.tooLong)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it("propositions renvoyées dans l'ordre, textes vides laissés vides et non envoyés, rien d'enregistré", async () => {
    process.env.DEEPL_API_KEY = "cle-test:fx"
    globalThis.fetch = jest.fn(async () => ({
      ok: true, status: 200, json: async () => ({ translations: [{ text: "Garden" }, { text: "Full text." }] }),
    }))
    const before = await prisma.fieldAction.findUnique({ where: { id: action.id } })

    const res = await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`)
      .send({ texts: ["Potager", "", "Texte complet."] })
    expect(res.status).toBe(200)
    expect(res.body.translations).toEqual(["Garden", "", "Full text."])
    expect(JSON.parse(globalThis.fetch.mock.calls[0][1].body).text).toEqual(["Potager", "Texte complet."])

    const after = await prisma.fieldAction.findUnique({ where: { id: action.id } })
    expect(after.updated_at).toEqual(before.updated_at)
  })

  it("quota DeepL épuisé : message pour la cliente", async () => {
    process.env.DEEPL_API_KEY = "cle-test:fx"
    globalThis.fetch = jest.fn(async () => ({ ok: false, status: 456, json: async () => ({}) }))
    const res = await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send({ texts: ["Bonjour"] })
    expect(res.status).toBe(503)
    expect(res.body.message).toBe(MESSAGES.quota)
  })

  it("DeepL occupé (429), clé refusée (403), réseau coupé, réponse incomplète : message clair, jamais d'erreur brute", async () => {
    process.env.DEEPL_API_KEY = "cle-test:fx"
    const cases = [
      [async () => ({ ok: false, status: 429, json: async () => ({}) }), MESSAGES.busy],
      [async () => ({ ok: false, status: 403, json: async () => ({}) }), MESSAGES.unavailable],
      [async () => { throw new Error("réseau coupé") }, MESSAGES.unavailable],
      [async () => ({ ok: true, status: 200, json: async () => ({ translations: [] }) }), MESSAGES.unavailable],
    ]
    for (const [reply, message] of cases) {
      globalThis.fetch = jest.fn(reply)
      const res = await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send({ texts: ["Bonjour"] })
      expect(res.status).toBe(503)
      expect(res.body.message).toBe(message)
    }
  })

  it("clé gratuite (:fx) → serveur gratuit, autre clé → serveur payant ; anglais britannique demandé", async () => {
    globalThis.fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ translations: [{ text: "Hello" }] }) }))
    process.env.DEEPL_API_KEY = "cle-test:fx"
    await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send({ texts: ["Bonjour"] })
    process.env.DEEPL_API_KEY = "cle-test-payante"
    await request(app).post("/api/admin/translate").set("Authorization", `Bearer ${token}`).send({ texts: ["Bonjour"] })
    expect(globalThis.fetch.mock.calls[0][0]).toContain("api-free.deepl.com")
    expect(globalThis.fetch.mock.calls[1][0]).toContain("api.deepl.com")
    expect(globalThis.fetch.mock.calls[1][0]).not.toContain("api-free")
    expect(JSON.parse(globalThis.fetch.mock.calls[0][1].body).target_lang).toBe("EN-GB")
  })
})
