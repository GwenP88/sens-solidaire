// MediaCard.jsx
// Card média & actualités — photo, date, thème, titre, extrait, CTA ; carte entière cliquable (article en modale, ou lien externe)
// Layout : portrait (image haut / contenu bas) en mobile et à partir de 1024px
//          paysage (image gauche / contenu droite) uniquement entre 768px et 1024px,
//          car la grille passe à 1 colonne sur cette plage et le format portrait y est moins lisible
// Hauteur fixe dans les deux layouts — garantit des cards identiques dans la grille

import { formatMonthYear } from '../../utils/dates'
import useTranslation from '../../i18n/useTranslation'
import { isFrenchFile } from '../../i18n/contentLanguage'
// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../../i18n/LocalizedLink'

// Zone cliquable étendue à toute la carte (la carte est en position relative)
const STRETCHED = "after:absolute after:inset-0 after:content-['']"

// onOpen(slug) : ouvre l'article en modale (MediaPostModal, gérée par la page, hors des carrousels).
// Le lien porte l'adresse propre de l'article (/medias-et-actualites/<slug>) : suivie par Google, ouvrable
// dans un nouvel onglet ; un clic simple est intercepté pour ouvrir la modale sur place.
function MediaCard({ title, short_description, theme, date, image_url, slug, external_url, external_url_en, source, author, onOpen }) {
  const { t, lang, locale } = useTranslation()

  // ── Date dans la langue du site, mois et année seulement (« mars 2026 », « March 2026 »)
  const formattedDate = formatMonthYear(date, locale)

  // ── Lien externe (site, PDF, audio) ou article ouvert en modale
  const isExternal = !!external_url
  // PDF sans version anglaise sur le site anglais : « (PDF in French) » (tâche 135)
  const frenchPdf = isFrenchFile(lang, { external_url, external_url_en }, 'external_url')

  return (
    // ── flex-col par défaut (portrait) → md:flex-row (paysage 768-1023px) → lg:flex-col (retour portrait dès 1024px)
    // ── Hauteur libre, donnée par le contenu (même règle que BaseContentCard) ; h-full : toutes les cartes
    //    d'une rangée prennent la hauteur de la plus haute, le lien reste collé en bas
    <article className="relative cursor-pointer flex flex-col md:flex-row lg:flex-col h-full bg-surface rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">

      {/* Image — format paysage 3:2 en portrait ; à gauche sur toute la hauteur en paysage (absolute : sa taille d'origine n'agrandit pas la carte) */}
      <div className="relative w-full aspect-[3/2] md:aspect-auto md:min-h-56 md:w-64 lg:aspect-[3/2] lg:w-full shrink-0 overflow-hidden">
        <img
          loading="lazy"
          src={image_url || (theme === 'Newsletter' ? '/images/placeholders/placeholder-newsletter.webp' : '/images/placeholders/placeholder-photo.webp')}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Contenu — occupe le reste de l'espace, 3 zones réparties par justify-between */}
      <div className="flex flex-col justify-between gap-md flex-1 min-w-0 p-6">

        {/* ── Zone haute — date + thème ── */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-xs flex-wrap">
            <span className="text-caption text-primary/50">{formattedDate}</span>
            <span className="text-caption text-primary/30">—</span>
            <span className="text-eyebrow text-accent-2 mb-0">{theme}</span>
          </div>
          {/* Source et auteur — seulement ce qui est renseigné, séparés par un tiret */}
          {(source || author) && (
            <span className="text-caption text-primary/50">
              {[
                source && t('media.source', { value: source }),
                author && t('media.author', { value: author }),
              ].filter(Boolean).join(' — ')}
            </span>
          )}
        </div>

        {/* ── Zone centrale — titre (2 lignes réservées : textes alignés d'une carte à l'autre) + résumé (300 caractères max, affiché en entier) ── */}
        <div className="flex flex-col gap-xs flex-1 pt-2">
          <h3 className="h3-style text-primary line-clamp-2 min-h-[2lh] mb-0">{title}</h3>
          <p className="text-body text-primary/60">{short_description}</p>
        </div>

        {/* ── Zone basse — CTA toujours aligné en bas ── */}
        {/* Son ::after couvre toute la carte : carte entière cliquable, un seul arrêt au clavier.
            aria-label : « Lire la suite » seul ne dit pas de quel article il s'agit */}
        {isExternal ? (
          // Externe (site, PDF, audio) : vrai lien, nouvel onglet
          <a
            href={external_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('media.consultLabel', { title })}
            className={`link-cta text-accent hover:text-accent/80 ${STRETCHED}`}
          >
            {t('media.consult')}{frenchPdf && ` (${t('common.inFrench')})`}
          </a>
        ) : (
          // Article : adresse propre, ouvert en modale sur la page au clic simple
          <Link
            to={`/medias-et-actualites/${slug}`}
            onClick={(e) => {
              // Ctrl / Cmd / Maj / clic du milieu : comportement normal du navigateur (nouvel onglet)
              if (!onOpen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onOpen(slug)
            }}
            aria-label={t('media.readMoreLabel', { title })}
            className={`self-start text-left link-cta text-accent hover:text-accent/80 ${STRETCHED}`}
          >
            {t('media.readMore')}
          </Link>
        )}

      </div>
    </article>
  )
}

export default MediaCard