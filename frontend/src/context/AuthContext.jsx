import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../utils/api'
import { toast } from 'sonner'

const AuthContext = createContext(null)

/**
 * AuthProvider — wraps the entire app to provide auth state globally
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount, restore session from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('cloudvault_user')
    const token = localStorage.getItem('cloudvault_token')
    if (storedUser && token) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  /**
   * Register a new account
   */
  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    localStorage.setItem('cloudvault_token', data.token)
    localStorage.setItem('cloudvault_user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success(`Welcome to CloudVault, ${data.user.name}! 🎉`)
    return data
  }, [])

  /**
   * Login with email and password
   */
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('cloudvault_token', data.token)
    localStorage.setItem('cloudvault_user', JSON.stringify(data.user))
    setUser(data.user)
    toast.success(`Welcome back, ${data.user.name}!`)
    return data
  }, [])

  /**
   * Logout — clear all auth state
   */
  const logout = useCallback(() => {
    localStorage.removeItem('cloudvault_token')
    localStorage.removeItem('cloudvault_user')
    setUser(null)
    toast.success('Log out successfully.')
  }, [])

  /**
   * Refresh the user object from the API
   */
  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me')
      setUser(data.user)
      localStorage.setItem('cloudvault_user', JSON.stringify(data.user))
    } catch {
      // Token may have expired — logout
      logout()
    }
  }, [logout])

  /**
   * Update user profile (name)
   */
  const updateProfile = useCallback(async (name) => {
    const { data } = await api.put('/auth/profile', { name })
    setUser(data.user)
    localStorage.setItem('cloudvault_user', JSON.stringify(data.user))
    toast.success('Profile updated.')
    return data
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    refreshUser,
    updateProfile,
    setUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * Hook to access auth context
 */
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export default AuthContext
