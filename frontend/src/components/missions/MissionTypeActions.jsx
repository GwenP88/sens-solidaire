// MissionTypeActions.jsx
// Bloc « Notre impact sur le terrain » d'une section de la page Missions (6 actions au maximum) — rien si aucune action.

import Carousel from '../ui/Carousel'
import ImpactCard from '../actions/ImpactCard'
import SubsectionEyebrow from './SubsectionEyebrow'

// ── Langue (tâche 135) : textes dans i18n/pages/missions.js
import useTranslation from '../../i18n/useTranslation'
import { countriesLabel } from '../../utils/countryLabel'

function MissionTypeActions({ actions }) {
  const { t, lang } = useTranslation()
  if (actions.length === 0) return null

  return (
    <div className="mt-12">
      <SubsectionEyebrow label={t('page.missions.common.actionsTitle')} />
      <p className="text-body text-primary/60 mb-8">
        {t('page.missions.common.actionsSubtitle')}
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
            tags={action.tags.map(tag => tag.tag)}
            odds={action.odds.map(o => o.odd_number)}
            country={countriesLabel(action.countries, lang)}
          />
        )}
      />
    </div>
  )
}

export default MissionTypeActions
