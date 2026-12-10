// PauseConfirmModal.jsx
// Confirmation « Mettre en pause / Réactiver » d'un contenu du dashboard (texte choisi selon item.is_active).

import ConfirmModal from './ConfirmModal'
import ConfirmMessage from './ConfirmMessage'
import { CONFIRM_ENTITIES, pauseSentence, reactivateSentence } from '../../utils/confirmMessage'

// entity : clé de CONFIRM_ENTITIES (« mission », « lieu »…) · name : nom du contenu
function PauseConfirmModal({ item, entity, name, onConfirm, onCancel }) {
  const isActive = item.is_active
  const title = isActive ? 'Mettre en pause' : 'Réactiver'
  const { what } = CONFIRM_ENTITIES[entity]

  return (
    <ConfirmModal
      variant={isActive ? 'warning' : 'success'}
      title={title}
      message={
        <ConfirmMessage
          intro={`${isActive ? 'Masquer' : 'Réactiver'} ${what}`}
          name={name}
          sentences={[isActive ? pauseSentence(entity) : reactivateSentence(entity)]}
        />
      }
      confirmLabel={title}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default PauseConfirmModal
