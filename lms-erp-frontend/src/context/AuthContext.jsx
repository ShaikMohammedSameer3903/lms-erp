import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createApiClient } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [me, setMe] = useState(null)

  useEffect(() => {
    let mounted = true
    if (!token) {
      setMe(null)
      return
    }

    ;(async () => {
      try {
        const api = createApiClient(token)
        const res = await api.get('/api/auth/me')
        if (mounted) setMe(res.data)
      } catch (e) {
        if (mounted) {
          localStorage.removeItem('token')
          setToken(null)
          setMe(null)
        }
      }
    })()

    return () => { mounted = false }
  }, [token])

  const value = useMemo(() => {
    return {
      token,
      me,
      isAuthenticated: Boolean(token),
      login: (newToken) => {
        localStorage.setItem('token', newToken)
        setToken(newToken)
      },
      logout: () => {
        localStorage.removeItem('token')
        setToken(null)
        setMe(null)
      }
    }
  }, [token, me])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
