// MissionServiceCiviqueSection.jsx
// Page Missions — section Service Civique : présentation, destinations (fenêtre par pays), témoignages, actions, galerie.

import { useState } from 'react'
import Carousel from '../ui/Carousel'
import Modal from '../ui/Modal'
import MissionCard from './MissionCard'
import MissionSection from './MissionSection'
import MissionTypeActions from './MissionTypeActions'
import MissionTypeGallery from './MissionTypeGallery'
import MissionTypeTestimonials from './MissionTypeTestimonials'
import SubsectionEyebrow from './SubsectionEyebrow'
import {
  IconPerson, IconClock, IconPin, IconMoney,
  IconFrance, IconAbroad, IconGrow,
} from '../../utils/icons'

// ── Langue (tâche 135) : textes dans i18n/pages/missions.js
import useTranslation from '../../i18n/useTranslation'

// Icônes des 3 étapes, dans l'ordre (textes : civicService.step1Title… dans i18n/pages/missions.js)
const STEP_ICONS = [IconFrance, IconAbroad, IconGrow]

function MissionServiceCiviqueSection({ missions, testimonials, actions, gallery }) {
  // Pays dont la fenêtre de détail est ouverte (null = fenêtre fermée)
  const [selectedCountryCard, setSelectedCountryCard] = useState(null)
  const { t } = useTranslation()
  // Raccourci : textes de la section (i18n/pages/missions.js)
  const tp = key => t(`page.missions.${key}`)

  const steps = STEP_ICONS.map((icon, i) => ({
    icon,
    title: tp(`civicService.step${i + 1}Title`),
    description: tp(`civicService.step${i + 1}Text`),
  }))

  return (
    <MissionSection
      id="service-civique"
      bg="bg-surface-mid"
      title={tp('civicService.title')}
      audience={tp('civicService.audience')}
      description={tp('civicService.description')}
      decorImage="/images/design/ui/one-line-2.webp"
      image="/images/placeholders/placeholder-photo.webp"
      imageAlt={tp('civicService.imageAlt')}
      introSlot={
        <>
          <p className="text-body text-primary/80">
            {tp('civicService.intro1')}
          </p>
          <p className="text-body text-primary/80">
            {tp('civicService.intro2')}
          </p>
          <p className="text-body text-primary/80">
            {tp('civicService.intro3')}
          </p>
        </>
      }
      infoBarItems={[
        { icon: IconPerson, label: tp('civicService.infoAge') },
        { icon: IconClock,  label: tp('civicService.infoDuration') },
        { icon: IconPin,    label: tp('civicService.infoPlace') },
        { icon: IconMoney,  label: tp('civicService.infoAllowance') },
      ]}
      primaryAction={{ label: tp('civicService.apply'), href: 'https://www.service-civique.gouv.fr/', external: true }}
      secondaryAction={{
        label: tp('civicService.learnMore'),
        href: "https://www.service-civique.gouv.fr/comprendre-le-service-civique",
        external: true,
      }}
      stepsTitle={tp('common.howItWorks')}
      steps={steps}
      bgCard="bg-white"
    >

      {/* Destinations — une carte par pays réellement créé dans le dashboard */}
      {missions.length > 0 && (
        <div className="mt-12">
          <SubsectionEyebrow label={tp('common.whereToGo')} />
          <p className="text-body text-primary/60 mb-8">
            {tp('civicService.destinationsSubtitle')}
          </p>
          <Carousel
            items={missions}
            showPagination={true}
            color="primary"
            renderSlide={(mission) => (
              <MissionCard
                image={mission.photo_hero_url}
                type="service_civique"
                badge={tp('typeLabels.civicService')}
                title={mission.title}
                description={mission.short_description}
                ctaLabel={tp('common.learnMore')}
                onClick={() => setSelectedCountryCard(mission)}
              />
            )}
          />
        </div>
      )}

      {/* Témoignages, actions terrain, galerie (combinée de tous les pays Service Civique) :
          chaque bloc disparaît s'il est vide */}
      <MissionTypeTestimonials
        testimonials={testimonials}
        type="service_civique"
        subtitle={tp('civicService.testimonialsSubtitle')}
      />
      <MissionTypeActions actions={actions} />
      <MissionTypeGallery items={gallery} />

      {selectedCountryCard && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedCountryCard(null)}
          title={selectedCountryCard.title}
        >
          <div className="flex flex-col lg:flex-row gap-md">
            <img
              loading="lazy"
              src={selectedCountryCard.photo_hero_url}
              alt={selectedCountryCard.photo_hero_alt || selectedCountryCard.title}
              className="w-full lg:w-[280px] h-64 object-cover rounded-xl shrink-0"
            />
            <div className="flex flex-col gap-xs lg:w-2/3">
              <h3 className="h3-style text-primary mb-0">{tp('civicService.roleTitle')}</h3>
              <p className="text-body text-primary/80 whitespace-pre-line">
                {selectedCountryCard.description?.replace('---', '').trim()}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </MissionSection>
  )
}

export default MissionServiceCiviqueSection
