// components/admin/DashboardMobileNav.jsx
// Barre de navigation du dashboard sur téléphone (< md) — accueil (liens financeurs), articles, modération des témoignages (tâche 125).

import { NavLink } from 'react-router-dom'
import { IconLogout } from '../../utils/icons'
import { mobileNavItems } from './dashboardNav'

// En haut de l'écran (sticky) : le bas est déjà occupé par la barre
// « Annuler / Enregistrer » des formulaires (FormActionBar, en position fixed).
function DashboardMobileNav({ onLogout }) {
  return (
    <header className="md:hidden sticky top-0 z-20 bg-white border-b border-gray-200">
      <nav className="flex items-stretch" aria-label="Navigation du dashboard">
        {mobileNavItems.map(({ mobileLabel, label, path, end, icon: Icon, activeClass }) => (
          <NavLink
            key={path}
            to={path}
            end={end} // accueil : actif sur /admin seulement
            className={({ isActive }) =>
              // min-h-12 (48 px) : zone tactile confortable au doigt ;
              // min-w-0 : les onglets rétrécissent au lieu de sortir de l'écran
              `flex-1 min-w-0 min-h-12 flex items-center justify-center gap-2 px-2 text-sm font-medium transition-colors ${
                isActive ? activeClass : 'text-dash-legend'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" className="shrink-0" />
            {/* Moins de 400 px : icône seule, le texte reste lu par les lecteurs d'écran */}
            <span className="sr-only min-[400px]:not-sr-only">{mobileLabel || label}</span>
          </NavLink>
        ))}

        <button
          onClick={onLogout}
          className="min-h-12 px-4 flex items-center justify-center text-dash-legend hover:text-dash-danger border-l border-gray-200"
          aria-label="Déconnexion"
          title="Déconnexion"
        >
          <IconLogout size={18} aria-hidden="true" />
        </button>
      </nav>
    </header>
  )
}

export default DashboardMobileNav
