// AdminTestimonialCard.jsx
// Carte d'un témoignage dans le dashboard : statut, texte, mission, case « Sur l'accueil », boutons de modération.

import { STATUS_LABELS, STATUS_STYLES, REPORT_TYPE_LABELS, MONTH_LABELS } from '../../utils/testimonialLabels'

function AdminTestimonialCard({ testimonial: t, onEdit, onStatusChange, onToggleHomepage, onDelete }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 flex flex-col gap-2 bg-white">

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {t.avatar_url && (
            <img src={t.avatar_url} alt={t.author_name} className="w-8 h-8 rounded-full object-cover" />
          )}
          <span className="text-sm font-medium text-dash-text">{t.author_name}</span>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${STATUS_STYLES[t.status]}`}>
          {STATUS_LABELS[t.status]}
        </span>
      </div>

      <p className="text-sm text-dash-text italic">{t.content}</p>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-dash-legend">
        <span>
          {t.mission ? `${t.mission.title} — ${t.mission.country}` : (REPORT_TYPE_LABELS[t.type] || 'Type non renseigné')}
          {(t.mois || t.annee) && ` · ${t.mois ? MONTH_LABELS[t.mois] : ''} ${t.annee || ''}`}
        </span>
        <label className="flex items-center gap-1 text-dash-action cursor-pointer">
          <input
            type="checkbox"
            checked={t.show_homepage}
            onChange={() => onToggleHomepage(t)}
            className="w-3.5 h-3.5 accent-dash-action"
          />
          Sur l'accueil
        </label>
      </div>

      <div className="flex flex-wrap gap-2 mt-1">
        <button
          onClick={() => onEdit(t)}
          className="px-3 py-2.5 md:py-1.5 text-xs text-dash-action border border-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
        >
          Modifier
        </button>
        {t.status !== 'approved' && (
          <button
            onClick={() => onStatusChange(t, 'approved')}
            className="px-3 py-2.5 md:py-1.5 text-xs text-dash-success border border-dash-success rounded-lg hover:bg-dash-success/10 transition-colors"
          >
            Approuver
          </button>
        )}
        {t.status !== 'rejected' && (
          <button
            onClick={() => onStatusChange(t, 'rejected')}
            className="px-3 py-2.5 md:py-1.5 text-xs text-dash-warning border border-dash-warning rounded-lg hover:bg-dash-warning/10 transition-colors"
          >
            Refuser
          </button>
        )}
        <button
          onClick={() => onDelete(t)}
          className="px-3 py-2.5 md:py-1.5 text-xs text-dash-danger border border-dash-danger rounded-lg hover:bg-dash-danger/10 transition-colors"
        >
          Supprimer
        </button>
      </div>

    </div>
  )
}

export default AdminTestimonialCard
