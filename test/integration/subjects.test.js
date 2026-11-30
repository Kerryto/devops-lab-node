import request from 'supertest'
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import { useTestDb } from '../helpers/db.js'

useTestDb()

const maths = { name: 'Mathématiques', levels: ['COLLEGE', 'LYCEE'] }

describe('Subjects API (intégration)', () => {
  it('crée une matière puis la liste, filtrée par niveau', async () => {
    expect((await request(app).post('/api/subjects').send(maths)).status).toBe(201)
    await request(app).post('/api/subjects').send({ name: 'Algèbre linéaire', levels: ['UNIVERSITY'] })
    expect((await request(app).get('/api/subjects')).body).toHaveLength(2)
    expect((await request(app).get('/api/subjects?level=LYCEE')).body.map(s => s.name)).toEqual(['Mathématiques'])
    expect((await request(app).get('/api/subjects?level=MASTER')).status).toBe(400)
  })

  it('refuse un nom vide ou des niveaux invalides (400), un doublon (409)', async () => {
    expect((await request(app).post('/api/subjects').send({ name: ' ', levels: ['LYCEE'] })).status).toBe(400)
    expect((await request(app).post('/api/subjects').send({ name: 'Chimie', levels: ['MASTER'] })).status).toBe(400)
    await request(app).post('/api/subjects').send(maths)
    expect((await request(app).post('/api/subjects').send({ ...maths, name: 'mathématiques' })).status).toBe(409)
  })

  it('GET /:id, PUT et DELETE', async () => {
    const { body } = await request(app).post('/api/subjects').send(maths)
    expect((await request(app).get(`/api/subjects/${body._id}`)).body.name).toBe('Mathématiques')
    const updated = await request(app).put(`/api/subjects/${body._id}`).send({ levels: ['UNIVERSITY'] })
    expect(updated.status).toBe(200)
    expect(updated.body.levels).toEqual(['UNIVERSITY'])
    expect((await request(app).put(`/api/subjects/${body._id}`).send({ levels: [] })).status).toBe(400)
    expect((await request(app).delete(`/api/subjects/${body._id}`)).status).toBe(204)
    expect((await request(app).get(`/api/subjects/${body._id}`)).status).toBe(404)
  })

  it('PUT : renommer vers un nom déjà pris → 409', async () => {
    await request(app).post('/api/subjects').send(maths)
    const { body } = await request(app).post('/api/subjects').send({ name: 'Physique', levels: ['LYCEE'] })
    expect((await request(app).put(`/api/subjects/${body._id}`).send({ name: 'Mathématiques' })).status).toBe(409)
    expect((await request(app).put(`/api/subjects/${body._id}`).send({ name: 'Physique-Chimie' })).body.name).toBe('Physique-Chimie')
  })
})
