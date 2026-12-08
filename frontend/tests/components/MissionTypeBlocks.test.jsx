// tests/components/MissionTypeBlocks.test.jsx
// Blocs communs aux sections de la page Missions (tâche 191, étape C1) : masqués si vides, affichés sinon.

import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import MissionTypeTestimonials from '../../src/components/missions/MissionTypeTestimonials'
import MissionTypeActions from '../../src/components/missions/MissionTypeActions'
import MissionTypeGallery from '../../src/components/missions/MissionTypeGallery'

const renderInRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('Blocs des sections de la page Missions', () => {
  it('n\'affichent rien quand la liste est vide', () => {
    const { container } = renderInRouter(
      <>
        <MissionTypeTestimonials testimonials={[]} type="groupe_jeunes" subtitle="Sous-titre" />
        <MissionTypeActions actions={[]} />
        <MissionTypeGallery items={[]} />
      </>
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('témoignages : titre par défaut et lien vers les témoignages du bon type', () => {
    const testimonial = { id: 1, content: 'Une belle expérience', author_name: 'Léa', mission: null, avatar_url: null }
    renderInRouter(<MissionTypeTestimonials testimonials={[testimonial]} type="groupe_jeunes" subtitle="Sous-titre" />)
    expect(screen.getByRole('heading', { name: "Ils ont vécu l'aventure" })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voir tous les témoignages/ })).toHaveAttribute('href', '/temoignages?type=groupe_jeunes')
  })

  it('témoignages : un titre propre à la section remplace le titre par défaut', () => {
    const testimonial = { id: 1, content: 'Mission utile', author_name: 'Sam', mission: null, avatar_url: null }
    renderInRouter(
      <MissionTypeTestimonials testimonials={[testimonial]} type="conge_solidaire" title="Des collaborateurs engagés sur le terrain" subtitle="Sous-titre" />
    )
    expect(screen.getByRole('heading', { name: 'Des collaborateurs engagés sur le terrain' })).toBeInTheDocument()
  })

  it('actions terrain et galerie : titres de bloc affichés quand il y a du contenu', () => {
    const action = { id: 1, slug: 'puits', title: 'Puits au Sénégal', description: 'Résumé', image_url: null, tags: [], odds: [], countries: [] }
    const photo = { id: 1, file_url: '/uploads/images/photo.webp', label: 'Atelier' }
    renderInRouter(
      <>
        <MissionTypeActions actions={[action]} />
        <MissionTypeGallery items={[photo]} />
      </>
    )
    expect(screen.getByText('Notre impact sur le terrain')).toBeInTheDocument()
    expect(screen.getByText('Des images au cœur de l’action')).toBeInTheDocument()
  })
})
