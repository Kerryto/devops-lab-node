/**
 * Tests d'intégration /api/users : route → contrôleur → modèle → MongoDB (en mémoire).
 */
import request from 'supertest'
import { describe, it, expect } from 'vitest'
import app from '../../src/app.js'
import User from '../../src/models/user.model.js'
import { useTestDb } from '../helpers/db.js'
import { getDb } from '../../src/db/mongo.js'

useTestDb()

const kerry = { firstName: 'kerry', lastName: 'ASSOHOUN', email: 'Kerry@Esilv.fr', role: 'STUDENT' }

describe('Users API (intégration)', () => {
  it('crée un utilisateur puis le retrouve dans la liste', async () => {
    const created = await request(app).post('/api/users').send(kerry)
    expect(created.status).toBe(201)
    expect(created.body).toHaveProperty('_id')
    // middleware pre('save') + lowercase du schéma
    expect(created.body).toMatchObject({ firstName: 'Kerry', lastName: 'Assohoun', email: 'kerry@esilv.fr', isActive: true })

    const list = await request(app).get('/api/users')
    expect(list.status).toBe(200)
    expect(list.body).toHaveLength(1)
    expect(await User.countDocuments()).toBe(1)
    // le document est bien dans la collection "users" de MongoDB
    expect(await getDb().collection('users').countDocuments()).toBe(1)
  })

  it('GET /:id renvoie l’utilisateur, 404 s’il n’existe pas, 400 si l’id est mal formé', async () => {
    const { body } = await request(app).post('/api/users').send(kerry)
    expect((await request(app).get(`/api/users/${body._id}`)).body.email).toBe('kerry@esilv.fr')
    expect((await request(app).get('/api/users/507f1f77bcf86cd799439011')).status).toBe(404)
    expect((await request(app).get('/api/users/123')).status).toBe(400)
  })

  it('filtre par rôle avec ?role=', async () => {
    await request(app).post('/api/users').send(kerry)
    await request(app).post('/api/users').send({ firstName: 'Carl', lastName: 'Audusseau', email: 'carl@esilv.fr', role: 'TUTOR' })
    const res = await request(app).get('/api/users?role=TUTOR')
    expect(res.body.map(u => u.firstName)).toEqual(['Carl'])
    expect((await request(app).get('/api/users?role=BOSS')).status).toBe(400)
  })

  it('refuse les champs manquants, un email invalide, un rôle inconnu (400)', async () => {
    expect((await request(app).post('/api/users').send({ firstName: 'A' })).status).toBe(400)
    expect((await request(app).post('/api/users').send({ ...kerry, email: 'pas-un-email' })).status).toBe(400)
    expect((await request(app).post('/api/users').send({ ...kerry, role: 'BOSS' })).status).toBe(400)
    expect((await request(app).post('/api/users').send({ ...kerry, isActive: 'oui' })).status).toBe(400)
    expect(await User.countDocuments()).toBe(0)
  })

  it('refuse un email déjà utilisé, sans tenir compte de la casse (409)', async () => {
    await request(app).post('/api/users').send(kerry)
    const res = await request(app).post('/api/users').send({ ...kerry, email: 'KERRY@esilv.FR' })
    expect(res.status).toBe(409)
    expect(res.body.error).toBe(true)
  })

  it('PUT désactive un compte (SCRUM-52) et garde le même _id', async () => {
    const { body } = await request(app).post('/api/users').send(kerry)
    const res = await request(app).put(`/api/users/${body._id}`).send({ isActive: false, _id: 'autre' })
    expect(res.status).toBe(200)
    expect(res.body._id).toBe(body._id)
    expect(res.body.isActive).toBe(false)
    expect((await User.findById(body._id)).isActive).toBe(false)
  })

  it('PUT : 404 si inconnu, 400 si isActive n’est pas un booléen, 409 si l’email est pris', async () => {
    const a = (await request(app).post('/api/users').send(kerry)).body
    await request(app).post('/api/users').send({ ...kerry, email: 'cyprien@esilv.fr' })
    expect((await request(app).put('/api/users/507f1f77bcf86cd799439011').send({ isActive: false })).status).toBe(404)
    expect((await request(app).put(`/api/users/${a._id}`).send({ isActive: 'non' })).status).toBe(400)
    expect((await request(app).put(`/api/users/${a._id}`).send({ email: 'cyprien@esilv.fr' })).status).toBe(409)
  })

  it('DELETE supprime l’utilisateur (204), puis 404', async () => {
    const { body } = await request(app).post('/api/users').send(kerry)
    expect((await request(app).delete(`/api/users/${body._id}`)).status).toBe(204)
    expect((await request(app).delete(`/api/users/${body._id}`)).status).toBe(404)
    expect(await User.countDocuments()).toBe(0)
  })
})
