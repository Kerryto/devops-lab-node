/**
 * Centralized Express error handler.
 * Ensures consistent JSON error shape across the API: { error: true, message }.
 *
 * Lab 7 : traduit aussi les erreurs Mongoose / MongoDB en codes HTTP :
 *  - ValidationError (schéma non respecté)      → 400
 *  - CastError (ex. id qui n'est pas un ObjectId) → 400
 *  - code 11000 (index unique, doublon)          → 409
 */
export function errorHandler (err, _req, res, _next) {
  let status = err?.status ?? 500
  let message = err?.message ?? 'Internal Server Error'

  if (err?.name === 'ValidationError') {
    status = 400
    message = Object.values(err.errors ?? {}).map(e => e.message).join(', ') || message
  } else if (err?.name === 'CastError') {
    status = 400
    message = `Valeur invalide pour ${err.path} : ${err.value}`
  } else if (err?.code === 11000) {
    status = 409
    message = `Valeur déjà utilisée : ${Object.keys(err.keyValue ?? {}).join(', ')}`
  }

  res.status(status).json({ error: true, message })
}
