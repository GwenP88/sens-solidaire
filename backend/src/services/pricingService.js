// src/services/pricingService.js
// Gestion des tarifs liés à une mission (MissionPricing)
// Pattern : remplacement complet — deleteMany + createMany

import prisma from '../config/db.js'
import { englishFields } from '../utils/translation.js'

// ── UPSERT PRICING ────────────────────────────────────────────
// Remplace toutes les lignes de tarif d'une mission.
// Paramètres :
//   missionId (number) — id de la mission parente
//   lines (array)      — [{ duration_label, duration_label_en?, price }]
// Retourne : les nouvelles lignes créées
export const upsertPricing = async (missionId, lines) => {
  // Supprime toutes les lignes existantes pour cette mission
  await prisma.missionPricing.deleteMany({
    where: { mission_id: missionId }
  })

  // Recrée les lignes avec display_order automatique
  const created = await prisma.missionPricing.createMany({
    data: lines.map((line, index) => ({
      mission_id:     missionId,
      duration_label: line.duration_label,
      // Libellé anglais facultatif (tâche 135) : absent ou vide → null, repli sur le français
      duration_label_en: englishFields(line, ['duration_label_en']).duration_label_en ?? null,
      price:          Number(line.price) || 0,
      display_order:  index + 1,
    }))
  })

  return created
}