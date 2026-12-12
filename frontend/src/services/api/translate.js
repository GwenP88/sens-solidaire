// services/api/translate.js
// Traduction automatique du dashboard (tâche 135) : proposition DeepL, à relire avant d'enregistrer.

import { API_URL, authFetch } from './client.js'

// ═══ ADMIN — protégé par JWT via authFetch (dashboard) ═════════════════════

// Envoie des textes français, reçoit les propositions anglaises dans le même ordre.
// Rien n'est enregistré : les propositions remplissent seulement le formulaire.
export const translateTexts = async (texts) => {
  const response = await authFetch(`${API_URL}/admin/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || "La traduction automatique a échoué. Réessayez, ou saisissez la version anglaise vous-même.")
  }
  return data.translations
}
