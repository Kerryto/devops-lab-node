import mongoose from 'mongoose'
import { ROLES } from '../utils/validation.js'

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'firstName est obligatoire'], trim: true },
    lastName: { type: String, required: [true, 'lastName est obligatoire'], trim: true },
    email: {
      type: String,
      required: [true, 'email est obligatoire'],
      unique: true, // index unique → doublon = erreur 11000 → 409
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'email invalide']
    },
    role: { type: String, enum: { values: ROLES, message: 'role invalide' }, default: 'STUDENT' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, versionKey: false }
)

// Middleware : avant chaque save, on met une majuscule au prénom et au nom
const capitalize = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
userSchema.pre('save', function () {
  if (this.isModified('firstName')) this.firstName = capitalize(this.firstName)
  if (this.isModified('lastName')) this.lastName = capitalize(this.lastName)
})

// Query helpers : User.find().byRole('TUTOR').active()
userSchema.query.byRole = function (role) {
  return role ? this.where({ role }) : this
}
userSchema.query.active = function () {
  return this.where({ isActive: true })
}

export default mongoose.model('User', userSchema, 'users')
