// ════════════════════════════════════════════════════════════════
// Navbar.jsx
// Barre de navigation principale — transparente sur le Hero
// Responsive : burger menu mobile + dropdowns desktop (survol ET clic)
// Missions : dynamique depuis l'API (type volontariat_individuel)
// ════════════════════════════════════════════════════════════════

// ── React
import { useState, useRef, useEffect } from 'react'
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus'

// ── Router
// Link : liens internes avec « /en » ajouté sur les pages anglaises ; RouterLink : sélecteur de langue (adresse déjà calculée)
import { useLocation, Link as RouterLink } from 'react-router-dom'
import Link from '../../i18n/LocalizedLink'

// ── API
import { fetchMissions } from '../../services/api'

// ── Composants UI
import Button from '../ui/Button'

// ── Icônes
import { IconChevronDown, IconClose, IconHome, IconMenu } from '../../utils/icons'

// ── Traduction des textes fixes et adresses bilingues (tâche 135)
import useTranslation from '../../i18n/useTranslation'
import { stripLangPrefix, switchLangPath } from '../../i18n/paths'
import { countryLabel } from '../../utils/countryLabel'


// ════════════════════════════════════════════════════════════════
// DONNÉES STATIQUES
// ════════════════════════════════════════════════════════════════

// Liens du dropdown "À propos" — labelKey : clé du texte dans i18n/fr.js et en.js
const APROPOS = [
  { labelKey: 'nav.association', href: "/a-propos" },
  { labelKey: 'nav.team', href: "/equipe" },
]

// Liens statiques "S'engager autrement" — colonne droite du dropdown missions
const ENGAGEMENTS = [
  { labelKey: 'nav.serviceCivique', filter: "service_civique" },
  { labelKey: 'nav.groupeJeunes',   filter: "groupe_jeunes"   },
  { labelKey: 'nav.congeSolidaire', filter: "conge_solidaire" },
]


// ════════════════════════════════════════════════════════════════
// COMPOSANT
// ════════════════════════════════════════════════════════════════

function Navbar() {
  const location = useLocation()
  const { t, lang } = useTranslation()

  // ── Adresse sans /en : la page active est reconnue dans les deux langues
  const path = stripLangPrefix(location.pathname)

  // ── Sélecteur de langue : même page dans l'autre langue (filtres et ancre conservés)
  const otherLang = lang === 'fr' ? 'en' : 'fr'
  const switchHref = switchLangPath(location, otherLang)
  const switchLabel = t(otherLang === 'en' ? 'common.switchToEn' : 'common.switchToFr')

  // ── États UI ──
  const [mobileOpen,        setMobileOpen]        = useState(false)
  const [mobileMissionsOpen, setMobileMissionsOpen] = useState(false)
  const [mobileAproposOpen,  setMobileAproposOpen]  = useState(false)
  const [missionsOpen,       setMissionsOpen]       = useState(false)
  const [aproposOpen,        setAproposOpen]        = useState(false)

  // ── Données dynamiques ──
  const [missionsNav, setMissionsNav] = useState([])

  // ── Timers de fermeture des dropdowns au survol ──
  const closeTimer       = useRef(null)
  const closeTimerApropos = useRef(null)

  // ── Détection de la route active ──
  const isOnMissions = path.startsWith('/missions')
  const isOnApropos  = path.startsWith('/a-propos') || path.startsWith('/equipe')

  // ── Fetch des missions volontariat individuel au montage ──
  // lang : rechargées au passage FR / EN (la Navbar reste montée, les noms de pays changent de langue)
  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchMissions({ type: 'volontariat_individuel' })
      .then(data => setMissionsNav(data ?? []))
      .catch(() => {}) // silencieux — la navbar ne doit jamais planter
  }, [refreshKey, lang])

  // ── Fermeture complète du menu mobile ──
  const handleMobileNav = () => {
    setMobileOpen(false)
    setMobileMissionsOpen(false)
    setMobileAproposOpen(false)
  }


  return (
    <>
      {/* ════════════════════════════════════════════════════════════════
          BARRE PRINCIPALE
          Note : px volontairement différent de padding-x
          La navbar a besoin de moins de marge pour ne pas étouffer les liens
          ════════════════════════════════════════════════════════════════ */}
      <nav className="w-full flex items-center justify-between px-4 lg:px-8 xl:px-16 h-20 bg-transparent absolute top-0 left-0 z-10">

        {/* ── Logo ── */}
        <Link to="/">
          <div className="bg-white/40 rounded-full p-1">
            {/* width / height : réservent la place du logo avant son chargement (pas de décalage de la page) */}
            <img src="/logo.webp" alt="Sens Solidaires" width="160" height="160" className="h-12 md:h-14 w-auto" />
          </div>
        </Link>

        {/* ────────────────────────────────────────────────────────────
            LIENS DESKTOP
            ──────────────────────────────────────────────────────────── */}
        <div className="hidden lg:flex items-center gap-sm xl:gap-lg">

          {/* ── Accueil ── */}
          <Link
            to="/"
            aria-label={t('nav.home')}
            className={`link-nav text-surface hover:text-accent font-bold ${path === '/' ? 'underline underline-offset-4' : ''}`}
          >
            <IconHome aria-hidden="true" />
          </Link>

          {/* ── DROPDOWN "NOS MISSIONS" — 2 colonnes ── */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => { clearTimeout(closeTimer.current); setMissionsOpen(true) }}
            onMouseLeave={() => { closeTimer.current = setTimeout(() => setMissionsOpen(false), 150) }}
          >
            <Link
              to="/missions"
              className={`link-nav text-surface hover:text-accent font-bold inline-flex items-center gap-xs ${isOnMissions ? 'underline underline-offset-4' : ''}`}
            >
              {t('nav.missions')} <IconChevronDown className="text-xs" />
            </Link>

            {missionsOpen && (
              <div className="absolute top-full left-0 mt-2 bg-primary rounded-xl shadow-lg py-4 z-20 flex min-w-[420px]">

                {/* Colonne gauche — destinations dynamiques */}
                <div className="flex flex-col flex-1 border-r border-surface/10 pr-2">
                  <p className="px-5 py-1 text-surface/40 text-xs uppercase tracking-wider mb-1">
                    {t('nav.destinations')}
                  </p>
                  <Link
                    to="/missions"
                    onClick={() => setMissionsOpen(false)}
                    className="block px-5 py-2 link-nav text-surface hover:text-accent"
                  >
                    {t('nav.allMissions')}
                  </Link>
                  {missionsNav.map(m => (
                    <Link
                      key={m.slug}
                      to={`/missions/${m.slug}`}
                      onClick={() => setMissionsOpen(false)}
                      className={`block px-5 py-2 link-nav text-surface hover:text-accent ${path === `/missions/${m.slug}` ? 'text-accent' : ''}`}
                    >
                      {countryLabel(m, lang)}
                    </Link>
                  ))}
                </div>

                {/* Colonne droite — s'engager autrement (statique) */}
                <div className="flex flex-col flex-1 pl-2">
                  <p className="px-5 py-1 text-surface/40 text-xs uppercase tracking-wider mb-1">
                    {t('nav.otherWays')}
                  </p>
                  {ENGAGEMENTS.map(e => (
                    <Link
                      key={e.filter}
                      to={`/missions?filter=${e.filter}`}
                      onClick={() => setMissionsOpen(false)}
                      className="block px-5 py-2 link-nav text-surface hover:text-accent"
                    >
                      {t(e.labelKey)}
                    </Link>
                  ))}
                </div>

              </div>
            )}
          </div>

          {/* ── DROPDOWN "À PROPOS" ── */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => { clearTimeout(closeTimerApropos.current); setAproposOpen(true) }}
            onMouseLeave={() => { closeTimerApropos.current = setTimeout(() => setAproposOpen(false), 150) }}
          >
            <Link
              to="/a-propos"
              className={`link-nav text-surface hover:text-accent font-bold inline-flex items-center gap-xs ${isOnApropos ? 'underline underline-offset-4' : ''}`}
            >
              {t('nav.about')} <IconChevronDown className="text-xs" />
            </Link>

            {aproposOpen && (
              <div className="absolute top-full left-0 mt-2 bg-primary rounded-xl shadow-lg py-2 min-w-48 z-20">
                {APROPOS.map(item => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setAproposOpen(false)}
                    className={`block px-5 py-2 link-nav text-surface hover:text-accent ${path === item.href ? 'text-accent' : ''}`}
                  >
                    {t(item.labelKey)}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ── Liens directs ── */}
          <Link to="/notre-impact"              className={`link-nav text-surface hover:text-accent font-bold ${path === '/notre-impact' ? 'underline underline-offset-4' : ''}`}>{t('nav.impact')}</Link>
          <Link to="/education-sensibilisation" className={`link-nav text-surface hover:text-accent font-bold ${path === '/education-sensibilisation' ? 'underline underline-offset-4' : ''}`}>{t('nav.education')}</Link>
          <Link to="/medias-et-actualites"      className={`link-nav text-surface hover:text-accent font-bold ${path === '/medias-et-actualites' ? 'underline underline-offset-4' : ''}`}>{t('nav.media')}</Link>
          <Link to="/contact"                   className={`link-nav text-surface hover:text-accent font-bold ${path === '/contact' ? 'underline underline-offset-4' : ''}`}>{t('nav.contact')}</Link>

        </div>

        {/* ── Actions droite ── */}
        <div className="flex items-center gap-sm">
          {/* FR / EN — lien vers la même page dans l'autre langue (texte court visible, nom complet pour les lecteurs d'écran) */}
          <RouterLink
            to={switchHref}
            hrefLang={otherLang}
            lang={otherLang}
            aria-label={switchLabel}
            className="hidden lg:inline-flex link-nav text-surface hover:text-accent font-bold"
          >
            {otherLang.toUpperCase()}
          </RouterLink>
          <Button to="/soutenir" label={t('nav.donate')} variant="primary" />
          <button
            className="lg:hidden text-surface text-2xl"
            onClick={() => {
              if (mobileOpen) { setMobileMissionsOpen(false); setMobileAproposOpen(false) }
              setMobileOpen(!mobileOpen)
            }}
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          >
            {mobileOpen ? <IconClose /> : <IconMenu />}
          </button>
        </div>

      </nav>


      {/* ════════════════════════════════════════════════════════════════
          MENU MOBILE
          ════════════════════════════════════════════════════════════════ */}
      {mobileOpen && (
        <div className="fixed top-20 left-0 w-screen overflow-x-hidden bg-primary z-40 flex flex-col py-6 padding-x gap-xs lg:hidden overflow-y-auto max-h-[calc(100vh-5rem)]">

          <Link to="/" onClick={handleMobileNav} className="link-nav text-surface font-bold py-3 border-b border-surface/10">
            {t('nav.home')}
          </Link>

          {/* ── Accordéon "Nos missions" ── */}
          <div>
            <button
              onClick={() => setMobileMissionsOpen(!mobileMissionsOpen)}
              className="w-full flex items-center justify-between link-nav text-surface font-bold py-3 border-b border-surface/10"
            >
              {t('nav.missions')}
              <IconChevronDown className={`transition-transform ${mobileMissionsOpen ? 'rotate-180' : ''}`} />
            </button>

            {mobileMissionsOpen && (
              <div className="flex flex-col pl-4 py-2 gap-xs">

                {/* Destinations dynamiques */}
                <p className="text-surface/40 text-xs uppercase tracking-wider pt-2 pb-1">{t('nav.destinations')}</p>
                <Link to="/missions" onClick={handleMobileNav} className="link-nav text-surface/80 hover:text-accent py-2">
                  {t('nav.allMissions')}
                </Link>
                {missionsNav.map(m => (
                  <Link
                    key={m.slug}
                    to={`/missions/${m.slug}`}
                    onClick={handleMobileNav}
                    className="link-nav text-surface/80 hover:text-accent py-2"
                  >
                    {countryLabel(m, lang)}
                  </Link>
                ))}

                {/* S'engager autrement */}
                <p className="text-surface/40 text-xs uppercase tracking-wider pt-3 pb-1">{t('nav.otherWays')}</p>
                {ENGAGEMENTS.map(e => (
                  <Link
                    key={e.filter}
                    to={`/missions?filter=${e.filter}`}
                    onClick={handleMobileNav}
                    className="link-nav text-surface/80 hover:text-accent py-2"
                  >
                    {t(e.labelKey)}
                  </Link>
                ))}

              </div>
            )}
          </div>

          {/* ── Accordéon "À propos" ── */}
          <div>
            <button
              onClick={() => setMobileAproposOpen(!mobileAproposOpen)}
              className="w-full flex items-center justify-between link-nav text-surface font-bold py-3 border-b border-surface/10"
            >
              {t('nav.about')}
              <IconChevronDown className={`transition-transform ${mobileAproposOpen ? 'rotate-180' : ''}`} />
            </button>

            {mobileAproposOpen && (
              <div className="flex flex-col pl-4 py-2 gap-xs">
                {APROPOS.map(item => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={handleMobileNav}
                    className="link-nav text-surface/80 hover:text-accent py-2"
                  >
                    {t(item.labelKey)}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ── Liens directs ── */}
          <Link to="/notre-impact"              onClick={handleMobileNav} className="link-nav text-surface font-bold py-3 border-b border-surface/10">{t('nav.impact')}</Link>
          <Link to="/education-sensibilisation" onClick={handleMobileNav} className="link-nav text-surface font-bold py-3 border-b border-surface/10">{t('nav.education')}</Link>
          <Link to="/medias-et-actualites"      onClick={handleMobileNav} className="link-nav text-surface font-bold py-3 border-b border-surface/10">{t('nav.media')}</Link>
          <Link to="/contact"                   onClick={handleMobileNav} className="link-nav text-surface font-bold py-3 border-b border-surface/10">{t('nav.contact')}</Link>

          {/* FR / EN — même page dans l'autre langue */}
          <RouterLink
            to={switchHref}
            hrefLang={otherLang}
            lang={otherLang}
            onClick={handleMobileNav}
            className="link-nav text-surface font-bold py-3"
          >
            {switchLabel}
          </RouterLink>

        </div>
      )}

    </>
  )
}

export default Navbar