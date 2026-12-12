// Cookies.jsx
// Page politique de cookies — CNIL

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/cookiesPolicy.js
import useTranslation from '../i18n/useTranslation'
import { formatMonthYear } from '../utils/dates'

// Date de dernière mise à jour du texte (affichée « juin 2026 » / « June 2026 »)
const LAST_UPDATED = '2026-06-01'

function Cookies() {
  const { t, locale } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.cookiesPolicy.seoTitle'), description: t('page.cookiesPolicy.seoDescription') })

  return (
    <div className="bg-surface min-h-screen">

      {/* Header — fond primary pour la navbar */}
      <div className="bg-primary h-20" />

      <section className="padding-y padding-x max-w-4xl mx-auto flex flex-col gap-lg">

        {/* Titre + date */}
        <div className="flex flex-col gap-xs">
          <h1 className="h1-style text-primary">{t('page.cookiesPolicy.title')}</h1>
          <p className="text-caption text-primary/50">
            {t('page.cookiesPolicy.lastUpdated', { date: formatMonthYear(LAST_UPDATED, locale) })}
          </p>
        </div>

        {/* Contenu */}
        <div className="flex flex-col gap-md">

          <section className="flex flex-col gap-sm">
            {/* h2-style mb-0 : dans flex flex-col gap-sm, marge redondante avec gap */}
            <h2 className="h2-style text-primary mb-0">{t('page.cookiesPolicy.whatTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.cookiesPolicy.whatText')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.cookiesPolicy.usedTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.cookiesPolicy.usedBefore')}<strong>sensolidaire.org</strong>{t('page.cookiesPolicy.usedAfter')}</p>
            <div className="bg-surface-mid rounded-2xl p-6 flex flex-col gap-sm">
              <div className="flex flex-col gap-xs">
                {/* h3-style mb-0 : dans flex flex-col gap-xs, marge redondante avec gap */}
                <h3 className="h3-style text-primary mb-0">{t('page.cookiesPolicy.preferencesTitle')}</h3>
                <p className="text-body text-primary/60">{t('page.cookiesPolicy.preferencesText')}</p>
              </div>
              <div className="flex flex-col gap-xs">
                <h3 className="h3-style text-primary mb-0">{t('page.cookiesPolicy.sessionTitle')}</h3>
                <p className="text-body text-primary/60">{t('page.cookiesPolicy.sessionText')}</p>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.cookiesPolicy.thirdPartyTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.cookiesPolicy.thirdPartyText')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.cookiesPolicy.manageTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.cookiesPolicy.manageText')}</p>
            <button
              onClick={() => {
                localStorage.removeItem('cookieConsent')
                window.location.reload()
              }}
              className="link-cta text-accent-2 underline underline-offset-4 text-left"
            >
              {t('page.cookiesPolicy.resetButton')}
            </button>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.cookiesPolicy.contactTitle')}</h2>
            <p className="text-body text-primary/80">
              {t('page.cookiesPolicy.contactText')}{' '}
              <a href="mailto:contact@sensolidaire.org" className="link-inline text-accent-2">
                contact@sensolidaire.org
              </a>.
            </p>
          </section>

        </div>
      </section>

      <ScrollToTop />
    </div>
  )
}

export default Cookies
