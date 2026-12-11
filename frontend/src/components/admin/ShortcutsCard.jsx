// ShortcutsCard.jsx
// Bloc « Raccourcis » de l'accueil du dashboard : accès direct aux actions les plus fréquentes.

import { Link } from 'react-router-dom'
import { FiEdit3, FiMessageCircle, FiFlag, FiGlobe, FiImage } from 'react-icons/fi'

// mobile: true = page prévue sur téléphone (voir dashboardNav.js) ; les autres raccourcis sont masqués sous 768 px
const SHORTCUTS = [
  { label: 'Publier un article', path: '/admin/medias/new', icon: FiEdit3, mobile: true },
  { label: 'Modérer les témoignages', path: '/admin/temoignages-rapports', icon: FiMessageCircle, mobile: true },
  { label: 'Ajouter un projet réalisé', path: '/admin/actions-terrain/new', icon: FiFlag },
  { label: 'Ajouter une mission', path: '/admin/missions/new', icon: FiGlobe },
  { label: 'Gérer les photos', path: '/admin/galerie', icon: FiImage },
]

function ShortcutsCard() {
  return (
    <section className="flex flex-col gap-3 p-5 bg-gray-50 border border-gray-200 rounded-xl" aria-labelledby="raccourcis-titre">
      <h2 id="raccourcis-titre" className="font-heading font-bold text-lg text-dash-title">Raccourcis</h2>
      <ul className="flex flex-col gap-2">
        {SHORTCUTS.map(({ label, path, icon: Icon, mobile }) => (
          <li key={path} className={mobile ? '' : 'hidden md:block'}>
            <Link
              to={path}
              className="flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-lg text-sm font-medium text-dash-text hover:border-dash-action hover:text-dash-action transition-colors"
            >
              <Icon aria-hidden="true" className="text-dash-action shrink-0" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ShortcutsCard
