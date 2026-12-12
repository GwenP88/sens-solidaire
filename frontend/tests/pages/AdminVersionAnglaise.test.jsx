// tests/pages/AdminVersionAnglaise.test.jsx
// Version anglaise dans le dashboard (tâche 135) : champs anglais chargés et envoyés, légendes et boutons anglais, PDF anglais, langue des témoignages.

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import LocationFormPage from '../../src/pages/admin/LocationFormPage'
import LocationsPage from '../../src/pages/admin/LocationsPage'
import FieldActionFormPage from '../../src/pages/admin/FieldActionFormPage'
import MediaPostFormPage from '../../src/pages/admin/MediaPostFormPage'
import EducationSectionFormPage from '../../src/pages/admin/EducationSectionFormPage'
import EducationItemFormPage from '../../src/pages/admin/EducationItemFormPage'
import TeamMemberFormPage from '../../src/pages/admin/TeamMemberFormPage'
import ActivityReportEditModal from '../../src/components/admin/ActivityReportEditModal'
import TestimonialEditModal from '../../src/components/admin/TestimonialEditModal'
import EducationGalleryEditor from '../../src/components/admin/EducationGalleryEditor'
import * as api from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  uploadAdminFile: vi.fn(),
  translateTexts: vi.fn(),
  fetchCountryNames: vi.fn(() => Promise.resolve([])),
  fetchAdminMissions: vi.fn(() => Promise.resolve([])),
  fetchMissions: vi.fn(() => Promise.resolve([])),
  // Lieux
  fetchAdminLocations: vi.fn(),
  fetchAdminLocationById: vi.fn(),
  createLocation: vi.fn(),
  updateLocation: vi.fn(),
  updateLocationMedia: vi.fn(),
  toggleLocationActive: vi.fn(),
  hardDeleteLocation: vi.fn(),
  createDelegation: vi.fn(),
  updateDelegation: vi.fn(),
  // Actions terrain
  fetchAdminFieldActionById: vi.fn(),
  createFieldAction: vi.fn(),
  updateFieldAction: vi.fn(),
  updateFieldActionMedia: vi.fn(),
  // Articles
  fetchAdminMediaPostById: vi.fn(),
  createMediaPost: vi.fn(),
  updateMediaPost: vi.fn(),
  fetchMediaPostThemes: vi.fn(() => Promise.resolve([])),
  updateMediaPostMedia: vi.fn(),
  // Éducation
  fetchAdminEducationSections: vi.fn(() => Promise.resolve([])),
  fetchAdminEducationSectionById: vi.fn(),
  createEducationSection: vi.fn(),
  updateEducationSection: vi.fn(),
  updateEducationSectionButtons: vi.fn(),
  updateEducationSectionPhotos: vi.fn(),
  fetchAdminEducationItems: vi.fn(() => Promise.resolve([])),
  fetchAdminEducationItemById: vi.fn(),
  createEducationItem: vi.fn(),
  updateEducationItem: vi.fn(),
  // Équipe, rapports, témoignages
  fetchAdminTeamMemberById: vi.fn(),
  createTeamMember: vi.fn(),
  updateTeamMember: vi.fn(),
  createActivityReport: vi.fn(),
  updateActivityReport: vi.fn(),
  createAdminTestimonial: vi.fn(),
  updateTestimonial: vi.fn(),
}))

// Formulaire en modification : route d'édition + route de retour
// path : adresse réelle (« /admin/lieux/3/edit ») ; le dernier nombre devient le paramètre :id de la route
const renderEdit = (path, element, back) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path={path.replace(/\/\d+\//, '/:id/')} element={element} />
      <Route path={back} element={<p>Retour à la liste</p>} />
    </Routes>
  </MemoryRouter>
)

const field = (name) => document.querySelector(`[name="${name}"]`)
const type = (name, value) => fireEvent.change(field(name), { target: { name, value } })
const waitForValue = (name, value) => waitFor(() => expect(field(name)).toHaveValue(value))

beforeEach(() => {
  vi.clearAllMocks()
})

// ── LIEUX ───────────────────────────────────────────────────────────────

describe('Lieux — version anglaise', () => {
  const LOCATION = {
    id: 3, name: 'École de Cusco', country: 'Pérou', description: 'Une école.', mission_ss: 'Soutien scolaire.',
    map_url: '', website_url: '', missions: [],
    image_url: '/uploads/images/ecole.webp', image_alt: 'Cour de récréation', image_alt_en: 'Playground',
    gallery: [{ file_url: '/uploads/images/classe.webp', label: 'Salle de classe', label_en: 'Classroom' }],
    description_en: 'A school.', mission_ss_en: 'Tutoring.',
  }

  it('charge les textes et légendes anglais, puis les envoie avec le français', async () => {
    api.fetchAdminLocationById.mockResolvedValue(LOCATION)
    api.updateLocation.mockResolvedValue({})
    api.updateLocationMedia.mockResolvedValue({})
    renderEdit('/admin/lieux/3/edit', <LocationFormPage />, '/admin/lieux')

    await waitForValue('description_en', 'A school.')
    expect(field('mission_ss_en')).toHaveValue('Tutoring.')
    expect(screen.getByDisplayValue('Playground')).toBeInTheDocument()

    type('description_en', 'A primary school.')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(api.updateLocation).toHaveBeenCalledWith(3, expect.objectContaining({
      description_en: 'A primary school.', mission_ss_en: 'Tutoring.', image_alt_en: 'Playground',
    })))
    expect(api.updateLocationMedia).toHaveBeenCalledWith(3, [
      { file_url: '/uploads/images/classe.webp', label: 'Salle de classe', label_en: 'Classroom' },
    ])
  })

  it('liste : colonne « Version anglaise » d\'après `translated`', async () => {
    api.fetchAdminLocations.mockResolvedValue([
      { id: 1, name: 'Lieu traduit', country: 'Pérou', is_active: true, translated: true },
      { id: 2, name: 'Lieu à traduire', country: 'Kenya', is_active: true, translated: false },
    ])
    render(<MemoryRouter><LocationsPage /></MemoryRouter>)
    expect(await screen.findByText('Version anglaise')).toBeInTheDocument()
    expect(screen.getByText('Complète')).toBeInTheDocument()
    expect(screen.getByText('À traduire')).toBeInTheDocument()
  })
})

// ── ACTIONS TERRAIN ─────────────────────────────────────────────────────

describe('Actions terrain — version anglaise', () => {
  const ACTION = {
    id: 5, title: 'Puits', description: 'Un puits.', content: 'Construit en 2025.',
    countries: [{ country: 'Sénégal' }], odds: [{ odd_number: 6 }], rattachement: 'SUISSE',
    image_url: null, gallery: [],
    title_en: 'Well', description_en: 'A well.', content_en: 'Built in 2025.',
  }

  it('recompose le texte anglais avec ---, puis le redécoupe à l\'envoi', async () => {
    api.fetchAdminFieldActionById.mockResolvedValue(ACTION)
    api.updateFieldAction.mockResolvedValue({})
    api.updateFieldActionMedia.mockResolvedValue({})
    renderEdit('/admin/actions-terrain/5/edit', <FieldActionFormPage />, '/admin/actions-terrain')

    await waitForValue('descriptionRaw_en', 'A well.---Built in 2025.')
    expect(field('title_en')).toHaveValue('Well')

    type('descriptionRaw_en', 'A new well.---Built by pupils.')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    await waitFor(() => expect(api.updateFieldAction).toHaveBeenCalledWith(5, expect.objectContaining({
      title_en: 'Well', description_en: 'A new well.', content_en: 'Built by pupils.',
    })))
  })

  it('repère --- trop loin dans le texte anglais → enregistrement bloqué', async () => {
    api.fetchAdminFieldActionById.mockResolvedValue(ACTION)
    renderEdit('/admin/actions-terrain/5/edit', <FieldActionFormPage />, '/admin/actions-terrain')
    await waitForValue('title_en', 'Well')

    type('descriptionRaw_en', `${'a'.repeat(200)}---suite`)
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    expect(await screen.findByText(/Version anglaise : le passage avant ---/)).toBeInTheDocument()
    expect(api.updateFieldAction).not.toHaveBeenCalled()
  })
})

// ── ARTICLES ────────────────────────────────────────────────────────────

describe('Articles — version anglaise', () => {
  it('charge le titre et le texte anglais, puis les envoie', async () => {
    api.fetchAdminMediaPostById.mockResolvedValue({
      id: 8, title: 'Atelier', theme: 'Événement', date: '2026-05-01', content: 'Compte rendu.',
      rattachement: 'FRANCE', images: [], videos: [], title_en: 'Workshop', content_en: 'Report.',
    })
    api.updateMediaPost.mockResolvedValue({})
    api.updateMediaPostMedia.mockResolvedValue({})
    renderEdit('/admin/medias/8/edit', <MediaPostFormPage />, '/admin/medias')

    await waitForValue('title_en', 'Workshop')
    expect(field('content_en')).toHaveValue('Report.')

    type('content_en', 'Workshop report.')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    await waitFor(() => expect(api.updateMediaPost).toHaveBeenCalledWith(8, expect.objectContaining({
      title_en: 'Workshop', content_en: 'Workshop report.',
    })))
  })

  it('publication vers un lien, sans texte : seul le titre anglais est proposé', async () => {
    api.fetchAdminMediaPostById.mockResolvedValue({
      id: 9, title: 'Reportage', theme: 'Presse', date: '2026-05-01', content: '',
      external_url: 'https://www.exemple.fr/reportage', rattachement: 'FRANCE', images: [], videos: [],
    })
    renderEdit('/admin/medias/9/edit', <MediaPostFormPage />, '/admin/medias')
    await waitFor(() => expect(field('title_en')).toBeInTheDocument())
    expect(field('content_en')).toBeNull()
  })
})

// ── ÉDUCATION ───────────────────────────────────────────────────────────

describe('Éducation — version anglaise', () => {
  it('section : textes anglais et texte anglais des boutons chargés puis envoyés', async () => {
    api.fetchAdminEducationSectionById.mockResolvedValue({
      id: 11, eyebrow: 'Programme', title: 'Éco-École', content: 'Présentation.', audience: '',
      price_eur: 'Gratuit', price_chf: '', price_detail: '', rattachement: 'FRANCE',
      buttons: [{ label: 'Programme', label_en: 'Programme (EN)', file_url: '/uploads/documents/programme.pdf' }],
      eyebrow_en: 'Programme', title_en: 'Eco-School', content_en: 'Overview.',
      price_eur_en: 'Free', price_chf_en: '', price_detail_en: '',
    })
    api.updateEducationSection.mockResolvedValue({})
    api.updateEducationSectionButtons.mockResolvedValue({})
    renderEdit('/admin/education/sections/11/edit', <EducationSectionFormPage />, '/admin/education')

    await waitForValue('title_en', 'Eco-School')
    expect(field('price_eur_en')).toHaveValue('Free')
    expect(screen.getByLabelText('Texte du bouton (anglais)')).toHaveValue('Programme (EN)')

    fireEvent.change(screen.getByLabelText('Texte du bouton (anglais)'), { target: { value: 'Download the programme' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    await waitFor(() => expect(api.updateEducationSection).toHaveBeenCalledWith(11, expect.objectContaining({
      title_en: 'Eco-School', content_en: 'Overview.', price_eur_en: 'Free',
    })))
    expect(api.updateEducationSectionButtons).toHaveBeenCalledWith(11, [
      { label: 'Programme', label_en: 'Download the programme', url: '/uploads/documents/programme.pdf', url_en: '' },
    ])
  })

  it('carte : titre, catégorie et texte anglais chargés puis envoyés', async () => {
    api.fetchAdminEducationItemById.mockResolvedValue({
      id: 21, title: 'Forêts', type: 'Atelier', section_id: null, public: 'primaire', content: 'Un atelier.',
      title_en: 'Forests', type_en: 'Workshop', content_en: 'A workshop.',
    })
    api.updateEducationItem.mockResolvedValue({})
    renderEdit('/admin/education/cartes/21/edit', <EducationItemFormPage />, '/admin/education')

    await waitForValue('title_en', 'Forests')
    expect(field('type_en')).toHaveValue('Workshop')
    expect(field('content_en')).toHaveValue('A workshop.')

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))
    await waitFor(() => expect(api.updateEducationItem).toHaveBeenCalledWith(21, expect.objectContaining({
      title_en: 'Forests', type_en: 'Workshop', content_en: 'A workshop.',
    })))
  })

  it('carte : fiche anglaise proposée seulement à côté d\'une fiche française, et envoyée avec elle', async () => {
    api.updateEducationItem.mockResolvedValue({})
    const base = { id: 22, title: 'Eau', type: 'Atelier', section_id: null, public: 'primaire', content: 'Un atelier.' }

    // Sans fiche française : pas de zone anglaise
    api.fetchAdminEducationItemById.mockResolvedValue(base)
    const first = renderEdit('/admin/education/cartes/22/edit', <EducationItemFormPage />, '/admin/education')
    await waitForValue('title', 'Eau')
    expect(screen.queryByText('Fiche en anglais (facultatif)')).not.toBeInTheDocument()
    first.unmount()

    // Avec les deux fiches : zone anglaise affichée, les deux envoyées
    api.fetchAdminEducationItemById.mockResolvedValue({
      ...base, external_url: '/uploads/documents/eau.pdf', external_url_en: '/uploads/documents/water.pdf',
    })
    renderEdit('/admin/education/cartes/22/edit', <EducationItemFormPage />, '/admin/education')
    await screen.findByText('Fiche en anglais (facultatif)')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))
    await waitFor(() => expect(api.updateEducationItem).toHaveBeenCalledWith(22, expect.objectContaining({
      external_url: '/uploads/documents/eau.pdf', external_url_en: '/uploads/documents/water.pdf',
    })))
  })

  it('galerie : légende anglaise des photos chargée puis enregistrée', async () => {
    const section = { id: 11, title: 'Ateliers', is_active: true, images: [{ file_url: '/uploads/images/a.webp', label: 'En classe', label_en: 'In class' }] }
    api.fetchAdminEducationSections.mockResolvedValue([section])
    api.fetchAdminEducationSectionById.mockResolvedValue(section)
    api.updateEducationSectionPhotos.mockResolvedValue({})
    render(<EducationGalleryEditor />)

    const legendEn = await screen.findByLabelText('Légende / texte alternatif (anglais)')
    expect(legendEn).toHaveValue('In class')
    fireEvent.change(legendEn, { target: { value: 'Pupils in class' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les photos' }))

    await waitFor(() => expect(api.updateEducationSectionPhotos).toHaveBeenCalledWith(11, [
      { file_url: '/uploads/images/a.webp', label: 'En classe', label_en: 'Pupils in class' },
    ]))
  })
})

// ── ÉQUIPE ──────────────────────────────────────────────────────────────

describe('Équipe — version anglaise', () => {
  it('rôle et description anglais chargés puis envoyés', async () => {
    api.fetchAdminTeamMemberById.mockResolvedValue({
      id: 4, nom: 'Delphine', role: 'Fondatrice', description: 'Elle a fondé l\'association.', category: 'direction',
      role_en: 'Founder', description_en: 'She founded the charity.',
    })
    api.updateTeamMember.mockResolvedValue({})
    renderEdit('/admin/equipe/4/edit', <TeamMemberFormPage />, '/admin/a-propos')

    await waitForValue('role_en', 'Founder')
    type('description_en', 'She founded the association.')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(api.updateTeamMember).toHaveBeenCalledWith(4, expect.objectContaining({
      role_en: 'Founder', description_en: 'She founded the association.',
    })))
  })
})

// ── RAPPORTS D'ACTIVITÉ ─────────────────────────────────────────────────

describe('Rapports d\'activité — PDF anglais', () => {
  it('PDF anglais existant affiché et renvoyé à l\'enregistrement', async () => {
    api.updateActivityReport.mockResolvedValue({})
    const onSaved = vi.fn()
    render(
      <ActivityReportEditModal
        report={{ id: 2, annee: 2025, url: '/uploads/documents/rapport.pdf', url_en: '/uploads/documents/report.pdf' }}
        onClose={vi.fn()} onSaved={onSaved}
      />
    )
    expect(screen.getByText('Version anglaise du rapport (facultatif)')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => expect(api.updateActivityReport).toHaveBeenCalledWith(2, {
      annee: 2025, url: '/uploads/documents/rapport.pdf', url_en: '/uploads/documents/report.pdf',
    }))
    expect(onSaved).toHaveBeenCalled()
  })

  it('PDF anglais retiré → url_en vide envoyé', async () => {
    api.updateActivityReport.mockResolvedValue({})
    render(
      <ActivityReportEditModal
        report={{ id: 2, annee: 2025, url: '/uploads/documents/rapport.pdf', url_en: '/uploads/documents/report.pdf' }}
        onClose={vi.fn()} onSaved={vi.fn()}
      />
    )
    // 2 fichiers affichés (français puis anglais) : on retire le second
    fireEvent.click(screen.getAllByRole('button', { name: '×' })[1])
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => expect(api.updateActivityReport).toHaveBeenCalledWith(2, expect.objectContaining({
      url: '/uploads/documents/rapport.pdf', url_en: null,
    })))
  })
})

// ── TÉMOIGNAGES ─────────────────────────────────────────────────────────

describe('Témoignages — langue d\'origine', () => {
  it('création : français par défaut, « Anglais » envoyé si coché', async () => {
    api.createAdminTestimonial.mockResolvedValue({})
    render(<TestimonialEditModal onClose={vi.fn()} onSaved={vi.fn()} />)

    expect(screen.getByRole('radio', { name: 'Français' })).toBeChecked()
    type('author_name', 'Sam')
    fireEvent.change(document.querySelector('textarea'), { target: { value: 'Great experience.' } })
    fireEvent.change(screen.getByDisplayValue('Sélectionnez un type'), { target: { value: 'groupe_jeunes' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Anglais' }))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(api.createAdminTestimonial).toHaveBeenCalledWith(expect.objectContaining({
      author_name: 'Sam', content: 'Great experience.', language: 'en',
    })))
  })

  it('modification : langue enregistrée cochée et renvoyée, aucun bloc de traduction', async () => {
    api.updateTestimonial.mockResolvedValue({})
    render(
      <TestimonialEditModal
        testimonial={{ id: 7, author_name: 'Sam', content: 'Great.', type: 'groupe_jeunes', language: 'en' }}
        onClose={vi.fn()} onSaved={vi.fn()}
      />
    )
    expect(screen.getByRole('radio', { name: 'Anglais' })).toBeChecked()
    expect(screen.queryByText('Traduire en anglais')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await waitFor(() => expect(api.updateTestimonial).toHaveBeenCalledWith(7, expect.objectContaining({ language: 'en' })))
  })
})
