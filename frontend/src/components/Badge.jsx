import PropTypes from 'prop-types'

const LABELS = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmé',
  DECLINED: 'Refusé',
  CANCELLED: 'Annulé',
  COMPLETED: 'Terminé',
  STUDENT: 'Élève',
  TUTOR: 'Tuteur',
  ADMIN: 'Admin'
}

export default function Badge ({ value }) {
  return <span className={`badge badge-${value.toLowerCase()}`}>{LABELS[value] ?? value}</span>
}

Badge.propTypes = {
  value: PropTypes.string.isRequired
}
