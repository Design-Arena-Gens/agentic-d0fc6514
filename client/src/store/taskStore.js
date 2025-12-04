import { create } from 'zustand'
import axios from 'axios'

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
})

export const useTaskStore = create((set, get) => ({
  tasks: [],
  loading: false,

  fetchTasks: async (projectId = null) => {
    set({ loading: true })
    const url = projectId ? `/api/tasks?projectId=${projectId}` : '/api/tasks'
    const response = await axios.get(url, getAuthHeader())
    set({ tasks: response.data, loading: false })
  },

  createTask: async (taskData) => {
    const response = await axios.post('/api/tasks', taskData, getAuthHeader())
    set({ tasks: [...get().tasks, response.data] })
    return response.data
  },

  updateTask: async (id, updates) => {
    const response = await axios.put(`/api/tasks/${id}`, updates, getAuthHeader())
    set({
      tasks: get().tasks.map(t => t._id === id ? response.data : t)
    })
    return response.data
  },

  deleteTask: async (id) => {
    await axios.delete(`/api/tasks/${id}`, getAuthHeader())
    set({ tasks: get().tasks.filter(t => t._id !== id) })
  }
}))
