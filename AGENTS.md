# AGENTS.md — Engineering & AI Agent Guidelines

## Project Overview
**EventFlow** is a full-stack MERN (MongoDB, Express, React, Tailwind CSS, Node.js) Event Ticket Booking System built around the Incubyte Event Ticket Booking System Assessment, extended with an interactive **Seating Visualizer**, **HMAC-SHA256 QR E-Tickets**, an **Admin QR Scanner & Check-In Console**, an automated **FIFO Waitlist Promotion Engine**, and **Admin Analytics & CSV Export**.

## Repository Layout
- `client/` — Vite + React 19 + Tailwind CSS v4 SPA (`src/pages/`, `src/components/`, `src/context/`, `src/api/`)
- `server/` — Express 5 REST API + Mongoose 9 ODM (`src/config/`, `src/models/`, `src/middleware/`, `src/services/`, `src/controllers/`, `src/routes/`, `src/utils/`, `src/seeds/`)
- `docs/` — Product Requirements Document (`PRD.md`) and Phased Implementation Plan (`PHASES.md`)
- `prompts/` — Raw AI session exports (when submitting assessment)

## Architecture & Coding Rules
1. **Clean Layered Architecture (SOLID)**:
   - `routes/` — Endpoint definitions, JWT `protect`, and `requireAdmin` middleware only.
   - `controllers/` — Parse HTTP requests, call services, return consistent JSON envelopes (`{ success, message, data }`).
   - `services/` — Pure business logic, atomic MongoDB updates, QR HMAC signing/verification, and waitlist promotion.
   - `models/` — Mongoose schemas, validations, compound/text indexes.
2. **Core Business Invariants (Never Violate)**:
   - `eventCode` is normalized uppercase and strictly unique across all events.
   - Ticket count must be a positive whole integer (`>= 1`) and `<= seatsAvailable`.
   - Past events (`dateTime <= now`) cannot be booked or cancelled.
   - Atomic seat reservations (`findOneAndUpdate` with conditional seat availability and unbooked `seatIds`) prevent double-booking under concurrent requests.
   - Only the booking owner can cancel their booking, only once, and only before `event.dateTime`.
   - When seats become free via cancellation or admin `add-seats`, waiting entries promote automatically in FIFO order into confirmed bookings with assigned seats and signed QR tickets.
   - QR tickets carry an HMAC-SHA256 signature (`QR_HMAC_SECRET`). Check-in rejects forged, cancelled, or already checked-in tickets.
3. **Security & Performance**:
   - Never commit `.env` files; keep `.env.example` synchronized.
   - Passwords hashed with `bcryptjs` (10 rounds); JWT verified via `Authorization: Bearer <token>`.
   - `helmet`, `compression`, `cors` (origin from `CLIENT_URL`), and `express-rate-limit` enabled on the server.
   - MongoDB indexes on `eventCode`, `dateTime`, `category`, `venue`, `(event, user)`, and `(event, status, createdAt)`.
4. **Git & AI Co-Authorship**:
   - Commit frequently with clear Conventional Commits messages and include:
     `Co-authored-by: Antigravity (Gemini) <AI@users.noreply.github.com>`

## Useful Commands
- Backend dev: `cd server && npm run dev`
- Backend start: `cd server && npm start`
- Backend seed: `cd server && npm run seed`
- Frontend dev: `cd client && npm run dev`
- Frontend build: `cd client && npm run build`
- Frontend lint: `cd client && npm run lint`
