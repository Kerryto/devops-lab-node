import mongoose from 'mongoose'

const slotSchema = new mongoose.Schema(
  {
    tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tutor', required: [true, 'tutorId est obligatoire'] },
    startAt: { type: Date, required: [true, 'startAt est obligatoire'] },
    endAt: {
      type: Date,
      required: [true, 'endAt est obligatoire'],
      validate: {
        // `this` = le document : la fin doit être après le début
        validator: function (endAt) { return !this.startAt || endAt > this.startAt },
        message: 'La fin du créneau doit être après le début'
      }
    },
    isBooked: { type: Boolean, default: false }
  },
  { timestamps: true, versionKey: false }
)

// Query helpers : Slot.find().byTutor(id).available()
slotSchema.query.byTutor = function (tutorId) {
  return tutorId ? this.where({ tutorId }) : this
}
slotSchema.query.available = function () {
  return this.where({ isBooked: false, startAt: { $gt: new Date() } })
}

export default mongoose.model('Slot', slotSchema, 'slots')
