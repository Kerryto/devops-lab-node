import { useState } from 'react'
import PropTypes from 'prop-types'

const EMPTY = { name: '', subject: '', city: '', price: '' }

// Formulaire contrôlé : chaque champ est lié au state
export default function TutorForm ({ onCreate }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  function handleChange (e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit (e) {
    e.preventDefault()
    try {
      setError('')
      await onCreate({ ...form, price: Number(form.price) || 0 })
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className='card form' onSubmit={handleSubmit}>
      <h3>Ajouter un tuteur</h3>
      <input name='name' value={form.name} onChange={handleChange} placeholder='Nom' required />
      <input name='subject' value={form.subject} onChange={handleChange} placeholder='Matière' required />
      <input name='city' value={form.city} onChange={handleChange} placeholder='Ville' />
      <input name='price' type='number' min='0' value={form.price} onChange={handleChange} placeholder='Prix (€/h)' />
      <button className='btn' type='submit'>Ajouter</button>
      {error && <p className='alert'>{error}</p>}
    </form>
  )
}

TutorForm.propTypes = {
  onCreate: PropTypes.func.isRequired
}
