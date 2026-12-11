// components/admin/DashboardSidebar.jsx
// Navigation latérale du dashboard admin : fixe dès 1024px ; sur tablette (768-1023px), menu ouvert par le bouton
// de DashboardTabletBar, par-dessus la page. Téléphone (< 768px) : masquée, remplacée par DashboardMobileNav.

import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { FiX } from 'react-icons/fi'
import { IconLogout } from '../../utils/icons'
import { navItems, SIDEBAR_ID } from './dashboardNav'

// open / onClose : état du menu sur tablette (sans effet dès 1024px, où la barre est toujours affichée)
function DashboardSidebar({ onLogout, open = false, onClose = () => {} }) {

  // Touche Échap : ferme le menu tablette
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <>
      {/* Fond assombri derrière le menu tablette : un clic le ferme */}
      {open && (
        <div className="hidden md:block lg:hidden fixed inset-0 z-30 bg-black/30" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        id={SIDEBAR_ID}
        className={`hidden ${open ? 'md:flex shadow-xl' : ''} lg:flex lg:shadow-none w-64 h-screen bg-white border-r border-gray-200 flex-col fixed left-0 top-0 z-40`}
      >

        <div className="flex items-center gap-2 px-6 py-6">
          <img src="/logo.webp" alt="Sens Solidaires" width="160" height="160" className="h-12 w-auto" />
          <span className="font-heading font-bold text-lg text-dash-title">
            Sens Solidaires
          </span>
          {/* Fermeture du menu : tablette seulement */}
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden ml-auto p-2 rounded-lg text-dash-legend hover:bg-gray-100"
            aria-label="Fermer le menu"
          >
            <FiX size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 flex flex-col gap-1" aria-label="Navigation du dashboard">
          {navItems.map(({ label, path, end, icon: Icon, activeClass, iconActive }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={onClose} // tablette : le menu se referme une fois la page choisie
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? activeClass : 'text-dash-legend hover:bg-gray-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? iconActive : 'text-dash-legend'} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2.5 mx-3 mb-6 rounded-lg text-sm font-medium text-dash-legend hover:bg-dash-danger/10 hover:text-dash-danger transition-colors"
        >
          <IconLogout size={18} />
          <span>Déconnexion</span>
        </button>
      </aside>
    </>
  )
}

export default DashboardSidebar
