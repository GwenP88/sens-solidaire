// services/api/contact.js
// Formulaire de contact — envoi du message d'un visiteur (public, sans authentification).

import { API_URL, NETWORK_ERROR_MESSAGE } from './client.js'

// ═══ PUBLIC — sans authentification (site vitrine) ═══════════════════════

// ── CONTACT ──────────────────────────────────────────────────────────────
// Envoie le message du formulaire de contact. Le backend le transmet par e-mail (Resend).
// data : { prenom, nom, email, sujet, message, rgpd }
export const sendContactMessage = async (data) => {
  let response
  try {
    response = await fetch(`${API_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch (err) {
    // Serveur injoignable ou pas de connexion : message compréhensible au lieu du message brut du navigateur
    throw new Error(NETWORK_ERROR_MESSAGE, { cause: err })
  }

  if (!response.ok) {
    // On reprend le message du serveur s'il y en a un, sinon un message générique.
    // contactController renvoie pour l'instant { error: "..." } au lieu du format commun
    // { error, message, status } : on lit les deux (harmonisation prévue, tâche 191)
    const body = await response.json().catch(() => ({}))
    throw new Error(body.message || body.error || "L'envoi du message a échoué. Veuillez réessayer.")
  }

  return await response.json()
}
