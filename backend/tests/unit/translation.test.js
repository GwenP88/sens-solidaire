// tests/unit/translation.test.js
// Version anglaise des contenus (tâche 135) : fiche traduite, repli sur le français, documents par langue, champs reçus du dashboard.

import { describe, test, expect } from '@jest/globals'
import {
  isTranslated, localizeContent, filterMediaByLang, englishFields, langFromQuery, contentLanguage,
} from '../../src/utils/translation.js'

// ── FICHE TRADUITE ───────────────────────────────────────────────────────

describe('isTranslated', () => {
  const mission = { title: 'Mission au Pérou', title_en: null, short_description: 'Court', short_description_en: null, description: 'Long', description_en: null, programme: 'P', programme_en: null }

  test('fiche sans aucun champ anglais : non traduite', () => {
    expect(isTranslated(mission)).toBe(false)
  })

  test('tous les champs principaux traduits : traduite, même si un champ secondaire ne l\'est pas', () => {
    expect(isTranslated({ ...mission, title_en: 'Peru', short_description_en: 'Short', description_en: 'Long text' })).toBe(true)
  })

  test('un seul champ principal manquant (ou blanc) suffit à rendre la fiche non traduite', () => {
    expect(isTranslated({ ...mission, title_en: 'Peru', short_description_en: 'Short' })).toBe(false)
    expect(isTranslated({ ...mission, title_en: 'Peru', short_description_en: 'Short', description_en: '   ' })).toBe(false)
  })

  test('un champ principal vide en français n\'a pas à être traduit (article qui renvoie vers un autre site)', () => {
    expect(isTranslated({ title: 'Article', title_en: 'Article EN', content: null, content_en: null })).toBe(true)
  })

  test('contenu sans colonne anglaise : rien à traduire', () => {
    expect(isTranslated({ name: 'Partenaire' })).toBe(true)
  })
})

// ── RÉPONSE PUBLIQUE ─────────────────────────────────────────────────────

describe('localizeContent', () => {
  const location = { name: 'Cusco', description: 'Texte FR', description_en: 'English text', mission_ss: 'Rôle FR', mission_ss_en: null }

  test('français : champs inchangés, indication translated ajoutée', () => {
    expect(localizeContent(location, 'fr')).toEqual({ ...location, translated: true })
  })

  test('anglais : champ anglais si enregistré, repli sur le français sinon', () => {
    const out = localizeContent(location, 'en')
    expect(out.description).toBe('English text')
    expect(out.mission_ss).toBe('Rôle FR')
    expect(out.name).toBe('Cusco')
    expect(out.translated).toBe(true)
  })

  test('parcourt les réponses imbriquées (liste, relations) sans toucher aux dates', () => {
    const date = new Date('2026-12-12T10:00:00Z')
    const body = { missions: [{ title: 'FR', title_en: 'EN', created_at: date, pricing: [{ duration_label: '1 mois', duration_label_en: '1 month' }] }] }
    const out = localizeContent(body, 'en')
    expect(out.missions[0].title).toBe('EN')
    expect(out.missions[0].created_at).toBe(date)
    expect(out.missions[0].pricing[0].duration_label).toBe('1 month')
    expect(out.translated).toBeUndefined()   // l'enveloppe { missions } n'est pas un contenu
  })

  test('ne modifie pas l\'objet d\'origine', () => {
    const original = { title: 'FR', title_en: 'EN' }
    localizeContent(original, 'en')
    expect(original.title).toBe('FR')
  })
})

// ── DOCUMENTS ────────────────────────────────────────────────────────────

describe('filterMediaByLang', () => {
  const photo = { entity_type: 'mission', entity_id: 1, file_type: 'image', lang: 'fr' }
  const guideFr = { entity_type: 'mission', entity_id: 1, file_type: 'pdf', lang: 'fr' }
  const guideEn = { entity_type: 'mission', entity_id: 1, file_type: 'pdf', lang: 'en' }
  const otherFr = { entity_type: 'mission', entity_id: 2, file_type: 'pdf', lang: 'fr' }

  test('site français : jamais de document anglais', () => {
    expect(filterMediaByLang([photo, guideFr, guideEn], 'fr')).toEqual([photo, guideFr])
  })

  test('site anglais : le document anglais remplace le français du même contenu', () => {
    expect(filterMediaByLang([photo, guideFr, guideEn, otherFr], 'en')).toEqual([photo, guideEn, otherFr])
  })

  test('site anglais sans document anglais : le français reste proposé', () => {
    expect(filterMediaByLang([photo, guideFr], 'en')).toEqual([photo, guideFr])
  })

  test('appliqué automatiquement aux listes de fichiers d\'une réponse', () => {
    const out = localizeContent({ mission: { title: 'FR', title_en: null, media: [guideFr, guideEn] } }, 'fr')
    expect(out.mission.media).toHaveLength(1)
    expect(out.mission.media[0].lang).toBe('fr')
  })
})

// ── CHAMPS REÇUS DU DASHBOARD ────────────────────────────────────────────

describe('englishFields', () => {
  test('reprend seulement les champs présents, texte nettoyé, vide → null', () => {
    expect(englishFields({ title_en: '  Peru  ', description_en: '', other: 'x' }, ['title_en', 'description_en', 'content_en']))
      .toEqual({ title_en: 'Peru', description_en: null })
  })

  test('null accepté (effacer une traduction), autres types ignorés', () => {
    expect(englishFields({ title_en: null, content_en: 12 }, ['title_en', 'content_en'])).toEqual({ title_en: null })
  })

  test('corps absent : aucun champ', () => {
    expect(englishFields(undefined, ['title_en'])).toEqual({})
  })
})

describe('langues', () => {
  test('?lang=en → anglais, tout le reste → français', () => {
    expect(langFromQuery('en')).toBe('en')
    expect(langFromQuery('de')).toBe('fr')
    expect(langFromQuery(undefined)).toBe('fr')
  })

  test('langue d\'un témoignage ou d\'un document : français par défaut', () => {
    expect(contentLanguage('en')).toBe('en')
    expect(contentLanguage('EN')).toBe('fr')
    expect(contentLanguage(undefined)).toBe('fr')
  })
})

describe('valeurs calculées sur le texte anglais', () => {
  test('un nombre anglais (temps de lecture) remplace aussi la valeur française', () => {
    const out = localizeContent({ title: 'FR', title_en: 'EN', read_time: 4, read_time_en: 3 }, 'en')
    expect(out.read_time).toBe(3)
  })

  test('null anglais : repli sur la valeur française', () => {
    const out = localizeContent({ title: 'FR', title_en: null, read_time: 4, read_time_en: null }, 'en')
    expect(out.read_time).toBe(4)
  })
})
