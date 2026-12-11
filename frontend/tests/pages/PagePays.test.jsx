// tests/pages/PagePays.test.jsx
// Pages /france et /suisse (tâche 172E) : listes demandées pour le bon pays, tarif dans la devise du pays, blocs vides masqués.

import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PagePays from '../../src/pages/PagePays'
import { fetchEducationSections, fetchFieldActions, fetchMediaPosts } from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchEducationSections: vi.fn(),
  fetchFieldActions: vi.fn(),
  fetchMediaPosts: vi.fn(),
}))

const SECTION = {
  id: 1, slug: 'eco-ecole', title: 'Label Éco-École', eyebrow: 'Programme international',
  audience: 'college', price_eur: '500 €', price_chf: '480 CHF',
}

beforeEach(() => {
  vi.clearAllMocks()
  fetchEducationSections.mockResolvedValue([SECTION])
  fetchFieldActions.mockResolvedValue([])
  fetchMediaPosts.mockResolvedValue([])
})

const renderPage = (pays) => render(<MemoryRouter><PagePays pays={pays} /></MemoryRouter>)

describe('Pages pays', () => {
  it('France : les trois listes sont demandées pour la France', async () => {
    renderPage('FRANCE')
    await screen.findByRole('heading', { level: 3, name: 'Label Éco-École' })
    expect(fetchEducationSections).toHaveBeenCalledWith('FRANCE')
    expect(fetchFieldActions).toHaveBeenCalledWith(null, 'FRANCE')
    expect(fetchMediaPosts).toHaveBeenCalledWith('FRANCE')
  })

  it('France : tarif en euros seulement', async () => {
    renderPage('FRANCE')
    expect(await screen.findByText('500 €')).toBeInTheDocument()
    expect(screen.queryByText('480 CHF')).toBeNull()
  })

  it('Suisse : titre du pays et tarif en francs suisses seulement', async () => {
    renderPage('SUISSE')
    expect(await screen.findByText('480 CHF')).toBeInTheDocument()
    expect(screen.queryByText('500 €')).toBeNull()
    expect(screen.getByRole('heading', { level: 1, name: 'Nos actions en Suisse' })).toBeInTheDocument()
  })

  it('blocs sans contenu masqués', async () => {
    renderPage('FRANCE')
    await screen.findByRole('heading', { level: 2, name: 'Éducation et sensibilisation' })
    expect(screen.queryByRole('heading', { level: 2, name: 'Actions terrain' })).toBeNull()
    expect(screen.queryByRole('heading', { level: 2, name: 'Actualités' })).toBeNull()
  })

  it('aucun contenu : message clair', async () => {
    fetchEducationSections.mockResolvedValue([])
    renderPage('SUISSE')
    expect(await screen.findByText(/Aucun contenu n'est encore publié pour la Suisse/)).toBeInTheDocument()
  })

  it("aucun lien vers l'autre pays", async () => {
    renderPage('FRANCE')
    await screen.findByText('500 €')
    const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'))
    expect(hrefs).not.toContain('/suisse')
  })
})
