// DashboardHome.jsx
// Accueil du dashboard (/admin) : raccourcis, témoignages à modérer, liens par pays (tâche 172E), fréquentation (à venir).

import { FiBarChart2 } from 'react-icons/fi'
import ShortcutsCard from '../../components/admin/ShortcutsCard'
import PendingTestimonialsCard from '../../components/admin/PendingTestimonialsCard'
import FunderLinksCard from '../../components/admin/FunderLinksCard'

// Bloc réservé : la mesure d'audience n'est pas encore choisie (outil, consentement aux cookies)
function AudiencePlaceholder() {
  return (
    <section className="flex flex-col gap-2 p-6 border border-dashed border-gray-300 rounded-xl" aria-labelledby="frequentation-titre">
      <div className="flex items-center gap-2 flex-wrap">
        <FiBarChart2 aria-hidden="true" className="text-dash-legend" />
        <h2 id="frequentation-titre" className="font-heading font-bold text-lg text-dash-title">Fréquentation du site</h2>
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-200 text-dash-legend">Bientôt disponible</span>
      </div>
      <p className="text-sm text-dash-legend">
        Ce bloc pourra afficher prochainement la fréquentation du site : nombre de visites, pages les plus consultées,
        clics sur les boutons importants (dons, contact).
      </p>
    </section>
  )
}

function DashboardHome() {
  return (
    <div className="max-w-5xl mx-auto py-10 flex flex-col gap-6">
      <h1 className="font-heading font-bold text-2xl text-dash-title">Tableau de bord</h1>

      {/* Côte à côte dès 1024px, l'un sous l'autre sur téléphone et tablette */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ShortcutsCard />
        <PendingTestimonialsCard />
      </div>

      <FunderLinksCard />
      <AudiencePlaceholder />
    </div>
  )
}

export default DashboardHome
