// tests/unit/rattachement.test.js
// Tests unitaires du rattachement pays : valeurs enregistrées (172D) et filtre des pages /france et /suisse (172E).

import { describe, it, expect } from "@jest/globals"
import {
  isValidRattachement,
  toRattachement,
  isValidPagePays,
  rattachementWhere,
} from "../../src/utils/rattachement.js"

// ── ENREGISTREMENT (172D) ─────────────────────────────────────────────────
describe("isValidRattachement", () => {
  it("accepte les trois valeurs de l'enum", () => {
    expect(isValidRattachement("FRANCE")).toBe(true)
    expect(isValidRattachement("SUISSE")).toBe(true)
    expect(isValidRattachement("COMMUN")).toBe(true)
  })

  it("accepte une valeur vide (contenu pas encore renseigné)", () => {
    expect(isValidRattachement(null)).toBe(true)
    expect(isValidRattachement(undefined)).toBe(true)
    expect(isValidRattachement("")).toBe(true)
  })

  it("refuse une valeur inconnue ou en minuscules", () => {
    expect(isValidRattachement("ITALIE")).toBe(false)
    expect(isValidRattachement("france")).toBe(false)
  })
})

describe("toRattachement", () => {
  it("garde une valeur valide", () => {
    expect(toRattachement("SUISSE")).toBe("SUISSE")
  })

  it("transforme une valeur vide en null (Prisma refuse '' pour un enum)", () => {
    expect(toRattachement("")).toBeNull()
    expect(toRattachement(undefined)).toBeNull()
  })
})

// ── PAGES PAYS (172E) ─────────────────────────────────────────────────────
describe("isValidPagePays", () => {
  it("accepte FRANCE et SUISSE", () => {
    expect(isValidPagePays("FRANCE")).toBe(true)
    expect(isValidPagePays("SUISSE")).toBe(true)
  })

  it("refuse COMMUN : il n'a pas de page à lui", () => {
    expect(isValidPagePays("COMMUN")).toBe(false)
  })

  it("refuse une valeur vide, inconnue ou en minuscules", () => {
    expect(isValidPagePays(undefined)).toBe(false)
    expect(isValidPagePays("")).toBe(false)
    expect(isValidPagePays("ITALIE")).toBe(false)
    expect(isValidPagePays("france")).toBe(false)
  })
})

describe("rattachementWhere", () => {
  it("France : contenus FRANCE et COMMUN", () => {
    expect(rattachementWhere("FRANCE")).toEqual({ rattachement: { in: ["FRANCE", "COMMUN"] } })
  })

  it("Suisse : contenus SUISSE et COMMUN", () => {
    expect(rattachementWhere("SUISSE")).toEqual({ rattachement: { in: ["SUISSE", "COMMUN"] } })
  })
})
