// utils/dates.js
// Dates « mois et année » des publications : affichage en français et valeur enregistrée au 1er du mois.

export const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
]

// « mars 2026 » — en UTC : la date est enregistrée à minuit UTC, sans fuseau,
// le 1er du mois ne doit pas basculer au mois précédent selon le fuseau du visiteur.
// locale : 'fr-FR' par défaut (dashboard) ; le site public passe celle de useTranslation() (« March 2026 » en 'en-GB').
export const formatMonthYear = (date, locale = 'fr-FR') =>
  new Date(date).toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })

// Valeur enregistrée : toujours le 1er du mois (« 2026-03-01 »)
export const toFirstOfMonth = (year, month) => `${year}-${String(month).padStart(2, '0')}-01`

// Mois en cours, au format enregistré
export const currentFirstOfMonth = () => {
  const now = new Date()
  return toFirstOfMonth(now.getFullYear(), now.getMonth() + 1)
}
