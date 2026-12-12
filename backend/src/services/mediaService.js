// src/services/mediaService.js
// Gestion des médias liés à une entité (mission, location, field_action...)
// Pattern : remplacement complet par type — deleteMany + createMany

import prisma from '../config/db.js'
import { englishFields, contentLanguage } from '../utils/translation.js'

// ── VERSION ANGLAISE (tâche 135) ──────────────────────────────
// label_en : légende ou texte de bouton anglais (vide → repli sur le français).
// lang : langue d'un document, 'fr' par défaut, 'en' = document anglais (PDF).
const englishLabel = (item) => englishFields(item, ['label_en']).label_en ?? null

// ── UPSERT MEDIA ──────────────────────────────────────────────
// Remplace tous les médias d'un type donné pour une entité.
// Paramètres :
//   entityType (string) — ex: 'mission'
//   entityId   (number) — id de l'entité parente
//   fileType   (string) — 'image' | 'pdf'
//   urls       (array)  — [{ file_url, label?, label_en?, file_url_en? }] — file_url_en : document anglais
//                         d'un bouton Éducation (vide → document français)
//   lang       (string) — 'fr' (défaut) | 'en' : seuls les médias de cette langue sont remplacés,
//                         le PDF anglais et le PDF français s'enregistrent indépendamment
export const upsertMedia = async (entityType, entityId, fileType, urls, lang = 'fr') => {
  const language = contentLanguage(lang)
  await prisma.media.deleteMany({
    where: { entity_type: entityType, entity_id: entityId, file_type: fileType, lang: language }
  })

  if (urls.length === 0) return

  await prisma.media.createMany({
    data: urls.map((item, index) => ({
      entity_type:   entityType,
      entity_id:     entityId,
      file_url:      item.file_url,
      file_type:     fileType,
      label:         item.label || null,
      label_en:      englishLabel(item),
      file_url_en:   englishFields(item, ['file_url_en']).file_url_en ?? null,
      lang:          language,
      display_order: index + 1,
      force_display: item.force_display || false,
    }))
  })
}

// ── DOCUMENT PRÉSENT ? ──────────────────────────────────────────────────────
// Un document anglais ne s'ajoute qu'à un document français existant (tâche 135) :
// vrai si l'entité a déjà un média de ce type dans cette langue.
export const hasMedia = async (entityType, entityId, fileType, lang = 'fr') =>
  (await prisma.media.count({
    where: { entity_type: entityType, entity_id: entityId, file_type: fileType, lang: contentLanguage(lang) },
  })) > 0

// ── SYNC GALLERY IMAGES ─────────────────────────────────────────────────────
// Contrairement à upsertMedia (tout supprimer/recréer), celle-ci PRÉSERVE les
// photos déjà en base — indispensable pour que le tri "les plus récentes"
// garde un sens dans le temps. Les photos déjà présentes gardent leur
// created_at d'origine ; seules les nouvelles sont créées, seules celles
// retirées sont supprimées.
// fileType : 'image' (défaut, tous les appels existants) | 'youtube' (vidéos d'un article, tâche 123)
export const syncGalleryImages = async (entityType, entityId, items, fileType = 'image') => {
  const existing = await prisma.media.findMany({
    where: { entity_type: entityType, entity_id: entityId, file_type: fileType },
  })

  const incomingUrls = new Set(items.map(i => i.file_url))
  const existingByUrl = new Map(existing.map(m => [m.file_url, m]))

  // Supprime celles qui ne sont plus dans la liste envoyée
  const toDelete = existing.filter(m => !incomingUrls.has(m.file_url))
  if (toDelete.length > 0) {
    await prisma.media.deleteMany({ where: { id: { in: toDelete.map(m => m.id) } } })
  }

  // Met à jour celles qui existent déjà (label, force_display — jamais created_at)
  // et crée celles qui sont vraiment nouvelles
  for (const item of items) {
    const match = existingByUrl.get(item.file_url)
    if (match) {
      await prisma.media.update({
        where: { id: match.id },
        data: {
          label: item.label || null,
          // Légende anglaise et langue : modifiées seulement si envoyées (ancien formulaire → inchangées)
          ...englishFields(item, ['label_en']),
          ...('lang' in item ? { lang: contentLanguage(item.lang) } : {}),
          force_display: item.force_display || false,
        },
      })
    } else {
      await prisma.media.create({
        data: {
          entity_type: entityType,
          entity_id: entityId,
          file_url: item.file_url,
          file_type: fileType,
          label: item.label || null,
          label_en: englishLabel(item),
          lang: contentLanguage(item.lang),
          force_display: item.force_display || false,
          display_order: 0, // plus utilisé pour le tri galerie — voir created_at
        },
      })
    }
  }
}

// ── FIND TYPE GALLERY ────────────────────────────────────────────────────
// Galerie générique par type (Groupe jeunes, Congé solidaire...) — pas de
// mission derrière, juste entity_type = le type, entity_id = 0 fixe.
// Mêmes règles que pour une mission : forcées + plus récentes, plafonné à 10.
export const findTypeGallery = async (type, limit = 10) => {
  const allMedia = await prisma.media.findMany({
    where: { entity_type: type, entity_id: 0, file_type: 'image' },
    orderBy: { created_at: 'desc' },
  })

  const forced = allMedia.filter(m => m.force_display)
  const recent = allMedia.filter(m => !m.force_display)
  const remainingSlots = Math.max(0, limit - forced.length)

  return [...forced, ...recent.slice(0, remainingSlots)]
}
