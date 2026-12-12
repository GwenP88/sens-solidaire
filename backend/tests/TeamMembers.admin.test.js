// tests/TeamMembers.admin.test.js
// Tests d'intégration du CRUD admin Membres de l'équipe (tâche 126) — scénario commun : helpers/adminCrud.js
//
// Prérequis : base Docker démarrée et seedée — docker exec sensolidaire_backend npm test

// Premier import : refuse de continuer sans la configuration de test (base sensolidaire_test, tâche 214)
import "./setup/integrationGuard.js"
import { it, expect, afterAll } from "@jest/globals"
import request from "supertest"
import app from "../src/app.js"
import prisma from "../src/config/db.js"
import { describeAdminCrud, loginAsAdmin, TEST_MARKER } from "./helpers/adminCrud.js"

const NAME = `Membre ${TEST_MARKER}`

const cleanup = async () => {
  await prisma.teamMember.deleteMany({ where: { nom: { contains: TEST_MARKER } } })
}

afterAll(async () => {
  await prisma.$disconnect()
})

describeAdminCrud({
  label: "Membres de l'équipe",
  adminPath: "/api/admin/team-members",
  key: "member",
  validBody: () => ({ nom: NAME, role: "Bénévole test", category: "egalement" }),
  invalidBody: () => ({ nom: NAME, category: "egalement" }), // pas de rôle
  updateBody: () => ({ role: "Trésorière test", category: "bureau" }),
  checkUpdated: (member) => {
    expect(member.role).toBe("Trésorière test")
    expect(member.category).toBe("bureau")
  },
  publicList: { path: "/api/team-members", extract: (body) => body },
  cleanup,
})

// ── Version anglaise (tâche 135) : rôle et présentation en anglais ──
it("version anglaise : enregistrée, utilisée avec ?lang=en, conservée si non envoyée, vidée → français", async () => {
  const token = await loginAsAdmin()
  const auth = { Authorization: `Bearer ${token}` }
  const created = await request(app).post("/api/admin/team-members").set(auth).send({
    nom: `${NAME} anglais`, role: "Trésorière", category: "egalement", description: "Présentation.",
    role_en: "Treasurer", description_en: "About her.",
  })
  expect(created.status).toBe(201)
  expect(created.body.member.role_en).toBe("Treasurer")
  expect(created.body.member.translated).toBe(true)
  const id = created.body.member.id

  const find = (body) => body.find(m => m.id === id)
  const en = await request(app).get("/api/team-members?lang=en")
  expect(find(en.body).role).toBe("Treasurer")
  expect(find(en.body).description).toBe("About her.")
  const fr = await request(app).get("/api/team-members")
  expect(find(fr.body).role).toBe("Trésorière")

  const partial = await request(app).patch(`/api/admin/team-members/${id}`).set(auth).send({ role_en: "Co-treasurer" })
  expect(partial.body.member.role_en).toBe("Co-treasurer")
  expect(partial.body.member.description_en).toBe("About her.")

  const emptied = await request(app).patch(`/api/admin/team-members/${id}`).set(auth).send({ description_en: "" })
  expect(emptied.body.member.description_en).toBeNull()
  expect(emptied.body.member.translated).toBe(false)
  const back = await request(app).get("/api/team-members?lang=en")
  expect(find(back.body).description).toBe("Présentation.")

  await cleanup()
})
