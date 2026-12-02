/**
 * Express app configuration.
 * Responsibilities:
 *  - Base routes (/, /health, /api)
 *  - API TutorMatch (/api/users, /api/tutors, /api/subjects, /api/slots, /api/appointments, /api/reviews)
 *  - Auto-mount all routers in src/routes/auto/*.route.js
 *  - Global error handler (consistent JSON for errors)
 */
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { errorHandler } from './utils/errorHandler.js'
import userRoutes from './routes/user.routes.js'
import tutorRoutes from './routes/tutor.routes.js'
import subjectRoutes from './routes/subject.routes.js'
import slotRoutes from './routes/slot.routes.js'
import appointmentRoutes from './routes/appointment.routes.js'
import reviewRoutes from './routes/review.routes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Parse JSON bodies BEFORE any route (otherwise req.body is undefined)
app.use(express.json())
// Simple root + health endpoints
app.get('/', (_req, res) => res.json({ ok: true, message: 'Hello from CI/CD demo 👋' }))
app.get('/health', (_req, res) => res.status(200).send('OK'))
// Lab 8 : point d'entrée de l'API appelé par le frontend React (proxy Vite /api → :3000)
app.get('/api', (_req, res) => res.json({ ok: true, message: 'Bienvenue sur l’API TutorMatch 👋' }))

// API TutorMatch (Lab 7 : MVC + MongoDB) — routes → contrôleurs → modèles Mongoose
app.use('/api/users', userRoutes)
app.use('/api/tutors', tutorRoutes)
app.use('/api/subjects', subjectRoutes)
app.use('/api/slots', slotRoutes)
app.use('/api/appointments', appointmentRoutes)
app.use('/api/reviews', reviewRoutes)

// Auto-mount all routers placed under src/routes/auto
const autoDir = path.join(__dirname, 'routes', 'auto')
if (fs.existsSync(autoDir)) {
  // sort() : ordre de montage identique sur tous les OS
  const files = fs.readdirSync(autoDir).filter(f => f.endsWith('.route.js')).sort()
  for (const f of files) {
    // import() dynamique (ESM natif) au lieu de require() :
    // le fichier passe par Vitest, donc sa couverture est mesurée
    const mod = await import(pathToFileURL(path.join(autoDir, f)).href)
    const router = mod.default
    if (router) app.use('/', router)
  }
}

// Global error middleware last
app.use(errorHandler)

export default app
