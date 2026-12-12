// MissionTypeGallery.jsx
// Bloc « galerie photos » d'une section de la page Missions — rien si la galerie est vide.

import Carousel from '../ui/Carousel'
import SubsectionEyebrow from './SubsectionEyebrow'

// ── Langue (tâche 135) : textes dans i18n/pages/missions.js
import useTranslation from '../../i18n/useTranslation'

function MissionTypeGallery({ items }) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  return (
    <div className="mt-12">
      <SubsectionEyebrow label={t('page.missions.common.galleryTitle')} />
      <p className="text-body text-primary/60 mb-8">
        {t('page.missions.common.gallerySubtitle')}
      </p>
      <Carousel
        items={items}
        showPagination={true}
        color="primary"
        renderSlide={(item) => (
          <img loading="lazy" src={item.file_url} alt={item.label || ''} className="w-full h-56 object-cover rounded-xl" />
        )}
      />
    </div>
  )
}

export default MissionTypeGallery
