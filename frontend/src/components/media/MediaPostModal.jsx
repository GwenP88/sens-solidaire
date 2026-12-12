// MediaPostModal.jsx
// Article complet en modale, ouvert au clic sur une carte (remplace la page détail /medias/:slug) :
// date, thème, source, auteur, texte, vidéos et audios, documents, galerie (photo principale en tête + photos + vidéos YouTube).

// ── React
import { useState, useEffect } from 'react'

// ── Icônes
import { FiFileText, FiExternalLink } from 'react-icons/fi'

// ── API
import { fetchMediaPostBySlug } from '../../services/api'

// ── Composants
import Modal from '../ui/Modal'
import Carousel from '../ui/Carousel'
import TexteMisEnForme from '../ui/TexteMisEnForme'
import YouTubeSlide from './YouTubeSlide'
import YouTubePlayer from './YouTubePlayer'
import Button from '../ui/Button'

// ── Utils
import { formatMonthYear } from '../../utils/dates'
import useTranslation from '../../i18n/useTranslation'
import { contentLangAttr, isFrenchDocument, isFrenchFile } from '../../i18n/contentLanguage'

// Médias de l'article, rangés par type
const byType = (post, type) => post.media?.filter(m => m.file_type === type) || []

// ── Contenu de l'article (une fois chargé)
function ArticleContent({ post }) {
  const { t, lang, locale } = useTranslation()
  // Article pas encore traduit : texte en français sur le site anglais
  const contentLang = contentLangAttr(lang, post)
  // Vidéo YouTube en cours de lecture, affichée au-dessus du carrousel (null = aucune)
  const [playingVideo, setPlayingVideo] = useState(null)

  // Photo principale (enregistrée à part, sur l'article) en tête de la galerie : pas de grande photo en haut de la modale
  const images = [
    ...(post.image_url ? [{ file_type: 'image', file_url: post.image_url, label: post.title }] : []),
    ...byType(post, 'image'),
  ]
  const youtube = byType(post, 'youtube')
  const documents = [...byType(post, 'pdf'), ...byType(post, 'link')]
  const videoFiles = byType(post, 'video')
  const audios = byType(post, 'audio')
  const carouselItems = [...images, ...youtube] // photos puis vidéos YouTube, même défilement (tâche 123)

  // Date, thème, source, auteur, temps de lecture : seulement ce qui est renseigné
  const meta = [
    formatMonthYear(post.date, locale),
    post.theme,
    post.source && t('media.source', { value: post.source }),
    post.author && t('media.author', { value: post.author }),
    post.read_time && t('media.readTime', { count: post.read_time }),
  ].filter(Boolean)

  return (
    <div className="flex flex-col gap-md">

      <p className="text-caption text-primary/90 text-center mb-0">{meta.join(' — ')}</p>

      {/* Chapô (début du texte, avant le repère ---) puis texte complet */}
      {post.lead && <p lang={contentLang} className="text-lg font-semibold text-primary leading-relaxed mb-0">{post.lead}</p>}
      {post.content && <div lang={contentLang}><TexteMisEnForme texte={post.content} /></div>}

      {/* Lien vers un autre site (article de presse, PDF, audio) : utile quand l'article est ouvert par son adresse */}
      {post.external_url && (
        <Button
          href={post.external_url}
          label={isFrenchFile(lang, post, 'external_url') ? `${t('media.consult')} (${t('common.inFrench')})` : t('media.consult')}
          className="self-center"
        />
      )}

      {/* Fichiers vidéo et audio envoyés depuis le dashboard */}
      {(videoFiles.length > 0 || audios.length > 0) && (
        <div className="flex flex-col gap-sm">
          {videoFiles.map((m, i) => (
            <video key={`v${i}`} src={m.file_url} controls className="w-full rounded-xl" />
          ))}
          {audios.map((m, i) => (
            <audio key={`a${i}`} controls className="w-full" aria-label={m.label || t('media.audio')}>
              <source src={m.file_url} />
            </audio>
          ))}
        </div>
      )}

      {/* Documents (PDF) et liens, ouverts dans un nouvel onglet */}
      {documents.length > 0 && (
        <div className="flex flex-col gap-xs">
          <h3 className="h3-style text-primary mb-0">{t('media.documents')}</h3>
          {documents.map((m, i) => {
            const Icon = m.file_type === 'pdf' ? FiFileText : FiExternalLink
            return (
              <a
                key={i}
                href={m.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-xs p-3 bg-surface-mid rounded-xl hover:shadow-sm transition-shadow"
              >
                <Icon aria-hidden="true" className="text-accent text-lg shrink-0" />
                <span className="text-body text-primary/90 line-clamp-2">
                  {m.label || (m.file_type === 'pdf' ? t('media.downloadPdf') : t('media.viewLink'))}
                  {m.file_type === 'pdf' && isFrenchDocument(lang, m) && ` (${t('common.inFrench')})`}
                </span>
              </a>
            )
          })}
        </div>
      )}

      {/* Photos et vidéos YouTube : la vidéo choisie se lit ici, sans ouvrir une 2e fenêtre */}
      {carouselItems.length > 0 && (
        <div className="flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">
            {youtube.length > 0 ? t('media.imagesAndVideos') : t('media.images')}
          </h3>
          {playingVideo && (
            <div className="flex flex-col gap-xs">
              <YouTubePlayer video={playingVideo} />
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                className="self-end link-cta text-accent hover:text-accent/80 cursor-pointer"
              >
                {t('media.closeVideo')}
              </button>
            </div>
          )}
          <Carousel
            items={carouselItems}
            showPagination={true}
            color="primary"
            renderSlide={(m) => m.file_type === 'youtube'
              ? <YouTubeSlide url={m.file_url} label={m.label} onPlay={() => setPlayingVideo(m)} />
              : <img loading="lazy" src={m.file_url} alt={m.label || ''} className="w-full h-56 object-cover rounded-xl" />
            }
          />
        </div>
      )}
    </div>
  )
}

// Props :
//   slug    : adresse de l'article à afficher, ou null (modale fermée)
//   onClose : ferme la modale
function MediaPostModal({ slug, onClose }) {
  const { t } = useTranslation()

  // Article chargé, avec l'adresse demandée : tant qu'elle diffère de slug, on affiche « Chargement… »
  // error : simple indicateur ; le texte affiché suit la langue du site au moment de l'affichage
  const [loaded, setLoaded] = useState({ slug: null, post: null, error: false })

  useEffect(() => {
    if (!slug) return
    let cancelled = false
    fetchMediaPostBySlug(slug)
      .then(post => { if (!cancelled) setLoaded({ slug, post, error: false }) })
      .catch(() => {
        if (!cancelled) setLoaded({ slug, post: null, error: true })
      })
    return () => { cancelled = true }
  }, [slug])

  const ready = loaded.slug === slug
  const title = ready && loaded.post ? loaded.post.title : t('media.article')

  return (
    <Modal isOpen={Boolean(slug)} onClose={onClose} title={title}>
      {!ready && <p className="text-body text-primary/90 italic text-center">{t('media.loading')}</p>}
      {ready && loaded.error && <p className="text-body text-primary/90 text-center">{t('media.loadError')}</p>}
      {ready && loaded.post && <ArticleContent key={slug} post={loaded.post} />}
    </Modal>
  )
}

export default MediaPostModal
