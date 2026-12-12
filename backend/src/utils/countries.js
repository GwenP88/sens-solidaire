// ── COUNTRIES ─────────────────────────────────────────────────────────────
// Liste des pays en français + leur code ISO 3166-1 alpha-2 (ex: Kenya → KE).
// Sert à peupler le <datalist> du champ pays et à déduire automatiquement
// flag_code sans jamais le demander à la cliente.

import countries from 'i18n-iso-countries'
import frLocale from 'i18n-iso-countries/langs/fr.json' with { type: 'json' }
import enLocale from 'i18n-iso-countries/langs/en.json' with { type: 'json' }

countries.registerLocale(frLocale)
countries.registerLocale(enLocale) // noms anglais du site public anglais (tâche 135)

// Entrées personnalisées — pas des pays officiels (îles, régions), mais
// utilisées comme "pays" dans certaines missions. Rattachées au code ISO
// du pays réel, pour que le drapeau (flag_code) reste cohérent.
const CUSTOM_ENTRIES = {
  Sumatra: 'ID', // île d'Indonésie
}

// { "Kenya": "KE", "Sénégal": "SN", ..., "Sumatra": "ID" } — pays ISO + entrées perso
const COUNTRY_NAME_TO_CODE = {
  ...(countries.getNames('fr', { select: 'official' })
    ? Object.fromEntries(
        Object.entries(countries.getNames('fr')).map(([code, name]) => [name, code])
      )
    : {}),
  ...CUSTOM_ENTRIES,
}

// Liste triée des noms de pays — pour peupler le <datalist> côté front
// Tri à la française : sans localeCompare, « Égypte » se retrouvait après « Zimbabwe »
export const getAllCountryNames = () => Object.keys(COUNTRY_NAME_TO_CODE).sort((a, b) => a.localeCompare(b, 'fr'))

// Retrouve le code ISO à partir du nom exact du pays (tel que choisi dans le
// <datalist>) — retourne null si le nom ne correspond à rien de connu
export const getCountryCode = (name) => (COUNTRY_NAME_TO_CODE[name] || null)?.toLowerCase() ?? null

// ── NOM ANGLAIS (tâche 135) ──────────────────────────────────────────────
// Le site anglais affiche les pays en anglais ; la base garde le nom français (filtres, adresses).
// Entrées personnalisées : nom anglais imposé (sinon Sumatra deviendrait « Indonesia »).
const CUSTOM_NAMES_EN = {
  Sumatra: 'Sumatra',
}

// Noms anglais corrigés par code ISO, quelle que soit l'orthographe enregistrée :
// la liste ISO écrit « Cote d'Ivoire » sans accent, l'usage anglais garde l'accent
const CUSTOM_CODES_EN = {
  CI: "Côte d'Ivoire",
}

// Comparaison tolérante : casse, accents, tirets et apostrophes ignorés (« senegal », « sri-lanka »).
const normalizeName = (name) => name
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[-'’]/g, ' ').replace(/\s+/g, ' ').trim()

const NORMALIZED_NAME_TO_NAME = Object.fromEntries(
  Object.keys(COUNTRY_NAME_TO_CODE).map((name) => [normalizeName(name), name])
)

// « Sénégal » → « Senegal », « Pérou » → « Peru » ; nom inconnu → nom d'origine (jamais de texte vide)
export const countryNameEn = (name) => {
  if (typeof name !== 'string' || name.trim() === '') return name
  const known = COUNTRY_NAME_TO_CODE[name] ? name : NORMALIZED_NAME_TO_NAME[normalizeName(name)]
  if (!known) return name
  const code = COUNTRY_NAME_TO_CODE[known]
  return CUSTOM_NAMES_EN[known] ?? CUSTOM_CODES_EN[code] ?? countries.getName(code, 'en') ?? name
}
