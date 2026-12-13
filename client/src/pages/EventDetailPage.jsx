import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Ticket,
  Clock3,
  Users,
  ShieldCheck,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, getCategoryMeta } from '../utils/formatters';
import SeatVisualizer from '../components/SeatVisualizer';
import QrTicketModal from '../components/QrTicketModal';

export default function EventDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [quickQty, setQuickQty] = useState(1);
  const [waitlistQty, setWaitlistQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [issuedBooking, setIssuedBooking] = useState(null);

  const loadEvent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const toggleSeat = (seatId) => {
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const handleAutoPick = (count) => {
    const seats = event?.seatLayout?.seats || [];
    const avail = seats.filter((s) => s.status === 'available');
    if (avail.length < count) {
      toast.info(`Only ${avail.length} seat(s) available to select.`);
      setSelectedSeats(avail.map((s) => s.seatId));
      return;
    }

    // Prefer contiguous pair in same row
    const byRow = new Map();
    for (const s of avail) {
      if (!byRow.has(s.row)) byRow.set(s.row, []);
      byRow.get(s.row).push(s);
    }
    for (const rowSeats of byRow.values()) {
      rowSeats.sort((a, b) => a.number - b.number);
      for (let i = 0; i <= rowSeats.length - count; i += 1) {
        if (rowSeats[i + count - 1].number - rowSeats[i].number === count - 1) {
          setSelectedSeats(rowSeats.slice(i, i + count).map((s) => s.seatId));
          return;
        }
      }
    }
    setSelectedSeats(avail.slice(0, count).map((s) => s.seatId));
  };

  const seatPriceBreakdown = useMemo(() => {
    if (!event) return { count: 0, total: 0 };
    const seats = event.seatLayout?.seats || [];
    const seatMap = new Map(seats.map((s) => [s.seatId, s]));
    const vipRate = event.vipPrice ?? event.ticketPrice;

    if (selectedSeats.length > 0) {
      const total = selectedSeats.reduce((sum, sid) => {
        const seat = seatMap.get(sid);
        return sum + (seat?.tier === 'VIP' ? vipRate : event.ticketPrice);
      }, 0);
      return { count: selectedSeats.length, total, mode: 'seats' };
    }

    return {
      count: quickQty,
      total: (event.ticketPrice || 0) * quickQty,
      mode: 'auto',
    };
  }, [event, selectedSeats, quickQty]);

  const handleBook = async () => {
    if (!event) return;
    setSubmitting(true);
    try {
      const payload =
        selectedSeats.length > 0
          ? { tickets: selectedSeats.length, seatIds: selectedSeats }
          : { tickets: quickQty };

      const res = await api.post(`/events/${event._id}/book`, payload);
      const booking = res.data.data;
      toast.success(`Booking confirmed! Ticket ${booking.bookingCode} generated.`);
      setSelectedSeats([]);
      setIssuedBooking(booking);
      loadEvent();
    } catch (err) {
      toast.error(err.message);
      loadEvent();
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinWaitlist = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post(`/events/${event._id}/waitlist`, {
        tickets: Number(waitlistQty) || 1,
      });
      toast.success(res.data.message);
      loadEvent();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-96 rounded-3xl border border-slate-800 bg-slate-900/50 animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-white">Event not found</h2>
        <Link to="/events" className="mt-4 inline-block text-sm text-indigo-400 hover:underline">
          Back to Events
        </Link>
      </div>
    );
  }

  const meta = getCategoryMeta(event.category);
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Upcoming Events
      </Link>

      {/* Event Summary Header */}
      <div className={`rounded-3xl border border-slate-800 bg-gradient-to-br ${meta.gradient} p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${meta.badge}`}>
            {meta.label}
          </span>
          <span className="rounded-md border border-slate-700 bg-slate-950/70 px-2.5 py-0.5 font-mono text-xs text-slate-300">
            {event.eventCode}
          </span>
          {isSoldOut && !isPast && (
            <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-0.5 text-xs font-semibold text-rose-300">
              Sold Out
            </span>
          )}
          {isPast && (
            <span className="rounded-full border border-slate-600 bg-slate-800 px-3 py-0.5 text-xs font-semibold text-slate-300">
              Event Ended
            </span>
          )}
        </div>

        <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold text-white">{event.name}</h1>
        {event.description && (
          <p className="mt-3 max-w-3xl text-sm text-slate-300 leading-relaxed">
            {event.description}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-200">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-indigo-400" />
            <span>{formatDateTime(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-400" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-400" />
            <span>
              {event.seatsAvailable} / {event.totalSeats} seats available
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive Seat Visualizer + Checkout / Waitlist Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <SeatVisualizer
            seatLayout={event.seatLayout}
            selectedSeats={selectedSeats}
            onToggleSeat={toggleSeat}
            onClearSelection={() => setSelectedSeats([])}
            onAutoPick={handleAutoPick}
            ticketPrice={event.ticketPrice}
            vipPrice={event.vipPrice}
            disabled={isPast || isSoldOut}
          />
        </div>

        {/* Sticky Checkout Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-5 sticky top-20">
          <div>
            <h2 className="text-lg font-bold text-white">
              {isSoldOut && !isPast ? 'Join Event Waitlist' : 'Booking Summary'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {isSoldOut && !isPast
                ? 'All seats are booked. Join the FIFO waitlist for automatic ticket promotion!'
                : 'Select seats on the map or pick ticket quantity below.'}
            </p>
          </div>

          {!isSoldOut && !isPast && (
            <>
              {selectedSeats.length > 0 ? (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-indigo-200">
                    <span>Selected Seats ({selectedSeats.length})</span>
                    <button
                      type="button"
                      onClick={() => setSelectedSeats([])}
                      className="underline hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSeats.map((sid) => (
                      <span
                        key={sid}
                        className="rounded-md bg-indigo-600 px-2 py-0.5 font-mono text-xs font-semibold text-white"
                      >
                        {sid}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Quick Quantity (Auto-Assigns Best Contiguous Seats)
                  </label>
                  <div className="flex items-center justify-between">
                    <input
                      type="number"
                      min={1}
                      max={event.seatsAvailable}
                      value={quickQty}
                      onChange={(e) =>
                        setQuickQty(
                          Math.min(event.seatsAvailable, Math.max(1, Number(e.target.value) || 1))
                        )
                      }
                      className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm font-bold text-white"
                    />
                    <span className="text-xs text-slate-400">
                      Max {event.seatsAvailable} available
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-2 border-t border-slate-800 pt-4 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Tickets</span>
                  <span className="font-semibold text-white">{seatPriceBreakdown.count}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Instant QR Pass</span>
                  <span className="text-emerald-400 inline-flex items-center gap-1 text-xs font-medium">
                    <ShieldCheck className="h-3.5 w-3.5" /> HMAC Signed
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                  <span className="font-semibold text-white">Total Price</span>
                  <span className="text-2xl font-extrabold text-white">
                    {formatCurrency(seatPriceBreakdown.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleBook}
                className="btn-primary-glow inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:opacity-50 transition-all"
              >
                <Ticket className="h-4 w-4" />
                {submitting
                  ? 'Confirming Reservation...'
                  : `Book ${seatPriceBreakdown.count} Ticket(s)`}
              </button>
            </>
          )}

          {/* Waitlist Section when Sold Out OR if user needs more seats than available */}
          {!isPast && (isSoldOut || quickQty > event.seatsAvailable) && (
            <form onSubmit={handleJoinWaitlist} className="space-y-4 border-t border-slate-800 pt-4">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                <p className="font-semibold">FIFO Auto-Promotion Active</p>
                <p className="mt-1 text-amber-200/80">
                  Currently {event.waitlistCount || 0} request(s) in queue. If seats open up via
                  cancellation or admin release, we automatically book your tickets!
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Desired Tickets
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={waitlistQty}
                  onChange={(e) => setWaitlistQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
              >
                <Clock3 className="h-4 w-4" />
                {submitting ? 'Joining Waitlist...' : 'Join Priority Waitlist'}
              </button>
            </form>
          )}

          {isPast && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-center text-xs text-slate-400">
              Booking and waitlist registration are closed because this event has already started.
            </div>
          )}
        </div>
      </div>

      <QrTicketModal booking={issuedBooking} onClose={() => setIssuedBooking(null)} />
    </div>
  );
}
