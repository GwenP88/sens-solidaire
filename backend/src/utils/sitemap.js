// utils/sitemap.js
// Plan du site pour les moteurs de recherche (sitemap.xml) : adresses FR et EN, paires de langues (hreflang), domaine public www.

// ── Domaine public de référence (D11) ────────────────────────────────────────
// Même valeur que le frontend (frontend/src/hooks/useSEO.js, SITE_URL) : plan du site, adresses de référence
// et paires de langues doivent pointer sur la même adresse.
export const PUBLIC_SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://www.sensolidaire.org').replace(/\/+$/, '')

// Préfixe des pages anglaises (tâche 135) : /missions → /en/missions, / → /en
export const EN_PREFIX = '/en'

// ── Pages fixes du site public ───────────────────────────────────────────────
// Reprend les routes de frontend/src/App.jsx (publicRoutes), sans les pages à adresse variable (:slug),
// ajoutées depuis la base. Une route ajoutée ou retirée dans App.jsx doit l'être ici aussi
// (et dans la liste du serveur web de production : deploy/nginx/site.conf).
export const STATIC_PATHS = [
  '/',
  '/missions',
  '/temoignages',
  '/contact',
  '/soutenir',
  '/rapports-activite',
  '/a-propos',
  '/equipe',
  '/notre-impact',
  '/medias-et-actualites',
  '/education-sensibilisation',
  '/france',
  '/suisse',
  '/mentions-legales',
  '/confidentialite',
  '/cookies',
]

// Adresse anglaise d'une page française : / → /en, /missions → /en/missions
export const toEnglishPath = (path) => (path === '/' ? EN_PREFIX : `${EN_PREFIX}${path}`)

// Caractères réservés du XML (& < > " ') : un slug n'en contient pas, mais le domaine vient d'une variable
const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

// Date de dernière modification au format attendu (AAAA-MM-JJ) ; absente si inconnue
const toW3cDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : null)

// ── Construction du XML ──────────────────────────────────────────────────────
// pages : [{ path: '/missions/perou', lastmod: Date | null, translated: boolean }] — adresses françaises.
// Page traduite : deux entrées (FR puis EN), chacune déclarant les deux versions et x-default (français),
// comme les balises hreflang posées dans la page par useSEO.
// Fiche non traduite (translated: false, tâche 135, choix du 12 décembre) : seulement l'entrée française,
// sans paire de langue ; sa page anglaise reste consultable mais n'est pas référencée (noindex).
export function buildSitemapXml(pages, siteUrl = PUBLIC_SITE_URL) {
  const entries = pages.flatMap(({ path, lastmod, translated = true }) => {
    const fr = `${siteUrl}${path}`
    const en = `${siteUrl}${toEnglishPath(path)}`
    const date = toW3cDate(lastmod)
    const dateLine = date ? [`    <lastmod>${date}</lastmod>`] : []

    if (!translated) {
      return [['  <url>', `    <loc>${escapeXml(fr)}</loc>`, ...dateLine, '  </url>'].join('\n')]
    }

    const alternates = [
      `    <xhtml:link rel="alternate" hreflang="fr" href="${escapeXml(fr)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(en)}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(fr)}"/>`,
    ].join('\n')

    return [fr, en].map(loc => [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      ...dateLine,
      alternates,
      '  </url>',
    ].join('\n'))
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}
