// utils/countryLabel.js
// Nom de pays affiché (tâche 135) : anglais sur le site anglais (`country_en`, ajouté par le serveur), sinon le nom enregistré.

// countryLabel(mission, lang) → « Peru » sur /en/…, « Pérou » sinon
// field : champ qui contient le pays ('country' par défaut, 'pays' pour une délégation, 'destination' pour un rapport)
// Une simple chaîne est renvoyée telle quelle (pas de nom anglais connu côté site).
export const countryLabel = (record, lang, field = 'country') => {
  if (!record) return ''
  if (typeof record === 'string') return record
  const name = record[field] ?? ''
  const english = record[`${field}_en`]
  return lang === 'en' && english ? english : name
}

// Pays d'une action terrain : [{ country, country_en }] → « Senegal, Kenya »
export const countriesLabel = (countries, lang) =>
  (countries ?? []).map(c => countryLabel(c, lang)).filter(Boolean).join(', ')

// Option de filtre : la valeur reste le nom français enregistré (filtre, adresse ?pays=Kenya), seul le libellé change
export const countryOption = (record, lang, field = 'country') =>
  record?.[field] ? { value: record[field], label: countryLabel(record, lang, field) } : null
