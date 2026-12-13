import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Ticket,
  CalendarDays,
  Clock3,
  ShieldCheck,
  QrCode,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
      isActive
        ? 'bg-violet-500/15 text-violet-200 border border-violet-400/35 shadow-[0_0_20px_-6px_rgba(139,92,246,0.5)]'
        : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070812]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white font-display font-bold tracking-tight text-lg group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-500 shadow-lg shadow-violet-500/30 group-hover:scale-105 transition-transform">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <span>
            Event
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Flow
            </span>
          </span>
        </Link>

        {isAuthenticated ? (
          <>
            <nav className="hidden md:flex items-center gap-1.5">
              <NavLink to="/events" className={navLinkClass}>
                <CalendarDays className="h-4 w-4 text-cyan-400" />
                Events
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                <Ticket className="h-4 w-4 text-violet-400" />
                My Bookings
              </NavLink>
              <NavLink to="/waitlist" className={navLinkClass}>
                <Clock3 className="h-4 w-4 text-amber-400" />
                Waitlist
              </NavLink>
              {isAdmin && (
                <>
                  <div className="mx-1 h-5 w-px bg-white/10" />
                  <NavLink to="/admin" className={navLinkClass}>
                    <ShieldCheck className="h-4 w-4 text-amber-400" />
                    Admin Console
                  </NavLink>
                  <NavLink to="/admin/scanner" className={navLinkClass}>
                    <QrCode className="h-4 w-4 text-emerald-400" />
                    QR Scanner
                  </NavLink>
                </>
              )}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0e1222] px-3 py-1.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="text-xs font-medium text-slate-200 max-w-[130px] truncate">
                  {user?.name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    isAdmin
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                      : 'bg-white/[0.06] text-slate-300'
                  }`}
                >
                  {user?.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0e1222] px-3 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/5"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="btn-primary-glow rounded-xl px-4 py-2 text-sm font-semibold text-white transition-all"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      {isAuthenticated && mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#070812] px-4 py-3 space-y-1.5">
          <NavLink to="/events" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <CalendarDays className="h-4 w-4 text-cyan-400" />
            Events
          </NavLink>
          <NavLink to="/bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Ticket className="h-4 w-4 text-violet-400" />
            My Bookings
          </NavLink>
          <NavLink to="/waitlist" className={navLinkClass} onClick={() => setMobileOpen(false)}>
            <Clock3 className="h-4 w-4 text-amber-400" />
            Waitlist
          </NavLink>
          {isAdmin && (
            <>
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <ShieldCheck className="h-4 w-4 text-amber-400" />
                Admin Console
              </NavLink>
              <NavLink
                to="/admin/scanner"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <QrCode className="h-4 w-4 text-emerald-400" />
                QR Scanner
              </NavLink>
            </>
          )}
          <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Signed in as <span className="font-semibold text-white">{user?.name}</span> ({user?.role})
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
