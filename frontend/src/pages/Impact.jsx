// Impact.jsx
// Page Notre Impact — actions terrain connectées à l'API

// ── React
import { useState, useEffect, useMemo } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { useSearchParams } from 'react-router-dom'

// ── API
import { fetchFieldActions } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'
import Filters from '../components/navigation/Filters'
import Section from '../components/ui/Section'

// ── Composants métier
import ImpactCard from '../components/actions/ImpactCard'

// ── Utils
import SectionODD from '../components/ui/SectionODD'
import { FILTERS_ACTION_TAGS, buildCountryOptions, getFilterConfigCountry, translateFilters, translateFilterConfig } from '../utils/filters'
import { countriesLabel, countryOption } from '../utils/countryLabel'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/impact.js
import useTranslation from '../i18n/useTranslation'

function NotreImpact() {
  const { t, lang } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('nav.impact'), description: t('page.impact.seoDescription') })

  // ── État local — actions + chargement + filtre thématique (chips)
  const [actions, setActions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState(null)

  // ── État du filtre pays — géré via FilterSelect (objet { country: valeur })
  // Initialisation depuis l'URL (?pays=Kenya) au montage
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({ country: searchParams.get('pays') || null })

  // ── Mise à jour du filtre pays — signature attendue par FilterSelect (key, value)
  const handleCountryFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  // ── Chargement des actions depuis l'API au montage
  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchFieldActions()
      .then(data => setActions(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [refreshKey])

  // ── Filtre pays — construit à partir des pays des actions publiées (tâche 170)
  // useMemo : recalculé seulement quand la liste d'actions change, pas à chaque clic de filtre
  const countrySelects = useMemo(
    // translateFilterConfig : libellés dans la langue de la page (valeurs inchangées)
    // countryOption : nom du pays affiché en anglais sur /en/…, valeur = nom français enregistré (?pays=Kenya)
    () => translateFilterConfig(getFilterConfigCountry(buildCountryOptions(
      actions.flatMap(a => a.countries.map(c => countryOption(c, lang))), { lang },
    )), t),
    [actions, t, lang]
  )

  // ── Filtrage combiné — par tag thématique ET par pays
  const filteredActions = actions.filter(a => {
    if (activeFilter && !a.tags.some(tag => tag.tag === activeFilter)) return false
    if (filters.country && !a.countries.some(c => c.country === filters.country)) return false
    return true
  })

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-missions.webp"
        title={t('nav.impact')}
        subtitle={t('page.impact.heroSubtitle')}
      />

      {/* ── Section ODD (composant partagé) ── */}
      <SectionODD subtitle={t('page.impact.oddSubtitle')} />

      {/* ── Barre de filtres — select pays + chips thématiques ── */}
      <div className="bg-primary padding-x filter-py">
        <Filters
          selects={countrySelects}
          selectValues={filters}
          onSelectChange={handleCountryFilter}
          chips={{
            filters: translateFilters(FILTERS_ACTION_TAGS, t),
            active: activeFilter,
            onChange: setActiveFilter,
            variant: 'dark',
          }}
        />
      </div>

      {/* ── Grille des actions ── */}
      <Section
        title={t('page.impact.actionsTitle')}
        subtitle={t('page.impact.actionsSubtitle')}
      >
        {loading ? (
          <p className="text-body text-primary/50 italic">{t('page.impact.loading')}</p>
        ) : filteredActions.length === 0 ? (
          <p className="text-body text-primary/50 italic">{t('page.impact.empty')}</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-md">
            {filteredActions.map(action => (
              <ImpactCard
                key={action.slug}
                slug={action.slug}
                title={action.title}
                description={action.description}
                image={action.image_url}
                tags={action.tags.map(tag => tag.tag)}
                odds={action.odds.map(o => o.odd_number)}
                country={countriesLabel(action.countries, lang)}
              />
            ))}
          </div>
        )}
      </Section>

      <ScrollToTop />
    </div>
  )
}

export default NotreImpact