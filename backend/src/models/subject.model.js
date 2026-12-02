import mongoose from 'mongoose'
import { LEVELS, isValidLevels } from '../utils/validation.js'

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'name est obligatoire'], unique: true, trim: true },
    levels: {
      type: [{ type: String, enum: LEVELS }],
      validate: { validator: isValidLevels, message: `levels doit contenir au moins un niveau parmi ${LEVELS.join(', ')}` }
    }
  },
  { timestamps: true, versionKey: false }
)

// Query helper : Subject.find().forLevel('LYCEE')
subjectSchema.query.forLevel = function (level) {
  return level ? this.where({ levels: level }) : this
}

export default mongoose.model('Subject', subjectSchema, 'subjects')
