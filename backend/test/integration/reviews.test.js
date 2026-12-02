import request from 'supertest'
import { describe, it, expect, beforeEach } from 'vitest'
import app from '../../src/app.js'
import Review from '../../src/models/review.model.js'
import { useTestDb } from '../helpers/db.js'

useTestDb()

let tutorId
beforeEach(async () => {
  tutorId = (await request(app).post('/api/tutors').send({ name: 'Alice', subject: 'Maths' })).body._id
})

describe('Reviews API (intégration)', () => {
  it('laisse un avis puis le retrouve, filtré par tuteur et note minimale', async () => {
    const created = await request(app).post('/api/reviews').send({ tutorId, studentName: 'Bob', rating: 5, comment: 'Top' })
    expect(created.status).toBe(201)
    await request(app).post('/api/reviews').send({ tutorId, studentName: 'Eve', rating: 2 })
    expect((await request(app).get(`/api/reviews?tutorId=${tutorId}`)).body).toHaveLength(2)
    expect((await request(app).get('/api/reviews?minRating=4')).body.map(r => r.studentName)).toEqual(['Bob'])
    expect((await request(app).get('/api/reviews?minRating=x')).status).toBe(400)
    expect((await request(app).get(`/api/reviews/${created.body._id}`)).body.comment).toBe('Top')
  })

  it('refuse un champ manquant ou une note invalide (400), un tuteur inconnu (404)', async () => {
    expect((await request(app).post('/api/reviews').send({ tutorId, rating: 4 })).status).toBe(400)
    expect((await request(app).post('/api/reviews').send({ tutorId, studentName: 'Bob', rating: 6 })).status).toBe(400)
    expect((await request(app).post('/api/reviews').send({ tutorId: '507f1f77bcf86cd799439011', studentName: 'Bob', rating: 4 })).status).toBe(404)
    expect(await Review.countDocuments()).toBe(0)
  })

  it('PUT modifie la note (400 si invalide) ; DELETE supprime l’avis', async () => {
    const { body } = await request(app).post('/api/reviews').send({ tutorId, studentName: 'Bob', rating: 3 })
    expect((await request(app).put(`/api/reviews/${body._id}`).send({ rating: 4 })).body.rating).toBe(4)
    expect((await request(app).put(`/api/reviews/${body._id}`).send({ rating: 0 })).status).toBe(400)
    expect((await request(app).delete(`/api/reviews/${body._id}`)).status).toBe(204)
    expect((await request(app).get(`/api/reviews/${body._id}`)).status).toBe(404)
  })
})
