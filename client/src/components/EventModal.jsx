import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'festival', 'workshop'];

function toLocalInputValue(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

export default function EventModal({ isOpen, initialEvent, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState({
    eventCode: '',
    name: '',
    venue: '',
    category: 'concert',
    dateTime: '',
    ticketPrice: '50',
    vipPrice: '50',
    seatsAvailable: '40',
    cols: '10',
    description: '',
  });

  useEffect(() => {
    if (initialEvent) {
      setForm({
        eventCode: initialEvent.eventCode || '',
        name: initialEvent.name || '',
        venue: initialEvent.venue || '',
        category: initialEvent.category || 'concert',
        dateTime: toLocalInputValue(initialEvent.dateTime),
        ticketPrice: String(initialEvent.ticketPrice ?? 50),
        vipPrice: String(initialEvent.vipPrice ?? initialEvent.ticketPrice ?? 50),
        seatsAvailable: String(initialEvent.seatsAvailable ?? 40),
        cols: String(initialEvent.seatLayout?.cols ?? 10),
        description: initialEvent.description || '',
      });
    } else {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 10);
      nextWeek.setHours(19, 0, 0, 0);
      setForm({
        eventCode: '',
        name: '',
        venue: '',
        category: 'concert',
        dateTime: toLocalInputValue(nextWeek),
        ticketPrice: '65',
        vipPrice: '110',
        seatsAvailable: '40',
        cols: '10',
        description: '',
      });
    }
  }, [initialEvent, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      vipPrice: form.vipPrice === '' ? Number(form.ticketPrice) : Number(form.vipPrice),
      seatsAvailable: Number(form.seatsAvailable),
      cols: Number(form.cols) || 10,
      description: form.description.trim(),
    });
  };

  const inputClass =
    'w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="my-8 w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">
            {initialEvent ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Event Code *
              </label>
              <input
                name="eventCode"
                required
                value={form.eventCode}
                onChange={handleChange}
                placeholder="e.g. FEST-2027"
                className={`${inputClass} uppercase font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Event Name *
            </label>
            <input
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Neon Horizon Live Concert"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Venue *
              </label>
              <input
                name="venue"
                required
                value={form.venue}
                onChange={handleChange}
                placeholder="Starlight Arena, Mumbai"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Date & Time *
              </label>
              <input
                type="datetime-local"
                name="dateTime"
                required
                value={form.dateTime}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Standard ($) *
              </label>
              <input
                type="number"
                name="ticketPrice"
                min="0"
                step="0.01"
                required
                value={form.ticketPrice}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                VIP ($)
              </label>
              <input
                type="number"
                name="vipPrice"
                min="0"
                step="0.01"
                value={form.vipPrice}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Seats Available *
              </label>
              <input
                type="number"
                name="seatsAvailable"
                min={initialEvent ? 0 : 1}
                step="1"
                required
                value={form.seatsAvailable}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Row Width
              </label>
              <input
                type="number"
                name="cols"
                min="4"
                max="20"
                step="1"
                disabled={Boolean(initialEvent)}
                value={form.cols}
                onChange={handleChange}
                className={`${inputClass} disabled:opacity-50`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the event highlights, headliners, and venue experience..."
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Saving...' : initialEvent ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
