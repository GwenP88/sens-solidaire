// src/routes/galleryRoutes.js
// Route PUBLIQUE de la galerie d'un type de mission (/api/gallery/:type), lecture seule.

import express from 'express'
import { getTypeGallery } from '../controllers/galleryController.js'

const router = express.Router()
router.get('/:type', getTypeGallery)

export default router