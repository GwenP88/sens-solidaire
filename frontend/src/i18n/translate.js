// i18n/translate.js
// Traduction des textes fixes du site public (tâche 135) : recherche d'une clé dans le dictionnaire de la langue, repli sur le français.

import fr from './fr'
import en from './en'
// Textes propres à chaque page (i18n/pages/), rangés sous « page » : t('page.home.heroTitle')
import { pagesFor } from './pages'

// ── LANGUES ──────────────────────────────────────────────────────────────
// Le français est la langue de référence : tout texte absent du dictionnaire anglais s'affiche en français.
export const DEFAULT_LANG = 'fr'
export const LANGUAGES = ['fr', 'en']

// Code régional pour les dates et les nombres (anglais britannique, décision 75)
export const LOCALES = { fr: 'fr-FR', en: 'en-GB' }

const DICTIONARIES = {
  fr: { ...fr, page: pagesFor('fr') },
  en: { ...en, page: pagesFor('en') },
}

// ── RECHERCHE D'UNE CLÉ ──────────────────────────────────────────────────
// « footer.legal.cookies » → dictionnaire.footer.legal.cookies (undefined si un maillon manque)
const lookup = (dictionary, key) =>
  key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dictionary)

// Remplace les {variables} du texte : translate('fr', 'testimonialForm.quoteLabel', { count: 12 })
const interpolate = (text, vars) =>
  text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] ?? match))

// ── TRADUCTION ───────────────────────────────────────────────────────────
// Ordre de recherche : langue demandée, puis français, puis la clé elle-même
// (une clé affichée telle quelle signale un oubli, visible en recette, sans faire planter la page).
export function translate(lang, key, vars = {}) {
  const dictionary = DICTIONARIES[lang] ?? DICTIONARIES[DEFAULT_LANG]
  const text = lookup(dictionary, key) ?? lookup(DICTIONARIES[DEFAULT_LANG], key)
  return typeof text === 'string' ? interpolate(text, vars) : key
}
