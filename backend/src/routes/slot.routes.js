// Routes /api/slots : uniquement le lien URL → fonction du contrôleur (aucune logique ici)
import express from 'express'
import {
  listSlots,
  getSlot,
  createSlot,
  updateSlot,
  deleteSlot
} from '../controllers/slot.controller.js'

const router = express.Router()

router.get('/', listSlots)
router.get('/:id', getSlot)
router.post('/', createSlot)
router.put('/:id', updateSlot)
router.delete('/:id', deleteSlot)

export default router
