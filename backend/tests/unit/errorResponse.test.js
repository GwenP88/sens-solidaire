// tests/unit/errorResponse.test.js
// Tests unitaires de la réponse d'erreur : messages de saisie conservés en production, erreurs 500 masquées (tâche 190).

import { describe, it, expect } from "@jest/globals"
import { buildErrorResponse, GENERIC_SERVER_ERROR } from "../../src/utils/errorResponse.js"

// Fabrique une erreur comme celles lancées par les services ou traduites par prismaErrors.js
const makeError = (message, status, code) => Object.assign(new Error(message), { status, code })

describe("buildErrorResponse — en production", () => {
  it("conserve le message d'une erreur de saisie (400)", () => {
    const { status, body } = buildErrorResponse(makeError("Le titre est obligatoire.", 400), true)
    expect(status).toBe(400)
    expect(body).toEqual({ error: true, message: "Le titre est obligatoire.", status: 400 })
  })

  it("conserve le message et le code d'un doublon traduit depuis Prisma (409)", () => {
    const err = makeError("Cette valeur est déjà utilisée par un autre élément.", 409, "P2002")
    const { status, body } = buildErrorResponse(err, true)
    expect(status).toBe(409)
    expect(body.message).toBe("Cette valeur est déjà utilisée par un autre élément.")
    expect(body.code).toBe("P2002")
  })

  it("masque le message et le code d'une erreur serveur (500 par défaut)", () => {
    const err = makeError("connect ECONNREFUSED 127.0.0.1:5432", undefined, "ECONNREFUSED")
    const { status, body } = buildErrorResponse(err, true)
    expect(status).toBe(500)
    expect(body.message).toBe(GENERIC_SERVER_ERROR)
    expect(body).not.toHaveProperty("code")
  })
})

describe("buildErrorResponse — en développement", () => {
  it("affiche le vrai message et le code d'une erreur serveur, pour déboguer", () => {
    const err = makeError("connect ECONNREFUSED 127.0.0.1:5432", 500, "ECONNREFUSED")
    const { body } = buildErrorResponse(err, false)
    expect(body.message).toBe("connect ECONNREFUSED 127.0.0.1:5432")
    expect(body.code).toBe("ECONNREFUSED")
  })
})
