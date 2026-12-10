// tests/components/ConfirmModalVariants.test.jsx
// Modales « pause / réactiver » et « suppression définitive » du dashboard : textes, nom en gras, liste, avertissement rouge.

import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PauseConfirmModal from '../../src/components/admin/PauseConfirmModal'
import DeleteConfirmModal from '../../src/components/admin/DeleteConfirmModal'
import { CONFIRM_ENTITIES, pauseSentence } from '../../src/utils/confirmMessage'

const noop = () => {}

describe('Textes des modales (utils/confirmMessage.js)', () => {
  it('accorde la phrase de mise en pause au genre du contenu', () => {
    expect(pauseSentence('mission')).toBe('La mission ne sera plus visible sur le site. Vous pourrez la réactiver à tout moment.')
    expect(pauseSentence('lieu')).toBe('Le lieu ne sera plus visible sur le site. Vous pourrez le réactiver à tout moment.')
  })

  it('chaque type a un article cohérent avec son pronom', () => {
    Object.values(CONFIRM_ENTITIES).forEach(({ what, subject, pronoun }) => {
      expect(what.startsWith(`${pronoun} `)).toBe(true)
      expect(subject.toLowerCase().startsWith(`${pronoun} `)).toBe(true)
    })
  })
})

describe('PauseConfirmModal', () => {
  it('contenu visible : « Masquer la mission », nom en gras sans guillemets, conséquence accordée', () => {
    render(<PauseConfirmModal item={{ is_active: true }} entity="mission" name="Kenya" onConfirm={noop} onCancel={noop} />)
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Mettre en pause' })).toBeInTheDocument()
    expect(within(dialog).getByText('Masquer la mission')).toBeInTheDocument()
    expect(within(dialog).getByText('Kenya')).toHaveClass('font-semibold')
    expect(dialog.textContent).not.toMatch(/"|\?/)
    expect(within(dialog).getByText(pauseSentence('mission'))).toBeInTheDocument()
  })

  it('contenu en pause : propose la réactivation et appelle onConfirm', () => {
    const onConfirm = vi.fn()
    render(<PauseConfirmModal item={{ is_active: false }} entity="lieu" name="Lima" onConfirm={onConfirm} onCancel={noop} />)
    expect(screen.getByText('Le lieu sera de nouveau visible sur le site.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Réactiver' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})

describe('DeleteConfirmModal', () => {
  it('suppression avec conséquences : liste à puces puis avertissement rouge en dernier', () => {
    render(<DeleteConfirmModal entity="lieu" name="Lima" onConfirm={noop} onCancel={noop} />)
    expect(screen.getByText('Conséquences de la suppression :')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(0)
    const warning = screen.getByText('Cette action est irréversible.')
    expect(warning).toHaveClass('text-dash-danger')
    expect(warning.parentElement.lastElementChild).toBe(warning)
  })

  it('suppression simple : pas de liste, avertissement rouge, onCancel sur « Annuler »', () => {
    const onCancel = vi.fn()
    render(<DeleteConfirmModal entity="membre" name="Léa" onConfirm={noop} onCancel={onCancel} />)
    expect(screen.getByText('Supprimer définitivement le membre')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.getByText('Cette action est irréversible.')).toHaveClass('text-dash-danger')
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
})
