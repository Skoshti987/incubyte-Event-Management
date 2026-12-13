export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(dateInput) {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);
}

const CATEGORY_META = {
  concert: {
    label: 'Concert',
    badge: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
    gradient: 'from-violet-600/30 via-fuchsia-600/20 to-[#0d1020]',
  },
  conference: {
    label: 'Conference',
    badge: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35',
    gradient: 'from-cyan-600/30 via-sky-600/20 to-[#0d1020]',
  },
  sports: {
    label: 'Sports',
    badge: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
    gradient: 'from-emerald-600/30 via-teal-600/20 to-[#0d1020]',
  },
  theatre: {
    label: 'Theatre',
    badge: 'bg-rose-500/15 text-rose-200 border-rose-400/35',
    gradient: 'from-rose-600/30 via-pink-600/20 to-[#0d1020]',
  },
  festival: {
    label: 'Festival',
    badge: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
    gradient: 'from-amber-600/30 via-orange-600/20 to-[#0d1020]',
  },
  workshop: {
    label: 'Workshop',
    badge: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/35',
    gradient: 'from-fuchsia-600/30 via-purple-600/20 to-[#0d1020]',
  },
};

export function getCategoryMeta(category) {
  return (
    CATEGORY_META[String(category || '').toLowerCase()] || {
      label: category || 'Event',
      badge: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
      gradient: 'from-indigo-600/30 via-slate-800 to-slate-900',
    }
  );
}

export function exportAttendeesCsv(eventName, bookings) {
  const headers = [
    'Booking Code',
    'Attendee Name',
    'Email',
    'Tickets',
    'Seats',
    'Total Price',
    'Status',
    'Source',
    'Checked In',
    'Checked In At',
    'Booked At',
  ];

  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = bookings.map((b) => [
    b.bookingCode,
    b.user?.name || 'Unknown',
    b.user?.email || '',
    b.tickets,
    (b.seatIds || []).join(' '),
    b.totalPrice,
    b.status,
    b.bookingSource || 'direct',
    b.checkedIn ? 'Yes' : 'No',
    b.checkedInAt ? new Date(b.checkedInAt).toISOString() : '',
    b.createdAt ? new Date(b.createdAt).toISOString() : '',
  ]);

  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${String(eventName || 'attendees').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-attendees.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
