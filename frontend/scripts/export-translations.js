// scripts/export-translations.js
// Exporte les textes fixes du site (français / anglais côte à côte, page par page) en Markdown, pour la relecture de la cliente.
// Lancer depuis la racine du dépôt :
//   docker exec sensolidaire_frontend node scripts/export-translations.js > docs/relecture-traductions.md

import process from 'node:process'
import { createServer } from 'vite'

// Pages dans l'ordre du site : fichier de textes → titre lisible et adresse
const PAGES = [
  ['home', 'Accueil', '/'],
  ['missions', 'Nos missions', '/missions'],
  ['missionDetail', "Détail d'une mission", '/missions/…'],
  ['location', "Détail d'un lieu partenaire", '/lieux/…'],
  ['filters', 'Filtres (missions, témoignages, actions, articles)', ''],
  ['testimonials', 'Témoignages', '/temoignages'],
  ['impact', "Notre impact et détail d'une action", '/notre-impact'],
  ['odds', 'Objectifs de développement durable', '/notre-impact, /education-sensibilisation, accueil'],
  ['education', 'Éducation & sensibilisation', '/education-sensibilisation'],
  ['mediaPage', 'Médias & actualités', '/medias-et-actualites'],
  ['country', 'Pages France et Suisse', '/france, /suisse'],
  ['about', 'À propos', '/a-propos'],
  ['team', 'Notre équipe', '/equipe'],
  ['support', 'Nous soutenir', '/soutenir'],
  ['reports', "Rapports d'activité", '/rapports-activite'],
  ['contact', 'Contact', '/contact'],
  ['legalNotice', 'Mentions légales', '/mentions-legales'],
  ['privacy', 'Politique de confidentialité', '/confidentialite'],
  ['cookiesPolicy', 'Politique de cookies', '/cookies'],
]

// Textes communs (fr.js / en.js) : menu, pied de page, formulaires, bandeau cookies…
const COMMON = [
  ['nav', 'Menu'],
  ['footer', 'Pied de page'],
  ['common', 'Éléments communs'],
  ['seo', 'Titre et description par défaut (Google)'],
  ['cookies', 'Bandeau des cookies'],
  ['stats', 'Chiffres clés'],
  ['media', 'Articles (cartes et fenêtre)'],
  ['forms', 'Formulaires (messages communs)'],
  ['contactForm', 'Formulaire de contact'],
  ['testimonialForm', 'Formulaire de témoignage'],
  ['notFound', 'Page introuvable'],
]

// Liste à plat des textes d'un dictionnaire : [['clé', 'texte'], …]
const flatten = (node, prefix = '') => Object.entries(node ?? {}).flatMap(([key, value]) =>
  typeof value === 'string' ? [[`${prefix}${key}`, value]] : flatten(value, `${prefix}${key}.`))

// Une cellule de tableau Markdown : barres verticales et retours à la ligne neutralisés
const cell = (text) => (text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

const table = (fr, en) => {
  const enByKey = new Map(flatten(en))
  return [
    '| Français | English |',
    '|---|---|',
    ...flatten(fr).map(([key, text]) => `| ${cell(text)} | ${cell(enByKey.get(key))} |`),
  ].join('\n')
}

// Vite charge les fichiers comme le site (imports sans extension), sans démarrer de serveur web.
// configFile: false : n'ouvre pas le canal de rechargement du serveur de développement (port 5173 déjà pris)
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
try {
  const { PAGE_TEXTS } = await vite.ssrLoadModule('/src/i18n/pages/index.js')
  const { default: fr } = await vite.ssrLoadModule('/src/i18n/fr.js')
  const { default: en } = await vite.ssrLoadModule('/src/i18n/en.js')

  const out = [
    '# Relecture des traductions du site (français / anglais)',
    '',
    `Document généré le ${new Date().toLocaleDateString('fr-FR')} à partir des fichiers de traduction du site (\`frontend/scripts/export-translations.js\`). Il est régénéré après chaque correction : ne pas le modifier directement.`,
    '',
    "**Pour la relecture** : chaque tableau montre un texte du site en français et sa traduction anglaise (anglais britannique). Notez vos corrections en commentaire ou dans une copie de ce document, avec le nom de la page : elles seront reportées dans le site, puis le document sera régénéré. Les textes saisis dans le dashboard (missions, articles, équipe…) ne figurent pas ici : ils seront traduits fiche par fiche dans le dashboard.",
    '',
    '## Pages du site',
    '',
  ]
  for (const [name, title, path] of PAGES) {
    const texts = PAGE_TEXTS[name]
    if (!texts) continue
    out.push(`### ${title}${path ? ` (\`${path}\`)` : ''}`, '', table(texts.fr, texts.en), '')
  }
  out.push('## Textes communs à toutes les pages', '')
  for (const [key, title] of COMMON) {
    if (!fr[key]) continue
    out.push(`### ${title}`, '', table(fr[key], en[key]), '')
  }
  process.stdout.write(out.join('\n'))
} finally {
  await vite.close()
}
