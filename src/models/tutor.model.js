import mongoose from 'mongoose'

const tutorSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'name est obligatoire'], trim: true },
    subject: { type: String, required: [true, 'subject est obligatoire'], trim: true },
    city: { type: String, trim: true, default: '' },
    price: { type: Number, min: [0, 'price doit être positif'], default: 0 }
  },
  { timestamps: true, versionKey: false }
)

// Échappe les caractères spéciaux pour une recherche insensible à la casse
const exact = s => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')

// Query helpers : Tutor.find().byCity('paris').bySubject('Maths').maxPrice(30)
tutorSchema.query.byCity = function (city) {
  return city ? this.where({ city: exact(city) }) : this
}
tutorSchema.query.bySubject = function (subject) {
  return subject ? this.where({ subject: exact(subject) }) : this
}
tutorSchema.query.maxPrice = function (max) {
  return max !== undefined ? this.where({ price: { $lte: Number(max) } }) : this
}

// Middleware : quand un tuteur est supprimé, on supprime aussi ses créneaux et ses avis
tutorSchema.post('findOneAndDelete', async function (doc) {
  if (!doc) return
  await mongoose.model('Slot').deleteMany({ tutorId: doc._id })
  await mongoose.model('Review').deleteMany({ tutorId: doc._id })
})

export default mongoose.model('Tutor', tutorSchema, 'tutors')
