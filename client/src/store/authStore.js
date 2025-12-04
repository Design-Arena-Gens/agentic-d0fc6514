import { create } from 'zustand'
import axios from 'axios'

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),

  login: async (email, password) => {
    const response = await axios.post('/api/auth/login', { email, password })
    localStorage.setItem('token', response.data.token)
    set({ user: response.data.user, token: response.data.token })
    return response.data
  },

  register: async (name, email, password) => {
    const response = await axios.post('/api/auth/register', { name, email, password })
    localStorage.setItem('token', response.data.token)
    set({ user: response.data.user, token: response.data.token })
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const response = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      set({ user: response.data, token })
    } catch (error) {
      localStorage.removeItem('token')
      set({ user: null, token: null })
    }
  }
}))
