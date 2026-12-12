// sitemapRoutes.js
// Route publique — plan du site (/sitemap.xml, à la racine du domaine : adresse annoncée dans robots.txt)

import { Router } from 'express'
import { getSitemapController } from '../controllers/sitemapController.js'

const router = Router()
router.get('/', getSitemapController)

export default router
