// DeleteConfirmModal.jsx
// Confirmation « Supprimer définitivement » d'un contenu du dashboard, avec un détail facultatif.

import ConfirmModal from './ConfirmModal'

// label : ce qui est supprimé, ex. `le lieu "Lima"` · details : ce que la suppression entraîne (facultatif)
function DeleteConfirmModal({ label, details, onConfirm, onCancel }) {
  const message = `Voulez-vous supprimer définitivement ${label} ?\n\nCette action est irréversible.`

  return (
    <ConfirmModal
      title="Supprimer définitivement"
      message={details ? `${message}\n\n${details}` : message}
      confirmLabel="Supprimer définitivement"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default DeleteConfirmModal
