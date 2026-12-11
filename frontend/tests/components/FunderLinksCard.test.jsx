// tests/components/FunderLinksCard.test.jsx
// Encart « Liens par pays » (tâche 172E) : adresses des pages pays, copie du lien, contenus visibles, contenus sans pays.

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import FunderLinksCard from '../../src/components/admin/FunderLinksCard'
import { fetchEducationSections, fetchFieldActions, fetchMediaPosts } from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchEducationSections: vi.fn(),
  fetchFieldActions: vi.fn(),
  fetchMediaPosts: vi.fn(),
}))

// Réponses de l'API selon le pays demandé (null = toutes les listes, sans filtre)
const SECTIONS = { FRANCE: [{ id: 1, rattachement: 'COMMUN' }], SUISSE: [{ id: 1, rattachement: 'COMMUN' }], all: [{ id: 1, rattachement: 'COMMUN' }] }
const ACTIONS = { FRANCE: [], SUISSE: [], all: [{ id: 2, rattachement: null }] }
const POSTS = {
  FRANCE: [{ id: 3, rattachement: 'FRANCE' }, { id: 4, rattachement: 'FRANCE' }],
  SUISSE: [],
  all: [{ id: 3, rattachement: 'FRANCE' }, { id: 4, rattachement: 'FRANCE' }, { id: 5, rattachement: null }],
}

beforeEach(() => {
  vi.clearAllMocks()
  fetchEducationSections.mockImplementation(r => Promise.resolve(SECTIONS[r || 'all']))
  fetchFieldActions.mockImplementation((_country, r) => Promise.resolve(ACTIONS[r || 'all']))
  fetchMediaPosts.mockImplementation(r => Promise.resolve(POSTS[r || 'all']))
  Object.assign(navigator, { clipboard: { writeText: vi.fn(() => Promise.resolve()) } })
})

describe('FunderLinksCard', () => {
  it("adresses complètes des deux pages, construites sur l'adresse du site ouvert", () => {
    render(<FunderLinksCard />)
    expect(screen.getByLabelText('Page France')).toHaveValue(`${window.location.origin}/france`)
    expect(screen.getByLabelText('Page Suisse')).toHaveValue(`${window.location.origin}/suisse`)
  })

  it('« Copier le lien » copie l\'adresse du pays et le confirme', async () => {
    render(<FunderLinksCard />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Copier le lien' })[1])
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(`${window.location.origin}/suisse`)
    expect(await screen.findByRole('button', { name: 'Lien copié' })).toBeInTheDocument()
  })

  it('copie refusée par le navigateur : explication pour copier à la main', async () => {
    navigator.clipboard.writeText.mockRejectedValue(new Error('refus'))
    render(<FunderLinksCard />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Copier le lien' })[0])
    expect(await screen.findByText(/copiez-la \(Ctrl \+ C\)/)).toBeInTheDocument()
  })

  it('nombre de contenus visibles par page, et alerte si une page est vide', async () => {
    render(<FunderLinksCard />)
    expect(await screen.findByText('3 contenus sur cette page — 1 section Éducation et 2 articles.')).toBeInTheDocument()
    expect(screen.queryByText(/Cette page est vide/)).toBeNull() // Suisse : 1 section commune
  })

  it('contenus sans pays associé : signalés, avec la marche à suivre', async () => {
    render(<FunderLinksCard />)
    expect(await screen.findByText(/^2 contenus publiés sont sans pays associé\. Ils n'apparaissent ni sur la page France ni sur la page Suisse\./)).toBeInTheDocument()
  })

  it('« Voir la page » ouvre la page pays dans un nouvel onglet', () => {
    render(<FunderLinksCard />)
    const [france] = screen.getAllByRole('link', { name: 'Voir la page' })
    expect(france).toHaveAttribute('href', `${window.location.origin}/france`)
    expect(france).toHaveAttribute('target', '_blank')
  })
})
