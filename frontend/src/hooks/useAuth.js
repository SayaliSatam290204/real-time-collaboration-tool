import { useState } from 'react'
import api from '../utils/api'

export default function useAuth() {
  const [user, setUser] = useState(() => {
    const t = localStorage.getItem('token')
    return t ? { token: t } : null
  })

  const login = async (email, password) => {
    try {
      const res = await api.post('/api/auth/login', { email, password })
      console.log('Login response:', res.data)
      
      // Check if login was successful
      if (!res.data.success) {
        console.error('Login failed:', res.data.error)
        throw new Error(res.data.error || 'Login failed')
      }
      
      // Extract token from response (try multiple paths)
      const token = res.data.token || res.data.data?.token || res.data.data
      
      if (!token) {
        console.error('No token in response:', res.data)
        throw new Error('No token received from server')
      }
      
      console.log('Token received, storing in localStorage')
      localStorage.setItem('token', token)
      setUser({ token })
      
      // Verify it was stored
      const stored = localStorage.getItem('token')
      console.log('Token verified in localStorage:', !!stored)
      
      return res
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return { user, login, logout }
}
