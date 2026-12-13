import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  QrCode,
  CalendarDays,
  MapPin,
  XCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import QrTicketModal from '../components/QrTicketModal';

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [activeTicket, setActiveTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/me');
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      const res = await api.post(`/bookings/${bookingId}/cancel`);
      toast.success(res.data.message);
      loadBookings();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = bookings.filter((b) => {
    if (tab === 'confirmed') return b.status === 'confirmed' && !b.checkedIn;
    if (tab === 'checked_in') return b.status === 'confirmed' && b.checkedIn;
    if (tab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Bookings & QR Passes</h1>
          <p className="text-sm text-slate-400 mt-1">
            Present your QR E-Ticket at the venue entrance for instant verification.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'confirmed', label: 'Upcoming' },
            { id: 'checked_in', label: 'Checked In' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'btn-primary-glow text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-slate-500" />
          <h3 className="mt-3 text-lg font-semibold text-white">No bookings found</h3>
          <p className="mt-1 text-sm text-slate-400">
            Explore upcoming events and reserve your seats in seconds.
          </p>
          <Link
            to="/events"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const ev = booking.event || {};
            const isPast = ev.dateTime ? new Date(ev.dateTime) <= new Date() : true;
            const canCancel = booking.status === 'confirmed' && !isPast && !booking.checkedIn;

            return (
              <div
                key={booking._id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg"
              >
                <div className="flex items-start gap-4">
                  {booking.qrDataUrl && booking.status === 'confirmed' ? (
                    <button
                      type="button"
                      onClick={() => setActiveTicket(booking)}
                      className="hidden sm:block shrink-0 rounded-xl bg-white p-1.5 hover:scale-105 transition-transform"
                      title="Open QR Pass"
                    >
                      <img
                        src={booking.qrDataUrl}
                        alt={`QR for ${booking.bookingCode}`}
                        className="h-20 w-20 object-contain"
                      />
                    </button>
                  ) : (
                    <div className="hidden sm:flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-600">
                      <QrCode className="h-8 w-8" />
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/30 rounded-md px-2 py-0.5">
                        {booking.bookingCode}
                      </span>
                      {booking.status === 'cancelled' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                          <XCircle className="h-3 w-3" /> Cancelled
                        </span>
                      ) : booking.checkedIn ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Checked In
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          Confirmed
                        </span>
                      )}

                      {booking.bookingSource === 'waitlist' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          <Sparkles className="h-3 w-3" /> Waitlist Promoted
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-white">{ev.name || 'Deleted Event'}</h3>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-indigo-400" />
                        {formatDateTime(ev.dateTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                        {ev.venue || '—'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                      <span className="text-slate-300">
                        <strong className="text-white">{booking.tickets}</strong> ticket(s) ·{' '}
                        <strong className="text-emerald-400">
                          {formatCurrency(booking.totalPrice)}
                        </strong>
                      </span>
                      {booking.seatIds?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {booking.seatIds.map((sid) => (
                            <span
                              key={sid}
                              className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-200"
                            >
                              {sid}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 md:flex-col md:items-end">
                  {booking.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => setActiveTicket(booking)}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
                    >
                      <QrCode className="h-4 w-4" />
                      View QR E-Ticket
                    </button>
                  )}

                  {booking.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={!canCancel || cancellingId === booking._id}
                      onClick={() => handleCancel(booking._id)}
                      title={
                        booking.checkedIn
                          ? 'Cannot cancel after check-in'
                          : isPast
                            ? 'Cannot cancel after event starts'
                            : 'Cancel booking and release seats'
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:border-slate-800 disabled:bg-slate-800/50 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <QrTicketModal booking={activeTicket} onClose={() => setActiveTicket(null)} />
    </div>
  );
}
