/**
 * Remplit la base (Atlas) avec des données d'exemple TutorMatch.
 * Usage : npm run seed   (⚠️ vide d'abord les 6 collections)
 */
import mongoose from 'mongoose'
import { connectToDb, disconnectFromDb } from './mongo.js'
import User from '../models/user.model.js'
import Tutor from '../models/tutor.model.js'
import Subject from '../models/subject.model.js'
import Slot from '../models/slot.model.js'
import Appointment from '../models/appointment.model.js'
import Review from '../models/review.model.js'

const inDays = (d, h = 0) => new Date(Date.now() + d * 86400000 + h * 3600000)

async function seed () {
  await connectToDb()
  await Promise.all([User, Tutor, Subject, Slot, Appointment, Review].map(m => m.deleteMany({})))

  await Subject.create([
    { name: 'Mathématiques', levels: ['COLLEGE', 'LYCEE', 'UNIVERSITY'] },
    { name: 'Physique', levels: ['LYCEE', 'UNIVERSITY'] },
    { name: 'Anglais', levels: ['COLLEGE', 'LYCEE'] }
  ])
  const [, lea, tom] = await User.create([
    { firstName: 'Admin', lastName: 'TutorMatch', email: 'admin@tutormatch.fr', role: 'ADMIN' },
    { firstName: 'Léa', lastName: 'Martin', email: 'lea.martin@mail.fr', role: 'STUDENT' },
    { firstName: 'Tom', lastName: 'Bernard', email: 'tom.bernard@mail.fr', role: 'STUDENT' }
  ])
  const [alice, marc, sofia] = await Tutor.create([
    { name: 'Alice Dupont', subject: 'Mathématiques', city: 'Paris', price: 20 },
    { name: 'Marc Tremblay', subject: 'Physique', city: 'Lyon', price: 25 },
    { name: 'Sofia Rossi', subject: 'Anglais', city: 'Paris', price: 18 }
  ])
  const slots = await Slot.create([
    { tutorId: alice._id, startAt: inDays(2), endAt: inDays(2, 1) },
    { tutorId: alice._id, startAt: inDays(3), endAt: inDays(3, 1) },
    { tutorId: marc._id, startAt: inDays(2, 3), endAt: inDays(2, 5) },
    { tutorId: sofia._id, startAt: inDays(4), endAt: inDays(4, 1) }
  ])
  // new + save : le middleware marque les créneaux comme réservés
  await new Appointment({ tutorId: alice._id, studentId: lea._id, slotId: slots[0]._id, subject: 'Mathématiques', note: 'Révisions sur les dérivées', status: 'CONFIRMED' }).save()
  await new Appointment({ tutorId: marc._id, studentId: tom._id, slotId: slots[2]._id, subject: 'Physique' }).save()
  await Review.create([
    { tutorId: alice._id, studentName: 'Léa', rating: 5, comment: 'Très claire et patiente.' },
    { tutorId: marc._id, studentName: 'Tom', rating: 4, comment: 'Bonnes explications.' }
  ])

  for (const name of Object.keys(mongoose.models)) {
    console.log(`${name.padEnd(12)} ${await mongoose.model(name).countDocuments()} document(s)`)
  }
  await disconnectFromDb()
}

seed().catch(async err => {
  console.error('Seed échoué :', err.message)
  await disconnectFromDb()
  process.exit(1)
})
