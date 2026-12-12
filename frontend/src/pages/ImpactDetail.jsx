// ImpactDetail.jsx
// Page détail d'une action terrain — hero, description, ODD, galerie, CTA

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { useParams } from 'react-router-dom'
// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../i18n/LocalizedLink'

// ── API
import { fetchFieldActionBySlug } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import Button from '../components/ui/Button'
import Carousel from '../components/ui/Carousel'
import ScrollToTop from '../components/ui/ScrollToTop'
import Section from '../components/ui/Section'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Utils : icône officielle d'un ODD (libellés traduits dans i18n/pages/odds.js)
import { oddIconUrl } from '../utils/odds'

// ── Page introuvable (action supprimé, en pause, ou adresse fausse)
import { NotFoundContent } from './NotFound'

// ── Langue (tâche 135) : textes dans i18n/pages/impact.js et odds.js
import useTranslation from '../i18n/useTranslation'
import { contentLangAttr } from '../i18n/contentLanguage'
import { countriesLabel } from '../utils/countryLabel'

function ImpactDetail() {
  const { slug } = useParams()
  const [action, setAction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { t, lang } = useTranslation()

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchFieldActionBySlug(slug)
      .then(data => setAction(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [slug, refreshKey])

  const notFound = !loading && (error || !action)

  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174) ; introuvable = non référencée
  // translated : envoyé par le serveur quand la fiche aura sa version anglaise (tâche 135) ; absent = non traduite
  useSEO(notFound
    ? { title: t('notFound.title'), noindex: true }
    : { title: action?.title, description: action?.description || action?.content, image: action?.image_url, translated: Boolean(action?.translated) })

  if (loading) return <p className="text-body text-primary/50 italic p-12">{t('page.impact.loading')}</p>
  if (notFound) return <NotFoundContent back={{ to: '/notre-impact', labelKey: 'notFound.backImpact' }} />

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image={action.image_url}
        title={action.title}
        contentLang={contentLangAttr(lang, action)}
        country={countriesLabel(action.countries, lang)}
        tags={action.tags?.map(tag => tag.tag)}
      />

      {/* ── Contenu principal — texte 2/3 + sidebar ODD sticky 1/3 ── */}
      <section className="padding-y padding-x bg-surface">

        {/* Lien retour + titre */}
        <div className="flex flex-col gap-sm py-4">
          <Link to="/notre-impact" className="link-nav text-primary/50 hover:text-primary">
            {t('page.impact.backToActions')}
          </Link>
        </div>

        {/* Grid texte + aside sticky */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-start">

          {/* Colonne texte — 2/3 */}
          <div lang={contentLangAttr(lang, action)} className="lg:col-span-2 flex flex-col gap-sm">
            <h2 className="h2-style text-primary">{action.description}</h2>
            {action.content.split('\n\n').map((para, i) => (
              <p key={i} className="text-body text-primary/80">{para}</p>
            ))}
          </div>

          {/* Aside ODD — sticky 1/3 */}
          <aside className="sticky top-24 self-start bg-surface-mid rounded-2xl p-6 flex flex-col gap-sm">
            <p className="text-eyebrow text-primary/40 mb-0">{t('page.impact.relatedOdds')}</p>
            <div className="flex flex-col md:flex-row md:items-start lg:flex-col gap-sm">
              <div className="flex flex-col gap-xs flex-1">
                {action.odds.map(o => (
                  <div key={o.odd_number} className="flex items-center gap-xs">
                    <img
                      loading="lazy"
                      src={oddIconUrl(o.odd_number)}
                      alt={t('page.odds.iconAlt', { n: o.odd_number })}
                      className="w-16 h-16 rounded shrink-0 object-cover"
                    />
                    <p className="text-body text-primary/70">{t(`page.odds.labels.${o.odd_number}`)}</p>
                  </div>
                ))}
              </div>
              <Button href={t('page.odds.infoUrl')} className="shrink-0" label={t('page.odds.learnMore17')} variant="primary" />
            </div>
          </aside>

        </div>
      </section>

      {/* ── Galerie photos — carousel si médias disponibles ── */}
      {action.gallery?.length > 0 && (
        <Section title={t('page.impact.gallery')} bg="bg-surface-mid">
          <Carousel
            items={action.gallery}
            showPagination={true}
            color="primary"
            renderSlide={(media) => (
              <div className="w-full h-56 overflow-hidden rounded-xl">
                <img loading="lazy" src={media.file_url} alt="" className="w-full h-full object-cover" />
              </div>
            )}
          />
        </Section>
      )}

      <ScrollToTop />
    </div>
  )
}

export default ImpactDetail