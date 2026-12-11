// PendingTestimonialsCard.jsx
// Bloc « Témoignages à modérer » de l'accueil du dashboard : nombre en attente, 3 plus récents, lien vers la modération.

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchAdminTestimonials } from '../../services/api'

const PREVIEW_COUNT = 3
const MODERATION_PATH = '/admin/temoignages-rapports'

function PendingTestimonialsCard() {
  const [data, setData] = useState(null) // { testimonials, total }
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAdminTestimonials({ status: 'pending', limit: PREVIEW_COUNT })
      .then(setData)
      .catch(() => setError('Impossible de charger les témoignages en attente. Vérifiez votre connexion et réessayez.'))
  }, [])

  const total = data?.total ?? 0

  return (
    <section className="flex flex-col gap-3 p-5 bg-gray-50 border border-gray-200 rounded-xl" aria-labelledby="temoignages-attente-titre">
      <div className="flex items-start justify-between gap-2">
        <h2 id="temoignages-attente-titre" className="font-heading font-bold text-lg text-dash-title">Témoignages à modérer</h2>
        {/* Pastille : nombre en attente, mise en avant seulement s'il y en a ; jamais coupée sur 2 lignes (petit écran) */}
        {data && (
          <span className={`shrink-0 whitespace-nowrap mt-0.5 text-xs font-semibold px-2.5 py-1 rounded-full ${total > 0 ? 'bg-dash-warning/15 text-dash-text' : 'bg-gray-200 text-dash-legend'}`}>
            {total} en attente
          </span>
        )}
      </div>

      {!data && !error && <p className="text-sm text-dash-legend">Chargement…</p>}
      {error && <p className="text-sm text-dash-danger">{error}</p>}

      {data && total === 0 && (
        <p className="text-sm text-dash-legend">Aucun témoignage en attente : tout est à jour.</p>
      )}

      {data && total > 0 && (
        <ul className="flex flex-col gap-2">
          {data.testimonials.map(t => (
            <li key={t.id} className="flex flex-col gap-1 p-3 bg-white border border-gray-200 rounded-lg">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-dash-text">
                  {t.author_name}
                  {t.mission?.title && <span className="font-normal text-dash-legend"> — {t.mission.title}</span>}
                </p>
                <time className="text-xs text-dash-legend shrink-0">
                  {new Date(t.created_at).toLocaleDateString('fr-FR')}
                </time>
              </div>
              <p className="text-sm text-dash-text italic line-clamp-2">« {t.content} »</p>
            </li>
          ))}
        </ul>
      )}

      <Link to={MODERATION_PATH} className="self-start text-sm font-medium text-dash-action hover:underline">
        {total > 0 ? 'Modérer les témoignages →' : 'Voir les témoignages →'}
      </Link>
    </section>
  )
}

export default PendingTestimonialsCard
