// i18n/contentLanguage.js
// Contenus enregistrés dans le dashboard (tâche 135) : texte resté en français sur le site anglais, documents en français.

// Attribut lang d'un bloc de contenu : « fr » sur le site anglais tant que la fiche n'est pas traduite
// (translated absent = non traduite), rien sinon (le bloc hérite de la langue de la page).
export const contentLangAttr = (lang, record) =>
  (lang === 'en' && !record?.translated ? 'fr' : undefined)

// Document (PDF) proposé en français sur le site anglais : le lien le signale (« in French »).
export const isFrenchDocument = (lang, doc) => lang === 'en' && Boolean(doc) && doc.lang !== 'en'

// Document importé (PDF envoyé depuis l'ordinateur ou adresse en .pdf), par opposition à un lien vers une page
export const isDocumentUrl = (url) =>
  typeof url === 'string' && (url.startsWith('/uploads/documents/') || /\.pdf($|[?#])/i.test(url))

// Document d'association rangé dans une colonne (external_url, url, file_url…) avec sa version anglaise
// facultative dans la colonne « _en » : sur le site anglais, sans version anglaise, c'est le PDF français.
export const isFrenchFile = (lang, record, field) =>
  lang === 'en' && isDocumentUrl(record?.[field]) && !record?.[`${field}_en`]

// Rapport de volontaire (jamais traduit) : clé de la mention à afficher selon sa langue d'origine,
// « PDF in French » sur le site anglais, « PDF en anglais » sur le site français, rien sinon.
export const documentLanguageKey = (lang, docLanguage = 'fr') => {
  if (lang === 'en' && docLanguage !== 'en') return 'common.inFrench'
  if (lang !== 'en' && docLanguage === 'en') return 'common.inEnglish'
  return null
}
