// i18n/paths.js
// Adresses bilingues (tâche 135) : français sans préfixe (/missions), anglais sous /en (/en/missions), mêmes adresses de pages.

export const EN_PREFIX = '/en'

// Adresses jamais traduites : dashboard, API, fichiers envoyés, images du site
const NOT_LOCALIZED = ['/admin', '/api', '/uploads', '/images']

// « /en » ou « /en/… » (mais pas « /entreprise »)
const hasEnPrefix = (pathname) => pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`)

// Langue indiquée par l'adresse
export const langFromPath = (pathname) => (hasEnPrefix(pathname) ? 'en' : 'fr')

// Adresse sans le préfixe de langue : « /en/missions » → « /missions », « /en » → « / »
export const stripLangPrefix = (pathname) =>
  hasEnPrefix(pathname) ? pathname.slice(EN_PREFIX.length) || '/' : pathname

// Adresse interne dans la langue voulue : localizePath('/missions?filter=x', 'en') → '/en/missions?filter=x'
// Les adresses externes, relatives ou non traduites sont rendues telles quelles.
export function localizePath(path, lang) {
  if (lang !== 'en' || typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path
  if (hasEnPrefix(path.split(/[?#]/)[0])) return path
  if (NOT_LOCALIZED.some(prefix => path === prefix || path.startsWith(`${prefix}/`))) return path
  // « / », « /?x » ou « /#x » : l'accueil anglais est « /en »
  return path === '/' || path.startsWith('/?') || path.startsWith('/#')
    ? `${EN_PREFIX}${path.slice(1)}`
    : `${EN_PREFIX}${path}`
}

// Page équivalente dans l'autre langue, en gardant les filtres (?…) et l'ancre (#…)
export const switchLangPath = ({ pathname, search = '', hash = '' }, targetLang) =>
  localizePath(`${stripLangPrefix(pathname)}${search}${hash}`, targetLang)
