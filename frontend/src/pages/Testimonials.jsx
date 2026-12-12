// Testimonials.jsx
// Page témoignages — témoignages courts + rapports de mission

// ── React
import { useState, useEffect, useMemo } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { useSearchParams } from 'react-router-dom'

// ── API
import { fetchTestimonials, fetchMissionReports } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import Filters from '../components/navigation/Filters'
import Button from '../components/ui/Button'
import ScrollToTop from '../components/ui/ScrollToTop'
import Modal from '../components/ui/Modal'
import Section from '../components/ui/Section'

// ── Composants métier
import TestimonialCard from '../components/testimonials/TestimonialCard'
import TestimonialForm from '../components/testimonials/TestimonialForm'
import RapportCard from '../components/ui/RapportCard'

// ── Utils
import { buildCountryOptions, getFilterConfigTemoignages, translateFilterConfig } from '../utils/filters'
import { countryLabel, countryOption } from '../utils/countryLabel'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/testimonials.js
import useTranslation from '../i18n/useTranslation'
import { documentLanguageKey } from '../i18n/contentLanguage'

function Testimonials() {
  const { t, lang } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.testimonials.seoTitle'), description: t('page.testimonials.seoDescription') })

  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({
    type: searchParams.get('type') || null,
    destination: searchParams.get('destination') || null,
  })
  const [testimonials, setTestimonials] = useState([])
  const [rapports, setRapports] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchTestimonials().then(setTestimonials).catch(console.error).finally(() => setLoading(false))
    fetchMissionReports().then(setRapports).catch(console.error)
  }, [refreshKey])

  const handleFilter = (key, value) => {
    setFilters(prev => {
      const next = { ...prev, [key]: value }
      if (key === 'type') next.destination = null
      return next
    })
  }

  const filterFn = (item) => {
    // Un témoignage n'a pas item.type/item.destination directement (imbriqués
    // dans item.mission) — un rapport de mission, si. On gère les deux formes ici.
    const itemType = item.type || item.mission?.type
    // Comparaison en minuscules des deux côtés : un rapport stocke "Kenya" (valeur
    // du dashboard) alors que le filtre utilise "kenya" — avant, aucun rapport ne remontait
    const itemDestination = (item.destination || item.mission?.country)?.toLowerCase()

    if (filters.type && itemType !== filters.type) return false
    if (filters.destination && itemDestination !== filters.destination) return false
    if (filters.annee && String(item.annee) !== filters.annee) return false
    return true
  }

  // ── Destinations proposées — pays des témoignages ET des rapports réellement publiés (tâche 170)
  const filterSelects = useMemo(
    // translateFilterConfig : libellés dans la langue de la page (valeurs inchangées)
    // countryOption : nom affiché en anglais sur /en/…, valeur = nom français enregistré (?destination=kenya)
    () => translateFilterConfig(getFilterConfigTemoignages(buildCountryOptions(
      [
        ...testimonials.map(item => countryOption(item.mission, lang)),
        ...rapports.map(r => countryOption(r, lang, 'destination')),
      ],
      { lowercaseValue: true, lang }
    )), t),
    [testimonials, rapports, t, lang]
  )

  const filteredTestimonials = testimonials.filter(filterFn)
  const filteredRapports = rapports.filter(filterFn)
  const showTemoignages = !filters.vue || filters.vue === 'temoignages'
  const showRapports = !filters.vue || filters.vue === 'rapports'

  return (
    <div className="bg-surface min-h-screen">

      <HeroPage
        image="/images/design/groupe-jeune-2.webp"
        title={t('page.testimonials.heroTitle')}
        subtitle={t('page.testimonials.heroSubtitle')}
      />

      {/* ── Barre de filtres ── */}
      <div className="bg-primary padding-x filter-py">
        <Filters
          selects={filterSelects}
          selectValues={filters}
          onSelectChange={handleFilter}
        />
      </div>

      {/* ── CTA discret — partager son témoignage ── */}
      <div className="flex justify-center py-6 bg-surface">
        <Button
          onClick={() => setModalOpen(true)}
          label={t('page.testimonials.shareCta')}
          variant="secondary"
        />
      </div>

      {/* ── Section témoignages ── */}
      {showTemoignages && (
        <Section title={t('page.testimonials.testimonialsTitle')} bg="bg-surface-mid">
          {loading ? (
            <p className="text-body text-primary/50 italic">{t('page.testimonials.loading')}</p>
          ) : filteredTestimonials.length === 0 ? (
            <p className="text-body text-primary/50 italic">{t('page.testimonials.emptyTestimonials')}</p>
          ) : (
            <div className="grid-cards-3">
              {filteredTestimonials.map(item => (
                <TestimonialCard
                  key={item.id}
                  quote={item.content}
                  language={item.language}
                  name={item.author_name}
                  mission={item.mission?.title || ''}
                  avatar={item.avatar_url || undefined}
                />
              ))}
            </div>
          )}
        </Section>
      )}

      {/* ── Section rapports de mission ── */}
      {showRapports && (
        <Section title={t('page.testimonials.reportsTitle')} bg="bg-surface">
          {filteredRapports.length === 0 ? (
            <p className="text-body text-primary/50 italic">{t('page.testimonials.emptyReports')}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
              {filteredRapports.map(r => (
                <RapportCard
                  key={r.id}
                  auteur={r.auteur}
                  annee={r.annee}
                  destination={countryLabel(r, lang, 'destination')}
                  pdf_url={r.pdf_url}
                  noteKey={documentLanguageKey(lang, r.language)}  // rapport de volontaire : jamais traduit, langue d'origine signalée
                  image={r.image_url}
                />
              ))}
            </div>
          )}
        </Section>
      )}

      <ScrollToTop />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('page.testimonials.modalTitle')}>
        <TestimonialForm onClose={() => setModalOpen(false)} />
      </Modal>
    </div>
  )
}

export default Testimonials