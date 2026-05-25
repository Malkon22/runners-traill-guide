import api from './api'

export const startActivity = (rutaId) => api.post('/activities/start', { rutaId })
export const getActiveActivity = () => api.get('/activities/active')
export const togglePause = (id) => api.put(`/activities/${id}/toggle-pause`)
export const finishActivity = (id, data) => api.put(`/activities/${id}/finish`, data)
export const getUserActivities = () => api.get('/activities')
