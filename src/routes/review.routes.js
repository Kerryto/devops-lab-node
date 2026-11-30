// Routes /api/reviews : uniquement le lien URL → fonction du contrôleur (aucune logique ici)
import express from 'express'
import {
  listReviews,
  getReview,
  createReview,
  updateReview,
  deleteReview
} from '../controllers/review.controller.js'

const router = express.Router()

router.get('/', listReviews)
router.get('/:id', getReview)
router.post('/', createReview)
router.put('/:id', updateReview)
router.delete('/:id', deleteReview)

export default router
