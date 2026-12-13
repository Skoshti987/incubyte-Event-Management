import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  QrCode,
  CalendarDays,
  Ticket,
  DollarSign,
  CheckCircle2,
  Clock3,
  Pencil,
  Trash2,
  Users,
  Download,
  Armchair,
  X,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime, exportAttendeesCsv } from '../utils/formatters';
import EventModal from '../components/EventModal';

export default function AdminDashboardPage() {
  const toast = useToast();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [savingEvent, setSavingEvent] = useState(false);

  const [addSeatsTarget, setAddSeatsTarget] = useState(null);
  const [extraSeats, setExtraSeats] = useState(10);
  const [addingSeats, setAddingSeats] = useState(false);

  const [rosterData, setRosterData] = useState(null);
  const [loadingRoster, setLoadingRoster] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/overview');
      setOverview(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSaveEvent = async (payload) => {
    setSavingEvent(true);
    try {
      if (editingEvent) {
        await api.put(`/events/${editingEvent._id}`, payload);
        toast.success('Event updated successfully.');
      } else {
        await api.post('/events', payload);
        toast.success('Event created successfully.');
      }
      setEventModalOpen(false);
      setEditingEvent(null);
      loadOverview();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (event) => {
    if (!window.confirm(`Delete "${event.name}" (${event.eventCode}) and all its bookings?`)) {
      return;
    }
    try {
      await api.delete(`/events/${event._id}`);
      toast.success('Event deleted.');
      loadOverview();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddSeatsSubmit = async (e) => {
    e.preventDefault();
    if (!addSeatsTarget) return;
    setAddingSeats(true);
    try {
      const res = await api.post(`/events/${addSeatsTarget._id}/add-seats`, {
        seats: Number(extraSeats),
      });
      toast.success(res.data.message);
      setAddSeatsTarget(null);
      setExtraSeats(10);
      loadOverview();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAddingSeats(false);
    }
  };

  const handleOpenRoster = async (eventId) => {
    setLoadingRoster(true);
    setRosterData({ loading: true });
    try {
      const res = await api.get(`/admin/events/${eventId}/bookings`);
      setRosterData(res.data.data);
    } catch (err) {
      toast.error(err.message);
      setRosterData(null);
    } finally {
      setLoadingRoster(false);
    }
  };

  const kpis = overview?.kpis || {};
  const events = overview?.events || [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin Operations Console</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage events, release additional seating, monitor FIFO waitlists, and inspect revenue.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/scanner"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
          >
            <QrCode className="h-4 w-4" />
            QR Ticket Scanner
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setEventModalOpen(true);
            }}
            className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all"
          >
            <Plus className="h-4 w-4" />
            Create Event
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Upcoming Events',
            value: kpis.upcomingEvents ?? 0,
            sub: `${kpis.totalEvents ?? 0} total`,
            icon: CalendarDays,
            color: 'text-indigo-400',
          },
          {
            label: 'Tickets Sold',
            value: kpis.ticketsSold ?? 0,
            sub: `${kpis.confirmedBookings ?? 0} bookings`,
            icon: Ticket,
            color: 'text-cyan-400',
          },
          {
            label: 'Gross Revenue',
            value: formatCurrency(kpis.grossRevenue ?? 0),
            sub: 'Confirmed orders',
            icon: DollarSign,
            color: 'text-emerald-400',
          },
          {
            label: 'Checked-In Passes',
            value: kpis.checkedInCount ?? 0,
            sub: 'Verified via QR',
            icon: CheckCircle2,
            color: 'text-violet-400',
          },
          {
            label: 'Active Waitlist',
            value: kpis.activeWaitlistCount ?? 0,
            sub: 'Auto-promote ready',
            icon: Clock3,
            color: 'text-amber-400',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">{card.value}</p>
              <p className="mt-1 text-[11px] text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Events Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Event Inventory & Capacity</h2>
          <span className="text-xs text-slate-400">{events.length} events</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading console data...</div>
        ) : events.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No events created yet. Click &ldquo;Create Event&rdquo; to launch your first event.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-4 py-3.5">Schedule & Venue</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Capacity</th>
                  <th className="px-4 py-3.5">Revenue</th>
                  <th className="px-4 py-3.5">Waitlist</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {events.map((ev) => {
                  const total = ev.totalSeats || ev.seatsAvailable || 1;
                  const pct = Math.min(100, Math.round(((total - ev.seatsAvailable) / total) * 100));

                  return (
                    <tr key={ev._id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-mono text-[11px] font-semibold text-indigo-400">
                          {ev.eventCode}
                        </div>
                        <div className="font-semibold text-white">{ev.name}</div>
                        <div className="text-xs capitalize text-slate-400">{ev.category}</div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-300">
                        <div>{formatDateTime(ev.dateTime)}</div>
                        <div className="text-slate-500 mt-0.5">{ev.venue}</div>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-slate-200">
                        <div>{formatCurrency(ev.ticketPrice)}</div>
                        {ev.vipPrice && ev.vipPrice !== ev.ticketPrice && (
                          <div className="text-amber-400">VIP {formatCurrency(ev.vipPrice)}</div>
                        )}
                      </td>
                      <td className="px-4 py-4 min-w-[140px]">
                        <div className="flex justify-between text-xs mb-1">
                          <span
                            className={
                              ev.seatsAvailable === 0 ? 'text-rose-400 font-semibold' : 'text-slate-200'
                            }
                          >
                            {ev.seatsAvailable} left
                          </span>
                          <span className="text-slate-500">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full ${
                              ev.seatsAvailable === 0 ? 'bg-rose-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-4 font-semibold text-emerald-400 text-xs">
                        {formatCurrency(ev.revenue)}
                        <div className="text-[11px] font-normal text-slate-500">
                          {ev.ticketsSold} sold · {ev.checkedIn} in
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {ev.waitingCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                            {ev.waitingCount} waiting ({ev.waitingTickets})
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAddSeatsTarget(ev)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                            title="Add Seats"
                          >
                            <Armchair className="h-3.5 w-3.5" />
                            +Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenRoster(ev._id)}
                            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
                            title="Attendee Roster & Waitlist"
                          >
                            <Users className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(ev);
                              setEventModalOpen(true);
                            }}
                            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-indigo-300"
                            title="Edit Event"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev)}
                            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-rose-400"
                            title="Delete Event"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Event Modal */}
      <EventModal
        isOpen={eventModalOpen}
        initialEvent={editingEvent}
        onClose={() => {
          setEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={handleSaveEvent}
        submitting={savingEvent}
      />

      {/* Add Seats Modal */}
      {addSeatsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Add Seats to Event</h3>
              <button
                type="button"
                onClick={() => setAddSeatsTarget(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Adding seats to <strong className="text-white">{addSeatsTarget.name}</strong> appends
              new seats to the seating map and automatically promotes waiting users in FIFO order.
            </p>
            <form onSubmit={handleAddSeatsSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Number of Seats to Add
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={extraSeats}
                  onChange={(e) => setExtraSeats(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSeatsTarget(null)}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingSeats}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {addingSeats ? 'Adding...' : 'Confirm & Promote Waitlist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendee Roster & Waitlist Modal */}
      {rosterData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {rosterData.event?.name || 'Attendee Roster'}
                </h3>
                <p className="text-xs text-slate-400">
                  Bookings & Waitlist Queue · {rosterData.event?.eventCode}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!loadingRoster && rosterData.bookings?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => exportAttendeesCsv(rosterData.event?.name, rosterData.bookings)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRosterData(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {loadingRoster ? (
                <p className="text-sm text-slate-400 text-center py-8">Loading attendees...</p>
              ) : (
                <>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Bookings ({rosterData.bookings?.length || 0})
                    </h4>
                    {rosterData.bookings?.length === 0 ? (
                      <p className="text-xs text-slate-500">No bookings yet.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-slate-800">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-950 text-slate-400">
                            <tr>
                              <th className="px-3 py-2.5">Code</th>
                              <th className="px-3 py-2.5">Attendee</th>
                              <th className="px-3 py-2.5">Seats</th>
                              <th className="px-3 py-2.5">Total</th>
                              <th className="px-3 py-2.5">Status</th>
                              <th className="px-3 py-2.5">Check-In</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800">
                            {rosterData.bookings.map((b) => (
                              <tr key={b._id}>
                                <td className="px-3 py-2.5 font-mono text-indigo-300">
                                  {b.bookingCode}
                                </td>
                                <td className="px-3 py-2.5">
                                  <div className="font-medium text-white">{b.user?.name}</div>
                                  <div className="text-slate-500">{b.user?.email}</div>
                                </td>
                                <td className="px-3 py-2.5 font-mono text-slate-300">
                                  {b.tickets} ({(b.seatIds || []).join(', ') || 'Auto'})
                                </td>
                                <td className="px-3 py-2.5 text-emerald-400">
                                  {formatCurrency(b.totalPrice)}
                                </td>
                                <td className="px-3 py-2.5 capitalize">{b.status}</td>
                                <td className="px-3 py-2.5">
                                  {b.checkedIn ? (
                                    <span className="text-emerald-400 font-semibold">Checked In</span>
                                  ) : (
                                    <span className="text-slate-500">Pending</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Waitlist Queue ({rosterData.waitlist?.length || 0})
                    </h4>
                    {rosterData.waitlist?.length === 0 ? (
                      <p className="text-xs text-slate-500">Waitlist is empty.</p>
                    ) : (
                      <div className="space-y-2">
                        {rosterData.waitlist.map((w, idx) => (
                          <div
                            key={w._id}
                            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs"
                          >
                            <div>
                              <span className="font-mono text-amber-400 mr-2">#{idx + 1}</span>
                              <span className="font-semibold text-white">{w.user?.name}</span>{' '}
                              <span className="text-slate-500">({w.user?.email})</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-slate-300">{w.tickets} ticket(s)</span>
                              <span
                                className={`rounded-full px-2 py-0.5 font-semibold capitalize ${
                                  w.status === 'promoted'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : w.status === 'waiting'
                                      ? 'bg-amber-500/15 text-amber-300'
                                      : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {w.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
