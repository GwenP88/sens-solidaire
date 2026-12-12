// Hero.jsx
// Section Hero — image immersive pleine largeur avec titre, accroche et CTA

// ── Composants UI
import Button from '../ui/Button'

// ── Langue (tâche 135) : textes dans i18n/pages/home.js (hero)
import useTranslation from '../../i18n/useTranslation'

function Hero() {
  const { t } = useTranslation()
  return (
    <section className="relative w-full h-screen flex items-end" style={{ backgroundImage: `url(/images/design/hero/hero-home.webp)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      {/* Overlay sombre */}
      <div className="absolute inset-0 bg-black/50"></div>
      {/* gap-sm gère l'espacement entre tous les enfants — text-eyebrow et text-lead
          neutralisés (mb-0) pour éviter le cumul avec ce gap */}
      <div className="relative padding-x pt-24 md:pt-0 hero-py flex flex-col gap-sm w-full md:w-auto text-center md:text-left items-center md:items-start">

        {/* Surtitre */}
        <p className="text-eyebrow text-surface mb-0">
          Sens Solidaires
        </p>

        {/* Titre */}
        <h1 className="h1-style text-surface">
          {t('page.home.hero.title')}
        </h1>

        {/* Accroche */}
        <p className="text-lead text-surface">
          {t('page.home.hero.lead')}
        </p>

        {/* Boutons CTA */}
        <div className="flex gap-sm">
          <Button to="/missions" label={t('page.home.hero.cta')} variant="primary" />
        </div>

      </div>
    </section>
  )
}

export default Hero