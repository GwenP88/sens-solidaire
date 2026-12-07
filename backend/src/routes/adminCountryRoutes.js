// src/routes/adminCountryRoutes.js
// Route ADMIN de la liste des pays (/api/admin/countries), proposée dans les formulaires du dashboard. Protégée par authMiddleware.

import express from 'express'
import authMiddleware from '../middlewares/authMiddleware.js'
import { getCountries } from '../controllers/countryController.js'

const router = express.Router()
router.use(authMiddleware)

router.get('/', getCountries)

export default router