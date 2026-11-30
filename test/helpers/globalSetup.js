/**
 * Vitest globalSetup : démarre UNE base MongoDB en mémoire pour toute la suite.
 * Aucun test ne touche à Atlas : la CI n'a pas besoin du mot de passe.
 */
import { MongoMemoryServer } from 'mongodb-memory-server'

let mongod

export async function setup (project) {
  // Windows : le 1er démarrage de mongod peut être lent (antivirus, pare-feu) → 60 s
  mongod = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } })
  project.provide('mongoUri', mongod.getUri())
}

export async function teardown () {
  await mongod?.stop()
}
