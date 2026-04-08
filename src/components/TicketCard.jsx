import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function TicketCard({ ticket, viewerName }) {
  const [qrCode, setQrCode] = useState(ticket.qrCode || '')
  const [loadingQr, setLoadingQr] = useState(false)
  const [qrModalOpen, setQrModalOpen] = useState(false)

  const holderName = viewerName || 'Titulaire'
  const eventTitle = ticket.event?.title || 'Evenement'
  const exactLocation = formatLocation(ticket.event?.location)
  const image = ticket.event?.images?.[0] || ''

  const ensureQrCode = async () => {
    if (qrCode) return qrCode

    setLoadingQr(true)
    try {
      const res = await api.get(`/api/tickets/${ticket._id}/qr`)
      const nextQrCode = res.data.qrCode
      setQrCode(nextQrCode)
      return nextQrCode
    } catch (err) {
      toast.error(err.response?.data?.message || 'Impossible de charger le QR')
      return ''
    } finally {
      setLoadingQr(false)
    }
  }

  const handleOpenQrModal = async () => {
    const readyQrCode = await ensureQrCode()
    if (!readyQrCode) return
    setQrModalOpen(true)
  }

  const handlePrint = async () => {
    const readyQrCode = await ensureQrCode()
    if (!readyQrCode) return

    const printWindow = window.open('', '_blank', 'width=900,height=700')
    if (!printWindow) {
      toast.error("Impossible d'ouvrir la fenetre d'impression")
      return
    }

    const title = escapeHtml(eventTitle)
    const holder = escapeHtml(holderName)
    const location = escapeHtml(exactLocation)
    const date = escapeHtml(formatLongDate(ticket.event?.date))
    const purchaseDate = escapeHtml(formatShortDate(ticket.createdAt))
    const ticketId = escapeHtml(ticket._id?.slice(-6).toUpperCase() || '------')
    const status = escapeHtml(formatTicketStatus(ticket.status))

    printWindow.document.write(`
      <!doctype html>
      <html lang="fr">
        <head>
          <meta charset="utf-8" />
          <title>Livento Ticket ${ticketId}</title>
          <style>
            body { font-family: Arial, sans-serif; background: #f4f7f6; margin: 0; padding: 32px; color: #0f172a; }
            .sheet { max-width: 860px; margin: 0 auto; background: white; border-radius: 24px; overflow: hidden; border: 1px solid #dbe4ea; }
            .ticket { display: grid; grid-template-columns: 1.5fr 0.8fr; }
            .main { background: linear-gradient(135deg, #0f172a 0%, #0f766e 100%); color: white; padding: 28px; }
            .aside { padding: 28px; border-left: 1px dashed #dbe4ea; text-align: center; }
            .eyebrow { font-size: 10px; text-transform: uppercase; letter-spacing: .28em; opacity: .65; font-weight: 700; }
            h1 { margin: 10px 0 18px; font-size: 34px; line-height: 1; text-transform: uppercase; }
            .hero { display: grid; grid-template-columns: 112px 1fr; gap: 18px; align-items: center; margin-bottom: 18px; }
            .hero img { width: 112px; height: 88px; object-fit: cover; border-radius: 18px; border: 1px solid rgba(255,255,255,.16); }
            .label { font-size: 10px; text-transform: uppercase; letter-spacing: .18em; opacity: .7; font-weight: 700; margin-bottom: 6px; }
            .value { font-size: 17px; font-weight: 800; text-transform: uppercase; line-height: 1.35; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 16px; }
            .meta { margin-top: 20px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,.14); font-size: 11px; text-transform: uppercase; opacity: .72; display: flex; gap: 16px; flex-wrap: wrap; }
            .qr { width: 210px; height: 210px; object-fit: contain; background: white; border: 1px solid #e5e7eb; border-radius: 20px; padding: 12px; }
            .small { font-size: 11px; text-transform: uppercase; letter-spacing: .18em; color: #64748b; font-weight: 700; margin-bottom: 16px; }
            .status { display: inline-block; margin-top: 16px; padding: 8px 12px; border-radius: 999px; background: #e6f2f2; color: #008080; font-size: 11px; font-weight: 800; text-transform: uppercase; }
            .id { margin-top: 14px; font-size: 12px; font-weight: 800; text-transform: uppercase; }
            @media print { body { background: white; padding: 0; } .sheet { border: 0; } }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="ticket">
              <section class="main">
                <div class="eyebrow">Livento ticket</div>
                <h1>${title}</h1>
                <div class="hero">
                  ${image ? `<img src="${escapeHtml(image)}" alt="${title}" />` : '<div></div>'}
                  <div>
                    <div class="label">Titulaire</div>
                    <div class="value">${holder}</div>
                  </div>
                </div>
                <div class="grid">
                  <div>
                    <div class="label">Lieu</div>
                    <div class="value">${location}</div>
                  </div>
                  <div>
                    <div class="label">Date</div>
                    <div class="value">${date}</div>
                  </div>
                </div>
                <div class="meta">
                  <span>Achat ${purchaseDate}</span>
                  <span>Ticket #${ticketId}</span>
                  <span>Paiement ${escapeHtml(formatPaymentStatus(ticket.paymentStatus))}</span>
                </div>
              </section>
              <aside class="aside">
                <div class="small">Controle d'acces</div>
                <img class="qr" src="${readyQrCode}" alt="QR code du billet" />
                <div class="status">${status}</div>
                <div class="id">Ticket #${ticketId}</div>
              </aside>
            </div>
          </div>
          <script>
            window.onload = () => {
              window.print();
              window.onafterprint = () => window.close();
            };
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <>
      <article className="group overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_14px_30px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#008080]/35 hover:shadow-[0_20px_38px_rgba(0,128,128,0.08)]">
        <div className="relative overflow-hidden bg-[linear-gradient(135deg,#0f172a_0%,#0f766e_100%)] p-5 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_34%)]"></div>

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.26em] text-white/60 mb-2">
                Livento ticket
              </p>
              <h2 className="text-[1.25rem] font-black uppercase tracking-tight leading-none max-w-xl">
                {eventTitle}
              </h2>
            </div>
            <span className={`shrink-0 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.16em] ${
              ticket.status === 'valid'
                ? 'bg-white text-slate-900'
                : ticket.status === 'used'
                  ? 'bg-slate-900/70 text-white'
                  : 'bg-red-500 text-white'
            }`}>
              {formatTicketStatus(ticket.status)}
            </span>
          </div>

          <div className="relative mt-4 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
              <div className="w-full sm:w-[118px] shrink-0 rounded-[18px] overflow-hidden border border-white/12 bg-white/10">
                {image ? (
                  <img src={image} alt={eventTitle} className="h-[86px] w-full object-cover" />
                ) : (
                  <div className="h-[86px] w-full flex items-center justify-center bg-white/10 text-white/45">
                    <i className="fa-solid fa-image text-lg"></i>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2.5">
                <PrimaryRow label="Titulaire" value={holderName} icon="fa-user" />
                <PrimaryRow label="Lieu" value={exactLocation} icon="fa-location-dot" />
                <PrimaryRow label="Date" value={formatLongDate(ticket.event?.date)} icon="fa-calendar" />
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-3 border-t border-white/12 text-[10px] uppercase tracking-[0.14em] text-white/60">
              <span>Achat {formatShortDate(ticket.createdAt)}</span>
              <span>Paiement {formatPaymentStatus(ticket.paymentStatus)}</span>
              <span>Ticket #{ticket._id?.slice(-6).toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 border-t border-slate-100">
          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-3 items-center">
            <div className="rounded-[18px] border border-dashed border-slate-200 bg-[#F8FBFB] p-3 flex items-center gap-3 min-w-0">
              {qrCode ? (
                <img src={qrCode} alt="QR code du billet" className="w-14 h-14 object-contain rounded-xl bg-white p-1.5 border border-slate-100 shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-[#008080] shrink-0">
                  <i className="fa-solid fa-qrcode text-lg"></i>
                </div>
              )}
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 truncate">
                Ticket #{ticket._id?.slice(-6).toUpperCase()}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleOpenQrModal}
                disabled={loadingQr}
                className="btn-action w-full px-4 py-3 text-[11px] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingQr ? 'Chargement...' : 'Afficher le QR'}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={loadingQr}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-[11px] font-black uppercase text-slate-500 hover:border-[#008080] hover:text-[#008080] hover:-translate-y-[1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Print / PDF
              </button>

              <Link
                to={`/events/${ticket.event?._id}`}
                className="block w-full px-4 py-3 rounded-xl border border-slate-200 text-[11px] font-black uppercase text-center text-slate-500 hover:border-[#008080] hover:text-[#008080] hover:-translate-y-[1px] transition-all"
              >
                Voir l'event
              </Link>
            </div>
          </div>
        </div>
      </article>

      {qrModalOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm px-4 py-6 flex items-center justify-center">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 text-center shadow-[0_30px_80px_rgba(15,23,42,0.28)]">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="text-left">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 mb-2">
                  Controle d'acces
                </p>
                <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900">
                  QR du billet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="w-10 h-10 rounded-full border border-slate-200 text-slate-400 hover:text-slate-700 hover:border-slate-300 transition-all"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="rounded-[24px] border border-slate-100 bg-[#F8FBFB] p-6">
              <img src={qrCode} alt="QR code du billet" className="w-56 h-56 max-w-full mx-auto object-contain rounded-[22px] bg-white p-3 border border-slate-100" />
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 mt-5">
                Ticket #{ticket._id?.slice(-6).toUpperCase()}
              </p>
              <p className="text-lg font-black uppercase tracking-tight text-slate-900 mt-2">
                {eventTitle}
              </p>
              <p className="text-sm text-slate-500 leading-6 mt-2">
                {holderName} - {formatLongDate(ticket.event?.date)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="btn-action w-full mt-5 px-5 py-3 text-[11px]"
            >
              Fermer
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

function PrimaryRow({ label, value, icon }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-2xl border border-white/12 bg-white/10 flex items-center justify-center text-white/80 shrink-0">
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-white/55 mb-1">
          {label}
        </p>
        <p className="text-[12px] md:text-[13px] font-black uppercase tracking-[0.02em] text-white leading-5 break-words">
          {value}
        </p>
      </div>
    </div>
  )
}

function formatLocation(location) {
  if (!location) return 'Lieu a confirmer'

  const parts = [location.address, location.city].filter(Boolean)
  if (parts.length === 0) return 'Lieu a confirmer'
  return parts.join(', ')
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

function formatTicketStatus(status) {
  if (status === 'used') return 'Utilise'
  if (status === 'cancelled') return 'Annule'
  return 'Valide'
}

function formatPaymentStatus(status) {
  return status === 'success' ? 'Valide' : 'Echec'
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
