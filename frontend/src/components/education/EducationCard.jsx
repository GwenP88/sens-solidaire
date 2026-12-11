// EducationCard.jsx
// Card atelier éducatif — wrapper de BaseContentCard
// Zone haute : type + public | Zone centrale : titre + résumé | Zone basse : fiche PDF + « Lire la suite » (modale)
// Hauteur fixe agrandie pour afficher le résumé entier (200 caractères max, tâche 172A)

// ── Composants UI
import BaseContentCard from '../ui/BaseContentCard'

// ── Utils
import { formatPublic, hasMoreText } from '../../utils/education'

// onReadMore : ouvre la modale du texte complet — gérée par la section, hors du carrousel
// (Swiper déplace ses slides avec un transform, qui décalerait une modale ouverte depuis la carte)
function EducationCard({ item, onReadMore }) {
  return (
    <BaseContentCard
      image={item.image_url}
      bg="bg-surface-mid"
      fallbackImage="/images/placeholders/placeholder-educ-1.webp"
      alt={item.title}
      height="h-[470px] min-[400px]:h-[440px] md:h-[280px] lg:h-[460px] xl:h-[520px]"
    >

      {/* ── Zone haute — type + public cible ── */}
      <div className="flex items-center gap-xs flex-wrap">
        <span className="text-eyebrow text-accent-2 mb-0">{item.type}</span>
        <span className="text-caption text-primary/30">—</span>
        <span className="text-caption text-primary/50">{formatPublic(item.public)}</span>
      </div>

      {/* ── Zone centrale — titre + résumé ── */}
      <div className="flex flex-col gap-xs flex-1 pt-6">
        <h3 className="h3-style text-primary line-clamp-2 mb-0">{item.title}</h3>
        {/* 6 lignes : le résumé de 200 caractères (repère ---) tient sans être coupé */}
        <p className="text-body text-primary/60 line-clamp-6">{item.description}</p>
      </div>

      {/* ── Zone basse — fiche PDF (nouvel onglet) + texte complet ── */}
      <div className="flex flex-wrap items-center gap-sm">
        {item.external_url && (
          <a href={item.external_url} target="_blank" rel="noopener noreferrer" className="link-cta text-accent hover:text-accent/80">
            Télécharger la fiche (PDF) ↓
          </a>
        )}
        {hasMoreText(item) && (
          <button type="button" onClick={() => onReadMore(item)} className="link-cta text-accent hover:text-accent/80 cursor-pointer">
            Lire la suite →
          </button>
        )}
      </div>

    </BaseContentCard>
  )
}

export default EducationCard
