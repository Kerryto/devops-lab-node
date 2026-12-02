import Tutor from '../models/tutor.model.js'
import { httpError, missingFields } from '../utils/validation.js'
import { findByIdOr404, applyFields } from './helpers.js'

const FIELDS = ['name', 'subject', 'city', 'price']

function checkPrice (price) {
  if (price !== undefined && (typeof price !== 'number' || price < 0)) {
    throw httpError(400, 'price doit être un nombre positif')
  }
}

// GET /api/tutors?city=Paris&subject=Physique&maxPrice=30
export async function listTutors (req, res, next) {
  try {
    const { city, subject, maxPrice } = req.query
    if (maxPrice !== undefined && Number.isNaN(Number(maxPrice))) throw httpError(400, 'maxPrice doit être un nombre')
    const tutors = await Tutor.find().byCity(city).bySubject(subject).maxPrice(maxPrice).sort({ createdAt: 1 }).lean()
    res.status(200).json(tutors)
  } catch (err) { next(err) }
}

export async function getTutor (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Tutor, req.params.id, 'Tuteur'))
  } catch (err) { next(err) }
}

export async function createTutor (req, res, next) {
  try {
    const missing = missingFields(req.body, ['name', 'subject'])
    if (missing.length) throw httpError(400, `Champs requis manquants : ${missing.join(', ')}`)
    checkPrice(req.body.price)
    const tutor = await Tutor.create(applyFields({}, req.body, FIELDS))
    res.status(201).json(tutor)
  } catch (err) { next(err) }
}

export async function updateTutor (req, res, next) {
  try {
    const tutor = await findByIdOr404(Tutor, req.params.id, 'Tuteur')
    checkPrice(req.body.price)
    applyFields(tutor, req.body, FIELDS)
    res.status(200).json(await tutor.save())
  } catch (err) { next(err) }
}

// findByIdAndDelete déclenche le middleware qui supprime aussi créneaux et avis
export async function deleteTutor (req, res, next) {
  try {
    await findByIdOr404(Tutor, req.params.id, 'Tuteur')
    await Tutor.findByIdAndDelete(req.params.id)
    res.status(204).end()
  } catch (err) { next(err) }
}
