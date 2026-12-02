import PropTypes from 'prop-types'

// Affiche l'état d'une requête : chargement ou erreur
export default function Status ({ loading, error }) {
  if (loading) return <p className='muted'>Chargement…</p>
  if (error) return <p className='alert'>Erreur : {error}</p>
  return null
}

Status.propTypes = {
  loading: PropTypes.bool,
  error: PropTypes.string
}
