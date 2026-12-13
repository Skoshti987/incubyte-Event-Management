# AGENTS.md — Engineering & AI Agent Guidelines

## Project Overview
**EventFlow** is a full-stack MERN (MongoDB, Express, React, Node.js + Tailwind CSS) Event Ticket Booking System built for the Incubyte TDD Kata Assessment, extended with an interactive Seating Visualizer, HMAC-signed QR E-Tickets, an Admin QR Scanner & Check-In Console, and an automated FIFO Waitlist Promotion Engine.

## Repository Layout
- `client/` — Vite + React 19 + Tailwind CSS SPA
- `server/` — Express REST API + Mongoose ODM + Jest/Supertest TDD suite
- `docs/` — Product Requirements Document (`PRD.md`), phased plan (`PHASES.md`), and test report (`TEST_REPORT.md`)
- `prompts/` — Raw AI session logs required by the Incubyte AI Usage Policy

## Core Rules for Agents & Contributors
1. **Strict TDD (Red -> Green -> Refactor)**:
   - Always write failing tests in `server/tests/` before writing or modifying service/controller implementation.
   - Run `npm test` inside `server/` against a real MongoDB test database (`MONGO_TEST_URI`, never an in-memory mock DB).
   - Commit Red, Green, and Refactor steps cleanly.
2. **SOLID & Clean Architecture**:
   - Routes (`server/src/routes/`) only define endpoints, auth/role middleware, and route to controllers.
   - Controllers (`server/src/controllers/`) handle HTTP parsing, status codes, and delegate business logic to services.
   - Services (`server/src/services/`) contain pure domain rules, atomic MongoDB transactions/updates, QR signing, and waitlist promotion.
   - Models (`server/src/models/`) enforce schema integrity, indexes, and invariants.
3. **Business Invariants (Never Violate)**:
   - `eventCode` must be strictly unique across all events (case-insensitive normalized uppercase).
   - Ticket count must be a positive whole integer (`>= 1`) and `<= seatsAvailable`.
   - Past events (`dateTime <= now`) cannot be booked or cancelled.
   - Atomic seat updates (`findOneAndUpdate` with `seatsAvailable >= tickets` and unbooked `seatIds`) are mandatory to prevent overselling under concurrency.
   - Only the booking owner may cancel a booking, and only once before the event starts.
   - Waitlist entries promote automatically in FIFO order upon booking cancellation or admin `add-seats`.
   - QR payloads are HMAC-SHA256 signed (`QR_HMAC_SECRET`); check-in is idempotent-safe and rejects duplicate or cancelled scans.
4. **Security & Environment**:
   - Never commit `.env` files. Update `.env.example` whenever adding environment variables.
   - Protect all `/api/events`, `/api/bookings`, `/api/waitlist`, `/api/tickets`, and `/api/admin` routes with JWT `protect` middleware; enforce `requireAdmin` on admin-only routes.
5. **Git & AI Co-Authorship**:
   - Every commit assisted by AI must end with two blank lines and:
     `Co-authored-by: Antigravity (Gemini) <AI@users.noreply.github.com>`

## Useful Commands
- Backend dev: `cd server && npm run dev`
- Backend tests: `cd server && npm test`
- Backend seed: `cd server && npm run seed`
- Frontend dev: `cd client && npm run dev`
- Frontend build: `cd client && npm run build`
- Frontend lint: `cd client && npm run lint`
