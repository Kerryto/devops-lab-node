import { useMemo, useState } from 'react'
import useCollection from '../hooks/useCollection'
import Status from '../components/Status'

const EMPTY = { tutorId: '', studentName: '', rating: '5', comment: '' }

export default function ReviewsPage () {
  const reviews = useCollection('/reviews')
  const tutors = useCollection('/tutors')
  const tutorName = useMemo(() => Object.fromEntries(tutors.items.map(t => [t._id, t.name])), [tutors.items])
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit (e) {
    e.preventDefault()
    try {
      setError('')
      await reviews.create({ ...form, rating: Number(form.rating) })
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className='layout'>
      <div className='grow'>
        <h2>Avis</h2>
        <Status loading={reviews.loading} error={reviews.error} />
        {reviews.actionError && <p className='alert'>{reviews.actionError}</p>}
        <ul className='list'>
          {reviews.items.map(r => (
            <li key={r._id} className='card row'>
              <div className='grow'>
                <strong>{tutorName[r.tutorId] ?? 'Tuteur'}</strong> <span className='rating'>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                <p className='muted'>{r.comment || 'Sans commentaire'} · {r.studentName}</p>
              </div>
              <button className='btn btn-ghost' onClick={() => reviews.remove(r._id)}>Supprimer</button>
            </li>
          ))}
        </ul>
      </div>
      <aside>
        <form className='card form' onSubmit={handleSubmit}>
          <h3>Laisser un avis</h3>
          <select name='tutorId' value={form.tutorId} onChange={handleChange} required>
            <option value=''>— tuteur —</option>
            {tutors.items.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
          <input name='studentName' value={form.studentName} onChange={handleChange} placeholder='Votre prénom' required />
          <select name='rating' value={form.rating} onChange={handleChange}>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>)}
          </select>
          <textarea name='comment' value={form.comment} onChange={handleChange} placeholder='Commentaire' rows='3' />
          <button className='btn' type='submit'>Publier</button>
          {error && <p className='alert'>{error}</p>}
        </form>
      </aside>
    </section>
  )
}
