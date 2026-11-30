/**
 * Fonctions de validation pures (sans Express ni MongoDB).
 * Utilisées par les contrôleurs et testées seules dans test/unit/validation.test.js.
 */
import mongoose from 'mongoose'

export const ROLES = ['STUDENT', 'TUTOR', 'ADMIN']
export const LEVELS = ['COLLEGE', 'LYCEE', 'UNIVERSITY']
export const STATUSES = ['PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED', 'COMPLETED']
// Statuts qui "occupent" un créneau
export const ACTIVE_STATUSES = ['PENDING', 'CONFIRMED']

/** Crée une erreur portant un code HTTP, lue par le middleware d'erreur. */
export function httpError (status, message) {
  const err = new Error(message)
  err.status = status
  return err
}

/** Renvoie la liste des champs absents ou vides dans `body`. */
export function missingFields (body, fields) {
  return fields.filter(f => body?.[f] === undefined || body[f] === null || body[f] === '')
}

export function isValidEmail (email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidRole (role) {
  return ROLES.includes(role)
}

export function isValidStatus (status) {
  return STATUSES.includes(status)
}

/** Une note est un entier entre 1 et 5. */
export function isValidRating (rating) {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5
}

/** Au moins un niveau, et uniquement des niveaux connus. */
export function isValidLevels (levels) {
  return Array.isArray(levels) && levels.length > 0 && levels.every(l => LEVELS.includes(l))
}

export function isValidObjectId (id) {
  return typeof id === 'string' && mongoose.isValidObjectId(id) && /^[0-9a-f]{24}$/i.test(id)
}

/**
 * Vérifie un créneau : dates valides, début dans le futur, fin après le début.
 * Renvoie un message d'erreur, ou null si tout est correct.
 */
export function checkSlotDates (startAt, endAt, now = new Date()) {
  const start = new Date(startAt)
  const end = new Date(endAt)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 'Dates invalides'
  if (start <= now) return 'Le créneau doit commencer dans le futur'
  if (end <= start) return 'La fin du créneau doit être après le début'
  return null
}
