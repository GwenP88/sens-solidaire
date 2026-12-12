// tests/unit/i18nRoutes.test.jsx
// Adresses bilingues (tâche 135) : français sans préfixe, anglais sous /en ; ouverture directe, sélecteur FR / EN, liens et hreflang.

import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'

import { localizePath, stripLangPrefix, langFromPath, switchLangPath } from '../../src/i18n/paths'
import App from '../../src/App'

// API simulée : toutes les fonctions répondent une liste vide (aucune requête réseau)
vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

// Ouverture directe (ou rechargement) d'une adresse : l'application démarre sur cette adresse
const openAt = (url) => {
  window.history.pushState({}, '', url)
  return render(<App />)
}

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

// ── Règles des adresses ──────────────────────────────────────────────────
describe('adresses bilingues', () => {
  it('ajoute /en aux pages publiques, garde filtres et ancres', () => {
    expect(localizePath('/', 'en')).toBe('/en')
    expect(localizePath('/missions', 'en')).toBe('/en/missions')
    expect(localizePath('/missions?filter=service_civique#liste', 'en')).toBe('/en/missions?filter=service_civique#liste')
    expect(localizePath('/missions', 'fr')).toBe('/missions')
  })

  it('ne touche ni au dashboard, ni aux fichiers, ni aux adresses externes, ni à une adresse déjà en anglais', () => {
    expect(localizePath('/admin/missions', 'en')).toBe('/admin/missions')
    expect(localizePath('/uploads/images/a.webp', 'en')).toBe('/uploads/images/a.webp')
    expect(localizePath('https://example.org', 'en')).toBe('https://example.org')
    expect(localizePath('/en/contact', 'en')).toBe('/en/contact')
  })

  it('reconnaît la langue dans l\'adresse sans confondre /en et un mot qui commence par « en »', () => {
    expect(langFromPath('/en')).toBe('en')
    expect(langFromPath('/en/missions/perou')).toBe('en')
    expect(langFromPath('/entreprise')).toBe('fr')
    expect(stripLangPrefix('/en')).toBe('/')
    expect(stripLangPrefix('/en/missions/perou')).toBe('/missions/perou')
  })

  it('page équivalente dans l\'autre langue', () => {
    expect(switchLangPath({ pathname: '/en/missions/perou', search: '?a=1', hash: '#x' }, 'fr')).toBe('/missions/perou?a=1#x')
    expect(switchLangPath({ pathname: '/missions/perou' }, 'en')).toBe('/en/missions/perou')
    expect(switchLangPath({ pathname: '/' }, 'en')).toBe('/en')
    expect(switchLangPath({ pathname: '/en' }, 'fr')).toBe('/')
  })
})

// ── Application complète ─────────────────────────────────────────────────
describe('application en anglais et en français', () => {
  it('ouverture directe d\'une adresse anglaise : page en anglais, <html lang="en">', async () => {
    openAt('/en/contact')
    expect(await screen.findByLabelText('First name *')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('liens de navigation en anglais : tous sous /en', async () => {
    openAt('/en/contact')
    await screen.findByLabelText('First name *')
    expect(screen.getAllByRole('link', { name: 'Contact' })[0]).toHaveAttribute('href', '/en/contact')
    expect(screen.getAllByRole('link', { name: 'Our impact' })[0]).toHaveAttribute('href', '/en/notre-impact')
    expect(screen.getByRole('link', { name: 'Legal notice' })).toHaveAttribute('href', '/en/mentions-legales')
    expect(screen.getAllByRole('link', { name: 'Donate' })[0]).toHaveAttribute('href', '/en/soutenir')

    // Tous les liens internes de la page (navigation, pied de page, formulaire) restent en anglais,
    // sauf le sélecteur de langue, seul lien vers la version française
    const internal = screen.getAllByRole('link')
      .filter(link => !link.hasAttribute('hreflang'))
      .map(link => link.getAttribute('href'))
      .filter(href => href?.startsWith('/'))
    expect(internal.length).toBeGreaterThan(10)
    expect(internal.filter(href => !href.startsWith('/en'))).toEqual([])
  })

  it('sélecteur : retour vers la même page en français, filtres et ancre conservés', async () => {
    openAt('/en/contact?origine=lettre#formulaire')
    await screen.findByLabelText('First name *')
    const toFrench = screen.getAllByRole('link', { name: 'Version française' })[0]
    expect(toFrench).toHaveAttribute('href', '/contact?origine=lettre#formulaire')
    expect(toFrench).toHaveAttribute('hreflang', 'fr')

    fireEvent.click(toFrench)
    expect(await screen.findByLabelText('Prénom *')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/contact')
    expect(document.documentElement.lang).toBe('fr')
  })

  it('en français : liens sans préfixe et sélecteur vers la page anglaise', async () => {
    openAt('/contact')
    await screen.findByLabelText('Prénom *')
    expect(screen.getByRole('link', { name: 'Mentions légales' })).toHaveAttribute('href', '/mentions-legales')
    const toEnglish = screen.getAllByRole('link', { name: 'English version' })[0]
    expect(toEnglish).toHaveAttribute('href', '/en/contact')

    fireEvent.click(toEnglish)
    expect(await screen.findByLabelText('First name *')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/en/contact')
  })

  it('référencement : la page déclare ses versions française et anglaise (hreflang)', async () => {
    openAt('/en/contact')
    await screen.findByLabelText('First name *')
    const href = (lang) => document.head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)?.getAttribute('href')
    expect(href('fr')).toBe(`https://www.sensolidaire.org/contact`)
    expect(href('en')).toBe(`https://www.sensolidaire.org/en/contact`)
    expect(href('x-default')).toBe(`https://www.sensolidaire.org/contact`)
    expect(document.head.querySelector('meta[property="og:locale"]')).toHaveAttribute('content', 'en_GB')
  })
})
