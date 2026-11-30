// Routes /api/appointments : uniquement le lien URL → fonction du contrôleur (aucune logique ici)
import express from 'express'
import {
  listAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment
} from '../controllers/appointment.controller.js'

const router = express.Router()

router.get('/', listAppointments)
router.get('/:id', getAppointment)
router.post('/', createAppointment)
router.put('/:id', updateAppointment)
router.delete('/:id', deleteAppointment)

export default router
