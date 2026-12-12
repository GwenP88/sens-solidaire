// tests/pages/MissionFormEnglish.test.jsx
// Formulaires missions du dashboard, version anglaise (tâche 135) : chargement, envoi des champs anglais, traduction sans enregistrement, colonne de la liste.

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import MissionFormPage from '../../src/pages/admin/MissionFormPage'
import ServiceCiviqueFormPage from '../../src/pages/admin/ServiceCiviqueFormPage'
import MissionsPage from '../../src/pages/admin/MissionsPage'
import {
  fetchAdminMissionById, fetchAdminMissions, updateMission, createMission,
  updateMissionPricing, updateMissionMedia, translateTexts,
} from '../../src/services/api'

vi.mock('../../src/services/api', () => ({
  fetchAdminMissionById: vi.fn(),
  fetchAdminMissions: vi.fn(),
  createMission: vi.fn(),
  updateMission: vi.fn(),
  deleteMission: vi.fn(),
  hardDeleteMission: vi.fn(),
  updateMissionPricing: vi.fn(),
  updateMissionMedia: vi.fn(),
  fetchCountryNames: vi.fn(() => Promise.resolve([])),
  uploadAdminFile: vi.fn(),
  translateTexts: vi.fn(),
}))

// ── Données ────────────────────────────────────────────────────────────

const MISSION = {
  id: 7, title: 'Volontariat au Kenya', country: 'Kenya', slug: 'volontariat-kenya', type: 'volontariat_individuel',
  description: 'Résumé.\n---\nSuite.', volunteer_role: 'Animer', included: 'Hébergement', not_include: 'Billets',
  programme: JSON.stringify([{ label: '8h00', content: 'Petit-déjeuner' }]),
  how_to_go: JSON.stringify(['Comparer et vérifier les vols : Paris › Nairobi']),
  health_info: '', admin_info: '', helloasso_url: '', ministry_url: '', is_active: true,
  photo_hero_url: '/uploads/images/a.webp', photo_hero_alt: 'Enfants', photo_section_url: '/uploads/images/b.webp', photo_section_alt: 'Puits',
  pricing: [{ duration_label: '10 jours', duration_label_en: '10 days', price: 1175, display_order: 0 }],
  media: [
    { file_type: 'pdf', file_url: '/uploads/documents/guide.pdf', label: 'Guide du volontaire', lang: 'fr' },
    { file_type: 'pdf', file_url: '/uploads/documents/guide-en.pdf', label: 'Guide du volontaire', lang: 'en' },
  ],
  title_en: 'Volunteering in Kenya', description_en: '', volunteer_role_en: '', included_en: '', not_include_en: '',
  health_info_en: '', admin_info_en: '', photo_hero_alt_en: 'Children', photo_section_alt_en: '',
  programme_en: JSON.stringify([{ label: '8 am', content: 'Breakfast' }]),
  how_to_go_en: JSON.stringify(['Compare and check flights : Paris › Nairobi']),
}

const renderAt = (path, routePath, element) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path={routePath} element={element} />
      <Route path="/admin/missions" element={<p>Liste des missions</p>} />
    </Routes>
  </MemoryRouter>
)

const input = (name) => document.querySelector(`[name="${name}"]`)
const type = (name, value) => fireEvent.change(input(name), { target: { name, value } })

beforeEach(() => {
  vi.clearAllMocks()
  fetchAdminMissionById.mockResolvedValue(structuredClone(MISSION))
  updateMission.mockResolvedValue({})
  createMission.mockResolvedValue({ id: 8 })
  updateMissionPricing.mockResolvedValue({})
  updateMissionMedia.mockResolvedValue({ success: true })
})

// ── Volontariat ────────────────────────────────────────────────────────

describe('MissionFormPage — version anglaise', () => {
  const renderEdit = async () => {
    renderAt('/admin/missions/7/edit', '/admin/missions/:id/edit', <MissionFormPage />)
    await screen.findByText('Modifier la mission')
  }

  it('charge les champs anglais et les envoie à l\'enregistrement, programme et étapes au même format que le français', async () => {
    await renderEdit()
    expect(input('title_en')).toHaveValue('Volunteering in Kenya')
    expect(input('how_to_go_villes_en')).toHaveValue('Paris › Nairobi')

    type('description_en', 'Summary.\n---\nMore.')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    await waitFor(() => expect(updateMission).toHaveBeenCalled())
    const [id, payload] = updateMission.mock.calls[0]
    expect(id).toBe(7)
    expect(payload).toMatchObject({
      title_en: 'Volunteering in Kenya',
      description_en: 'Summary.\n---\nMore.',
      short_description_en: 'Summary.',
      photo_hero_alt_en: 'Children',
      programme_en: JSON.stringify([{ label: '8 am', content: 'Breakfast' }]),
    })
    const steps = JSON.parse(payload.how_to_go_en)
    expect(steps).toHaveLength(7)
    expect(steps[0]).toBe('Compare and check flights : Paris › Nairobi')
    // Champs propres au formulaire, jamais envoyés tels quels
    expect(payload).not.toHaveProperty('how_to_go_villes_en')
    expect(payload).not.toHaveProperty('guide_pdf_en')
  })

  it('envoie la durée anglaise des tarifs et le guide anglais (lang « en ») à côté du guide français', async () => {
    await renderEdit()
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    await waitFor(() => expect(updateMissionMedia).toHaveBeenCalled())
    expect(updateMissionPricing).toHaveBeenCalledWith(7, [{ duration_label: '10 jours', duration_label_en: '10 days', price: '1175' }])
    const [, images, pdf, pdfEn] = updateMissionMedia.mock.calls[0]
    expect(images).toBeUndefined()
    expect(pdf).toMatchObject({ file_url: '/uploads/documents/guide.pdf', lang: 'fr' })
    expect(pdfEn).toMatchObject({ file_url: '/uploads/documents/guide-en.pdf', lang: 'en' })
  })

  it('« Durée (anglais) » modifiée dans une ligne de tarif → envoyée avec la ligne', async () => {
    await renderEdit()
    fireEvent.change(screen.getByLabelText('Durée (anglais), ligne 1'), { target: { value: 'Ten days' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))
    await waitFor(() => expect(updateMissionPricing).toHaveBeenCalledWith(7, [expect.objectContaining({ duration_label_en: 'Ten days' })]))
  })

  it('« Traduire en anglais » remplit les champs vides sans rien enregistrer', async () => {
    // Tous les champs dont le français est rempli partent à la traduction ; seuls les vides sont remplis d'office
    translateTexts.mockImplementation(texts => Promise.resolve(texts.map(t => `EN ${t}`)))
    await renderEdit()
    fireEvent.click(screen.getByRole('button', { name: 'Traduire en anglais' }))

    await waitFor(() => expect(input('volunteer_role_en')).toHaveValue('EN Animer'))
    expect(input('photo_section_alt_en')).toHaveValue('EN Puits')
    expect(translateTexts.mock.calls[0][0]).toEqual(expect.arrayContaining(['Résumé.\n---\nSuite.', 'Animer', 'Hébergement', 'Billets', 'Puits']))
    // Titre anglais déjà saisi : confirmation demandée, pas de remplacement d'office
    expect(await screen.findByText('Remplacer vos textes anglais ?')).toBeInTheDocument()
    expect(input('title_en')).toHaveValue('Volunteering in Kenya')
    expect(updateMission).not.toHaveBeenCalled()
    expect(updateMissionMedia).not.toHaveBeenCalled()
  })

  it('« Traduire le programme » ne traduit que les textes des lignes et garde la structure ; confirmation si déjà rempli', async () => {
    translateTexts.mockResolvedValue(['8:00 am', 'Breakfast time'])
    await renderEdit()
    fireEvent.click(screen.getByRole('button', { name: 'Traduire le programme' }))

    expect(await screen.findByText('Remplacer le programme anglais ?')).toBeInTheDocument()
    expect(translateTexts).toHaveBeenCalledWith(['8h00', 'Petit-déjeuner'])
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer' }))
    expect(screen.getByDisplayValue('Breakfast time')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))
    await waitFor(() => expect(updateMission).toHaveBeenCalled())
    expect(JSON.parse(updateMission.mock.calls[0][1].programme_en)).toEqual([{ label: '8:00 am', content: 'Breakfast time' }])
  })

  it('traduction en échec → message compréhensible, rien n\'est enregistré', async () => {
    translateTexts.mockRejectedValue(new Error('La traduction automatique a échoué. Réessayez, ou saisissez la version anglaise vous-même.'))
    await renderEdit()
    fireEvent.click(screen.getByRole('button', { name: 'Traduire en anglais' }))
    expect(await screen.findByText('Traduction impossible')).toBeInTheDocument()
    expect(screen.getByText(/saisissez la version anglaise vous-même/)).toBeInTheDocument()
    expect(updateMission).not.toHaveBeenCalled()
  })

  it('guide anglais absent et programme anglais vide → envoyés vides (repli sur le français)', async () => {
    fetchAdminMissionById.mockResolvedValue({ ...structuredClone(MISSION), media: [MISSION.media[0]], programme_en: null, how_to_go_en: null })
    await renderEdit()
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))
    await waitFor(() => expect(updateMissionMedia).toHaveBeenCalled())
    expect(updateMissionMedia.mock.calls[0][3]).toBeNull()
    expect(updateMission.mock.calls[0][1]).toMatchObject({ programme_en: '', how_to_go_en: '' })
  })
})

// ── Service Civique ────────────────────────────────────────────────────

describe('ServiceCiviqueFormPage — version anglaise', () => {
  it('charge et envoie titre, description et texte alternatif de la photo en anglais', async () => {
    fetchAdminMissionById.mockResolvedValue({
      ...structuredClone(MISSION), type: 'service_civique',
      title_en: 'Civic service in Kenya', description_en: '', photo_hero_alt_en: '',
    })
    renderAt('/admin/service-civique/7/edit', '/admin/service-civique/:id/edit', <ServiceCiviqueFormPage />)
    await screen.findByText('Modifier la mission de service civique')
    expect(input('title_en')).toHaveValue('Civic service in Kenya')

    type('description_en', 'Short.\n---\nLong.')
    type('photo_hero_alt_en', 'Children')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }))

    await waitFor(() => expect(updateMission).toHaveBeenCalledWith(7, expect.objectContaining({
      title_en: 'Civic service in Kenya',
      description_en: 'Short.\n---\nLong.',
      short_description_en: 'Short.',
      photo_hero_alt_en: 'Children',
    })))
  })
})

// ── Liste ──────────────────────────────────────────────────────────────

describe('MissionsPage — colonne « Version anglaise »', () => {
  it('affiche « Complète » ou « À traduire » d\'après translated', async () => {
    fetchAdminMissions.mockResolvedValue([
      { id: 1, title: 'Kenya', country: 'Kenya', type: 'volontariat_individuel', slug: 'kenya', is_active: true, translated: true },
      { id: 2, title: 'Pérou', country: 'Pérou', type: 'volontariat_individuel', slug: 'perou', is_active: true, translated: false },
    ])
    render(<MemoryRouter><MissionsPage /></MemoryRouter>)
    expect(await screen.findByText('Version anglaise')).toBeInTheDocument()
    expect(screen.getAllByText('Complète').length).toBeGreaterThan(0)
    expect(screen.getAllByText('À traduire').length).toBeGreaterThan(0)
  })
})
