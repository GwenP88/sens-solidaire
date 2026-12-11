// tests/pages/MediaPostsPage.test.jsx
// Liste des publications du dashboard : ordre chronologique (plus récent en premier), filtres type et année,
// une carte par publication sur téléphone.

import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import MediaPostsPage from '../../src/pages/admin/MediaPostsPage'
import { fetchAdminMediaPosts } from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchAdminMediaPosts: vi.fn(),
  toggleMediaPostActive: vi.fn(),
  hardDeleteMediaPost: vi.fn(),
}))

const POSTS = [
  { id: 1, title: 'Marché 2024', theme: 'Événement', date: '2024-12-01', is_active: true, rattachement: 'FRANCE' },
  { id: 2, title: 'Newsletter juin', theme: 'Newsletter', date: '2026-06-01', is_active: true, rattachement: null },
  { id: 3, title: 'Salon 2026', theme: 'Événement', date: '2026-03-01', is_active: false, rattachement: 'SUISSE' },
]

// Cartes du téléphone : leur titre est un h2 (le tableau, lui, n'en a pas)
const cardTitles = () => screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)

const renderPage = async () => {
  render(<MemoryRouter><MediaPostsPage /></MemoryRouter>)
  await screen.findByText('3 publications')
}

beforeEach(() => {
  vi.clearAllMocks()
  fetchAdminMediaPosts.mockResolvedValue(POSTS)
})

describe('MediaPostsPage', () => {
  it('cartes du plus récent au plus ancien', async () => {
    await renderPage()
    expect(cardTitles()).toEqual(['Newsletter juin', 'Salon 2026', 'Marché 2024'])
  })

  it('filtre par type de publication, choix déduits des publications', async () => {
    await renderPage()
    const select = screen.getByLabelText('Type de publication')
    expect(within(select).getAllByRole('option').map(o => o.textContent)).toEqual(['Tous les types', 'Événement', 'Newsletter'])
    fireEvent.change(select, { target: { value: 'Événement' } })
    expect(cardTitles()).toEqual(['Salon 2026', 'Marché 2024'])
    expect(screen.getByText('2 publications')).toBeInTheDocument()
  })

  it('filtre par année, années les plus récentes en premier', async () => {
    await renderPage()
    const select = screen.getByLabelText('Année')
    expect(within(select).getAllByRole('option').map(o => o.textContent)).toEqual(['Toutes les années', '2026', '2024'])
    fireEvent.change(select, { target: { value: '2024' } })
    expect(cardTitles()).toEqual(['Marché 2024'])
  })

  it('aucun résultat : message clair', async () => {
    await renderPage()
    fireEvent.change(screen.getByLabelText('Type de publication'), { target: { value: 'Newsletter' } })
    fireEvent.change(screen.getByLabelText('Année'), { target: { value: '2024' } })
    expect(screen.getByText('Aucune publication ne correspond à ces filtres.')).toBeInTheDocument()
  })

  it('carte : icônes seules, nommées avec le titre (« Reprendre » pour une publication en pause)', async () => {
    await renderPage()
    expect(screen.getByRole('button', { name: 'Modifier Salon 2026' })).toHaveTextContent('')
    expect(screen.getByRole('button', { name: 'Reprendre Salon 2026' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mettre en pause Newsletter juin' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Supprimer définitivement Newsletter juin' })).toBeInTheDocument()
  })
})
