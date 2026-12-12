// YouTubeModal.jsx
// Lecteur YouTube dans une modale (tâche 123) — youtube-nocookie, chargé uniquement à l'ouverture ; format portrait (Shorts) ou paysage préservé.

import Modal from '../ui/Modal'
import YouTubePlayer from './YouTubePlayer'
import { getYouTubeId } from '../../utils/youtube'

// ── Langue (tâche 135) : textes dans i18n/pages/mediaPage.js
import useTranslation from '../../i18n/useTranslation'

// Props :
//   video   : { file_url, label } ou null (modale fermée)
//   onClose : ferme la modale — l'iframe est retirée du DOM, la vidéo s'arrête
function YouTubeModal({ video, onClose }) {
  const { t } = useTranslation()
  const id = video ? getYouTubeId(video.file_url) : null

  return (
    <Modal isOpen={Boolean(id)} onClose={onClose} title={video?.label || t('page.mediaPage.video.modalTitle')}>
      {id && <YouTubePlayer video={video} />}
    </Modal>
  )
}

export default YouTubeModal
