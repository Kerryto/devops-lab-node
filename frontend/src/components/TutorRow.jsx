import PropTypes from 'prop-types'

export default function TutorRow ({ tutor, rating, onDelete }) {
  return (
    <li className='card row'>
      <div className='grow'>
        <strong>{tutor.name}</strong>
        <p className='muted'>{tutor.subject} · {tutor.city || 'Ville non précisée'}</p>
      </div>
      <span className='rating' title='Note moyenne'>{rating ? `★ ${rating.toFixed(1)}` : 'Pas d’avis'}</span>
      <span className='price'>{tutor.price} €/h</span>
      <button className='btn btn-ghost' onClick={() => onDelete(tutor._id)}>Supprimer</button>
    </li>
  )
}

TutorRow.propTypes = {
  tutor: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    subject: PropTypes.string.isRequired,
    city: PropTypes.string,
    price: PropTypes.number
  }).isRequired,
  rating: PropTypes.number,
  onDelete: PropTypes.func.isRequired
}
