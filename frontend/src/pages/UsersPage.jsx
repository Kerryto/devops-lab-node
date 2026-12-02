import { useState } from 'react'
import useCollection from '../hooks/useCollection'
import UserRow from '../components/UserRow'
import Status from '../components/Status'

const EMPTY = { firstName: '', lastName: '', email: '', role: 'STUDENT' }

export default function UsersPage () {
  const users = useCollection('/users')
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit (e) {
    e.preventDefault()
    try {
      setError('')
      await users.create(form)
      setForm(EMPTY)
    } catch (err) {
      setError(err.message) // ex. 409 : email déjà utilisé
    }
  }

  return (
    <section className='layout'>
      <div className='grow'>
        <h2>Utilisateurs</h2>
        <Status loading={users.loading} error={users.error} />
        {users.actionError && <p className='alert'>{users.actionError}</p>}
        <ul className='list'>
          {users.items.map(u => (
            <UserRow
              key={u._id}
              user={u}
              onDelete={users.remove}
              onToggleActive={(id, isActive) => users.update(id, { isActive })}
            />
          ))}
        </ul>
      </div>
      <aside>
        <form className='card form' onSubmit={handleSubmit}>
          <h3>Créer un compte</h3>
          <input name='firstName' value={form.firstName} onChange={handleChange} placeholder='Prénom' required />
          <input name='lastName' value={form.lastName} onChange={handleChange} placeholder='Nom' required />
          <input name='email' type='email' value={form.email} onChange={handleChange} placeholder='Email' required />
          <select name='role' value={form.role} onChange={handleChange}>
            <option value='STUDENT'>Élève</option>
            <option value='TUTOR'>Tuteur</option>
            <option value='ADMIN'>Admin</option>
          </select>
          <button className='btn' type='submit'>Créer</button>
          {error && <p className='alert'>{error}</p>}
        </form>
      </aside>
    </section>
  )
}
