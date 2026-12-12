// mediaPostController.js
// Contrôleur — médias & actualités

import {
  getAllMediaPosts, getMediaPostBySlug, getThemes,
  findAllForAdmin, findById, create, update, toggleActive, hardDelete,
} from '../services/mediaPostService.js'
import { isFilled } from '../utils/validation.js'
import { isValidRattachement, isValidPagePays, PAGE_PAYS_ERROR } from '../utils/rattachement.js'
import { syncGalleryImages } from '../services/mediaService.js'
import { isYouTubeUrl } from '../utils/youtube.js'

// Nombre maximum de vidéos YouTube dans le carrousel d'un article
const MAX_VIDEOS = 5

// ── VALIDATION ─────────────────────────────────────────────────────────────
// partial = true pour une modification (PATCH) : on ne vérifie que les champs
// envoyés, mais un champ envoyé vide ou invalide est refusé.
const validateMediaPost = (body, { partial = false } = {}) => {
  const isChecked = (field) => !partial || field in body

  if (isChecked('title') && !isFilled(body.title)) return "Le titre est obligatoire."
  if (isChecked('theme') && !isFilled(body.theme)) return "Choisissez ou saisissez un thème."
  if (isChecked('date')) {
    if (!isFilled(body.date))                 return "La date est obligatoire."
    if (isNaN(new Date(body.date).getTime())) return "Indiquez une date valide."
  }
  // Sans lien ni fichier, la carte mène à la page article : il faut un texte.
  // En PATCH, on ne contrôle que si les deux champs sont envoyés (le formulaire
  // envoie toujours le formulaire complet).
  if ((!partial || ('content' in body && 'external_url' in body))
      && !isFilled(body.external_url) && !isFilled(body.content)) {
    return "Ajoutez un texte, ou un lien / fichier à consulter."
  }
  // Version anglaise du document : seulement à côté d'un document français (même publication)
  if ('external_url_en' in body && isFilled(body.external_url_en)
      && ('external_url' in body ? !isFilled(body.external_url) : !partial)) {
    return "Ajoutez d'abord le document ou le lien en français, puis sa version anglaise."
  }
  if (!isValidRattachement(body.rattachement)) return "Le pays concerné est invalide. Cochez France, Suisse ou les deux."
  return null
}

// ── GET (PUBLIC) ────────────────────────────────────────────────────────────
// GET /api/media-posts?rattachement=FRANCE|SUISSE (facultatif)
export const getMediaPosts = async (req, res) => {
  try {
    const { rattachement } = req.query
    if (rattachement !== undefined && !isValidPagePays(rattachement)) {
      return res.status(400).json({ error: true, message: PAGE_PAYS_ERROR })
    }
    const posts = await getAllMediaPosts(rattachement || null)
    res.json(posts)
  } catch (err) {
    console.error('[ERROR]', err.message)
    res.status(500).json({ error: 'Erreur serveur' })
  }
}

export const getMediaPostBySlugController = async (req, res) => {
  try {
    const post = await getMediaPostBySlug(req.params.slug)
    if (!post) return res.status(404).json({ error: 'Article introuvable' })
    res.json(post)
  } catch (err) {
    console.error('[ERROR]', err.message)
    res.status(500).json({ error: 'Erreur serveur' })
  }
}

// GET /api/media-posts/themes — suggestions du formulaire (et futurs filtres)
export const getMediaPostThemes = async (req, res, next) => {
  try {
    const themes = await getThemes()
    return res.status(200).json(themes)
  } catch (error) {
    next(error)
  }
}

// ── GET ALL (ADMIN) ─────────────────────────────────────────────────────────
// GET /api/admin/media-posts
export const getAllMediaPostsAdmin = async (req, res, next) => {
  try {
    const posts = await findAllForAdmin()
    return res.status(200).json({ posts })
  } catch (error) {
    next(error)
  }
}

// ── GET BY ID (ADMIN) ───────────────────────────────────────────────────────
// GET /api/admin/media-posts/:id
export const getMediaPostByIdAdmin = async (req, res, next) => {
  try {
    const post = await findById(Number(req.params.id))
    if (!post) return res.status(404).json({ error: true, message: "Publication introuvable." })
    return res.status(200).json({ post })
  } catch (error) {
    next(error)
  }
}

// ── CREATE (ADMIN) ──────────────────────────────────────────────────────────
// POST /api/admin/media-posts
export const createMediaPost = async (req, res, next) => {
  try {
    const validationError = validateMediaPost(req.body)
    if (validationError) {
      return res.status(400).json({ error: true, message: validationError })
    }
    const post = await create(req.body)
    return res.status(201).json({ post })
  } catch (error) {
    next(error)
  }
}

// ── UPDATE (ADMIN) ──────────────────────────────────────────────────────────
// PATCH /api/admin/media-posts/:id
export const updateMediaPost = async (req, res, next) => {
  try {
    const validationError = validateMediaPost(req.body, { partial: true })
    if (validationError) {
      return res.status(400).json({ error: true, message: validationError })
    }
    const post = await update(Number(req.params.id), req.body)
    return res.status(200).json({ post })
  } catch (error) {
    next(error)
  }
}

// ── PHOTOS DE L'ARTICLE (ADMIN) ─────────────────────────────────────────────
// PUT /api/admin/media-posts/:id/media — même principe que les lieux
// Body : { images: [{ file_url, label }], videos?: [{ file_url, label }] }
// videos est facultatif : absent → les vidéos déjà enregistrées ne sont pas touchées
export const updateMediaPostMedia = async (req, res, next) => {
  try {
    const { images, videos } = req.body
    if (!Array.isArray(images)) {
      return res.status(400).json({ error: true, message: "La liste des photos est invalide." })
    }
    if (videos !== undefined) {
      if (!Array.isArray(videos)) {
        return res.status(400).json({ error: true, message: "La liste des vidéos est invalide." })
      }
      if (videos.length > MAX_VIDEOS) {
        return res.status(400).json({ error: true, message: `Ajoutez au maximum ${MAX_VIDEOS} vidéos.` })
      }
      // Seuls de vrais liens YouTube sont acceptés : ils sont affichés dans un lecteur intégré
      if (videos.some(v => !isYouTubeUrl(v?.file_url))) {
        return res.status(400).json({ error: true, message: "Un des liens n'est pas une vidéo YouTube. Copiez l'adresse depuis le bouton « Partager » de YouTube." })
      }
    }
    await syncGalleryImages('media_post', Number(req.params.id), images)
    if (videos !== undefined) {
      await syncGalleryImages('media_post', Number(req.params.id), videos, 'youtube')
    }
    return res.status(200).json({ success: true })
  } catch (error) {
    next(error)
  }
}

// ── TOGGLE ACTIVE (ADMIN) — pause/reprise ───────────────────────────────────
// PATCH /api/admin/media-posts/:id/toggle
export const toggleMediaPostActive = async (req, res, next) => {
  try {
    const post = await toggleActive(Number(req.params.id), req.body.is_active)
    return res.status(200).json({ post })
  } catch (error) {
    next(error)
  }
}

// ── HARD DELETE (ADMIN) ─────────────────────────────────────────────────────
// DELETE /api/admin/media-posts/:id
export const hardDeleteMediaPost = async (req, res, next) => {
  try {
    await hardDelete(Number(req.params.id))
    return res.status(200).json({ success: true })
  } catch (error) {
    next(error)
  }
}