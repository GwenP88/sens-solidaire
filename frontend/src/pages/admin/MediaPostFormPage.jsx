// ════════════════════════════════════════════════════════════════
// pages/admin/MediaPostFormPage.jsx
// Création / modification d'une publication « Médias & actualités ».
// Un seul formulaire pour tous les posts. Règle automatique :
//   - lien OU fichier renseigné → la carte l'ouvre (« Consulter → »)
//   - rien → la carte ouvre la page article (« Lire la suite → »),
//     le texte est alors obligatoire
// Adresse de page (slug) générée par le serveur, jamais visible ici.
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchAdminMediaPostById,
  createMediaPost,
  updateMediaPost,
  fetchMediaPostThemes,
  updateMediaPostMedia,
} from '../../services/api'
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import useAdminForm from '../../hooks/useAdminForm'
import YouTubeLinksField from '../../components/admin/YouTubeLinksField'
import { isYouTubeUrl } from '../../utils/youtube'
import { FormErrorBanner, FormSection, Field, FormActionBar, MonthYearField } from '../../components/admin/FormElements'
import { currentFirstOfMonth } from '../../utils/dates'
import RattachementField from '../../components/admin/RattachementField'
import EnglishVersionSection from '../../components/admin/EnglishVersionSection'

const CARD_SUMMARY_LENGTH = 300 // même valeur que le backend (mediaPostService.js)
const MAX_VIDEOS = 5            // même valeur que le backend (mediaPostController.js)

// Un fichier envoyé via le dashboard a une adresse de notre serveur ;
// un lien externe commence par http(s):// vers un autre site.
// Sert uniquement à remettre la valeur dans le bon champ en modification.
// ⚠️ À vérifier au premier test avec l'adresse réelle d'un fichier envoyé.
const isUploadedFile = (url) => url.startsWith('/') || url.includes('/uploads/')


const EMPTY_FORM = {
  title: '',
  theme: '',
  date: currentFirstOfMonth(),
  content: '',
  photos: [],  // [{ file_url, label, is_hero }] — photo principale (carte + 1re photo de la galerie de l'article) + autres photos
  videos: [],  // [{ file_url, label }] — vidéos YouTube du carrousel de l'article (tâche 123)
  url: '',     // lien vers un autre site
  file: [],    // [{ file_url, label }] — 1 fichier max (PDF, audio, vidéo)
  file_en: [], // même fichier en anglais, facultatif (tâche 135) — seulement à côté d'un fichier français
  author: '',
  source: '',
  show_homepage: false,
  rattachement: null, // FRANCE | SUISSE | COMMUN — mise en avant auprès des financeurs (172D)
  // Version anglaise (tâche 135)
  title_en: '',
  content_en: '',
}

// Champs du bloc « Version anglaise » : le texte seulement pour un article qui en a un
const englishFields = ({ withContent }) => [
  { name: 'title_en', source: 'title', label: 'Titre (anglais)' },
  ...(withContent ? [{ name: 'content_en', source: 'content', label: 'Texte (anglais)', multiline: true, rows: 8 }] : []),
]

function MediaPostFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const {
    formData, setFormData, fieldErrors, setField, handleChange, error, setError, showFormError, failValidation, clearFieldError,
  } = useAdminForm(EMPTY_FORM)
  const [themes, setThemes] = useState([])
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)

  // La carte ouvre-t-elle un lien / fichier ? (sinon : page article)
  const hasLink = Boolean(formData.url.trim()) || formData.file.length > 0

  // ── Chargement en modification ──
  useEffect(() => {
    if (!isEditing) return

    const load = async () => {
      try {
        const post = await fetchAdminMediaPostById(id)
        const link = post.external_url || ''
        const isFile = link && isUploadedFile(link)

        setFormData({
          title: post.title || '',
          theme: post.theme || '',
          // Mois et année seulement : un ancien article saisi au jour près est ramené au 1er du mois
          date: post.date ? `${post.date.slice(0, 7)}-01` : currentFirstOfMonth(),
          content: post.content || '',
          // Photo principale en 1er (marquée is_hero), puis les photos du carrousel
          photos: [
            ...(post.image_url ? [{ file_url: post.image_url, label: '', is_hero: true }] : []),
            ...(post.images || []).map(m => ({ file_url: m.file_url, label: m.label || '', label_en: m.label_en || '', is_hero: false })),
          ],
          videos: (post.videos || []).map(m => ({ file_url: m.file_url, label: m.label || '' })),
          url: link && !isFile ? link : '',
          file: isFile ? [{ file_url: link, label: '' }] : [],
          file_en: isFile && post.external_url_en ? [{ file_url: post.external_url_en, label: '' }] : [],
          author: post.author || '',
          source: post.source || '',
          show_homepage: Boolean(post.show_homepage),
          rattachement: post.rattachement,
          title_en: post.title_en || '',
          content_en: post.content_en || '',
        })
      } catch (err) {
        console.error('Erreur chargement :', err)
        setError("Impossible de charger cette publication. Rechargez la page ou réessayez plus tard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, isEditing, setFormData, setError])

  // ── Thèmes existants, triés à la française (« Événement » à sa place) ──
  useEffect(() => {
    fetchMediaPostThemes()
      .then(list => setThemes([...list].sort((a, b) => a.localeCompare(b, 'fr'))))
      .catch(console.error)
  }, [])

  // ── Validation (mêmes règles que le serveur) ──
  const validate = () => {
    const newErrors = {}
    const url = formData.url.trim()

    if (!formData.title.trim()) newErrors.title = "Le titre est obligatoire."
    if (!formData.theme.trim()) newErrors.theme = "Choisissez ou saisissez un thème."
    if (!formData.date)         newErrors.date = "La date est obligatoire."

    if (url && formData.file.length > 0) {
      newErrors.url = "Gardez soit un lien, soit un fichier, pas les deux."
    } else if (url && !/^https?:\/\//.test(url)) {
      newErrors.url = "L'adresse doit commencer par http:// ou https://"
    }

    if (hasLink && formData.photos.length > 1) {
      newErrors.photos = "Avec un lien ou un fichier, seule la photo de la carte est utilisée : gardez-en une seule."
    }
    // Lignes laissées vides : ignorées à l'enregistrement, pas une erreur
    const videos = formData.videos.filter(v => v.file_url.trim())
    if (videos.some(v => !isYouTubeUrl(v.file_url))) {
      newErrors.videos = "Un des liens n'est pas une vidéo YouTube : corrigez-le ou retirez-le."
    } else if (hasLink && videos.length > 0) {
      newErrors.videos = "Avec un lien ou un fichier, la carte n'ouvre pas de page article : les vidéos ne seraient pas visibles. Retirez-les, ou retirez le lien."
    }
    if (!formData.rattachement) newErrors.rattachement = "Cochez au moins un pays : France, Suisse ou les deux."
    if (!hasLink && !formData.content.trim()) {
      newErrors.content = "Ajoutez un texte, ou un lien / fichier à consulter."
    }
    return newErrors
  }

  // ── Envoi ──
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      failValidation(validationErrors)
      return
    }

    setSubmitting(true)
    try {
      // Photo principale = celle cochée, sinon la 1re ; les autres vont au carrousel
      const hero = formData.photos.find(p => p.is_hero) || formData.photos[0]
      const gallery = hasLink
        ? []
        : formData.photos.filter(p => p !== hero).map(({ file_url, label, label_en }) => ({ file_url, label, label_en: label_en || null }))

      const payload = {
        title: formData.title,
        theme: formData.theme,
        date: formData.date,
        content: formData.content,
        image_url: hero?.file_url || null,
        external_url: formData.url.trim() || formData.file[0]?.file_url || null,
        // Fichier anglais : seulement avec un fichier français (vide → le site anglais propose le français)
        external_url_en: (!formData.url.trim() && formData.file.length > 0 && formData.file_en[0]?.file_url) || '',
        author: formData.author,
        source: formData.source,
        show_homepage: formData.show_homepage,
        rattachement: formData.rattachement,
        title_en: formData.title_en,
        content_en: formData.content_en,
      }

      // On a besoin de l'id pour rattacher les photos : en création, c'est le serveur qui le donne
      const postId = isEditing
        ? Number(id)
        : (await createMediaPost(payload)).id
      if (isEditing) await updateMediaPost(postId, payload)

      // Photos et vidéos seulement pour une page article ; sinon on vide (elles ne seraient jamais visibles)
      const videos = hasLink
        ? []
        : formData.videos
          .filter(v => v.file_url.trim())
          .map(v => ({ file_url: v.file_url.trim(), label: v.label.trim() }))
      await updateMediaPostMedia(postId, gallery, videos)

      navigate('/admin/medias')
    } catch (err) {
      showFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <p className="text-dash-legend text-sm italic p-8">Chargement...</p>
  )

  return (
    <div className="max-w-3xl mx-auto py-10 pb-24">

      <button
        onClick={() => navigate('/admin/medias')}
        className="text-sm text-dash-legend hover:text-dash-action mb-1 flex items-center gap-1"
      >
        ← Retour aux médias
      </button>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-8">
        {isEditing ? 'Modifier la publication' : 'Ajouter une publication'}
      </h1>

      <FormErrorBanner message={error} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">

        <datalist id="theme-list">
          {themes.map(theme => <option key={theme} value={theme} />)}
        </datalist>

        {/* ── BLOC 1 : Informations ── */}
        <FormSection title="Informations">
          <Field
            label="Titre" name="title" value={formData.title} onChange={handleChange}
            required error={fieldErrors.title}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label="Thème" name="theme" value={formData.theme} onChange={handleChange}
              required list="theme-list" autoComplete="off" error={fieldErrors.theme}
              hint="choisissez dans la liste ou saisissez un nouveau thème"
            />
            <MonthYearField
              label="Date" name="date" value={formData.date} onChange={value => setField('date', value)}
              required error={fieldErrors.date}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <Field
              label="Source (facultatif)" name="source" value={formData.source} onChange={handleChange}
              hint="Nom du média, affiché sur la carte et la page de l'article"
            />
            <Field
              label="Auteur (facultatif)" name="author" value={formData.author} onChange={handleChange}
              hint="Nom de l'auteur, affiché sur la carte et la page de l'article"
            />
          </div>
        </FormSection>

        {/* ── BLOC 3 : Texte ── */}
        <FormSection title="Texte">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">
              Texte {!hasLink && <span className="text-red-500">*</span>}
            </label>
            <p className="text-xs text-dash-legend -mt-0.5">
              Les {CARD_SUMMARY_LENGTH} premiers caractères environ s'affichent sur la carte. Le texte complet s'ouvre au clic sur la carte.
            </p>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={8}
              className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-y ${
                fieldErrors.content ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
              }`}
            />
            {fieldErrors.content && <span className="text-xs text-red-500">{fieldErrors.content}</span>}
          </div>
        </FormSection>

        {/* ── BLOC 4 : Lien ou fichier ── */}
        <FormSection
          title="Lien ou fichier à consulter (facultatif)"
          description="Si vous ajoutez un lien ou un fichier, la carte l'ouvre directement. Sinon, elle ouvre l'article complet."
        >
          <Field
            label="Lien vers un autre site" name="url" value={formData.url} onChange={handleChange}
            error={fieldErrors.url}
            hint="ex. : https://www.francebleu.fr/..."
          />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-dash-text">Ou fichier depuis votre ordinateur</p>
            <AdminFileUpload
              value={formData.file}
              onChange={(file) => { setField('file', file); clearFieldError('url') }}
              accept="application/pdf,audio/mpeg,audio/mp4,audio/x-m4a,video/mp4,video/webm,.pdf,.mp3,.m4a,.mp4,.webm"
              maxFiles={1}
              showLabel={false}
              helperText="PDF, audio (mp3, m4a) ou vidéo courte (mp4) — 20 Mo maximum. Pour une vidéo plus longue, publiez-la sur YouTube et collez le lien ci-dessus."
            />
          </div>
          {formData.file.length > 0 && !formData.url.trim() && (
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-dash-text">Le même fichier en anglais (facultatif)</p>
              <AdminFileUpload
                value={formData.file_en}
                onChange={(file_en) => setField('file_en', file_en)}
                accept="application/pdf,audio/mpeg,audio/mp4,audio/x-m4a,video/mp4,video/webm,.pdf,.mp3,.m4a,.mp4,.webm"
                maxFiles={1}
                showLabel={false}
                helperText="Sans fichier anglais, le site anglais propose le fichier français (avec la mention « PDF in French » pour un PDF)."
              />
            </div>
          )}
        </FormSection>

        {/* ── BLOC : Photos — une seule zone, adaptée selon où mène la carte ── */}
        <FormSection
          title="Photos (facultatif)"
          description={hasLink
            ? "Une photo : elle illustre la carte. Sans photo, une illustration par défaut s'affiche."
            : "Jusqu'à 10 photos. La photo principale illustre la carte ; dans l'article, toutes les photos s'affichent en galerie, la principale en premier."}
        >
          <AdminFileUpload
            value={formData.photos}
            onChange={(photos) => setField('photos', photos)}
            accept="image/*"
            maxFiles={hasLink ? 1 : 10}
            imageType="hero"
            showLabel={true}
            showLabelEn={!hasLink}
            layout="grid"
            allowReorder={false}
            showHeroSelector={!hasLink && formData.photos.length > 1}
            error={fieldErrors.photos}
          />
          {fieldErrors.photos && <span className="text-xs text-red-500">{fieldErrors.photos}</span>}
        </FormSection>

        {/* ── BLOC : Vidéos YouTube — affichées dans le carrousel de l'article (tâche 123) ── */}
        <FormSection
          title="Vidéos YouTube (facultatif)"
          description={hasLink
            ? "Les vidéos s'affichent sur la page de l'article. Cette publication ouvre un lien ou un fichier : retirez-le pour pouvoir ajouter des vidéos."
            : `Jusqu'à ${MAX_VIDEOS} vidéos, affichées avec les photos dans le carrousel de l'article. Publiez d'abord la vidéo sur YouTube, puis collez son lien ici.`}
        >
          <YouTubeLinksField
            value={formData.videos}
            onChange={(videos) => setField('videos', videos)}
            max={MAX_VIDEOS}
            error={fieldErrors.videos}
            disabled={hasLink}
          />
        </FormSection>

        {/* ── BLOC 6 : Pays concerné (mise en avant auprès des financeurs) ── */}
        <FormSection
          title={<>Pays concerné <span className="text-red-500">*</span></>}
          description="Pour quel pays cette publication est-elle mise en avant auprès des financeurs ? Cochez les deux si elle concerne la France et la Suisse."
        >
          <RattachementField
            value={formData.rattachement}
            onChange={(value) => setField('rattachement', value)}
            error={fieldErrors.rattachement}
          />
        </FormSection>

        {/* ── BLOC 7 : Mise en avant ── */}
        <FormSection title="Mise en avant">
          <label className="flex items-center gap-2 text-sm text-dash-text cursor-pointer">
            <input
              type="checkbox"
              checked={formData.show_homepage}
              onChange={(e) => setField('show_homepage', e.target.checked)}
              className="w-4 h-4 accent-dash-action"
            />
            Afficher sur la page d'accueil
          </label>
        </FormSection>

        {/* ── Version anglaise (tâche 135) ── */}
        <EnglishVersionSection
          fields={englishFields({ withContent: !hasLink || Boolean(formData.content.trim()) })}
          values={formData}
          onChange={handleChange}
        />

        {/* ── Actions — barre collante en bas de l'écran ── */}
        <FormActionBar
          onCancel={() => navigate('/admin/medias')}
          submitting={submitting}
          submitLabel={isEditing ? 'Enregistrer les modifications' : 'Créer la publication'}
        />

      </form>
    </div>
  )
}

export default MediaPostFormPage