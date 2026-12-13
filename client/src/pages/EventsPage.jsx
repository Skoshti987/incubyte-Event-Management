import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  CalendarDays,
  MapPin,
  Ticket,
  Armchair,
  Clock3,
  Sparkles,
  X,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, getCategoryMeta } from '../utils/formatters';
import QuickBookModal from '../components/QuickBookModal';
import QrTicketModal from '../components/QrTicketModal';

const CATEGORIES = ['all', 'concert', 'conference', 'sports', 'theatre', 'festival', 'workshop'];

export default function EventsPage() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    q: '',
    category: 'all',
    venue: '',
    minPrice: '',
    maxPrice: '',
    startDate: '',
    endDate: '',
    includePast: false,
  });

  const [quickBookEvent, setQuickBookEvent] = useState(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [issuedBooking, setIssuedBooking] = useState(null);
  const [joiningWaitlistId, setJoiningWaitlistId] = useState(null);

  const fetchEvents = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const hasFilters =
        activeFilters.q.trim() ||
        activeFilters.category !== 'all' ||
        activeFilters.venue.trim() ||
        activeFilters.minPrice !== '' ||
        activeFilters.maxPrice !== '' ||
        activeFilters.startDate ||
        activeFilters.endDate ||
        activeFilters.includePast;

      let res;
      if (hasFilters) {
        const params = {};
        if (activeFilters.q.trim()) params.q = activeFilters.q.trim();
        if (activeFilters.category !== 'all') params.category = activeFilters.category;
        if (activeFilters.venue.trim()) params.venue = activeFilters.venue.trim();
        if (activeFilters.minPrice !== '') params.minPrice = activeFilters.minPrice;
        if (activeFilters.maxPrice !== '') params.maxPrice = activeFilters.maxPrice;
        if (activeFilters.startDate) params.startDate = activeFilters.startDate;
        if (activeFilters.endDate) params.endDate = activeFilters.endDate;
        if (activeFilters.includePast) params.includePast = 'true';
        res = await api.get('/events/search', { params });
      } else {
        res = await api.get('/events');
      }
      setEvents(res.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, fetchEvents]);

  const handleQuickBook = async (eventId, tickets) => {
    setBookingSubmitting(true);
    try {
      const res = await api.post(`/events/${eventId}/book`, { tickets });
      const booking = res.data.data;
      toast.success(`Booked ${tickets} ticket(s)! Pass ${booking.bookingCode} is ready.`);
      setQuickBookEvent(null);
      setIssuedBooking(booking);
      fetchEvents(filters);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleJoinWaitlist = async (eventId) => {
    setJoiningWaitlistId(eventId);
    try {
      const res = await api.post(`/events/${eventId}/waitlist`, { tickets: 1 });
      toast.success(res.data.message);
      fetchEvents(filters);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setJoiningWaitlistId(null);
    }
  };

  const resetFilters = () => {
    setFilters({
      q: '',
      category: 'all',
      venue: '',
      minPrice: '',
      maxPrice: '',
      startDate: '',
      endDate: '',
      includePast: false,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-20 right-0 h-56 w-72 rounded-full bg-fuchsia-600/20 blur-3xl" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            Live Seat Maps · Instant QR E-Tickets · Auto Waitlist
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Discover & Book Unforgettable Live Experiences
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            Pick your exact seats on our interactive venue map, receive tamper-proof QR passes
            instantly, or join the FIFO waitlist for sold-out shows.
          </p>
        </div>
      </section>

      {/* Search & Filter Controls */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value }))}
              placeholder="Search by event name, code, or venue..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
              showFilters
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Advanced Filters
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = filters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, category: cat }))}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all ${
                  active
                    ? 'btn-primary-glow text-white'
                    : 'border border-white/10 bg-[#0e1222] text-slate-300 hover:border-violet-400/35 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Collapsible Advanced Filters */}
        {showFilters && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Venue</label>
              <input
                type="text"
                value={filters.venue}
                onChange={(e) => setFilters((prev) => ({ ...prev, venue: e.target.value }))}
                placeholder="City or arena"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Min Price ($)</label>
              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                placeholder="0"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Max Price ($)</label>
              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                placeholder="500"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">From Date</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">To Date</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.includePast}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, includePast: e.target.checked }))
                  }
                  className="rounded border-slate-700 bg-slate-900 text-indigo-600"
                />
                Past events
              </label>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-2 text-xs text-slate-300 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-12 text-center">
          <CalendarDays className="mx-auto h-10 w-10 text-slate-500" />
          <h3 className="mt-3 text-lg font-semibold text-white">No matching events found</h3>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search filters or check back for new announcements.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const meta = getCategoryMeta(event.category);
            const isPast = new Date(event.dateTime) <= new Date();
            const isSoldOut = event.seatsAvailable <= 0;
            const disabledBook = isPast || isSoldOut;
            const total = event.totalSeats || event.seatsAvailable || 1;
            const bookedPct = Math.min(100, Math.round(((total - event.seatsAvailable) / total) * 100));

            return (
              <article
                key={event._id}
                className="glass-surface group flex flex-col justify-between rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:border-violet-400/35 transition-all duration-300"
              >
                <div>
                  {/* Card Top Accent Header */}
                  <div className={`bg-gradient-to-br ${meta.gradient} p-5 border-b border-slate-800/70`}>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-300 bg-slate-950/60 px-2 py-0.5 rounded-md border border-slate-800">
                        {event.eventCode}
                      </span>
                    </div>

                    <Link to={`/events/${event._id}`}>
                      <h2 className="mt-3 text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
                        {event.name}
                      </h2>
                    </Link>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-3.5">
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-indigo-400 shrink-0" />
                        <span>{formatDateTime(event.dateTime)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </div>
                    </div>

                    {/* Capacity Bar */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        {isPast ? (
                          <span className="font-semibold text-slate-400">Event Started / Past</span>
                        ) : isSoldOut ? (
                          <span className="font-semibold text-rose-400">
                            Sold Out · {event.waitlistCount || 0} in Waitlist
                          </span>
                        ) : event.seatsAvailable <= 5 ? (
                          <span className="font-semibold text-amber-400">
                            Filling Fast · {event.seatsAvailable} left
                          </span>
                        ) : (
                          <span className="font-semibold text-emerald-400">
                            {event.seatsAvailable} seats available
                          </span>
                        )}
                        <span className="text-slate-400 font-mono">{bookedPct}% filled</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isSoldOut ? 'bg-rose-500' : bookedPct > 75 ? 'bg-amber-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${bookedPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t border-slate-800/80 bg-slate-950/40 px-5 py-4 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-slate-400">From</p>
                    <p className="text-lg font-bold text-white">
                      {formatCurrency(event.ticketPrice)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/events/${event._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
                      title="Open Interactive Seat Map"
                    >
                      <Armchair className="h-3.5 w-3.5 text-indigo-400" />
                      Seats
                    </Link>

                    {isSoldOut && !isPast ? (
                      <>
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-500 cursor-not-allowed"
                        >
                          Book
                        </button>
                        <button
                          type="button"
                          disabled={joiningWaitlistId === event._id}
                          onClick={() => handleJoinWaitlist(event._id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                        >
                          <Clock3 className="h-3.5 w-3.5" />
                          {joiningWaitlistId === event._id ? 'Joining...' : 'Join Waitlist'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={disabledBook}
                        onClick={() => setQuickBookEvent(event)}
                        className="btn-primary-glow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:bg-none disabled:bg-slate-800 disabled:shadow-none disabled:text-slate-500 disabled:cursor-not-allowed transition-all"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        Book
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <QuickBookModal
        event={quickBookEvent}
        onClose={() => setQuickBookEvent(null)}
        onConfirm={handleQuickBook}
        submitting={bookingSubmitting}
      />

      <QrTicketModal booking={issuedBooking} onClose={() => setIssuedBooking(null)} />
    </div>
  );
}
