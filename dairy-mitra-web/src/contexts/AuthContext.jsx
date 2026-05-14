import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../api/services'
import { getErrorMessage } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('dm_token')
    const storedUser = localStorage.getItem('dm_user')
    if (storedToken && storedUser) {
      try {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } catch { clearAuth() }
    }
    setLoading(false)
  }, [])

  const clearAuth = () => {
    localStorage.removeItem('dm_token')
    localStorage.removeItem('dm_user')
    setToken(null)
    setUser(null)
  }

  const saveAuth = (userData, tokenStr) => {
    localStorage.setItem('dm_token', tokenStr)
    localStorage.setItem('dm_user', JSON.stringify(userData))
    setToken(tokenStr)
    setUser(userData)
  }

  const login = useCallback(async (loginId, password) => {
    const res = await authAPI.login({ loginId, password })
    const { token: tok, ...userData } = res.data.data
    saveAuth(userData, tok)
    return userData
  }, [])

  const registerOwner = useCallback(async (formData) => {
    const res = await authAPI.registerOwner(formData)
    const { token: tok, ...userData } = res.data.data
    saveAuth(userData, tok)
    return userData
  }, [])

  const registerFarmer = useCallback(async (formData) => {
    const res = await authAPI.registerFarmer(formData)
    const { token: tok, ...userData } = res.data.data
    saveAuth(userData, tok)
    return userData
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    window.location.href = '/login'
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, registerOwner, registerFarmer }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
