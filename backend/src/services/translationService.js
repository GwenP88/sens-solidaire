// services/translationService.js
// Proposition de traduction français → anglais britannique par DeepL (tâche 135), appelée seulement depuis le dashboard.

// ── RÉGLAGES ─────────────────────────────────────────────────────────────
// Clé dans backend/.env (DEEPL_API_KEY), jamais envoyée au navigateur. Une clé de l'offre gratuite
// se termine par « :fx » et utilise une autre adresse que l'offre payante.

export const MAX_TEXTS = 50            // limite de DeepL par requête
export const MAX_CHARACTERS = 30000    // une fiche complète tient largement dedans

const endpointFor = (key) => (key.endsWith(':fx')
  ? 'https://api-free.deepl.com/v2/translate'
  : 'https://api.deepl.com/v2/translate')

// Erreur avec un message pour la cliente (vouvoiement, sans vocabulaire technique) et un statut HTTP.
const translationError = (status, message) => Object.assign(new Error(message), { status })

export const MESSAGES = {
  notConfigured: "La traduction automatique n'est pas encore activée. Vous pouvez saisir la version anglaise vous-même.",
  quota: "Le quota de traduction automatique du mois est atteint. Vous pouvez saisir la version anglaise vous-même, ou réessayer le mois prochain.",
  busy: 'Le service de traduction est très sollicité. Patientez une minute, puis réessayez.',
  unavailable: 'Le service de traduction ne répond pas. Réessayez dans quelques minutes, ou saisissez la version anglaise vous-même.',
  tooLong: 'Le texte à traduire est trop long. Traduisez les champs en plusieurs fois.',
  empty: "Aucun texte français à traduire : remplissez d'abord la version française.",
}

// ── TRADUCTION ───────────────────────────────────────────────────────────
// texts : liste de textes français (lignes vides, puces « - » et repère « --- » conservés grâce à
// preserve_formatting). Renvoie la liste des propositions, dans le même ordre. Rien n'est enregistré.
export const translateToEnglish = async (texts, { apiKey = process.env.DEEPL_API_KEY } = {}) => {
  if (!apiKey) throw translationError(503, MESSAGES.notConfigured)

  let response
  try {
    response = await fetch(endpointFor(apiKey), {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: texts,
        source_lang: 'FR',
        target_lang: 'EN-GB',
        preserve_formatting: true,
      }),
    })
  } catch (err) {
    throw Object.assign(translationError(503, MESSAGES.unavailable), { cause: err })
  }

  // Codes documentés par DeepL : 456 quota épuisé, 429 trop de requêtes, 403 clé refusée
  if (response.status === 456) throw translationError(503, MESSAGES.quota)
  if (response.status === 429) throw translationError(503, MESSAGES.busy)
  if (response.status === 413) throw translationError(400, MESSAGES.tooLong)
  if (!response.ok) {
    // Clé refusée ou autre panne : détail dans les journaux du serveur, message simple pour la cliente
    console.error(`[DEEPL] Réponse ${response.status}`)
    throw translationError(503, MESSAGES.unavailable)
  }

  const data = await response.json()
  const translations = (data.translations ?? []).map(t => t.text)
  if (translations.length !== texts.length) throw translationError(503, MESSAGES.unavailable)
  return translations
}
