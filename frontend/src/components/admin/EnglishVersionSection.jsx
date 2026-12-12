// EnglishVersionSection.jsx
// Bloc « Version anglaise » des formulaires du dashboard (tâche 135) : saisie manuelle ou proposition DeepL à relire, puis Enregistrer.

import { useState } from 'react'
import { FormSection, Field, TextareaField } from './FormElements'
import ConfirmModal from './ConfirmModal'
import ErrorModal from './ErrorModal'
import { translateTexts } from '../../services/api'

const isFilled = (value) => typeof value === 'string' && value.trim() !== ''

// fields : [{ name: 'title_en', source: 'title', label: 'Titre', multiline: true, rows: 6, hint }]
//   name   : champ anglais du formulaire (même nom que la colonne en base)
//   source : champ français correspondant, envoyé à la traduction automatique
// values : état du formulaire (français et anglais) · onChange : gestionnaire habituel ({ target: { name, value } })
// children : champs anglais structurés propres au formulaire (ex. programme d'une mission), affichés après les champs texte
export default function EnglishVersionSection({ fields, values, onChange, id = 'version-anglaise', title = 'Version anglaise', children }) {
  const [translating, setTranslating] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [pending, setPending] = useState(null)   // propositions qui remplaceraient un texte anglais déjà saisi

  const setField = (name, value) => onChange({ target: { name, value } })

  const toTranslate = fields.filter(f => isFilled(values[f.source]))
  const missing = fields.filter(f => isFilled(values[f.source]) && !isFilled(values[f.name]))

  // ── TRADUCTION AUTOMATIQUE ─────────────────────────────────────────────
  // Les champs anglais vides reçoivent la proposition tout de suite ; ceux déjà remplis ne sont
  // remplacés qu'après confirmation. Rien n'est enregistré avant le clic sur « Enregistrer ».
  const handleTranslate = async () => {
    setNotice(null)
    if (toTranslate.length === 0) {
      setError("Aucun texte français à traduire : remplissez d'abord la version française.")
      return
    }
    setTranslating(true)
    try {
      const translations = await translateTexts(toTranslate.map(f => values[f.source]))
      const proposals = toTranslate.map((f, i) => ({ field: f, text: translations[i] }))
      const toReplace = proposals.filter(p => isFilled(values[p.field.name]) && values[p.field.name] !== p.text)
      proposals.filter(p => !isFilled(values[p.field.name])).forEach(p => setField(p.field.name, p.text))
      if (toReplace.length > 0) setPending(toReplace)
      else setNotice('Proposition de traduction ajoutée. Relisez-la et corrigez-la si besoin, puis enregistrez.')
    } catch (err) {
      setError(err.message)
    } finally {
      setTranslating(false)
    }
  }

  const confirmReplace = () => {
    pending.forEach(p => setField(p.field.name, p.text))
    setPending(null)
    setNotice('Proposition de traduction ajoutée. Relisez-la et corrigez-la si besoin, puis enregistrez.')
  }

  const keepExisting = () => {
    setPending(null)
    setNotice('Vos textes anglais déjà saisis ont été conservés. Les champs vides ont reçu une proposition à relire.')
  }

  return (
    <FormSection
      id={id}
      title={title}
      description="Facultatif. Sans version anglaise, le site anglais affiche le texte français. Seul ce qui est enregistré est publié."
      tone="bg-dash-editorial/5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-dash-text" aria-live="polite">
          {missing.length === 0
            ? <span className="text-dash-success font-medium">Version anglaise complète</span>
            : <span className="text-dash-warning font-medium">Version anglaise incomplète ({missing.length} {missing.length > 1 ? 'champs' : 'champ'} à traduire)</span>}
        </p>
        <button
          type="button"
          onClick={handleTranslate}
          disabled={translating}
          className="w-full sm:w-auto px-4 py-2 text-sm font-medium rounded-lg border border-dash-editorial text-dash-editorial hover:bg-dash-editorial/10 disabled:opacity-50"
        >
          {translating ? 'Traduction en cours...' : 'Traduire en anglais'}
        </button>
      </div>
      {notice && <p className="text-xs text-dash-legend" role="status">{notice}</p>}

      {fields.map(f => (f.multiline
        ? <TextareaField key={f.name} label={f.label} name={f.name} value={values[f.name] ?? ''} onChange={onChange} rows={f.rows ?? 4} hint={f.hint} clearable />
        : <Field key={f.name} label={f.label} name={f.name} value={values[f.name] ?? ''} onChange={onChange} hint={f.hint} />
      ))}

      {children}

      {pending && (
        <ConfirmModal
          title="Remplacer vos textes anglais ?"
          message={`${pending.length > 1 ? `${pending.length} champs anglais sont` : 'Un champ anglais est'} déjà rempli${pending.length > 1 ? 's' : ''} : ${pending.map(p => p.field.label).join(', ')}. Voulez-vous les remplacer par la proposition de traduction ?`}
          confirmLabel="Remplacer"
          variant="warning"
          onConfirm={confirmReplace}
          onCancel={keepExisting}
        />
      )}
      {error && <ErrorModal title="Traduction impossible" message={error} onClose={() => setError(null)} />}
    </FormSection>
  )
}
