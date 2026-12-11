// tests/PagesPays.integration.test.js
// Tests d'intégration du filtre des pages /france et /suisse (tâche 172E) : ?rattachement= sur les trois listes publiques.
//
// Crée pour chaque contenu (actions terrain, articles, sections Éducation) un enregistrement par
// rattachement (FRANCE, SUISSE, COMMUN, non renseigné), reconnaissable au marqueur, puis les supprime
// un par un par leur id. Lancer : docker exec sensolidaire_backend npm run test:integration

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { describe, it, expect, beforeAll, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { TEST_MARKER } from "./helpers/adminCrud.js"

// Préfixe des adresses de page créées ici : sert au nettoyage ciblé
const PREFIX = `${TEST_MARKER}-pays`

// Un enregistrement par valeur possible (null = « À renseigner » dans le dashboard)
const CAS = [
  { code: "france", rattachement: "FRANCE" },
  { code: "suisse", rattachement: "SUISSE" },
  { code: "commun", rattachement: "COMMUN" },
  { code: "vide", rattachement: null },
]

// ── LES TROIS CONTENUS CONCERNÉS ─────────────────────────────────────────
// model : délégué Prisma ; path : liste publique ; extract : tableau dans la réponse ; data : champs obligatoires
const CONTENUS = [
  {
    label: "Actions terrain",
    model: prisma.fieldAction,
    path: "/api/field-actions",
    extract: (body) => body,
    data: (slug) => ({ slug, title: `Action ${slug}`, description: "Résumé.", content: "Texte." }),
  },
  {
    label: "Articles",
    model: prisma.mediaPost,
    path: "/api/media-posts",
    extract: (body) => body,
    data: (slug) => ({ slug, title: `Article ${slug}`, theme: "Test", date: new Date("2026-01-15"), content: "Texte." }),
  },
  {
    label: "Sections Éducation",
    model: prisma.educationSection,
    path: "/api/education-sections",
    extract: (body) => body,
    data: (slug) => ({ slug, title: `Section ${slug}`, content: "Texte." }),
  },
]

// Ids créés, supprimés un par un à la fin
const created = []

// Supprime les restes d'un run interrompu : seulement les adresses qui portent le préfixe de test
const cleanupLeftovers = async () => {
  for (const c of CONTENUS) {
    await c.model.deleteMany({ where: { slug: { startsWith: PREFIX } } })
  }
}

beforeAll(async () => {
  await cleanupLeftovers()
  for (const c of CONTENUS) {
    for (const cas of CAS) {
      const slug = `${PREFIX}-${c.path.split("/").pop()}-${cas.code}`
      const record = await c.model.create({ data: { ...c.data(slug), rattachement: cas.rattachement } })
      created.push({ model: c.model, id: record.id })
    }
  }
})

afterAll(async () => {
  for (const { model, id } of created) {
    await model.delete({ where: { id } })
  }
  await prisma.$disconnect()
})

// Adresses de nos enregistrements de test présentes dans la réponse, triées
const ourSlugs = (items) =>
  items.map((i) => i.slug).filter((s) => s.startsWith(PREFIX)).map((s) => s.split("-").pop()).sort()

describe.each(CONTENUS)("$label : filtre des pages pays", ({ path, extract }) => {
  it("sans filtre : tous les contenus, rattachés ou non (pages générales inchangées)", async () => {
    const res = await request(app).get(path)
    expect(res.status).toBe(200)
    expect(ourSlugs(extract(res.body))).toEqual(["commun", "france", "suisse", "vide"])
  })

  it("FRANCE : contenus France et communs seulement", async () => {
    const res = await request(app).get(`${path}?rattachement=FRANCE`)
    expect(res.status).toBe(200)
    expect(ourSlugs(extract(res.body))).toEqual(["commun", "france"])
  })

  it("SUISSE : contenus Suisse et communs seulement", async () => {
    const res = await request(app).get(`${path}?rattachement=SUISSE`)
    expect(res.status).toBe(200)
    expect(ourSlugs(extract(res.body))).toEqual(["commun", "suisse"])
  })

  it.each(["ITALIE", "COMMUN", "france", ""])("valeur refusée « %s » → 400", async (valeur) => {
    const res = await request(app).get(`${path}?rattachement=${valeur}`)
    expect(res.status).toBe(400)
    expect(res.body.error).toBe(true)
  })
})
