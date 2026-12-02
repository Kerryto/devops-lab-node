import { useMemo, useState } from 'react'
import useCollection from '../hooks/useCollection'
import Status from '../components/Status'
import { api, formatDate } from '../api'

// Date locale par défaut pour le champ datetime-local : demain à 18h
function tomorrowAt (hour) {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(hour, 0, 0, 0)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function SlotsPage () {
  const slots = useCollection('/slots', '?available=true')
  const tutors = useCollection('/tutors')
  const students = useCollection('/users', '?role=STUDENT')
  const tutorById = useMemo(() => Object.fromEntries(tutors.items.map(t => [t._id, t])), [tutors.items])

  const [studentId, setStudentId] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ tutorId: '', startAt: tomorrowAt(18), endAt: tomorrowAt(19) })

  // Réserver un créneau : POST /api/appointments (SCRUM-43)
  async function book (slot) {
    const tutor = tutorById[slot.tutorId]
    try {
      setMessage('')
      await api('/appointments', {
        method: 'POST',
        body: { tutorId: slot.tutorId, studentId, slotId: slot._id, subject: tutor?.subject ?? 'Cours' }
      })
      setMessage(`✅ Demande envoyée à ${tutor?.name}. Elle apparaît dans « Rendez-vous ».`)
      slots.reload()
    } catch (e) {
      setMessage(`❌ ${e.message}`)
    }
  }

  // Publier un créneau : POST /api/slots
  async function publish (e) {
    e.preventDefault()
    try {
      setMessage('')
      await slots.create({ ...form, startAt: new Date(form.startAt).toISOString(), endAt: new Date(form.endAt).toISOString() })
      setMessage('✅ Créneau publié.')
    } catch (err) {
      setMessage(`❌ ${err.message}`)
    }
  }

  return (
    <section className='layout'>
      <div className='grow'>
        <h2>Créneaux disponibles</h2>
        <label className='inline'>
          Je réserve en tant que :
          <select value={studentId} onChange={e => setStudentId(e.target.value)}>
            <option value=''>— choisir un élève —</option>
            {students.items.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName}</option>)}
          </select>
        </label>
        {message && <p className='note'>{message}</p>}
        <Status loading={slots.loading} error={slots.error} />
        {slots.actionError && <p className='alert'>{slots.actionError}</p>}
        {!slots.loading && slots.items.length === 0 && <p className='muted'>Aucun créneau libre pour le moment.</p>}
        <ul className='list'>
          {slots.items.map(s => (
            <li key={s._id} className='card row'>
              <div className='grow'>
                <strong>{formatDate(s.startAt)}</strong>
                <p className='muted'>{tutorById[s.tutorId]?.name ?? 'Tuteur'} · {tutorById[s.tutorId]?.subject}</p>
              </div>
              <button className='btn' disabled={!studentId} onClick={() => book(s)}>Réserver</button>
              <button className='btn btn-ghost' onClick={() => slots.remove(s._id)}>Supprimer</button>
            </li>
          ))}
        </ul>
      </div>
      <aside>
        <form className='card form' onSubmit={publish}>
          <h3>Publier un créneau</h3>
          <select value={form.tutorId} onChange={e => setForm({ ...form, tutorId: e.target.value })} required>
            <option value=''>— tuteur —</option>
            {tutors.items.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
          <label>Début<input type='datetime-local' value={form.startAt} onChange={e => setForm({ ...form, startAt: e.target.value })} required /></label>
          <label>Fin<input type='datetime-local' value={form.endAt} onChange={e => setForm({ ...form, endAt: e.target.value })} required /></label>
          <button className='btn' type='submit'>Publier</button>
        </form>
      </aside>
    </section>
  )
}
