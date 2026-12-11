// TemoignagesRapportsFilters.jsx
// Dashboard — filtres partagés des témoignages et des rapports : vue, statut (témoignages seuls), type, pays.

import { STATUS_LABELS } from '../../utils/testimonialLabels'
import { FILTERS_MISSION_TYPE } from '../../utils/filters'

const SELECT_CLASS = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30'

function TemoignagesRapportsFilters({
  vueFilter, statusFilter, typeFilter, countryFilter, countryOptions,
  onVueChange, onStatusChange, onTypeChange, onCountryChange,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-8 mb-4">
      <select value={vueFilter} onChange={onVueChange} className={SELECT_CLASS}>
        <option value="">Tous les types</option>
        <option value="temoignages">Témoignages</option>
        <option value="rapports">Rapports de mission</option>
      </select>

      {/* Le statut ne concerne que les témoignages */}
      {vueFilter === 'temoignages' && (
        <select value={statusFilter} onChange={onStatusChange} className={SELECT_CLASS}>
          <option value="">Tous les statuts</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      )}

      <select value={typeFilter} onChange={onTypeChange} className={SELECT_CLASS}>
        <option value="">Toutes les missions</option>
        {FILTERS_MISSION_TYPE.filter(f => f.value !== null).map(f => (
          <option key={f.value} value={f.value}>{f.label}</option>
        ))}
      </select>

      <select value={countryFilter} onChange={onCountryChange} className={SELECT_CLASS}>
        <option value="">Tous les pays</option>
        {countryOptions.map(f => (
          <option key={f.value} value={f.value}>{f.label}</option>
        ))}
      </select>
    </div>
  )
}

export default TemoignagesRapportsFilters
