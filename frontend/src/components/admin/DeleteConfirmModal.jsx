// DeleteConfirmModal.jsx
// Confirmation « Supprimer définitivement » d'un contenu du dashboard (conséquences lues dans utils/confirmMessage.js).

import ConfirmModal from './ConfirmModal'
import ConfirmMessage from './ConfirmMessage'
import { CONFIRM_ENTITIES, DELETE_CONSEQUENCES, DELETE_NOTES } from '../../utils/confirmMessage'

// entity : clé de CONFIRM_ENTITIES (« mission », « lieu »…) · name : nom du contenu
function DeleteConfirmModal({ entity, name, onConfirm, onCancel }) {
  return (
    <ConfirmModal
      title="Supprimer définitivement"
      message={
        <ConfirmMessage
          intro={`Supprimer définitivement ${CONFIRM_ENTITIES[entity].what}`}
          name={name}
          sentences={[DELETE_NOTES[entity]]}
          consequences={DELETE_CONSEQUENCES[entity]}
          irreversible
        />
      }
      confirmLabel="Supprimer définitivement"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default DeleteConfirmModal
