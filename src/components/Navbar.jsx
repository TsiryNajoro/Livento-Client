import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    toast((t) => (
      <div className="flex flex-col gap-3 text-left">
        <p className="text-[10px] font-black uppercase tracking-wide">
          Confirmer la deconnexion ?
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              toast.dismiss(t.id)
              logout()
              navigate('/')
              toast.success('Deconnexion reussie')
            }}
            className="rounded-lg bg-white/20 px-3 py-2 text-[10px] font-black uppercase"
          >
            Oui
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="rounded-lg border border-white/30 px-3 py-2 text-[10px] font-black uppercase"
          >
            Annuler
          </button>
        </div>
      </div>
    ), { duration: 5000 })
  }

  const navLink = (to, label) => {
    const isActive = location.pathname === to
    return (
      <Link
        to={to}
        className={`text-[11px] font-bold uppercase tracking-wide transition-all px-3 py-1.5 rounded-lg ${
          isActive
            ? 'bg-[#E6F2F2] text-[#008080]'
            : 'text-slate-400 hover:text-[#008080] hover:bg-[#F4F7F6]'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <nav className="bg-white border-b border-slate-100 py-3.5 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 flex items-center gap-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 bg-black rounded-lg flex items-center justify-center">
            <span className="text-white font-black text-base italic">L</span>
          </div>
          <span className="text-lg font-black tracking-tighter uppercase">Livento.</span>
        </Link>

        {/* Nav links — gauche, après le logo */}
        <div className="hidden md:flex items-center gap-1">
          {!user && navLink('/', 'Explorer')}

          {user?.role === 'user' && (
            <>
              {navLink('/', 'Explorer')}
              {navLink('/my-tickets', 'Mes Billets')}
            </>
          )}

          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <>
              {navLink('/', 'Explorer')}
              {navLink('/create-event', 'Créer un event')}
              {navLink('/my-events', 'Mes Events')}
              {user?.role === 'admin' && navLink('/admin', 'Admin')}
            </>
          )}
        </div>

        {/* Droite — user + auth */}
        <div className="flex items-center gap-3 ml-auto">

          {!user ? (
            <>
              <Link
                to="/login"
                className="text-[11px] font-bold uppercase text-slate-400 hover:text-[#008080] transition"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="bg-white border-2 border-[#008080] text-[#008080] font-black px-5 py-2 rounded-full text-[11px] hover:bg-[#008080] hover:text-white transition uppercase"
              >
                S'inscrire
              </Link>
            </>
          ) : (
            <>
              {/* User badge */}
              <div className="hidden md:flex items-center gap-2 bg-[#F4F7F6] border border-slate-100 px-3 py-1.5 rounded-xl">
                <div className="w-5 h-5 rounded-full bg-[#008080] flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold" style={{ fontSize: '9px' }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-slate-600">
                  {user.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="border border-slate-200 text-slate-400 font-bold px-4 py-1.5 rounded-xl text-[11px] hover:border-red-300 hover:text-red-400 transition uppercase"
              >
                Déconnexion
              </button>
            </>
          )}
        </div>

      </div>
    </nav>
  )
}
