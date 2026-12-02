import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/tutors', label: 'Tuteurs' },
  { to: '/slots', label: 'Créneaux' },
  { to: '/appointments', label: 'Rendez-vous' },
  { to: '/reviews', label: 'Avis' },
  { to: '/users', label: 'Utilisateurs' }
]

export default function Header () {
  return (
    <header className='header'>
      <div className='header-inner'>
        <NavLink to='/' className='brand'>Tutor<span>Match</span></NavLink>
        <nav className='nav'>
          {LINKS.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
