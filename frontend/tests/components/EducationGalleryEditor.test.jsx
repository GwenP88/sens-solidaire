// tests/components/EducationGalleryEditor.test.jsx
// Galerie du dashboard, domaine Éducation : choix de la section, enregistrement des photos sans effacer les boutons.

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import EducationGalleryEditor from '../../src/components/admin/EducationGalleryEditor'
import {
  fetchAdminEducationSections, fetchAdminEducationSectionById, updateEducationSectionMedia,
} from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchAdminEducationSections: vi.fn(),
  fetchAdminEducationSectionById: vi.fn(),
  updateEducationSectionMedia: vi.fn(),
  uploadAdminFile: vi.fn(),
}))

const SECTION = {
  id: 11, title: 'Ateliers scolaires', is_active: true,
  images: [{ file_url: '/uploads/images/atelier.webp', label: 'Atelier en classe' }],
  buttons: [{ label: 'Nous contacter', file_url: '/contact' }],
}

beforeEach(() => {
  vi.clearAllMocks()
  fetchAdminEducationSections.mockResolvedValue([SECTION, { id: 9, title: 'Label Éco-École', is_active: false }])
  fetchAdminEducationSectionById.mockResolvedValue(SECTION)
  updateEducationSectionMedia.mockResolvedValue({})
})

describe('EducationGalleryEditor', () => {
  it('liste les sections et signale celles qui sont masquées', async () => {
    render(<EducationGalleryEditor />)
    expect(await screen.findByRole('option', { name: 'Ateliers scolaires' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Label Éco-École (masquée)' })).toBeInTheDocument()
  })

  it('enregistre les photos en renvoyant les boutons actuels de la section (jamais effacés)', async () => {
    render(<EducationGalleryEditor />)
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer les photos' }))

    // Attend la fin de l'enregistrement (délai large : la suite complète charge la machine)
    expect(await screen.findByText('Photos enregistrées.', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(updateEducationSectionMedia).toHaveBeenCalledWith(11, {
      images: [{ file_url: '/uploads/images/atelier.webp', label: 'Atelier en classe' }],
      buttons: [{ label: 'Nous contacter', url: '/contact' }],
    })
  })

  it("erreur du serveur : message affiché à la cliente", async () => {
    updateEducationSectionMedia.mockRejectedValue(new Error("Échec de l'enregistrement des photos et des boutons."))
    render(<EducationGalleryEditor />)
    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer les photos' }))
    expect(await screen.findByText("Échec de l'enregistrement des photos et des boutons.", {}, { timeout: 5000 })).toBeInTheDocument()
  })
})
