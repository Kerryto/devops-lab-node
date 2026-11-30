import User from '../models/user.model.js'
import { httpError, missingFields, isValidEmail, isValidRole } from '../utils/validation.js'
import { findByIdOr404, applyFields } from './helpers.js'

const FIELDS = ['firstName', 'lastName', 'email', 'role', 'isActive']

// Règles communes à POST et PUT (uniquement sur les champs fournis)
async function checkUserBody (body, currentId = null) {
  if (body.email !== undefined && !isValidEmail(body.email)) throw httpError(400, 'email invalide')
  if (body.role !== undefined && !isValidRole(body.role)) throw httpError(400, 'role invalide (STUDENT, TUTOR ou ADMIN)')
  if (body.isActive !== undefined && typeof body.isActive !== 'boolean') throw httpError(400, 'isActive doit être un booléen')
  if (body.email !== undefined) {
    const taken = await User.findOne({ email: body.email.trim().toLowerCase(), _id: { $ne: currentId } })
    if (taken) throw httpError(409, 'Cet email est déjà utilisé')
  }
}

export async function listUsers (req, res, next) {
  try {
    const { role } = req.query
    if (role !== undefined && !isValidRole(role)) throw httpError(400, 'role invalide (STUDENT, TUTOR ou ADMIN)')
    const users = await User.find().byRole(role).sort({ createdAt: 1 }).lean()
    res.status(200).json(users)
  } catch (err) { next(err) }
}

export async function getUser (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(User, req.params.id, 'Utilisateur'))
  } catch (err) { next(err) }
}

export async function createUser (req, res, next) {
  try {
    const missing = missingFields(req.body, ['firstName', 'lastName', 'email'])
    if (missing.length) throw httpError(400, `Champs requis manquants : ${missing.join(', ')}`)
    await checkUserBody(req.body)
    const user = await User.create(applyFields({}, req.body, FIELDS))
    res.status(201).json(user)
  } catch (err) { next(err) }
}

export async function updateUser (req, res, next) {
  try {
    const user = await findByIdOr404(User, req.params.id, 'Utilisateur')
    await checkUserBody(req.body, user._id)
    applyFields(user, req.body, FIELDS)
    res.status(200).json(await user.save())
  } catch (err) { next(err) }
}

export async function deleteUser (req, res, next) {
  try {
    const user = await findByIdOr404(User, req.params.id, 'Utilisateur')
    await user.deleteOne()
    res.status(204).end()
  } catch (err) { next(err) }
}
