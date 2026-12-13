# Phased Implementation Plan

## Phase 1: Repository, Environment & Documentation
- Initialize fresh Git repository on `main` branch.
- Configure `.gitignore`, `server/.env`, `server/.env.example`, `client/.env`, `client/.env.example`.
- Author `AGENTS.md`, `docs/PRD.md`, and `docs/PHASES.md`.

## Phase 2: Backend Foundation & Authentication (TDD)
- Install Express, Mongoose, JWT, bcryptjs, Helmet, CORS, Compression, Rate Limit, QRCode, Jest/Supertest.
- Setup real MongoDB connection & modular Express app (`app.js` / `server.js`).
- **TDD Cycle**: Write Auth tests (register, duplicate email, login, wrong password, JWT protection, admin guard) -> Implement User model, auth middleware, auth service/controller -> Refactor.

## Phase 3: Events, Search, Seat Map & Add-Seats (TDD)
- **TDD Cycle**: Write Event & Seat Map tests (Admin-only create/update/delete, unique `eventCode`, upcoming filter, multi-criteria search, `add-seats` capacity + seat layout expansion) -> Implement Event model, seat layout utility, event service/controller -> Refactor.

## Phase 4: Bookings, Concurrency Safety, QR Tickets, Scanner & Waitlist (TDD)
- **TDD Cycle**: Write Booking, Cancellation, QR Verify/Check-In, Waitlist join/FIFO auto-promotion, and Admin Stats tests -> Implement Booking & Waitlist models, QR HMAC signer, atomic booking & cancellation services, waitlist promotion engine, scanner & admin controllers -> Refactor.

## Phase 5: Frontend SPA (React 19 + Tailwind CSS + Vite)
- Setup Tailwind CSS v4, Lucide icons, React Router, API client with JWT interceptor.
- Build Auth views (with Demo User & Demo Admin quick login), Events Dashboard with live search/filters, Interactive Seating Visualizer modal/page, Booking & Waitlist pages with QR E-Ticket download/print, and Admin Console + Live QR Scanner.

## Phase 6: Seeding, Test Reporting & Final Polish
- Create idempotent database seeder (`npm run seed`) with realistic events, demo admin, and demo user.
- Run full backend test suite + coverage report -> document in `docs/TEST_REPORT.md` and `README.md` (with mandatory `"My AI Usage"` section).
- Verify frontend lint & production build and end-to-end API smoke test against running MongoDB.
