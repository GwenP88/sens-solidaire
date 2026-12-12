// Home.jsx
// Page d'accueil — Hero + StatsBar + Sections

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── API
import { fetchTestimonials, fetchFieldActions, fetchPartners, fetchMediaPosts } from '../services/api'

// ── Composants layout
import Hero from '../components/layout/Hero'
import StatsBar from '../components/layout/StatsBar'

// ── Composants UI
import Button from '../components/ui/Button'
import ScrollToTop from '../components/ui/ScrollToTop'
import Carousel from '../components/ui/Carousel'
import Section from '../components/ui/Section'
import Modal from '../components/ui/Modal'

// ── Composants métier
import MissionCard from '../components/missions/MissionCard'
import ImpactCard from '../components/actions/ImpactCard'
import MediaCard from '../components/media/MediaCard'
import MediaPostModal from '../components/media/MediaPostModal'
import TestimonialCard from '../components/testimonials/TestimonialCard'
import TestimonialForm from '../components/testimonials/TestimonialForm'

// ── Utils
import BandeauODD from '../components/ui/BandeauODD'
import { countriesLabel } from '../utils/countryLabel'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/home.js
import useTranslation from '../i18n/useTranslation'

// ── Données statiques — 4 types de missions (contenu fixe, non géré en BDD)
// Textes dans i18n/pages/home.js (missionTypes.<textKey>) ; l'adresse du filtre reste en français (valeur d'URL)
const MISSION_TYPES = [
  {
    slug: 'volontariat-individuel',
    textKey: 'individuel',
    image: '/images/design/hero/hero-missions.webp',
    ctaUrl: '/missions?filter=individuel',
  },
  {
    slug: 'service-civique',
    textKey: 'serviceCivique',
    image: '/images/design/service-civique.webp',
    ctaUrl: '/missions?filter=service_civique',
  },
  {
    slug: 'groupe-jeune',
    textKey: 'groupeJeunes',
    image: '/images/design/groupe-jeune-2.webp',
    ctaUrl: '/missions?filter=groupe_jeunes',
  },
  {
    slug: 'conge-solidaire',
    textKey: 'congeSolidaire',
    image: '/images/design/conge-solidaire-2.webp',
    ctaUrl: '/missions?filter=conge_solidaire',
  },
]

function Home() {
  const { t, lang } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({})

  const [testimonials, setTestimonials] = useState([])
  const [actions, setActions] = useState([])
  const [partners, setPartners] = useState([])
  const [mediaPosts, setMediaPosts] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [openSlug, setOpenSlug] = useState(null) // article ouvert en modale (null = fermée)

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchTestimonials()
      .then(data => setTestimonials(data.filter(testimonial => testimonial.show_homepage)))
      .catch(console.error)

    // ── 6 dernières actions — tri par created_at décroissant
    // NOTE : sélection manuelle par la cliente prévue en V2 (dashboard + champ BDD, à coordonner avec Alison)
    fetchFieldActions()
      .then(data => {
        const sorted = [...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        setActions(sorted.slice(0, 6))
      })
      .catch(console.error)

    fetchPartners()
      .then(setPartners)
      .catch(console.error)

    fetchMediaPosts()
      .then(data => setMediaPosts(data.slice(0, 6)))
      .catch(console.error)
  }, [refreshKey])

  return (
    <div>

      {/* ── Hero immersif + barre de statistiques ── */}
      <Hero />
      <StatsBar />

      {/* ── Section types de missions ── */}
      <Section
        title={t('page.home.missions.title')}
        subtitle={t('page.home.missions.subtitle')}
        cta={{ label: t('page.home.missions.cta'), href: "/missions" }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-md">
          {MISSION_TYPES.map(type => (
            <MissionCard
              key={type.slug}
              slug={type.slug}
              title={t(`page.home.missionTypes.${type.textKey}.title`)}
              description={t(`page.home.missionTypes.${type.textKey}.description`)}
              image={type.image}
              badge={t(`page.home.missionTypes.${type.textKey}.badge`)}
              duration={t(`page.home.missionTypes.${type.textKey}.duration`)}
              ctaLabel={t('page.home.missionTypes.discover')}
              ctaUrl={type.ctaUrl}
            />
          ))}
        </div>
      </Section>

      {/* ── Section témoignages ── */}
      <Section
        bg="bg-accent-2"
        textColor="text-surface"
        title={t('page.home.testimonials.title')}
        subtitle={t('page.home.testimonials.subtitle')}
        cta={{ label: t('page.home.testimonials.cta'), href: "/temoignages" }}
      >
        <Carousel
          color="surface"
          items={testimonials}
          renderSlide={(testimonial) => (
            <TestimonialCard
              quote={testimonial.content}
              language={testimonial.language}
              name={testimonial.author_name}
              mission={testimonial.mission?.title || ''}
              avatar={testimonial.avatar_url || undefined}
            />
          )}
          showPagination={true}
        />
        <div className="flex justify-center mt-4">
            <Button onClick={() => setModalOpen(true)}
              label={t('page.home.testimonials.share')}
              variant="light"
            />
        </div>
      </Section>

      {/* ── Section actions terrain ── */}
      <Section
        title={t('page.home.actions.title')}
        subtitle={t('page.home.actions.subtitle')}
        cta={{ label: t('page.home.actions.cta'), href: "/notre-impact" }}
      >
        {/* ── Ligne ODD (composant partagé, version compacte) ── */}
        <BandeauODD />

        <Carousel
          items={actions}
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
          showPagination={true}
          color="primary"
        />
      </Section>

      {/* ── Section Actualités — épinglés en priorité, complétés par les plus récents ── */}
      {mediaPosts.length > 0 && (() => {
        const pinned = mediaPosts.filter(p => p.show_homepage)
        const recent = mediaPosts.filter(p => !p.show_homepage).slice(0, 6 - pinned.length)
        const homePosts = [...pinned, ...recent]

        return (
          <Section
            bg="bg-surface-mid"
            title={t('page.home.media.title')}
            subtitle={t('page.home.media.subtitle')}
            cta={{ label: t('page.home.media.cta'), href: "/medias-et-actualites" }}
          >
            <Carousel
              items={homePosts}
              renderSlide={(post) => <MediaCard key={post.slug} {...post} onOpen={setOpenSlug} />}
              showPagination={true}
              color="primary"
            />
          </Section>
        )
      })()}

      {/* ── Section partenaires ── */}
      <Section
        bg="bg-accent-2"
        textColor="text-surface"
        title={t('page.home.partners.title')}
        subtitle={t('page.home.partners.subtitle')}
        cta={{ label: t('page.home.partners.cta'), href: "/a-propos" }}
      >
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-md items-center">
          {partners.map(partner => {
            const logo = (
              <img 
                loading="lazy" 
                src={partner.logo_url} alt={t('page.home.partners.logoAlt', { name: partner.name })}
                className="w-full h-full object-contain p-2" />
            )
            return (
              <div key={partner.id} className="flex items-center justify-center bg-white rounded-xl shadow-sm h-24 p-1">
                {partner.website_url ? (
                  <a href={partner.website_url} target="_blank" rel="noopener noreferrer" className="w-full h-full flex items-center justify-center">
                    {logo}
                  </a>
                ) : logo}
              </div>
            )
          })}
        </div>
      </Section>

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('page.home.testimonials.modalTitle')}>
          <TestimonialForm onClose={() => setModalOpen(false)} />
        </Modal>

      {/* Article en modale, hors du carrousel (Swiper décalerait une modale placée dans une slide) */}
      <MediaPostModal slug={openSlug} onClose={() => setOpenSlug(null)} />

      <ScrollToTop />
    </div>
  )
}

export default Home