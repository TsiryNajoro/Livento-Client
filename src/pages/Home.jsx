import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import EventCard from '../components/EventCard'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = [
  'Concert', 'Exposition', 'Théâtre', 'Festival', 'Sport',
  'Conférence', 'Comédie', 'Cinéma', 'Atelier',
  'Soirée dansante', 'Cabaret', 'Autre'
]

export default function Home() {
  const { user } = useAuth()

  return user ? <AuthenticatedHome /> : <GuestHome />
}

function AuthenticatedHome() {
  const { user } = useAuth()
  const {
    events,
    loading,
    error,
    filters,
    setFilters,
    fetchEvents,
  } = useEventExplorer()
  const {
    events: showcaseEvents,
    loading: showcaseLoading,
    error: showcaseError,
  } = useShowcaseEvents()

  const handleSearch = (e) => {
    e.preventDefault()
    fetchEvents()
  }

  const handleCategory = (cat) => {
    const next = { ...filters, category: cat }
    setFilters(next)
    fetchEvents(next)
  }

  const handleFree = () => {
    const next = { ...filters, isFree: filters.isFree === 'true' ? '' : 'true' }
    setFilters(next)
    fetchEvents(next)
  }

  const handlePast = () => {
    const next = { ...filters, showPast: !filters.showPast }
    setFilters(next)
    fetchEvents(next)
  }

  const isOrganizerView = user?.role === 'organizer' || user?.role === 'admin'

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <header className="py-10 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-3">
            {isOrganizerView ? 'Espace organisateur' : 'Plateforme de billetterie'}
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 uppercase leading-none">
            {isOrganizerView ? (
              <>
                Pilotez vos <span className="text-[#008080]">evenements.</span>
              </>
            ) : (
              <>
                Vos billets en <span className="text-[#008080]">un clic.</span>
              </>
            )}
          </h1>
          <p className="max-w-2xl text-sm text-slate-500 mb-7">
            {isOrganizerView
              ? "Explorez le catalogue public tout en gardant la main sur vos creations, vos publications et votre espace de gestion."
              : "Retrouvez vos prochaines sorties, filtrez par ville ou categorie et reservez vos places plus vite."}
          </p>

          {isOrganizerView && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-7">
              <Link
                to="/create-event"
                className="ticket-card p-5 hover:border-[#008080] transition-all"
              >
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-2">
                  Action rapide
                </p>
                <h2 className="text-lg font-black uppercase tracking-tight mb-2">
                  Creer un event
                </h2>
                <p className="text-sm text-slate-500 leading-6">
                  Lancez une nouvelle publication avec le meme theme que la plateforme.
                </p>
              </Link>

              <Link
                to="/my-events"
                className="ticket-card p-5 hover:border-[#008080] transition-all"
              >
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-2">
                  Gestion
                </p>
                <h2 className="text-lg font-black uppercase tracking-tight mb-2">
                  Mes evenements
                </h2>
                <p className="text-sm text-slate-500 leading-6">
                  Retrouvez vos publications, suivez leur etat et gardez une vue d'ensemble.
                </p>
              </Link>

              <div className="ticket-card p-5 bg-[linear-gradient(135deg,#ffffff_0%,#f4fbfa_100%)]">
                <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-2">
                  Exploration
                </p>
                <h2 className="text-lg font-black uppercase tracking-tight mb-2">
                  Veille inspirante
                </h2>
                <p className="text-sm text-slate-500 leading-6">
                  Parcourez les autres formats d'evenements sans interface d'achat, pour rester dans une logique organisateur.
                </p>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <section className="space-y-5">
          <SectionHeader
            title="En ce moment"
            subtitle="Nouveaux events a surveiller"
          />

          {showcaseLoading ? (
            <EventsState loading error="" empty={false} emptyLabel="" />
          ) : showcaseError ? (
            <EventsState loading={false} error={showcaseError} empty={false} emptyLabel="" />
          ) : showcaseEvents.length > 0 ? (
            <ShowcaseRail events={showcaseEvents} />
          ) : null}
        </section>

        <section className="ticket-card p-4 md:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
                Explorer
              </p>
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Filtrez puis faites defiler
              </h2>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 md:grid-cols-4 gap-3"
          >
            <div className="md:col-span-2 relative">
              <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
              <input
                type="text"
                placeholder="Ville..."
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                className="w-full bg-[#F4F7F6] border border-slate-100 py-3 pl-10 pr-4 rounded-xl text-[11px] outline-none focus:ring-2 focus:ring-[#008080]/20 transition-all placeholder:text-slate-300"
              />
            </div>
            <div className="relative">
              <i className="fa-solid fa-calendar absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-xs"></i>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                className="w-full bg-[#F4F7F6] border border-slate-100 py-3 pl-10 pr-4 rounded-xl text-[11px] outline-none focus:ring-2 focus:ring-[#008080]/20 transition-all appearance-none text-slate-500"
              />
            </div>
            <button type="submit" className="btn-action py-3 text-[11px]">
              Rechercher
            </button>
          </form>

          <div className="flex items-center gap-0 overflow-x-auto scrollbar-hide border-t border-slate-100 pt-1">
            <div className="flex items-center gap-1.5 py-3 pr-5 mr-5 border-r border-slate-100 flex-shrink-0">
              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-300 mr-1 whitespace-nowrap">
                Categorie
              </span>
              {['Tous', ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase whitespace-nowrap transition-all ${filters.category === cat
                    ? 'bg-[#008080] text-white'
                    : 'text-slate-400 hover:text-[#008080] hover:bg-[#F4F7F6]'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {!isOrganizerView && (
              <div className="flex items-center gap-1.5 py-3 flex-shrink-0">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-300 mr-1">
                  Prix
                </span>
                <button
                  type="button"
                  onClick={handleFree}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${filters.isFree === 'true'
                    ? 'bg-[#008080] text-white'
                    : 'text-slate-400 hover:text-[#008080] hover:bg-[#F4F7F6]'
                    }`}
                >
                  Gratuit
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5 py-3 flex-shrink-0">
              <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-300 mr-1">
                Afficher
              </span>
              <button
                type="button"
                onClick={handlePast}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${filters.showPast
                  ? 'bg-[#008080] text-white'
                  : 'text-slate-400 hover:text-[#008080] hover:bg-[#F4F7F6]'
                  }`}
              >
                {filters.showPast ? 'Cacher les passés' : 'Voir les passés'}
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-5 pb-4">
          <SectionHeader
            title={isOrganizerView ? 'Catalogue filtre' : 'Resultats filtres'}
            subtitle={`${events.length} evenement${events.length > 1 ? 's' : ''}`}
          />

          <EventsState
            loading={loading}
            error={error}
            empty={events.length === 0}
            emptyLabel="Aucun evenement trouve"
          />

          {!loading && !error && events.length > 0 && (
            <FilteredEventsScroller events={events} />
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}

function GuestHome() {
  const { events, loading, error } = useEventExplorer()
  const featuredEvents = events.slice(0, 4)

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <header className="relative overflow-hidden border-b border-slate-100 bg-white">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-16 right-0 h-56 w-56 rounded-full bg-[#E6F2F2]" />
          <div className="absolute bottom-0 left-[-40px] h-40 w-40 rounded-full border border-[#008080]/10" />
        </div>

        <div className="max-w-6xl mx-auto px-6 py-14 md:py-18 relative">
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-stretch">
            <div className="flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-[0.34em] text-slate-400 mb-4">
                Explorer sans limite
              </p>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.95] mb-5">
                Checkez tous les <span className="text-[#008080]">events</span>,
                <br />
                n'importe ou,
                <br />
                n'importe quand.
              </h1>
              <p className="max-w-2xl text-sm md:text-base text-slate-500 leading-7 mb-8">
                Decouvrez les prochains concerts, festivals, spectacles et sorties.
                Authentifiez vous pour reserver vos places et suivre vos billets depuis
                une interface faite pour vous.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/login" className="btn-action px-6 py-3 text-[11px] text-center">
                  S'authentifier
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase text-slate-600 hover:border-[#008080] hover:text-[#008080] transition-all text-center"
                >
                  Creer un compte
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <GuestMetric
                icon="fa-ticket"
                label="Reservation rapide"
                text="Connectez vous pour bloquer vos places en quelques clics."
              />
              <GuestMetric
                icon="fa-compass"
                label="Evenements partout"
                text="Explorez par ville, style ou ambiance selon vos envies."
              />
              <GuestMetric
                icon="fa-calendar-check"
                label="Suivi simplifie"
                text="Retrouvez vos billets et vos sorties a venir au meme endroit."
              />
              <GuestMetric
                icon="fa-bolt"
                label="Theme Livento"
                text="Une interface claire, moderne et toujours orientee action."
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="mb-10">
          <div className="ticket-card p-6 md:p-7 bg-[linear-gradient(135deg,#ffffff_0%,#f6fbfb_100%)]">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.24em] text-slate-400 mb-2">
                  Avant la connexion
                </p>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-none mb-3">
                  Explorez d'abord. <span className="text-[#008080]">Reservez ensuite.</span>
                </h2>
                <p className="max-w-2xl text-sm text-slate-500 leading-7">
                  Parcourez deja les evenements disponibles. Pour finaliser une reservation,
                  il suffit ensuite de vous connecter.
                </p>
              </div>

              <div className="flex gap-3">
                <Link
                  to="/login"
                  className="px-5 py-3 rounded-xl border border-[#008080] text-[#008080] text-[11px] font-black uppercase hover:bg-[#008080] hover:text-white transition-all"
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-3 rounded-xl bg-slate-900 text-white text-[11px] font-black uppercase hover:bg-slate-700 transition-all"
                >
                  Inscription
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-7">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
                Selection publique
              </p>
              <h2 className="text-2xl font-black uppercase tracking-tight">
                Quelques events a decouvrir
              </h2>
            </div>
            <Link
              to="/login"
              className="hidden md:inline-flex items-center gap-2 text-[10px] font-black uppercase text-[#008080]"
            >
              Se connecter pour reserver
              <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </div>

          <EventsState
            loading={loading}
            error={error}
            empty={featuredEvents.length === 0}
            emptyLabel="Aucun evenement disponible pour le moment"
          />

          {!loading && !error && featuredEvents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredEvents.map((event) => (
                <div key={event._id} className="relative">
                  <EventCard event={event} />
                  <div className="mt-3 flex items-center justify-between px-1">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Reservation apres connexion
                    </span>
                    <Link
                      to="/login"
                      className="text-[10px] font-black uppercase text-[#008080]"
                    >
                      Login
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}

function useEventExplorer() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    city: '',
    date: '',
    category: 'Tous',
    isFree: '',
    showPast: false,
  })

  const fetchEvents = useCallback(async (nextFilters = filters) => {
    setLoading(true)
    setError('')
    try {
      const params = {}
      if (nextFilters.city) params.city = nextFilters.city
      if (nextFilters.date) params.date = nextFilters.date
      if (nextFilters.category !== 'Tous') params.category = nextFilters.category
      if (nextFilters.isFree !== '') params.isFree = nextFilters.isFree
      const res = await api.get('/api/events', { params })
      const now = Date.now()
      const filtered = nextFilters.showPast
        ? res.data
        : res.data.filter((event) => getEventEndTime(event) >= now)
      setEvents(filtered)
    } catch {
      setError('Impossible de charger les evenements')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  return {
    events,
    loading,
    error,
    filters,
    setFilters,
    fetchEvents,
  }
}

function useShowcaseEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchShowcaseEvents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/api/events')
      setEvents(selectShowcaseEvents(res.data))
    } catch {
      setError('Impossible de charger la vitrine')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchShowcaseEvents()
  }, [fetchShowcaseEvents])

  return {
    events,
    loading,
    error,
  }
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-lg font-black uppercase tracking-tight italic">
        {title}
        <span className="ml-3 text-sm font-bold text-slate-400 normal-case not-italic">
          {subtitle}
        </span>
      </h2>
    </div>
  )
}

function EventsState({ loading, error, empty, emptyLabel }) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="w-8 h-8 border-[3px] border-[#008080] border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-100 text-red-500 text-[11px] font-medium p-5 rounded-xl text-center">
        {error}
      </div>
    )
  }

  if (empty) {
    return (
      <div className="ticket-card flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 border border-slate-100 rounded-full flex items-center justify-center mb-4">
          <i className="fa-solid fa-calendar-xmark text-slate-300"></i>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          {emptyLabel}
        </p>
      </div>
    )
  }

  return null
}

function ShowcaseRail({ events }) {
  const loopedEvents = events.length > 1 ? [...events, ...events] : events

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-[linear-gradient(135deg,#fbfefd_0%,#eef8f6_100%)] p-4 md:p-5">
      <div
        className="flex w-max gap-4 will-change-transform hover:[animation-play-state:paused]"
        style={{
          animation: events.length > 1 ? 'showcase-scroll 34s linear infinite' : 'none',
        }}
      >
        {loopedEvents.map((event, index) => (
          <ShowcaseEventCard
            key={`${event._id}-${index}`}
            event={event}
          />
        ))}
      </div>

      <style>{`
        @keyframes showcase-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(calc(-50% - 8px)); }
        }
      `}</style>
    </div>
  )
}

function ShowcaseEventCard({ event }) {
  const dateLabel = formatShowcaseDate(event)
  const city = event.location?.city || 'Lieu a confirmer'
  const image = event.images?.[0]
  const priceLabel = event.isFree ? 'Gratuit' : `${formatPrice(event.price)} Ar`

  return (
    <Link
      to={`/events/${event._id}`}
      className="group relative flex h-[220px] w-[300px] shrink-0 overflow-hidden rounded-[24px] border border-white/70 bg-slate-900 text-white shadow-[0_18px_44px_rgba(15,23,42,0.14)]"
    >
      {image ? (
        <img
          src={image}
          alt={event.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0f172a_0%,#155e75_100%)]" />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.1)_0%,rgba(15,23,42,0.82)_78%)]" />

      <div className="relative flex h-full w-full flex-col justify-between p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-white/15 px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] backdrop-blur-sm">
            Nouveau
          </span>
          <span className="rounded-full bg-[#008080]/85 px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em]">
            {priceLabel}
          </span>
        </div>

        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 mb-2">
            {event.category} - {city}
          </p>
          <h3 className="text-2xl font-black uppercase leading-[1.02] tracking-tight max-w-[14ch]">
            {event.title}
          </h3>
          <div className="mt-4 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
            <span>{dateLabel}</span>
            {event.performers?.[0]?.name ? <span>{event.performers[0].name}</span> : null}
          </div>
        </div>
      </div>
    </Link>
  )
}

function FilteredEventsScroller({ events }) {
  return (
    <div className="flex gap-5 overflow-x-auto pb-4 pr-2 snap-x snap-mandatory scrollbar-hide">
      {events.map((event) => (
        <div
          key={event._id}
          className="w-[280px] shrink-0 snap-start sm:w-[320px] lg:w-[340px]"
        >
          <FilteredEventCard event={event} />
        </div>
      ))}
    </div>
  )
}

function FilteredEventCard({ event }) {
  const image = event.images?.[0]
  const city = event.location?.city || 'Lieu a confirmer'
  const address = event.location?.address || ''
  const dateLabel = formatShowcaseDate(event)
  const priceLabel = event.isFree ? 'Gratuit' : `${formatPrice(event.price)} Ar`

  const isPast = getEventEndTime(event) < Date.now()

  return (
    <Link
      to={`/events/${event._id}`}
      className={`group block overflow-hidden rounded-[24px] border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(15,23,42,0.08)] ${isPast
        ? 'border-slate-200 bg-slate-100 opacity-75 hover:opacity-90'
        : 'border-slate-200 bg-white hover:border-[#008080]/30'
        }`}
    >
      <div className="relative h-40 overflow-hidden bg-slate-100">
        {image ? (
          <img
            src={image}
            alt={event.title}
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${isPast ? 'grayscale opacity-60' : ''
              }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <i className="fa-solid fa-image text-2xl"></i>
          </div>
        )}

        {isPast && (
          <>
            <div
              className="absolute inset-0"
              style={{
                background: `repeating-linear-gradient(
                  -45deg,
                  rgba(0,0,0,0.035) 0px,
                  rgba(0,0,0,0.035) 3px,
                  transparent 3px,
                  transparent 11px
                )`,
              }}
            />
            <div className="absolute bottom-0 left-0 right-0 bg-black/45 px-4 py-1.5">
              <span className="text-[9px] font-bold text-white/60 uppercase tracking-widest">
                {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
              </span>
            </div>
          </>
        )}

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-700">
            {event.category}
          </span>
          <span className={`rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] ${isPast ? 'bg-slate-800/70 text-slate-300' : 'bg-slate-900/80 text-white'
            }`}>
            {isPast ? 'Terminé' : priceLabel}
          </span>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <p className={`text-[10px] font-black uppercase tracking-[0.18em] mb-2 ${isPast ? 'text-slate-400' : 'text-[#008080]'
            }`}>
            {dateLabel}
          </p>
          <h3 className={`text-lg font-black uppercase tracking-tight leading-tight min-h-[3.1rem] ${isPast ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-900'
            }`}>
            {event.title}
          </h3>
        </div>

        <div className="space-y-2 text-[11px] font-bold uppercase text-slate-400">
          <p>
            <i className={`fa-solid fa-location-dot mr-2 ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}></i>
            {city}{address ? ` - ${address}` : ''}
          </p>
          <p>
            <i className={`fa-solid fa-user-group mr-2 ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}></i>
            {event.performers?.length ? event.performers.map((p) => p.name).join(', ') : 'Programmation a venir'}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
            {isPast ? 'Archive' : 'Explorer'}
          </span>
          <span className={`text-[10px] font-black uppercase tracking-[0.16em] ${isPast ? 'text-slate-400' : 'text-[#008080]'
            }`}>
            {isPast ? 'Voir quand même' : 'Voir le detail'}
          </span>
        </div>
      </div>
    </Link>
  )
}

function selectShowcaseEvents(events) {
  const now = Date.now()

  return [...events]
    .filter((event) => event?.status !== 'cancelled')
    .filter((event) => getEventEndTime(event) >= now)
    .sort((a, b) => {
      const createdAtDiff = new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime()
      if (createdAtDiff !== 0) return createdAtDiff
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    })
    .slice(0, 8)
}

function getEventEndTime(event) {
  if (!event?.date) return 0
  const date = new Date(event.date)
  const [hours, minutes] = parseTime(event?.endTime || event?.startTime || '23:59')
  date.setHours(hours, minutes, 0, 0)
  return date.getTime()
}

function parseTime(value) {
  if (!value || typeof value !== 'string') return [23, 59]
  const [hours, minutes] = value.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return [23, 59]
  return [hours, minutes]
}

function formatShowcaseDate(event) {
  if (!event?.date) return 'Date a venir'

  const parts = [
    new Date(event.date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    })
  ]

  if (event.startTime) parts.push(event.startTime)
  return parts.join(' - ')
}

function formatPrice(price) {
  return new Intl.NumberFormat('fr-FR').format(price || 0)
}

function GuestMetric({ icon, label, text }) {
  return (
    <div className="ticket-card p-5 flex flex-col justify-between min-h-[170px]">
      <div className="w-10 h-10 rounded-xl bg-[#E6F2F2] text-[#008080] flex items-center justify-center mb-5">
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400 mb-2">
          {label}
        </p>
        <p className="text-sm text-slate-600 leading-6">
          {text}
        </p>
      </div>
    </div>
  )
}

function Footer() {
  return (
    <footer className="bg-white py-10 px-6 border-t border-slate-100 mt-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <span className="text-lg font-black uppercase tracking-tighter">
            Livento.<span className="text-[#008080]">Mg</span>
          </span>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            Simplifier l'experience evenementielle.
          </p>
        </div>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          (c) 2026 Tous droits reserves
        </p>
      </div>
    </footer>
  )
}
