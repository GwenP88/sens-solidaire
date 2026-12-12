// tests/Sitemap.integration.test.js
// Tests d'intégration du plan du site (GET /sitemap.xml) : contenus publiés inscrits en FR et EN,
// contenus en pause et articles renvoyant vers un autre site exclus, jamais de page du dashboard.
// Lancer : docker exec sensolidaire_backend npm run test:integration

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { describe, it, expect, beforeAll, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { TEST_MARKER } from "./helpers/adminCrud.js"
import { PUBLIC_SITE_URL } from "../src/utils/sitemap.js"

// Préfixe des adresses de page créées ici : sert au nettoyage ciblé
const PREFIX = `${TEST_MARKER}-sitemap`

// Ids créés, supprimés un par un à la fin
const created = []

const action = (code, is_active) => ({
  model: prisma.fieldAction,
  data: { slug: `${PREFIX}-action-${code}`, title: `Action ${code}`, description: "Résumé.", content: "Texte.", is_active },
})
const article = (code, is_active, external_url = null) => ({
  model: prisma.mediaPost,
  data: { slug: `${PREFIX}-article-${code}`, title: `Article ${code}`, theme: "Test", date: new Date("2026-01-15"), content: "Texte.", is_active, external_url },
})

const CAS = [
  action("publiee", true),
  action("en-pause", false),
  article("publie", true),
  article("en-pause", false),
  article("externe", true, "https://exemple.org"),
]

// Supprime les restes d'un run interrompu : seulement les adresses qui portent le préfixe de test
const cleanupLeftovers = async () => {
  await prisma.fieldAction.deleteMany({ where: { slug: { startsWith: PREFIX } } })
  await prisma.mediaPost.deleteMany({ where: { slug: { startsWith: PREFIX } } })
}

let xml

beforeAll(async () => {
  await cleanupLeftovers()
  for (const { model, data } of CAS) {
    const record = await model.create({ data })
    created.push({ model, id: record.id })
  }
  const res = await request(app).get("/sitemap.xml")
  expect(res.status).toBe(200)
  xml = res.text
})

afterAll(async () => {
  for (const { model, id } of created) {
    await model.delete({ where: { id } })
  }
  await prisma.$disconnect()
})

const loc = (path) => `<loc>${PUBLIC_SITE_URL}${path}</loc>`

describe("GET /sitemap.xml", () => {
  it("répond en XML, avec un cache d'une heure", async () => {
    const res = await request(app).get("/sitemap.xml")
    expect(res.headers["content-type"]).toMatch(/application\/xml/)
    expect(res.headers["cache-control"]).toBe("public, max-age=3600")
    expect(res.text.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
  })

  it("pages fixes en français et en anglais (accueil anglais : /en)", () => {
    expect(xml).toContain(loc("/"))
    expect(xml).toContain(loc("/en"))
    expect(xml).toContain(loc("/missions"))
    expect(xml).toContain(loc("/en/missions"))
  })

  it("action terrain et article publiés, pas encore traduits : adresse française seulement (tâche 135)", () => {
    expect(xml).toContain(loc(`/notre-impact/${PREFIX}-action-publiee`))
    expect(xml).not.toContain(loc(`/en/notre-impact/${PREFIX}-action-publiee`))
    expect(xml).toContain(loc(`/medias-et-actualites/${PREFIX}-article-publie`))
    expect(xml).not.toContain(loc(`/en/medias-et-actualites/${PREFIX}-article-publie`))
  })

  it("contenus en pause et article renvoyant vers un autre site : absents", () => {
    expect(xml).not.toContain(`${PREFIX}-action-en-pause`)
    expect(xml).not.toContain(`${PREFIX}-article-en-pause`)
    expect(xml).not.toContain(`${PREFIX}-article-externe`)
  })

  it("aucune page du dashboard", () => {
    expect(xml).not.toContain("/admin")
  })
})
