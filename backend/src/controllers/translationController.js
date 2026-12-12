// controllers/translationController.js
// POST /api/admin/translate : contrôle des textes reçus, puis proposition DeepL renvoyée au dashboard (rien n'est enregistré).

import { translateToEnglish, MAX_TEXTS, MAX_CHARACTERS, MESSAGES } from '../services/translationService.js'

// Corps attendu : { texts: ["texte français", …] } → réponse { translations: ["English text", …] }
export const translate = async (req, res, next) => {
  try {
    const { texts } = req.body ?? {}

    if (!Array.isArray(texts) || texts.length === 0 || texts.some(t => typeof t !== 'string')) {
      return res.status(400).json({ error: true, message: MESSAGES.empty, status: 400 })
    }
    if (texts.every(t => t.trim() === '')) {
      return res.status(400).json({ error: true, message: MESSAGES.empty, status: 400 })
    }
    const characters = texts.reduce((sum, t) => sum + t.length, 0)
    if (texts.length > MAX_TEXTS || characters > MAX_CHARACTERS) {
      return res.status(400).json({ error: true, message: MESSAGES.tooLong, status: 400 })
    }

    // Les textes vides ne sont pas envoyés (aucun caractère décompté) : ils restent vides
    const toSend = texts.map((t, i) => ({ t, i })).filter(({ t }) => t.trim() !== '')
    const proposals = await translateToEnglish(toSend.map(({ t }) => t))
    const translations = texts.map(() => '')
    toSend.forEach(({ i }, k) => { translations[i] = proposals[k] })

    res.status(200).json({ translations })
  } catch (error) {
    // Message déjà rédigé pour la cliente (service de traduction) : renvoyé tel quel
    if (error.status && Object.values(MESSAGES).includes(error.message)) {
      return res.status(error.status).json({ error: true, message: error.message, status: error.status })
    }
    next(error)
  }
}
