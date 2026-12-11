// MissionHowToGoFields.jsx
// Formulaire mission — « Comment partir » : étape 1 à saisir (villes), étapes 2 à 7 fixes en lecture seule.

import { HOW_TO_GO_FIXED } from '../../utils/missionForm'

function MissionHowToGoFields({ value, onChange }) {
  return (
    <div className="flex flex-col gap-3">

      {/* Étape 1 — modifiable */}
      <div className="flex items-start gap-3">
        <span className="text-xs font-bold text-dash-legend w-6 shrink-0 text-center mt-2.5">01</span>
        <div className="flex flex-col gap-1 flex-1">
          <p className="text-sm text-dash-legend font-medium">Comparer / Vérifier les vols</p>
          <input
            type="text"
            name="how_to_go_villes"
            value={value}
            onChange={onChange}
            placeholder="ex: Paris › Nairobi ou Paris › Mombasa"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
          />
        </div>
      </div>

      {/* Étapes 2-7 — fixes, affichées en lecture seule */}
      {HOW_TO_GO_FIXED.slice(1).map((texte, i) => (
        <div key={i} className="flex items-center gap-3 opacity-40">
          <span className="text-xs font-bold text-dash-legend w-6 shrink-0 text-center">
            {String(i + 2).padStart(2, '0')}
          </span>
          <p className="text-sm text-dash-legend flex-1">{texte}</p>
          <span className="text-xs text-gray-300 shrink-0 italic">fixe</span>
        </div>
      ))}

    </div>
  )
}

export default MissionHowToGoFields
