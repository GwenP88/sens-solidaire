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

// Le texte complet dit-il plus que le résumé de la carte ? (sinon, pas de « Lire la suite »)
export const hasMoreText = (item) =>
  Boolean(item.content) && item.content.trim() !== (item.description || '').trim()
