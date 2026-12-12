// tests/pages/ImpactEducationEn.test.jsx
// Version anglaise (tâche 135) des pages Notre impact, Éducation et Suisse : textes fixes, libellés ODD officiels de l'ONU,
// contenus de la base laissés tels quels ; application complète rendue sous /en avec l'API simulée.

import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'

import App from '../../src/App'
import { fetchFieldActions, fetchEducationSections } from '../../src/services/api'

// API simulée : listes vides par défaut, réglées test par test
vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

const ACTION = {
  slug: 'puits-senegal', title: 'Puits au Sénégal', description: 'Un puits pour le village.', image_url: null,
  tags: [{ tag: 'Eau' }], odds: [{ odd_number: 6 }], countries: [{ country: 'Sénégal' }],
}
const SECTION = {
  id: 1, slug: 'eco-ecole', title: 'Label Éco-École', eyebrow: 'Programme international',
  audience: 'college,lycee', price_eur: '500 €', price_chf: '480 CHF', price_detail: null,
  content: 'Texte complet de la section.', items: [], images: [], buttons: [],
}

const openAt = (url) => {
  window.history.pushState({}, '', url)
  return render(<App />)
}

beforeEach(() => {
  fetchFieldActions.mockResolvedValue([ACTION])
  fetchEducationSections.mockResolvedValue([SECTION])
})

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

describe('pages en anglais', () => {
  it('Notre impact : textes fixes et ODD en anglais, contenu de la base inchangé', async () => {
    openAt('/en/notre-impact')
    expect(await screen.findByRole('heading', { level: 3, name: 'Puits au Sénégal' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Our impact' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Our field projects' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Our work and the Sustainable Development Goals' })).toBeInTheDocument()
    expect(screen.getByText('Clean water and sanitation')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'SDG 6' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Discover →' })).toHaveAttribute('href', '/en/notre-impact/puits-senegal')
  })

  it('Éducation : encadré « Informations pratiques » et public en anglais, tarif inchangé', async () => {
    openAt('/en/education-sensibilisation')
    expect(await screen.findByRole('heading', { level: 3, name: 'Practical information' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Education & Awareness' })).toBeInTheDocument()
    expect(screen.getByText('Lower secondary school, Upper secondary school')).toBeInTheDocument()
    expect(screen.getByText('500 € · 480 CHF')).toBeInTheDocument()
    const section = document.getElementById('eco-ecole')
    expect(within(section).getByRole('link', { name: 'Contact us →' })).toHaveAttribute('href', '/en/contact')
  })

  it('Suisse : titre et blocs en anglais, tarif en francs suisses', async () => {
    openAt('/en/suisse')
    expect(await screen.findByText('480 CHF')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Our work in Switzerland' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Field projects' })).toBeInTheDocument()
  })
})
