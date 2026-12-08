// MissionTypeGallery.jsx
// Bloc « galerie photos » d'une section de la page Missions — rien si la galerie est vide.

import Carousel from '../ui/Carousel'
import SubsectionEyebrow from './SubsectionEyebrow'

function MissionTypeGallery({ items }) {
  if (items.length === 0) return null

  return (
    <div className="mt-12">
      <SubsectionEyebrow label="Des images au cœur de l’action" />
      <p className="text-body text-primary/60 mb-8">
        Un aperçu des moments vécus lors de nos missions.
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
