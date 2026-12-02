import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

const RESOURCES = [
  { path: '/tutors', label: 'Tuteurs', to: '/tutors' },
  { path: '/slots?available=true', label: 'Créneaux libres', to: '/slots' },
  { path: '/appointments', label: 'Rendez-vous', to: '/appointments' },
  { path: '/reviews', label: 'Avis', to: '/reviews' }
]

export default function HomePage () {
  const [message, setMessage] = useState('')
  const [counts, setCounts] = useState({})

  useEffect(() => {
    // Message d'accueil renvoyé par GET /api (backend Express)
    api('')
      .then(data => setMessage(data.message))
      .catch(() => setMessage('Backend injoignable : lance « node src/index.js » dans backend/'))
    Promise.all(RESOURCES.map(r => api(r.path).then(list => [r.label, list.length]).catch(() => [r.label, '–'])))
      .then(pairs => setCounts(Object.fromEntries(pairs)))
  }, [])

  return (
    <section>
      <div className='hero'>
        <h1>Trouvez le bon tuteur, réservez en un clic.</h1>
        <p className='muted'>{message || 'Connexion à l’API…'}</p>
        <Link className='btn' to='/tutors'>Voir les tuteurs</Link>
      </div>
      <div className='stats'>
        {RESOURCES.map(r => (
          <Link key={r.label} to={r.to} className='card stat'>
            <span className='stat-value'>{counts[r.label] ?? '…'}</span>
            <span className='muted'>{r.label}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
