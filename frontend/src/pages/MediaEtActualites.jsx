// MediaEtActualites.jsx
// Page Médias & Actualités — articles, newsletters, interviews.
// /medias-et-actualites/<slug> : même page, article ouvert en modale (adresse propre, partageable et référencée).

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── Router
import { useParams, useNavigate, useLocation } from 'react-router-dom'

// ── API
import { fetchMediaPosts } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import Filters from '../components/navigation/Filters'
import ScrollToTop from '../components/ui/ScrollToTop'
import Section from '../components/ui/Section'

// ── Composants métier
import MediaCard from '../components/media/MediaCard'
import MediaPostModal from '../components/media/MediaPostModal'

// ── Utils
import { FILTER_CONFIG_MEDIAS, translateFilterConfig } from '../utils/filters'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue et page introuvable
import useTranslation from '../i18n/useTranslation'
import { NotFoundContent } from './NotFound'

const LIST_PATH = '/medias-et-actualites'

function MediaEtActualites() {
  // ── Article ouvert : lu dans l'adresse (undefined = modale fermée)
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { t, localize } = useTranslation()

  // ── État local — articles + chargement + filtres actifs
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({})

  // ── Chargement des articles depuis l'API au montage
  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchMediaPosts()
      .then(data => setPosts(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [refreshKey])

  // ── Article demandé par l'adresse, parmi les articles publiés (absent = supprimé, en pause ou adresse fausse)
  const openPost = slug ? posts.find(p => p.slug === slug) : null
  const notFound = Boolean(slug) && !loading && !openPost

  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174).
  // Article ouvert : ses propres titre, texte et photo. Lien vers un autre site : non référencé (le contenu est ailleurs).
  useSEO(notFound
    ? { title: t('notFound.title'), noindex: true }
    : openPost
      ? { title: openPost.title, description: openPost.short_description, image: openPost.image_url, noindex: Boolean(openPost.external_url), translated: Boolean(openPost.translated) }
      : { title: t('page.mediaPage.seoTitle'), description: t('page.mediaPage.seoDescription') })

  // ── Ouverture / fermeture : l'adresse change, la page reste à la même position (keepScroll, RouteScrollReset)
  const openArticle = (s) => navigate(localize(`${LIST_PATH}/${s}`), { state: { keepScroll: true, fromList: true } })
  const closeArticle = () => {
    // Ouvert depuis la liste : retour arrière (le bouton « Précédent » ne rouvre pas l'article).
    // Arrivée directe par le lien : on remplace l'adresse par celle de la liste.
    if (location.state?.fromList) navigate(-1)
    else navigate(localize(LIST_PATH), { replace: true, state: { keepScroll: true } })
  }

  // ── Mise à jour d'un filtre individuel
  const handleFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  // ── Filtrage combiné — par thème ET par année
  const filteredPosts = posts.filter(p => {
    if (filters.theme && p.theme !== filters.theme) return false
    if (filters.annee && new Date(p.date).getFullYear() !== Number(filters.annee)) return false
    return true
  })

  // ── Adresse d'article inconnue : page introuvable, avec lien vers la liste
  if (notFound) return <NotFoundContent back={{ to: LIST_PATH, labelKey: 'notFound.backMedia' }} />

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-home.webp"
        title={t('page.mediaPage.heroTitle')}
        subtitle={t('page.mediaPage.heroSubtitle')}
      />

      {/* ── Barre de filtres ── */}
      <div className="bg-primary padding-x filter-py">
        <Filters
          selects={translateFilterConfig(FILTER_CONFIG_MEDIAS, t)}
          selectValues={filters}
          onSelectChange={handleFilter}
        />
      </div>

      {/* ── Grille des articles ── */}
      <Section bg="bg-surface-mid">
        {loading ? (
          <p className="text-body text-primary/50 italic">{t('page.mediaPage.loading')}</p>
        ) : filteredPosts.length === 0 ? (
          <p className="text-body text-primary/50 italic">{t('page.mediaPage.empty')}</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-md">
            {filteredPosts.map(post => (
              <MediaCard key={post.slug} {...post} onOpen={openArticle} />
            ))}
          </div>
        )}
      </Section>

      {/* Article complet en modale, ouvert par l'adresse /medias-et-actualites/<slug> */}
      <MediaPostModal slug={slug || null} onClose={closeArticle} />

      <ScrollToTop />
    </div>
  )
}

export default MediaEtActualites