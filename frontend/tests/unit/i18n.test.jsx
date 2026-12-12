// tests/unit/i18n.test.jsx
// Traduction des textes fixes (tâche 135) : dictionnaires complets, repli sur le français, dates et formulaires en anglais.

import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import fr from '../../src/i18n/fr'
import en from '../../src/i18n/en'
import { translate, LOCALES } from '../../src/i18n/translate'
import { PAGE_TEXTS } from '../../src/i18n/pages'
import LanguageProvider from '../../src/i18n/LanguageProvider'
import { formatMonthYear } from '../../src/utils/dates'
import ContactForm from '../../src/components/forms/ContactForm'
import Footer from '../../src/components/layout/Footer'

// Liste « footer.legal.cookies », « nav.home »… de toutes les clés d'un dictionnaire
const keysOf = (node, prefix = '') =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : keysOf(value, `${prefix}${key}.`))

describe('dictionnaires', () => {
  it('le français et l\'anglais ont exactement les mêmes clés', () => {
    expect(keysOf(en).sort()).toEqual(keysOf(fr).sort())
  })

  it('aucun texte anglais vide', () => {
    const empty = keysOf(en).filter(key => !translate('en', key).trim())
    expect(empty).toEqual([])
  })
})

describe('textes des pages (i18n/pages)', () => {
  it.each(Object.keys(PAGE_TEXTS))('%s : mêmes clés en français et en anglais, aucun texte vide', (name) => {
    const { fr: pageFr, en: pageEn } = PAGE_TEXTS[name]
    expect(keysOf(pageEn).sort()).toEqual(keysOf(pageFr).sort())
    const empty = keysOf(pageEn).filter(key => !translate('en', `page.${name}.${key}`).trim())
    expect(empty).toEqual([])
  })
})

describe('translate', () => {
  it('renvoie le texte de la langue demandée', () => {
    expect(translate('fr', 'nav.contact')).toBe('Contact')
    expect(translate('en', 'footer.discover')).toBe('Discover')
  })

  it('remplace les variables', () => {
    expect(translate('fr', 'media.readTime', { count: 2 })).toBe('2 min de lecture')
    expect(translate('en', 'media.readTime', { count: 2 })).toBe('2 min read')
  })

  it('langue inconnue : français', () => {
    expect(translate('de', 'footer.discover')).toBe('Découvrir')
  })

  it('clé inconnue : la clé est affichée (oubli visible en recette, pas de plantage)', () => {
    expect(translate('en', 'cle.inexistante')).toBe('cle.inexistante')
  })
})

describe('dates', () => {
  it('mois et année en anglais britannique', () => {
    expect(formatMonthYear('2026-03-01T00:00:00.000Z', LOCALES.en)).toBe('March 2026')
  })

  it('sans langue précisée : français (dashboard inchangé)', () => {
    expect(formatMonthYear('2026-03-01T00:00:00.000Z')).toBe('mars 2026')
  })
})

describe('composants', () => {
  it('sans fournisseur de langue : le site reste en français', () => {
    render(<MemoryRouter><Footer hideCta /></MemoryRouter>)
    expect(screen.getAllByText('Découvrir').length).toBeGreaterThan(0)
    expect(screen.getByText('Mentions légales')).toBeInTheDocument()
  })

  it('pied de page en anglais', () => {
    render(<LanguageProvider lang="en"><MemoryRouter><Footer hideCta /></MemoryRouter></LanguageProvider>)
    expect(screen.getAllByText('Discover').length).toBeGreaterThan(0)
    expect(screen.getByText('Legal notice')).toBeInTheDocument()
  })

  it('formulaire de contact en anglais : libellés, sujets et messages d\'erreur', () => {
    render(<LanguageProvider lang="en"><MemoryRouter><ContactForm /></MemoryRouter></LanguageProvider>)
    expect(screen.getByLabelText('First name *').tagName).toBe('INPUT')
    expect(screen.getByRole('option', { name: 'Partnership' })).toHaveValue('Partenariat') // valeur envoyée inchangée

    fireEvent.click(screen.getByRole('button', { name: 'Send message →' }))
    expect(screen.getByText('Please enter your first name.')).toBeInTheDocument()
    expect(screen.getByText('Please choose a subject.')).toBeInTheDocument()
  })
})
