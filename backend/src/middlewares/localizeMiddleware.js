// middlewares/localizeMiddleware.js
// Routes publiques : réponse dans la langue demandée (?lang=en), repli sur le français champ par champ (tâche 135).

import { langFromQuery, localizeContent } from '../utils/translation.js'

// Le contrôleur ne change pas : res.json est enveloppé pour transformer la réponse juste avant l'envoi.
export const localizeResponse = (req, res, next) => {
  const lang = langFromQuery(req.query.lang)
  const send = res.json.bind(res)
  res.json = (body) => send(res.statusCode < 400 ? localizeContent(body, lang) : body)
  next()
}

// Dashboard : contenus envoyés tels qu'enregistrés (français et anglais), avec l'indication
// « version anglaise complète » (`translated`) pour les listes. Aucun document n'est écarté.
export const markTranslated = (req, res, next) => {
  const send = res.json.bind(res)
  res.json = (body) => send(res.statusCode < 400 ? localizeContent(body, 'fr', { filterMedia: false }) : body)
  next()
}
