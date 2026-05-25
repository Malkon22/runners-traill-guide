import api from './api'

// ── Rutas ────────────────────────────────────────────────────────────────────
export const getAllTrails = async (filters = {}) => {
  const params = new URLSearchParams()
  if (filters.dificultad) params.append('dificultad', filters.dificultad)
  if (filters.tipoTerreno) params.append('tipoTerreno', filters.tipoTerreno)
  if (filters.distanciaMin) params.append('distanciaMin', filters.distanciaMin)
  if (filters.distanciaMax) params.append('distanciaMax', filters.distanciaMax)
  return api.get(`/routes?${params.toString()}`)
}

export const getTrailById = async (id) => api.get(`/routes/${id}`)

export const createTrail = async (formData) =>
  api.post('/routes', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

export const rateTrail = async (id, puntuacion) =>
  api.post(`/routes/${id}/rate`, { puntuacion })

export const toggleFavorite = async (id) => api.post(`/routes/${id}/favorite`)

export const getFavorites = async () => api.get('/routes/favorites')

// ── Comentarios ──────────────────────────────────────────────────────────────
export const getComments = async (rutaId) => api.get(`/comments/${rutaId}`)

export const createComment = async (rutaId, texto, foto = null) => {
  const fd = new FormData()
  fd.append('texto', texto)
  if (foto) fd.append('foto', foto)
  return api.post(`/comments/${rutaId}`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const deleteComment = async (id) => api.delete(`/comments/${id}`)
