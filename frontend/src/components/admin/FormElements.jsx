// FormElements.jsx
// Composants de formulaire partagés — utilisés par MissionFormPage,
// ServiceCiviqueFormPage, et tout futur formulaire admin.

import { previewShortDescription, CUT_MARKER } from '../../utils/shortDescription'
import { MONTHS, toFirstOfMonth } from '../../utils/dates'

// Message général en haut du formulaire (incomplet, refus du serveur, chargement impossible).
// role="alert" : annoncé par les lecteurs d'écran dès qu'il apparaît.
export function FormErrorBanner({ message }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-6 p-4 bg-dash-danger/5 text-dash-danger text-sm rounded-lg border border-dash-danger/30">
      {message}
    </div>
  )
}

// Date limitée au mois et à l'année : deux listes déroulantes (le champ « month » du
// navigateur ne s'affiche pas correctement sur Firefox et Safari ordinateur).
// value : « AAAA-MM-JJ » ; onChange reçoit toujours le 1er du mois choisi.
export function MonthYearField({ label, name, value, onChange, required, error, firstYear = 2000 }) {
  const year = Number(value?.slice(0, 4)) || new Date().getFullYear()
  const month = Number(value?.slice(5, 7)) || 1
  const lastYear = new Date().getFullYear() + 1
  const years = []
  for (let y = Math.max(lastYear, year); y >= Math.min(firstYear, year); y--) years.push(y)
  const selectClass = `border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
    error ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
  }`

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-sm font-medium text-dash-text mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </legend>
      <div className="grid grid-cols-2 gap-2">
        <select
          name={`${name}-month`} aria-label={`${label} : mois`} value={month}
          onChange={e => onChange(toFirstOfMonth(year, e.target.value))} className={selectClass}
        >
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
        </select>
        <select
          name={`${name}-year`} aria-label={`${label} : année`} value={year}
          onChange={e => onChange(toFirstOfMonth(e.target.value, month))} className={selectClass}
        >
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      {typeof error === 'string' && <span className="text-xs text-red-500">{error}</span>}
    </fieldset>
  )
}

export function FormSection({ title, description, children, tone = 'bg-dash-action/5', id }) {
  return (
    <div id={id} className={`form-section flex flex-col gap-4 p-6 rounded-xl border border-gray-200 ${tone} transition-colors`}>
      <div className="border-b border-gray-200 pb-2">
        <h2 className="font-heading font-semibold text-base text-dash-title">{title}</h2>
        {description && <p className="text-xs text-dash-legend mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  )
}

// error : message de validation à afficher sous le champ (texte rouge)
//         ou true = bordure rouge seule (message affiché ailleurs, ex. erreur serveur en haut de page)
export function Field({ label, name, value, onChange, required, hint, pattern, title: fieldTitle, error, autoComplete, list, type = 'text' }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-dash-text">
        {label} {required && <span className="text-red-500">*</span>}
        {hint && <span className="text-dash-legend font-normal ml-1 text-xs">({hint})</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        pattern={pattern}
        title={fieldTitle}
        autoComplete={autoComplete}
        list={list}
        className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
          error ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
        }`}
      />
      {typeof error === 'string' && <span className="text-xs text-red-500">{error}</span>}
    </div>
  )
}

export function TextareaField({ label, name, value, onChange, required, rows = 4, hint, error, clearable }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-dash-text">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {clearable && (
          <button
            type="button"
            onClick={() => onChange({ target: { name, value: '' } })}
            className="text-gray-300 hover:text-dash-danger text-xl leading-none transition-colors"
            aria-label={`Effacer ${label}`}
          >
            ×
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-dash-legend -mt-0.5">{hint}</p>}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-y font-mono ${
          error ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
        }`}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  )
}

// ── Barre d'actions collée en bas de l'écran ──────────────────────────────
// Annuler / Enregistrer toujours accessibles sans avoir à scroller.
// À placer DANS le <form> : le bouton Enregistrer est un type="submit".
// Le conteneur de la page doit avoir un padding-bas suffisant (pb-24)
// pour que la dernière section ne passe pas sous la barre.
export function FormActionBar({ onCancel, submitting, submitLabel, submittingLabel = 'Enregistrement...' }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] px-6 py-4 flex items-center justify-between z-10">
      <button
        type="button"
        onClick={onCancel}
        className="px-5 py-2 text-sm text-dash-legend hover:text-dash-text hover:bg-gray-100 rounded-lg transition-colors"
      >
        Annuler
      </button>
      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-2 text-sm font-medium bg-dash-action text-white rounded-lg hover:bg-dash-action/90 disabled:opacity-50 transition-colors"
      >
        {submitting ? submittingLabel : submitLabel}
      </button>
    </div>
  )
}

// ── Aperçu du résumé de carte ──────────────────────────────────────────────
// Affiche le résumé tel qu'il apparaîtra sur la carte, et prévient la cliente
// quand son repère --- est placé trop loin (sinon il est ignoré en silence).
export function ShortDescriptionPreview({ text, maxLength = 150, label = 'Aperçu de la carte' }) {
  if (!text) return null

  const preview = previewShortDescription(text, maxLength)

  // Longueur du passage avant le repère (null s'il n'y a pas de repère)
  const markerIndex = text.indexOf(CUT_MARKER)
  const excerptLength = markerIndex !== -1 ? text.slice(0, markerIndex).trim().length : null
  const isMarkerTooFar = excerptLength !== null && excerptLength > maxLength

  return (
    <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded-lg">
      <p className="text-xs font-medium text-dash-legend mb-1">
        {label} — {preview.length}/{maxLength} caractères
      </p>
      <p className="text-sm text-dash-text italic">{preview}</p>

      {isMarkerTooFar && (
        <p role="status" className="text-xs text-dash-warning mt-2">
          ⚠️ Le passage avant <code className="bg-gray-100 px-1 rounded">{CUT_MARKER}</code> fait {excerptLength} caractères (maximum {maxLength}) : la carte n'en affichera que {preview.length}. Placez le repère plus tôt.
        </p>
      )}
    </div>
  )
}