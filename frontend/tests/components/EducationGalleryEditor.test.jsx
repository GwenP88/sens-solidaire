// tests/components/EducationGalleryEditor.test.jsx
// Galerie du dashboard, domaine Éducation : filtres sur une ligne, choix de la section, enregistrement des photos seules.

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import EducationGalleryEditor from '../../src/components/admin/EducationGalleryEditor'
import {
  fetchAdminEducationSections, fetchAdminEducationSectionById, updateEducationSectionPhotos,
} from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchAdminEducationSections: vi.fn(),
  fetchAdminEducationSectionById: vi.fn(),
  updateEducationSectionPhotos: vi.fn(),
  uploadAdminFile: vi.fn(),
}))

const SECTION = {
  id: 11, title: 'Ateliers scolaires', is_active: true,
  images: [{ file_url: '/uploads/images/atelier.webp', label: 'Atelier en classe' }],
  buttons: [{ label: 'Programme', file_url: '/uploads/documents/programme.pdf' }],
}

beforeEach(() => {
  vi.clearAllMocks()
  fetchAdminEducationSections.mockResolvedValue([SECTION, { id: 9, title: 'Label Éco-École', is_active: false }])
  fetchAdminEducationSectionById.mockResolvedValue(SECTION)
  updateEducationSectionPhotos.mockResolvedValue({})
})

describe('EducationGalleryEditor', () => {
  it('« Domaine » et « Section » sur la même ligne de filtres', async () => {
    render(<EducationGalleryEditor domaineSelect={<label>Domaine<select /></label>} />)
    const section = await screen.findByLabelText('Section')
    expect(screen.getByText('Domaine').closest('.grid')).toBe(section.closest('.grid'))
  })

  it('liste les sections et signale celles qui sont masquées', async () => {
    render(<EducationGalleryEditor />)
    expect(await screen.findByRole('option', { name: 'Ateliers scolaires' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Label Éco-École (masquée)' })).toBeInTheDocument()
  })

  it('enregistre les photos seules : les boutons de la section ne sont pas envoyés', async () => {
    render(<EducationGalleryEditor />)
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer les photos' }))

    // Délai large : la suite complète charge la machine
    expect(await screen.findByText('Photos enregistrées.', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(updateEducationSectionPhotos).toHaveBeenCalledWith(11, [
      // label_en : légende anglaise (tâche 135), vide ici
      { file_url: '/uploads/images/atelier.webp', label: 'Atelier en classe', label_en: null },
    ])
  })

  it("pas de bouton « Enregistrer » tant que les photos de la section ne sont pas chargées (sinon elles seraient effacées)", async () => {
    let deliver
    fetchAdminEducationSectionById.mockReturnValue(new Promise(resolve => { deliver = resolve }))
    render(<EducationGalleryEditor />)

    await screen.findByRole('option', { name: 'Ateliers scolaires' })
    expect(screen.queryByRole('button', { name: 'Enregistrer les photos' })).toBeNull()
    expect(screen.getByText('Chargement des photos...')).toBeInTheDocument()

    deliver(SECTION)
    expect(await screen.findByRole('button', { name: 'Enregistrer les photos' })).toBeInTheDocument()
  })

  it('erreur du serveur : message affiché à la cliente', async () => {
    updateEducationSectionPhotos.mockRejectedValue(new Error("Échec de l'enregistrement des photos."))
    render(<EducationGalleryEditor />)
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer les photos' }))
    expect(await screen.findByText("Échec de l'enregistrement des photos.", {}, { timeout: 5000 })).toBeInTheDocument()
  })
})
