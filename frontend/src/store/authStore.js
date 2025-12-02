import { create } from 'zustand'
import api from '../utils/api'

export const useAuthStore = create((set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      notificationsUnread: 0,

      login: async (email, password) => {
        set({ loading: true })
        try {
          const response = await api.post('/auth/login/', { email, password })
          const { access, refresh, user } = response.data
          localStorage.setItem('token', access)
          localStorage.setItem('refresh', refresh)
          set({ user, token: access, isAuthenticated: true, loading: false })
          return { success: true }
        } catch (error) {
          set({ loading: false })
          return { success: false, error: error.response?.data?.error || 'Login failed' }
        }
      },

      register: async (data) => {
        set({ loading: true })
        try {
          const response = await api.post('/auth/register/', data)
          const { access, refresh, user } = response.data
          localStorage.setItem('token', access)
          localStorage.setItem('refresh', refresh)
          set({ user, token: access, isAuthenticated: true, loading: false })
          return { success: true }
        } catch (error) {
          set({ loading: false })
          return { success: false, error: error.response?.data || 'Registration failed' }
        }
      },

      logout: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('refresh')
        set({ user: null, token: null, isAuthenticated: false })
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token')
        if (!token) {
          set({ isAuthenticated: false, user: null })
          return
        }

        try {
          const response = await api.get('/auth/me/')
          set({ user: response.data, token, isAuthenticated: true })
        } catch (error) {
          localStorage.removeItem('token')
          localStorage.removeItem('refresh')
          set({ user: null, token: null, isAuthenticated: false })
        }
      },

      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } })
      },

      setNotificationsUnread: (count) => {
        set({ notificationsUnread: count })
      },
    })
)

