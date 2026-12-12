// tests/unit/sitemap.test.js
// Tests unitaires du plan du site (sitemap.xml) : adresses FR et EN, paires de langues, dates, domaine public.

import { describe, it, expect } from "@jest/globals"
import { buildSitemapXml, toEnglishPath, STATIC_PATHS, PUBLIC_SITE_URL } from "../../src/utils/sitemap.js"

const SITE = "https://www.sensolidaire.org"

describe("plan du site", () => {
  it("domaine public par défaut : www.sensolidaire.org (D11)", () => {
    expect(PUBLIC_SITE_URL).toBe(SITE)
  })

  it("adresse anglaise : /en devant, accueil = /en sans barre finale", () => {
    expect(toEnglishPath("/")).toBe("/en")
    expect(toEnglishPath("/missions/perou")).toBe("/en/missions/perou")
  })

  it("chaque page donne une entrée FR et une entrée EN, avec les trois paires de langues", () => {
    const xml = buildSitemapXml([{ path: "/missions/perou", lastmod: new Date("2026-12-01T10:00:00Z") }], SITE)
    expect(xml.match(/<url>/g)).toHaveLength(2)
    expect(xml).toContain(`<loc>${SITE}/missions/perou</loc>`)
    expect(xml).toContain(`<loc>${SITE}/en/missions/perou</loc>`)
    expect(xml.match(/hreflang="fr" href="https:\/\/www.sensolidaire.org\/missions\/perou"/g)).toHaveLength(2)
    expect(xml.match(/hreflang="en" href="https:\/\/www.sensolidaire.org\/en\/missions\/perou"/g)).toHaveLength(2)
    expect(xml.match(/hreflang="x-default" href="https:\/\/www.sensolidaire.org\/missions\/perou"/g)).toHaveLength(2)
    expect(xml.match(/<lastmod>2026-12-01<\/lastmod>/g)).toHaveLength(2)
  })

  it("fiche non traduite : seulement l'adresse française, sans paire de langue (tâche 135)", () => {
    const xml = buildSitemapXml([{ path: "/missions/perou", lastmod: new Date("2026-12-01T10:00:00Z"), translated: false }], SITE)
    expect(xml.match(/<url>/g)).toHaveLength(1)
    expect(xml).toContain(`<loc>${SITE}/missions/perou</loc>`)
    expect(xml).toContain("<lastmod>2026-12-01</lastmod>")
    expect(xml).not.toContain("/en/missions/perou")
    expect(xml).not.toContain("hreflang")
  })

  it("XML valide : en-tête, espaces de noms, page fixe sans date", () => {
    const xml = buildSitemapXml([{ path: "/", lastmod: null }], SITE)
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"')
    expect(xml).toContain(`<loc>${SITE}/</loc>`)
    expect(xml).toContain(`<loc>${SITE}/en</loc>`)
    expect(xml).not.toContain("<lastmod>")
  })

  it("caractères réservés du XML échappés", () => {
    const xml = buildSitemapXml([{ path: "/a&b", lastmod: null }], "https://exemple.org")
    expect(xml).toContain("https://exemple.org/a&amp;b")
    expect(xml).not.toContain("/a&b")
  })

  it("pages fixes : ni dashboard, ni page à paramètre, sans doublon", () => {
    expect(STATIC_PATHS.some(p => p.startsWith("/admin") || p.includes(":") || p.startsWith("/en"))).toBe(false)
    expect(new Set(STATIC_PATHS).size).toBe(STATIC_PATHS.length)
  })
})
