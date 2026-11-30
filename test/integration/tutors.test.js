import request from 'supertest'
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import Tutor from '../../src/models/tutor.model.js'
import Slot from '../../src/models/slot.model.js'
import Review from '../../src/models/review.model.js'
import { useTestDb, inDays } from '../helpers/db.js'

useTestDb()

const alice = { name: 'Alice Dupont', subject: 'Mathématiques', city: 'Paris', price: 20 }
const marc = { name: 'Marc Tremblay', subject: 'Physique', city: 'Lyon', price: 35 }

describe('Tutors API (intégration)', () => {
  it('crée un tuteur puis le retrouve dans la liste et par son id', async () => {
    const created = await request(app).post('/api/tutors').send(alice)
    expect(created.status).toBe(201)
    expect(created.body).toMatchObject(alice)
    const list = await request(app).get('/api/tutors')
    expect(list.body).toHaveLength(1)
    expect((await request(app).get(`/api/tutors/${created.body._id}`)).body.name).toBe('Alice Dupont')
  })

  it('recherche un tuteur par ville, matière et prix maximum (query helpers)', async () => {
    await request(app).post('/api/tutors').send(alice)
    await request(app).post('/api/tutors').send(marc)
    expect((await request(app).get('/api/tutors?city=paris')).body.map(t => t.name)).toEqual(['Alice Dupont'])
    expect((await request(app).get('/api/tutors?subject=physique')).body.map(t => t.name)).toEqual(['Marc Tremblay'])
    expect((await request(app).get('/api/tutors?maxPrice=25')).body).toHaveLength(1)
    expect((await request(app).get('/api/tutors?maxPrice=abc')).status).toBe(400)
  })

  it('refuse un tuteur sans nom ou avec un prix invalide (400)', async () => {
    expect((await request(app).post('/api/tutors').send({ subject: 'Maths' })).status).toBe(400)
    expect((await request(app).post('/api/tutors').send({ ...alice, price: -3 })).status).toBe(400)
    expect(await Tutor.countDocuments()).toBe(0)
  })

  it('PUT modifie le prix ; 404 si le tuteur n’existe pas', async () => {
    const { body } = await request(app).post('/api/tutors').send(alice)
    const res = await request(app).put(`/api/tutors/${body._id}`).send({ price: 30 })
    expect(res.status).toBe(200)
    expect(res.body.price).toBe(30)
    expect((await request(app).put('/api/tutors/507f1f77bcf86cd799439011').send({ price: 1 })).status).toBe(404)
    expect((await request(app).put(`/api/tutors/${body._id}`).send({ price: 'cher' })).status).toBe(400)
  })

  it('DELETE supprime le tuteur, ses créneaux et ses avis (middleware)', async () => {
    const { body } = await request(app).post('/api/tutors').send(alice)
    await request(app).post('/api/slots').send({ tutorId: body._id, startAt: inDays(2), endAt: inDays(2, 1) })
    await request(app).post('/api/reviews').send({ tutorId: body._id, studentName: 'Bob', rating: 5 })
    expect(await Slot.countDocuments()).toBe(1)

    expect((await request(app).delete(`/api/tutors/${body._id}`)).status).toBe(204)
    expect(await Slot.countDocuments()).toBe(0)
    expect(await Review.countDocuments()).toBe(0)
    expect((await request(app).delete(`/api/tutors/${body._id}`)).status).toBe(404)
  })
})
