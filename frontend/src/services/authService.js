import api from './api'

export const registerUser = async (userData) => {
  const response = await api.post('/users/register', userData)
  return response
}

export const loginUser = async (userData) => {
  const response = await api.post('/users/login', userData)
  return response
}

export const getProfile = async () => {
  const response = await api.get('/users/profile')
  return response
}

export const getUserStats = async () => {
  const response = await api.get('/users/stats')
  return response
}

export const updateProfile = async (formData) => {
  const response = await api.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response
}