import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('raupp_token')
    const stored = localStorage.getItem('raupp_user')
    if (token && stored) {
      try { setUser(JSON.parse(stored)) } catch { /* ignore */ }
    }
    setLoading(false)
  }, [])

  const login = async (email, senha) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    })

    // Safe parse — some Express errors return empty body
    const text = await res.text()
    let data = {}
    try { data = text ? JSON.parse(text) : {} } catch { /* ignore */ }

    if (!res.ok) {
      throw new Error(data.error || data.message || `Erro ${res.status} — verifique e-mail e senha`)
    }

    localStorage.setItem('raupp_token', data.token)
    localStorage.setItem('raupp_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('raupp_token')
    localStorage.removeItem('raupp_user')
    setUser(null)
  }

  const getToken = () => localStorage.getItem('raupp_token')

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !user) navigate('/login', { replace: true })
  }, [user, loading, navigate])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#050506]">
      <div className="w-6 h-6 border-2 border-[#5E6AD2] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return user ? children : null
}
