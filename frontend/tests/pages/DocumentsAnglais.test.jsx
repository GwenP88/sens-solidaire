// tests/pages/DocumentsAnglais.test.jsx
// PDF anglais (tâche 135) : présent, absent (« PDF in French ») et rapport de volontaire dans sa langue d'origine ; saisie dans le dashboard.

import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import LanguageProvider from '../../src/i18n/LanguageProvider'
import { setApiLanguage } from '../../src/services/api/client'
import { isDocumentUrl, isFrenchFile, documentLanguageKey } from '../../src/i18n/contentLanguage'
import RapportCard from '../../src/components/ui/RapportCard'
import EducationCard from '../../src/components/education/EducationCard'
import EducationSection from '../../src/components/education/EducationSection'
import MediaCard from '../../src/components/media/MediaCard'
import ButtonLinksField from '../../src/components/admin/ButtonLinksField'
import MissionReportEditModal from '../../src/components/admin/MissionReportEditModal'
import { createMissionReport } from '../../src/services/api'

vi.mock('../../src/services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return Object.fromEntries(Object.entries(actual).map(([name, value]) =>
    [name, typeof value === 'function' ? vi.fn(() => Promise.resolve([])) : value]))
})

const FR_PDF = '/uploads/documents/fiche-fr.pdf'
const EN_PDF = '/uploads/documents/fiche-en.pdf'

const show = (lang, ui) => render(<LanguageProvider lang={lang}><MemoryRouter>{ui}</MemoryRouter></LanguageProvider>)

afterEach(() => {
  cleanup()
  setApiLanguage('fr')
  vi.clearAllMocks()
})

// ── Règles ────────────────────────────────────────────────────────────────
describe('règles des documents', () => {
  it('document importé ou adresse en .pdf, pas une page', () => {
    expect(isDocumentUrl(FR_PDF)).toBe(true)
    expect(isDocumentUrl('https://exemple.org/rapport.pdf?v=2')).toBe(true)
    expect(isDocumentUrl('https://www.francebleu.fr/article')).toBe(false)
    expect(isDocumentUrl('/contact')).toBe(false)
    expect(isDocumentUrl(null)).toBe(false)
  })

  it('« PDF in French » seulement sur le site anglais, pour un document sans version anglaise', () => {
    expect(isFrenchFile('en', { external_url: FR_PDF, external_url_en: null }, 'external_url')).toBe(true)
    expect(isFrenchFile('en', { external_url: EN_PDF, external_url_en: EN_PDF }, 'external_url')).toBe(false)
    expect(isFrenchFile('fr', { external_url: FR_PDF }, 'external_url')).toBe(false)
    expect(isFrenchFile('en', { external_url: 'https://www.francebleu.fr/article' }, 'external_url')).toBe(false)
  })

  it('rapport de volontaire : mention selon sa langue d\'origine', () => {
    expect(documentLanguageKey('en', 'fr')).toBe('common.inFrench')
    expect(documentLanguageKey('en', undefined)).toBe('common.inFrench')
    expect(documentLanguageKey('en', 'en')).toBeNull()
    expect(documentLanguageKey('fr', 'fr')).toBeNull()
    expect(documentLanguageKey('fr', 'en')).toBe('common.inEnglish')
  })
})

// ── Cas 1 et 2 : PDF anglais présent / absent ─────────────────────────────
describe('PDF de l\'association sur le site anglais', () => {
  const item = { id: 1, slug: 'atelier', title: 'Workshop', type: 'Workshop', public: 'adultes', description: 'Text', content: 'Text' }

  it('carte Éducation, fiche anglaise présente : aucun signalement', () => {
    // Le serveur a déjà remplacé external_url par la fiche anglaise ; external_url_en reste dans la réponse
    show('en', <EducationCard item={{ ...item, external_url: EN_PDF, external_url_en: EN_PDF }} onOpen={() => {}} />)
    const link = screen.getByRole('link', { name: /Download/i })
    expect(link).toHaveAttribute('href', EN_PDF)
    expect(link.textContent).not.toMatch(/PDF in French/)
  })

  it('carte Éducation, fiche anglaise absente : fiche française « (PDF in French) »', () => {
    show('en', <EducationCard item={{ ...item, external_url: FR_PDF, external_url_en: null }} onOpen={() => {}} />)
    const link = screen.getByRole('link', { name: /\(PDF in French\)/ })
    expect(link).toHaveAttribute('href', FR_PDF)
  })

  it('carte Éducation sur le site français : jamais de mention', () => {
    show('fr', <EducationCard item={{ ...item, external_url: FR_PDF, external_url_en: null }} onOpen={() => {}} />)
    expect(screen.queryByText(/PDF en français/)).not.toBeInTheDocument()
  })

  it('boutons d\'une section : document sans version anglaise signalé, lien vers une page jamais', () => {
    const section = {
      id: 3, slug: 'programme', title: 'Programme', content: 'Texte', items: [], images: [],
      buttons: [
        { id: 1, label: 'Programme', file_url: FR_PDF, file_url_en: null },
        { id: 2, label: 'Contact us', file_url: '/contact', file_url_en: null },
      ],
    }
    show('en', <EducationSection section={section} index={0} />)
    expect(screen.getByRole('link', { name: 'Programme (PDF in French)' })).toHaveAttribute('href', FR_PDF)
    expect(screen.getByRole('link', { name: 'Contact us' })).toBeInTheDocument()
  })

  it('publication : PDF sans version anglaise signalé, article de presse jamais', () => {
    const post = { title: 'Calendar', theme: 'Event', date: '2026-12-01', slug: 'calendrier' }
    show('en', <>
      <MediaCard {...post} external_url={FR_PDF} external_url_en={null} />
      <MediaCard {...post} slug="presse" external_url="https://www.francebleu.fr/article" external_url_en={null} />
      <MediaCard {...post} slug="anglais" external_url={EN_PDF} external_url_en={EN_PDF} />
    </>)
    const links = screen.getAllByRole('link')
    expect(links.find(l => l.getAttribute('href') === FR_PDF).textContent).toMatch(/PDF in French/)
    expect(links.find(l => l.getAttribute('href') === EN_PDF).textContent).not.toMatch(/PDF in French/)
    expect(links.find(l => l.getAttribute('href').startsWith('https')).textContent).not.toMatch(/PDF in French/)
  })

  it('rapport d\'activité : mention transmise par la page', () => {
    show('en', <RapportCard annee={2025} pdf_url={FR_PDF} noteKey="common.inFrench" />)
    expect(screen.getByRole('link', { name: /\(PDF in French\)/ })).toBeInTheDocument()
  })
})

// ── Cas 3 : rapport de volontaire dans sa langue d'origine ────────────────
describe('rapport de volontaire', () => {
  it('écrit en français : « PDF in French » sur le site anglais, rien sur le site français', () => {
    show('en', <RapportCard auteur="Léa" annee={2025} pdf_url={FR_PDF} noteKey={documentLanguageKey('en', 'fr')} />)
    expect(screen.getByRole('link', { name: /\(PDF in French\)/ })).toHaveAttribute('href', FR_PDF)
    cleanup()
    show('fr', <RapportCard auteur="Léa" annee={2025} pdf_url={FR_PDF} noteKey={documentLanguageKey('fr', 'fr')} />)
    expect(screen.getByRole('link').textContent).not.toMatch(/PDF/)
  })

  it('écrit en anglais : rien sur le site anglais, « PDF en anglais » sur le site français', () => {
    show('en', <RapportCard auteur="Sam" annee={2025} pdf_url={EN_PDF} noteKey={documentLanguageKey('en', 'en')} />)
    expect(screen.getByRole('link').textContent).not.toMatch(/PDF in/)
    cleanup()
    show('fr', <RapportCard auteur="Sam" annee={2025} pdf_url={EN_PDF} noteKey={documentLanguageKey('fr', 'en')} />)
    expect(screen.getByRole('link', { name: /\(PDF en anglais\)/ })).toBeInTheDocument()
  })

  it('dashboard : la langue choisie est enregistrée avec le rapport (français par défaut)', async () => {
    createMissionReport.mockResolvedValue({})
    const report = { id: 9, auteur: 'Sam', type: 'groupe_jeunes', annee: 2025, pdf_url: EN_PDF, language: 'fr' }
    render(<MissionReportEditModal report={null} onClose={() => {}} onSaved={() => {}} />)
    expect(screen.getByLabelText('Langue du rapport')).toHaveValue('fr')
    cleanup()

    const { updateMissionReport } = await import('../../src/services/api')
    updateMissionReport.mockResolvedValue({})
    render(<MissionReportEditModal report={report} onClose={() => {}} onSaved={() => {}} />)
    fireEvent.change(screen.getByLabelText('Langue du rapport'), { target: { value: 'en' } })
    fireEvent.click(screen.getByRole('button', { name: /Enregistrer/ }))
    await waitFor(() => expect(updateMissionReport).toHaveBeenCalled())
    expect(updateMissionReport.mock.calls[0][1]).toMatchObject({ language: 'en', pdf_url: EN_PDF })
  })
})

// ── Dashboard : document anglais d'un bouton Éducation ────────────────────
describe('bouton Éducation dans le dashboard', () => {
  it('bouton « document » : zone « Document en anglais (facultatif) », absente pour un lien vers une page', () => {
    const { rerender } = render(<ButtonLinksField value={[{ label: 'Programme', label_en: '', url: FR_PDF, url_en: '', kind: 'document' }]} onChange={() => {}} />)
    expect(screen.getByText('Document en anglais (facultatif)')).toBeInTheDocument()
    rerender(<ButtonLinksField value={[{ label: 'Contact', label_en: '', url: '/contact', url_en: '', kind: 'link' }]} onChange={() => {}} />)
    expect(screen.queryByText('Document en anglais (facultatif)')).not.toBeInTheDocument()
  })

  it('changer de type de bouton vide aussi le document anglais', () => {
    const onChange = vi.fn()
    render(<ButtonLinksField value={[{ label: 'Programme', label_en: '', url: FR_PDF, url_en: EN_PDF, kind: 'document' }]} onChange={onChange} />)
    fireEvent.click(screen.getByLabelText('Lien vers une page'))
    expect(onChange).toHaveBeenCalledWith([expect.objectContaining({ kind: 'link', url: '', url_en: '' })])
  })
})
