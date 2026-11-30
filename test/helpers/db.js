/**
 * À appeler en haut de chaque test d'intégration : useTestDb()
 *  - connecte Mongoose à la base en mémoire (une base distincte par fichier de test)
 *  - vide toutes les collections avant chaque test
 *  - ferme la connexion à la fin du fichier
 */
import { beforeAll, beforeEach, afterAll, inject } from 'vitest'
import mongoose from 'mongoose'
import { connectToDb, disconnectFromDb } from '../../src/db/mongo.js'

export function useTestDb () {
  beforeAll(async () => {
    const dbName = `test_${process.pid}_${Math.random().toString(36).slice(2, 8)}`
    await connectToDb(inject('mongoUri'), { dbName })
    // Crée les index (ex. email unique) avant les tests
    await Promise.all(Object.values(mongoose.models).map(m => m.init()))
  })

  beforeEach(async () => {
    const collections = await mongoose.connection.db.collections()
    await Promise.all(collections.map(c => c.deleteMany({})))
  })

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase()
    await disconnectFromDb()
  })
}

/** Une date dans `days` jours (pour créer des créneaux dans le futur). */
export function inDays (days, hours = 0) {
  return new Date(Date.now() + days * 24 * 3600 * 1000 + hours * 3600 * 1000).toISOString()
}
