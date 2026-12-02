/**
 * App entrypoint.
 * 1) connexion à MongoDB Atlas, 2) démarrage du serveur HTTP.
 * L'app Express reste séparée pour que les tests l'importent sans ouvrir de port.
 */
import app from './app.js'
import { connectToDb } from './db/mongo.js'

const port = process.env.PORT || 3000

async function start () {
  try {
    await connectToDb()
    app.listen(port, () => {
      console.log(`API running at http://localhost:${port}`)
    })
  } catch (err) {
    console.error('Impossible de se connecter à MongoDB :', err.message)
    process.exit(1)
  }
}

start()
