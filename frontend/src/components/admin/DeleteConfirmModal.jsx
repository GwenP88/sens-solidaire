// DeleteConfirmModal.jsx
// Confirmation « Supprimer définitivement » d'un contenu du dashboard, avec un détail facultatif.

import ConfirmModal from './ConfirmModal'
import { buildConfirmMessage } from '../../utils/confirmMessage'

// what : type du contenu (« le lieu ») · name : son nom · details : ce que la suppression entraîne (facultatif)
function DeleteConfirmModal({ what, name, details, onConfirm, onCancel }) {
  return (
    <ConfirmModal
      title="Supprimer définitivement"
      message={buildConfirmMessage({
        action: 'Supprimer définitivement',
        what,
        name,
        consequences: ['Cette action est irréversible.', details],
      })}
      confirmLabel="Supprimer définitivement"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default DeleteConfirmModal
