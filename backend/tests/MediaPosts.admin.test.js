// tests/MediaPosts.admin.test.js
// Tests d'intégration du CRUD admin Médias & actualités (tâche 126) — scénario commun : helpers/adminCrud.js
//
// Prérequis : base Docker démarrée et seedée — docker exec sensolidaire_backend npm test

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { it, expect, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { describeAdminCrud, loginAsAdmin, TEST_MARKER } from "./helpers/adminCrud.js"

const TITLE = `Article ${TEST_MARKER}`
const THEME = `Thème ${TEST_MARKER}` // thème dédié : n'apparaît dans les suggestions que le temps du test

// Supprime uniquement les publications de test (et leurs médias liés, table polymorphe sans FK)
const cleanup = async () => {
  const posts = await prisma.mediaPost.findMany({ where: { title: { contains: TEST_MARKER } }, select: { id: true } })
  const ids = posts.map(p => p.id)
  if (ids.length === 0) return
  await prisma.media.deleteMany({ where: { entity_type: "media_post", entity_id: { in: ids } } })
  await prisma.mediaPost.deleteMany({ where: { id: { in: ids } } })
}

afterAll(async () => {
  await prisma.$disconnect()
})

describeAdminCrud({
  label: "Médias & actualités",
  adminPath: "/api/admin/media-posts",
  key: "post",
  validBody: () => ({ title: TITLE, theme: THEME, date: "2026-01-15", content: "Texte de l'article de test." }),
  // Ni texte ni lien : la carte ne mènerait nulle part → refus
  invalidBody: () => ({ title: TITLE, theme: THEME, date: "2026-01-15" }),
  updateBody: () => ({ title: `${TITLE} modifié`, author: "Équipe test" }),
  checkUpdated: (post) => {
    expect(post.title).toBe(`${TITLE} modifié`)
    expect(post.author).toBe("Équipe test")
  },
  publicList: { path: "/api/media-posts", extract: (body) => body },
  cleanup,
  extraTests: ({ token, created }) => {
    it("article en pause → sa page publique répond 404", async () => {
      const res = await request(app).get(`/api/media-posts/${created().slug}`)
      expect(res.status).toBe(404)
    })

    // ── Vidéos YouTube du carrousel (tâche 123) ──
    it("vidéo qui n'est pas un lien YouTube → 400", async () => {
      const res = await request(app)
        .put(`/api/admin/media-posts/${created().id}/media`)
        .set("Authorization", `Bearer ${token()}`)
        .send({ images: [], videos: [{ file_url: "https://vimeo.com/123456" }] })
      expect(res.status).toBe(400)
    })

    it("vidéo YouTube valide → enregistrée et renvoyée au formulaire", async () => {
      const url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      const res = await request(app)
        .put(`/api/admin/media-posts/${created().id}/media`)
        .set("Authorization", `Bearer ${token()}`)
        .send({ images: [], videos: [{ file_url: url, label: "Vidéo de test" }] })
      expect(res.status).toBe(200)

      const check = await request(app).get(`/api/admin/media-posts/${created().id}`).set("Authorization", `Bearer ${token()}`)
      expect(check.body.post.videos.map(v => v.file_url)).toEqual([url])
    })
  },
})

// ── Rattachement France / Suisse (tâche 172D) ──
it("rattachement : enregistré, refusé s'il est inconnu, conservé si non envoyé", async () => {
  const token = await loginAsAdmin()
  const created = await request(app).post("/api/admin/media-posts").set("Authorization", `Bearer ${token}`)
    .send({ title: `${TITLE} rattachement`, theme: THEME, date: "2026-01-15", content: "Texte.", rattachement: "COMMUN" })
  expect(created.status).toBe(201)
  expect(created.body.post.rattachement).toBe("COMMUN")
  const id = created.body.post.id

  const refused = await request(app).patch(`/api/admin/media-posts/${id}`).set("Authorization", `Bearer ${token}`)
    .send({ rattachement: "ALLEMAGNE" })
  expect(refused.status).toBe(400)

  const kept = await request(app).patch(`/api/admin/media-posts/${id}`).set("Authorization", `Bearer ${token}`)
    .send({ author: "Équipe test" })
  expect(kept.status).toBe(200)
  expect(kept.body.post.rattachement).toBe("COMMUN")

  await cleanup()
})

// ── Version anglaise (tâche 135) : titre et texte, valeurs calculées (résumé, chapô, temps de lecture) ──
it("version anglaise : enregistrée, chapô / résumé / temps de lecture anglais avec ?lang=en, vidée → français", async () => {
  const token = await loginAsAdmin()
  const auth = { Authorization: `Bearer ${token}` }
  const created = await request(app).post("/api/admin/media-posts").set(auth).send({
    title: `${TITLE} anglais`, theme: THEME, date: "2026-01-15",
    content: "Chapô français.---Corps français de l'article.",
    title_en: "English article", content_en: "English lead.---English body of the article.",
  })
  expect(created.status).toBe(201)
  expect(created.body.post.title_en).toBe("English article")
  expect(created.body.post.translated).toBe(true)
  const { id, slug } = created.body.post

  const en = await request(app).get(`/api/media-posts/${slug}?lang=en`)
  expect(en.status).toBe(200)
  expect(en.body.title).toBe("English article")
  expect(en.body.lead).toBe("English lead.")
  expect(en.body.content).toBe("English body of the article.")
  expect(en.body.short_description).toBe("English lead.")
  expect(en.body.read_time).toBe(1)
  expect(en.body.translated).toBe(true)

  const fr = await request(app).get(`/api/media-posts/${slug}`)
  expect(fr.body.title).toBe(`${TITLE} anglais`)
  expect(fr.body.lead).toBe("Chapô français.")
  expect(fr.body.content).toBe("Corps français de l'article.")

  // Carte de la liste publique : résumé anglais
  const list = await request(app).get("/api/media-posts?lang=en")
  expect(list.body.find(p => p.id === id).short_description).toBe("English lead.")

  // Modification partielle : le texte anglais non envoyé est conservé
  const partial = await request(app).patch(`/api/admin/media-posts/${id}`).set(auth).send({ author: "Équipe test" })
  expect(partial.body.post.content_en).toBe("English lead.---English body of the article.")

  // Texte anglais vidé → null, repli sur le français
  const emptied = await request(app).patch(`/api/admin/media-posts/${id}`).set(auth).send({ content_en: "" })
  expect(emptied.body.post.content_en).toBeNull()
  expect(emptied.body.post.translated).toBe(false)
  const back = await request(app).get(`/api/media-posts/${slug}?lang=en`)
  expect(back.body.lead).toBe("Chapô français.")
  expect(back.body.short_description).toBe("Chapô français.")
  expect(back.body.translated).toBe(false)

  await cleanup()
})
