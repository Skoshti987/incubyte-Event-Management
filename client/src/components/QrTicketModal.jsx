import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { X, Download, Printer, Copy, CheckCircle2, MapPin, CalendarDays, Ticket } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function QrTicketModal({ booking, onClose }) {
  const toast = useToast();
  const canvasWrapRef = useRef(null);

  if (!booking) return null;

  const event = booking.event || {};

  const handleDownload = () => {
    const canvas = canvasWrapRef.current?.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${booking.bookingCode}-ticket.png`;
      a.click();
      toast.success('QR ticket downloaded as PNG.');
      return;
    }

    if (booking.qrDataUrl) {
      const a = document.createElement('a');
      a.href = booking.qrDataUrl;
      a.download = `${booking.bookingCode}-ticket.png`;
      a.click();
      toast.success('QR ticket downloaded.');
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(booking.bookingCode);
      toast.success(`Copied ${booking.bookingCode}`);
    } catch {
      toast.info(`Ticket code: ${booking.bookingCode}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="glass-surface relative w-full max-w-md rounded-3xl overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white transition-colors"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div id="printable-ticket" className="p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Ticket className="h-4 w-4 text-fuchsia-400" />
            <span>Official EventFlow E-Ticket</span>
          </div>

          <h2 className="mt-2 text-xl font-bold text-white leading-snug pr-8">
            {event.name || 'Event Ticket'}
          </h2>
          <p className="mt-1 font-mono text-xs text-violet-300">{event.eventCode}</p>

          <div className="mt-4 space-y-2 rounded-2xl border border-white/[0.08] bg-[#080a14]/80 p-3.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-cyan-400 shrink-0" />
              <span>{formatDateTime(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{event.venue}</span>
            </div>
          </div>

          {/* Perforated Boarding-Pass QR Box */}
          <div className="relative my-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-violet-300/30 bg-white p-5 shadow-inner">
            <div ref={canvasWrapRef}>
              <QRCodeCanvas
                value={booking.qrToken || booking.bookingCode}
                size={196}
                bgColor="#ffffff"
                fgColor="#0b0e1b"
                level="M"
              />
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 font-mono text-sm font-bold text-slate-900 hover:bg-slate-200 transition-colors"
            >
              {booking.bookingCode}
              <Copy className="h-3.5 w-3.5 text-slate-500" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center rounded-2xl border border-white/[0.08] bg-[#080a14]/80 p-3">
            <div>
              <p className="text-[11px] text-slate-400">Tickets</p>
              <p className="text-sm font-bold text-white">{booking.tickets}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Total Paid</p>
              <p className="text-sm font-bold text-emerald-400">
                {formatCurrency(booking.totalPrice)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Check-In</p>
              <p className="text-sm font-bold text-white inline-flex items-center gap-1 justify-center">
                {booking.checkedIn ? (
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Scanned
                  </span>
                ) : (
                  <span className="text-cyan-300">Ready</span>
                )}
              </p>
            </div>
          </div>

          {booking.seatIds?.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400 mr-1">Assigned Seats:</span>
              {booking.seatIds.map((sid) => (
                <span
                  key={sid}
                  className="rounded-md border border-violet-400/35 bg-violet-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-violet-200"
                >
                  {sid}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-white/[0.08] bg-[#080a14]/80 px-6 py-4">
          <button
            type="button"
            onClick={handleDownload}
            className="btn-primary-glow flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all"
          >
            <Download className="h-4 w-4" />
            Download QR
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.1] transition-colors"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>
    </div>
  );
}
