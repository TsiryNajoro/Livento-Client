import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser]   = useState(null)
  const [loading, setLoading] = useState(true)

  // Recharge le user au démarrage si token présent
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      const name = localStorage.getItem('name')
      const role = localStorage.getItem('role')
      setUser({ name, role, token })
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    const { token, role, name } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('role', role)
    localStorage.setItem('name', name)
    setUser({ token, role, name })
    return role // pour rediriger selon le rôle après login
  }

  const register = async (name, email, password, role) => {
    await api.post('/api/auth/register', { name, email, password, role })
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('name')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)