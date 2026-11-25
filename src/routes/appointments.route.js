import express from 'express'

const router = express.Router()

// Un rendez-vous = la réservation d'un créneau d'un tuteur par un élève
const STATUSES = ['PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED', 'COMPLETED']

let appointments = [
  { id: 1, tutorId: 1, studentId: 2, slotId: 2, subject: 'Mathématiques', note: 'Révisions sur les dérivées', status: 'CONFIRMED' },
  { id: 2, tutorId: 2, studentId: 2, slotId: 3, subject: 'Physique', note: '', status: 'PENDING' }
]

// Compteur d'identifiants : il ne recule jamais, donc un id n'est jamais réutilisé après une suppression
let lastId = appointments.reduce((max, a) => Math.max(max, a.id), 0)
const nextId = () => ++lastId

// GET /api/appointments : liste (filtres optionnels : ?studentId=2, ?tutorId=1, ?status=PENDING)
router.get('/', (req, res) => {
  let result = appointments
  if (req.query.studentId) result = result.filter(a => a.studentId === Number(req.query.studentId))
  if (req.query.tutorId) result = result.filter(a => a.tutorId === Number(req.query.tutorId))
  if (req.query.status) result = result.filter(a => a.status === req.query.status)
  res.status(200).json(result)
})

// GET /api/appointments/:id : un rendez-vous précis
router.get('/:id', (req, res) => {
  const id = Number(req.params.id)
  const appointment = appointments.find(a => a.id === id)
  if (!appointment) return res.status(404).json({ error: 'Rendez-vous non trouvé' })
  res.status(200).json(appointment)
})

// POST /api/appointments : un élève réserve un créneau (en attente de la réponse du tuteur)
router.post('/', (req, res) => {
  const { tutorId, studentId, slotId, subject, note } = req.body ?? {}
  if (!tutorId || !studentId || !slotId || !subject) {
    return res.status(400).json({ error: 'Champs requis manquants (tutorId, studentId, slotId, subject)' })
  }
  if (appointments.some(a => a.slotId === slotId && ['PENDING', 'CONFIRMED'].includes(a.status))) {
    return res.status(409).json({ error: 'Ce créneau est déjà réservé' })
  }
  const newAppointment = { id: nextId(), tutorId, studentId, slotId, subject, note: note || '', status: 'PENDING' }
  appointments.push(newAppointment)
  res.status(201).json(newAppointment)
})

// PUT /api/appointments/:id : le tuteur accepte ou refuse, l'élève annule, le cours est terminé...
router.put('/:id', (req, res) => {
  const id = Number(req.params.id)
  const index = appointments.findIndex(a => a.id === id)
  if (index === -1) return res.status(404).json({ error: 'Rendez-vous non trouvé' })
  if (req.body.status !== undefined && !STATUSES.includes(req.body.status)) {
    return res.status(400).json({ error: `Le statut doit être ${STATUSES.join(', ')}` })
  }
  // On garde toujours l'id d'origine, même si le corps de la requête en contient un
  appointments[index] = { ...appointments[index], ...req.body, id }
  res.status(200).json(appointments[index])
})

// DELETE /api/appointments/:id : supprimer un rendez-vous
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id)
  const before = appointments.length
  appointments = appointments.filter(a => a.id !== id)
  if (appointments.length === before) return res.status(404).json({ error: 'Rendez-vous non trouvé' })
  res.status(204).end()
})

export default router
