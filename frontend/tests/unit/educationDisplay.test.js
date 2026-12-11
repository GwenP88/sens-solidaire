// tests/unit/educationDisplay.test.js
// Tests des règles d'affichage Éducation : libellés du public (sections et cartes), lien « Lire la suite » (modale).

import { describe, it, expect } from 'vitest'
import { formatAudience, formatPublic, hasMoreText } from '../../src/utils/education'

describe('formatAudience (sections)', () => {
  it('traduit les codes connus et ignore les inconnus', () => {
    expect(formatAudience('maternelle, code-inconnu,college')).toBe('École maternelle, Collège')
  })

  it('renvoie une chaîne vide sans public', () => {
    expect(formatAudience(null)).toBe('')
  })
})

describe('formatPublic', () => {
  it('traduit les codes et les sépare par un point médian', () => {
    expect(formatPublic('college_lycee,adultes')).toBe('Collège & Lycée · Adultes & Étudiants')
  })

  it('renvoie une chaîne vide sans public', () => {
    expect(formatPublic(null)).toBe('')
  })
})

describe('hasMoreText', () => {
  it('vrai si le texte complet est plus long que le résumé', () => {
    expect(hasMoreText({ description: 'Début.', content: 'Début. Suite du texte.' })).toBe(true)
  })

  it('faux si le texte complet est identique au résumé (aux espaces près)', () => {
    expect(hasMoreText({ description: 'Texte court.', content: 'Texte court.  ' })).toBe(false)
  })

  it('faux sans texte complet', () => {
    expect(hasMoreText({ description: 'Résumé.', content: null })).toBe(false)
  })
})
