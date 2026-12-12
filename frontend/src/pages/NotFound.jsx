// NotFound.jsx
// Page « Page introuvable » (FR / EN) : adresse inconnue, ou contenu supprimé / mis en pause (mission, lieu, action, article).

// ── Langue
import useTranslation from '../i18n/useTranslation'

// ── Composants UI
import Button from '../components/ui/Button'

// ── Référencement
import useSEO from '../hooks/useSEO'

// Contenu seul, sans référencement : réutilisé par les pages détail, qui gèrent elles-mêmes leur useSEO
// (sinon leurs balises, posées après celles de ce bloc, les écraseraient).
// back : lien de retour propre à la rubrique ({ to: '/missions', labelKey: 'notFound.backMissions' }), en plus de l'accueil
export function NotFoundContent({ back }) {
  const { t } = useTranslation()

  return (
    <section className="padding-x padding-y bg-surface min-h-[50vh] flex flex-col items-center justify-center text-center">
      <p className="text-eyebrow text-accent-2">404</p>
      <h1 className="h1-style text-primary">{t('notFound.title')}</h1>
      <p className="text-body text-primary/90 max-w-xl">{t('notFound.text')}</p>
      <div className="flex flex-col sm:flex-row gap-sm mt-4">
        {back && <Button to={back.to} label={t(back.labelKey)} />}
        <Button to="/" label={t('notFound.backHome')} variant={back ? 'secondary' : 'primary'} />
      </div>
    </section>
  )
}

// Page entière (route « * ») : non référencée par Google (noindex)
function NotFound() {
  const { t } = useTranslation()
  useSEO({ title: t('notFound.title'), noindex: true })

  return <NotFoundContent />
}

export default NotFound
