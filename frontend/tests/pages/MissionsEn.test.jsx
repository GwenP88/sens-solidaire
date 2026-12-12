// tests/pages/MissionsEn.test.jsx
// Version anglaise des pages Missions, détail d'une mission et lieu partenaire (tâche 135) : textes fixes traduits,
// liens internes sous /en, contenus de la base affichés tels quels ; la version française reste inchangée.

import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'

import App from '../../src/App'
import { fetchMissions, fetchMissionBySlug, fetchLocationBySlug } from '../../src/services/api'

// API simulée : listes vides par défaut, réglées ci-dessous pour les missions et le lieu
vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

const MISSION = {
  id: 1, slug: 'perou', title: 'Mission au Pérou', type: 'volontariat_individuel', country: 'Pérou',
  short_description: 'Résumé de la mission.', description: 'Texte de la mission.',
  pricing: [{ id: 1, duration_label: '2 semaines', price: 1175, display_order: 1 }],
  how_to_go: JSON.stringify(['Étape 1', 'Étape 2']),
  media: [], locations: [], testimonials: [],
}
const LOCATION = { slug: 'lima', name: 'Centre de Lima', country: 'Pérou', description: 'Présentation du lieu.', missions: [] }

// Ouverture directe (ou rechargement) d'une adresse
const openAt = (url) => {
  window.history.pushState({}, '', url)
  return render(<App />)
}

beforeEach(() => {
  fetchMissions.mockResolvedValue([MISSION])
  fetchMissionBySlug.mockResolvedValue(MISSION)
  fetchLocationBySlug.mockResolvedValue(LOCATION)
})

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

// Page chargée à la demande (lazy) : à froid, sur une machine chargée, son premier affichage peut dépasser
// la seconde d'attente par défaut de findBy (échec intermittent constaté le 12 décembre)
const PAGE_TIMEOUT = 5000

describe('page Missions', () => {
  it('en anglais : textes fixes traduits, carte de mission vers /en, titre de la base inchangé', async () => {
    openAt('/en/missions')
    expect(await screen.findByRole('heading', { name: 'Which mission is right for you?' }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'I go on an individual mission' })).toBeInTheDocument()
    // Puce de filtre traduite
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
    // Carte : titre venu de la base, lien sous /en
    expect(screen.getByRole('heading', { name: 'Mission au Pérou' }).closest('a')).toHaveAttribute('href', '/en/missions/perou')
    expect(screen.getAllByRole('link', { name: 'Read the testimonials →' })[0]).toHaveAttribute('href', '/en/temoignages?type=individuel')
  })

  it('en français : textes d\'origine conservés', async () => {
    openAt('/missions')
    expect(await screen.findByRole('heading', { name: 'Quelle mission est faite pour vous ?' }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Toutes' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Mission au Pérou' }).closest('a')).toHaveAttribute('href', '/missions/perou')
  })
})

describe('détail d\'une mission', () => {
  it('en anglais : sections, tarif et étapes traduits', async () => {
    openAt('/en/missions/perou')
    expect(await screen.findByRole('heading', { name: 'Length of stay & contribution' }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument()
    expect(screen.getByText('€1175')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How to go?' })).toBeInTheDocument()
    // Étapes affichées deux fois (téléphone et ordinateur)
    expect(screen.getAllByRole('link', { name: 'contact form' })[0]).toHaveAttribute('href', '/en/contact')
    expect(screen.getAllByRole('link', { name: 'Read all testimonials →' })[0].getAttribute('href')).toMatch(/^\/en\/temoignages/)
  })
})

describe('lieu partenaire', () => {
  it('en anglais : titres et lien de retour traduits', async () => {
    openAt('/en/lieux/lima')
    expect(await screen.findByRole('heading', { name: 'About this site' }, { timeout: PAGE_TIMEOUT })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Back to missions' })).toHaveAttribute('href', '/en/missions')
    expect(screen.getByText('Location to be added')).toBeInTheDocument()
  })
})
