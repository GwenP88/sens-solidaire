// tests/pages/ContenusAnglais.test.jsx
// Version anglaise des contenus (tâche 135), site public : langue demandée au serveur, texte resté en français signalé,
// documents « PDF in French », témoignages dans leur langue d'origine. Application complète, API simulée.

import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'

import App from '../../src/App'
import { fetchMissionBySlug, fetchActivityReports } from '../../src/services/api'
import { publicFetch, setApiLanguage } from '../../src/services/api/client'
import TestimonialCard from '../../src/components/testimonials/TestimonialCard'

vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

// Mission telle que renvoyée par le serveur (?lang=en : champs déjà choisis, translated calculé)
const MISSION = {
  slug: 'perou', title: 'Mission au Pérou', short_description: 'Résumé', type: 'volontariat_individuel',
  country: 'Pérou', description: 'Description en français.', pricing: [], locations: [],
  admin_info: 'Visa', media: [{ file_type: 'pdf', file_url: '/uploads/documents/guide.pdf', lang: 'fr' }],
}

const openAt = (url) => {
  window.history.pushState({}, '', url)
  return render(<App />)
}

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
  setApiLanguage('fr')
})

// ── Langue demandée au serveur ───────────────────────────────────────────
describe('lectures publiques', () => {
  const realFetch = globalThis.fetch
  beforeEach(() => { globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true })) })
  afterEach(() => { globalThis.fetch = realFetch })

  it('site français : adresse inchangée', async () => {
    setApiLanguage('fr')
    await publicFetch('/api/missions?type=x')
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/missions?type=x', undefined)
  })

  it('site anglais : ?lang=en ajouté, avec ou sans paramètres existants', async () => {
    setApiLanguage('en')
    await publicFetch('/api/missions?type=x')
    await publicFetch('/api/missions/perou')
    expect(globalThis.fetch).toHaveBeenNthCalledWith(1, '/api/missions?type=x&lang=en', undefined)
    expect(globalThis.fetch).toHaveBeenNthCalledWith(2, '/api/missions/perou?lang=en', undefined)
  })

  it('la langue suit l\'adresse de la page affichée', async () => {
    fetchMissionBySlug.mockResolvedValue(MISSION)
    openAt('/en/missions/perou')
    await screen.findByRole('heading', { level: 1, name: 'Mission au Pérou' })
    globalThis.fetch.mockClear()
    await publicFetch('/api/partners')
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/partners?lang=en', undefined)
  })
})

// ── Fiche non traduite / traduite ────────────────────────────────────────
describe('page mission', () => {
  it('site anglais, fiche non traduite : texte annoncé en français, guide « PDF in French »', async () => {
    fetchMissionBySlug.mockResolvedValue(MISSION)
    openAt('/en/missions/perou')
    const title = await screen.findByRole('heading', { level: 1, name: 'Mission au Pérou' })
    expect(title).toHaveAttribute('lang', 'fr')
    expect(screen.getByText('Description en français.')).toHaveAttribute('lang', 'fr')
    expect(screen.getByRole('link', { name: /\(PDF in French\)/ })).toHaveAttribute('href', '/uploads/documents/guide.pdf')
  })

  it('site anglais, fiche traduite avec guide anglais : aucune mention de français', async () => {
    fetchMissionBySlug.mockResolvedValue({
      ...MISSION, title: 'Volunteering in Peru', description: 'English description.', translated: true,
      media: [{ file_type: 'pdf', file_url: '/uploads/documents/guide-en.pdf', lang: 'en' }],
    })
    openAt('/en/missions/perou')
    const title = await screen.findByRole('heading', { level: 1, name: 'Volunteering in Peru' })
    expect(title).not.toHaveAttribute('lang')
    expect(screen.getByText('English description.')).not.toHaveAttribute('lang')
    expect(screen.queryByText(/in French/)).not.toBeInTheDocument()
  })

  it('site français : jamais de marquage de langue sur le contenu', async () => {
    fetchMissionBySlug.mockResolvedValue(MISSION)
    openAt('/missions/perou')
    const title = await screen.findByRole('heading', { level: 1, name: 'Mission au Pérou' })
    expect(title).not.toHaveAttribute('lang')
    expect(screen.queryByText(/\(en français\)/)).not.toBeInTheDocument()
  })
})

// ── Rapports d'activité ──────────────────────────────────────────────────
describe('rapports d\'activité', () => {
  it('site anglais : PDF anglais proposé s\'il existe, sinon le français signalé', async () => {
    fetchActivityReports.mockResolvedValue([
      { annee: 2025, url: '/uploads/documents/2025-en.pdf', url_en: '/uploads/documents/2025-en.pdf' },
      { annee: 2024, url: '/uploads/documents/2024.pdf', url_en: null },
    ])
    openAt('/en/rapports-activite')
    await waitFor(() => expect(screen.getAllByRole('link', { name: /Download/ })).toHaveLength(2))
    const links = screen.getAllByRole('link', { name: /Download/ })
    expect(links.find(l => l.getAttribute('href') === '/uploads/documents/2025-en.pdf').textContent).not.toMatch(/in French/)
    expect(links.find(l => l.getAttribute('href') === '/uploads/documents/2024.pdf').textContent).toMatch(/in French/)
  })
})

// ── Témoignages ──────────────────────────────────────────────────────────
describe('témoignages', () => {
  it('citation annoncée dans sa langue d\'origine, jamais traduite', () => {
    render(<TestimonialCard quote="Une expérience incroyable." name="Léa" mission="Pérou" language="fr" />)
    expect(screen.getByText('Une expérience incroyable.')).toHaveAttribute('lang', 'fr')
  })
})
