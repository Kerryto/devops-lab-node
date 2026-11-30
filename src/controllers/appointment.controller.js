import Appointment from '../models/appointment.model.js'
import Slot from '../models/slot.model.js'
import User from '../models/user.model.js'
import { httpError, missingFields, isValidStatus } from '../utils/validation.js'
import { findByIdOr404, checkIdFilter, applyFields } from './helpers.js'

// GET /api/appointments?studentId=...&tutorId=...&status=PENDING
export async function listAppointments (req, res, next) {
  try {
    const { status } = req.query
    if (status !== undefined && !isValidStatus(status)) throw httpError(400, 'status invalide')
    const appointments = await Appointment.find()
      .byStudent(checkIdFilter(req.query.studentId, 'studentId'))
      .byTutor(checkIdFilter(req.query.tutorId, 'tutorId'))
      .byStatus(status)
      .sort({ createdAt: 1 })
      .lean()
    res.status(200).json(appointments)
  } catch (err) { next(err) }
}

export async function getAppointment (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Appointment, req.params.id, 'Rendez-vous'))
  } catch (err) { next(err) }
}

// Réserver une séance (SCRUM-43) : le créneau doit exister, appartenir au tuteur et être libre
export async function createAppointment (req, res, next) {
  try {
    const missing = missingFields(req.body, ['tutorId', 'studentId', 'slotId', 'subject'])
    if (missing.length) throw httpError(400, `Champs requis manquants : ${missing.join(', ')}`)
    const { tutorId, studentId, slotId } = req.body

    const slot = await findByIdOr404(Slot, slotId, 'Créneau')
    if (String(slot.tutorId) !== String(tutorId)) throw httpError(400, "Ce créneau n'appartient pas à ce tuteur")
    await findByIdOr404(User, studentId, 'Élève')

    const taken = await Appointment.findOne({ slotId }).active()
    if (taken) throw httpError(409, 'Ce créneau est déjà réservé')

    // new + save : le middleware post('save') marque le créneau comme réservé
    const appointment = await new Appointment({
      tutorId, studentId, slotId, subject: req.body.subject, note: req.body.note ?? ''
    }).save()
    res.status(201).json(appointment)
  } catch (err) { next(err) }
}

// Accepter / refuser (SCRUM-45) : PUT { status: 'CONFIRMED' | 'DECLINED' }
export async function updateAppointment (req, res, next) {
  try {
    const appointment = await findByIdOr404(Appointment, req.params.id, 'Rendez-vous')
    if (req.body.status !== undefined && !isValidStatus(req.body.status)) throw httpError(400, 'status invalide')
    applyFields(appointment, req.body, ['subject', 'note', 'status'])
    res.status(200).json(await appointment.save())
  } catch (err) { next(err) }
}

export async function deleteAppointment (req, res, next) {
  try {
    await findByIdOr404(Appointment, req.params.id, 'Rendez-vous')
    await Appointment.findByIdAndDelete(req.params.id)
    res.status(204).end()
  } catch (err) { next(err) }
}
