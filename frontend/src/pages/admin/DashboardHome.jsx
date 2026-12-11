// DashboardHome.jsx
// Accueil du dashboard (/admin) : encart « Liens financeurs » (tâche 172E). La vue d'ensemble complète viendra s'y ajouter.

import FunderLinksCard from '../../components/admin/FunderLinksCard'

function DashboardHome() {
  return (
    <div className="max-w-4xl mx-auto py-10">
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-8">Tableau de bord</h1>
      <FunderLinksCard />
    </div>
  )
}

export default DashboardHome
