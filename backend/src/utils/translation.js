// utils/translation.js
// Version anglaise des contenus (tâche 135) : fiche « traduite » ou non, choix de la langue d'un champ, champs anglais reçus du dashboard.

import { countryNameEn } from './countries.js'

// ── LANGUES ──────────────────────────────────────────────────────────────

export const LANGUAGES = ['fr', 'en']

// ?lang=en → 'en' ; toute autre valeur (ou rien) → français, la langue d'origine des contenus.
export const langFromQuery = (value) => (value === 'en' ? 'en' : 'fr')

const isFilled = (value) => typeof value === 'string' && value.trim() !== ''

// Plain object seulement : les Date et les Decimal de Prisma ne sont pas des contenus à parcourir.
const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype

// ── FICHE TRADUITE ───────────────────────────────────────────────────────
// Champs principaux : titre, description courte, description, texte. Une fiche est traduite quand
// chacun de ceux qu'elle remplit en français a sa version anglaise. Les autres champs (rôle du
// volontaire, infos pratiques, légendes…) se replient sur le français un par un, sans bloquer.
// Règle commune à tous les contenus : seuls comptent les champs qui ont une colonne anglaise.

export const MAIN_FIELDS = ['title', 'short_description', 'description', 'content']

export const isTranslated = (record) => MAIN_FIELDS.every((field) => {
  const enKey = `${field}_en`
  if (!(enKey in record)) return true          // pas de colonne anglaise pour ce champ
  if (!isFilled(record[field])) return true    // rien à traduire
  return isFilled(record[enKey])
})

// Un objet porte une version anglaise s'il a au moins une colonne `<champ>_en`.
const hasEnglishColumns = (record) => Object.keys(record).some((key) => key.endsWith('_en'))

// ── DOCUMENTS (PDF) ──────────────────────────────────────────────────────
// Media.lang : 'en' = document anglais. Site français : jamais de document anglais.
// Site anglais : le document anglais s'il existe pour ce contenu et ce type de fichier,
// sinon le document français (le site affiche « (in French) »). Les photos ne dépendent pas de la langue.

const isMedia = (item) => isPlainObject(item) && 'file_type' in item && 'lang' in item
const DOCUMENT_TYPES = ['pdf', 'document']

export const filterMediaByLang = (items, lang) => {
  if (lang !== 'en') return items.filter((m) => m.lang !== 'en')
  const groupKey = (m) => `${m.entity_type}:${m.entity_id}:${m.file_type}`
  const withEnglish = new Set(
    items.filter((m) => DOCUMENT_TYPES.includes(m.file_type) && m.lang === 'en').map(groupKey),
  )
  return items.filter((m) =>
    !DOCUMENT_TYPES.includes(m.file_type) || m.lang === 'en' || !withEnglish.has(groupKey(m)),
  )
}

// ── NOMS DE PAYS ─────────────────────────────────────────────────────────
// Champs qui contiennent un nom de pays en français (mission, lieu, pays d'une action terrain,
// délégation, destination d'un rapport). Site anglais : le nom anglais est AJOUTÉ à côté
// (`country_en`…) sans remplacer la valeur enregistrée, qui sert aux filtres et aux adresses (?pays=Kenya).

export const COUNTRY_FIELDS = ['country', 'pays', 'destination']

const addCountryNamesEn = (out, record) => {
  for (const field of COUNTRY_FIELDS) {
    const enKey = `${field}_en`
    if (typeof record[field] === 'string' && !(enKey in record)) out[enKey] = countryNameEn(record[field])
  }
}

// ── RÉPONSE PUBLIQUE ─────────────────────────────────────────────────────
// Parcourt la réponse : chaque contenu reçoit `translated` ; en anglais, chaque champ prend sa version
// anglaise si elle est enregistrée (repli sur le français sinon). Les colonnes `_en` restent dans la
// réponse (le site anglais s'en sert pour signaler un document en français).

export const localizeContent = (value, lang, { filterMedia = true } = {}) => {
  if (Array.isArray(value)) {
    const list = filterMedia && value.some(isMedia) ? filterMediaByLang(value, lang) : value
    return list.map((item) => localizeContent(item, lang, { filterMedia }))
  }
  if (!isPlainObject(value)) return value

  const out = {}
  for (const [key, child] of Object.entries(value)) out[key] = localizeContent(child, lang, { filterMedia })
  if (lang === 'en') addCountryNamesEn(out, value)
  if (!hasEnglishColumns(value)) return out

  out.translated = isTranslated(value)
  if (lang === 'en') {
    for (const key of Object.keys(value)) {
      if (!key.endsWith('_en')) continue
      const base = key.slice(0, -3)
      // Texte anglais rempli, ou valeur calculée sur le texte anglais (ex. temps de lecture)
      const english = value[key]
      if (base in value && (isFilled(english) || typeof english === 'number')) out[base] = english
    }
  }
  return out
}

// ── CHAMPS ANGLAIS REÇUS DU DASHBOARD ────────────────────────────────────
// Seuls les champs présents dans la requête sont repris (une modification partielle n'efface rien).
// Texte vide → null : le champ redevient « non traduit » et se replie sur le français.

export const englishFields = (body, fields) => {
  const data = {}
  for (const field of fields) {
    if (!(field in (body ?? {}))) continue
    const value = body[field]
    if (value === null || value === undefined) data[field] = null
    else if (typeof value === 'string') data[field] = value.trim() === '' ? null : value.trim()
  }
  return data
}

// Langue d'un témoignage ou d'un document : 'fr' par défaut, 'en' seulement si demandé explicitement.
export const contentLanguage = (value) => (value === 'en' ? 'en' : 'fr')
