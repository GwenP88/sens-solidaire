// tests/unit/dates.test.js
// Dates « mois et année » des publications : affichage français et valeur au 1er du mois.

import { describe, it, expect } from 'vitest'
import { formatMonthYear, toFirstOfMonth, currentFirstOfMonth } from '../../src/utils/dates'

describe('dates des publications', () => {
  it('affiche le mois et l\'année en français, sans le jour', () => {
    expect(formatMonthYear('2026-03-12T00:00:00.000Z')).toBe('mars 2026')
  })

  it('ne bascule pas au mois précédent : le 1er du mois reste le bon mois', () => {
    expect(formatMonthYear('2026-03-01T00:00:00.000Z')).toBe('mars 2026')
  })

  it('enregistre toujours le 1er du mois, mois sur 2 chiffres', () => {
    expect(toFirstOfMonth(2026, 3)).toBe('2026-03-01')
    expect(toFirstOfMonth('2025', '11')).toBe('2025-11-01')
  })

  it('le mois en cours est au format enregistré', () => {
    expect(currentFirstOfMonth()).toMatch(/^\d{4}-\d{2}-01$/)
  })
})
