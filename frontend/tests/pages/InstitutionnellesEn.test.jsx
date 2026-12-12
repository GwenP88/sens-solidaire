// tests/pages/InstitutionnellesEn.test.jsx
// Pages institutionnelles en anglais (tâche 135) : accueil, à propos, équipe, nous soutenir, rapports d'activité,
// sur l'application complète avec l'API simulée ; le français reste inchangé sur l'adresse sans /en.

import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'

import App from '../../src/App'
import { fetchActivityReports, fetchDelegations, fetchTeamMembers } from '../../src/services/api'

// API simulée : listes vides par défaut, réglées dans beforeEach pour l'équipe, les délégations et les rapports
vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

// Ouverture directe (ou rechargement) d'une adresse
const openAt = (url) => {
  window.history.pushState({}, '', url)
  return render(<App />)
}

// Le compteur des chiffres clés (accueil) attend l'arrivée à l'écran : absent du navigateur simulé
class FakeIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
  fetchActivityReports.mockResolvedValue([{ annee: 2025, url: '/uploads/documents/rapport-2025.pdf' }])
  fetchDelegations.mockResolvedValue([{ id: 1, pays: 'Pérou', flag_code: 'pe', lieu: 'Cusco', contacts: 'Contact local', image_url: null }])
  fetchTeamMembers.mockImplementation((category) => Promise.resolve(category === 'direction'
    ? [{ id: 1, nom: 'Delphine Thibaut', role: 'Fondatrice', description: null, avatar_url: null }]
    : []))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.history.pushState({}, '', '/')
})

describe('pages institutionnelles en anglais', () => {
  it('accueil : bandeau, types de missions et sections en anglais, liens sous /en', async () => {
    openAt('/en')
    expect(await screen.findByRole('heading', { level: 1, name: 'A unique international volunteering experience' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Our missions' })).toBeInTheDocument()
    expect(screen.getByText('Take volunteer leave')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go on a mission →' })).toHaveAttribute('href', '/en/missions')
  })

  it('nous soutenir : textes, montants et titre d’onglet en anglais', async () => {
    openAt('/en/soutenir')
    expect(await screen.findByRole('heading', { level: 1, name: 'Support useful, practical and lasting projects' })).toBeInTheDocument()
    expect(screen.getByText('Join the organisation')).toBeInTheDocument()
    expect(screen.getByText('€250')).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Support us | Sens Solidaires'))
  })

  it('équipe : sections et cartes de délégation en anglais, données de la base inchangées', async () => {
    openAt('/en/equipe')
    expect(await screen.findByRole('heading', { level: 2, name: 'Board of directors' })).toBeInTheDocument()
    expect(await screen.findByText('National delegation — Pérou')).toBeInTheDocument()
    expect(await screen.findByAltText('Portrait of Delphine Thibaut')).toBeInTheDocument()
  })

  it('rapports d’activité : titre et bouton de téléchargement en anglais', async () => {
    openAt('/en/rapports-activite')
    expect(await screen.findByRole('heading', { level: 1, name: 'Annual reports' })).toBeInTheDocument()
    expect(await screen.findByText(/Download the report/)).toBeInTheDocument()
  })

  it('à propos : valeurs en anglais', async () => {
    openAt('/en/a-propos')
    expect(await screen.findByRole('heading', { level: 1, name: 'About Sens Solidaires' })).toBeInTheDocument()
    expect(screen.getAllByText('Responsibility').length).toBeGreaterThan(0)
  })
})

describe('pages institutionnelles en français (texte inchangé)', () => {
  it('nous soutenir : textes et montants français', async () => {
    openAt('/soutenir')
    expect(await screen.findByRole('heading', { level: 1, name: 'Soutenir des actions utiles, concrètes et durables' })).toBeInTheDocument()
    expect(screen.getByText('250 €')).toBeInTheDocument()
    expect(screen.getByText(/66 % de votre don est déductible de vos impôts/)).toHaveTextContent(
      '66 % de votre don est déductible de vos impôts. Un don de 60 € revient réellement à 20,40 € après réduction fiscale.')
  })
})
