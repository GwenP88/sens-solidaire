// MissionProgrammeFields.jsx
// Formulaire mission — lignes du programme (horaire ou jour + activité), ajout et suppression de ligne.

const INPUT_CLASS = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30'

// value : [{ label, content }] — onChange : (nouveauTableau) => void
function MissionProgrammeFields({ value, onChange }) {
  const updateLine = (index, field, text) =>
    onChange(value.map((line, i) => (i === index ? { ...line, [field]: text } : line)))
  const addLine = () => onChange([...value, { label: '', content: '' }])
  const removeLine = (index) => onChange(value.filter((_, i) => i !== index))

  return (
    <>
      <div className="flex flex-col gap-2">
        {value.map((step, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={step.label}
              onChange={e => updateLine(i, 'label', e.target.value)}
              placeholder="8h00"
              className={`${INPUT_CLASS} w-28 shrink-0`}
            />
            <input
              type="text"
              value={step.content}
              onChange={e => updateLine(i, 'content', e.target.value)}
              placeholder="Description de l'activité"
              className={`${INPUT_CLASS} flex-1`}
            />
            <button type="button" onClick={() => removeLine(i)}
              className="text-gray-300 hover:text-red-500 text-xl shrink-0 transition-colors">×</button>
          </div>
        ))}
      </div>
      <button type="button" onClick={addLine}
        className="text-sm text-dash-action hover:text-dash-action/70 border border-dashed border-dash-action/30 rounded-lg px-4 py-2 transition-colors">
        + Ajouter une ligne
      </button>
    </>
  )
}

export default MissionProgrammeFields
