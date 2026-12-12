// ImpactCard.jsx
// Card action terrain — wrapper de BaseContentCard
// Zone haute : badges ODD | Zone centrale : titre + description + tags | Zone basse : CTA + pays

// ── Composants UI
import Badge from '../ui/BadgeODD'
import Button from '../ui/Button'
import BaseContentCard from '../ui/BaseContentCard'
import { IconPin } from '../../utils/icons'

// ── Langue (tâche 135) : textes dans i18n/pages/impact.js
import useTranslation from '../../i18n/useTranslation'

function ImpactCard({ title, description, tags, slug, country, image, odds }) {
  const { t } = useTranslation()
  return (
    <BaseContentCard
      image={image}
      fallbackImage="/images/placeholders/placeholder-action-1.webp"
      alt={title}
      bg="bg-accent-2"
      className="text-surface"
      imageOverlay={
        <div className="absolute top-4 left-4 flex gap-xs">
          {odds.map(n => <Badge key={n} number={n} />)}
        </div>}
    >

      {/* ── Zone centrale — titre + description + tags ── */}
      {/* Place réservée : 2 lignes de titre, 3 de description (min-h en lh = hauteur de ligne),
          pour que titres, descriptions et tags soient alignés d'une carte à l'autre */}
      <div className="flex flex-col gap-xs flex-1 pt-6">
        <h3 className="h3-style text-surface line-clamp-2 min-h-[2lh] mb-0">{title}</h3>
        <p className="text-body text-surface line-clamp-3 min-h-[3lh]">{description}</p>
        <div className="text-caption text-surface/70 flex gap-xs italic flex-wrap">
          {tags.map(tag => <span key={tag}>• {tag}</span>)}
        </div>
      </div>

      {/* ── Zone basse — CTA + pays ── */}
      <div className="flex items-center justify-between">
        <Button to={`/notre-impact/${slug}`} variant="light" label={t('page.impact.discover')} />
        <span className="text-caption text-surface/70 flex items-center gap-xs">
          <IconPin /> {country}
        </span>
      </div>

    </BaseContentCard>
  )
}

export default ImpactCard