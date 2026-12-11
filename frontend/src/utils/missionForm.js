// missionForm.js
// Formulaire mission du dashboard : valeurs de départ, étapes fixes, menu d'ancres, conversion des données chargées.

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
    { duration_label: '10 jours',   price: '1175' },
    { duration_label: '2 semaines', price: '1500' },
    { duration_label: '3 semaines', price: '2000' },
    { duration_label: '4 semaines', price: '2500' },
  ], // [{ duration_label, price }]
  // 2 photos obligatoires : position 1 = hero, position 2 = section "La mission".
  // Les flèches ▲▼ du composant suffisent pour réordonner seulement 2 photos.
  mission_photos:    [],
  // Guide du volontaire — 1 fichier max. [{ file_url, label }]
  guide_pdf:         [],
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

export const FORM_SECTIONS = [
  { label: "Infos",            id: "informations" },
  { label: "Photos",           id: "photos" },
  { label: "Présentation",     id: "presentation" },
  { label: "Programme",        id: "programme" },
  { label: "Tarifs",           id: "tarifs" },
  { label: "Logistique",       id: "logistique" },
  { label: "Comment partir",   id: "comment-partir" },
  { label: "Infos pratiques",  id: "infos-pratiques" },
]

// Mission reçue du serveur → valeurs du formulaire (programme et étapes en JSON,
// tarifs triés, 2 photos reconstituées depuis leurs champs, PDF du guide)
export function missionToFormData(mission) {
  // Parsing programme JSON
  let programme = []
  try { programme = mission.programme ? JSON.parse(mission.programme) : [] } catch { /* texte non JSON : programme laissé vide */ }

  // Parsing how_to_go — on récupère l'étape 1, en retirant le label
  // qu'on lui a préfixé à la sauvegarde (sinon il se réempile à chaque édition)
  let how_to_go_villes = ''
  try {
    const parsed = mission.how_to_go ? JSON.parse(mission.how_to_go) : []
    const step1 = parsed[0] || ''
    const prefix = `${HOW_TO_GO_STEP1_LABEL} : `
    how_to_go_villes = step1.startsWith(prefix) ? step1.slice(prefix.length) : step1
  } catch { /* texte non JSON : champ laissé vide */ }

  // Pricing trié par display_order
  const pricing = mission.pricing
    ? mission.pricing
        .sort((a, b) => a.display_order - b.display_order)
        .map(p => ({ duration_label: p.duration_label, price: String(p.price) }))
    : []

  // 2 photos reconstituées depuis les champs dédiés (plus de galerie ici)
  const mission_photos = []
  if (mission.photo_hero_url) {
    mission_photos.push({ file_url: mission.photo_hero_url, label: mission.photo_hero_alt || '' })
  }
  if (mission.photo_section_url) {
    mission_photos.push({ file_url: mission.photo_section_url, label: mission.photo_section_alt || '' })
  }

  // PDF guide du volontaire
  const pdfMedia = mission.media
    ? mission.media.find(m => m.file_type === 'pdf')
    : null
  const guide_pdf = pdfMedia
    ? [{ file_url: pdfMedia.file_url, label: pdfMedia.label || '' }]
    : []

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
  }
}
