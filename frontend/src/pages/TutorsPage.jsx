import { useMemo, useState } from 'react'
import useCollection from '../hooks/useCollection'
import TutorRow from '../components/TutorRow'
import TutorForm from '../components/TutorForm'
import Status from '../components/Status'

export default function TutorsPage () {
  const [city, setCity] = useState('')
  const [subject, setSubject] = useState('')
  // Les filtres sont envoyés au backend : GET /api/tutors?city=...&subject=...
  const query = useMemo(() => {
    const params = new URLSearchParams()
    if (city.trim()) params.set('city', city.trim())
    if (subject.trim()) params.set('subject', subject.trim())
    return params.toString() ? `?${params}` : ''
  }, [city, subject])

  const tutors = useCollection('/tutors', query)
  const reviews = useCollection('/reviews')

  // Note moyenne de chaque tuteur, calculée à partir des avis
  const ratings = useMemo(() => {
    const acc = {}
    for (const r of reviews.items) {
      acc[r.tutorId] ??= []
      acc[r.tutorId].push(r.rating)
    }
    return Object.fromEntries(Object.entries(acc).map(([id, list]) => [id, list.reduce((a, b) => a + b, 0) / list.length]))
  }, [reviews.items])

  return (
    <section className='layout'>
      <div className='grow'>
        <h2>Tuteurs</h2>
        <div className='filters'>
          <input value={city} onChange={e => setCity(e.target.value)} placeholder='Ville (ex. Paris)' />
          <input value={subject} onChange={e => setSubject(e.target.value)} placeholder='Matière (ex. Physique)' />
        </div>
        <Status loading={tutors.loading} error={tutors.error} />
        {tutors.actionError && <p className='alert'>{tutors.actionError}</p>}
        {!tutors.loading && tutors.items.length === 0 && <p className='muted'>Aucun tuteur ne correspond.</p>}
        <ul className='list'>
          {tutors.items.map(t => (
            <TutorRow key={t._id} tutor={t} rating={ratings[t._id]} onDelete={tutors.remove} />
          ))}
        </ul>
      </div>
      <aside>
        <TutorForm onCreate={tutors.create} />
      </aside>
    </section>
  )
}
