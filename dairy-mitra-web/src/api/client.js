import axios from 'axios'
import { applyMockInterceptors } from './mockInterceptor'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://dairymitra-production.up.railway.app/api'

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Apply mock interceptors first (no-op if not in demo mode)
applyMockInterceptors(apiClient)

// Real JWT interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dm_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// 401 handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('dm_token')
      localStorage.removeItem('dm_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
