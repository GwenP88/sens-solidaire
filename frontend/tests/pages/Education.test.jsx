// tests/pages/Education.test.jsx
// Page publique /education-sensibilisation : sections venues du dashboard, menu d'ancres généré, encadré « Informations pratiques » (tâche 172),
// bouton principal à côté du titre, cartes atelier (fiche PDF, texte complet en modale).

import { render, screen, within, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Education from '../../src/pages/Education'

const section = (id, title, extra = {}) => ({
  id, slug: `section-${id}`, title, eyebrow: null,
  content: 'Texte de présentation.', audience: null, price_eur: null, price_chf: null, price_detail: null,
  items: [], images: [], buttons: [],
  ...extra,
})

vi.mock('../../src/services/api', () => ({
  fetchEducationSections: vi.fn(() => Promise.resolve([
    section(1, 'Label Éco-École', {
      content: 'Premier paragraphe.\n\nApports :\n- Expression écrite\n- Anglais',
      audience: 'college,lycee',
      price_eur: '500 €',
      price_chf: '480 CHF',
      buttons: [
        { id: 10, label: "S'inscrire", file_url: 'https://www.eco-ecole.org/' },
        { id: 11, label: 'Nous contacter', file_url: '/contact' },
      ],
    }),
    section(2, 'Ateliers scolaires', {
      price_eur: 'Gratuit', price_chf: 'gratuit',
      items: [
        // Carte avec fiche PDF et texte de plus de 300 caractères (coupé sur la carte)
        { id: 20, slug: 'atelier-foret', title: 'Atelier forêt', type: 'Atelier', public: 'primaire',
          content: `Début forêt. ${'arbre '.repeat(60)}\n\nFin cachée forêt.`,
          external_url: 'https://exemple.org/fiche-foret.pdf' },
        // Carte sans PDF, texte court
        { id: 21, slug: 'atelier-mer', title: 'Atelier mer', type: 'Atelier', public: 'primaire',
          content: 'Texte mer.', external_url: null },
      ],
    }),
  ])),
}))

const renderPage = () => render(<MemoryRouter><Education /></MemoryRouter>)

describe('Page Éducation & sensibilisation', () => {
  it('affiche les sections du dashboard, dans leur ordre', async () => {
    renderPage()
    await screen.findByRole('heading', { level: 2, name: 'Ateliers scolaires' }) // attend la réponse de l'API
    const texts = screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)
    expect(texts.indexOf('Label Éco-École')).toBeLessThan(texts.indexOf('Ateliers scolaires'))
  })

  it("menu d'ancres généré à partir des sections", async () => {
    renderPage()
    await screen.findAllByText('Label Éco-École')
    // Chaque titre apparaît deux fois : dans le menu d'ancres et comme titre de section
    expect(screen.getAllByText('Label Éco-École')).toHaveLength(2)
    expect(screen.getAllByText('Ateliers scolaires')).toHaveLength(2)
  })

  it('mise en forme du texte : « - » devient une puce', async () => {
    renderPage()
    expect(await screen.findByText('Expression écrite')).toBeInTheDocument()
    expect(screen.getByText('Expression écrite').closest('li')).not.toBeNull()
  })

  it('informations pratiques : public en clair, tarif en euros et en francs suisses', async () => {
    renderPage()
    const aside = (await screen.findAllByRole('complementary'))[0]
    expect(within(aside).getByText('Collège, Lycée')).toBeInTheDocument()
    expect(within(aside).getByText('500 € · 480 CHF')).toBeInTheDocument()
  })

  it('tarif identique dans les deux devises (« Gratuit ») : affiché une seule fois', async () => {
    renderPage()
    expect(await screen.findByText('Gratuit')).toBeInTheDocument()
  })

  it('boutons : autre site en nouvel onglet, page du site en lien interne', async () => {
    renderPage()
    const external = await screen.findByRole('link', { name: "S'inscrire" })
    expect(external).toHaveAttribute('target', '_blank')
    const internal = screen.getByRole('link', { name: 'Nous contacter' })
    expect(internal).toHaveAttribute('href', '/contact')
    expect(internal).not.toHaveAttribute('target')
  })

  it('« Nous contacter → » à côté du titre de chaque section, hors de l\'encadré', async () => {
    renderPage()
    await screen.findByRole('heading', { level: 2, name: 'Ateliers scolaires' })
    // Une par section (le bloc contact du bas de page a aussi le sien)
    for (const id of ['section-1', 'section-2']) {
      const link = within(document.getElementById(id)).getByRole('link', { name: 'Nous contacter →' })
      expect(link).toHaveAttribute('href', '/contact')
      expect(link.closest('aside')).toBeNull()
    }
  })

  it('boutons de la section dans l\'encadré : 1er en primary (orange), 2e en secondary', async () => {
    renderPage()
    const first = await screen.findByRole('link', { name: "S'inscrire" })
    const second = screen.getByRole('link', { name: 'Nous contacter' })
    expect(first.closest('aside')).not.toBeNull()
    expect(second.closest('aside')).not.toBeNull()
    expect(first.className).toContain('bg-accent')
    expect(second.className).toContain('bg-primary')
  })

  it('carte atelier : fiche PDF en nouvel onglet, texte long coupé, plus de « Lire la suite »', async () => {
    renderPage()
    const pdf = await screen.findAllByRole('link', { name: 'Télécharger la fiche (PDF)' })
    expect(pdf[0]).toHaveAttribute('href', 'https://exemple.org/fiche-foret.pdf')
    expect(pdf[0]).toHaveAttribute('target', '_blank')
    expect(screen.getAllByText(/^Début forêt\..*…$/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Fin cachée forêt/)).toBeNull()
    expect(screen.queryByText(/Lire la suite/)).toBeNull()
  })

  it('clic sur la carte : modale avec le texte entier et la fiche PDF, sans changer de page', async () => {
    renderPage()
    const [card] = await screen.findAllByRole('button', { name: 'Atelier forêt' })
    fireEvent.click(card)
    const dialog = screen.getByRole('dialog', { name: 'Atelier forêt' })
    expect(within(dialog).getByText(/Fin cachée forêt/)).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'Télécharger la fiche (PDF)' })).toHaveAttribute('target', '_blank')
  })
})
