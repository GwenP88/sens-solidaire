// MissionPricingFields.jsx
// Formulaire mission — lignes des tarifs (durée en français et en anglais + prix en euros), ajout et suppression de ligne.

const INPUT_CLASS = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30'

// value : [{ duration_label, duration_label_en, price }] — onChange : (nouveauTableau) => void
function MissionPricingFields({ value, onChange }) {
  const updateLine = (index, field, text) =>
    onChange(value.map((line, i) => (i === index ? { ...line, [field]: text } : line)))
  const addLine = () => onChange([...value, { duration_label: '', duration_label_en: '', price: '' }])
  const removeLine = (index) => onChange(value.filter((_, i) => i !== index))

  return (
    <>
      <div className="flex flex-col gap-3">
        {value.length > 0 && (
          <p className="hidden sm:flex gap-2 text-xs text-dash-legend">
            <span className="flex-1">Durée</span>
            <span className="flex-1">Durée (anglais)</span>
            <span className="w-28 shrink-0">Prix</span>
            <span className="w-10 shrink-0" />
          </p>
        )}
        {value.map((line, i) => (
          // Téléphone : durées française et anglaise sur une ligne, prix en dessous ; dès 640px : tout sur une ligne
          <div key={i} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <input
              type="text"
              value={line.duration_label}
              onChange={e => updateLine(i, 'duration_label', e.target.value)}
              placeholder="10 jours"
              aria-label={`Durée, ligne ${i + 1}`}
              className={`${INPUT_CLASS} flex-1 min-w-0`}
            />
            <input
              type="text"
              value={line.duration_label_en ?? ''}
              onChange={e => updateLine(i, 'duration_label_en', e.target.value)}
              placeholder="10 days"
              aria-label={`Durée (anglais), ligne ${i + 1}`}
              className={`${INPUT_CLASS} flex-1 min-w-0`}
            />
            <div className="flex items-center gap-2 basis-full sm:basis-auto">
              <input
                type="number"
                value={line.price}
                onChange={e => updateLine(i, 'price', e.target.value)}
                placeholder="1175"
                min="0"
                aria-label={`Prix en euros, ligne ${i + 1}`}
                className={`${INPUT_CLASS} w-28 shrink-0`}
              />
              <span className="text-sm text-dash-legend shrink-0">€</span>
              <button type="button" onClick={() => removeLine(i)} aria-label={`Supprimer la ligne ${i + 1}`}
                className="text-gray-300 hover:text-red-500 text-xl shrink-0 transition-colors">×</button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={addLine}
        className="text-sm text-dash-action hover:text-dash-action/70 border border-dashed border-dash-action/30 rounded-lg px-4 py-2 transition-colors">
        + Ajouter une durée
      </button>
    </>
  )
}

export default MissionPricingFields
