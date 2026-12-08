// MissionTypeTestimonials.jsx
// Bloc « témoignages » d'une section de la page Missions (carrousel sur fond sombre) — rien si aucun témoignage.

import Button from '../ui/Button'
import Carousel from '../ui/Carousel'
import TestimonialCard from '../testimonials/TestimonialCard'

// testimonials : témoignages approuvés du type de mission (10 affichés au maximum)
// type : valeur du filtre de la page /temoignages (ex. 'groupe_jeunes')
function MissionTypeTestimonials({ testimonials, type, title = "Ils ont vécu l'aventure", subtitle }) {
  if (testimonials.length === 0) return null

  return (
    <div className="mt-12 bg-primary rounded-2xl p-6 lg:p-10">
      <div className="flex flex-col lg:flex-row items-start justify-between gap-sm mb-8">
        <div>
          <h3 className="h3-style text-surface mb-0">{title}</h3>
          <p className="text-body text-surface/60">{subtitle}</p>
        </div>
        <Button to={`/temoignages?type=${type}`} label="Voir tous les témoignages →" variant="primary" />
      </div>
      <Carousel
        items={testimonials.slice(0, 10)}
        showPagination={true}
        color="surface"
        renderSlide={(t) => (
          <TestimonialCard
            quote={t.content}
            name={t.author_name}
            mission={t.mission?.title || ''}
            avatar={t.avatar_url || undefined}
          />
        )}
      />
    </div>
  )
}

export default MissionTypeTestimonials
