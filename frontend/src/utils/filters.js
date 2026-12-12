// filters.js
// Filtres partagés entre plusieurs pages
// Organisation : 1) listes de données brutes (FILTERS_*) — utilisées par FilterChips ou comme source
//                2) configs prêtes pour FilterSelect (FILTER_CONFIG_*) — dérivées des listes ci-dessus
//                3) traduction des libellés pour le site public (tâche 135)
// Langue : `label` / `placeholder` restent en français (utilisés tels quels par le dashboard) ;
// `labelKey` / `placeholderKey` donnent la clé du texte traduit (i18n/pages/filters.js),
// appliquée par translateFilters() / translateFilterConfig() dans les pages publiques.

// ════════════════════════════════════════════════════════════════
// 1. LISTES DE DONNÉES BRUTES
// ════════════════════════════════════════════════════════════════

// ── Pays ──
// Plus de liste figée (tâche 170) : les pays proposés sont DÉRIVÉS des données
// réellement publiées (actions terrain, témoignages, rapports, missions).
// → un pays n'apparaît que s'il a au moins un résultat, et un nouveau pays
//   saisi dans le dashboard apparaît tout seul.
//
// buildCountryOptions(names, { lowercaseValue, lang })
//   names : tableau de noms de pays (doublons, vides et casse différente tolérés), ou de paires
//           { value, label } (site anglais, tâche 135 : value = nom français enregistré, label = nom
//           affiché, voir countryOption() dans utils/countryLabel.js)
//   lowercaseValue : true → value en minuscules (page Témoignages : ?destination=kenya)
//   lang : langue du tri alphabétique ('fr' par défaut)
//   retourne [{ value, label }] trié par ordre alphabétique du libellé
export const buildCountryOptions = (names, { lowercaseValue = false, lang = 'fr' } = {}) => {
  const byKey = new Map() // clé en minuscules → 1 seule entrée pour "Kenya" et "kenya"
  names.forEach(item => {
    const name = (typeof item === 'string' ? item : item?.value)?.trim()
    if (!name) return
    const label = (typeof item === 'string' ? name : item.label?.trim()) || name
    const key = name.toLowerCase()
    if (!byKey.has(key)) byKey.set(key, { name, label })
  })
  return [...byKey.entries()]
    .sort(([, a], [, b]) => a.label.localeCompare(b.label, lang))
    .map(([key, { name, label }]) => ({ value: lowercaseValue ? key : name, label }))
}

// ── Type de mission ──
export const FILTERS_MISSION_TYPE = [
  { label: "Toutes", value: null, labelKey: 'page.filters.missionType.all' },
  { label: "Volontariat individuel", value: "individuel", labelKey: 'page.filters.missionType.individual' },
  { label: "Service civique", value: "service_civique", labelKey: 'page.filters.missionType.civicService' },
  { label: "Groupe jeunes", value: "groupe_jeunes", labelKey: 'page.filters.missionType.youthGroup' },
  { label: "Congé de solidarité", value: "conge_solidaire", labelKey: 'page.filters.missionType.volunteerLeave' },
]

// ── Public cible — page Éducation & Sensibilisation ──
export const FILTERS_EDUCATION_PUBLIC = [
  { label: "Tous", value: null },
  { label: "Maternelle & Primaire", value: "primaire" },
  { label: "Collège & Lycée", value: "college_lycee" },
  { label: "Adultes & Étudiants", value: "adultes" },
]

// ── Publics d'une section de la page Éducation (cases à cocher du dashboard, tâche 172A) ──
// Plus détaillés que ceux des cartes (FILTERS_EDUCATION_PUBLIC).
// ⚠️ Mêmes codes que SECTION_AUDIENCES (backend/src/services/educationSectionService.js)
export const SECTION_AUDIENCE_OPTIONS = [
  { label: "École maternelle", value: "maternelle" },
  { label: "École élémentaire", value: "elementaire" },
  { label: "Collège", value: "college" },
  { label: "Lycée", value: "lycee" },
  { label: "Adultes", value: "adultes" },
]

// ── Catégories ODD — page Notre Impact (FilterChips) ──
// Mapping ODD → catégorie géré séparément dans utils/odds.js (ODD_TO_CATEGORY)
// Les `value` doivent correspondre EXACTEMENT aux valeurs de ODD_TO_CATEGORY.
export const FILTERS_ACTION_TAGS = [
  { label: "Tous les thèmes", value: null, labelKey: 'page.filters.actionTags.all' },
  { label: "Biodiversité", value: "Biodiversité", labelKey: 'page.filters.actionTags.biodiversity' },
  { label: "Solidarité", value: "Solidarité", labelKey: 'page.filters.actionTags.solidarity' },
  { label: "Alimentation", value: "Alimentation", labelKey: 'page.filters.actionTags.food' },
  { label: "Santé", value: "Santé", labelKey: 'page.filters.actionTags.health' },
  { label: "Éducation", value: "Éducation", labelKey: 'page.filters.actionTags.education' },
  { label: "Égalité", value: "Egalité", labelKey: 'page.filters.actionTags.equality' },
  { label: "Développement", value: "Développement", labelKey: 'page.filters.actionTags.development' },
  { label: "Coopération", value: "Coopération", labelKey: 'page.filters.actionTags.cooperation' },
  { label: "Environnement", value: "Environnement", labelKey: 'page.filters.actionTags.environment' },
]

// ── Thème — page Médias & Actualités ──
export const FILTERS_MEDIA_THEME = [
  { label: "Tous les thèmes", value: null, labelKey: 'page.filters.mediaTheme.all' },
  { label: "Newsletter", value: "Newsletter", labelKey: 'page.filters.mediaTheme.newsletter' },
  { label: "Revue de presse", value: "Revue de presse", labelKey: 'page.filters.mediaTheme.pressReview' },
  { label: "Interview & radio", value: "Interview & radio", labelKey: 'page.filters.mediaTheme.interviewRadio' },
  { label: "Vie de l'association", value: "Vie de l'association", labelKey: 'page.filters.mediaTheme.associationLife' },
  { label: "Éducation & sensibilisation", value: "Éducation & sensibilisation", labelKey: 'page.filters.mediaTheme.educationAwareness' },
  { value: 'Événement', label: 'Événement', labelKey: 'page.filters.mediaTheme.event' },
  { value: 'Ils parlent de nous', label: 'Ils parlent de nous', labelKey: 'page.filters.mediaTheme.inTheNews' },
]


// ════════════════════════════════════════════════════════════════
// 2. CONFIGS POUR FilterSelect
// Format attendu par le composant : { key, placeholder, options: [{ value, label }], condition? }
// ════════════════════════════════════════════════════════════════

// ── Filtre pays réutilisable ──
// countryOptions : résultat de buildCountryOptions() — calculé par la page à partir de ses données
// Utilisable par n'importe quelle page ayant besoin d'un filtre pays via FilterSelect (ex: Impact)
export const getFilterConfigCountry = (countryOptions) => [
  {
    key: 'country',
    placeholder: 'Tous les pays',
    placeholderKey: 'page.filters.placeholders.allCountries',
    options: countryOptions,
  },
]

// ── Filtres — page Témoignages ──
// 4 filtres combinés : vue (témoignages/rapports), type de mission, destination, année
// destinationOptions : buildCountryOptions(..., { lowercaseValue: true })
export const getFilterConfigTemoignages = (destinationOptions) => [
  {
    key: 'vue',
    placeholder: 'Tous les types',
    placeholderKey: 'page.filters.placeholders.allTypes',
    options: [
      { value: 'temoignages', label: 'Témoignages', labelKey: 'page.filters.view.testimonials' },
      { value: 'rapports', label: 'Rapports de mission', labelKey: 'page.filters.view.missionReports' },
    ]
  },
  {
    key: 'type',
    placeholder: 'Toutes les missions',
    placeholderKey: 'page.filters.placeholders.allMissions',
    options: FILTERS_MISSION_TYPE.filter(f => f.value !== null).map(f => ({ value: f.value, label: f.label, labelKey: f.labelKey })),
  },
  {
    key: 'destination',
    placeholder: 'Toutes les destinations',
    placeholderKey: 'page.filters.placeholders.allDestinations',
    options: destinationOptions,
  },
  {
    key: 'annee',
    placeholder: 'Toutes les années',
    placeholderKey: 'page.filters.placeholders.allYears',
    options: [2026, 2025, 2024, 2023, 2022, 2021, 2020].map(a => ({ value: String(a), label: String(a) })),
  },
]

// ── Filtres — page Médias & Actualités ──
// 2 filtres combinés : thème, année
export const FILTER_CONFIG_MEDIAS = [
  {
    key: 'theme',
    placeholder: 'Tous les thèmes',
    placeholderKey: 'page.filters.placeholders.allThemes',
    options: FILTERS_MEDIA_THEME.filter(f => f.value !== null).map(f => ({ value: f.value, label: f.label, labelKey: f.labelKey })),
  },
  {
    key: 'annee',
    placeholder: 'Toutes les années',
    placeholderKey: 'page.filters.placeholders.allYears',
    options: [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2017, 2016, 2013]
      .map(a => ({ value: String(a), label: String(a) })),
  },
]


// ════════════════════════════════════════════════════════════════
// 3. TRADUCTION DES LIBELLÉS (site public, tâche 135)
// t : fonction de useTranslation(). Les `value` ne changent jamais (adresse, filtrage, API) :
// seuls les libellés affichés sont traduits. Sans clé (ex. pays, années), le libellé est gardé tel quel.
// ════════════════════════════════════════════════════════════════

// Liste de puces ou d'options : translateFilters(FILTERS_MISSION_TYPE, t)
export const translateFilters = (filters, t) =>
  filters.map(f => (f.labelKey ? { ...f, label: t(f.labelKey) } : f))

// Config FilterSelect : texte « Tous… » et options traduits — translateFilterConfig(FILTER_CONFIG_MEDIAS, t)
export const translateFilterConfig = (config, t) =>
  config.map(filter => ({
    ...filter,
    placeholder: filter.placeholderKey ? t(filter.placeholderKey) : filter.placeholder,
    options: translateFilters(filter.options, t),
  }))
