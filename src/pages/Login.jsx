import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const role = await login(form.email, form.password)
      toast.success('Bienvenue sur Livento')
      if (role === 'admin')      navigate('/admin')
      else if (role === 'organizer') navigate('/my-events')
      else navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <div className="max-w-md mx-auto px-6 py-20">

        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400 mb-3">
            Bienvenue
          </p>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-none">
            Se <span className="text-[#008080]">connecter.</span>
          </h1>
        </div>

        {/* Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8">

          {/* Erreur */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 text-xs font-bold uppercase p-4 rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="vous@exemple.com"
                required
                className="bg-[#F4F7F6] border border-slate-200 p-4 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all placeholder:normal-case placeholder:font-normal"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Mot de passe
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="bg-[#F4F7F6] border border-slate-200 p-4 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-action p-4 text-xs mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>

          </form>
        </div>

        {/* Footer link */}
        <p className="text-center text-xs font-bold text-slate-400 uppercase mt-6">
          Pas encore de compte ?{' '}
          <Link to="/register" className="text-[#008080] hover:underline">
            S'inscrire
          </Link>
        </p>

      </div>
    </div>
  )
}
