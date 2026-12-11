// tests/components/DashboardHome.test.jsx
// Accueil du dashboard : raccourcis (masqués sur téléphone si la page n'y est pas prévue), témoignages à modérer, bloc fréquentation.

import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import DashboardHome from '../../src/pages/admin/DashboardHome'
import { fetchAdminTestimonials } from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchAdminTestimonials: vi.fn(),
  fetchEducationSections: vi.fn().mockResolvedValue([]),
  fetchFieldActions: vi.fn().mockResolvedValue([]),
  fetchMediaPosts: vi.fn().mockResolvedValue([]),
}))

const PENDING = {
  total: 5,
  testimonials: [
    { id: 1, author_name: 'Léa', content: 'Une expérience incroyable.', created_at: '2026-12-01', mission: { title: 'Pérou' } },
  ],
}

const renderHome = () => render(<MemoryRouter><DashboardHome /></MemoryRouter>)

beforeEach(() => vi.clearAllMocks())

describe('DashboardHome', () => {
  it('témoignages : seuls ceux en attente sont demandés, nombre total et aperçu affichés', async () => {
    fetchAdminTestimonials.mockResolvedValue(PENDING)
    renderHome()
    expect(fetchAdminTestimonials).toHaveBeenCalledWith({ status: 'pending', limit: 3 })
    expect(await screen.findByText('5 en attente')).toBeInTheDocument()
    expect(screen.getByText('« Une expérience incroyable. »')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Modérer les témoignages →' })).toHaveAttribute('href', '/admin/temoignages-rapports')
  })

  it('aucun témoignage en attente : message rassurant', async () => {
    fetchAdminTestimonials.mockResolvedValue({ total: 0, testimonials: [] })
    renderHome()
    expect(await screen.findByText(/Aucun témoignage en attente/)).toBeInTheDocument()
  })

  it('erreur de chargement : message compréhensible', async () => {
    fetchAdminTestimonials.mockRejectedValue(new Error('réseau'))
    renderHome()
    expect(await screen.findByText(/Impossible de charger les témoignages en attente/)).toBeInTheDocument()
  })

  it('raccourcis : « Publier un article » visible partout, pages pour ordinateur masquées sur téléphone', async () => {
    fetchAdminTestimonials.mockResolvedValue({ total: 0, testimonials: [] })
    renderHome()
    const publier = screen.getByRole('link', { name: 'Publier un article' })
    expect(publier).toHaveAttribute('href', '/admin/medias/new')
    expect(publier.closest('li').className).not.toContain('hidden')
    expect(screen.getByRole('link', { name: 'Ajouter une mission' }).closest('li').className).toContain('hidden md:block')
    await screen.findByText(/Aucun témoignage en attente/)
  })

  it('bloc fréquentation réservé, annoncé comme bientôt disponible', async () => {
    fetchAdminTestimonials.mockResolvedValue({ total: 0, testimonials: [] })
    renderHome()
    expect(screen.getByRole('heading', { name: 'Fréquentation du site' })).toBeInTheDocument()
    expect(screen.getByText('Bientôt disponible')).toBeInTheDocument()
    await screen.findByText(/Aucun témoignage en attente/)
  })
})
