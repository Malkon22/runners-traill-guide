import api from './api'

const BASE = '/admin'

export const getAdminStats = () => api.get(`${BASE}/stats`)
export const getAdminTrails = () => api.get(`${BASE}/routes`)
export const getAdminUsers = () => api.get(`${BASE}/users`)

export const adminCreateTrail = (formData) =>
  api.post(`${BASE}/routes`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })

export const adminUpdateTrail = (id, formData) =>
  api.put(`${BASE}/routes/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })

export const adminDeleteTrail = (id) => api.delete(`${BASE}/routes/${id}`)
