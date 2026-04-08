import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function EventDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [event, setEvent] = useState(null)
  const [ratingsData, setRatingsData] = useState({ ratings: [], averageRating: null, totalRatings: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [buying, setBuying] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentForm, setPaymentForm] = useState({
    payerName: user?.name || '',
    paymentMethod: 'visa',
    paymentCode: '',
  })
  const [ratingForm, setRatingForm] = useState({ score: 0, comment: '' })
  const [submittingRating, setSubmittingRating] = useState(false)

  useEffect(() => {
    fetchEventDetail()
  }, [id])

  useEffect(() => {
    if (user?.name) {
      setPaymentForm((prev) => ({ ...prev, payerName: prev.payerName || user.name }))
    }
  }, [user])

  const fetchEventDetail = async () => {
    setLoading(true)
    setError('')

    try {
      const [eventRes, ratingsRes] = await Promise.all([
        api.get(`/api/events/${id}`),
        api.get(`/api/ratings/${id}`),
      ])

      setEvent(eventRes.data)
      setRatingsData(ratingsRes.data)
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger cet evenement")
    } finally {
      setLoading(false)
    }
  }

  const handleBuyTicket = async () => {
    if (!user) return
    if (!paymentForm.payerName || !paymentForm.paymentCode || !paymentForm.paymentMethod) {
      toast.error('Completez le formulaire de paiement')
      return
    }

    setBuying(true)
    try {
      const res = await api.post('/api/tickets/buy', {
        eventId: id,
        ...paymentForm,
      })
      toast.success(res.data?.message || 'Billet reserve avec succes')
      setShowPaymentModal(false)
      setPaymentForm((prev) => ({ ...prev, paymentCode: '' }))
      fetchEventDetail()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reservation impossible')
    } finally {
      setBuying(false)
    }
  }

  const handleRatingSubmit = async (e) => {
    e.preventDefault()
    if (!user || user.role !== 'user') return
    if (!ratingForm.score) {
      toast.error('Choisissez une note sur 5')
      return
    }

    setSubmittingRating(true)
    try {
      await api.post(`/api/ratings/${id}`, ratingForm)
      toast.success('Votre avis a ete envoye')
      setRatingForm({ score: 0, comment: '' })
      fetchEventDetail()
    } catch (err) {
      toast.error(err.response?.data?.message || "Impossible d'envoyer votre avis")
    } finally {
      setSubmittingRating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F7F6]">
        <Navbar />
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="flex justify-center items-center py-24">
            <div className="w-8 h-8 border-[3px] border-[#008080] border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#F4F7F6]">
        <Navbar />
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="ticket-card flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full border border-red-100 bg-red-50 text-red-400 flex items-center justify-center mb-5">
              <i className="fa-solid fa-circle-exclamation"></i>
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400 mb-3">
              Detail evenement
            </p>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-3">
              Impossible d'afficher cette page
            </h1>
            <p className="max-w-lg text-sm text-slate-500 mb-6">
              {error || "Cet evenement est introuvable ou n'est plus disponible."}
            </p>
            <Link to="/" className="btn-action px-6 py-3 text-[11px]">
              Retour a l'accueil
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const averageRating = ratingsData.averageRating ?? event.averageRating
  const totalRatings = ratingsData.totalRatings ?? event.totalRatings ?? 0
  const ratings = ratingsData.ratings || []
  const soldOut = event.availableSeats === 0
  const isCancelled = event.status === 'cancelled'
  const seatsUnlimited = event.totalSeats == null
  const reservedSeats = seatsUnlimited ? (event.soldTicketsCount || 0) : Math.max((event.totalSeats || 0) - (event.availableSeats || 0), 0)
  const canBook = user?.role === 'user'
  const isOrganizerView = user?.role === 'organizer' || user?.role === 'admin'
  const isPast = getEventEndTime(event) < Date.now()

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 hover:text-[#008080] transition-all mb-6"
        >
          <i className="fa-solid fa-arrow-left"></i>
          Retour aux events
        </Link>

        <section className="bg-white rounded-[28px] border border-slate-100 overflow-hidden mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative min-h-[320px] lg:min-h-[520px] bg-slate-100">
              {event.images?.[0] ? (
                <img
                  src={event.images[0]}
                  alt={event.title}
                  className={`absolute inset-0 w-full h-full object-cover ${isPast ? 'grayscale opacity-70' : ''}`}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,#ecf7f6_0%,#dff1f0_100%)]">
                  <i className="fa-solid fa-calendar-days text-5xl text-[#008080]/40"></i>
                </div>
              )}

              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.06)_0%,rgba(15,23,42,0.62)_100%)]"></div>

              <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                <Badge>{event.category}</Badge>
                {event.isFree && <Badge teal>Gratuit</Badge>}
                {soldOut && <Badge danger>Complet</Badge>}
                {isCancelled && <Badge dark>Annule</Badge>}
                {isPast && <Badge dark>Terminé</Badge>}
              </div>

              <div className="absolute left-5 right-5 bottom-5 text-white">
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-white/70 mb-3">
                  Evenement
                </p>
                <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-[0.95] mb-4">
                  {event.title}
                </h1>

                <div className="flex flex-wrap gap-5 text-[11px] font-bold uppercase text-white/85">
                  <span>
                    <i className="fa-solid fa-location-dot mr-2 text-[#8FE1DA]"></i>
                    {event.location?.city}
                    {event.location?.address ? ` - ${event.location.address}` : ''}
                  </span>
                  <span>
                    <i className="fa-solid fa-calendar mr-2 text-[#8FE1DA]"></i>
                    {formatLongDate(event.date)}
                  </span>
                  <span>
                    <i className="fa-solid fa-clock mr-2 text-[#8FE1DA]"></i>
                    {formatSchedule(event)}
                  </span>
                </div>
              </div>
            </div>

            <aside className="p-6 md:p-8 bg-[linear-gradient(180deg,#ffffff_0%,#f7fbfb_100%)] border-t lg:border-t-0 lg:border-l border-slate-100 flex flex-col">
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-4">
                Reservation
              </p>

              <div className="ticket-card p-5 mb-5 bg-white">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-1">
                      Tarif
                    </p>
                    <p className="text-3xl font-black uppercase tracking-tight text-slate-900">
                      {event.isFree ? 'Gratuit' : `${formatPrice(event.price)} Ar`}
                    </p>
                  </div>

                  {averageRating ? (
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-0.5 mb-1">
                        {renderStars(averageRating)}
                      </div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">
                        {totalRatings} avis
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <MiniStat
                    icon="fa-ticket"
                    label="Places restantes"
                    value={seatsUnlimited ? 'Illimitees' : `${event.availableSeats} sur ${event.totalSeats}`}
                  />
                  <MiniStat
                    icon="fa-chart-simple"
                    label="Reservations"
                    value={seatsUnlimited ? `${reservedSeats} deja effectuees` : `${reservedSeats} sur ${event.totalSeats}`}
                  />
                </div>

                {isPast ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 mb-2">
                      Evenement termine
                    </p>
                    <p className="text-sm text-slate-500 leading-6">
                      Cet evenement est deja passe. La reservation n'est plus disponible.
                    </p>
                  </div>
                ) : canBook ? (
                  <Link
                    to={`/events/${id}/checkout`}
                    className={`btn-action w-full py-3 text-[11px] text-center block ${soldOut || isCancelled ? 'pointer-events-none opacity-50' : ''
                      }`}
                  >
                    {soldOut
                      ? 'Evenement complet'
                      : isCancelled
                        ? 'Evenement indisponible'
                        : 'Reserver mon billet'}
                  </Link>
                ) : user ? (
                  <div className="rounded-2xl border border-slate-100 bg-[#F8FBFB] p-4">
                    <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 mb-2">
                      Interface organisateur
                    </p>
                    <p className="text-sm text-slate-600 leading-6 mb-4">
                      Les organisateurs peuvent consulter la fiche publique, mais ne peuvent pas reserver ni acheter de billet.
                    </p>
                    <div className="flex gap-3">
                      <Link to="/my-events" className="btn-action px-4 py-3 text-[11px] text-center flex-1">
                        Mes events
                      </Link>
                      <Link
                        to="/create-event"
                        className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase text-slate-600 hover:border-[#008080] hover:text-[#008080] transition-all text-center flex-1"
                      >
                        Creer
                      </Link>
                    </div>
                  </div>
                ) : (
                  <Link to="/login" className="btn-action w-full py-3 text-[11px] text-center block">
                    Se connecter pour reserver
                  </Link>
                )}

                <p className="text-[10px] text-slate-400 leading-5 mt-4">
                  {isPast
                    ? "Cet evenement est archive. Vous pouvez consulter les details et les avis."
                    : canBook
                      ? "La reservation cree un billet lie a votre compte."
                      : isOrganizerView
                        ? "Votre espace detail reste oriente consultation et gestion, sans parcours d'achat."
                        : "Connectez vous pour reserver et retrouver vos billets plus tard."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <InfoCard
                  icon="fa-calendar-day"
                  label="Date"
                  value={formatLongDate(event.date)}
                />
                <InfoCard
                  icon="fa-clock"
                  label="Horaire"
                  value={formatSchedule(event)}
                />
                <InfoCard
                  icon="fa-location-dot"
                  label="Lieu"
                  value={`${event.location?.city || ''}${event.location?.address ? ` - ${event.location.address}` : ''}`}
                />
              </div>
            </aside>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
          <div className="space-y-8">
            <section className="ticket-card p-6 md:p-7">
              <SectionTitle
                eyebrow="Presentation"
                title="A propos de cet evenement"
              />
              <p className="text-sm md:text-[15px] text-slate-600 leading-8">
                {event.description || "Aucune description n'a encore ete ajoutee pour cet evenement."}
              </p>
            </section>

            <section className="ticket-card p-6 md:p-7">
              <SectionTitle
                eyebrow="Programme"
                title="Intervenants et participants"
              />

              {event.performers?.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {event.performers.map((performer, index) => (
                    <div
                      key={`${performer.name}-${index}`}
                      className="rounded-2xl border border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f7fbfb_100%)] p-5"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#E6F2F2] text-[#008080] flex items-center justify-center flex-shrink-0">
                          <i className="fa-solid fa-user"></i>
                        </div>
                        <div>
                          <h3 className="text-sm font-black uppercase tracking-tight mb-1">
                            {performer.name}
                          </h3>
                          {performer.role ? (
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#008080] mb-2">
                              {performer.role}
                            </p>
                          ) : null}
                          <p className="text-sm text-slate-500 leading-6">
                            {performer.bio || "Presentation a venir."}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyBlock
                  icon="fa-user-group"
                  label="Aucun intervenant renseigne pour le moment"
                />
              )}
            </section>

            <section className="ticket-card p-6 md:p-7">
              <SectionTitle
                eyebrow="Notation"
                title="Donner votre note"
              />

              {user?.role === 'user' ? (
                <form onSubmit={handleRatingSubmit} className="space-y-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-3">
                      Votre note
                    </p>
                    <div className="flex items-center gap-2">
                      {Array.from({ length: 5 }, (_, index) => {
                        const score = index + 1
                        const active = score <= ratingForm.score

                        return (
                          <button
                            key={score}
                            type="button"
                            onClick={() => setRatingForm((prev) => ({ ...prev, score }))}
                            className="w-11 h-11 rounded-2xl border border-slate-100 bg-white hover:border-[#008080] transition-all"
                          >
                            <i className={`fa-solid fa-star text-lg ${active ? 'text-[#008080]' : 'text-slate-200'}`}></i>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-3 block">
                      Commentaire
                    </label>
                    <textarea
                      value={ratingForm.comment}
                      onChange={(e) => setRatingForm((prev) => ({ ...prev, comment: e.target.value }))}
                      rows={4}
                      placeholder="Partagez votre ressenti sur l'evenement..."
                      className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <p className="text-[10px] text-slate-400 leading-5">
                      La note est reservee aux utilisateurs ayant un billet valide.
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setRatingForm({ score: 0, comment: '' })}
                        className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase text-slate-600 hover:border-[#008080] hover:text-[#008080] transition-all"
                      >
                        Reinitialiser
                      </button>
                      <button
                        type="submit"
                        disabled={submittingRating}
                        className="btn-action px-6 py-3 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submittingRating ? 'Envoi...' : 'Publier la note'}
                      </button>
                    </div>
                  </div>
                </form>
              ) : user ? (
                <EmptyBlock
                  icon="fa-user-gear"
                  label="La notation est reservee aux participants avec billet"
                />
              ) : (
                <EmptyBlock
                  icon="fa-star"
                  label="Connectez vous avec un compte utilisateur pour noter cet evenement"
                />
              )}
            </section>

            <section className="ticket-card p-6 md:p-7">
              <SectionTitle
                eyebrow="Avis"
                title="Retour du public"
              />

              {ratings.length ? (
                <div className="space-y-4">
                  {ratings.slice(0, 4).map((rating) => (
                    <div
                      key={rating._id}
                      className="rounded-2xl border border-slate-100 p-5 bg-white"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-800">
                            {rating.user?.name || 'Utilisateur'}
                          </p>
                          <p className="text-[10px] font-bold uppercase text-slate-300">
                            {formatReviewDate(rating.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {renderStars(rating.score)}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 leading-7">
                        {rating.comment || "Aucun commentaire laisse pour cette note."}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyBlock
                  icon="fa-star"
                  label="Pas encore d'avis sur cet evenement"
                />
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <div className="ticket-card p-5">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                En bref
              </p>
              <div className="space-y-3">
                <InlineFact icon="fa-tag" label="Categorie" value={event.category} />
                <InlineFact
                  icon="fa-money-bill-wave"
                  label="Prix"
                  value={event.isFree ? 'Gratuit' : `${formatPrice(event.price)} Ar`}
                />
                <InlineFact
                  icon="fa-chair"
                  label="Capacite"
                  value={seatsUnlimited ? 'Illimitee' : `${event.totalSeats} places`}
                />
                <InlineFact
                  icon="fa-circle-check"
                  label="Disponibilite"
                  value={soldOut ? 'Complet' : seatsUnlimited ? 'Ouvert' : `${event.availableSeats} restantes`}
                />
                <InlineFact
                  icon="fa-ticket"
                  label="Reservations"
                  value={`${reservedSeats} reservees`}
                />
              </div>
            </div>

            <div className="ticket-card p-5 bg-[linear-gradient(135deg,#ffffff_0%,#f4fbfa_100%)]">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-3">
                Experience Livento
              </p>
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">
                Une page claire, une reservation rapide.
              </h3>
              <p className="text-sm text-slate-500 leading-7">
                Toutes les informations importantes sont reunies ici pour faciliter la decision et garder une lecture propre.
              </p>
            </div>
          </aside>
        </div>
      </div>

    </div>
  )
}

function SectionTitle({ eyebrow, title }) {
  return (
    <div className="mb-5">
      <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-black uppercase tracking-tight">
        {title}
      </h2>
    </div>
  )
}

function Badge({ children, teal, danger, dark }) {
  const className = teal
    ? 'bg-[#008080] text-white'
    : danger
      ? 'bg-red-500 text-white'
      : dark
        ? 'bg-slate-900 text-white'
        : 'bg-white/92 text-slate-900'

  return (
    <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-[0.16em] ${className}`}>
      {children}
    </span>
  )
}

function MiniStat({ icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-[#F8FBFB] p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 mb-2">
        <i className={`fa-solid ${icon} mr-2 text-[#008080]`}></i>
        {label}
      </p>
      <p className="text-sm font-black uppercase tracking-tight text-slate-800">
        {value}
      </p>
    </div>
  )
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 mb-2">
        <i className={`fa-solid ${icon} mr-2 text-[#008080]`}></i>
        {label}
      </p>
      <p className="text-sm text-slate-700 leading-6">
        {value}
      </p>
    </div>
  )
}

function EmptyBlock({ icon, label }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FBFB] p-10 text-center">
      <div className="w-12 h-12 rounded-full border border-slate-100 text-slate-300 flex items-center justify-center mx-auto mb-4">
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
        {label}
      </p>
    </div>
  )
}

function InlineFact({ icon, label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
        <i className={`fa-solid ${icon} mr-2 text-[#008080]`}></i>
        {label}
      </p>
      <p className="text-[11px] font-black uppercase tracking-tight text-slate-800 text-right">
        {value}
      </p>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400 mb-2 block">
        {label}
      </label>
      {children}
    </div>
  )
}

function PaymentModal({ event, paymentForm, setPaymentForm, onClose, onSubmit, buying }) {
  const paymentMethods = [
    ['visa', 'Visa', 'fa-cc-visa'],
    ['mastercard', 'Mastercard', 'fa-cc-mastercard'],
    ['amex', 'Amex', 'fa-credit-card'],
    ['paypal', 'PayPal', 'fa-cc-paypal'],
  ]

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div className="max-w-3xl mx-auto bg-white rounded-[32px] border border-slate-100 shadow-2xl overflow-hidden">
        <div className="px-6 md:px-8 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
              Paiement securise
            </p>
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Finaliser l'achat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={buying}
            className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white transition-all disabled:opacity-50"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8">
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#0f172a_0%,#0f766e_52%,#c7f4ed_140%)] p-6 text-white min-h-[220px]">
              <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/10 blur-2xl"></div>
              <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full border border-white/15"></div>

              <div className="relative flex flex-col h-full">
                <div className="flex items-start justify-between mb-10">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.22em] text-white/65 mb-2">
                      Livento Pay
                    </p>
                    <p className="text-xl font-black uppercase tracking-tight">
                      {event.isFree ? '0 Ar' : `${formatPrice(event.price)} Ar`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xl text-white/80">
                    <i className="fa-brands fa-cc-visa"></i>
                    <i className="fa-brands fa-cc-mastercard"></i>
                    <i className="fa-brands fa-cc-paypal"></i>
                  </div>
                </div>

                <div className="mt-auto">
                  <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/60 mb-2">
                    Billet
                  </p>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-2">
                    {event.title}
                  </h3>
                  <p className="text-sm text-white/75 leading-6">
                    1 place · {event.location?.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f7fbfb_100%)] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-2">
                    Recapitulatif
                  </p>
                  <h3 className="text-lg font-black uppercase tracking-tight mb-1">
                    {event.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-6">
                    {formatLongDate(event.date)} - {event.location?.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black uppercase tracking-tight text-slate-900">
                    {event.isFree ? '0 Ar' : `${formatPrice(event.price)} Ar`}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    Total a payer
                  </p>
                </div>
              </div>
            </div>

            <Field label="Nom du payeur">
              <input
                type="text"
                value={paymentForm.payerName}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, payerName: e.target.value }))}
                className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                placeholder="Nom complet"
              />
            </Field>

            <Field label="Methode de paiement">
              <div className="grid grid-cols-2 gap-3">
                {paymentMethods.map(([value, label, icon]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setPaymentForm((prev) => ({ ...prev, paymentMethod: value }))}
                    className={`px-4 py-4 rounded-2xl border text-left transition-all ${paymentForm.paymentMethod === value
                      ? 'border-[#008080] bg-[#E6F2F2] text-[#008080] shadow-[0_10px_30px_rgba(0,128,128,0.08)]'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-[#008080] hover:text-[#008080]'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg ${paymentForm.paymentMethod === value ? 'bg-white text-[#008080]' : 'bg-slate-100 text-slate-400'
                        }`}>
                        <i className={`fa-brands ${icon}`}></i>
                      </span>
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.14em]">
                          {label}
                        </p>
                        <p className="text-[10px] normal-case opacity-70">
                          Paiement international
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Numero / code de paiement">
              <input
                type="text"
                value={paymentForm.paymentCode}
                onChange={(e) => setPaymentForm((prev) => ({ ...prev, paymentCode: e.target.value }))}
                className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                placeholder="Ex: 400123456789"
              />
            </Field>

            <div className="rounded-2xl border border-slate-100 bg-white p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#E6F2F2] text-[#008080] flex items-center justify-center flex-shrink-0">
                  <i className="fa-solid fa-lock"></i>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500 mb-2">
                    Paiement protege
                  </p>
                  <p className="text-sm text-slate-500 leading-6">
                    L'interface simule une etape de paiement par carte avec verification du numero saisi, dans un style proche d'un checkout reel.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[24px] border border-slate-100 bg-white p-5">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                Paiement accepte
              </p>
              <div className="space-y-3">
                {paymentMethods.map(([value, label, icon]) => (
                  <div key={value} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                      <i className={`fa-brands ${icon}`}></i>
                    </div>
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.12em] text-slate-800">
                        {label}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Checkout international
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f4fbfa_100%)] p-5">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-3">
                UX Livento
              </p>
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">
                Une etape de paiement plus claire.
              </h3>
              <p className="text-sm text-slate-500 leading-7">
                Le formulaire se concentre sur l'essentiel: identite, methode internationale et saisie du numero de paiement.
              </p>
            </div>
          </aside>
        </div>

        <div className="px-6 md:px-8 py-5 border-t border-slate-100 bg-[#FCFEFE] flex justify-between items-center">
          <button
            type="button"
            onClick={onClose}
            disabled={buying}
            className="px-5 py-3 rounded-xl border border-slate-200 text-[11px] font-black uppercase text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={buying || !paymentForm.payerName || !paymentForm.paymentCode}
            className="btn-action px-6 py-3 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {buying ? 'Paiement...' : 'Payer et reserver'}
          </button>
        </div>
      </div>
    </div>
  )
}

function renderStars(score = 0) {
  return Array.from({ length: 5 }, (_, index) => (
    <i
      key={index}
      className={`fa-solid fa-star text-[11px] ${index < Math.round(score) ? 'text-[#008080]' : 'text-slate-200'}`}
    ></i>
  ))
}

function formatPrice(price) {
  return new Intl.NumberFormat('fr-FR').format(price || 0)
}

function formatLongDate(date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatReviewDate(date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatSchedule(event) {
  if (event.startTime && event.endTime) return `${event.startTime} - ${event.endTime}`
  if (event.startTime) return `A partir de ${event.startTime}`

  return new Date(event.date).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })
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
