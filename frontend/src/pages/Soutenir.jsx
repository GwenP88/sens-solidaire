// Soutenir.jsx
// Page don & adhésion — parcours narratif, impact concret, confiance

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import Button from '../components/ui/Button'
import ScrollToTop from '../components/ui/ScrollToTop'
import AnchorNav from '../components/navigation/AnchorNav'

// ── Utils
import { IconPeople, IconGuide, IconGlobe, IconLeaf } from '../utils/icons'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/support.js
import useTranslation from '../i18n/useTranslation'

// ── Liens HelloAsso
const DON_URL = 'https://www.helloasso.com/associations/sens-solidaires/formulaires/1/widget'
const ADHESION_URL = 'https://www.helloasso.com/associations/sens-solidaires/adhesions/adhesion-a-l-association-sens-solidaires'

// ── Textes de la page : i18n/pages/support.js (les listes ci-dessous ne contiennent que les clés)

// ── Actions rendues possibles par le soutien (impact.items.<clé>)
const IMPACTS = ['education', 'environment', 'missions', 'communities']

// ── Raisons de soutenir (reasons.<key>)
const RAISONS = [
  { icon: IconLeaf, key: 'nature' },
  { icon: IconPeople, key: 'communities' },
  { icon: IconGuide, key: 'education' },
  { icon: IconGlobe, key: 'solidarity' },
]

// ── Avantages de l'adhésion (membership.benefits.<clé>)
const AVANTAGES_ADHESION = ['life', 'news', 'longTerm', 'network']

// ── Montants de l'adhésion (membership.rates.<type>) : montants en euros, identiques dans les deux langues
const TARIFS_ADHESION = [
  { amount: '25', type: 'individual' },
  { amount: '50', type: 'organisation' },
  { amount: '250', type: 'company' },
]

// ── Engagements de transparence (transparency.items.<clé>)
const ENGAGEMENTS = ['reports', 'documented', 'commitment']

// ── Sections de navigation : libellés dans anchors.<key>, identifiants inchangés
const ANCHOR_SECTIONS = [
  { key: 'why', id: 'pourquoi' },
  { key: 'impact', id: 'impact' },
  { key: 'act', id: 'agir' },
  { key: 'transparency', id: 'rapports' },
]

function Soutenir() {
  const { t } = useTranslation()
  // Montant en euros écrit selon la langue (« 20 € » / « €20 »)
  const euro = (amount) => t('page.support.euro', { amount })
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.support.seoTitle'), description: t('page.support.seoDescription') })

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-home.webp"
        title={t('page.support.heroTitle')}
        subtitle={t('page.support.heroSubtitle')}
      />

      <AnchorNav variant="dark" sections={ANCHOR_SECTIONS.map(({ key, id }) => ({ id, label: t(`page.support.anchors.${key}`) }))} />

      {/* ── Pourquoi soutenir ── */}
      <section id="pourquoi" className="padding-y padding-x bg-surface">
        <div className="flex flex-col gap-lg">

          <div className="flex flex-col gap-md">
            <p className="text-eyebrow text-accent-2">{t('page.support.why.eyebrow')}</p>
            <h2 className="h2-style text-primary">
              {t('page.support.why.title')}
            </h2>
            <div className="bg-surface-mid rounded-3xl p-8 flex flex-col gap-sm">
              <p className="h3-style text-primary mb-0">
                {t('page.support.why.quote')}
              </p>
              <p className="text-body text-primary/70">
                {t('page.support.why.text')}
              </p>
            </div>

            {/* Mobile — scroll horizontal avec dégradé indicateur */}
            <div className="relative sm:hidden overflow-hidden mt-6">
              <div className="flex flex-row gap-md overflow-x-auto pb-3">
                {RAISONS.map(r => (
                  <div key={r.key} className="flex flex-col gap-xs shrink-0 w-40">
                    <r.icon className="text-accent-2 text-2xl" />
                    <h3 className="h3-style text-primary mb-0">{t(`page.support.reasons.${r.key}.title`)}</h3>
                    <p className="text-caption text-primary/60">{t(`page.support.reasons.${r.key}.description`)}</p>
                  </div>
                ))}
              </div>
              <div className="absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-surface to-transparent pointer-events-none" />
            </div>

            {/* Desktop — grille avec séparateurs ── */}
            <div className="hidden sm:grid grid-cols-4 gap-md pt-2 divide-x divide-surface-dark mt-6">
              {RAISONS.map(r => (
                <div key={r.key} className="flex flex-col gap-xs px-4 first:pl-0">
                  <r.icon className="text-accent-2 text-2xl" />
                  <h3 className="h3-style text-primary mb-0">{t(`page.support.reasons.${r.key}.title`)}</h3>
                  <p className="text-caption text-primary/60">{t(`page.support.reasons.${r.key}.description`)}</p>
                </div>
              ))}
            </div>
          </div>    
        </div>
      </section>

      {/* ── Impact visuel ── */}
      <section id="impact" className="padding-y padding-x bg-accent-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg items-center">

          <div className="overflow-hidden rounded-3xl">
            <img
              loading="lazy"
              src='/images/placeholders/placeholder-galerie-1.webp'
              alt={t('page.support.impact.photoAlt')}
              className="w-full h-[360px] lg:h-[460px] object-cover"
            />
          </div>

          <div className="flex flex-col gap-md">
            <p className="text-eyebrow text-surface/70">{t('page.support.impact.eyebrow')}</p>
            <h2 className="h2-style text-surface">
              {t('page.support.impact.title')}
            </h2>
            <p className="text-body text-surface/80">
              {t('page.support.impact.text')}
            </p>

            <div className="flex flex-col gap-sm">
              {IMPACTS.map(item => (
                <div key={item} className="flex items-start gap-sm">
                  <span className="text-surface text-lg shrink-0">✓</span>
                  <p className="text-body text-surface/90">{t(`page.support.impact.items.${item}`)}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ── Choix don / adhésion ── */}
      <section id="agir" className="padding-y padding-x bg-surface">
        <div className="flex flex-col gap-lg">

          <div className="max-w-3xl mx-auto text-center flex flex-col gap-sm">
            <p className="text-eyebrow text-accent-2">{t('page.support.act.eyebrow')}</p>
            <h2 className="h2-style text-primary">
              {t('page.support.act.title')}
            </h2>
            <p className="text-body text-primary/70">
              {t('page.support.act.text')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg">

            {/* Don */}
            <article id="don" className="bg-surface-mid rounded-3xl overflow-hidden flex flex-col">
              <img
                loading="lazy"
                src='/images/placeholders/placeholder-galerie-2.webp'
                alt={t('page.support.donation.photoAlt')}
                className="w-full h-56 object-cover"
              />

              <div className="p-6 md:p-8 flex flex-col gap-md flex-1">
                <div className="flex flex-col gap-xs">
                  <p className="text-eyebrow text-accent-2">{t('page.support.donation.eyebrow')}</p>
                  <h3 className="h2-style text-primary mb-0">{t('page.support.donation.title')}</h3>
                  <p className="text-body text-primary/80">
                    {t('page.support.donation.text')}
                  </p>
                </div>

                <div className="border-y border-primary/10 py-4 flex flex-col gap-sm">
                  <div className="flex justify-between gap-sm">
                    <p className="text-body text-primary font-semibold">{euro('20')}</p>
                    <p className="text-body text-primary/70 text-right">{t('page.support.donation.amount20')}</p>
                  </div>
                  <div className="flex justify-between gap-sm">
                    <p className="text-body text-primary font-semibold">{euro('50')}</p>
                    <p className="text-body text-primary/70 text-right">{t('page.support.donation.amount50')}</p>
                  </div>
                  <div className="flex justify-between gap-sm">
                    <p className="text-body text-primary font-semibold">{euro('100')}</p>
                    <p className="text-body text-primary/70 text-right">{t('page.support.donation.amount100')}</p>
                  </div>
                </div>

                <div className="bg-surface rounded-2xl p-5 flex flex-col gap-xs">
                  <p className="text-eyebrow text-accent-2">{t('page.support.donation.taxEyebrow')}</p>
                  <p className="text-body text-primary/80">
                    {t('page.support.donation.taxBefore')}<strong>{euro('60')}</strong>{t('page.support.donation.taxMiddle')}<strong>{euro(t('page.support.donation.taxNet'))}</strong>{t('page.support.donation.taxAfter')}
                  </p>
                </div>

                <div className="flex flex-col gap-xs mt-auto">
                  <Button href={DON_URL} label={t('page.support.donation.cta')} variant="primary" fullWidth />
                  <p className="text-mention text-primary/40 text-center">
                    {t('page.support.donation.secure')}
                  </p>
                </div>
              </div>
            </article>

            {/* Adhésion */}
            <article id="adhesion" className="bg-primary rounded-3xl overflow-hidden flex flex-col">
              <img
                loading="lazy"
                src='/images/placeholders/placeholder-galerie-3.webp'
                alt={t('page.support.membership.photoAlt')}
                className="w-full h-56 object-cover"
              />

              <div className="p-6 md:p-8 flex flex-col gap-md flex-1">
                <div className="flex flex-col gap-xs">
                  <p className="text-eyebrow text-surface/70">{t('page.support.membership.eyebrow')}</p>
                  <h3 className="h2-style text-surface mb-0">{t('page.support.membership.title')}</h3>
                  <p className="text-body text-surface/80">
                    {t('page.support.membership.text')}
                  </p>
                </div>

                <div className="flex flex-col gap-sm">
                  {AVANTAGES_ADHESION.map(item => (
                    <div key={item} className="flex items-start gap-sm">
                      <span className="text-surface shrink-0">✓</span>
                      <p className="text-body text-surface/90">{t(`page.support.membership.benefits.${item}`)}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 divide-x divide-surface/20 border-y border-surface/20 py-4">
                  {TARIFS_ADHESION.map(rate => (
                    <div key={rate.type} className="text-center px-3">
                      <p className="text-stat text-surface">{euro(rate.amount)}</p>
                      <p className="text-caption text-surface/60">{t(`page.support.membership.rates.${rate.type}`)}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-xs mt-auto">
                  <Button href={ADHESION_URL} label={t('page.support.membership.cta')} variant="light" fullWidth />
                  <p className="text-mention text-surface/50 text-center">
                    {t('page.support.membership.online')}
                  </p>
                </div>
              </div>
            </article>

          </div>
        </div>
      </section>

      {/* ── Transparence ── */}
      <section id="rapports" className="padding-y padding-x bg-surface-mid">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-lg items-center">

          <div className="flex flex-col gap-md">
            <p className="text-eyebrow text-accent-2">{t('page.support.transparency.eyebrow')}</p>
            <h2 className="h2-style text-primary">{t('page.support.transparency.title')}</h2>
            <p className="text-body text-primary/80">
              {t('page.support.transparency.text')}
            </p>

            <div className="flex flex-col gap-sm">
              {ENGAGEMENTS.map(item => (
                <div key={item} className="flex items-start gap-sm">
                  <span className="text-accent-2 shrink-0">✓</span>
                  <p className="text-body text-primary/70">{t(`page.support.transparency.items.${item}`)}</p>
                </div>
              ))}
            </div>

            <Button to="/rapports-activite" label={t('page.support.transparency.cta')} variant="secondary" />
          </div>

          <div className="overflow-hidden rounded-3xl">
            <img
              loading="lazy"
              src="/images/placeholders/placeholder-rapport-activite.webp"
              alt={t('page.support.transparency.photoAlt')}
              className="w-full h-72 lg:h-96 object-cover"
            />
          </div>

        </div>
      </section>

      <ScrollToTop />
    </div>
  )
}

export default Soutenir