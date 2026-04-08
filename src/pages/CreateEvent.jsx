import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import toast from 'react-hot-toast'

const CATEGORIES = [
  'Concert', 'Exposition', 'Théâtre', 'Festival', 'Sport',
  'Conférence', 'Comédie', 'Cinéma', 'Atelier',
  'Soirée dansante', 'Boîte de nuit', 'Cabaret', 'Autre'
]

const ROLE_MAPPING = {
  'Concert': 'Artiste',
  'Théâtre': 'Acteur',
  'Sport': 'Équipe / Athlète',
  'Conférence': 'Intervenant',
  'Cinéma': 'Réalisateur',
  'Exposition': 'Exposant',
  'Atelier': 'Formateur',
  'Autre': 'Participant'
}

const STEPS = [
  { label: 'Général' },
  { label: 'Lieu & Date' },
  { label: 'Prix & Places' },
  { label: 'Médias & Cast' },
]

export default function CreateEvent() {
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    location: { city: '', address: '' },
    date: '',
    startTime: '',
    endTime: '',
    isFree: false,
    price: '',
    totalSeats: '',
    images: [],
    performers: []
  })
  const [performer, setPerformer] = useState({ name: '', role: '', bio: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)

  useEffect(() => {
    if (form.category && ROLE_MAPPING[form.category]) {
      setPerformer(prev => ({ ...prev, role: ROLE_MAPPING[form.category] }))
    }
  }, [form.category])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'city' || name === 'address') {
      setForm({ ...form, location: { ...form.location, [name]: value } })
    } else if (type === 'checkbox') {
      setForm({ ...form, [name]: checked, price: checked ? '0' : form.price })
    } else {
      setForm({ ...form, [name]: value })
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result)
      setForm({ ...form, images: [reader.result] })
    }
    reader.readAsDataURL(file)
  }

  const addPerformer = () => {
    if (!performer.name) return
    setForm({ ...form, performers: [...form.performers, performer] })
    setPerformer({ name: '', role: ROLE_MAPPING[form.category] || '', bio: '' })
  }

  const removePerformer = (index) => {
    setForm({ ...form, performers: form.performers.filter((_, i) => i !== index) })
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.images.length) {
      toast.error("Une image est requise")
      return
    }
    setLoading(true)
    try {
      // On crée une copie propre pour le Backend
      const payload = {
        ...form,
        // On force la structure attendue par ton modèle Mongoose
        location: {
          city: form.city || form.location?.city,
          address: form.address || form.location?.address
        },
        price: form.isFree ? 0 : Number(form.price),
        totalSeats: form.totalSeats ? Number(form.totalSeats) : null,
      };

      // On supprime les doublons à la racine s'ils existent pour éviter la confusion
      delete payload.city;
      delete payload.address;

      await api.post('/api/events', payload);

      toast.success('Événement créé avec succès !');
      navigate('/my-events');
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de la création'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="mb-10">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-3">
            Organisateur
          </p>
          <h1 className="text-4xl font-black tracking-tighter uppercase leading-none">
            Créer un <span className="text-[#008080]">événement.</span>
          </h1>
        </div>

        {/* Card principale */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

          {/* Progress bar */}
          <div className="h-[2px] bg-slate-100">
            <div
              className="h-full bg-[#008080] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex" style={{ minHeight: '600px' }}>

            {/* Sidebar */}
            <aside className="w-52 flex-shrink-0 bg-[#F4F7F6] border-r border-slate-100 p-8 flex flex-col gap-1">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400 mb-6">
                Étapes
              </p>
              {STEPS.map((st, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setStep(i)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl text-left w-full transition-all border ${i === step
                    ? 'bg-white border-slate-200'
                    : 'bg-transparent border-transparent hover:bg-white/60'
                    }`}
                >
                  <div className={`w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 border transition-all ${i < step
                    ? 'bg-[#008080] border-[#008080] text-white'
                    : i === step
                      ? 'bg-[#008080] border-[#008080] text-white'
                      : 'bg-transparent border-slate-300 text-slate-400'
                    }`}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span className={`text-[11px] font-medium transition-all ${i === step ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                    {st.label}
                  </span>
                </button>
              ))}
            </aside>

            {/* Contenu */}
            <div className="flex-1 p-10 flex flex-col gap-7">

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-500 text-[11px] font-medium p-4 rounded-xl">
                  {error}
                </div>
              )}

              {/* — Étape 0 : Général — */}
              {step === 0 && (
                <>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400 border-b border-slate-100 pb-4">
                    Informations générales
                  </p>

                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Titre *</label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Nom de l'événement"
                      required
                      className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Catégorie *</label>
                      <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      >
                        <option value="">Choisir…</option>
                        {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Visibilité</label>
                      <select
                        name="visibility"
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      >
                        <option value="public">Public</option>
                        <option value="private">Privé</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Description</label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Décrivez votre événement..."
                      rows={4}
                      className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all resize-none"
                    />
                  </div>

                  <NavRow onNext={() => setStep(1)} />
                </>
              )}

              {/* — Étape 1 : Lieu & Date — */}
              {step === 1 && (
                <>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400 border-b border-slate-100 pb-4">
                    Lieu & Date
                  </p>

                  <div className="grid grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Ville *</label>
                      <input
                        list="cities"
                        name="city"
                        value={form.location.city}
                        onChange={handleChange}
                        placeholder="Rechercher une ville..."
                        required
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      />
                      <datalist id="cities">
                        <option value="Antananarivo" /><option value="Antsirabe" /><option value="Toamasina" />
                        <option value="Mahajanga" /><option value="Fianarantsoa" /><option value="Toliara" /><option value="Antsiranana" />
                      </datalist>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Adresse exacte</label>
                      <input
                        type="text"
                        name="address"
                        value={form.location.address}
                        onChange={handleChange}
                        placeholder="ex: Palais des Sports"
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Date *</label>
                      <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Heure début *</label>
                      <input
                        type="time"
                        name="startTime"
                        value={form.startTime}
                        onChange={handleChange}
                        required
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Heure fin</label>
                      <input
                        type="time"
                        name="endTime"
                        value={form.endTime}
                        onChange={handleChange}
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      />
                    </div>
                  </div>

                  <NavRow onBack={() => setStep(0)} onNext={() => setStep(2)} />
                </>
              )}

              {/* — Étape 2 : Prix & Places — */}
              {step === 2 && (
                <>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400 border-b border-slate-100 pb-4">
                    Prix & Places
                  </p>

                  <div
                    onClick={() => setForm({ ...form, isFree: !form.isFree, price: !form.isFree ? '0' : '' })}
                    className={`flex items-center justify-between px-5 py-4 rounded-xl border cursor-pointer transition-all select-none ${form.isFree ? 'border-[#008080] bg-[#E6F2F2]' : 'border-slate-200 bg-[#F4F7F6]'
                      }`}
                  >
                    <span className={`text-[11px] font-medium ${form.isFree ? 'text-[#008080]' : 'text-slate-500'}`}>
                      {form.isFree ? 'Événement gratuit' : 'Événement payant'}
                    </span>
                    <div className={`w-9 h-5 rounded-full relative transition-all ${form.isFree ? 'bg-[#008080]' : 'bg-slate-200'}`}>
                      <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[3px] transition-all ${form.isFree ? 'left-[18px]' : 'left-[3px]'}`} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    {!form.isFree && (
                      <div className="flex flex-col gap-2">
                        <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">Prix (Ar) *</label>
                        <input
                          type="number"
                          name="price"
                          value={form.price}
                          onChange={handleChange}
                          placeholder="25 000"
                          min="0"
                          required={!form.isFree}
                          className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                        />
                      </div>
                    )}
                    <div className={`flex flex-col gap-2 ${form.isFree ? 'col-span-2' : ''}`}>
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Nombre de places — vide pour illimité
                      </label>
                      <input
                        type="number"
                        name="totalSeats"
                        value={form.totalSeats}
                        onChange={handleChange}
                        placeholder="∞"
                        min="1"
                        className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080] transition-all"
                      />
                    </div>
                  </div>

                  <NavRow onBack={() => setStep(1)} onNext={() => setStep(3)} />
                </>
              )}

              {/* — Étape 3 : Médias & Cast — */}
              {step === 3 && (
                <>
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400 border-b border-slate-100 pb-4">
                    Médias & Intervenants
                  </p>

                  <div className="grid grid-cols-2 gap-8 items-start">

                    {/* Upload image */}
                    <div className="flex flex-col gap-3">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Image de couverture *
                      </label>
                      <label className={`flex flex-col items-center justify-center border border-dashed rounded-xl cursor-pointer transition-all p-10 bg-[#F4F7F6] ${imagePreview ? 'border-[#008080]' : 'border-slate-200 hover:border-[#008080]'
                        }`}>
                        {imagePreview ? (
                          <img src={imagePreview} alt="preview" className="w-full h-40 object-cover rounded-lg" />
                        ) : (
                          <div className="flex flex-col items-center gap-3 text-slate-400">
                            <i className="fa-solid fa-cloud-arrow-up text-2xl"></i>
                            <p className="text-[11px] font-medium">Cliquer pour uploader</p>
                            <p className="text-[10px] text-slate-300">JPG · PNG · WEBP</p>
                          </div>
                        )}
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      </label>
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={() => { setImagePreview(null); setForm({ ...form, images: [] }) }}
                          className="text-[11px] font-medium text-red-400 hover:text-red-600 transition text-center"
                        >
                          Supprimer l'image
                        </button>
                      )}
                    </div>

                    {/* Performers */}
                    <div className="flex flex-col gap-4">
                      <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-400">
                        Intervenants / Rôles
                      </label>

                      {form.performers.length > 0 && (
                        <div className="flex flex-col gap-2">
                          {form.performers.map((p, i) => (
                            <div key={i} className="flex items-center justify-between bg-[#E6F2F2] border border-[#008080]/20 px-4 py-3 rounded-xl">
                              <div>
                                <p className="text-[11px] font-medium text-slate-800">{p.name}</p>
                                <p className="text-[10px] text-teal-600">{p.role}</p>
                              </div>
                              <button type="button" onClick={() => removePerformer(i)} className="text-slate-300 hover:text-red-400 transition">
                                <i className="fa-solid fa-xmark text-xs"></i>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder={form.category === 'Sport' ? "Nom de l'équipe" : 'Nom'}
                          value={performer.name}
                          onChange={(e) => setPerformer({ ...performer, name: e.target.value })}
                          className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080]"
                        />
                        <input
                          list="roles"
                          placeholder="Rôle"
                          value={performer.role}
                          onChange={(e) => setPerformer({ ...performer, role: e.target.value })}
                          className="bg-[#F4F7F6] border border-slate-200 px-4 py-3 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#008080]/20 focus:border-[#008080]"
                        />
                        <datalist id="roles">
                          <option value="Artiste" /><option value="DJ" /><option value="Acteur" />
                          <option value="Conférencier" /><option value="Équipe" /><option value="Exposant" />
                        </datalist>
                      </div>

                      <button
                        type="button"
                        onClick={addPerformer}
                        className="bg-[#F4F7F6] border border-slate-200 text-slate-500 px-4 py-3 rounded-xl text-[11px] font-medium hover:border-[#008080] hover:text-[#008080] transition-all"
                      >
                        + Ajouter
                      </button>
                    </div>
                  </div>

                  <NavRow
                    onBack={() => setStep(2)}
                    onSubmit={handleSubmit}
                    submitLabel={loading ? 'Publication…' : "Publier l'événement"}
                    disabled={loading}
                  />
                </>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function NavRow({ onBack, onNext, onSubmit, submitLabel, disabled }) {
  return (
    <div className="flex justify-between items-center pt-6 mt-auto border-t border-slate-100">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="border border-slate-200 text-slate-500 px-5 py-2.5 rounded-xl text-[11px] font-medium hover:border-slate-300 hover:text-slate-700 transition-all"
        >
          ← Retour
        </button>
      ) : <span />}

      {onSubmit ? (
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled}
          className="btn-action px-6 py-2.5 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitLabel}
        </button>
      ) : (
        <button
          type="button"
          onClick={onNext}
          className="bg-[#008080] text-white px-6 py-2.5 rounded-xl text-[11px] font-medium hover:bg-[#006666] transition-all"
        >
          Suivant →
        </button>
      )}
    </div>
  )
}