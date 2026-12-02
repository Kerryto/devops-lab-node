// Petit client HTTP : toutes les requêtes passent par le proxy Vite (/api → http://localhost:3000)
export async function api (path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  // Le backend renvoie { error: true, message } en cas d'erreur (400, 404, 409...)
  if (!res.ok) throw new Error(data?.message || `Erreur HTTP ${res.status}`)
  return data
}

export function formatDate (iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}
