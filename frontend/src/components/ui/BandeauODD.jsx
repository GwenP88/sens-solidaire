// BandeauODD.jsx
// Version compacte des ODD (accueil) : ligne des 17 icônes officielles de l'ONU + lien « En savoir plus ».

// ── Composants UI
import Button from './Button'

// ── Données
import { ODDS, oddIconUrl } from '../../utils/odds'

// ── Langue (tâche 135) : textes, libellés des 17 ODD et lien vers l'ONU dans i18n/pages/odds.js
import useTranslation from '../../i18n/useTranslation'

// Le libellé de chaque ODD apparaît au survol (title) et sert de texte alternatif.
function BandeauODD() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center gap-sm my-8">
      <ul aria-label={t('page.odds.listLabel')} className="flex flex-wrap justify-center gap-xs">
        {ODDS.map(odd => {
          const label = t('page.odds.iconTitle', { n: odd.n, label: t(`page.odds.labels.${odd.n}`) })
          return (
            <li key={odd.n}>
              <img
                loading="lazy"
                src={oddIconUrl(odd.n)}
                alt={label}
                title={label}
                width="64"
                height="64"
                className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded object-cover"
              />
            </li>
          )
        })}
      </ul>
      <Button href={t('page.odds.infoUrl')} variant="secondary" label={t('page.odds.learnMore')} />
    </div>
  )
}

export default BandeauODD
