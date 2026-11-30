/**
 * Parcours complet de réservation : élève + tuteur + créneau → rendez-vous.
 * Vérifie aussi le middleware qui réserve / libère le créneau.
 */
import request from 'supertest'
import { describe, it, expect, beforeEach } from 'vitest'
import app from '../../src/app.js'
import Slot from '../../src/models/slot.model.js'
import Appointment from '../../src/models/appointment.model.js'
import { useTestDb, inDays } from '../helpers/db.js'

useTestDb()

let tutorId, studentId, slotId
beforeEach(async () => {
  tutorId = (await request(app).post('/api/tutors').send({ name: 'Alice', subject: 'Maths' })).body._id
  studentId = (await request(app).post('/api/users').send({ firstName: 'Cyprien', lastName: 'Avenel', email: 'cyprien@esilv.fr' })).body._id
  slotId = (await request(app).post('/api/slots').send({ tutorId, startAt: inDays(2), endAt: inDays(2, 1) })).body._id
})

const booking = (extra = {}) => ({ tutorId, studentId, slotId, subject: 'Mathématiques', note: 'Dérivées', ...extra })

describe('Appointments API (intégration)', () => {
  it('réserve une séance (SCRUM-43) : 201, statut PENDING, créneau marqué réservé', async () => {
    const res = await request(app).post('/api/appointments').send(booking())
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ status: 'PENDING', subject: 'Mathématiques', note: 'Dérivées' })
    expect((await Slot.findById(slotId)).isBooked).toBe(true)
    expect((await request(app).get(`/api/appointments/${res.body._id}`)).status).toBe(200)
  })

  it('refuse de réserver un créneau déjà pris (409)', async () => {
    await request(app).post('/api/appointments').send(booking())
    const res = await request(app).post('/api/appointments').send(booking())
    expect(res.status).toBe(409)
    expect(await Appointment.countDocuments()).toBe(1)
  })

  it('400 si un champ manque ou si le créneau n’est pas à ce tuteur ; 404 si créneau ou élève inconnu', async () => {
    expect((await request(app).post('/api/appointments').send({ studentId })).status).toBe(400)
    const other = (await request(app).post('/api/tutors').send({ name: 'Marc', subject: 'Physique' })).body._id
    expect((await request(app).post('/api/appointments').send(booking({ tutorId: other }))).status).toBe(400)
    expect((await request(app).post('/api/appointments').send(booking({ slotId: '507f1f77bcf86cd799439011' }))).status).toBe(404)
    expect((await request(app).post('/api/appointments').send(booking({ studentId: '507f1f77bcf86cd799439011' }))).status).toBe(404)
  })

  it('le tuteur accepte puis un refus libère le créneau (SCRUM-45)', async () => {
    const { body } = await request(app).post('/api/appointments').send(booking())
    const ok = await request(app).put(`/api/appointments/${body._id}`).send({ status: 'CONFIRMED' })
    expect(ok.status).toBe(200)
    expect(ok.body.status).toBe('CONFIRMED')
    expect((await Slot.findById(slotId)).isBooked).toBe(true)

    await request(app).put(`/api/appointments/${body._id}`).send({ status: 'DECLINED' })
    expect((await Slot.findById(slotId)).isBooked).toBe(false)
    // le créneau libéré peut être réservé à nouveau
    expect((await request(app).post('/api/appointments').send(booking())).status).toBe(201)
  })

  it('PUT : statut inconnu → 400, rendez-vous inconnu → 404', async () => {
    const { body } = await request(app).post('/api/appointments').send(booking())
    expect((await request(app).put(`/api/appointments/${body._id}`).send({ status: 'DONE' })).status).toBe(400)
    expect((await request(app).put('/api/appointments/507f1f77bcf86cd799439011').send({ status: 'CONFIRMED' })).status).toBe(404)
  })

  it('filtre par élève, tuteur et statut', async () => {
    const { body } = await request(app).post('/api/appointments').send(booking())
    await request(app).put(`/api/appointments/${body._id}`).send({ status: 'CONFIRMED' })
    expect((await request(app).get(`/api/appointments?studentId=${studentId}`)).body).toHaveLength(1)
    expect((await request(app).get(`/api/appointments?tutorId=${tutorId}&status=PENDING`)).body).toHaveLength(0)
    expect((await request(app).get('/api/appointments?status=CONFIRMED')).body).toHaveLength(1)
    expect((await request(app).get('/api/appointments?status=DONE')).status).toBe(400)
    expect((await request(app).get('/api/appointments?studentId=42')).status).toBe(400)
  })

  it('DELETE annule le rendez-vous et libère le créneau', async () => {
    const { body } = await request(app).post('/api/appointments').send(booking())
    expect((await request(app).delete(`/api/appointments/${body._id}`)).status).toBe(204)
    expect((await Slot.findById(slotId)).isBooked).toBe(false)
    expect((await request(app).delete(`/api/appointments/${body._id}`)).status).toBe(404)
  })
})
