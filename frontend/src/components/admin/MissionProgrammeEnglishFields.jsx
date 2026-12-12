// MissionProgrammeEnglishFields.jsx
// Formulaire mission — programme en anglais, ligne par ligne (même structure que le français), avec proposition de traduction automatique.

import { useState } from 'react'
import MissionProgrammeFields from './MissionProgrammeFields'
import ConfirmModal from './ConfirmModal'
import ErrorModal from './ErrorModal'
import { translateTexts } from '../../services/api'

const isFilled = (value) => typeof value === 'string' && value.trim() !== ''

// source : programme français [{ label, content }] · value : programme anglais, même structure
// onChange : (nouveauTableau) => void
// Seuls les textes des lignes partent à la traduction : la liste est reconstruite à l'identique,
// le format enregistré (liste d'étapes) ne peut donc pas être abîmé.
function MissionProgrammeEnglishFields({ source, value, onChange }) {
  const [translating, setTranslating] = useState(false)
  const [error, setError] = useState(null)
  const [proposal, setProposal] = useState(null)   // proposition en attente de confirmation

  const hasEnglish = value.some(line => isFilled(line.label) || isFilled(line.content))

  const handleTranslate = async () => {
    // Chaque texte rempli garde sa place (ligne, colonne) pour reconstruire le programme
    const items = []
    source.forEach((line, i) => {
      ['label', 'content'].forEach(key => {
        if (isFilled(line[key])) items.push({ i, key, text: line[key] })
      })
    })
    if (items.length === 0) {
      setError("Aucun programme français à traduire : remplissez d'abord le programme en français.")
      return
    }
    setTranslating(true)
    try {
      const translations = await translateTexts(items.map(item => item.text))
      const result = source.map(() => ({ label: '', content: '' }))
      items.forEach((item, j) => { result[item.i][item.key] = translations[j] })
      if (hasEnglish) setProposal(result)
      else onChange(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setTranslating(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-dash-text">Programme de volontariat (anglais)</p>
          <p className="text-xs text-dash-legend">Une ligne par étape, dans le même ordre que le programme français.</p>
        </div>
        <button
          type="button"
          onClick={handleTranslate}
          disabled={translating}
          className="w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-lg border border-dash-editorial text-dash-editorial hover:bg-dash-editorial/10 disabled:opacity-50"
        >
          {translating ? 'Traduction en cours...' : 'Traduire le programme'}
        </button>
      </div>

      <MissionProgrammeFields value={value} onChange={onChange} />

      {proposal && (
        <ConfirmModal
          title="Remplacer le programme anglais ?"
          message="Le programme anglais est déjà rempli. Voulez-vous le remplacer par la proposition de traduction ?"
          confirmLabel="Remplacer"
          variant="warning"
          onConfirm={() => { onChange(proposal); setProposal(null) }}
          onCancel={() => setProposal(null)}
        />
      )}
      {error && <ErrorModal title="Traduction impossible" message={error} onClose={() => setError(null)} />}
    </div>
  )
}

export default MissionProgrammeEnglishFields
