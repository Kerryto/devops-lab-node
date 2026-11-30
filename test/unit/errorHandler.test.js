/**
 * Unit tests for src/utils/errorHandler.js.
 * We stub a minimal `res` object to capture status and body.
 */
import { describe, it, expect } from 'vitest'
import { errorHandler } from '../../src/utils/errorHandler.js'

function makeRes () {
  return {
    statusCode: 0,
    body: null,
    status (code) { this.statusCode = code; return this },
    json (obj) { this.body = obj; return this }
  }
}

describe('errorHandler', () => {
  it('defaults to 500 with generic message', () => {
    const res = makeRes()
    errorHandler({}, {}, res, () => {})
    expect(res.statusCode).toBe(500)
    expect(res.body).toEqual({ error: true, message: 'Internal Server Error' })
  })

  it('uses provided status and message', () => {
    const res = makeRes()
    errorHandler({ status: 418, message: 'teapot' }, {}, res, () => {})
    expect(res.statusCode).toBe(418)
    expect(res.body).toEqual({ error: true, message: 'teapot' })
  })
})

describe('errorHandler : erreurs Mongoose / MongoDB', () => {
  it('ValidationError → 400 avec les messages du schéma', () => {
    const res = makeRes()
    errorHandler({ name: 'ValidationError', errors: { a: { message: 'a manquant' }, b: { message: 'b invalide' } } }, {}, res, () => {})
    expect(res.statusCode).toBe(400)
    expect(res.body.message).toBe('a manquant, b invalide')
  })

  it('CastError → 400', () => {
    const res = makeRes()
    errorHandler({ name: 'CastError', path: '_id', value: 'abc' }, {}, res, () => {})
    expect(res.statusCode).toBe(400)
    expect(res.body.message).toMatch(/_id/)
  })

  it('doublon (code 11000) → 409', () => {
    const res = makeRes()
    errorHandler({ code: 11000, keyValue: { email: 'x@y.fr' } }, {}, res, () => {})
    expect(res.statusCode).toBe(409)
    expect(res.body.message).toMatch(/email/)
  })
})
