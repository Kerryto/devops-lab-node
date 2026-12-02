// Routes /api/subjects : uniquement le lien URL → fonction du contrôleur (aucune logique ici)
import express from 'express'
import {
  listSubjects,
  getSubject,
  createSubject,
  updateSubject,
  deleteSubject
} from '../controllers/subject.controller.js'

const router = express.Router()

router.get('/', listSubjects)
router.get('/:id', getSubject)
router.post('/', createSubject)
router.put('/:id', updateSubject)
router.delete('/:id', deleteSubject)

export default router
