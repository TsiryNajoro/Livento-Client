import { Link } from 'react-router-dom'

export default function EventCard({ event }) {
  const isPast = isPastEvent(event)
  const displayTime = formatTime(event)

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    })
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(price)
  }

  return (
    <Link
      to={`/events/${event._id}`}
      className={`ticket-card group cursor-pointer block h-full transition-all duration-300 hover:shadow-md ${
        isPast
          ? 'border-slate-200/80 bg-slate-100 text-slate-500 opacity-75 hover:opacity-90'
          : ''
      }`}
    >
      <div className="relative h-36 overflow-hidden">
        {event.images && event.images.length > 0 ? (
          <img
            src={event.images[0]}
            alt={event.title}
            className={`h-full w-full object-cover transition-transform duration-700 ${
              isPast ? 'grayscale opacity-60 group-hover:scale-100' : 'group-hover:scale-105'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-100">
            <i className="fa-solid fa-calendar-days text-2xl text-slate-300"></i>
          </div>
        )}

        {isPast && (
          <>
            <div className="absolute inset-0 bg-slate-950/10" />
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
            <div className="absolute bottom-0 left-0 right-0 bg-black/45 px-3 py-1.5">
              <span className="text-[9px] font-bold text-white/60 uppercase tracking-widest">
                {formatDate(event.date)}
              </span>
            </div>
          </>
        )}

        <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
          <span className={`text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest ${
            isPast ? 'bg-slate-100/95 text-slate-500' : 'bg-white/90 text-ink'
          }`}>
            {event.category}
          </span>

          <div className="flex flex-col items-end gap-1.5">
            {isPast && (
              <span className="bg-slate-900/85 text-white text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest">
                Termine
              </span>
            )}
            {!isPast && event.isFree && (
              <span className="bg-[#008080] text-white text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest">
                Gratuit
              </span>
            )}
            {event.availableSeats === 0 && (
              <span className="bg-red-500 text-white text-[8px] font-black px-2 py-1 rounded uppercase tracking-widest">
                Complet
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col h-[190px]">
        <div className="flex justify-between items-start gap-3 mb-3">
          <h3 className={`text-sm font-black uppercase leading-tight tracking-tight flex-1 ${
            isPast ? 'line-through decoration-slate-300' : ''
          }`}>
            {event.title}
          </h3>
          <div className="text-right shrink-0">
            {event.isFree ? (
              <p className={`text-sm font-black leading-none ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}>
                Gratuit
              </p>
            ) : (
              <>
                <p className={`text-sm font-black leading-none ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}>
                  {formatPrice(event.price)}
                </p>
                <p className="text-[8px] font-bold text-slate-300 uppercase">Ar</p>
              </>
            )}
          </div>
        </div>

        <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">
          <i className={`fa-solid fa-location-dot mr-1 ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}></i>
          {event.location?.city}
          {event.location?.address && ` - ${event.location.address}`}
        </p>

        <p className="text-[10px] font-bold text-slate-400 uppercase mb-3 truncate min-h-[15px]">
          <i className={`fa-solid fa-star mr-1 ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}></i>
          {event.performers && event.performers.length > 0
            ? event.performers.map((performer) => performer.name).join(', ')
            : <span className="opacity-0">Aucun intervenant</span>}
        </p>

        {event.averageRating && (
          <div className="flex items-center gap-0.5 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <i
                key={star}
                className={`fa-solid fa-star text-[9px] ${
                  star <= Math.round(event.averageRating)
                    ? (isPast ? 'text-slate-400' : 'text-[#008080]')
                    : 'text-slate-200'
                }`}
              />
            ))}
            <span className="text-[9px] font-bold text-slate-300 ml-1">
              ({event.totalRatings})
            </span>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
          <p className="text-[10px] font-bold uppercase text-slate-400">
            <i className={`fa-solid ${isPast ? 'fa-clock-rotate-left' : 'fa-calendar'} mr-1 ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}></i>
            {formatDate(event.date)}
            {displayTime ? ` - ${displayTime}` : ''}
          </p>
          <span className={`text-[9px] font-black uppercase tracking-wide ${isPast ? 'text-slate-400' : 'text-[#008080]'}`}>
            {isPast ? 'Archive' : 'Voir'}
          </span>
        </div>
      </div>
    </Link>
  )
}

function formatTime(event) {
  if (event?.startTime) return event.startTime

  const rawDate = event?.date
  if (!rawDate) return ''

  const parsed = new Date(rawDate)
  if (Number.isNaN(parsed.getTime())) return ''

  const hasExplicitTime = /T\d{2}:\d{2}/.test(String(rawDate))
  if (!hasExplicitTime) return ''

  return parsed.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isPastEvent(event) {
  const endDate = getEventEndDate(event)
  if (!endDate) return false
  return endDate.getTime() < Date.now()
}

function getEventEndDate(event) {
  if (!event?.date) return null

  const date = new Date(event.date)
  if (Number.isNaN(date.getTime())) return null

  const [hours, minutes] = parseTime(event?.endTime || event?.startTime || '23:59')
  date.setHours(hours, minutes, 0, 0)
  return date
}

function parseTime(value) {
  if (!value || typeof value !== 'string') return [23, 59]

  const [hours, minutes] = value.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return [23, 59]
  return [hours, minutes]
}