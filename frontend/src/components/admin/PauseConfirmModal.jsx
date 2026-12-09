// PauseConfirmModal.jsx
// Confirmation « Mettre en pause / Réactiver » d'un contenu du dashboard (texte choisi selon item.is_active).

import ConfirmModal from './ConfirmModal'

// label : ce qui est mis en pause, ex. `la mission "Pérou"` · pronoun : « Il », « Elle » ou « Il/elle »
function PauseConfirmModal({ item, label, pronoun = 'Il', onConfirm, onCancel }) {
  const isActive = item.is_active
  const action = isActive ? 'Mettre en pause' : 'Réactiver'

  return (
    <ConfirmModal
      variant={isActive ? 'warning' : 'success'}
      title={action}
      message={
        isActive
          ? `Mettre en pause ${label} ?\n\n${pronoun} deviendra invisible sur le site, mais reste récupérable.`
          : `Réactiver ${label} ?\n\n${pronoun} redeviendra visible sur le site.`
      }
      confirmLabel={action}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default PauseConfirmModal
