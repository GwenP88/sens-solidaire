// ════════════════════════════════════════════════════════════════
// MissionDetail.jsx
// Page détail d'une mission — Hero, description, rôle, programme,
// tarifs, lieux, impact, comment partir, infos pratiques, témoignages, galerie
// ════════════════════════════════════════════════════════════════

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { useParams } from 'react-router-dom'

// ── API
import { fetchMissionBySlug, fetchFieldActions } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import Carousel from '../components/ui/Carousel'
import GaleriePhotos from '../components/ui/GaleriePhotos'
import Button from '../components/ui/Button'
import AnchorNav from '../components/navigation/AnchorNav'
import ScrollToTop from '../components/ui/ScrollToTop'
import LignesToPuces from '../components/ui/LignesToPuces'
import Modal from '../components/ui/Modal'
import TestimonialForm from '../components/testimonials/TestimonialForm'

// ── Composants métier
import TestimonialCard from '../components/testimonials/TestimonialCard'
import LocationCard from '../components/locations/LocationCard'
import ImpactCard from '../components/actions/ImpactCard'
import MissionCostSection from '../components/missions/MissionCostSection'
import MissionHowToGoSection from '../components/missions/MissionHowToGoSection'
import MissionPracticalInfoSection from '../components/missions/MissionPracticalInfoSection'

// ── Utils
import { getDuration } from '../utils/missions'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Page introuvable (mission, lieu ou action supprimé, en pause, ou adresse fausse)
import { NotFoundContent } from './NotFound'
import useTranslation from '../i18n/useTranslation'
import { contentLangAttr } from '../i18n/contentLanguage'
import { countriesLabel } from '../utils/countryLabel'

function MissionDetail() {
  const { slug } = useParams()
  const [mission, setMission]   = useState(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [actions, setActions]   = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const { t, lang } = useTranslation()
  // Raccourci : textes de la page (i18n/pages/missionDetail.js)
  const tp = key => t(`page.missionDetail.${key}`)

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    const loadMission = async () => {
      try {
        const data = await fetchMissionBySlug(slug)
        setMission(data)
        fetchFieldActions(data.country).then(setActions).catch(console.error)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadMission()
  }, [slug, refreshKey])

  // Seules les missions de volontariat individuel ont une page détail
  const notFound = !loading && (error || !mission || mission.type !== 'volontariat_individuel')

  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174) ; introuvable = non référencée
  // translated : envoyé par le serveur quand la fiche aura sa version anglaise (tâche 135) ; absent = non traduite
  useSEO(notFound
    ? { title: t('notFound.title'), noindex: true }
    : { title: mission?.title, description: mission?.short_description || mission?.description, image: mission?.image_url, translated: Boolean(mission?.translated) })

  if (loading) return <p className="text-body text-primary/50 italic p-12">{tp('loading')}</p>
  if (notFound) return <NotFoundContent back={{ to: '/missions', labelKey: 'notFound.backMissions' }} />

  // ── Parsing des champs JSON ──
  // how_to_go : JSON array de strings ["étape 1", "étape 2"...]
  const howToGoSteps = (() => {
    try { return mission.how_to_go ? JSON.parse(mission.how_to_go) : [] }
    catch { return [] }
  })()

  // programme : JSON array [{label: "Jour 1", content: "..."}]
  const programmeSteps = (() => {
    try { return mission.programme ? JSON.parse(mission.programme) : [] }
    catch { return [] }
  })()

  // Récupère le PDF guide du volontaire depuis les médias de la mission
  const guidePdf = mission.media?.find(m => m.file_type === 'pdf')

  // Photos de la galerie — la section n'apparaît que s'il y en a au moins une
  const galleryImages = mission.media?.filter(m => m.file_type === 'image') || []

  // Source unique — sert à la fois à la nav d'ancres et à la couleur de fond
  // de chaque section. fixedBg = couleur volontairement figée (témoignages,
  // mise en avant), mais la section compte quand même dans le rythme
  // d'alternance des sections voisines.
  const SECTIONS = [
    { label: tp('anchors.description'),   id: "description",     show: !!mission.description },
    { label: tp('anchors.roleProgramme'), id: "role-programme",  show: !!mission.volunteer_role || programmeSteps.length > 0 },
    { label: tp('anchors.locations'),     id: "lieux",           show: mission.locations?.length > 0 },
    { label: tp('anchors.impact'),        id: "impact",          show: actions.length > 0 },
    { label: tp('anchors.cost'),          id: "cout",            show: mission.pricing?.length > 0 },
    { label: tp('anchors.howToGo'),       id: "comment-partir",  show: howToGoSteps.length > 0 },
    { label: tp('anchors.practical'),     id: "infos-pratiques", show: !!mission.health_info || !!mission.admin_info },
    { label: tp('anchors.testimonials'),  id: "temoignages",     show: mission.testimonials?.length > 0, fixedBg: 'bg-accent-2' },
    { label: tp('anchors.gallery'),       id: "galerie",         show: galleryImages.length > 0 },
  ]

  const anchorSections = SECTIONS.filter(s => s.show)

  // Alterne bg-surface / bg-surface-mid uniquement parmi les sections
  // visibles — évite que 2 sections adjacentes affichées se retrouvent
  // avec la même couleur quand une section intermédiaire est masquée.
  const sectionBg = {}
  let toggle = false
  SECTIONS.forEach(s => {
    if (!s.show) return
    sectionBg[s.id] = s.fixedBg || (toggle ? 'bg-surface' : 'bg-surface-mid')
    toggle = !toggle
  })

  // Type au format court attendu par le filtre (mission.type = "volontariat_individuel" en base)
  // Fiche pas encore traduite : son texte est en français sur le site anglais (lecteurs d'écran)
  const contentLang = contentLangAttr(lang, mission)

  const testimonialFilterType = mission.type === 'volontariat_individuel' ? 'individuel' : mission.type
  const testimonialsLink = `/temoignages?type=${testimonialFilterType}&destination=${mission.country?.toLowerCase()}`

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif avec prix et durée ── */}
      <HeroPage
        image={mission.photo_hero_url}
        title={mission.title}
        subtitle={mission.short_description}
        contentLang={contentLang}
        duration={getDuration(mission.pricing)}
        price={mission.pricing?.sort((a, b) => a.display_order - b.display_order)[0]?.price || null}
      />

      <AnchorNav variant="dark" sections={anchorSections} />

      {/* ── Description ── */}
      {mission.description && (
        <section id="description" className={`padding-y padding-x ${sectionBg['description']}`}>
          <h2 lang={contentLang} className="h2-style text-primary">{mission.title}</h2>
          <div className="flex flex-col lg:flex-row gap-lg items-start">
            <div className="flex flex-col gap-md w-full lg:w-2/3">
              <p lang={contentLang} className="text-body text-primary/80">{mission.description?.replace('---', '').trim()}</p>
              <h3 className="h3-style text-primary mb-0">{tp('volunteersTitle')}</h3>
              <p className="text-body text-primary/80">
                {tp('volunteersText')}
              </p>
            </div>
            <div className="w-full lg:w-1/3 shrink-0">
              <img
                loading="lazy"
                src={mission.photo_section_url || '/images/placeholders/placeholder-galerie-1.webp'}
                alt={mission.photo_section_alt || mission.title}
                className="w-full h-72 object-cover rounded-xl"
              />
            </div>
          </div>
        </section>
      )}

      {/* ── Rôle du volontaire + Programme ── */}
      {(mission.volunteer_role || programmeSteps.length > 0) && (
        <section id="role-programme" className={`padding-y padding-x ${sectionBg['role-programme']}`}>
          <div className="flex flex-col lg:flex-row gap-lg items-start">

            {/* ── Rôle du volontaire ── */}
            {mission.volunteer_role && (
              <div className="w-full lg:w-2/5 flex flex-col gap-md">
                <h2 className="h2-style text-primary">{tp('roleTitle')}</h2>
                {/* Phrase fixe — introduction de la liste */}
                <p className="text-body text-primary/80">
                  {tp('roleIntro')}
                </p>
                {/* Lignes saisies dans le dashboard → puces */}
                <div lang={contentLang}><LignesToPuces texte={mission.volunteer_role} /></div>
              </div>
            )}

            {/* ── Programme jour par jour ── */}
            {programmeSteps.length > 0 && (
              <div className="w-full lg:w-3/5 flex flex-col gap-md">
                <h2 className="h2-style text-primary">{tp('programmeTitle')}</h2>
                <div lang={contentLang} className="flex flex-col gap-xs">
                  {programmeSteps.map((step, i) => (
                    <div key={i} className="flex items-stretch border-l-4 border-accent rounded-r-xl overflow-hidden">
                      <span className="text-body text-accent font-semibold bg-surface-dark px-4 py-3 shrink-0 w-32 flex items-center">
                        {step.label}
                      </span>
                      <span className="text-body text-primary/80 bg-surface-mid px-5 py-3 flex-1 flex items-center">
                        {step.content}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border border-surface-dark rounded-xl px-5 py-4">
                  <p className="text-mention text-primary/40">
                    {tp('programmeNote')}
                  </p>
                </div>
              </div>
            )}

          </div>
        </section>
      )}

      {/* ── Lieux partenaires ── */}
      {mission.locations?.length > 0 && (
        <section id="lieux" className={`padding-y padding-x ${sectionBg['lieux']}`}>
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-sm mb-6">
            <div>
              <h2 className="h2-style text-primary">{tp('locationsTitle')}</h2>
              <p className="text-body text-primary/60">
                {tp('locationsText')}
              </p>
            </div>
          </div>
          <Carousel
            items={mission.locations}
            showPagination={true}
            color="primary"
            renderSlide={(loc) => <LocationCard {...loc} fromMissionSlug={mission.slug} />}
          />
        </section>
      )}

      {/* ── Impact terrain — masquée si aucune action ── */}
      {actions.length > 0 && (
      <section id="impact" className={`padding-y padding-x ${sectionBg['impact']}`}>
        <div className="flex flex-col xl:flex-row items-start justify-between gap-sm mb-8">
          <div className="flex flex-col gap-xs max-w-4xl">
            <h2 className="h2-style text-primary">{tp('impactTitle')}</h2>
            <p className="text-body text-primary/60">
              {tp('impactText')}
            </p>
          </div>
          <Button to={`/notre-impact?pays=${mission.country}`} label={tp('impactButton')} variant="secondary" />
        </div>
        <Carousel
            items={actions.slice(0, 4)}
            showPagination={true}
            color="primary"
            renderSlide={(action) => (
              <ImpactCard
                slug={action.slug}
                title={action.title}
                description={action.description}
                image={action.image_url}
                tags={action.tags.map(tag => tag.tag)}
                odds={action.odds.map(o => o.odd_number)}
                country={countriesLabel(action.countries, lang)}
              />
            )}
          />
      </section>
      )}

      {/* ── Coût & durée ── */}
      {mission.pricing?.length > 0 && (
        <MissionCostSection mission={mission} bg={sectionBg['cout']} />
      )}

      {/* ── Comment partir — 7 étapes fixes avec icônes ── */}
      {howToGoSteps.length > 0 && (
        <MissionHowToGoSection steps={howToGoSteps} bg={sectionBg['comment-partir']} />
      )}

      {/* ── Infos pratiques ── */}
      {(mission.health_info || mission.admin_info) && (
        <MissionPracticalInfoSection mission={mission} guidePdf={guidePdf} bg={sectionBg['infos-pratiques']} />
      )}

      {/* ── Témoignages — version complète si témoignages existants, sinon CTA compact ── */}
        <section
          id="temoignages"
          className={`padding-x ${
            mission.testimonials?.length > 0
              ? `pt-8 md:pt-12 lg:pt-16 xl:pt-[4.5rem] pb-4 md:pb-6 lg:pb-8 ${sectionBg['temoignages']}`
              : 'py-6 md:py-8 lg:py-10 bg-accent-2'
          }`}
        >
          {mission.testimonials?.length > 0 ? (
            <>
              <div className="flex flex-col lg:flex-row items-start justify-between gap-sm mb-8">
                <div>
                  <h2 className="h2-style text-surface">{tp('testimonialsTitle')}</h2>
                  <p className="text-body text-surface/60">
                    {tp('testimonialsText')}
                  </p>
                </div>
                <Button to={testimonialsLink} label={tp('seeAllTestimonials')} variant="primary" />
              </div>
              <Carousel
                items={mission.testimonials}
                showPagination={true}
                color="surface"
                renderSlide={(item) => (
                  <TestimonialCard
                    quote={item.content}
                    language={item.language}
                    name={item.author_name}
                    mission={item.mission?.title || ''}
                    avatar={item.avatar_url || undefined}
                  />
                )}
              />
              <div className="flex justify-center">
                <Button
                  onClick={() => setModalOpen(true)}
                  label={tp('shareTestimonial')}
                  variant="light"
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-20 lg:gap-32">
              <Button
                onClick={() => setModalOpen(true)}
                label={tp('shareTestimonial')}
                variant="light"
              />
              <Button to={testimonialsLink} label={tp('seeAllTestimonials')} variant="primary" />
            </div>
          )}
        </section>

      {/* ── Galerie photos — masquée s'il n'y a aucune photo ── */}
      {galleryImages.length > 0 && (
        <section id="galerie" className={`padding-y padding-x ${sectionBg['galerie']}`}>
          <GaleriePhotos
            images={galleryImages}
            title={tp('galleryTitle')}
            subtitle={tp('gallerySubtitle')}
          />
        </section>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={tp('shareModalTitle')}>
        <TestimonialForm onClose={() => setModalOpen(false)} />
      </Modal>

      <ScrollToTop />
    </div>
  )
}

export default MissionDetail