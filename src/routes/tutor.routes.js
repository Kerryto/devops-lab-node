// Routes /api/tutors : uniquement le lien URL → fonction du contrôleur (aucune logique ici)
import express from 'express'
import {
  listTutors,
  getTutor,
  createTutor,
  updateTutor,
  deleteTutor
} from '../controllers/tutor.controller.js'

const router = express.Router()

router.get('/', listTutors)
router.get('/:id', getTutor)
router.post('/', createTutor)
router.put('/:id', updateTutor)
router.delete('/:id', deleteTutor)

export default router
