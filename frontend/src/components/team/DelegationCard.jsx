// DelegationCard.jsx
// Card délégation internationale — wrapper de BaseOverlayCard
// Drapeau + pays + lieu + contacts superposés sur l'image

// ── Composants UI
import BaseOverlayCard from '../ui/BaseOverlayCard'

// ── Langue (tâche 135) : « Délégation nationale » dans i18n/pages/team.js ; pays, lieu et contacts viennent de la base
import useTranslation from '../../i18n/useTranslation'

function DelegationCard({ pays, flag, image, lieu, contacts }) {
  const { t } = useTranslation()
  return (
    <BaseOverlayCard
      image={image}
      fallbackImage="/images/placeholders/placeholder-delegation.webp"
      height="h-40 md:h-44 lg:h-52 xl:h-56"
      overlayClassName="bg-black/40"
      className="rounded-2xl"
    >
      {/* Contenu superposé — drapeau + pays + lieu + contacts */}
      <div className="h-full p-6 flex flex-col justify-start gap-xs">

        {/* Ligne drapeau + nom du pays */}
        {/* h3-style mb-0 : dans flex flex-col gap-xs, marge redondante avec gap */}
        <div className="flex items-center gap-xs">
          <div className="w-7 h-7 rounded-full overflow-hidden shadow-sm shrink-0">
            <img loading="lazy" src={flag} alt={pays} className="w-full h-full object-cover" />
          </div>
          <p className="h3-style text-surface mb-0">{t('page.team.delegationTitle', { country: pays })}</p>
        </div>

        {/* Nom du lieu partenaire */}
        <p className="text-body text-surface">{lieu}</p>

        {/* Contacts locaux */}
        <p className="text-mention text-surface">{contacts}</p>

      </div>
    </BaseOverlayCard>
  )
}

export default DelegationCard