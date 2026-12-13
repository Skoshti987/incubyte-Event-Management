import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Sparkles,
  ArrowRight,
  Armchair,
  QrCode,
  ScanLine,
  Clock3,
  ShieldCheck,
  BarChart3,
  Zap,
  CalendarDays,
  MapPin,
  Ticket,
  Crown,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDateTime, getCategoryMeta } from '../utils/formatters';

const DEMO_SEATS = [
  { id: 'A1', tier: 'VIP', status: 'booked' },
  { id: 'A2', tier: 'VIP', status: 'available' },
  { id: 'A3', tier: 'VIP', status: 'available' },
  { id: 'A4', tier: 'VIP', status: 'available' },
  { id: 'A5', tier: 'VIP', status: 'booked' },
  { id: 'A6', tier: 'VIP', status: 'available' },
  { id: 'B1', tier: 'Standard', status: 'available' },
  { id: 'B2', tier: 'Standard', status: 'booked' },
  { id: 'B3', tier: 'Standard', status: 'booked' },
  { id: 'B4', tier: 'Standard', status: 'available' },
  { id: 'B5', tier: 'Standard', status: 'available' },
  { id: 'B6', tier: 'Standard', status: 'available' },
];

const FEATURES = [
  {
    icon: Armchair,
    title: 'Interactive Seating Visualizer',
    desc: 'Pick exact VIP front-row or Standard seats on a live venue grid with stage orientation and 1-click best-pair auto-selection.',
    accent: 'text-violet-300 bg-violet-500/15 border-violet-400/25',
  },
  {
    icon: QrCode,
    title: 'HMAC-SHA256 QR E-Tickets',
    desc: 'Every confirmed reservation instantly mints a cryptographically signed QR pass — copy, print, or download as PNG.',
    accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25',
  },
  {
    icon: ScanLine,
    title: '3-Mode Gate QR Scanner',
    desc: 'Admins validate tickets via live camera, QR image upload, or manual code with instant duplicate-scan protection.',
    accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/25',
  },
  {
    icon: Clock3,
    title: 'Automated FIFO Waitlist',
    desc: 'Sold-out shows queue attendees fairly and auto-promote them into confirmed QR bookings the moment seats open up.',
    accent: 'text-amber-300 bg-amber-500/15 border-amber-400/25',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Overselling Locks',
    desc: 'Atomic MongoDB conditional updates prevent race-condition double-booking even when multiple fans click the same seat.',
    accent: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/25',
  },
  {
    icon: BarChart3,
    title: 'Admin Console & CSV Export',
    desc: 'Track gross revenue, live occupancy bars, waitlist queues, +Seats releases, and export attendee rosters in one click.',
    accent: 'text-rose-300 bg-rose-500/15 border-rose-400/25',
  },
];

export default function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [highlights, setHighlights] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [heroPicked, setHeroPicked] = useState(['A3', 'A4']);

  useEffect(() => {
    let active = true;
    async function loadHighlights() {
      try {
        const res = await api.get('/events/public-highlights');
        if (active) setHighlights(res.data.data || []);
      } catch {
        // Silent fallback
      } finally {
        if (active) setLoadingEvents(false);
      }
    }
    loadHighlights();
    return () => {
      active = false;
    };
  }, []);

  const toggleHeroSeat = (seatId) => {
    setHeroPicked((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const heroTotal = heroPicked.reduce((sum, id) => sum + (id.startsWith('A') ? 120 : 75), 0);

  return (
    <div className="relative overflow-hidden bg-dot-grid">
      {/* Multi-tone Ambient Mesh Glows */}
      <div className="pointer-events-none absolute -top-44 left-1/3 -translate-x-1/2 h-[540px] w-[760px] rounded-full bg-violet-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute -top-24 right-0 h-[440px] w-[540px] rounded-full bg-fuchsia-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-40 left-0 h-[360px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-200 shadow-inner">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              MERN Event Ticketing · Interactive Seats · Signed QR Passes
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.55rem] font-extrabold tracking-tight text-white leading-[1.07]">
              Book the Best Seats.{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">
                Scan &amp; Walk Right In.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              EventFlow combines a live venue seating visualizer, tamper-proof HMAC-SHA256 QR
              e-tickets, automated FIFO waitlist promotions, and a fast admin check-in console.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/events"
                    className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-all"
                  >
                    Explore Live Events
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={isAdmin ? '/admin' : '/bookings'}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0f1326] px-5 py-3.5 text-sm font-semibold text-slate-200 hover:border-cyan-400/40 hover:text-white transition-colors"
                  >
                    {isAdmin ? 'Open Admin Console' : 'View My QR Passes'}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white transition-all"
                  >
                    Explore Events &amp; Book
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0f1326] px-5 py-3.5 text-sm font-semibold text-slate-200 hover:border-cyan-400/40 hover:text-white transition-colors"
                  >
                    Create Free Account
                  </Link>
                </>
              )}
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-cyan-300">Atomic</p>
                <p className="text-xs text-slate-400 mt-0.5">Zero double-booking</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-400">HMAC-256</p>
                <p className="text-xs text-slate-400 mt-0.5">Tamper-proof QR</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-amber-400">FIFO</p>
                <p className="text-xs text-slate-400 mt-0.5">Auto waitlist release</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Hero Showcase Widget */}
          <div className="lg:col-span-6">
            <div className="glass-surface relative rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                    Interactive Preview — Click Any Seat
                  </span>
                  <h2 className="text-base font-bold text-white mt-0.5">
                    Neon Horizon Synthwave Live
                  </h2>
                </div>
                <span className="rounded-lg border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-violet-200">
                  NEON-2027
                </span>
              </div>

              {/* Mini Neon Stage */}
              <div className="mb-5 flex flex-col items-center">
                <div className="h-2 w-3/4 rounded-t-full bg-gradient-to-r from-cyan-400/15 via-violet-400 to-fuchsia-400/15 shadow-[0_0_24px_rgba(168,85,247,0.6)]" />
                <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-300/80">
                  Main Stage
                </span>
              </div>

              {/* Interactive Mini Seat Grid */}
              <div className="space-y-2.5">
                {['A', 'B'].map((rowKey) => (
                  <div key={rowKey} className="flex items-center justify-center gap-2">
                    <span className="w-6 text-right font-mono text-xs font-semibold text-slate-400 flex items-center justify-end gap-1">
                      {rowKey === 'A' && <Crown className="h-3 w-3 text-amber-400" />}
                      {rowKey}
                    </span>
                    <div className="grid grid-cols-6 gap-2">
                      {DEMO_SEATS.filter((s) => s.id.startsWith(rowKey)).map((seat) => {
                        const isBooked = seat.status === 'booked';
                        const isPicked = heroPicked.includes(seat.id);
                        return (
                          <button
                            key={seat.id}
                            type="button"
                            disabled={isBooked}
                            onClick={() => toggleHeroSeat(seat.id)}
                            className={`h-9 w-9 sm:h-10 sm:w-10 rounded-lg border font-mono text-xs font-semibold transition-all ${
                              isBooked
                                ? 'border-white/[0.04] bg-[#080a14] text-slate-700 cursor-not-allowed'
                                : isPicked
                                  ? 'border-fuchsia-300 bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-500/45 scale-105'
                                  : seat.tier === 'VIP'
                                    ? 'border-amber-400/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/25'
                                    : 'border-white/15 bg-[#151a30] text-slate-200 hover:border-cyan-400/70'
                            }`}
                          >
                            {seat.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Live QR Boarding Pass Preview Stub */}
              <div className="relative mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#080a14]/90 p-4">
                <div className="flex items-center gap-3.5">
                  <div className="rounded-xl bg-white p-2 shrink-0 shadow-lg">
                    <QRCodeSVG
                      value={`EVENTFLOW|NEON-2027|${heroPicked.join(',') || 'NONE'}`}
                      size={56}
                      bgColor="#ffffff"
                      fgColor="#0b0e1b"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Instant QR E-Ticket Preview
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      Seats:{' '}
                      <span className="font-mono font-bold text-white">
                        {heroPicked.length ? heroPicked.join(', ') : 'Click a seat above'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Live Total:{' '}
                      <span className="font-bold text-cyan-300">{formatCurrency(heroTotal)}</span>
                    </p>
                  </div>
                </div>

                <Link
                  to={isAuthenticated ? '/events' : '/login'}
                  className="btn-primary-glow w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-all shrink-0"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Book Live
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE UPCOMING EVENTS PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 border-t border-white/[0.06]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Live Inventory
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              Upcoming Featured Events
            </h2>
          </div>
          <Link
            to={isAuthenticated ? '/events' : '/login'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-fuchsia-300 transition-colors"
          >
            View all events &amp; filters
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingEvents ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl border border-white/10 bg-[#0e1222]/60 animate-pulse"
              />
            ))}
          </div>
        ) : highlights.length === 0 ? (
          <div className="glass-surface rounded-2xl p-8 text-center text-sm text-slate-400">
            Sign in to explore and manage upcoming events.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {highlights.slice(0, 6).map((ev) => {
              const meta = getCategoryMeta(ev.category);
              const isSoldOut = ev.seatsAvailable <= 0;
              return (
                <div
                  key={ev._id}
                  className="glass-surface group flex flex-col justify-between rounded-2xl overflow-hidden hover:-translate-y-1 hover:border-violet-400/35 transition-all duration-300"
                >
                  <div>
                    <div
                      className={`bg-gradient-to-br ${meta.gradient} px-5 py-4 border-b border-white/[0.07] flex items-center justify-between`}
                    >
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11px] text-slate-300">{ev.eventCode}</span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <h3 className="text-base font-bold text-white group-hover:text-violet-200 transition-colors line-clamp-1">
                        {ev.name}
                      </h3>
                      <div className="space-y-1.5 text-xs text-slate-400">
                        <p className="flex items-center gap-2">
                          <CalendarDays className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                          {formatDateTime(ev.dateTime)}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">{ev.venue}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.06] bg-[#080a14]/60 px-5 py-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-base font-bold text-white">
                        {formatCurrency(ev.ticketPrice)}
                      </span>
                      <span
                        className={`ml-2 text-xs font-medium ${
                          isSoldOut ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {isSoldOut ? 'Waitlist Open' : `${ev.seatsAvailable} seats left`}
                      </span>
                    </div>

                    <Link
                      to={isAuthenticated ? `/events/${ev._id}` : '/login'}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600 hover:border-violet-400 transition-colors"
                    >
                      {isSoldOut ? 'Waitlist' : 'Select Seats'}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* FEATURE BENTO GRID */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.06]">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-400">
            Built For Speed &amp; Reliability
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
            Everything Required for Modern Event Operations
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Engineered with clean layered services, atomic database reservations, and real-time QR
            check-in validation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="glass-surface rounded-2xl p-6 hover:-translate-y-1 hover:border-violet-400/35 transition-all duration-300"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{feat.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 border-t border-white/[0.06]">
        <div className="glass-surface rounded-3xl p-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                color: 'text-cyan-400',
                title: 'Visualize & Pick Seats',
                desc: 'Browse upcoming shows, filter by price or category, and select exact VIP or Standard seats on the interactive map.',
              },
              {
                step: '02',
                color: 'text-violet-400',
                title: 'Instant Signed QR Pass',
                desc: 'Receive an HMAC-SHA256 verified QR e-ticket immediately—or join the FIFO waitlist if the show is sold out.',
              },
              {
                step: '03',
                color: 'text-emerald-400',
                title: 'Scan & Check In Fast',
                desc: 'Event admins verify passes in milliseconds using webcam, image upload, or booking code with zero duplicate entry.',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-2.5">
                <span className={`font-mono text-xs font-bold ${item.color}`}>STEP {item.step}</span>
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 pt-4">
        <div className="relative overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-r from-violet-600/20 via-fuchsia-600/15 to-cyan-500/15 p-8 sm:p-12 text-center shadow-2xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Ready to Experience EventFlow?
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Try it immediately with 1-click Demo Attendee or Demo Admin access, or register your own
            account in seconds.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={isAuthenticated ? '/events' : '/login'}
              className="btn-primary-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all"
            >
              {isAuthenticated ? 'Go to Events Dashboard' : 'Launch Demo / Sign In'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0a0c18]/80 px-6 py-3 text-sm font-semibold text-white hover:bg-[#14182e] transition-colors"
              >
                Create Account
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-slate-500">
        EventFlow · MERN Stack Event Ticketing, Seating Visualizer, QR Check-In &amp; FIFO Waitlist
      </footer>
    </div>
  );
}
