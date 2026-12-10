// utils/confirmMessage.js
// Textes des modales de confirmation du dashboard (pause, réactivation, suppression), réunis en un seul endroit.

// ── TYPES DE CONTENU ────────────────────────────────────────────────────────
// what : fin de la 1re ligne (« Masquer la mission ») · subject : sujet de la phrase de conséquence
// pronoun : complément d'objet (« Vous pourrez la réactiver »)
export const CONFIRM_ENTITIES = {
  mission:         { what: 'la mission',               subject: 'La mission',            pronoun: 'la' },
  projet:          { what: 'le projet',                subject: 'Le projet',             pronoun: 'le' },
  section:         { what: 'la section',               subject: 'La section',            pronoun: 'la' },
  carte:           { what: 'la carte',                 subject: 'La carte',              pronoun: 'la' },
  lieu:            { what: 'le lieu',                  subject: 'Le lieu',               pronoun: 'le' },
  publication:     { what: 'la publication',           subject: 'La publication',        pronoun: 'la' },
  membre:          { what: 'le membre',                subject: 'Le membre',             pronoun: 'le' },
  partenaire:      { what: 'le partenaire',            subject: 'Le partenaire',         pronoun: 'le' },
  rapportActivite: { what: "le rapport d'activité",    subject: "Le rapport d'activité", pronoun: 'le' },
  rapportMission:  { what: 'le rapport de mission de', subject: 'Le rapport de mission', pronoun: 'le' },
  temoignage:      { what: 'le témoignage de',         subject: 'Le témoignage',         pronoun: 'le' },
}

// ── PAUSE / RÉACTIVATION ────────────────────────────────────────────────────
export const pauseSentence = (entity) => {
  const { subject, pronoun } = CONFIRM_ENTITIES[entity]
  return `${subject} ne sera plus visible sur le site. Vous pourrez ${pronoun} réactiver à tout moment.`
}

export const reactivateSentence = (entity) => `${CONFIRM_ENTITIES[entity].subject} sera de nouveau visible sur le site.`

// ── SUPPRESSION DÉFINITIVE ──────────────────────────────────────────────────
export const IRREVERSIBLE_WARNING = 'Cette action est irréversible.'
export const DELETE_CONSEQUENCES_TITLE = 'Conséquences de la suppression :'

// Conséquences sur d'autres contenus, conformes au backend (services *.hardDelete).
// Les fichiers restent sur le serveur : seules leurs associations sont supprimées → « retirées du site ».
export const DELETE_CONSEQUENCES = {
  mission: [
    'La mission et ses tarifs seront supprimés.',
    'Ses photos seront retirées du site.',
    'Les lieux partenaires associés seront conservés.',
    'Les témoignages et rapports de mission liés seront conservés, sans lien avec cette mission.',
  ],
  lieu: [
    'Sa galerie sera retirée du site.',
    'La délégation associée, le cas échéant, sera conservée.',
    'Les missions associées seront conservées.',
  ],
  section: [
    'Ses photos et ses boutons seront retirés du site.',
    'Ses cartes seront conservées : vous pourrez les placer dans une autre section.',
  ],
}

// Précision affichée sans puces, pour une suppression sans conséquence sur d'autres contenus
export const DELETE_NOTES = {
  temoignage: "Le témoignage sera effacé de la base de données (droit à l'oubli, RGPD).",
}
