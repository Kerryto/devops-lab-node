import Slot from '../models/slot.model.js'
import Tutor from '../models/tutor.model.js'
import { httpError, missingFields, checkSlotDates } from '../utils/validation.js'
import { findByIdOr404, checkIdFilter } from './helpers.js'

// GET /api/slots?tutorId=...&available=true
export async function listSlots (req, res, next) {
  try {
    const tutorId = checkIdFilter(req.query.tutorId, 'tutorId')
    let query = Slot.find().byTutor(tutorId)
    if (req.query.available === 'true') query = query.available()
    res.status(200).json(await query.sort({ startAt: 1 }).lean())
  } catch (err) { next(err) }
}

export async function getSlot (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Slot, req.params.id, 'Créneau'))
  } catch (err) { next(err) }
}

export async function createSlot (req, res, next) {
  try {
    const { tutorId, startAt, endAt } = req.body ?? {}
    const missing = missingFields(req.body, ['tutorId', 'startAt', 'endAt'])
    if (missing.length) throw httpError(400, `Champs requis manquants : ${missing.join(', ')}`)
    const dateError = checkSlotDates(startAt, endAt)
    if (dateError) throw httpError(400, dateError)
    await findByIdOr404(Tutor, tutorId, 'Tuteur')
    const slot = await Slot.create({ tutorId, startAt, endAt })
    res.status(201).json(slot)
  } catch (err) { next(err) }
}

export async function updateSlot (req, res, next) {
  try {
    const slot = await findByIdOr404(Slot, req.params.id, 'Créneau')
    const { startAt, endAt, isBooked } = req.body ?? {}
    if (isBooked !== undefined && typeof isBooked !== 'boolean') throw httpError(400, 'isBooked doit être un booléen')
    if (startAt !== undefined || endAt !== undefined) {
      const dateError = checkSlotDates(startAt ?? slot.startAt, endAt ?? slot.endAt)
      if (dateError) throw httpError(400, dateError)
      if (startAt !== undefined) slot.startAt = startAt
      if (endAt !== undefined) slot.endAt = endAt
    }
    if (isBooked !== undefined) slot.isBooked = isBooked
    res.status(200).json(await slot.save())
  } catch (err) { next(err) }
}

// Un créneau réservé ne peut pas être supprimé
export async function deleteSlot (req, res, next) {
  try {
    const slot = await findByIdOr404(Slot, req.params.id, 'Créneau')
    if (slot.isBooked) throw httpError(409, 'Impossible de supprimer un créneau réservé')
    await slot.deleteOne()
    res.status(204).end()
  } catch (err) { next(err) }
}
