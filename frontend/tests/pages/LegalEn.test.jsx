// tests/pages/LegalEn.test.jsx
// Pages légales en anglais (tâche 135) : mentions légales, confidentialité et cookies ouvertes sous /en, sur l'application complète avec l'API simulée.

import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'

import App from '../../src/App'

// API simulée : toutes les fonctions renvoient une liste vide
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

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

describe('pages légales en anglais', () => {
  it.each([
    ['/en/mentions-legales', 'Legal notice', 'Publication director: Delphine Thibaut'],
    ['/en/confidentialite', 'Privacy policy', 'Data controller'],
    ['/en/cookies', 'Cookie policy', 'Reset my cookie preferences'],
  ])('%s : titre, onglet et date en anglais', async (url, title, text) => {
    openAt(url)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.getByText('Last updated: June 2026')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
    await waitFor(() => expect(document.title).toBe(`${title} | Sens Solidaires`))
  })

  it('mentions légales : les liens internes restent en anglais', async () => {
    openAt('/en/mentions-legales')
    expect(await screen.findByRole('link', { name: 'privacy policy' })).toHaveAttribute('href', '/en/confidentialite')
    expect(screen.getByRole('link', { name: 'cookie policy' })).toHaveAttribute('href', '/en/cookies')
  })

  it('version française inchangée', async () => {
    openAt('/mentions-legales')
    expect(await screen.findByRole('heading', { level: 1, name: 'Mentions légales' })).toBeInTheDocument()
    expect(screen.getByText('Dernière mise à jour : juin 2026')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'politique de confidentialité' })).toHaveAttribute('href', '/confidentialite')
  })
})
