import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('Appointments API CRUD', () => {
  const valid = { tutorId: 1, studentId: 3, slotId: 10, subject: 'Mathématiques', note: 'Préparation du bac' }
  let createdId

  it('GET /api/appointments devrait retourner un tableau (200)', async () => {
    const res = await request(app).get('/api/appointments')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })

  it('GET /api/appointments?studentId=2 devrait filtrer les rendez-vous d\'un élève', async () => {
    const res = await request(app).get('/api/appointments').query({ studentId: 2 })
    expect(res.status).toBe(200)
    expect(res.body.length).toBeGreaterThan(0)
    expect(res.body.every(a => a.studentId === 2)).toBe(true)
  })

  it('GET /api/appointments?tutorId=1&status=CONFIRMED devrait combiner les filtres', async () => {
    const res = await request(app).get('/api/appointments').query({ tutorId: 1, status: 'CONFIRMED' })
    expect(res.status).toBe(200)
    expect(res.body.every(a => a.tutorId === 1 && a.status === 'CONFIRMED')).toBe(true)
  })

  it('POST /api/appointments devrait créer un rendez-vous en attente (201)', async () => {
    const res = await request(app).post('/api/appointments').send(valid)
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body).toMatchObject({ slotId: 10, status: 'PENDING' })
    createdId = res.body.id
  })

  it('POST /api/appointments sans note devrait enregistrer une note vide', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .send({ tutorId: 2, studentId: 3, slotId: 11, subject: 'Physique' })
    expect(res.status).toBe(201)
    expect(res.body.note).toBe('')
  })

  it('POST /api/appointments devrait refuser des champs manquants (400)', async () => {
    const res = await request(app).post('/api/appointments').send({ studentId: 3 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('POST /api/appointments devrait refuser un créneau déjà réservé (409)', async () => {
    const res = await request(app).post('/api/appointments').send({ ...valid, studentId: 4 })
    expect(res.status).toBe(409)
  })

  it('GET /api/appointments/:id devrait retourner le rendez-vous créé (200)', async () => {
    const res = await request(app).get(`/api/appointments/${createdId}`)
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(createdId)
  })

  it('GET /api/appointments/:id devrait retourner 404 si le rendez-vous n\'existe pas', async () => {
    const res = await request(app).get('/api/appointments/9999')
    expect(res.status).toBe(404)
  })

  it('PUT /api/appointments/:id devrait confirmer le rendez-vous (200) sans changer son id', async () => {
    const res = await request(app).put(`/api/appointments/${createdId}`).send({ id: 999, status: 'CONFIRMED' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: createdId, status: 'CONFIRMED' })
  })

  it('PUT /api/appointments/:id devrait refuser un statut inconnu (400)', async () => {
    const res = await request(app).put(`/api/appointments/${createdId}`).send({ status: 'PAID' })
    expect(res.status).toBe(400)
  })

  it('PUT /api/appointments/:id devrait retourner 404 pour un rendez-vous inexistant', async () => {
    const res = await request(app).put('/api/appointments/9999').send({ status: 'CANCELLED' })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/appointments/:id devrait supprimer le rendez-vous (204)', async () => {
    const res = await request(app).delete(`/api/appointments/${createdId}`)
    expect(res.status).toBe(204)
  })

  it('DELETE /api/appointments/:id devrait retourner 404 pour un rendez-vous déjà supprimé', async () => {
    const res = await request(app).delete(`/api/appointments/${createdId}`)
    expect(res.status).toBe(404)
  })

  it('POST /api/appointments ne devrait jamais réutiliser un id après une suppression', async () => {
    const res = await request(app).post('/api/appointments').send({ ...valid, slotId: 12 })
    expect(res.status).toBe(201)
    expect(res.body.id).not.toBe(createdId)
  })
})
