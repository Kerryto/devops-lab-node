import mongoose from 'mongoose'
import { STATUSES, ACTIVE_STATUSES } from '../utils/validation.js'

const { ObjectId } = mongoose.Schema.Types

const appointmentSchema = new mongoose.Schema(
  {
    tutorId: { type: ObjectId, ref: 'Tutor', required: [true, 'tutorId est obligatoire'] },
    studentId: { type: ObjectId, ref: 'User', required: [true, 'studentId est obligatoire'] },
    slotId: { type: ObjectId, ref: 'Slot', required: [true, 'slotId est obligatoire'] },
    subject: { type: String, required: [true, 'subject est obligatoire'], trim: true },
    note: { type: String, default: '' },
    status: { type: String, enum: { values: STATUSES, message: 'status invalide' }, default: 'PENDING' }
  },
  { timestamps: true, versionKey: false }
)

// Query helpers : Appointment.find().byStudent(id).byStatus('PENDING')
appointmentSchema.query.byStatus = function (status) {
  return status ? this.where({ status }) : this
}
appointmentSchema.query.byStudent = function (studentId) {
  return studentId ? this.where({ studentId }) : this
}
appointmentSchema.query.byTutor = function (tutorId) {
  return tutorId ? this.where({ tutorId }) : this
}
appointmentSchema.query.active = function () {
  return this.where({ status: { $in: ACTIVE_STATUSES } })
}

// Middleware : après chaque save, le créneau est marqué réservé ou libéré selon le statut
appointmentSchema.post('save', async function (doc) {
  await mongoose.model('Slot').updateOne(
    { _id: doc.slotId },
    { isBooked: ACTIVE_STATUSES.includes(doc.status) }
  )
})

// Middleware : un rendez-vous supprimé libère son créneau
appointmentSchema.post('findOneAndDelete', async function (doc) {
  if (doc) await mongoose.model('Slot').updateOne({ _id: doc.slotId }, { isBooked: false })
})

export default mongoose.model('Appointment', appointmentSchema, 'appointments')
