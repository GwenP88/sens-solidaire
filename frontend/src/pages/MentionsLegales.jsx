// MentionsLegales.jsx
// Page mentions légales

// ── Composants UI
// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../i18n/LocalizedLink'
import ScrollToTop from '../components/ui/ScrollToTop'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/legalNotice.js
import useTranslation from '../i18n/useTranslation'
import { formatMonthYear } from '../utils/dates'

// Date de dernière mise à jour du texte (affichée « juin 2026 » / « June 2026 »)
const LAST_UPDATED = '2026-06-01'

function MentionsLegales() {
  const { t, locale } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.legalNotice.seoTitle'), description: t('page.legalNotice.seoDescription') })

  return (
    <div className="bg-surface min-h-screen">

      {/* Header — fond primary pour la navbar */}
      <div className="bg-primary h-20" />

      <section className="padding-y padding-x max-w-4xl mx-auto flex flex-col gap-lg">

        {/* Titre */}
        <div className="flex flex-col gap-xs">
          <h1 className="h1-style text-primary">{t('page.legalNotice.title')}</h1>
          <p className="text-caption text-primary/50">
            {t('page.legalNotice.lastUpdated', { date: formatMonthYear(LAST_UPDATED, locale) })}
          </p>
        </div>

        {/* Contenu */}
        <div className="flex flex-col gap-md">

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.legalNotice.publisherTitle')}</h2>
            <p className="text-body text-primary/80">
              {t('page.legalNotice.publisherBefore')}<strong>senssolidaire.org</strong>{t('page.legalNotice.publisherMiddle')}<strong>Sens Solidaires</strong>{t('page.legalNotice.publisherAfter')}
            </p>
            <div className="flex flex-col gap-xs text-body text-primary/80">
              <p>{t('page.legalNotice.headOffice')}</p>
              <p>{t('page.legalNotice.rna')}</p>
              <p>{t('page.legalNotice.siren')}</p>
              <p>{t('page.legalNotice.emailLabel')} <a>contact@sensolidaire.org</a></p>
              <p>{t('page.legalNotice.publicationDirector')}</p>
            </div>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.legalNotice.hostingTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.legalNotice.hostingIntro')}</p>
            <div className="flex flex-col gap-xs text-body text-primary/80">
              <p><strong>OVHcloud</strong></p>
              <p>2 rue Kellermann, 59100 Roubaix, France</p>
              <p>{t('page.legalNotice.hostingWebsiteLabel')} <a href="https://www.ovhcloud.com" className="link-inline text-accent-2" target="_blank" rel="noopener noreferrer">www.ovhcloud.com</a></p>
              <p>{t('page.legalNotice.hostingPhone')}</p>
            </div>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.legalNotice.intellectualPropertyTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.legalNotice.intellectualPropertyText')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.legalNotice.personalDataTitle')}</h2>
            <p className="text-body text-primary/80">
              {t('page.legalNotice.personalDataBefore')}{' '}
              <Link to="/confidentialite" className="link-inline text-accent-2">{t('page.legalNotice.personalDataLink')}</Link>.
            </p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.legalNotice.cookiesTitle')}</h2>
            <p className="text-body text-primary/80">
              {t('page.legalNotice.cookiesBefore')}{' '}
              <Link to="/cookies" className="link-inline text-accent-2">{t('page.legalNotice.cookiesLink')}</Link>.
            </p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.legalNotice.contactTitle')}</h2>
            <p className="text-body text-primary/80">
              {t('page.legalNotice.contactBefore')}{' '}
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

export default MentionsLegales
