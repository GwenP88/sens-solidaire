// tests/components/ConfirmModalVariants.test.jsx
// Modales « pause / réactiver » et « suppression définitive » du dashboard, et format commun de leur texte.

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PauseConfirmModal from '../../src/components/admin/PauseConfirmModal'
import DeleteConfirmModal from '../../src/components/admin/DeleteConfirmModal'
import { buildConfirmMessage } from '../../src/utils/confirmMessage'

// Texte du paragraphe de la modale (les sauts de ligne sont conservés par whitespace-pre-line)
const messageText = () => screen.getByRole('dialog').querySelector('p').textContent

describe('buildConfirmMessage', () => {
  it('assemble action + type, puis nom, puis conséquences, avec un espace insécable avant « ? »', () => {
    const text = buildConfirmMessage({ action: 'Mettre en pause', what: 'la mission', name: 'Kenya', consequences: ['Conséquence.', null] })
    expect(text).toBe('Mettre en pause la mission\n"Kenya"\u00a0?\n\nConséquence.')
  })
})

describe('PauseConfirmModal', () => {
  it('contenu visible : propose la mise en pause, avec le bon pronom', () => {
    render(<PauseConfirmModal item={{ is_active: true }} what="la mission" name="Pérou" pronoun="Elle" onConfirm={() => {}} onCancel={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Mettre en pause' })).toBeInTheDocument()
    expect(messageText()).toBe('Mettre en pause la mission\n"Pérou"\u00a0?\n\nElle deviendra invisible sur le site, mais reste récupérable.')
  })

  it('contenu en pause : propose la réactivation et appelle onConfirm', () => {
    const onConfirm = vi.fn()
    render(<PauseConfirmModal item={{ is_active: false }} what="le lieu" name="Lima" onConfirm={onConfirm} onCancel={() => {}} />)
    expect(messageText()).toContain('Il redeviendra visible sur le site.')
    fireEvent.click(screen.getByRole('button', { name: 'Réactiver' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})

describe('DeleteConfirmModal', () => {
  it('affiche le type, le nom, la mention irréversible et le détail facultatif', () => {
    render(<DeleteConfirmModal what="le lieu" name="Lima" details="La galerie associée sera supprimée." onConfirm={() => {}} onCancel={() => {}} />)
    expect(messageText()).toBe('Supprimer définitivement le lieu\n"Lima"\u00a0?\n\nCette action est irréversible.\n\nLa galerie associée sera supprimée.')
  })

  it('appelle onCancel sur « Annuler »', () => {
    const onCancel = vi.fn()
    render(<DeleteConfirmModal what="le membre" name="Léa" onConfirm={() => {}} onCancel={onCancel} />)
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
