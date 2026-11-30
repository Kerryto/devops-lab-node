/**
 * Connexion à MongoDB (Atlas en dev/prod, base en mémoire dans les tests).
 * On passe par Mongoose : les modèles utilisent la même connexion.
 */
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

export async function connectToDb (uri = process.env.MONGO_URI, options = {}) {
  if (!uri) throw new Error('MONGO_URI manquant : crée un fichier .env (voir .env.example)')
  await mongoose.connect(uri, options)
  console.log('Connected to MongoDB :', mongoose.connection.db.databaseName)
  return mongoose.connection
}

/** Accès direct à la base (driver MongoDB natif), comme dans l'énoncé. */
export function getDb () {
  return mongoose.connection.db
}

export async function disconnectFromDb () {
  await mongoose.disconnect()
}
