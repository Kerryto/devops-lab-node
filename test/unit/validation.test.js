/**
 * Tests unitaires : fonctions pures de src/utils/validation.js
 * (ni Express, ni MongoDB).
 */
import { describe, it, expect } from 'vitest'
import {
  httpError, missingFields, isValidEmail, isValidRole, isValidStatus,
  isValidRating, isValidLevels, isValidObjectId, checkSlotDates
} from '../../src/utils/validation.js'

describe('httpError', () => {
  it('crée une erreur avec un code HTTP', () => {
    const err = httpError(404, 'introuvable')
    expect(err).toBeInstanceOf(Error)
    expect(err.status).toBe(404)
    expect(err.message).toBe('introuvable')
  })
})

describe('missingFields', () => {
  it('liste les champs absents, null ou vides', () => {
    expect(missingFields({ a: 1, b: '', c: null }, ['a', 'b', 'c', 'd'])).toEqual(['b', 'c', 'd'])
  })
  it('renvoie une liste vide si tout est présent', () => {
    expect(missingFields({ a: 0, b: false }, ['a', 'b'])).toEqual([])
  })
  it('accepte un corps undefined', () => {
    expect(missingFields(undefined, ['a'])).toEqual(['a'])
  })
})

describe('isValidEmail', () => {
  it('accepte un email correct', () => expect(isValidEmail('kerry@esilv.fr')).toBe(true))
  it.each(['kerry', 'kerry@', '@esilv.fr', 'ker ry@esilv.fr', 42, undefined])('refuse %s', v => {
    expect(isValidEmail(v)).toBe(false)
  })
})

describe('isValidRole / isValidStatus', () => {
  it('accepte les rôles connus', () => {
    expect(['STUDENT', 'TUTOR', 'ADMIN'].every(isValidRole)).toBe(true)
  })
  it('refuse un rôle inconnu ou en minuscules', () => {
    expect(isValidRole('student')).toBe(false)
    expect(isValidRole('BOSS')).toBe(false)
  })
  it('accepte les statuts de rendez-vous connus', () => {
    expect(isValidStatus('CONFIRMED')).toBe(true)
    expect(isValidStatus('DONE')).toBe(false)
  })
})

describe('isValidRating', () => {
  it.each([1, 3, 5])('accepte %i', r => expect(isValidRating(r)).toBe(true))
  it.each([0, 6, 4.5, '5', null])('refuse %s', r => expect(isValidRating(r)).toBe(false))
})

describe('isValidLevels', () => {
  it('accepte une liste de niveaux connus', () => {
    expect(isValidLevels(['COLLEGE', 'LYCEE'])).toBe(true)
  })
  it('refuse une liste vide, un niveau inconnu ou autre chose qu\'un tableau', () => {
    expect(isValidLevels([])).toBe(false)
    expect(isValidLevels(['MASTER'])).toBe(false)
    expect(isValidLevels('LYCEE')).toBe(false)
  })
})

describe('isValidObjectId', () => {
  it('accepte un ObjectId de 24 caractères hexadécimaux', () => {
    expect(isValidObjectId('507f1f77bcf86cd799439011')).toBe(true)
  })
  it('refuse un id numérique ou mal formé', () => {
    expect(isValidObjectId('1')).toBe(false)
    expect(isValidObjectId('zzzzzzzzzzzzzzzzzzzzzzzz')).toBe(false)
    expect(isValidObjectId(12)).toBe(false)
  })
})

describe('checkSlotDates', () => {
  const now = new Date('2026-12-01T10:00:00Z')
  it('accepte un créneau futur correct', () => {
    expect(checkSlotDates('2026-12-02T10:00:00Z', '2026-12-02T11:00:00Z', now)).toBeNull()
  })
  it('refuse des dates invalides', () => {
    expect(checkSlotDates('pas une date', '2026-12-02T11:00:00Z', now)).toBe('Dates invalides')
  })
  it('refuse un créneau dans le passé', () => {
    expect(checkSlotDates('2026-11-30T10:00:00Z', '2026-11-30T11:00:00Z', now)).toMatch(/futur/)
  })
  it('refuse une fin avant le début', () => {
    expect(checkSlotDates('2026-12-02T11:00:00Z', '2026-12-02T10:00:00Z', now)).toMatch(/après le début/)
  })
})
