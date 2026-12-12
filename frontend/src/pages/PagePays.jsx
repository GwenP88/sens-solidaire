// PagePays.jsx
// Pages /france et /suisse (tâche 172E) : contenus rattachés au pays + contenus communs, à envoyer aux financeurs.
// Sections Éducation complètes (même rendu que la page Éducation, tarif dans la devise du pays), puis actions terrain
// et actualités ; blocs vides masqués ; aucun lien vers l'autre pays.

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── API
import { fetchEducationSections, fetchFieldActions, fetchMediaPosts } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'
import CTASection from '../components/ui/CTASection'

// ── Composants UI
import Section from '../components/ui/Section'
import ScrollToTop from '../components/ui/ScrollToTop'
import AnchorNav from '../components/navigation/AnchorNav'

// ── Composants métier
import EducationSection from '../components/education/EducationSection'
import ImpactCard from '../components/actions/ImpactCard'
import MediaCard from '../components/media/MediaCard'
import MediaPostModal from '../components/media/MediaPostModal'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/country.js
import useTranslation from '../i18n/useTranslation'
import { countriesLabel } from '../utils/countryLabel'

// ── Réglages propres à chaque pays — textes (provisoires, à valider avec Delphine) dans i18n/pages/country.js
const PAYS = {
  FRANCE: {
    cle: 'france', // clé des textes : page.country.france.*
    devise: 'EUR', // tarifs des sections Éducation en euros
  },
  SUISSE: {
    cle: 'suisse',
    devise: 'CHF', // tarifs en francs suisses
  },
}

// pays : 'FRANCE' | 'SUISSE' (fixé par la route dans App.jsx)
function PagePays({ pays }) {
  const config = PAYS[pays]
  const { t, lang } = useTranslation()
  const titre = t(`page.country.${config.cle}.title`)
  const sousTitre = t(`page.country.${config.cle}.subtitle`)

  // ── Référencement (tâche 174)
  useSEO({ title: titre, description: sousTitre, image: '/images/design/hero/hero-home.webp' })

  const [sections, setSections] = useState([])
  const [actions, setActions] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [openSlug, setOpenSlug] = useState(null) // article ouvert en modale (null = fermée)

  // Les trois listes en parallèle, filtrées par l'API (pays + communs)
  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    Promise.all([
      fetchEducationSections(pays),
      fetchFieldActions(null, pays),
      fetchMediaPosts(pays),
    ])
      .then(([s, a, p]) => {
        setSections(s)
        setActions(a)
        setPosts(p)
        setError(null)
      })
      .catch(err => {
        console.error(err)
        setError(err.message)
      })
      .finally(() => setLoading(false))
  }, [pays, refreshKey])

  // Menu d'ancres : une entrée par section Éducation (comme la page Éducation), puis les blocs non vides
  const anchorSections = [
    ...sections.map(s => ({ label: s.title, id: s.slug })),
    actions.length > 0 && { label: t('page.country.actionsAnchor'), id: 'actions-terrain' },
    posts.length > 0 && { label: t('page.country.newsAnchor'), id: 'actualites' },
  ].filter(Boolean)

  // Fonds alternés sur toute la page : les sections Éducation prennent les premiers rangs,
  // actions terrain et actualités continuent l'alternance (jamais deux fonds identiques côte à côte)
  const bgAt = (rank) => (rank % 2 === 0 ? 'bg-surface' : 'bg-surface-mid')
  const actionsBg = bgAt(sections.length)
  const postsBg = bgAt(sections.length + (actions.length > 0 ? 1 : 0))

  const isEmpty = !loading && !error && anchorSections.length === 0

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero ── */}
      <HeroPage image="/images/design/hero/hero-home.webp" title={titre} subtitle={sousTitre} />

      {anchorSections.length > 1 && <AnchorNav variant="dark" sections={anchorSections} />}

      {loading && <p className="text-body text-primary/90 italic padding-x padding-y">{t('page.country.loading')}</p>}
      {error && <p className="text-body text-primary/90 italic padding-x padding-y">{error}</p>}
      {isEmpty && (
        <p className="text-body text-primary/90 italic padding-x padding-y">
          {t(`page.country.${config.cle}.empty`)}
        </p>
      )}

      {/* ── Éducation et sensibilisation : sections complètes, tarif dans la devise du pays ── */}
      {sections.map((section, index) => (
        <EducationSection key={section.id} section={section} index={index} devise={config.devise} />
      ))}

      {/* ── Actions terrain ── */}
      {actions.length > 0 && (
        <Section id="actions-terrain" bg={actionsBg} eyebrow={t('page.country.actionsEyebrow')} title={t('page.country.actionsTitle')}>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-md">
            {actions.map(action => (
              <ImpactCard
                key={action.slug}
                slug={action.slug}
                title={action.title}
                description={action.description}
                image={action.image_url}
                tags={action.tags.map(tag => tag.tag)}
                odds={action.odds.map(o => o.odd_number)}
                country={countriesLabel(action.countries, lang)}
              />
            ))}
          </div>
        </Section>
      )}

      {/* ── Actualités ── */}
      {posts.length > 0 && (
        <Section id="actualites" bg={postsBg} eyebrow={t('page.country.newsEyebrow')} title={t('page.country.newsTitle')}>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-md">
            {posts.map(post => <MediaCard key={post.slug} {...post} onOpen={setOpenSlug} />)}
          </div>
        </Section>
      )}

      {/* Article complet en modale */}
      <MediaPostModal slug={openSlug} onClose={() => setOpenSlug(null)} />

      {/* ── CTA contact ── */}
      <CTASection
        title={t('page.country.ctaTitle')}
        text={t('page.country.ctaText')}
        ctaLabel={t('page.country.contactUs')}
        ctaHref="/contact"
      />

      <ScrollToTop />
    </div>
  )
}

export default PagePays
