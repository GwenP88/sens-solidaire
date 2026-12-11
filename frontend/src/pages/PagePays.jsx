// PagePays.jsx
// Pages /france et /suisse (tâche 172E) : contenus rattachés au pays + contenus communs, à envoyer aux financeurs.
// Trois blocs (Éducation, actions terrain, actualités), masqués s'ils sont vides ; aucun lien vers l'autre pays.

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { Link } from 'react-router-dom'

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
import ImpactCard from '../components/actions/ImpactCard'
import MediaCard from '../components/media/MediaCard'

// ── Utils
import { formatAudience } from '../utils/education'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Réglages propres à chaque pays — textes provisoires, à valider avec Delphine (questions-cliente.md)
const PAYS = {
  FRANCE: {
    nom: 'France',
    titre: 'Nos actions en France',
    sousTitre: "Les actions d'éducation, les projets de terrain et les actualités de Sens Solidaires portés en France.",
    prix: 'price_eur', // tarifs des sections Éducation en euros
  },
  SUISSE: {
    nom: 'Suisse',
    titre: 'Nos actions en Suisse',
    sousTitre: "Les actions d'éducation, les projets de terrain et les actualités de Sens Solidaires portés en Suisse.",
    prix: 'price_chf', // tarifs en francs suisses
  },
}

// ── Carte d'une offre Éducation : surtitre, titre, public, tarif dans la devise du pays, lien vers la page Éducation
function OffreEducation({ section, prix }) {
  const audience = formatAudience(section.audience)
  const tarif = section[prix]

  return (
    <article className="bg-surface-mid rounded-2xl p-6 flex flex-col gap-sm">
      {section.eyebrow && <p className="text-eyebrow text-accent-2 mb-0">{section.eyebrow}</p>}
      <h3 className="h3-style text-primary mb-0">{section.title}</h3>
      {audience && <p className="text-body text-primary/90 mb-0"><span className="font-bold">Public :</span> {audience}</p>}
      {tarif && <p className="text-body text-primary/90 mb-0"><span className="font-bold">Tarif :</span> {tarif}</p>}
      <Link to="/education-sensibilisation" className="link-cta text-accent hover:text-accent/80 mt-auto">
        Découvrir sur la page Éducation →
      </Link>
    </article>
  )
}

// pays : 'FRANCE' | 'SUISSE' (fixé par la route dans App.jsx)
function PagePays({ pays }) {
  const config = PAYS[pays]

  // ── Référencement (tâche 174)
  useSEO({ title: config.titre, description: config.sousTitre, image: '/images/design/hero/hero-home.webp' })

  const [sections, setSections] = useState([])
  const [actions, setActions] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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

  // Menu d'ancres : seulement les blocs qui ont du contenu
  const anchorSections = [
    sections.length > 0 && { label: 'Éducation', id: 'education' },
    actions.length > 0 && { label: 'Actions terrain', id: 'actions-terrain' },
    posts.length > 0 && { label: 'Actualités', id: 'actualites' },
  ].filter(Boolean)

  const isEmpty = !loading && !error && anchorSections.length === 0

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero ── */}
      <HeroPage image="/images/design/hero/hero-home.webp" title={config.titre} subtitle={config.sousTitre} />

      {anchorSections.length > 1 && <AnchorNav variant="dark" sections={anchorSections} />}

      {loading && <p className="text-body text-primary/90 italic padding-x padding-y">Chargement...</p>}
      {error && <p className="text-body text-primary/90 italic padding-x padding-y">{error}</p>}
      {isEmpty && (
        <p className="text-body text-primary/90 italic padding-x padding-y">
          Aucun contenu n'est encore publié pour la {config.nom}.
        </p>
      )}

      {/* ── Éducation et sensibilisation ── */}
      {sections.length > 0 && (
        <Section id="education" eyebrow="Ce que nous proposons" title="Éducation et sensibilisation">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
            {sections.map(section => (
              <OffreEducation key={section.id} section={section} prix={config.prix} />
            ))}
          </div>
        </Section>
      )}

      {/* ── Actions terrain ── */}
      {actions.length > 0 && (
        <Section id="actions-terrain" bg="bg-surface-mid" eyebrow="Ce que nous avons réalisé" title="Actions terrain">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-md">
            {actions.map(action => (
              <ImpactCard
                key={action.slug}
                slug={action.slug}
                title={action.title}
                description={action.description}
                image={action.image_url}
                tags={action.tags.map(t => t.tag)}
                odds={action.odds.map(o => o.odd_number)}
                country={action.countries.map(c => c.country).join(', ')}
              />
            ))}
          </div>
        </Section>
      )}

      {/* ── Actualités ── */}
      {posts.length > 0 && (
        <Section id="actualites" eyebrow="Nos dernières nouvelles" title="Actualités">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-md">
            {posts.map(post => <MediaCard key={post.slug} {...post} />)}
          </div>
        </Section>
      )}

      {/* ── CTA contact ── */}
      <CTASection
        title="Vous souhaitez soutenir nos actions ?"
        text="Contactez-nous pour en savoir plus sur nos projets et la façon d'y contribuer."
        ctaLabel="Nous contacter →"
        ctaHref="/contact"
      />

      <ScrollToTop />
    </div>
  )
}

export default PagePays
