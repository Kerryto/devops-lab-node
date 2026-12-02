// Hook personnalisé : centralise chargement + création + modification + suppression
// d'une ressource de l'API (ex. useCollection('/tutors')).
import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export default function useCollection (path, query = '') {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Erreur d'une action (ex. 409 : créneau réservé), affichée sans vider la liste
  const [actionError, setActionError] = useState('')

  const reload = useCallback(async () => {
    try {
      setError('')
      setLoading(true)
      setItems(await api(`${path}${query}`))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [path, query])

  useEffect(() => { reload() }, [reload])

  async function create (body) {
    const created = await api(path, { method: 'POST', body })
    setItems(prev => [...prev, created])
    return created
  }

  async function update (id, body) {
    try {
      setActionError('')
      const updated = await api(`${path}/${id}`, { method: 'PUT', body })
      setItems(prev => prev.map(x => (x._id === id ? updated : x)))
      return updated
    } catch (e) {
      setActionError(e.message)
    }
  }

  async function remove (id) {
    try {
      setActionError('')
      await api(`${path}/${id}`, { method: 'DELETE' })
      // l'élément disparaît sans recharger la page
      setItems(prev => prev.filter(x => x._id !== id))
    } catch (e) {
      setActionError(e.message)
    }
  }

  return { items, loading, error, actionError, reload, create, update, remove }
}
