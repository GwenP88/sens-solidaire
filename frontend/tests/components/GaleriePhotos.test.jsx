// tests/components/GaleriePhotos.test.jsx
// Galerie photos partagée (détail mission, page Éducation) : titre au bon niveau, sous-titre, rien sans photo.

import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import GaleriePhotos from '../../src/components/ui/GaleriePhotos'

const IMAGES = [{ file_url: '/uploads/images/a.webp', label: 'Élèves au jardin' }]

describe('GaleriePhotos', () => {
  it('titre (h2 par défaut), sous-titre et photos avec leur texte alternatif', () => {
    render(<GaleriePhotos images={IMAGES} title="Plongez dans l'aventure" subtitle="Explorez la mission." />)
    expect(screen.getByRole('heading', { level: 2, name: "Plongez dans l'aventure" })).toBeInTheDocument()
    expect(screen.getByText('Explorez la mission.')).toBeInTheDocument()
    expect(screen.getAllByAltText('Élèves au jardin').length).toBeGreaterThan(0)
  })

  it('dans une section qui a déjà son titre : h3, même apparence', () => {
    render(<GaleriePhotos images={IMAGES} title="Apprendre et agir ensemble" headingLevel="h3" />)
    const heading = screen.getByRole('heading', { level: 3, name: 'Apprendre et agir ensemble' })
    expect(heading.className).toContain('h2-style')
  })

  it('aucune photo : rien ne s\'affiche', () => {
    const { container } = render(<GaleriePhotos images={[]} title="Titre" />)
    expect(container).toBeEmptyDOMElement()
  })
})
