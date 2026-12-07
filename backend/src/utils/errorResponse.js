// errorResponse.js
// Construit la réponse JSON d'une erreur (utilisé par le gestionnaire d'erreurs de app.js).

// Message affiché à la place du vrai message pour une erreur serveur (500) en production
export const GENERIC_SERVER_ERROR = "Une erreur est survenue sur le serveur. Veuillez réessayer dans quelques instants."

// Retourne { status, body } au format commun { error, message, status, code? }.
// - Erreur de la demande (status < 500 : saisie invalide, introuvable, doublon...) :
//   message et code conservés, y compris en production — la personne doit savoir quoi corriger.
// - Erreur serveur (500) en production : message générique et pas de code,
//   pour ne jamais exposer de détail technique (requête SQL, chemin, code interne).
export const buildErrorResponse = (err, isProduction) => {
  const status = err.status || 500
  const hideDetails = isProduction && status >= 500

  const body = {
    error: true,
    message: hideDetails ? GENERIC_SERVER_ERROR : err.message,
    status,
  }
  if (err.code && !hideDetails) body.code = err.code

  return { status, body }
}
