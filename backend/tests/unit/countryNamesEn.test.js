// tests/unit/countryNamesEn.test.js
// Noms de pays en anglais sur le site anglais (tâche 135) : traduction du nom, ajout de `country_en` sans toucher au nom enregistré.

import { describe, test, expect } from '@jest/globals'
import { countryNameEn } from '../../src/utils/countries.js'
import { localizeContent } from '../../src/utils/translation.js'

// ── NOM ANGLAIS D'UN PAYS ────────────────────────────────────────────────

describe('countryNameEn', () => {
  test.each([
    ['Kenya', 'Kenya'], ['Sénégal', 'Senegal'], ['Pérou', 'Peru'], ['Sri Lanka', 'Sri Lanka'],
    ['Suisse', 'Switzerland'], ['France', 'France'], ['Royaume-Uni', 'United Kingdom'],
  ])('%s → %s', (fr, en) => {
    expect(countryNameEn(fr)).toBe(en)
  })

  test('Sumatra (entrée personnalisée) garde son nom, au lieu de « Indonesia »', () => {
    expect(countryNameEn('Sumatra')).toBe('Sumatra')
  })

  test("Côte d'Ivoire garde son accent en anglais, quelle que soit l'apostrophe enregistrée", () => {
    expect(countryNameEn("Côte d'Ivoire")).toBe("Côte d'Ivoire")
    expect(countryNameEn('Côte d’Ivoire')).toBe("Côte d'Ivoire")
  })

  test('casse, accents et tirets tolérés (anciennes destinations « senegal », « sri-lanka »)', () => {
    expect(countryNameEn('senegal')).toBe('Senegal')
    expect(countryNameEn('sri-lanka')).toBe('Sri Lanka')
    expect(countryNameEn('PÉROU')).toBe('Peru')
  })

  test('nom inconnu ou vide : valeur d\'origine, jamais de texte inventé', () => {
    expect(countryNameEn('Atlantide')).toBe('Atlantide')
    expect(countryNameEn('')).toBe('')
    expect(countryNameEn(null)).toBeNull()
  })
})

// ── AJOUT DANS LA RÉPONSE PUBLIQUE ───────────────────────────────────────

describe('localizeContent : noms de pays', () => {
  const mission = { id: 1, title: 'Mission au Pérou', title_en: 'Mission in Peru', country: 'Pérou' }

  test('site anglais : `country_en` ajouté, `country` reste le nom français (filtres, adresses)', () => {
    const out = localizeContent(mission, 'en')
    expect(out.country).toBe('Pérou')
    expect(out.country_en).toBe('Peru')
    expect(out.title).toBe('Mission in Peru')
  })

  test('site français : rien n\'est ajouté', () => {
    expect(localizeContent(mission, 'fr')).not.toHaveProperty('country_en')
  })

  test('objets imbriqués et listes : pays d\'une action terrain, mission d\'un témoignage', () => {
    const action = { title: 'Puits', countries: [{ country: 'Sénégal' }, { country: 'Sumatra' }] }
    const testimonial = { content: 'Super', mission: { country: 'Kenya' } }
    const [a, t] = localizeContent([action, testimonial], 'en')
    expect(a.countries).toEqual([
      { country: 'Sénégal', country_en: 'Senegal' },
      { country: 'Sumatra', country_en: 'Sumatra' },
    ])
    expect(t.mission.country_en).toBe('Kenya')
  })

  test('délégation (`pays`) et rapport de mission (`destination`)', () => {
    expect(localizeContent({ pays: 'Pérou' }, 'en').pays_en).toBe('Peru')
    expect(localizeContent({ destination: 'Sénégal', auteur: 'Léa' }, 'en').destination_en).toBe('Senegal')
  })

  test('un pays vide (null) n\'ajoute rien ; l\'ajout ne rend pas un contenu « traduit » ou non', () => {
    const out = localizeContent({ destination: null, auteur: 'Léa' }, 'en')
    expect(out).not.toHaveProperty('destination_en')
    expect(localizeContent({ country: 'Kenya', name: 'Lieu' }, 'en')).not.toHaveProperty('translated')
  })
})
