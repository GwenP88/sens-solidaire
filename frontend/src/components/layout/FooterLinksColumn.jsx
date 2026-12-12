// FooterLinksColumn.jsx
// Colonne titre + liste de liens — utilisée pour "Découvrir" et "S'engager" sur les 3 versions du Footer
// Props :
//   title : titre de la colonne (ex: "Découvrir")
//   links : [{ labelKey, href }] — labelKey traduit par t() ; liens internes, donc <Link> (pas de rechargement de page)

// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../../i18n/LocalizedLink'
import useTranslation from '../../i18n/useTranslation'

function FooterLinksColumn({ title, links }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-xs">
      <h3 className="text-label text-surface mb-6">{title}</h3>
      {links.map((link, i) => (
        <Link
          key={link.labelKey}
          to={link.href}
          className={`link-footer text-surface/80 hover:text-surface ${i === 0 ? 'pt-4' : ''}`}
        >
          {t(link.labelKey)}
        </Link>
      ))}
    </div>
  )
}

export default FooterLinksColumn