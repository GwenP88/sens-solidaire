// tests/components/ConfirmModalVariants.test.jsx
// Modales « pause / réactiver » et « suppression définitive » du dashboard (tâche 191, étape C2).

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PauseConfirmModal from '../../src/components/admin/PauseConfirmModal'
import DeleteConfirmModal from '../../src/components/admin/DeleteConfirmModal'

describe('PauseConfirmModal', () => {
  it('contenu visible : propose la mise en pause, avec le bon pronom', () => {
    render(<PauseConfirmModal item={{ is_active: true }} label='la mission "Pérou"' pronoun="Elle" onConfirm={() => {}} onCancel={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Mettre en pause' })).toBeInTheDocument()
    expect(screen.getByText(/Mettre en pause la mission "Pérou" \?/)).toBeInTheDocument()
    expect(screen.getByText(/Elle deviendra invisible sur le site/)).toBeInTheDocument()
  })

  it('contenu en pause : propose la réactivation et appelle onConfirm', () => {
    const onConfirm = vi.fn()
    render(<PauseConfirmModal item={{ is_active: false }} label='le lieu "Lima"' onConfirm={onConfirm} onCancel={() => {}} />)
    expect(screen.getByText(/Il redeviendra visible sur le site/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Réactiver' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})

describe('DeleteConfirmModal', () => {
  it('affiche le nom, la mention irréversible et le détail facultatif', () => {
    render(<DeleteConfirmModal label='le lieu "Lima"' details="La galerie associée sera supprimée." onConfirm={() => {}} onCancel={() => {}} />)
    expect(screen.getByText(/Voulez-vous supprimer définitivement le lieu "Lima" \?/)).toBeInTheDocument()
    expect(screen.getByText(/Cette action est irréversible\.\s+La galerie associée sera supprimée\./)).toBeInTheDocument()
  })

  it('appelle onCancel sur « Annuler »', () => {
    const onCancel = vi.fn()
    render(<DeleteConfirmModal label='"Léa"' onConfirm={() => {}} onCancel={onCancel} />)
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
