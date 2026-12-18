import { useCallback, useEffect, useState } from 'react'
import api from '../api/client'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [employee, setEmployee] = useState(null)
  const [status, setStatus] = useState('loading')

  const verifySession = useCallback(async () => {
    setStatus('loading')
    try {
      const { data } = await api.get('/auth/me')
      setEmployee(data.data.employee)
      setStatus('authenticated')
    } catch {
      setEmployee(null)
      setStatus('unauthenticated')
    }
  }, [])

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      try {
        const { data } = await api.get('/auth/me')
        if (active) {
          setEmployee(data.data.employee)
          setStatus('authenticated')
        }
      } catch {
        if (active) {
          setEmployee(null)
          setStatus('unauthenticated')
        }
      }
    }
    restoreSession()
    const handleUnauthorized = () => {
      setEmployee(null)
      setStatus('unauthenticated')
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => {
      active = false
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
    }
  }, [])

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    setEmployee(data.data.employee)
    setStatus('authenticated')
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setEmployee(null)
      setStatus('unauthenticated')
    }
  }

  return (
    <AuthContext.Provider value={{ employee, status, verifySession, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

