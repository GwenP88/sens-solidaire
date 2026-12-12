// src/controllers/mediaController.js
// Gestion des médias liés à une mission — route admin protégée

import { upsertMedia, syncGalleryImages, hasMedia } from '../services/mediaService.js'

// ── UPDATE MISSION MEDIA ──────────────────────────────────────
// PUT /api/admin/missions/:id/media
// Body : { images?: [{ file_url, label?, label_en?, force_display? }],
//          pdf?: { file_url, label, label_en? } | null,      guide du volontaire en français
//          pdf_en?: { file_url, label, label_en? } | null }  guide en anglais, facultatif (tâche 135)
// images, pdf et pdf_en sont optionnels et indépendants — absent =
// on ne touche pas. MissionFormPage n'envoie que pdf, la page Galerie
// n'enverra que images.
export const updateMissionMedia = async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: true, message: "Id invalide" })
    }

    const { images, pdf, pdf_en } = req.body

    // Règle des documents de l'association (tâche 135) : le guide français est la référence,
    // le guide anglais facultatif s'ajoute à un guide français existant.
    const frenchGuide = pdf !== undefined ? Boolean(pdf?.file_url) : await hasMedia('mission', id, 'pdf', 'fr')
    if (pdf_en?.file_url && !frenchGuide) {
      return res.status(400).json({ error: true, message: "Ajoutez d'abord le guide en français, puis sa version anglaise." })
    }

    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({ error: true, message: "images doit être un tableau" })
      }
      await syncGalleryImages('mission', id, images)
    }

    if (pdf !== undefined) {
      if (pdf && pdf.file_url) {
        await upsertMedia('mission', id, 'pdf', [{ file_url: pdf.file_url, label: pdf.label || 'Guide du volontaire', label_en: pdf.label_en }])
      } else {
        // Guide français retiré : sa version anglaise part avec lui
        await upsertMedia('mission', id, 'pdf', [])
        await upsertMedia('mission', id, 'pdf', [], 'en')
      }
    }

    // Guide anglais : enregistré avec lang 'en', ne touche jamais au guide français (et inversement)
    if (pdf_en !== undefined) {
      if (pdf_en && pdf_en.file_url) {
        await upsertMedia('mission', id, 'pdf', [{ file_url: pdf_en.file_url, label: pdf_en.label || 'Guide du volontaire', label_en: pdf_en.label_en }], 'en')
      } else {
        await upsertMedia('mission', id, 'pdf', [], 'en')
      }
    }

    return res.status(200).json({ success: true })

  } catch (error) {
    next(error)
  }
}