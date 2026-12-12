// MissionSection.jsx
// Section complète d'un type de mission — structure identique pour les 4 types

// ── Composants UI
import SectionHero from './SectionHero'
import Carousel from '../ui/Carousel'
import MissionInfoBar from './MissionInfoBar'
import MissionCTA from './MissionCTA'
import MissionSteps from './MissionSteps'
import SubsectionEyebrow from './SubsectionEyebrow'

// ── Langue (tâche 135) : textes dans i18n/pages/missions.js
import useTranslation from '../../i18n/useTranslation'

function MissionSection({
  // ── Identité de la section
  id,
  bg = 'bg-surface',

  // ── SectionHero
  title,
  audience,
  description,
  decorImage,

  // ── Bloc intro — contenu riche + image + infobar + CTA
  introSlot,
  image,
  imageAlt,
  infoBarItems,
  primaryAction,
  secondaryAction,

  // ── Steps
  stepsTitle,
  steps,
  bgCard = 'bg-white',

  // ── Carousel
  carouselItems,
  carouselTitle,
  carouselSubtitle,
  renderSlide,

  // ── Bloc additionnel optionnel
  children,
}) {
  const { t } = useTranslation()
  return (
    <section id={id} className={`padding-y padding-x ${bg}`}>

      {/* ── En-tête de section ── */}
      <SectionHero
        title={title}
        audience={audience}
        description={description}
        image={decorImage}
      />

      {/* Image mobile+768+1024 — pleine largeur ── */}
      {image && (
        <div className="block xl:hidden w-full mb-6">
          <img loading="lazy" src={image} alt={imageAlt} className="w-full h-72 object-cover rounded-xl" />
        </div>
      )}

      {/* ── Bloc intro — contenu riche + infobar + CTA + image ── */}
      <div className="flex flex-col lg:flex-row gap-md lg:gap-lg items-start lg:items-center mb-10 lg:mb-16">
        <div className="flex flex-col gap-sm flex-1">

          {/* Contenu riche — texte, listes, paragraphes... */}
          {introSlot}

          {/* Barre d'infos clés */}
          {infoBarItems && <MissionInfoBar items={infoBarItems} />}

          {/* CTAs */}
          <MissionCTA
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
          />
        </div>

        {/* Image — visible uniquement sur desktop ── */}
        {image && (
          <div className="hidden xl:block xl:w-1/3 shrink-0">
            <img loading="lazy" src={image} alt={imageAlt} className="w-full h-[400px] object-cover rounded-xl" />
          </div>
        )}
      </div>

      {/* ── Steps ── */}
      {steps && (
        <MissionSteps
          title={stepsTitle}
          bgCard={bgCard}
          steps={steps}
        />
      )}

      {/* ── Carousel ── */}
      {carouselItems && carouselItems.length > 0 && (
        <div className="mt-8">
          {carouselTitle && (
            <>
              <SubsectionEyebrow label={t('page.missions.common.whereToGo')} />
            </>
          )}
          {carouselSubtitle && (
            <p className="text-body text-primary/60 mb-8">{carouselSubtitle}</p>
          )}
          <Carousel
            items={carouselItems}
            showPagination={true}
            color="primary"
            renderSlide={renderSlide}
          />
        </div>
      )}

      {/* ── Bloc additionnel — PDFs, témoignages, contact... ── */}
      {children && (
        <div className="mt-16">
          {children}
        </div>
      )}

    </section>
  )
}

export default MissionSection