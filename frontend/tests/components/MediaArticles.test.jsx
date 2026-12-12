// tests/components/MediaArticles.test.jsx
// Articles Médias & actualités : carte entièrement cliquable (modale ou lien externe) et article complet en modale.

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import MediaCard from '../../src/components/media/MediaCard'
import MediaPostModal from '../../src/components/media/MediaPostModal'
import { fetchMediaPostBySlug } from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchMediaPostBySlug: vi.fn(),
}))

const CARD = {
  title: 'Atelier à Genève', short_description: 'Résumé de la carte.', theme: 'Événement',
  date: '2026-03-01', image_url: null, slug: 'atelier-geneve',
}

const POST = {
  ...CARD, lead: 'Chapô de l’article.', content: 'Texte complet de l’article.', read_time: 2,
  source: 'Le Courrier', author: null,
  media: [{ file_type: 'pdf', file_url: '/uploads/documents/fiche.pdf', label: 'Fiche du projet' }],
}

beforeEach(() => vi.clearAllMocks())

// La carte contient un lien interne (adresse propre de l'article) : il lui faut un routeur
const renderCard = (props) => render(<MemoryRouter><MediaCard {...CARD} {...props} /></MemoryRouter>)

// ── Carte ──────────────────────────────────────────────────────────────────
describe('MediaCard', () => {
  it('article du site : « Lire la suite » est un lien vers l’adresse propre de l’article, le clic ouvre la modale', () => {
    const onOpen = vi.fn()
    renderCard({ onOpen })
    const link = screen.getByRole('link', { name: 'Lire la suite : Atelier à Genève' })
    expect(link).toHaveAttribute('href', '/medias-et-actualites/atelier-geneve')
    fireEvent.click(link)
    expect(onOpen).toHaveBeenCalledWith('atelier-geneve')
  })

  it('Ctrl + clic : le navigateur ouvre l’adresse (nouvel onglet), la modale ne s’ouvre pas', () => {
    const onOpen = vi.fn()
    renderCard({ onOpen })
    fireEvent.click(screen.getByRole('link', { name: /Lire la suite/ }), { ctrlKey: true })
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('toute la carte est cliquable (zone du lien étendue à la carte)', () => {
    renderCard({ onOpen: () => {} })
    expect(screen.getByRole('link', { name: /Lire la suite/ }).className).toContain('after:inset-0')
    expect(screen.getByRole('article').className).toContain('relative')
  })

  it('lien externe : « Consulter » ouvre le site dans un nouvel onglet, sans modale', () => {
    renderCard({ external_url: 'https://exemple.org', onOpen: () => {} })
    const link = screen.getByRole('link', { name: /Consulter : Atelier à Genève/ })
    expect(link).toHaveAttribute('href', 'https://exemple.org')
    expect(link).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('link', { name: /Lire la suite/ })).toBeNull()
  })
})

// ── Modale ─────────────────────────────────────────────────────────────────
describe('MediaPostModal', () => {
  it('fermée (aucun article choisi) : rien n’est chargé', () => {
    render(<MediaPostModal slug={null} onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(fetchMediaPostBySlug).not.toHaveBeenCalled()
  })

  it('ouverte : charge l’article et affiche titre, informations, texte et documents', async () => {
    fetchMediaPostBySlug.mockResolvedValue(POST)
    render(<MediaPostModal slug="atelier-geneve" onClose={() => {}} />)

    expect(fetchMediaPostBySlug).toHaveBeenCalledWith('atelier-geneve')
    expect(await screen.findByText('Texte complet de l’article.')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Atelier à Genève' })).toBeInTheDocument()
    expect(screen.getByText('Chapô de l’article.')).toBeInTheDocument()
    expect(screen.getByText(/Source : Le Courrier/)).toBeInTheDocument()
    expect(screen.getByText(/2 min de lecture/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fiche du projet' })).toHaveAttribute('target', '_blank')
  })

  it('photo principale : plus en haut de la modale, mais en tête de la galerie (une seule fois)', async () => {
    fetchMediaPostBySlug.mockResolvedValue({ ...POST, image_url: '/uploads/images/principale.webp' })
    render(<MediaPostModal slug="atelier-geneve" onClose={() => {}} />)

    expect(await screen.findByText('En images')).toBeInTheDocument()
    const photos = screen.getAllByRole('img').filter(img => img.getAttribute('src') === '/uploads/images/principale.webp')
    expect(photos).toHaveLength(1)
  })

  it('erreur de chargement : message compréhensible', async () => {
    fetchMediaPostBySlug.mockRejectedValue(new Error('réseau'))
    render(<MediaPostModal slug="atelier-geneve" onClose={() => {}} />)
    expect(await screen.findByText(/Impossible d'afficher cet article/)).toBeInTheDocument()
  })
})
