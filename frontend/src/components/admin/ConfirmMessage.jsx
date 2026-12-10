// ConfirmMessage.jsx
// Corps d'une modale de confirmation : action, nom en gras, phrases, conséquences en liste, avertissement rouge.

import { DELETE_CONSEQUENCES_TITLE, IRREVERSIBLE_WARNING } from '../../utils/confirmMessage'

// intro : « Masquer la mission » · name : nom du contenu · sentences : phrases simples
// consequences : liste à puces (facultative) · irreversible : affiche « Cette action est irréversible. » en rouge, à la fin
function ConfirmMessage({ intro, name, sentences = [], consequences = [], irreversible = false }) {
  return (
    <div className="flex flex-col gap-4">
      <p>{intro}</p>
      <p className="font-semibold text-dash-title break-words">{name}</p>

      {sentences.filter(Boolean).map(sentence => <p key={sentence}>{sentence}</p>)}

      {consequences.length > 0 && (
        <div>
          <p>{DELETE_CONSEQUENCES_TITLE}</p>
          <ul className="list-disc pl-5 mt-1 space-y-1">
            {consequences.map(item => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      {irreversible && <p className="font-medium text-dash-danger">{IRREVERSIBLE_WARNING}</p>}
    </div>
  )
}

export default ConfirmMessage
