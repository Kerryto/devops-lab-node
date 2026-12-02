import Subject from '../models/subject.model.js'
import { httpError, isValidLevels, LEVELS } from '../utils/validation.js'
import { findByIdOr404 } from './helpers.js'

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function checkSubjectBody (body, { partial, currentId = null }) {
  const { name, levels } = body ?? {}
  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) throw httpError(400, 'name est obligatoire')
    const taken = await Subject.findOne({ name: new RegExp(`^${escape(name.trim())}$`, 'i'), _id: { $ne: currentId } })
    if (taken) throw httpError(409, 'Cette matière existe déjà')
  }
  if ((!partial || levels !== undefined) && !isValidLevels(levels)) {
    throw httpError(400, `levels doit contenir au moins un niveau parmi ${LEVELS.join(', ')}`)
  }
}

// GET /api/subjects?level=LYCEE
export async function listSubjects (req, res, next) {
  try {
    const { level } = req.query
    if (level !== undefined && !LEVELS.includes(level)) throw httpError(400, 'level invalide')
    res.status(200).json(await Subject.find().forLevel(level).sort({ name: 1 }).lean())
  } catch (err) { next(err) }
}

export async function getSubject (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Subject, req.params.id, 'Matière'))
  } catch (err) { next(err) }
}

export async function createSubject (req, res, next) {
  try {
    await checkSubjectBody(req.body, { partial: false })
    const subject = await Subject.create({ name: req.body.name, levels: req.body.levels })
    res.status(201).json(subject)
  } catch (err) { next(err) }
}

export async function updateSubject (req, res, next) {
  try {
    const subject = await findByIdOr404(Subject, req.params.id, 'Matière')
    await checkSubjectBody(req.body, { partial: true, currentId: subject._id })
    if (req.body.name !== undefined) subject.name = req.body.name
    if (req.body.levels !== undefined) subject.levels = req.body.levels
    res.status(200).json(await subject.save())
  } catch (err) { next(err) }
}

export async function deleteSubject (req, res, next) {
  try {
    const subject = await findByIdOr404(Subject, req.params.id, 'Matière')
    await subject.deleteOne()
    res.status(204).end()
  } catch (err) { next(err) }
}
