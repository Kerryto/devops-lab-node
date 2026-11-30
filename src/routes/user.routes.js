// Routes /api/users : uniquement le lien URL → fonction du contrôleur (aucune logique ici)
import express from 'express'
import {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser
} from '../controllers/user.controller.js'

const router = express.Router()

router.get('/', listUsers)
router.get('/:id', getUser)
router.post('/', createUser)
router.put('/:id', updateUser)
router.delete('/:id', deleteUser)

export default router
