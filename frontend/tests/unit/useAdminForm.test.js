// tests/unit/useAdminForm.test.js
// Hook des formulaires du dashboard (tâche 191, étape C4) : mise à jour des champs et effacement des erreurs.

import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import useAdminForm from '../../src/hooks/useAdminForm'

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
})
