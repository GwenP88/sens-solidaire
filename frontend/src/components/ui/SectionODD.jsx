// SectionODD.jsx
// Section « Objectifs de Développement Durable » partagée (Notre impact, Éducation) : 17 icônes officielles de l'ONU + bouton vers le site de l'ONU.

// ── Composants UI
import Section from './Section'

// ── Données
import { ODDS, oddIconUrl } from '../../utils/odds'

// ── Langue (tâche 135) : textes, libellés des 17 ODD et lien vers l'ONU dans i18n/pages/odds.js
import useTranslation from '../../i18n/useTranslation'

// Props :
//   subtitle : texte d'introduction, propre à chaque page
//   bg       : fond de la section (surface-mid par défaut)
//
// 17 icônes : 3 par ligne (mobile), 6 (tablette), 9 (ordinateur = 2 lignes, la 2e centrée),
// 17 sur une seule ligne dès 1440 px (pleine largeur, espaces et libellés réduits).
// Largeur limitée (max-w-5xl) jusqu'à 1440 px pour garder des icônes de taille raisonnable.
function SectionODD({ subtitle, bg = 'bg-surface-mid' }) {
  const { t, lang } = useTranslation()
  return (
    <Section
      bg={bg}
      title={t('page.odds.sectionTitle')}
      subtitle={subtitle}
      cta={{ label: t('page.odds.learnMore'), href: t('page.odds.infoUrl'), target: "_blank" }}
    >
      <ul className="flex flex-wrap justify-center gap-3 max-w-5xl mx-auto mt-8 2xl:max-w-none 2xl:flex-nowrap 2xl:gap-2">

        {/* ── Une case par ODD : icône officielle + libellé dans la langue de la page ── */}
        {/* Largeur calculée (colonnes moins les espaces : 0,75 rem, puis 0,5 rem sur une ligne) : la dernière ligne reste centrée */}
        {ODDS.map(odd => (
          <li
            key={odd.n}
            className="flex flex-col items-center gap-xs text-center w-[calc((100%-1.5rem)/3)] sm:w-[calc((100%-3.75rem)/6)] lg:w-[calc((100%-6rem)/9)] 2xl:w-[calc((100%-8rem)/17)]"
          >
            <img
              loading="lazy"
              src={oddIconUrl(odd.n)}
              alt={t('page.odds.iconAlt', { n: odd.n })}
              width="200"
              height="200"
              className="w-full aspect-square rounded-lg object-cover"
            />
            {/* Sur une ligne (1440 px et plus) : libellé plus petit, la case est étroite */}
            <p className="text-caption text-primary/90 leading-tight 2xl:text-[0.7rem] hyphens-auto" lang={lang}>{t(`page.odds.labels.${odd.n}`)}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export default SectionODD
