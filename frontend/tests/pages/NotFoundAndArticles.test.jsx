// tests/pages/NotFoundAndArticles.test.jsx
// Page introuvable (FR / EN, non référencée) et adresse propre des articles (/medias-et-actualites/<slug>) :
// ouverture directe (= rechargement), dans les deux langues, sur l'application complète avec l'API simulée.

import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'

import App from '../../src/App'
import { fetchMediaPosts, fetchMediaPostBySlug, fetchMissionBySlug } from '../../src/services/api'

// API simulée : listes vides par défaut, réglées test par test pour les missions et les articles
vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

const ARTICLE = {
  slug: 'atelier-geneve', title: 'Atelier à Genève', short_description: 'Résumé de l’atelier.',
  theme: 'Événement', date: '2026-03-01', image_url: null, external_url: null,
}
const MISSION = { slug: 'perou', title: 'Mission au Pérou', type: 'volontariat_individuel', country: 'Pérou', media: [] }

const SITE = 'https://www.sensolidaire.org'
const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')
const alternate = (lang) => document.head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)?.getAttribute('href')

// Ouverture directe (ou rechargement) d'une adresse
const openAt = (url) => {
  window.history.pushState({}, '', url)
  return render(<App />)
}

beforeEach(() => {
  fetchMediaPosts.mockResolvedValue([ARTICLE])
  fetchMediaPostBySlug.mockResolvedValue({ ...ARTICLE, content: 'Texte complet.', media: [] })
  fetchMissionBySlug.mockImplementation((slug) =>
    slug === 'perou' ? Promise.resolve(MISSION) : Promise.reject(new Error('introuvable')))
})

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

// ── Page introuvable ─────────────────────────────────────────────────────
describe('page introuvable', () => {
  it('adresse inconnue en français : page introuvable, non référencée, sans paires de langues', async () => {
    openAt('/page-qui-n-existe-pas')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: "Retour à l'accueil" })).toHaveAttribute('href', '/')
    await waitFor(() => expect(robots()).toBe('noindex, nofollow'))
    expect(alternate('en')).toBeUndefined()
  })

  it('adresse inconnue sous /en : page en anglais, liens en anglais', async () => {
    openAt('/en/unknown-page')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute('href', '/en')
    expect(document.documentElement.lang).toBe('en')
    await waitFor(() => expect(robots()).toBe('noindex, nofollow'))
  })

  it('mission inexistante : page introuvable avec lien vers les missions, non référencée', async () => {
    openAt('/missions/mission-inexistante')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir toutes les missions' })).toHaveAttribute('href', '/missions')
    await waitFor(() => expect(robots()).toBe('noindex, nofollow'))
  })

  it('mission inexistante sous /en : page en anglais, lien vers /en/missions', async () => {
    openAt('/en/missions/mission-inexistante')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all missions' })).toHaveAttribute('href', '/en/missions')
  })
})

// ── Mission publiée, ouverture directe ───────────────────────────────────
// Fiche non traduite (contenu encore en français, tâche 135, choix du 12 décembre) : page anglaise consultable
// mais non référencée, aucune paire FR / EN ; une fois traduite (translated envoyé par le serveur) : paires déclarées.
describe('mission publiée', () => {
  it('française, non traduite : référencée, sans paire FR / EN', async () => {
    openAt('/missions/perou')
    expect(await screen.findAllByText('Mission au Pérou')).not.toHaveLength(0)
    await waitFor(() => expect(robots()).toBe('index, follow'))
    expect(canonical()).toBe(`${SITE}/missions/perou`)
    expect(alternate('fr')).toBeUndefined()
    expect(alternate('en')).toBeUndefined()
  })

  it('anglaise, non traduite : consultable, non référencée (liens suivis), sans paire FR / EN', async () => {
    openAt('/en/missions/perou')
    expect(await screen.findAllByText('Mission au Pérou')).not.toHaveLength(0)
    await waitFor(() => expect(robots()).toBe('noindex, follow'))
    expect(canonical()).toBe(`${SITE}/en/missions/perou`)
    expect(alternate('en')).toBeUndefined()
  })

  it('anglaise, traduite : référencée, avec ses paires FR / EN', async () => {
    fetchMissionBySlug.mockResolvedValue({ ...MISSION, translated: true })
    openAt('/en/missions/perou')
    expect(await screen.findAllByText('Mission au Pérou')).not.toHaveLength(0)
    await waitFor(() => expect(robots()).toBe('index, follow'))
    expect(alternate('fr')).toBe(`${SITE}/missions/perou`)
    expect(alternate('en')).toBe(`${SITE}/en/missions/perou`)
  })
})

// ── Adresse propre d'un article ──────────────────────────────────────────
describe('article par son adresse', () => {
  it('ouverture directe : l’article s’ouvre, avec son titre et son adresse de référence (non traduit : sans paire FR / EN)', async () => {
    openAt('/medias-et-actualites/atelier-geneve')
    expect(await screen.findByRole('dialog', { name: 'Atelier à Genève' })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Atelier à Genève | Sens Solidaires'))
    expect(robots()).toBe('index, follow')
    expect(canonical()).toBe(`${SITE}/medias-et-actualites/atelier-geneve`)
    expect(alternate('en')).toBeUndefined()
  })

  it('article traduit : paires FR / EN déclarées', async () => {
    fetchMediaPosts.mockResolvedValue([{ ...ARTICLE, translated: true }])
    openAt('/medias-et-actualites/atelier-geneve')
    await screen.findByRole('dialog', { name: 'Atelier à Genève' })
    await waitFor(() => expect(alternate('en')).toBe(`${SITE}/en/medias-et-actualites/atelier-geneve`))
  })

  it('ouverture directe en anglais : même article, page en anglais', async () => {
    openAt('/en/medias-et-actualites/atelier-geneve')
    expect(await screen.findByRole('dialog', { name: 'Atelier à Genève' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    await waitFor(() => expect(canonical()).toBe(`${SITE}/en/medias-et-actualites/atelier-geneve`))
  })

  it('fermeture après ouverture directe : retour à la liste des articles', async () => {
    openAt('/medias-et-actualites/atelier-geneve')
    await screen.findByRole('dialog', { name: 'Atelier à Genève' })
    fireEvent.click(screen.getByRole('button', { name: /fermer/i }))
    await waitFor(() => expect(window.location.pathname).toBe('/medias-et-actualites'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('depuis la liste : le clic ouvre l’article et met son adresse dans la barre', async () => {
    openAt('/medias-et-actualites')
    fireEvent.click(await screen.findByRole('link', { name: 'Lire la suite : Atelier à Genève' }))
    expect(await screen.findByRole('dialog', { name: 'Atelier à Genève' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/medias-et-actualites/atelier-geneve')
  })

  it('article inconnu ou retiré : page introuvable avec lien vers les articles', async () => {
    openAt('/medias-et-actualites/article-retire')
    expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir tous les articles' })).toHaveAttribute('href', '/medias-et-actualites')
    await waitFor(() => expect(robots()).toBe('noindex, nofollow'))
  })

  it('article qui renvoie vers un autre site : ouvert par son adresse, mais non référencé', async () => {
    fetchMediaPosts.mockResolvedValue([{ ...ARTICLE, external_url: 'https://exemple.org' }])
    openAt('/medias-et-actualites/atelier-geneve')
    await screen.findByRole('dialog', { name: 'Atelier à Genève' })
    await waitFor(() => expect(robots()).toBe('noindex, nofollow'))
  })
})
