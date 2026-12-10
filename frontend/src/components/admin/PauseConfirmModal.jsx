// PauseConfirmModal.jsx
// Confirmation « Mettre en pause / Réactiver » d'un contenu du dashboard (texte choisi selon item.is_active).

import ConfirmModal from './ConfirmModal'
import { buildConfirmMessage } from '../../utils/confirmMessage'

// what : type du contenu (« la mission ») · name : son nom · pronoun : « Il », « Elle » ou « Il/elle »
function PauseConfirmModal({ item, what, name, pronoun = 'Il', onConfirm, onCancel }) {
  const isActive = item.is_active
  const action = isActive ? 'Mettre en pause' : 'Réactiver'
  const consequence = isActive
    ? `${pronoun} deviendra invisible sur le site, mais reste récupérable.`
    : `${pronoun} redeviendra visible sur le site.`

  return (
    <ConfirmModal
      variant={isActive ? 'warning' : 'success'}
      title={action}
      message={buildConfirmMessage({ action, what, name, consequences: [consequence] })}
      confirmLabel={action}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default PauseConfirmModal
