// Confidentialite.jsx
// Page politique de confidentialité — RGPD

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/privacy.js
import useTranslation from '../i18n/useTranslation'
import { formatMonthYear } from '../utils/dates'

// Date de dernière mise à jour du texte (affichée « juin 2026 » / « June 2026 »)
const LAST_UPDATED = '2026-06-01'

// Droits listés dans « Vos droits », dans l'ordre d'affichage (clés de i18n/pages/privacy.js)
const RIGHTS = ['rightAccess', 'rightRectification', 'rightErasure', 'rightRestriction', 'rightPortability', 'rightObjection']

function Confidentialite() {
  const { t, locale } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.privacy.seoTitle'), description: t('page.privacy.seoDescription') })

  return (
    <div className="bg-surface min-h-screen">

      {/* Header — fond primary pour la navbar */}
      <div className="bg-primary h-20" />

      <section className="padding-y padding-x max-w-4xl mx-auto flex flex-col gap-lg">

        {/* Titre */}
        <div className="flex flex-col gap-xs">
          <h1 className="h1-style text-primary">{t('page.privacy.title')}</h1>
          <p className="text-caption text-primary/50">
            {t('page.privacy.lastUpdated', { date: formatMonthYear(LAST_UPDATED, locale) })}
          </p>
        </div>

        {/* Contenu */}
        <div className="flex flex-col gap-md">

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.controllerTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.controllerBefore')}<strong>Sens Solidaires</strong>{t('page.privacy.controllerAfter')}</p>
            <p className="text-body text-primary/80">
              {t('page.privacy.controllerContact')}{' '}
              <a
                href="mailto:contact@sensolidaire.org"
                className="link-inline text-accent-2"
              >
                contact@sensolidaire.org
              </a>.
            </p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.collectedTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.collectedIntro')}</p>
            <div className="bg-surface-mid rounded-2xl p-6 flex flex-col gap-sm">
              <div className="flex flex-col gap-xs">
                <h3 className="h3-style text-primary mb-0">{t('page.privacy.contactFormTitle')}</h3>
                <p className="text-body text-primary/60">{t('page.privacy.contactFormText')}</p>
              </div>
              <div className="flex flex-col gap-xs">
                <h3 className="h3-style text-primary mb-0">{t('page.privacy.testimonialFormTitle')}</h3>
                <p className="text-body text-primary/60">{t('page.privacy.testimonialFormText')}</p>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.legalBasisTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.legalBasisContact')}</p>
            <p className="text-body text-primary/80">{t('page.privacy.legalBasisTestimonials')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.retentionTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.retentionContact')}</p>
            <p className="text-body text-primary/80">{t('page.privacy.retentionPublished')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.recipientsTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.recipientsInternal')}</p>
            <p className="text-body text-primary/80">{t('page.privacy.recipientsProviders')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.rightsTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.rightsIntro')}</p>
            <ul className="flex flex-col gap-xs text-body text-primary/80 list-disc list-inside">
              {RIGHTS.map(key => <li key={key}>{t(`page.privacy.${key}`)}</li>)}
            </ul>
            <p className="text-body text-primary/80">
              {t('page.privacy.rightsExercise')}{' '}
              <a href="mailto:contact@sensolidaire.org" className="link-inline text-accent-2">
                contact@sensolidaire.org
              </a>.
            </p>
            <p className="text-body text-primary/80">
              {t('page.privacy.complaint')}{' '}
              <a
                href="https://www.cnil.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="link-inline text-accent-2"
              >
                www.cnil.fr
              </a>.
            </p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">{t('page.privacy.thirdPartiesTitle')}</h2>
            <p className="text-body text-primary/80">{t('page.privacy.thirdPartiesText')}</p>
          </section>

          <section className="flex flex-col gap-sm">
            <h2 className="h2-style text-primary mb-0">
              {t('page.privacy.dataContactTitle')}
            </h2>

            <p className="text-body text-primary/80">
              {t('page.privacy.dataContactText')}{' '}
              <a
                href="mailto:contact@sensolidaire.org"
                className="link-inline text-accent-2"
              >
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

export default Confidentialite
