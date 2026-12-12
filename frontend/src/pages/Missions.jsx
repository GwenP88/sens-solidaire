// Missions.jsx
// Page liste des missions — Hero + 4 sections par type de mission

// ── React
import { useState, useEffect, useRef } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { useSearchParams } from 'react-router-dom'

// ── API ──
import { fetchMissions, fetchTestimonials, fetchFieldActions, fetchServiceCiviqueGallery, fetchTypeGallery } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import FilterChips from '../components/navigation/FilterChips'
import ScrollToTop from '../components/ui/ScrollToTop'

// ── Composants métier ──
import MissionCard from '../components/missions/MissionCard'
import MissionSection from '../components/missions/MissionSection'
import MissionTypeActions from '../components/missions/MissionTypeActions'
import MissionTypeGallery from '../components/missions/MissionTypeGallery'
import MissionTypeTestimonials from '../components/missions/MissionTypeTestimonials'
import MissionServiceCiviqueSection from '../components/missions/MissionServiceCiviqueSection'

// ── Utils
import { getDuration } from '../utils/missions'
import { FILTERS_MISSION_TYPE } from '../utils/filters'
import {
  IconPerson, IconClock, IconPin, IconMoney,
  IconFrance, IconAbroad, IconGrow, IconBuilding,
  IconHand, IconPeople, IconHeart, IconLeaf, IconPayment
} from '../utils/icons'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/missions.js et i18n/pages/filters.js
import useTranslation from '../i18n/useTranslation'
import { translateFilters } from '../utils/filters'

// Type de mission en base → clé du libellé traduit (badge des cartes)
const TYPE_LABEL_KEYS = {
  volontariat_individuel: 'individual',
  service_civique: 'civicService',
  groupe_jeunes: 'youthGroup',
  conge_solidaire: 'volunteerLeave',
}

function Missions() {
  const { t } = useTranslation()
  // Raccourci : textes de la page (i18n/pages/missions.js)
  const tp = (key, vars) => t(`page.missions.${key}`, vars)
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('nav.missions'), description: tp('seoDescription'), image: '/images/design/hero/hero-missions.webp' })

  const [missions, setMissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [testimonials, setTestimonials] = useState([])
  const [actions, setActions] = useState([])
  const [serviceCiviqueGallery, setServiceCiviqueGallery] = useState([])
  const [groupeJeunesGallery, setGroupeJeunesGallery] = useState([])
  const [congeSolidaireGallery, setCongeSolidaireGallery] = useState([])
  const [searchParams] = useSearchParams()
  const [activeFilter, setActiveFilter] = useState(searchParams.get('filter') || null)
  const filtersRef = useRef(null)

  // Listes de pays fixes par section — pas de lien BDD direct type↔pays
  const COUNTRIES_SERVICE_CIVIQUE = ['Kenya', 'Sénégal', 'Côte D\'Ivoire']
  const COUNTRIES_GROUPE_JEUNES   = ['Kenya', 'Sénégal']
  const COUNTRIES_CONGE_SOLIDAIRE = ['Kenya', 'Sénégal']

  const handleFilter = (value) => {
    setActiveFilter(value)
    setTimeout(() => {
      const el = filtersRef.current
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }, 50)
  }

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    const loadMissions = async () => {
      try {
        const data = await fetchMissions()
        setMissions(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadMissions()
  }, [refreshKey])

  useEffect(() => {
    fetchTestimonials().then(setTestimonials).catch(console.error)
  }, [refreshKey])

  useEffect(() => {
    fetchFieldActions().then(setActions).catch(console.error)
  }, [refreshKey])

  useEffect(() => {
    if (activeFilter) {
      setTimeout(() => filtersRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }, [])

  useEffect(() => {
    fetchServiceCiviqueGallery().then(setServiceCiviqueGallery).catch(console.error)
  }, [refreshKey])

  useEffect(() => {
    fetchTypeGallery('groupe_jeunes').then(setGroupeJeunesGallery).catch(console.error)
  }, [refreshKey])

  useEffect(() => {
    fetchTypeGallery('conge_solidaire').then(setCongeSolidaireGallery).catch(console.error)
  }, [refreshKey])

  if (loading) return <p className="text-body text-primary/50 italic p-12">{tp('loading')}</p>
  if (error) return <p className="text-body text-accent p-12">{tp('error', { message: error })}</p>

  const missionVolontariat    = missions.filter(m => m.type === 'volontariat_individuel')
  const missionServiceCivique = missions.filter(m => m.type === 'service_civique')

  const stepsGroupeJeunes = [
    { icon: IconFrance, title: tp('youthGroup.step1Title'), description: tp('youthGroup.step1Text') },
    { icon: IconAbroad, title: tp('youthGroup.step2Title'), description: tp('youthGroup.step2Text') },
    { icon: IconGrow, title: tp('youthGroup.step3Title'), description: tp('youthGroup.step3Text') },
  ]

  const stepsCongeSolidaire = [
    { icon: IconBuilding, title: tp('volunteerLeave.step1Title'), description: tp('volunteerLeave.step1Text') },
    { icon: IconLeaf, title: tp('volunteerLeave.step2Title'), description: tp('volunteerLeave.step2Text') },
    { icon: IconHand, title: tp('volunteerLeave.step3Title'), description: tp('volunteerLeave.step3Text') },
  ]

  // Témoignages filtrés par type de mission — utilisés pour masquer les galeries si vides
  const testimonialsGroupeJeunes = testimonials.filter(item => item.type === 'groupe_jeunes')
  const testimonialsCongeSolidaire = testimonials.filter(item => item.type === 'conge_solidaire')
  const testimonialsServiceCivique = testimonials.filter(item => item.type === 'service_civique')

  const actionsServiceCivique  = actions.filter(a => a.countries?.some(c => COUNTRIES_SERVICE_CIVIQUE.includes(c.country)))
  const actionsGroupeJeunes    = actions.filter(a => a.countries?.some(c => COUNTRIES_GROUPE_JEUNES.includes(c.country)))
  const actionsCongeSolidaire  = actions.filter(a => a.countries?.some(c => COUNTRIES_CONGE_SOLIDAIRE.includes(c.country)))

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-missions.webp"
        title={tp('heroTitle')}
        subtitle={tp('heroSubtitle')}
      />

      {/* ── Bloc orientation — quelle mission est faite pour vous ? ── */}
      <section className="padding-y padding-x bg-surface-mid">
        <h2 className="h2-style text-primary">{tp('chooser.title')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-sm">
          {[
            { icon: IconPerson,   situation: tp('chooser.individualSituation'),   label: tp('chooser.individualLabel'),   filter: 'individuel' },
            { icon: IconClock,    situation: tp('chooser.civicServiceSituation'), label: tp('chooser.civicServiceLabel'), filter: 'service_civique' },
            { icon: IconPeople,   situation: tp('chooser.groupSituation'),        label: tp('chooser.groupLabel'),        filter: 'groupe_jeunes' },
            { icon: IconBuilding, situation: tp('chooser.leaveSituation'),        label: tp('chooser.leaveLabel'),        filter: 'conge_solidaire' },
          ].map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.filter}
                onClick={() => handleFilter(item.filter)}
                className="flex flex-col gap-sm bg-surface rounded-2xl p-6 text-left hover:shadow-md transition-shadow group"
              >
                <Icon className="text-accent-2 text-2xl" />
                <p className="text-body text-primary/60 flex-1">{item.situation}</p>
                <p className="h3-style text-primary mb-0 group-hover:text-accent transition-colors">{item.label} →</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* ── Barre de filtres ── */}
      <div ref={filtersRef} className="py-4 px-4 lg:px-24 bg-primary flex justify-center lg:justify-start">
        <FilterChips filters={translateFilters(FILTERS_MISSION_TYPE, t)} active={activeFilter} onChange={handleFilter} variant="dark" />
      </div>
      

      {/* ── Section Volontariat individuel ── */}
      {(activeFilter === null || activeFilter === 'individuel') && (
        <MissionSection
          id="individuel"
          bg="bg-surface"
          title={tp('individual.title')}
          audience={tp('individual.audience')}
          description={tp('individual.description')}
          decorImage="/images/design/ui/one-line-1.webp"
          image="/images/placeholders/placeholder-photo.webp"
          imageAlt={tp('individual.imageAlt')}
          carouselTitle={tp('individual.carouselTitle')}
          carouselSubtitle={tp('individual.carouselSubtitle')}
          introSlot={
            <>
              <p className="text-body text-primary/80">
                {tp('individual.intro1')}
              </p>
              <p className="text-body text-primary/80">
                {tp('individual.intro2Before')}<strong className="text-primary/70">{tp('individual.intro2Strong')}</strong>{tp('individual.intro2After')}
              </p>
              <p className="text-body text-primary/80">
                {tp('individual.intro3')}
              </p>
              <p className="text-mention text-primary/60">
                {tp('individual.taxNote')}
              </p>
            </>
          }
          infoBarItems={[
            { icon: IconPerson,  label: tp('individual.infoWho') },
            { icon: IconClock,   label: tp('individual.infoDuration') },
            { icon: IconPayment, label: tp('individual.infoPrice') },
            { icon: IconMoney,   label: tp('individual.infoTax') },
          ]}
          primaryAction={{ label: tp('individual.csiLink'), href: 'https://france-volontaires.org/le-conge-de-solidarite-internationale/', external: true }}
          secondaryAction={{ label: tp('common.seeTestimonials'), href: "/temoignages?type=individuel" }}
          carouselItems={missionVolontariat}
          carouselSlidesPerView={3}
          renderSlide={(mission) => (
            <MissionCard
              slug={mission.slug}
              title={mission.title}
              description={mission.short_description}
              image={mission.photo_hero_url}
              type={mission.type}
              badge={TYPE_LABEL_KEYS[mission.type] ? tp(`typeLabels.${TYPE_LABEL_KEYS[mission.type]}`) : undefined}
              duration={getDuration(mission.pricing)}
              ctaLabel={tp('common.learnMore')}
            />
          )}
        />
      )}

      {/* ── Section Service Civique ── */}
      {(activeFilter === null || activeFilter === 'service_civique') && (
        <MissionServiceCiviqueSection
          missions={missionServiceCivique}
          testimonials={testimonialsServiceCivique}
          actions={actionsServiceCivique}
          gallery={serviceCiviqueGallery}
        />
      )}

      {/* ── Section Groupe jeunes ── */}
      {(activeFilter === null || activeFilter === 'groupe_jeunes') && (
        <MissionSection
          id="groupe-jeunes"
          bg="bg-surface"
          title={tp('youthGroup.title')}
          audience={tp('youthGroup.audience')}
          description={tp('youthGroup.description')}
          decorImage="/images/design/ui/one-line-3.webp"
          image="/images/placeholders/placeholder-photo.webp"
          imageAlt={tp('youthGroup.imageAlt')}
          introSlot={
            <p className="text-body text-primary/80">
              {tp('youthGroup.intro')}
            </p>
          }
          infoBarItems={[
            { icon: IconPeople, label: tp('youthGroup.infoGroup') },
            { icon: IconClock,  label: tp('youthGroup.infoDuration') },
            { icon: IconPin,    label: tp('youthGroup.infoPlace') },
            { icon: IconHeart,  label: tp('youthGroup.infoProject') },
          ]}
          primaryAction={{ label: tp('youthGroup.classTrip'), href: "https://ersge.ch/blog-stage-2026/", external: true }}
          secondaryAction={{ label: tp('common.seeTestimonials'), href: "/temoignages?type=groupe_jeunes" }}
          stepsTitle={tp('youthGroup.stepsTitle')}
          steps={stepsGroupeJeunes}
          bgCard="bg-surface-mid"
        >
          {/* PDFs téléchargeables */}
          <div className="mt-12">
            <h3 className="h3-style text-primary mb-0">{tp('youthGroup.docsTitle')}</h3>
            <p className="text-body text-primary/60 mb-8">
              {tp('youthGroup.docsText')}
            </p>
            <div className="flex flex-col sm:flex-row gap-md">
              {[
                { title: tp('youthGroup.pdfKenya'),   size: tp('youthGroup.pdfSize') },
                { title: tp('youthGroup.pdfSenegal'), size: tp('youthGroup.pdfSize') },
              ].map(pdf => (
                <div key={pdf.title} className="flex items-center justify-between bg-surface-mid rounded-xl px-6 py-4 flex-1">
                  <div className="flex items-center gap-sm">
                    <span className="text-eyebrow text-primary/40">PDF</span>
                    <div>
                      <p className="text-body text-primary">{pdf.title}</p>
                      <p className="text-caption text-primary/40">{pdf.size}</p>
                    </div>
                  </div>
                  <button className="link-nav text-primary/60 hover:text-primary" aria-label={tp('youthGroup.pdfDownload', { title: pdf.title })}>↓</button>
                </div>
              ))}
            </div>
          </div>

          {/* Témoignages, actions terrain, galerie : chaque bloc disparaît s'il est vide */}
          <MissionTypeTestimonials
            testimonials={testimonialsGroupeJeunes}
            type="groupe_jeunes"
            subtitle={tp('youthGroup.testimonialsSubtitle')}
          />
          <MissionTypeActions actions={actionsGroupeJeunes} />
          <MissionTypeGallery items={groupeJeunesGallery} />

        </MissionSection>
      )}

      {/* ── Section Congé de solidarité ── */}
      {(activeFilter === null || activeFilter === 'conge_solidaire') && (
        <MissionSection
          id="conge-solidaire"
          bg="bg-surface-mid"
          title={tp('volunteerLeave.title')}
          audience={tp('volunteerLeave.audience')}
          description={tp('volunteerLeave.description')}
          decorImage="/images/design/ui/one-line-4.webp"
          image="/images/placeholders/placeholder-photo.webp"
          imageAlt={tp('volunteerLeave.imageAlt')}
          introSlot={
            <>
              <p className="text-body text-primary/80">
                {tp('volunteerLeave.intro1')}
              </p>

              <p className="text-body text-primary/80">
                {tp('volunteerLeave.intro2')}
              </p>
            </>
          }
          infoBarItems={[
            { icon: IconBuilding, label: tp('volunteerLeave.infoWho') },
            { icon: IconClock,    label: tp('volunteerLeave.infoDuration') },
            { icon: IconPin,      label: tp('volunteerLeave.infoPlace') },
            { icon: IconMoney,    label: tp('volunteerLeave.infoFunding') },
          ]}
          primaryAction={{ label: tp('volunteerLeave.learnMore'), href: 'https://france-volontaires.org/le-conge-de-solidarite-internationale/', external: true }}
          secondaryAction={{ label: tp('common.seeTestimonials'), href: "/temoignages?type=conge_solidaire" }}
          stepsTitle={tp('common.howItWorks')}
          steps={stepsCongeSolidaire}
          bgCard="bg-surface"
        >
          {/* Témoignages, actions terrain, galerie : chaque bloc disparaît s'il est vide */}
          <MissionTypeTestimonials
            testimonials={testimonialsCongeSolidaire}
            type="conge_solidaire"
            title={tp('volunteerLeave.testimonialsTitle')}
            subtitle={tp('volunteerLeave.testimonialsSubtitle')}
          />
          <MissionTypeActions actions={actionsCongeSolidaire} />
          <MissionTypeGallery items={congeSolidaireGallery} />

        </MissionSection>
      )}

      <ScrollToTop />
    </div>
  )
}

export default Missions
