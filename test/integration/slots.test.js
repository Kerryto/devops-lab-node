import request from 'supertest'
import { describe, it, expect, beforeEach } from 'vitest'
import app from '../../src/app.js'
import Slot from '../../src/models/slot.model.js'
import { useTestDb, inDays } from '../helpers/db.js'

useTestDb()

let tutorId
beforeEach(async () => {
  tutorId = (await request(app).post('/api/tutors').send({ name: 'Alice', subject: 'Maths' })).body._id
})

const slot = (extra = {}) => ({ tutorId, startAt: inDays(3), endAt: inDays(3, 1), ...extra })

describe('Slots API (intégration)', () => {
  it('publie un créneau (non réservé) puis le retrouve', async () => {
    const created = await request(app).post('/api/slots').send(slot())
    expect(created.status).toBe(201)
    expect(created.body.isBooked).toBe(false)
    expect((await request(app).get(`/api/slots/${created.body._id}`)).status).toBe(200)
    expect((await request(app).get('/api/slots')).body).toHaveLength(1)
  })

  it('filtre par tuteur et par disponibilité', async () => {
    const other = (await request(app).post('/api/tutors').send({ name: 'Marc', subject: 'Physique' })).body._id
    await request(app).post('/api/slots').send(slot())
    const booked = (await request(app).post('/api/slots').send(slot({ startAt: inDays(4), endAt: inDays(4, 1) }))).body
    await request(app).put(`/api/slots/${booked._id}`).send({ isBooked: true })
    await request(app).post('/api/slots').send(slot({ tutorId: other }))

    expect((await request(app).get(`/api/slots?tutorId=${tutorId}`)).body).toHaveLength(2)
    expect((await request(app).get(`/api/slots?tutorId=${tutorId}&available=true`)).body).toHaveLength(1)
    expect((await request(app).get('/api/slots?tutorId=abc')).status).toBe(400)
  })

  it('refuse des dates invalides, passées ou inversées (400)', async () => {
    expect((await request(app).post('/api/slots').send({ tutorId })).status).toBe(400)
    expect((await request(app).post('/api/slots').send(slot({ startAt: 'demain' }))).status).toBe(400)
    expect((await request(app).post('/api/slots').send(slot({ startAt: inDays(-1), endAt: inDays(-1, 1) }))).status).toBe(400)
    expect((await request(app).post('/api/slots').send(slot({ endAt: inDays(2) }))).status).toBe(400)
    expect(await Slot.countDocuments()).toBe(0)
  })

  it('refuse un tuteur inexistant (404)', async () => {
    expect((await request(app).post('/api/slots').send(slot({ tutorId: '507f1f77bcf86cd799439011' }))).status).toBe(404)
  })

  it('PUT : change les horaires ; isBooked doit être un booléen ; dates revérifiées', async () => {
    const { body } = await request(app).post('/api/slots').send(slot())
    const newEnd = inDays(3, 2)
    const res = await request(app).put(`/api/slots/${body._id}`).send({ endAt: newEnd })
    expect(res.status).toBe(200)
    expect(res.body.endAt).toBe(newEnd)
    expect((await request(app).put(`/api/slots/${body._id}`).send({ isBooked: 'oui' })).status).toBe(400)
    expect((await request(app).put(`/api/slots/${body._id}`).send({ endAt: inDays(1) })).status).toBe(400)
  })

  it('DELETE : 409 si le créneau est réservé, 204 sinon', async () => {
    const { body } = await request(app).post('/api/slots').send(slot())
    await request(app).put(`/api/slots/${body._id}`).send({ isBooked: true })
    expect((await request(app).delete(`/api/slots/${body._id}`)).status).toBe(409)
    await request(app).put(`/api/slots/${body._id}`).send({ isBooked: false })
    expect((await request(app).delete(`/api/slots/${body._id}`)).status).toBe(204)
    expect((await request(app).delete(`/api/slots/${body._id}`)).status).toBe(404)
  })
})
