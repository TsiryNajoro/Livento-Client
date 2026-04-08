import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import toast from 'react-hot-toast'

const CATEGORIES = [
  'Concert', 'Exposition', 'Théâtre', 'Festival', 'Sport',
  'Conférence', 'Comédie', 'Cinéma', 'Atelier',
  'Soirée dansante', 'Cabaret', 'Autre'
]

const EMPTY_FORM = {
  _id: '',
  title: '',
  description: '',
  category: '',
  city: '',
  address: '',
  date: '',
  startTime: '',
  endTime: '',
  isFree: false,
  price: '',
  totalSeats: '',
  status: 'published',
  image: '',
  performers: [],
}

const EMPTY_PERFORMER = {
  name: '',
  role: '',
  bio: '',
}

export default function MyEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingEventId, setEditingEventId] = useState('')
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [performerDraft, setPerformerDraft] = useState(EMPTY_PERFORMER)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchMyEvents()
  }, [])

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/api/events/my-events')
      setEvents(res.data)
    } catch {
      setError('Impossible de charger vos evenements')
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (event) => {
    setEditingEventId(event._id)
    setEditForm({
      _id: event._id,
      title: event.title || '',
      description: event.description || '',
      category: event.category || '',
      city: event.location?.city || '',
      address: event.location?.address || '',
      date: event.date ? new Date(event.date).toISOString().slice(0, 10) : '',
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      isFree: Boolean(event.isFree),
      price: event.price ?? '',
      totalSeats: event.totalSeats ?? '',
      status: event.status || 'published',
      image: event.images?.[0] || '',
      performers: event.performers || [],
    })
    setPerformerDraft(EMPTY_PERFORMER)
  }

  const closeEditModal = () => {
    setEditingEventId('')
    setEditForm(EMPTY_FORM)
    setPerformerDraft(EMPTY_PERFORMER)
  }

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target

    if (type === 'checkbox') {
      setEditForm((prev) => ({
        ...prev,
        [name]: checked,
        price: checked ? '0' : prev.price,
      }))
      return
    }

    setEditForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      setEditForm((prev) => ({ ...prev, image: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const addPerformer = () => {
    if (!performerDraft.name.trim()) {
      toast.error('Ajoutez au moins un nom')
      return
    }

    setEditForm((prev) => ({
      ...prev,
      performers: [...prev.performers, { ...performerDraft }],
    }))
    setPerformerDraft(EMPTY_PERFORMER)
  }

  const removePerformer = (index) => {
    setEditForm((prev) => ({
      ...prev,
      performers: prev.performers.filter((_, performerIndex) => performerIndex !== index),
    }))
  }

  const handleSaveEdit = async () => {
    setSaving(true)
    try {
      const currentEvent = events.find((event) => event._id === editForm._id)
      const previousTotalSeats = currentEvent?.totalSeats ?? null
      const previousAvailableSeats = currentEvent?.availableSeats ?? null
      const reservedSeats =
        previousTotalSeats == null || previousAvailableSeats == null
          ? (currentEvent?.soldTicketsCount || 0)
          : Math.max(previousTotalSeats - previousAvailableSeats, 0)

      const nextTotalSeats =
        editForm.totalSeats === '' ? null : Number(editForm.totalSeats)

      let nextAvailableSeats = null
      if (nextTotalSeats != null) {
        nextAvailableSeats = Math.max(nextTotalSeats - reservedSeats, 0)
      }

      const payload = {
        title: editForm.title,
        description: editForm.description,
        category: editForm.category,
        location: {
          city: editForm.city,
          address: editForm.address,
        },
        date: editForm.date,
        startTime: editForm.startTime,
        endTime: editForm.endTime,
        isFree: editForm.isFree,
        price: editForm.isFree ? 0 : Number(editForm.price || 0),
        totalSeats: nextTotalSeats,
        availableSeats: nextAvailableSeats,
        status: editForm.status,
        images: editForm.image ? [editForm.image] : currentEvent?.images || [],
        performers: editForm.performers,
      }

      const res = await api.put(`/api/events/${editForm._id}`, payload)

      setEvents((prev) => prev.map((event) => (
        event._id === editForm._id ? { ...res.data, soldTicketsCount: currentEvent?.soldTicketsCount || 0 } : event
      )))

      toast.success('Evenement mis a jour')
      closeEditModal()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la modification')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (id) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-white text-center">
          Supprimer definitivement ?
        </p>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              toast.dismiss(t.id)
              try {
                await api.delete(`/api/events/${id}`)
                setEvents(events.filter((e) => e._id !== id))
                toast.success('Evenement supprime')
              } catch {
                toast.error('Erreur lors de la suppression')
              }
            }}
            className="bg-red-500 px-4 py-2 rounded-lg text-[9px] font-black uppercase text-white hover:bg-red-600 transition"
          >
            Oui, supprimer
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-white/20 px-4 py-2 rounded-lg text-[9px] font-black uppercase text-white hover:bg-white/30 transition"
          >
            Annuler
          </button>
        </div>
      </div>
    ), {
      duration: 6000,
      style: {
        background: '#1A202C',
        padding: '16px',
        borderRadius: '20px'
      },
    })
  }

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400 mb-3">Tableau de bord</p>
            <h1 className="text-4xl font-black tracking-tighter uppercase leading-none">
              Mes <span className="text-[#008080]">Evenements.</span>
            </h1>
          </div>
          <Link
            to="/create-event"
            className="bg-[#008080] text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:brightness-110 hover:-translate-y-0.5 transition duration-200 shadow-lg shadow-teal/20"
          >
            + Creer un nouvel event
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-slate-400 font-bold uppercase tracking-widest text-xs">Chargement...</div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-[32px] p-20 border-2 border-dashed border-slate-200 text-center">
            <i className="fa-solid fa-calendar-plus text-4xl text-slate-200 mb-6"></i>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Vous n'avez pas encore publie d'evenement</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {events.map((event) => {
              const hasCapacity = event.totalSeats != null && event.availableSeats != null
              const reservedSeats = hasCapacity ? Math.max(event.totalSeats - event.availableSeats, 0) : (event.soldTicketsCount || 0)
              const progress = hasCapacity && event.totalSeats > 0 ? (reservedSeats / event.totalSeats) * 100 : 0

              return (
                <div key={event._id} className="bg-white rounded-[24px] border border-slate-200 overflow-hidden hover:border-[#008080] hover:shadow-md transition-all flex flex-col md:flex-row md:h-56">
                  <div className="md:w-72 h-48 md:h-full relative flex-shrink-0">
                    <img
                      src={event.images?.[0] || 'https://via.placeholder.com/300'}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-[9px] font-black uppercase text-[#008080]">
                      {event.category}
                    </div>
                  </div>

                  <div className="flex-1 p-8 flex flex-col justify-between">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-black uppercase tracking-tight mb-1">{event.title}</h2>
                        <p className="text-xs font-bold text-slate-400 italic">
                          {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} - {event.location?.city}
                        </p>
                      </div>

                      <div className="md:w-48">
                        <div className="flex justify-between mb-2">
                          <span className="text-[9px] font-black uppercase text-slate-400">Ventes</span>
                          <span className="text-[9px] font-black uppercase text-[#008080]">
                            {hasCapacity ? `${reservedSeats} / ${event.totalSeats}` : `${reservedSeats} reservees`}
                          </span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#008080] transition-all"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-50">
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => openEditModal(event)}
                          className="group inline-flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-[#008080] transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <span className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-[#E6F2F2] flex items-center justify-center transition-all duration-200">
                            <i className="fa-solid fa-pen-to-square text-xs"></i>
                          </span>
                          Editer
                        </button>
                        <button
                          onClick={() => handleDelete(event._id)}
                          className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-red-500 transition"
                        >
                          <i className="fa-solid fa-trash"></i>
                          Supprimer
                        </button>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-[14px] font-black text-[#008080]">{event.price === 0 ? 'Gratuit' : `${event.price} Ar`}</p>
                          <p className="text-[8px] font-bold text-slate-300 uppercase">Tarif unitaire</p>
                        </div>
                        <button className="bg-slate-100 p-3 rounded-xl hover:bg-[#008080] hover:text-white transition">
                          <i className="fa-solid fa-chart-line text-xs"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {error && !loading && (
          <div className="mt-6 bg-red-50 border border-red-100 text-red-500 text-[11px] font-medium p-5 rounded-xl text-center">
            {error}
          </div>
        )}
      </div>

      {editingEventId && (
        <EditEventModal
          form={editForm}
          performerDraft={performerDraft}
          saving={saving}
          onChange={handleEditChange}
          onClose={closeEditModal}
          onSave={handleSaveEdit}
          onImageUpload={handleImageUpload}
          onPerformerChange={setPerformerDraft}
          onAddPerformer={addPerformer}
          onRemovePerformer={removePerformer}
        />
      )}
    </div>
  )
}

function EditEventModal({
  form,
  performerDraft,
  saving,
  onChange,
  onClose,
  onSave,
  onImageUpload,
  onPerformerChange,
  onAddPerformer,
  onRemovePerformer,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div className="max-w-5xl mx-auto bg-white rounded-[28px] border border-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-slate-100">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
              Modification
            </p>
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Editer l'evenement
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white transition-all"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
          <div className="space-y-7">
            <section>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                General
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Titre *">
                  <input type="text" name="title" value={form.title} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
                <Field label="Categorie *">
                  <select name="category" value={form.category} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all">
                    <option value="">Choisir...</option>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Description" className="mt-5">
                <textarea name="description" value={form.description} onChange={onChange} rows={5} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all resize-none" />
              </Field>
            </section>

            <section>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                Lieu et horaire
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Ville *">
                  <input type="text" name="city" value={form.city} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
                <Field label="Adresse">
                  <input type="text" name="address" value={form.address} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
                <Field label="Date *">
                  <input type="date" name="date" value={form.date} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
                <Field label="Publication">
                  <select name="status" value={form.status} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all">
                    <option value="published">Publie</option>
                    <option value="cancelled">Annule</option>
                  </select>
                </Field>
                <Field label="Heure debut">
                  <input type="time" name="startTime" value={form.startTime} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
                <Field label="Heure fin">
                  <input type="time" name="endTime" value={form.endTime} onChange={onChange} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
              </div>
              <p className="text-[10px] text-slate-400 mt-3 leading-5">
                `Publie` garde l'evenement visible dans le catalogue. `Annule` le retire de l'exploration publique et bloque les nouvelles reservations.
              </p>
            </section>

            <section>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                Prix et capacite
              </p>
              <div className="rounded-2xl border border-slate-200 bg-[#F8FBFB] p-5 mb-5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[11px] font-medium text-slate-600">
                    {form.isFree ? 'Evenement gratuit' : 'Evenement payant'}
                  </span>
                  <div className="relative">
                    <input type="checkbox" name="isFree" checked={form.isFree} onChange={onChange} className="sr-only" />
                    <div className={`w-10 h-5 rounded-full transition-all ${form.isFree ? 'bg-[#008080]' : 'bg-slate-200'}`}></div>
                    <div className={`absolute top-[3px] w-3.5 h-3.5 rounded-full bg-white transition-all ${form.isFree ? 'left-[19px]' : 'left-[3px]'}`}></div>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {!form.isFree && (
                  <Field label="Prix (Ar)">
                    <input type="number" name="price" value={form.price} onChange={onChange} min="0" className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                  </Field>
                )}
                <Field label="Nombre de places">
                  <input type="number" name="totalSeats" value={form.totalSeats} onChange={onChange} min="1" placeholder="Vide pour illimite" className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
              </div>
            </section>

            <section>
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                Intervenants
              </p>

              {form.performers.length > 0 ? (
                <div className="space-y-3 mb-4">
                  {form.performers.map((performer, index) => (
                    <div key={`${performer.name}-${index}`} className="rounded-2xl border border-slate-100 bg-[#F8FBFB] p-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.12em] text-slate-800">{performer.name}</p>
                        {performer.role ? <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#008080] mt-1">{performer.role}</p> : null}
                        {performer.bio ? <p className="text-sm text-slate-500 leading-6 mt-2">{performer.bio}</p> : null}
                      </div>
                      <button type="button" onClick={() => onRemovePerformer(index)} className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200 transition-all">
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FBFB] p-6 text-center mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Aucun intervenant pour le moment</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <Field label="Nom">
                  <input type="text" value={performerDraft.name} onChange={(e) => onPerformerChange((prev) => ({ ...prev, name: e.target.value }))} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
                <Field label="Role">
                  <input type="text" value={performerDraft.role} onChange={(e) => onPerformerChange((prev) => ({ ...prev, role: e.target.value }))} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all" />
                </Field>
              </div>
              <Field label="Bio">
                <textarea value={performerDraft.bio} onChange={(e) => onPerformerChange((prev) => ({ ...prev, bio: e.target.value }))} rows={3} className="w-full bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all resize-none" />
              </Field>
              <button type="button" onClick={onAddPerformer} className="mt-4 px-5 py-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase text-slate-600 hover:border-[#008080] hover:text-[#008080] hover:-translate-y-0.5 transition-all duration-200">
                + Ajouter un intervenant
              </button>
            </section>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[24px] border border-slate-100 bg-[linear-gradient(135deg,#ffffff_0%,#f6fbfb_100%)] p-5">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-4">
                Visuel
              </p>

              <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-[4/3] mb-4">
                {form.image ? (
                  <img src={form.image} alt={form.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <i className="fa-solid fa-image text-3xl"></i>
                  </div>
                )}
              </div>

              <label className="block">
                <span className="sr-only">Choisir une image</span>
                <input type="file" accept="image/*" onChange={onImageUpload} className="hidden" />
                <span className="inline-flex w-full items-center justify-center px-4 py-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase text-slate-600 hover:border-[#008080] hover:text-[#008080] transition-all cursor-pointer">
                  Changer l'image
                </span>
              </label>
            </div>

            <div className="rounded-[24px] border border-slate-100 bg-white p-5">
              <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-400 mb-3">
                Conseils
              </p>
              <p className="text-sm text-slate-500 leading-7">
                Les changements de capacite conservent les reservations deja prises. Si vous baissez trop le nombre total, les places restantes peuvent tomber a zero.
              </p>
            </div>
          </aside>
        </div>

        <div className="px-6 md:px-8 py-5 border-t border-slate-100 flex justify-between items-center bg-[#FCFEFE]">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-xl border border-slate-200 text-[11px] font-black uppercase text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all"
          >
            Annuler
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="btn-action px-6 py-3 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Enregistrement...' : "Sauvegarder l'event"}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="text-[9px] font-black uppercase tracking-[0.12em] text-slate-400 mb-2 block">
        {label}
      </label>
      {children}
    </div>
  )
}
