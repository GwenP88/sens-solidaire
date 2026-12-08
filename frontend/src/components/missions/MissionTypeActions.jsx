// MissionTypeActions.jsx
// Bloc « Notre impact sur le terrain » d'une section de la page Missions (6 actions au maximum) — rien si aucune action.

import Carousel from '../ui/Carousel'
import ImpactCard from '../actions/ImpactCard'
import SubsectionEyebrow from './SubsectionEyebrow'

function MissionTypeActions({ actions }) {
  if (actions.length === 0) return null

  return (
    <div className="mt-12">
      <SubsectionEyebrow label="Notre impact sur le terrain" />
      <p className="text-body text-primary/60 mb-8">
        Découvrez quelques-unes des actions menées avec nos partenaires locaux.
      </p>
      <Carousel
        items={actions.slice(0, 6)}
        showPagination={true}
        color="primary"
        renderSlide={(action) => (
          <ImpactCard
            slug={action.slug}
            title={action.title}
            description={action.description}
            image={action.image_url}
            tags={action.tags.map(t => t.tag)}
            odds={action.odds.map(o => o.odd_number)}
            country={action.countries?.map(c => c.country).join(', ')}
          />
        )}
      />
    </div>
  )
}

export default MissionTypeActions
