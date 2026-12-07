// src/routes/adminDelegationRoutes.js
// Routes ADMIN des délégations (/api/admin/delegations) : détail, création, modification (liste et suppression : tâche 184). Protégées par authMiddleware.

import express from 'express'
import authMiddleware from '../middlewares/authMiddleware.js'
import {
  getDelegationByIdAdmin, createDelegation, updateDelegation,
} from '../controllers/delegationController.js'

const router = express.Router()
router.use(authMiddleware)

router.get('/:id', getDelegationByIdAdmin)
router.post('/', createDelegation)
router.patch('/:id', updateDelegation)

export default router