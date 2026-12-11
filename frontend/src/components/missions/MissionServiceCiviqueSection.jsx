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

const STEPS = [
  {
    icon: IconFrance,
    title: 'Une première partie en France',
    description: 'À Nice ou Annemasse, vous animez des actions de sensibilisation au développement durable et découvrez le fonctionnement de l\'association avant votre mission à l\'international.',
  },
  {
    icon: IconAbroad,
    title: 'Puis une immersion à l\'étranger',
    description: 'Vous rejoignez l\'une de nos délégations au Kenya, au Sénégal ou en Côte d\'Ivoire pour participer à des projets concrets de préservation de la biodiversité et d\'éducation.',
  },
  {
    icon: IconGrow,
    title: 'Développer de nouvelles compétences',
    description: 'Cette expérience vous permet de gagner en autonomie, de travailler en équipe et de développer des compétences valorisées dans votre parcours personnel et professionnel.',
  },
]

function MissionServiceCiviqueSection({ missions, testimonials, actions, gallery }) {
  // Pays dont la fenêtre de détail est ouverte (null = fenêtre fermée)
  const [selectedCountryCard, setSelectedCountryCard] = useState(null)

  return (
    <MissionSection
      id="service-civique"
      bg="bg-surface-mid"
      title="Je m'engage en Service Civique à l'international"
      audience="Pour les 16 à 25 ans"
      description="Vivez une expérience de plusieurs mois en France et à l'international tout en développant vos compétences et votre engagement."
      decorImage="/images/design/ui/one-line-2.webp"
      image="/images/placeholders/placeholder-photo.webp"
      imageAlt="Service civique"
      introSlot={
        <>
          <p className="text-body text-primary/80">
            Vous avez entre 16 et 25 ans (jusqu'à 30 ans en situation de handicap) et souhaitez vous engager dans une mission utile, enrichissante et porteuse de sens ? Le Service Civique vous permet de consacrer 6 à 12 mois à une mission d'intérêt général tout en bénéficiant d'une indemnité mensuelle.
          </p>
          <p className="text-body text-primary/80">
            Avec Sens Solidaires, vous participez à des projets d'éducation au développement durable, de solidarité internationale et de préservation de l'environnement. Selon la mission, votre engagement se déroule en France, puis à l'international (Kenya, Sénégal ou Côte d'Ivoire) aux côtés de nos partenaires locaux.
          </p>
          <p className="text-body text-primary/80">
            Au-delà des actions menées sur le terrain, cette expérience vous permet de développer de nouvelles compétences, de gagner en autonomie, de vivre une immersion culturelle et de contribuer concrètement à des projets porteurs de sens.
          </p>
        </>
      }
      infoBarItems={[
        { icon: IconPerson, label: '16-25 ans' },
        { icon: IconClock,  label: '6 à 12 mois' },
        { icon: IconPin,    label: 'France & étranger' },
        { icon: IconMoney,  label: 'Indemnité mensuelle' },
      ]}
      primaryAction={{ label: 'Candidater →', href: 'https://www.service-civique.gouv.fr/', external: true }}
      secondaryAction={{
        label: "En savoir plus sur le Service Civique →",
        href: "https://www.service-civique.gouv.fr/comprendre-le-service-civique",
        external: true,
      }}
      stepsTitle="Comment ça fonctionne ?"
      steps={STEPS}
      bgCard="bg-white"
    >

      {/* Destinations — une carte par pays réellement créé dans le dashboard */}
      {missions.length > 0 && (
        <div className="mt-12">
          <SubsectionEyebrow label="Où partir en mission ?" />
          <p className="text-body text-primary/60 mb-8">
            Découvrez les missions à l'international proposées selon les destinations.
          </p>
          <Carousel
            items={missions}
            showPagination={true}
            color="primary"
            renderSlide={(mission) => (
              <MissionCard
                image={mission.photo_hero_url}
                badge="Service civique"
                title={mission.title}
                description={mission.short_description}
                ctaLabel="En savoir plus →"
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
        subtitle="Découvrez les retours de nos volontaires en service civique."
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
              <h3 className="h3-style text-primary mb-0">Votre rôle pour cette mission</h3>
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
