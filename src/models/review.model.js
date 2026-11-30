import mongoose from 'mongoose'
import { isValidRating } from '../utils/validation.js'

const reviewSchema = new mongoose.Schema(
  {
    tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tutor', required: [true, 'tutorId est obligatoire'] },
    studentName: { type: String, required: [true, 'studentName est obligatoire'], trim: true },
    rating: {
      type: Number,
      required: [true, 'rating est obligatoire'],
      validate: { validator: isValidRating, message: 'La note doit être un entier entre 1 et 5' }
    },
    comment: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
)

// Query helpers : Review.find().byTutor(id).minRating(4)
reviewSchema.query.byTutor = function (tutorId) {
  return tutorId ? this.where({ tutorId }) : this
}
reviewSchema.query.minRating = function (min) {
  return min !== undefined ? this.where({ rating: { $gte: Number(min) } }) : this
}

export default mongoose.model('Review', reviewSchema, 'reviews')
