// tests/components/EnglishVersionSection.test.jsx
// Bloc « Version anglaise » du dashboard (tâche 135) : proposition DeepL sans enregistrement, confirmation avant remplacement, erreurs, statut.

import { useState } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import EnglishVersionSection from '../../src/components/admin/EnglishVersionSection'
import { translateTexts } from '../../src/services/api'

vi.mock('../../src/services/api', () => ({ translateTexts: vi.fn() }))

const FIELDS = [
  { name: 'title_en', source: 'title', label: 'Titre (anglais)' },
  { name: 'description_en', source: 'description', label: 'Description (anglais)', multiline: true },
]

// Formulaire minimal : état local, gestionnaire habituel { target: { name, value } }
function Harness({ initial }) {
  const [values, setValues] = useState(initial)
  return (
    <EnglishVersionSection
      fields={FIELDS}
      values={values}
      onChange={e => setValues(prev => ({ ...prev, [e.target.name]: e.target.value }))}
    />
  )
}

// Les libellés de FormElements ne sont pas reliés aux champs : on vise le nom du champ
const field = (name) => document.querySelector(`[name="${name}"]`)
const clickTranslate = () => fireEvent.click(screen.getByRole('button', { name: 'Traduire en anglais' }))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('EnglishVersionSection', () => {
  it('champs anglais vides → remplis par la proposition, avec un message à relire', async () => {
    translateTexts.mockResolvedValue(['Well in Senegal', 'A new well.'])
    render(<Harness initial={{ title: 'Puits au Sénégal', description: 'Un nouveau puits.', title_en: '', description_en: '' }} />)

    expect(screen.getByText(/Version anglaise incomplète \(2 champs à traduire\)/)).toBeInTheDocument()
    clickTranslate()

    await waitFor(() => expect(field('title_en')).toHaveValue('Well in Senegal'))
    expect(field('description_en')).toHaveValue('A new well.')
    expect(translateTexts).toHaveBeenCalledWith(['Puits au Sénégal', 'Un nouveau puits.'])
    expect(screen.getByRole('status')).toHaveTextContent(/Relisez-la/)
    expect(screen.getByText('Version anglaise complète')).toBeInTheDocument()
  })

  it('seuls les champs dont le français est rempli partent à la traduction', async () => {
    translateTexts.mockResolvedValue(['Well'])
    render(<Harness initial={{ title: 'Puits', description: '', title_en: '', description_en: '' }} />)
    clickTranslate()
    await waitFor(() => expect(field('title_en')).toHaveValue('Well'))
    expect(translateTexts).toHaveBeenCalledWith(['Puits'])
  })

  it('texte anglais déjà saisi → confirmation avant de le remplacer ; « Remplacer » le remplace', async () => {
    translateTexts.mockResolvedValue(['Well in Senegal', 'A new well.'])
    render(<Harness initial={{ title: 'Puits au Sénégal', description: 'Un nouveau puits.', title_en: 'My title', description_en: '' }} />)
    clickTranslate()

    expect(await screen.findByText('Remplacer vos textes anglais ?')).toBeInTheDocument()
    // Le champ vide est rempli tout de suite, le champ déjà saisi attend la confirmation
    expect(field('description_en')).toHaveValue('A new well.')
    expect(field('title_en')).toHaveValue('My title')

    fireEvent.click(screen.getByRole('button', { name: 'Remplacer' }))
    expect(field('title_en')).toHaveValue('Well in Senegal')
  })

  it('dans un formulaire, les boutons de la confirmation n\'enregistrent pas le formulaire', async () => {
    translateTexts.mockResolvedValue(['Well'])
    const onSubmit = vi.fn(e => e.preventDefault())
    render(<form onSubmit={onSubmit}><Harness initial={{ title: 'Puits', title_en: 'My title' }} /></form>)
    clickTranslate()
    fireEvent.click(await screen.findByRole('button', { name: 'Remplacer' }))
    expect(field('title_en')).toHaveValue('Well')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('« Annuler » à la confirmation → le texte anglais saisi est conservé', async () => {
    translateTexts.mockResolvedValue(['Well in Senegal'])
    render(<Harness initial={{ title: 'Puits au Sénégal', title_en: 'My title' }} />)
    clickTranslate()
    fireEvent.click(await screen.findByRole('button', { name: 'Annuler' }))
    expect(field('title_en')).toHaveValue('My title')
    expect(screen.getByRole('status')).toHaveTextContent(/conservés/)
  })

  it('traduction en échec → message compréhensible, champs inchangés', async () => {
    translateTexts.mockRejectedValue(new Error('La traduction automatique a échoué. Réessayez, ou saisissez la version anglaise vous-même.'))
    render(<Harness initial={{ title: 'Puits', title_en: '' }} />)
    clickTranslate()
    expect(await screen.findByText('Traduction impossible')).toBeInTheDocument()
    expect(screen.getByText(/saisissez la version anglaise vous-même/)).toBeInTheDocument()
    expect(field('title_en')).toHaveValue('')
  })

  it('aucun texte français → invitation à remplir le français, rien n\'est envoyé', async () => {
    render(<Harness initial={{ title: '', title_en: '' }} />)
    clickTranslate()
    expect(await screen.findByText(/remplissez d'abord la version française/)).toBeInTheDocument()
    expect(translateTexts).not.toHaveBeenCalled()
  })
})
