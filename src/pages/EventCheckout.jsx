import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function EventCheckout() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [buying, setBuying] = useState(false)
  const [paymentForm, setPaymentForm] = useState({
    payerName: user?.name || '',
    paymentMethod: 'visa',
    paymentCode: '',
  })

  useEffect(() => {
    fetchEvent()
  }, [id])

  useEffect(() => {
    if (user?.name) {
      setPaymentForm((prev) => ({ ...prev, payerName: prev.payerName || user.name }))
    }
  }, [user])

  const fetchEvent = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get(`/api/events/${id}`)
      setEvent(res.data)
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger cet evenement")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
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
      navigate('/my-tickets')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reservation impossible')
    } finally {
      setBuying(false)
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
        <div className="max-w-4xl mx-auto px-6 py-16">
          <div className="ticket-card flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full border border-red-100 bg-red-50 text-red-400 flex items-center justify-center mb-5">
              <i className="fa-solid fa-circle-exclamation"></i>
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-3">
              Checkout indisponible
            </h1>
            <p className="max-w-lg text-sm text-slate-500 mb-6">
              {error || "Impossible d'ouvrir cette page de paiement."}
            </p>
            <Link to={`/events/${id}`} className="btn-action px-6 py-3 text-[11px]">
              Retour a l'evenement
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const paymentMethods = [
    ['visa', 'Visa', 'fa-cc-visa'],
    ['mastercard', 'Mastercard', 'fa-cc-mastercard'],
    ['amex', 'Amex', 'fa-credit-card'],
    ['paypal', 'PayPal', 'fa-cc-paypal'],
  ]

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-10">
        <Link
          to={`/events/${id}`}
          className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400 hover:text-[#008080] transition-all mb-6"
        >
          <i className="fa-solid fa-arrow-left"></i>
          Retour a l'evenement
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 items-start">
          <section className="space-y-6">
            <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#0f172a_0%,#0f766e_52%,#c7f4ed_140%)] p-7 text-white min-h-[250px]">
              <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-white/10 blur-2xl"></div>
              <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full border border-white/15"></div>

              <div className="relative flex flex-col h-full">
                <div className="flex items-start justify-between mb-12">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.24em] text-white/65 mb-2">
                      Livento Checkout
                    </p>
                    <p className="text-2xl font-black uppercase tracking-tight">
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
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/60 mb-2">
                    Billet
                  </p>
                  <h1 className="text-3xl font-black uppercase tracking-tight mb-2">
                    {event.title}
                  </h1>
                  <p className="text-sm text-white/75 leading-6">
                    {formatLongDate(event.date)} - {event.location?.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="ticket-card p-6 md:p-7">
              <div className="mb-6">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
                  Paiement
                </p>
                <h2 className="text-2xl font-black uppercase tracking-tight">
                  Finaliser l'achat
                </h2>
              </div>

              <div className="space-y-5">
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
                        className={`px-4 py-4 rounded-2xl border text-left transition-all ${
                          paymentForm.paymentMethod === value
                            ? 'border-[#008080] bg-[#E6F2F2] text-[#008080] shadow-[0_10px_30px_rgba(0,128,128,0.08)]'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-[#008080] hover:text-[#008080]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg ${
                            paymentForm.paymentMethod === value ? 'bg-white text-[#008080]' : 'bg-slate-100 text-slate-400'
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
              </div>
            </div>
          </section>

          <aside className="space-y-5">
            <div className="ticket-card p-6">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                Recapitulatif
              </p>

              <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[16/10] mb-5">
                {event.images?.[0] ? (
                  <img src={event.images[0]} alt={event.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <i className="fa-solid fa-calendar-days text-3xl"></i>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <InlineFact icon="fa-ticket" label="Evenement" value={event.title} />
                <InlineFact icon="fa-location-dot" label="Lieu" value={event.location?.city || '-'} />
                <InlineFact icon="fa-calendar" label="Date" value={formatLongDate(event.date)} />
                <InlineFact icon="fa-money-bill-wave" label="Montant" value={event.isFree ? '0 Ar' : `${formatPrice(event.price)} Ar`} />
              </div>
            </div>

            <div className="ticket-card p-5 bg-[linear-gradient(135deg,#ffffff_0%,#f4fbfa_100%)]">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-3">
                Paiement protege
              </p>
              <h3 className="text-lg font-black uppercase tracking-tight mb-2">
                Une page dediee, plus confortable.
              </h3>
              <p className="text-sm text-slate-500 leading-7">
                Le checkout garde toute la place necessaire pour la saisie, sans scroll impose dans une petite modale.
              </p>
            </div>

            <div className="flex justify-between items-center gap-4">
              <Link
                to={`/events/${id}`}
                className="px-5 py-3 rounded-xl border border-slate-200 text-[11px] font-black uppercase text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all"
              >
                Annuler
              </Link>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={buying || !paymentForm.payerName || !paymentForm.paymentCode}
                className="btn-action px-6 py-3 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {buying ? 'Paiement...' : 'Payer et reserver'}
              </button>
            </div>
          </aside>
        </div>
      </div>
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
