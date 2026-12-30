const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || `Erreur ${res.status}`)
  return data
}

// ── Filières ───────────────────────────────────────────────
export const filieresApi = {
  list: (params = {}) => {
    // Ne pas inclure les valeurs vides, null ou undefined
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'undefined')
    )
    const qs = new URLSearchParams(clean).toString()
    return request(`/filieres${qs ? '?' + qs : ''}`)
  },
  get: (id) => request(`/filieres/${id}`),
  stats: () => request('/filieres/stats/resume'),
}

// ── Orientation ────────────────────────────────────────────
export const orientationApi = {
  calculerMoyenne: (body) =>
    request('/orientation/moyenne', { method: 'POST', body: JSON.stringify(body) }),

  orienter: (body) =>
    request('/orientation', { method: 'POST', body: JSON.stringify(body) }),
}

// ── Chat ───────────────────────────────────────────────────
export const chatApi = {
  sendMessage: (body) =>
    request('/chat', { method: 'POST', body: JSON.stringify(body) }),

  getHistory: (sessionId) =>
    request(`/chat/${sessionId}/history`),

  deleteSession: (sessionId) =>
    request(`/chat/${sessionId}`, { method: 'DELETE' }),
}

// ── Healthcheck ────────────────────────────────────────────
export const healthApi = {
  check: () => fetch('/health').then(r => r.json()),
}
