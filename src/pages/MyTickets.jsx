import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import TicketCard from '../components/TicketCard'
import { useAuth } from '../context/AuthContext'

const FILTERS = [
  ['all', 'Tous'],
  ['valid', 'Valides'],
  ['used', 'Utilises'],
  ['cancelled', 'Annules'],
]

export default function MyTickets() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/api/tickets/my')
      setTickets(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de charger vos billets')
    } finally {
      setLoading(false)
    }
  }

  const stats = useMemo(() => {
    const now = Date.now()
    const valid = tickets.filter((ticket) => ticket.status === 'valid').length
    const upcoming = tickets.filter((ticket) => {
      if (ticket.status !== 'valid' || !ticket.event?.date) return false
      return new Date(ticket.event.date).getTime() >= now
    }).length
    const withQr = tickets.filter((ticket) => Boolean(ticket.qrCode)).length

    return { valid, upcoming, withQr }
  }, [tickets])

  const nextTicket = useMemo(() => {
    const now = Date.now()
    return [...tickets]
      .filter((ticket) => ticket.status === 'valid' && ticket.event?.date)
      .sort((a, b) => new Date(a.event.date) - new Date(b.event.date))
      .find((ticket) => new Date(ticket.event.date).getTime() >= now)
  }, [tickets])

  const filteredTickets = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return tickets.filter((ticket) => {
      const matchesStatus = activeFilter === 'all' || ticket.status === activeFilter

      if (!matchesStatus) return false
      if (!normalizedQuery) return true

      const searchableParts = [
        ticket.event?.title,
        ticket.event?.location?.city,
        ticket.event?.location?.address,
        ticket._id?.slice(-6),
        formatLongDate(ticket.event?.date),
        formatShortDate(ticket.createdAt),
      ]

      return searchableParts
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedQuery))
    })
  }, [activeFilter, searchQuery, tickets])

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10 md:py-12">
        <section className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6 items-stretch mb-10">
          <div className="relative overflow-hidden rounded-[30px] bg-[linear-gradient(135deg,#0f172a_0%,#0f766e_50%,#d8faf3_145%)] text-white p-7 md:p-8">
            <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute -bottom-12 -left-8 w-36 h-36 rounded-full border border-white/15"></div>

            <div className="relative">
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-white/60 mb-3">
                Espace utilisateur
              </p>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none max-w-xl">
                Mes billets, <span className="text-[#DFFAF5]">prets a scanner.</span>
              </h1>
              <p className="max-w-2xl text-sm text-white/80 leading-7 mt-5">
                Retrouvez vos achats, gardez vos QR codes a portee de main et suivez vos prochaines sorties depuis une seule page.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <Link to="/" className="btn-action px-6 py-3 text-[11px]">
                  Explorer d'autres events
                </Link>
                <button
                  type="button"
                  onClick={fetchTickets}
                  className="px-6 py-3 rounded-xl border border-white/20 text-[11px] font-black uppercase tracking-[0.08em] text-white hover:bg-white/10 transition-all"
                >
                  Rafraichir
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-4">
            <QuickStat label="Billets" value={String(tickets.length)} />
            <QuickStat label="A venir" value={String(stats.upcoming)} teal />
            <QuickStat label="QR disponibles" value={String(stats.withQr)} />
          </div>
        </section>

        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="w-8 h-8 border-[3px] border-[#008080] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-100 text-red-500 text-[11px] font-medium p-5 rounded-xl text-center">
            {error}
          </div>
        ) : tickets.length === 0 ? (
          <div className="ticket-card flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full border border-slate-100 bg-white flex items-center justify-center mb-5">
              <i className="fa-solid fa-ticket text-slate-300 text-xl"></i>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 mb-3">
              Aucun billet
            </p>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-3">
              Votre collection est encore vide
            </h2>
            <p className="max-w-lg text-sm text-slate-500 mb-6 leading-7">
              Explorez les evenements disponibles, finalisez un achat puis revenez ici pour retrouver vos billets et leurs QR codes.
            </p>
            <Link to="/" className="btn-action px-6 py-3 text-[11px]">
              Explorer les events
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-5">
              <div className="ticket-card p-6 md:p-7">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
                  Resume
                </p>
                <h2 className="text-2xl font-black uppercase tracking-tight mb-3">
                  Vos acces du moment
                </h2>
                <p className="text-sm text-slate-500 leading-7 mb-6">
                  {stats.valid} billet{stats.valid > 1 ? 's' : ''} actif{stats.valid > 1 ? 's' : ''}, dont {stats.upcoming} pour des evenements a venir.
                </p>

                <div className="flex flex-wrap gap-3">
                  {FILTERS.map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setActiveFilter(value)}
                      className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.16em] transition-all ${
                        activeFilter === value
                          ? 'bg-[#008080] text-white shadow-[0_12px_24px_rgba(0,128,128,0.18)]'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-5">
                  <label className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 mb-2 block">
                    Rechercher un billet
                  </label>
                  <div className="relative">
                    <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-sm"></i>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Event, lieu, date ou numero"
                      className="w-full rounded-2xl border border-slate-200 bg-[#F8FBFB] py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition-all focus:border-[#008080] focus:ring-2 focus:ring-[#008080]/12"
                    />
                  </div>
                </div>
              </div>

              <div className="ticket-card p-6 md:p-7 bg-[linear-gradient(135deg,#ffffff_0%,#f4fbfa_100%)]">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
                  Prochain acces
                </p>
                {nextTicket ? (
                  <>
                    <h2 className="text-2xl font-black uppercase tracking-tight mb-3">
                      {nextTicket.event?.title}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <MiniFact label="Date" value={formatLongDate(nextTicket.event?.date)} />
                      <MiniFact label="Ville" value={nextTicket.event?.location?.city || '-'} />
                      <MiniFact label="Ticket" value={`#${nextTicket._id?.slice(-6).toUpperCase()}`} />
                    </div>
                    <p className="text-sm text-slate-500 leading-7 mt-5">
                      Vous pouvez deja retrouver votre billet ci-dessous et afficher le QR code au moment voulu.
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-2xl font-black uppercase tracking-tight mb-3">
                      Aucun event a venir
                    </h2>
                    <p className="text-sm text-slate-500 leading-7">
                      Vos billets restent disponibles ici, meme pour les evenements deja passes ou utilises.
                    </p>
                  </>
                )}
              </div>
            </section>

            <section className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
              {filteredTickets.length === 0 ? (
                <div className="ticket-card p-8 text-center xl:col-span-2">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">
                    Aucun resultat
                  </p>
                  <p className="text-sm text-slate-500">
                    Aucun billet ne correspond au filtre selectionne.
                  </p>
                </div>
              ) : (
                filteredTickets.map((ticket) => (
                  <TicketCard key={ticket._id} ticket={ticket} viewerName={user?.name || ''} />
                ))
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

function QuickStat({ label, value, teal }) {
  return (
    <div className={`rounded-[24px] border p-5 ${
      teal
        ? 'border-[#008080]/15 bg-[#E6F2F2]'
        : 'border-slate-100 bg-white'
    }`}>
      <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-2">
        {label}
      </p>
      <p className={`text-3xl font-black uppercase tracking-tight ${
        teal ? 'text-[#008080]' : 'text-slate-900'
      }`}>
        {value}
      </p>
    </div>
  )
}

function MiniFact({ label, value }) {
  return (
    <div>
      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 mb-1">
        {label}
      </p>
      <p className="text-[11px] font-black uppercase tracking-[0.12em] text-slate-800">
        {value}
      </p>
    </div>
  )
}

function formatLongDate(date) {
  if (!date) return '-'

  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatShortDate(date) {
  if (!date) return '-'

  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
