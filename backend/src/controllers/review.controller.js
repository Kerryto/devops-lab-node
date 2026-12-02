import Review from '../models/review.model.js'
import Tutor from '../models/tutor.model.js'
import { httpError, missingFields, isValidRating } from '../utils/validation.js'
import { findByIdOr404, checkIdFilter, applyFields } from './helpers.js'

const RATING_MSG = 'La note doit être un entier entre 1 et 5'

// GET /api/reviews?tutorId=...&minRating=4
export async function listReviews (req, res, next) {
  try {
    const { minRating } = req.query
    if (minRating !== undefined && Number.isNaN(Number(minRating))) throw httpError(400, 'minRating doit être un nombre')
    const reviews = await Review.find()
      .byTutor(checkIdFilter(req.query.tutorId, 'tutorId'))
      .minRating(minRating)
      .sort({ createdAt: 1 })
      .lean()
    res.status(200).json(reviews)
  } catch (err) { next(err) }
}

export async function getReview (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Review, req.params.id, 'Avis'))
  } catch (err) { next(err) }
}

export async function createReview (req, res, next) {
  try {
    const missing = missingFields(req.body, ['tutorId', 'studentName', 'rating'])
    if (missing.length) throw httpError(400, `Champs requis manquants : ${missing.join(', ')}`)
    if (!isValidRating(req.body.rating)) throw httpError(400, RATING_MSG)
    await findByIdOr404(Tutor, req.body.tutorId, 'Tuteur')
    const review = await Review.create(applyFields({}, req.body, ['tutorId', 'studentName', 'rating', 'comment']))
    res.status(201).json(review)
  } catch (err) { next(err) }
}

export async function updateReview (req, res, next) {
  try {
    const review = await findByIdOr404(Review, req.params.id, 'Avis')
    if (req.body.rating !== undefined && !isValidRating(req.body.rating)) throw httpError(400, RATING_MSG)
    applyFields(review, req.body, ['studentName', 'rating', 'comment'])
    res.status(200).json(await review.save())
  } catch (err) { next(err) }
}

export async function deleteReview (req, res, next) {
  try {
    const review = await findByIdOr404(Review, req.params.id, 'Avis')
    await review.deleteOne()
    res.status(204).end()
  } catch (err) { next(err) }
}
