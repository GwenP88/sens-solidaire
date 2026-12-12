// MediaPostMobileCard.jsx
// Carte d'une publication dans la liste du dashboard sur téléphone : photo, titre, date, thème, statut, version anglaise, actions.

import { IconDelete, IconEdit, IconPause, IconPublish } from '../../utils/icons'
import RattachementBadge from './RattachementBadge'
import TranslationBadge from './TranslationBadge'
import { formatMonthYear } from '../../utils/dates'

const PLACEHOLDER = '/images/placeholders/placeholder-photo.webp'

function MediaPostMobileCard({ post, onEdit, onTogglePause, onHardDelete }) {
  return (
    <article className="flex flex-col gap-3 p-3 bg-white border border-gray-200 rounded-xl">

      {/* ── Photo + informations ── */}
      <div className="flex gap-3">
        <img
          src={post.image_url || PLACEHOLDER}
          alt=""
          className="w-20 h-20 object-cover rounded-lg shrink-0"
        />
        <div className="flex flex-col gap-1 min-w-0">
          <p className="text-xs text-dash-legend">
            {formatMonthYear(post.date)} — <span className="font-medium text-dash-text">{post.theme}</span>
          </p>
          <h2 className="text-sm font-semibold text-dash-title line-clamp-2">{post.title}</h2>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              post.is_active ? 'bg-dash-success/10 text-dash-success' : 'bg-dash-warning/10 text-dash-warning'
            }`}>
              {post.is_active ? 'Actif' : 'Inactif'}
            </span>
            <RattachementBadge value={post.rattachement} />
            <span className="flex items-center gap-1 text-xs text-dash-legend">
              Anglais : <TranslationBadge translated={post.translated} />
            </span>
            {post.show_homepage && <span className="text-xs text-dash-legend">Sur l'accueil</span>}
          </div>
        </div>
      </div>

      {/* ── Actions : icônes seules (nom lu par les lecteurs d'écran via aria-label, bulle au survol via title),
           même taille que les boutons de modération des témoignages (AdminTestimonialCard) ── */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onEdit(post)}
          className="px-3 py-2.5 text-dash-action border border-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
          aria-label={`Modifier ${post.title}`}
          title="Modifier"
        >
          <IconEdit size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onTogglePause(post)}
          className="px-3 py-2.5 text-dash-warning border border-dash-warning rounded-lg hover:bg-dash-warning/10 transition-colors"
          aria-label={post.is_active ? `Mettre en pause ${post.title}` : `Reprendre ${post.title}`}
          title={post.is_active ? 'Rendre invisible (réversible)' : 'Rendre de nouveau visible'}
        >
          {post.is_active
            ? <IconPause size={16} aria-hidden="true" />
            : <IconPublish size={16} aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => onHardDelete(post)}
          className="px-3 py-2.5 text-dash-danger border border-dash-danger rounded-lg hover:bg-dash-danger/10 transition-colors"
          aria-label={`Supprimer définitivement ${post.title}`}
          title="Supprimer définitivement"
        >
          <IconDelete size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

export default MediaPostMobileCard
