import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Sparkles, Trash2, CalendarDays, MapPin, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/formatters';

export default function WaitlistPage() {
  const toast = useToast();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leavingId, setLeavingId] = useState(null);

  const loadWaitlist = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/waitlist/me');
      setEntries(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadWaitlist();
  }, [loadWaitlist]);

  const handleLeave = async (id) => {
    setLeavingId(id);
    try {
      await api.delete(`/waitlist/${id}`);
      toast.success('Removed from waitlist.');
      loadWaitlist();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLeavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Priority Waitlist</h1>
        <p className="text-sm text-slate-400 mt-1">
          When seats become available via cancellations or admin capacity additions, waitlisted
          entries auto-promote in strict FIFO order.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse"
            />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <Clock3 className="mx-auto h-10 w-10 text-slate-500" />
          <h3 className="mt-3 text-lg font-semibold text-white">No waitlist entries</h3>
          <p className="mt-1 text-sm text-slate-400">
            Sold-out events allow you to join the automatic FIFO waitlist.
          </p>
          <Link
            to="/events"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Discover Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const ev = entry.event || {};
            return (
              <div
                key={entry._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.status === 'waiting' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-0.5 text-xs font-semibold text-amber-300">
                        <Clock3 className="h-3.5 w-3.5" />
                        Queue Position #{entry.position || 1}
                      </span>
                    )}
                    {entry.status === 'promoted' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Auto-Promoted to Confirmed Booking
                      </span>
                    )}
                    {entry.status === 'cancelled' && (
                      <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-0.5 text-xs font-semibold text-slate-400">
                        Left Queue
                      </span>
                    )}
                    <span className="font-mono text-xs text-slate-400">{ev.eventCode}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{ev.name || 'Event'}</h3>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-indigo-400" />
                      {formatDateTime(ev.dateTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                      {ev.venue}
                    </span>
                    <span className="text-slate-200 font-medium">
                      Requested: {entry.tickets} ticket(s)
                    </span>
                  </div>

                  {entry.promotedBooking && (
                    <p className="text-xs text-emerald-300 font-mono">
                      Assigned Ticket: {entry.promotedBooking.bookingCode} · Seats:{' '}
                      {(entry.promotedBooking.seatIds || []).join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {entry.status === 'promoted' && (
                    <Link
                      to="/bookings"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                    >
                      Open QR Ticket
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  {entry.status === 'waiting' && (
                    <button
                      type="button"
                      disabled={leavingId === entry._id}
                      onClick={() => handleLeave(entry._id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {leavingId === entry._id ? 'Leaving...' : 'Leave Waitlist'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
