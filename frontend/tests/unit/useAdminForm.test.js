// tests/unit/useAdminForm.test.js
// Hook des formulaires du dashboard (tâche 191, étapes C4 et C5) : champs, erreurs, et même réaction partout en cas d'échec.

import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import useAdminForm from '../../src/hooks/useAdminForm'
import { ADMIN_ERRORS } from '../../src/utils/adminErrors'

const setup = () => renderHook(() => useAdminForm({ title: '', is_active: true, photos: [] }))

describe('useAdminForm', () => {
  it('handleChange met à jour un champ texte et efface son erreur', () => {
    const { result } = setup()
    act(() => result.current.setFieldErrors({ title: 'Le titre est obligatoire.' }))

    act(() => result.current.handleChange({ target: { name: 'title', value: 'Pérou', type: 'text' } }))

    expect(result.current.formData.title).toBe('Pérou')
    expect(result.current.fieldErrors.title).toBeNull()
  })

  it('handleChange lit « checked » pour une case à cocher', () => {
    const { result } = setup()
    act(() => result.current.handleChange({ target: { name: 'is_active', value: 'on', type: 'checkbox', checked: false } }))
    expect(result.current.formData.is_active).toBe(false)
  })

  it('setField met à jour une valeur directe sans toucher aux erreurs des autres champs', () => {
    const { result } = setup()
    act(() => result.current.setFieldErrors({ photos: 'Une photo est obligatoire.', title: 'Le titre est obligatoire.' }))

    act(() => result.current.setField('photos', [{ file_url: '/uploads/images/a.webp' }]))

    expect(result.current.formData.photos).toHaveLength(1)
    expect(result.current.fieldErrors.photos).toBeNull()
    expect(result.current.fieldErrors.title).toBe('Le titre est obligatoire.')
  })

  it('clearFieldError ne crée pas de nouvel objet si le champ n\'avait pas d\'erreur', () => {
    const { result } = setup()
    const before = result.current.fieldErrors
    act(() => result.current.clearFieldError('title'))
    expect(result.current.fieldErrors).toBe(before)
  })

  // ── Étape C5 : formulaire incomplet ou refusé ──
  afterEach(() => vi.restoreAllMocks())

  it('failValidation signale les champs, affiche le message commun et remonte en haut', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { result } = setup()

    act(() => result.current.failValidation({ title: 'Le titre est obligatoire.' }))

    expect(result.current.fieldErrors.title).toBe('Le titre est obligatoire.')
    expect(result.current.error).toBe(ADMIN_ERRORS.incomplete)
    expect(ADMIN_ERRORS.incomplete).toBe('Complétez ou corrigez les champs signalés.')
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('showFormError affiche le message du serveur et remonte en haut', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { result } = setup()

    act(() => result.current.showFormError('Cette adresse de page est déjà utilisée.'))

    expect(result.current.error).toBe('Cette adresse de page est déjà utilisée.')
    expect(scroll).toHaveBeenCalledTimes(1)
  })
})
