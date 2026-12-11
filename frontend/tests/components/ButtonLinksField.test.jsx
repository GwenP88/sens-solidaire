// tests/components/ButtonLinksField.test.jsx
// Boutons d'une section Éducation (dashboard) : choix lien / document, 2 boutons au maximum.

import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ButtonLinksField from '../../src/components/admin/ButtonLinksField'

vi.mock('../../src/services/api', () => ({ uploadAdminFile: vi.fn() }))

// Le champ est contrôlé : un petit parent garde la valeur, comme le formulaire
function Harness({ initial = [] }) {
  const [value, setValue] = useState(initial)
  return <ButtonLinksField value={value} onChange={setValue} />
}

describe('ButtonLinksField', () => {
  it('2 boutons au maximum : « Ajouter un bouton » disparaît au 2e', () => {
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: '+ Ajouter un bouton' }))
    fireEvent.click(screen.getByRole('button', { name: '+ Ajouter un bouton' }))
    expect(screen.queryByRole('button', { name: '+ Ajouter un bouton' })).toBeNull()
    expect(screen.getByText('Bouton principal (orange)')).toBeInTheDocument()
    expect(screen.getByText('Bouton secondaire (bleu)')).toBeInTheDocument()
  })

  it('« Lien vers une page » : champ du lien ; « Document à importer » : zone d\'import', () => {
    render(<Harness initial={[{ label: 'Programme', url: '', kind: 'link' }]} />)
    expect(screen.getByText('Lien du bouton')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Document à importer' }))
    expect(screen.queryByText('Lien du bouton')).toBeNull()
    expect(screen.getByText(/Document au format PDF/)).toBeInTheDocument()
  })
})
