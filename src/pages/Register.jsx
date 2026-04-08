import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import toast from 'react-hot-toast'

export default function Register() {
  const { register, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.role)
      // Auto-login après inscription
      const role = await login(form.email, form.password)
      toast.success(`Bienvenue ${form.name}`)
      if (role === 'admin')           navigate('/admin')
      else if (role === 'organizer')  navigate('/my-events')
      else                            navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription')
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
            Nouveau compte
          </p>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-none">
            S'<span className="text-[#008080]">inscrire.</span>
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

            {/* Nom */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Nom complet
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="bg-[#F4F7F6] border border-slate-200 p-4 rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all placeholder:normal-case placeholder:font-normal"
              />
            </div>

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

            {/* Rôle */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Je suis
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'user',       label: '🎟️ Spectateur' },
                  { value: 'organizer',  label: '🎪 Organisateur' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: option.value })}
                    className={`p-4 rounded-xl border-2 text-xs font-black uppercase transition-all ${
                      form.role === option.value
                        ? 'border-[#008080] bg-[#E6F2F2] text-[#008080]'
                        : 'border-slate-200 bg-[#F4F7F6] text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-action p-4 text-xs mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>

          </form>
        </div>

        {/* Footer link */}
        <p className="text-center text-xs font-bold text-slate-400 uppercase mt-6">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-[#008080] hover:underline">
            Se connecter
          </Link>
        </p>

      </div>
    </div>
  )
}
