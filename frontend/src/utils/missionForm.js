// missionForm.js
// Formulaire mission du dashboard : valeurs de départ, étapes fixes (français et anglais), menu d'ancres, conversion des données chargées.

// Champs anglais saisis comme du texte (how_to_go_villes_en : étape 1 de « Comment partir »,
// reconstituée en liste d'étapes à l'enregistrement, comme le français).
const ENGLISH_TEXT_FIELDS = {
  title_en:             '',
  description_en:       '',
  volunteer_role_en:    '',
  included_en:          '',
  not_include_en:       '',
  how_to_go_villes_en:  '',
  health_info_en:       '',
  admin_info_en:        '',
  photo_hero_alt_en:    '',
  photo_section_alt_en: '',
}

// État initial du formulaire
export const EMPTY_FORM = {
  title:             '',
  country:           '',
  slug:              '',
  type:              'volontariat_individuel',  // ← seul type créable pour l'instant
  description:       '',
  volunteer_role:    '',
  programme:         [],
  included: `Hébergement
  Restauration
  Déplacements sur place
  Encadrement par nos équipes et partenaires locaux`,
  not_include: `Adhésion à l'association (25 €)
  Billets d'avion (prix à ajuster selon la destination)
  Assurance voyage
  Frais de visa
  Vaccins et frais de pharmacie`,
  // Comment partir — un seul champ modifiable : les villes
  how_to_go_villes:  '',
  helloasso_url:     '',
  ministry_url:      '',
  health_info:       '',
  admin_info:        '',
  is_active:         true,
  pricing: [
    { duration_label: '10 jours',   duration_label_en: '10 days', price: '1175' },
    { duration_label: '2 semaines', duration_label_en: '2 weeks', price: '1500' },
    { duration_label: '3 semaines', duration_label_en: '3 weeks', price: '2000' },
    { duration_label: '4 semaines', duration_label_en: '4 weeks', price: '2500' },
  ], // [{ duration_label, duration_label_en, price }]
  // 2 photos obligatoires : position 1 = hero, position 2 = section "La mission".
  // Les flèches ▲▼ du composant suffisent pour réordonner seulement 2 photos.
  mission_photos:    [],
  // Guide du volontaire — 1 fichier max. [{ file_url, label }]
  guide_pdf:         [],
  // ── Version anglaise (tâche 135) — facultative, repli sur le français champ par champ
  ...ENGLISH_TEXT_FIELDS,
  programme_en:      [],   // même structure que programme : [{ label, content }]
  guide_pdf_en:      [],   // PDF anglais facultatif, 1 fichier max.
}

// Étapes fixes "Comment partir" — seule la première est modifiable (les villes)
export const HOW_TO_GO_FIXED = [
  null,                                      // étape 1 — modifiable (villes)
  "Nous contacter par mail à contact@sensolidaires.org",
  "Réserver vos billets d'avion et nous les envoyer",
  "Payer les frais de mission, adhérer à l'association (25 €)",
  "Signer les termes d'engagement",
  "Recevoir les conseils pratiques de préparation",
  "Recevoir votre fiche mission à remplir à votre retour",
]

export const HOW_TO_GO_STEP1_LABEL = "Comparer et vérifier les vols"

// Mêmes étapes en anglais (how_to_go_en) : seule la première dépend de la mission
export const HOW_TO_GO_FIXED_EN = [
  null,
  "Contact us by email at contact@sensolidaires.org",
  "Book your flights and send us your tickets",
  "Pay the mission fees and join the association (€25)",
  "Sign the terms of commitment",
  "Receive practical advice to prepare your departure",
  "Receive your mission form to fill in on your return",
]

export const HOW_TO_GO_STEP1_LABEL_EN = "Compare and check flights"

// Étape 1 saisie (villes) → liste complète des 7 étapes, en JSON comme en base
export const buildHowToGo = (villes, lang = 'fr') => {
  const fixed = lang === 'en' ? HOW_TO_GO_FIXED_EN : HOW_TO_GO_FIXED
  const label = lang === 'en' ? HOW_TO_GO_STEP1_LABEL_EN : HOW_TO_GO_STEP1_LABEL
  return JSON.stringify(fixed.map((step, i) => (i === 0 ? `${label} : ${villes}` : step)))
}

// Liste d'étapes enregistrée → villes de l'étape 1, sans le libellé ajouté à l'enregistrement
// (sinon il se réempilerait à chaque modification)
const parseHowToGoVilles = (json, label) => {
  try {
    const step1 = (json ? JSON.parse(json) : [])[0] || ''
    const prefix = `${label} : `
    return step1.startsWith(prefix) ? step1.slice(prefix.length) : step1
  } catch { return '' /* texte non JSON : champ laissé vide */ }
}

// Programme enregistré en JSON → lignes du formulaire
const parseProgramme = (json) => {
  try { return json ? JSON.parse(json) : [] } catch { return [] /* texte non JSON : programme laissé vide */ }
}

export const FORM_SECTIONS = [
  { label: "Infos",            id: "informations" },
  { label: "Photos",           id: "photos" },
  { label: "Présentation",     id: "presentation" },
  { label: "Programme",        id: "programme" },
  { label: "Tarifs",           id: "tarifs" },
  { label: "Logistique",       id: "logistique" },
  { label: "Comment partir",   id: "comment-partir" },
  { label: "Infos pratiques",  id: "infos-pratiques" },
  { label: "Anglais",          id: "version-anglaise" },
]

// Mission reçue du serveur → valeurs du formulaire (programme et étapes en JSON,
// tarifs triés, 2 photos reconstituées depuis leurs champs, PDF du guide)
export function missionToFormData(mission) {
  const programme = parseProgramme(mission.programme)
  const how_to_go_villes = parseHowToGoVilles(mission.how_to_go, HOW_TO_GO_STEP1_LABEL)

  // Pricing trié par display_order
  const pricing = mission.pricing
    ? mission.pricing
        .sort((a, b) => a.display_order - b.display_order)
        .map(p => ({ duration_label: p.duration_label, duration_label_en: p.duration_label_en || '', price: String(p.price) }))
    : []

  // 2 photos reconstituées depuis les champs dédiés (plus de galerie ici)
  const mission_photos = []
  if (mission.photo_hero_url) {
    mission_photos.push({ file_url: mission.photo_hero_url, label: mission.photo_hero_alt || '' })
  }
  if (mission.photo_section_url) {
    mission_photos.push({ file_url: mission.photo_section_url, label: mission.photo_section_alt || '' })
  }

  // PDF guide du volontaire : version française et version anglaise facultative (lang 'en')
  const findPdf = (isEnglish) => {
    const pdf = (mission.media || []).find(m => m.file_type === 'pdf' && (m.lang === 'en') === isEnglish)
    return pdf ? [{ file_url: pdf.file_url, label: pdf.label || '' }] : []
  }
  const guide_pdf = findPdf(false)
  const guide_pdf_en = findPdf(true)

  return {
    title:             mission.title             || '',
    country:           mission.country           || '',
    slug:              mission.slug              || '',
    type:              mission.type              || '',
    description:       mission.description       || '',
    volunteer_role:    mission.volunteer_role    || '',
    programme,
    included:          mission.included          || '',
    not_include:       mission.not_include       || '',
    how_to_go_villes,
    helloasso_url:     mission.helloasso_url     || '',
    ministry_url:      mission.ministry_url      || '',
    health_info:       mission.health_info       || '',
    admin_info:        mission.admin_info        || '',
    is_active:         mission.is_active         ?? true,
    pricing,
    mission_photos,
    guide_pdf,
    // Version anglaise
    ...Object.fromEntries(Object.keys(ENGLISH_TEXT_FIELDS).map(key => [key, mission[key] || ''])),
    how_to_go_villes_en: parseHowToGoVilles(mission.how_to_go_en, HOW_TO_GO_STEP1_LABEL_EN),
    programme_en: parseProgramme(mission.programme_en),
    guide_pdf_en,
  }
}
