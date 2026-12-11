// MissionReportsSection.jsx
// Dashboard — section « Rapports de mission » : bouton d'ajout et grille des rapports (modifier, pause, suppression, PDF).

import { IconDelete, IconEdit, IconPause, IconPublish } from '../../utils/icons'
import { REPORT_TYPE_LABELS } from '../../utils/testimonialLabels'

function MissionReportsSection({ reports, loading, onAdd, onEdit, onTogglePause, onDelete }) {
  return (
    <section id="rapports" className="mt-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="font-heading font-semibold text-lg text-dash-title">Rapports de mission</h2>
        <button
          onClick={onAdd}
          className="px-4 py-2 bg-dash-action text-white text-sm rounded-lg hover:bg-dash-action/90 transition-colors"
        >
          + Ajouter un rapport
        </button>
      </div>

      {loading ? (
        <p className="text-dash-legend text-sm italic">Chargement...</p>
      ) : reports.length === 0 ? (
        <p className="text-dash-legend text-sm py-8 text-center">Aucun rapport pour ces critères.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {reports.map(r => (
            <div key={r.id} className="border border-gray-200 rounded-lg p-3 flex flex-col gap-3 bg-dash-action/5">

              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  r.is_active ? 'bg-dash-success/10 text-dash-success' : 'bg-dash-warning/10 text-dash-warning'
                }`}>
                  {r.is_active ? 'Actif' : 'Inactif'}
                </span>
                <span className="text-xs text-dash-legend">{r.annee}</span>
              </div>

              <div>
                <p className="text-sm text-dash-text font-medium truncate" title={r.auteur}>{r.auteur}</p>
                <p className="text-xs text-dash-legend">
                  {REPORT_TYPE_LABELS[r.type] || r.type}{r.destination ? ` — ${r.destination}` : ''}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    onClick={() => onEdit(r)}
                    className="p-1.5 text-dash-legend hover:text-dash-action hover:bg-dash-action/10 rounded"
                    aria-label={`Modifier le rapport de ${r.auteur}`}
                  >
                    <IconEdit size={16} />
                  </button>
                  <button
                    onClick={() => onTogglePause(r)}
                    className={`p-1.5 text-dash-legend rounded ${
                      r.is_active ? 'hover:text-dash-warning hover:bg-dash-warning/10' : 'hover:text-dash-success hover:bg-dash-success/10'
                    }`}
                    aria-label={r.is_active ? `Mettre en pause` : `Reprendre`}
                  >
                    {r.is_active ? <IconPause size={16} /> : <IconPublish size={16} />}
                  </button>
                  <button
                    onClick={() => onDelete(r)}
                    className="p-1.5 text-dash-legend hover:text-dash-danger hover:bg-dash-danger/10 rounded"
                    aria-label={`Supprimer définitivement`}
                  >
                    <IconDelete size={16} />
                  </button>
                </div>
                <a
                  href={r.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-dash-action hover:underline"
                >
                  Voir le PDF →
                </a>
              </div>

            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default MissionReportsSection
