// education.js
// Règles d'affichage des contenus Éducation, partagées par la page Éducation et les pages /france et /suisse.

import { SECTION_AUDIENCE_OPTIONS } from './filters'

// ── SECTIONS ──────────────────────────────────────────────────────────────

// Public d'une section : « maternelle,college » → « École maternelle, Collège »
const AUDIENCE_LABELS = Object.fromEntries(SECTION_AUDIENCE_OPTIONS.map(o => [o.value, o.label]))
export const formatAudience = (codes) =>
  (codes || '').split(',').map(c => AUDIENCE_LABELS[c.trim()]).filter(Boolean).join(', ')

// ── CARTES (ateliers) ─────────────────────────────────────────────────────

// Codes public des cartes → libellés lisibles (différents des codes des sections)
export const formatPublic = (pub) => (pub || '').split(',').map(p => {
  if (p === 'primaire') return 'Maternelle & Primaire'
  if (p === 'college_lycee') return 'Collège & Lycée'
  if (p === 'adultes') return 'Adultes & Étudiants'
  return p
}).join(' · ')

// Nombre de caractères du texte affichés sur la carte (le texte entier s'ouvre en modale au clic)
export const CARD_PREVIEW_LENGTH = 300

// Début du texte pour la carte : paragraphes et puces mis à plat, coupé proprement
// sur un mot entier (jamais au milieu), « … » ajouté si le texte continue.
export const cardPreview = (text, maxLength = CARD_PREVIEW_LENGTH) => {
  const flat = (text || '').replace(/^\s*-\s+/gm, '').replace(/\s+/g, ' ').trim()
  if (flat.length <= maxLength) return flat

  const cut = flat.slice(0, maxLength + 1)  // +1 : savoir si le dernier mot est complet
  const lastSpace = cut.lastIndexOf(' ')
  const words = lastSpace > 0 ? cut.slice(0, lastSpace) : flat.slice(0, maxLength)
  return `${words.replace(/[\s,;:.!?–—-]+$/, '')}…`  // pas de ponctuation orpheline avant « … »
}
