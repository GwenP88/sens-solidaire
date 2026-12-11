// tests/unit/educationDisplay.test.js
// Tests des règles d'affichage Éducation : libellés du public (sections et cartes), texte coupé de la carte.

import { describe, it, expect } from 'vitest'
import { formatAudience, formatPublic, formatPrice, cardPreview, CARD_PREVIEW_LENGTH } from '../../src/utils/education'

describe('formatAudience (sections)', () => {
  it('traduit les codes connus et ignore les inconnus', () => {
    expect(formatAudience('maternelle, code-inconnu,college')).toBe('École maternelle, Collège')
  })

  it('renvoie une chaîne vide sans public', () => {
    expect(formatAudience(null)).toBe('')
  })
})

describe('formatPrice (tarif selon la page)', () => {
  const section = { price_eur: '500 €', price_chf: '480 CHF' }

  it('page Éducation : les deux devises', () => {
    expect(formatPrice(section)).toBe('500 € · 480 CHF')
  })

  it('même tarif dans les deux devises (« Gratuit ») : une seule fois', () => {
    expect(formatPrice({ price_eur: 'Gratuit', price_chf: 'gratuit' })).toBe('Gratuit')
  })

  it('page France : euros seulement ; page Suisse : francs suisses seulement', () => {
    expect(formatPrice(section, 'EUR')).toBe('500 €')
    expect(formatPrice(section, 'CHF')).toBe('480 CHF')
  })

  it('page Suisse sans tarif en francs suisses : rien (jamais les euros)', () => {
    expect(formatPrice({ price_eur: '500 €', price_chf: null }, 'CHF')).toBe('')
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

describe('cardPreview (texte de la carte)', () => {
  it('texte court : rendu tel quel, sans « … »', () => {
    expect(cardPreview('Texte court.')).toBe('Texte court.')
  })

  it('paragraphes et puces mis à plat sur la carte', () => {
    expect(cardPreview('Intro.\n\nApports :\n- Écrit\n- Oral')).toBe('Intro. Apports : Écrit Oral')
  })

  it('texte long : 300 caractères au plus, coupé sur un mot entier, « … » à la fin', () => {
    const mots = 'atelier '.repeat(60) // 480 caractères
    const preview = cardPreview(mots)
    expect(preview.length).toBeLessThanOrEqual(CARD_PREVIEW_LENGTH + 1)
    expect(preview.endsWith('atelier…')).toBe(true)
  })

  it('jamais de mot coupé en deux', () => {
    const preview = cardPreview('abc '.repeat(10) + 'anticonstitutionnellement fin', 45)
    expect(preview).toBe(`${'abc '.repeat(10).trim()}…`)
  })

  it('pas de ponctuation orpheline avant « … »', () => {
    expect(cardPreview('Un, deux, trois, quatre', 10)).toBe('Un, deux…')
  })

  it('sans texte : chaîne vide', () => {
    expect(cardPreview(null)).toBe('')
  })
})
