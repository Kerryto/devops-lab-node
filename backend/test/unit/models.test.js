/**
 * Tests unitaires des modèles Mongoose, SANS base de données :
 *  - validate() vérifie le schéma en mémoire (rien n'est écrit)
 *  - getFilter() montre le filtre construit par un query helper (la requête n'est pas exécutée)
 */
import { describe, it, expect } from 'vitest'
import mongoose from 'mongoose'
import User from '../../src/models/user.model.js'
import Tutor from '../../src/models/tutor.model.js'
import Subject from '../../src/models/subject.model.js'
import Slot from '../../src/models/slot.model.js'
import Appointment from '../../src/models/appointment.model.js'
import Review from '../../src/models/review.model.js'

const id = () => new mongoose.Types.ObjectId()

// Renvoie l'erreur de validation, ou undefined si le document est valide
async function errorsOf (doc) {
  try {
    await doc.validate()
  } catch (err) {
    return err
  }
}

describe('Schéma User', () => {
  it('valide un utilisateur correct et applique les valeurs par défaut', async () => {
    const u = new User({ firstName: 'Kerry', lastName: 'Assohoun', email: 'KERRY@ESILV.FR' })
    expect(await errorsOf(u)).toBeUndefined()
    expect(u.role).toBe('STUDENT')
    expect(u.isActive).toBe(true)
    expect(u.email).toBe('kerry@esilv.fr')
  })
  it('refuse un email invalide et un rôle inconnu', async () => {
    const err = await errorsOf(new User({ firstName: 'A', lastName: 'B', email: 'nope', role: 'BOSS' }))
    expect(Object.keys(err.errors).sort()).toEqual(['email', 'role'])
  })
})

describe('Schéma Slot', () => {
  it('refuse une fin avant le début', async () => {
    const err = await errorsOf(new Slot({ tutorId: id(), startAt: '2030-01-01T11:00:00Z', endAt: '2030-01-01T10:00:00Z' }))
    expect(err.errors.endAt.message).toMatch(/après le début/)
  })
  it('accepte un créneau correct, non réservé par défaut', async () => {
    const s = new Slot({ tutorId: id(), startAt: '2030-01-01T10:00:00Z', endAt: '2030-01-01T11:00:00Z' })
    expect(await errorsOf(s)).toBeUndefined()
    expect(s.isBooked).toBe(false)
  })
})

describe('Schémas Review, Subject, Appointment, Tutor', () => {
  it('Review : note hors de 1 à 5 refusée', async () => {
    const err = await errorsOf(new Review({ tutorId: id(), studentName: 'Bob', rating: 7 }))
    expect(err.errors.rating).toBeDefined()
  })
  it('Subject : au moins un niveau connu', async () => {
    expect((await errorsOf(new Subject({ name: 'Maths', levels: [] }))).errors.levels).toBeDefined()
    expect(await errorsOf(new Subject({ name: 'Maths', levels: ['LYCEE'] }))).toBeUndefined()
  })
  it('Appointment : statut PENDING par défaut, statut inconnu refusé', async () => {
    const a = new Appointment({ tutorId: id(), studentId: id(), slotId: id(), subject: 'Maths' })
    expect(a.status).toBe('PENDING')
    a.status = 'DONE'
    expect((await errorsOf(a)).errors.status).toBeDefined()
  })
  it('Tutor : prix négatif refusé', async () => {
    expect((await errorsOf(new Tutor({ name: 'A', subject: 'B', price: -5 }))).errors.price).toBeDefined()
  })
})

describe('Query helpers (filtre construit, sans exécuter la requête)', () => {
  it('User.byRole().active()', () => {
    expect(User.find().byRole('TUTOR').active().getFilter()).toEqual({ role: 'TUTOR', isActive: true })
  })
  it('un helper sans valeur ne filtre pas', () => {
    expect(User.find().byRole(undefined).getFilter()).toEqual({})
    expect(Tutor.find().byCity().bySubject().maxPrice().getFilter()).toEqual({})
  })
  it('Tutor.byCity() est insensible à la casse', () => {
    const { city } = Tutor.find().byCity('paris').getFilter()
    expect(city.test('Paris')).toBe(true)
    expect(city.test('Parisienne')).toBe(false)
  })
  it('Tutor.maxPrice()', () => {
    expect(Tutor.find().maxPrice('30').getFilter()).toEqual({ price: { $lte: 30 } })
  })
  it('Slot.available() : non réservé et dans le futur', () => {
    const f = Slot.find().available().getFilter()
    expect(f.isBooked).toBe(false)
    expect(f.startAt.$gt).toBeInstanceOf(Date)
  })
  it('Appointment.active() : PENDING ou CONFIRMED', () => {
    expect(Appointment.find().active().getFilter()).toEqual({ status: { $in: ['PENDING', 'CONFIRMED'] } })
  })
  it('Review.minRating() et Subject.forLevel()', () => {
    expect(Review.find().minRating(4).getFilter()).toEqual({ rating: { $gte: 4 } })
    expect(Subject.find().forLevel('LYCEE').getFilter()).toEqual({ levels: 'LYCEE' })
  })
})
