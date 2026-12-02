import PropTypes from 'prop-types'
import Badge from './Badge'

export default function UserRow ({ user, onDelete, onToggleActive }) {
  return (
    <li className={user.isActive ? 'card row' : 'card row inactive'}>
      <div className='grow'>
        <strong>{user.firstName} {user.lastName}</strong>
        <p className='muted'>{user.email}</p>
      </div>
      <Badge value={user.role} />
      <span className={user.isActive ? 'dot on' : 'dot'}>{user.isActive ? 'Actif' : 'Désactivé'}</span>
      {/* Désactiver / réactiver un compte : PUT /api/users/:id (SCRUM-52) */}
      <button className='btn btn-ghost' onClick={() => onToggleActive(user._id, !user.isActive)}>
        {user.isActive ? 'Désactiver' : 'Réactiver'}
      </button>
      <button className='btn btn-ghost' onClick={() => onDelete(user._id)}>Supprimer</button>
    </li>
  )
}

UserRow.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    firstName: PropTypes.string.isRequired,
    lastName: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    role: PropTypes.oneOf(['STUDENT', 'TUTOR', 'ADMIN']).isRequired,
    isActive: PropTypes.bool
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleActive: PropTypes.func.isRequired
}
