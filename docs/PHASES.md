# Phased Development Plan — EventFlow

## Phase 1: Environment, Project Structure & Documentation
- Configure root `.gitignore`, `server/.env`, `server/.env.example`, `client/.env`, `client/.env.example`.
- Write `AGENTS.md`, `docs/PRD.md`, and `docs/PHASES.md`.
- Clean server/client scripts and prepare directory structure.

## Phase 2: Database Layer & Core Backend Utilities
- Configure MongoDB connection (`server/src/config/db.js`) and centralized environment loader (`server/src/config/env.js`).
- Build Mongoose models with indexes and invariants:
  - `User` (`name`, `email`, `password`, `role`)
  - `Event` (`eventCode`, `name`, `description`, `venue`, `category`, `dateTime`, `ticketPrice`, `vipPrice`, `totalSeats`, `seatsAvailable`, `seatLayout`, `createdBy`)
  - `Booking` (`bookingCode`, `user`, `event`, `tickets`, `seatIds`, `totalPrice`, `status`, `qrToken`, `qrDataUrl`, `checkedIn`, `checkedInAt`, `cancelledAt`)
  - `Waitlist` (`event`, `user`, `tickets`, `status`, `promotedBooking`, `promotedAt`)
- Implement error handler, custom `AppError`, and HMAC-SHA256 QR generator/verifier utility (`server/src/utils/qr.js`).

## Phase 3: Backend Services, Controllers, Routes & Seeder
- Implement `authMiddleware` (`protect`, `requireAdmin`).
- Implement layered services & controllers:
  - **Auth**: Register (with optional `adminCode`), Login, Current user profile.
  - **Events**: Create, List Upcoming, Search/Filter, Get by ID (with seat map), Update, Delete, Add Seats (+ waitlist auto-promotion).
  - **Bookings**: Atomic seat reservation (explicit `seatIds` or smart auto-assign), My Bookings, Cancel Booking (owner + pre-event + seat restoration + waitlist auto-promotion).
  - **Waitlist**: Join waitlist, My Waitlist with live FIFO position, Leave waitlist, Admin event waitlist view, FIFO Auto-Promotion Engine.
  - **Tickets & Admin**: QR check-in verification (`POST /api/tickets/verify`), Admin KPI overview (`GET /api/admin/overview`), Event attendee roster (`GET /api/admin/events/:id/bookings`).
- Build realistic database seeder (`server/src/seeds/seed.js`) with Admin account, Demo User account, and 6 rich upcoming events across Concert, Conference, Sports, and Theatre categories (including a near-sold-out and a sold-out event for immediate waitlist testing).

## Phase 4: Frontend Stack Setup (Tailwind CSS v4, Router, Icons, QR)
- Install `react-router-dom`, `lucide-react`, `axios`, `qrcode.react`, `html5-qrcode`, `tailwindcss`, `@tailwindcss/vite`.
- Configure Vite Tailwind plugin and `@api` Axios instance with JWT interceptor and automatic 401 handling.
- Implement `AuthContext` and `ToastContext` for fast global state and instant user feedback.

## Phase 5: Frontend SPA Pages & Rich Interactive Modules
- **Navbar & Layout**: Responsive navigation with role-aware links (Events, My Bookings, Waitlist, Admin Console, QR Scanner) and user badge.
- **Auth Pages**: Login & Register with role selector / Admin Invite Code toggle + 1-click Demo User & Demo Admin fill buttons.
- **Events Dashboard**: Hero banner, debounced search bar, category/venue/price/date filters, occupancy progress bars, Sold Out / Filling Fast badges, and responsive event cards.
- **Event Detail & Interactive Seating Visualizer**: Stage/screen header, color-coded VIP & Standard seat rows, click-to-select seats, auto-pick fallback, live price summary, and seamless **Join Waitlist** panel when sold out or short on seats.
- **My Bookings & QR E-Ticket Modal**: Booking history cards, status badges (`Confirmed`, `Checked In`, `Cancelled`), interactive QR pass modal with PNG download & Print Ticket, and pre-event cancellation flow.
- **My Waitlist Page**: Live queue position tracker, requested ticket count, promoted ticket deep-links, and leave-waitlist button.
- **Admin Console & QR Scanner**: KPI cards, event create/edit modal, `+Add Seats` modal, delete confirmation, attendee roster modal with CSV export, waitlist inspector, and multi-mode QR Scanner (Webcam, Image Upload, Manual Code).

## Phase 6: Final Documentation & End-to-End Verification
- Author comprehensive `README.md` with setup instructions, architecture overview, API reference, and mandatory **"My AI Usage"** section.
- Seed MongoDB, boot backend server, run end-to-end API smoke checks across Auth, Events, Seating, Bookings, Waitlist Auto-Promotion, and QR Check-in, and verify `client` production build & lint cleanly.
