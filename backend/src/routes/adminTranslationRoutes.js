// src/routes/adminTranslationRoutes.js
// Route ADMIN de la traduction automatique (/api/admin/translate, tâche 135). Protégée par authMiddleware, débit limité.

import express from 'express'
import authMiddleware from '../middlewares/authMiddleware.js'
import { translate } from '../controllers/translationController.js'

const router = express.Router()
router.use(authMiddleware)

// ── LIMITE DE DÉBIT ──────────────────────────────────────────────────────
// Protège le quota DeepL d'un clic répété ou d'un compte détourné : 20 demandes par minute et par compte.
// Mémoire du serveur seulement (un seul serveur, remis à zéro au redémarrage) : suffisant ici.
const WINDOW_MS = 60_000
const MAX_REQUESTS = 20
const hits = new Map()

const rateLimit = (req, res, next) => {
  const key = req.user?.id ?? req.ip
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter(t => now - t < WINDOW_MS)
  if (recent.length >= MAX_REQUESTS) {
    return res.status(429).json({
      error: true,
      message: 'Trop de demandes de traduction en peu de temps. Patientez une minute, puis réessayez.',
      status: 429,
    })
  }
  recent.push(now)
  hits.set(key, recent)
  next()
}

router.post('/', rateLimit, translate)

export default router
