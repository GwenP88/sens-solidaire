// EducationCard.jsx
// Card atelier éducatif — wrapper de BaseContentCard ; un clic sur la carte ouvre le texte entier en modale
// Zone haute : type + public | Zone centrale : titre + début du texte (300 caractères) | Zone basse : fiche PDF

// ── Composants UI
import BaseContentCard from '../ui/BaseContentCard'
import Button from '../ui/Button'

// ── Utils
import { formatPublic, cardPreview } from '../../utils/education'

// ── Langue (tâche 135) : textes dans i18n/pages/education.js
import useTranslation from '../../i18n/useTranslation'
import { isFrenchFile } from '../../i18n/contentLanguage'

// onOpen : ouvre la modale du texte entier — gérée par la section, hors du carrousel
// (Swiper déplace ses slides avec un transform, qui décalerait une modale ouverte depuis la carte)
function EducationCard({ item, onOpen }) {
  const { t, lang } = useTranslation()
  return (
    <BaseContentCard
      image={item.image_url}
      bg="bg-surface-mid"
      fallbackImage="/images/placeholders/placeholder-educ-1.webp"
      alt={item.title}
      className="relative cursor-pointer"
    >

      {/* ── Zone haute — type + public cible ── */}
      <div className="flex items-center gap-xs flex-wrap">
        <span className="text-eyebrow text-accent-2 mb-0">{item.type}</span>
        <span className="text-caption text-primary/30">—</span>
        <span className="text-caption text-primary/50">{formatPublic(item.public, t)}</span>
      </div>

      {/* ── Zone centrale — titre + début du texte ── */}
      {/* Titre : 2 lignes réservées (min-h en lh), pour que les textes commencent au même niveau d'une carte à l'autre */}
      <div className="flex flex-col gap-xs flex-1 pt-2">
        <h3 className="h3-style text-primary line-clamp-2 min-h-[2lh] mb-0">
          {/* Le titre est le bouton : son ::after couvre toute la carte (carte entière cliquable,
              au clavier un seul arrêt, et le bouton PDF reste un lien valide au-dessus) */}
          <button
            type="button"
            onClick={() => onOpen(item)}
            className="text-left cursor-pointer after:absolute after:inset-0 after:content-['']"
          >
            {item.title}
          </button>
        </h3>
        {/* Coupé proprement sur un mot à 300 caractères : affiché en entier, la carte s'adapte */}
        <p className="text-body text-primary/60">{cardPreview(item.content)}</p>
      </div>

      {/* ── Zone basse — fiche PDF (au-dessus de la zone cliquable) ── */}
      {item.external_url && (
        <div className="relative z-10">
          {/* Sans fiche anglaise, le site anglais propose la fiche française : « (PDF in French) » (tâche 135) */}
          <Button
            href={item.external_url}
            label={isFrenchFile(lang, item, 'external_url') ? `${t('page.education.downloadSheet')} (${t('common.inFrench')})` : t('page.education.downloadSheet')}
            variant="primary"
          />
        </div>
      )}

    </BaseContentCard>
  )
}

export default EducationCard
