/**
 * Petits outils partagés par les contrôleurs.
 */
import { httpError, isValidObjectId } from '../utils/validation.js'

/** Récupère un document par son id, ou lève une 404. */
export async function findByIdOr404 (Model, id, label) {
  if (!isValidObjectId(id)) throw httpError(400, `Identifiant invalide : ${id}`)
  const doc = await Model.findById(id)
  if (!doc) throw httpError(404, `${label} non trouvé(e)`)
  return doc
}

/** Vérifie un id passé en filtre (?tutorId=...) : 400 s'il est mal formé. */
export function checkIdFilter (value, name) {
  if (value !== undefined && !isValidObjectId(value)) {
    throw httpError(400, `${name} invalide : ${value}`)
  }
  return value
}

/** Copie dans `doc` uniquement les champs autorisés présents dans `body`. */
export function applyFields (doc, body, fields) {
  for (const f of fields) {
    if (body?.[f] !== undefined) doc[f] = body[f]
  }
  return doc
}
