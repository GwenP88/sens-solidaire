// YouTubePlayer.jsx
// Lecteur YouTube (youtube-nocookie, lecture automatique) : format portrait (Shorts) ou paysage préservé.
// Utilisé dans YouTubeModal et directement dans la modale d'un article (pas de fenêtre ouverte sur une autre).

import { getYouTubeId, getYouTubeEmbedUrl, isYouTubeShort } from '../../utils/youtube'

// ── Langue (tâche 135) : textes dans i18n/pages/mediaPage.js
import useTranslation from '../../i18n/useTranslation'

// Props :
//   video : { file_url, label } — retirer le composant arrête la vidéo (l'iframe quitte la page)
function YouTubePlayer({ video }) {
  const { t } = useTranslation()
  const id = video ? getYouTubeId(video.file_url) : null
  if (!id) return null
  const portrait = isYouTubeShort(video.file_url)

  return (
    // Portrait : largeur calculée depuis la hauteur disponible (70vh) pour ne jamais dépasser l'écran
    <div className={portrait
      ? 'mx-auto aspect-[9/16] h-[70vh] max-w-full rounded-xl overflow-hidden bg-dark'
      : 'w-full aspect-video rounded-xl overflow-hidden bg-dark'}
    >
      <iframe
        src={getYouTubeEmbedUrl(id)}
        title={video.label || t('page.mediaPage.video.playerTitle')}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  )
}

export default YouTubePlayer
