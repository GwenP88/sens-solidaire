// MissionPricingFields.jsx
// Formulaire mission — lignes des tarifs (durée + prix en euros), ajout et suppression de ligne.

const INPUT_CLASS = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30'

// value : [{ duration_label, price }] — onChange : (nouveauTableau) => void
function MissionPricingFields({ value, onChange }) {
  const updateLine = (index, field, text) =>
    onChange(value.map((line, i) => (i === index ? { ...line, [field]: text } : line)))
  const addLine = () => onChange([...value, { duration_label: '', price: '' }])
  const removeLine = (index) => onChange(value.filter((_, i) => i !== index))

  return (
    <>
      <div className="flex flex-col gap-2">
        {value.map((line, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={line.duration_label}
              onChange={e => updateLine(i, 'duration_label', e.target.value)}
              placeholder="10 jours"
              className={`${INPUT_CLASS} flex-1`}
            />
            <input
              type="number"
              value={line.price}
              onChange={e => updateLine(i, 'price', e.target.value)}
              placeholder="1175"
              min="0"
              className={`${INPUT_CLASS} w-28 shrink-0`}
            />
            <span className="text-sm text-dash-legend shrink-0">€</span>
            <button type="button" onClick={() => removeLine(i)}
              className="text-gray-300 hover:text-red-500 text-xl shrink-0 transition-colors">×</button>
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
