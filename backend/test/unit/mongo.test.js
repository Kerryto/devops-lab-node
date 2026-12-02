import { describe, it, expect } from 'vitest'
import { connectToDb } from '../../src/db/mongo.js'

describe('connectToDb', () => {
  it('refuse de démarrer sans MONGO_URI', async () => {
    await expect(connectToDb('')).rejects.toThrow(/MONGO_URI/)
  })
})
