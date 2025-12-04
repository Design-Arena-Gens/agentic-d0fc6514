import { create } from 'zustand'
import axios from 'axios'

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
})

export const useProjectStore = create((set, get) => ({
  projects: [],
  loading: false,

  fetchProjects: async () => {
    set({ loading: true })
    const response = await axios.get('/api/projects', getAuthHeader())
    set({ projects: response.data, loading: false })
  },

  createProject: async (projectData) => {
    const response = await axios.post('/api/projects', projectData, getAuthHeader())
    set({ projects: [...get().projects, response.data] })
    return response.data
  },

  updateProject: async (id, updates) => {
    const response = await axios.put(`/api/projects/${id}`, updates, getAuthHeader())
    set({
      projects: get().projects.map(p => p._id === id ? response.data : p)
    })
    return response.data
  },

  deleteProject: async (id) => {
    await axios.delete(`/api/projects/${id}`, getAuthHeader())
    set({ projects: get().projects.filter(p => p._id !== id) })
  }
}))
