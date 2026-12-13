import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Ticket, Armchair, Minus, Plus } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function QuickBookModal({ event, onClose, onConfirm, submitting }) {
  const [tickets, setTickets] = useState(1);

  if (!event) return null;

  const maxSeats = Math.max(1, event.seatsAvailable || 1);
  const estimatedTotal = (event.ticketPrice || 0) * tickets;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(event._id, tickets);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-white">Quick Ticket Booking</h2>
            <p className="text-xs text-slate-400 font-mono">{event.eventCode}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <h3 className="font-semibold text-white">{event.name}</h3>
            <p className="text-xs text-slate-400 mt-1">
              {formatDateTime(event.dateTime)} · {event.venue}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Number of Tickets</p>
              <p className="text-[11px] text-emerald-400 mt-0.5">
                {event.seatsAvailable} seats remaining
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={maxSeats}
                value={tickets}
                onChange={(e) =>
                  setTickets(Math.min(maxSeats, Math.max(1, Number(e.target.value) || 1)))
                }
                className="w-14 rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-center font-mono text-sm font-bold text-white"
              />
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm border-t border-slate-800 pt-4">
            <span className="text-slate-400">Estimated Total (Auto-Assigned Seats)</span>
            <span className="text-xl font-bold text-white">{formatCurrency(estimatedTotal)}</span>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-glow inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 transition-all"
            >
              <Ticket className="h-4 w-4" />
              {submitting ? 'Confirming Booking...' : `Confirm ${tickets} Ticket(s)`}
            </button>
            <Link
              to={`/events/${event._id}`}
              onClick={onClose}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-indigo-300 hover:bg-slate-800 transition-colors"
            >
              <Armchair className="h-4 w-4" />
              Or Choose Specific Seats on Seating Map
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
