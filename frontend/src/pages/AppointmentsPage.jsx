import { useMemo, useState } from 'react'
import useCollection from '../hooks/useCollection'
import Status from '../components/Status'
import Badge from '../components/Badge'

const FILTERS = ['', 'PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED']

export default function AppointmentsPage () {
  const [status, setStatus] = useState('')
  const appointments = useCollection('/appointments', status ? `?status=${status}` : '')
  const tutors = useCollection('/tutors')
  const users = useCollection('/users')
  const tutorName = useMemo(() => Object.fromEntries(tutors.items.map(t => [t._id, t.name])), [tutors.items])
  const userName = useMemo(() => Object.fromEntries(users.items.map(u => [u._id, `${u.firstName} ${u.lastName}`])), [users.items])

  // Le tuteur accepte / refuse : PUT /api/appointments/:id (SCRUM-45)
  const setAppointmentStatus = (id, next) => appointments.update(id, { status: next })

  return (
    <section>
      <h2>Rendez-vous</h2>
      <div className='tabs'>
        {FILTERS.map(f => (
          <button key={f} className={status === f ? 'tab active' : 'tab'} onClick={() => setStatus(f)}>
            {f ? <Badge value={f} /> : 'Tous'}
          </button>
        ))}
      </div>
      <Status loading={appointments.loading} error={appointments.error} />
      {appointments.actionError && <p className='alert'>{appointments.actionError}</p>}
      {!appointments.loading && appointments.items.length === 0 && <p className='muted'>Aucun rendez-vous.</p>}
      <ul className='list'>
        {appointments.items.map(a => (
          <li key={a._id} className='card row'>
            <div className='grow'>
              <strong>{a.subject}</strong> avec {tutorName[a.tutorId] ?? 'un tuteur'}
              <p className='muted'>Élève : {userName[a.studentId] ?? '—'}{a.note && ` · « ${a.note} »`}</p>
            </div>
            <Badge value={a.status} />
            {a.status === 'PENDING' && (
              <>
                <button className='btn' onClick={() => setAppointmentStatus(a._id, 'CONFIRMED')}>Accepter</button>
                <button className='btn btn-ghost' onClick={() => setAppointmentStatus(a._id, 'DECLINED')}>Refuser</button>
              </>
            )}
            {a.status === 'CONFIRMED' && (
              <button className='btn btn-ghost' onClick={() => setAppointmentStatus(a._id, 'CANCELLED')}>Annuler</button>
            )}
            <button className='btn btn-ghost' onClick={() => appointments.remove(a._id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
