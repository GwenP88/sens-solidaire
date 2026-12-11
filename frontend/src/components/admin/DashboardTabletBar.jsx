// components/admin/DashboardTabletBar.jsx
// Barre du haut du dashboard sur tablette (768-1023px) : logo + bouton menu qui ouvre la barre latérale (DashboardSidebar).

import { FiMenu } from 'react-icons/fi'
import { SIDEBAR_ID } from './dashboardNav'

function DashboardTabletBar({ open, onOpen }) {
  return (
    <header className="hidden md:flex lg:hidden sticky top-0 z-20 items-center gap-3 px-4 h-16 bg-white border-b border-gray-200">
      <button
        type="button"
        onClick={onOpen}
        className="p-2 rounded-lg text-dash-title hover:bg-gray-100"
        aria-label="Ouvrir le menu"
        aria-expanded={open}
        aria-controls={SIDEBAR_ID}
      >
        <FiMenu size={24} aria-hidden="true" />
      </button>
      <img src="/logo.webp" alt="" width="160" height="160" className="h-9 w-auto" />
      <span className="font-heading font-bold text-lg text-dash-title">Sens Solidaires</span>
    </header>
  )
}

export default DashboardTabletBar
