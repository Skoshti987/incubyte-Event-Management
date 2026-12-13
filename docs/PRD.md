# Product Requirements Document (PRD) — EventFlow

## 1. Executive Summary
**EventFlow** is a high-performance MERN stack (MongoDB, Express, React, Node.js + Tailwind CSS) Event Ticket Booking System built for the Incubyte Event Ticket Booking System Assessment and enhanced with production-grade ticketing features:
- **Interactive Seating Visualizer** with VIP & Standard seat tiers and live seat picking
- **HMAC-SHA256 Signed QR E-Tickets** with downloadable/printable passes
- **Admin QR Ticket Scanner & Check-In Console** (webcam, image upload, and manual code validation)
- **Automated FIFO Waitlist System** with instant auto-promotion on cancellations or capacity expansions
- **Full Role-Based Admin Console** with analytics KPIs, event CRUD, seat additions, attendee roster, waitlist monitor, and CSV export

## 2. User Personas & Roles
| Role | Capabilities |
| :--- | :--- |
| **Attendee (`user`)** | Register/login, browse upcoming events, search & filter (keyword, category, venue, date range, price range), inspect interactive seat map, book specific seats or auto-assign tickets, view & download QR e-tickets, cancel bookings before event start, join/leave FIFO waitlist when sold out. |
| **Admin (`admin`)** | All attendee features plus: create/update/delete events, add seats to existing events (expanding seat map & promoting waitlist), scan/verify QR tickets for check-in, view event attendee rosters, inspect waitlist queues, view revenue/occupancy KPIs, and export CSV attendee reports. |

## 3. Core Assessment Requirements (API & Business Rules)
### 3.1 Authentication Endpoints
- `POST /api/auth/register` — Register user (`name`, `email`, `password`, optional `adminCode` matching `ADMIN_INVITE_CODE` for admin role). Returns JWT + sanitized user object.
- `POST /api/auth/login` — Authenticate credentials, return JWT + user object.
- `GET /api/auth/me` — Return currently authenticated user profile.

### 3.2 Event Endpoints (JWT Protected)
- `POST /api/events` *(Admin only)* — Create event (`eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, `seatsAvailable`, optional `description`, `bannerColor`/`imageUrl`, `rows`, `cols`). Enforces unique `eventCode`.
- `GET /api/events` — List all upcoming events (`dateTime > now`) sorted chronologically, with live waitlist count and occupancy stats.
- `GET /api/events/search` — Search & filter by `q`/`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, `includePast`.
- `GET /api/events/:id` — Retrieve full event details including interactive `seatLayout`.
- `PUT /api/events/:id` *(Admin only)* — Update event details with strict `eventCode` uniqueness check.
- `DELETE /api/events/:id` *(Admin only)* — Delete event and clean up linked bookings/waitlist entries.
- `POST /api/events/:id/add-seats` *(Admin only)* — Add `{ seats: N }` to `seatsAvailable` & `totalSeats`, append new seats to `seatLayout`, and trigger FIFO waitlist auto-promotion.

### 3.3 Booking Endpoints (JWT Protected)
- `POST /api/events/:id/book` — Body `{ tickets, seatIds? }`.
  - Validates `tickets` is a whole integer `>= 1` and `<= seatsAvailable`.
  - Rejects past events (`dateTime <= now`).
  - Uses atomic MongoDB conditional `findOneAndUpdate` to prevent overselling and double-booking of selected seats.
  - Supports explicit `seatIds` (must match `tickets` count and all be available) OR auto-assigns the best available seats when only `{ tickets }` is provided.
  - Calculates `totalPrice` (base ticket price + VIP seat surcharge if VIP seats are selected, or `ticketPrice * tickets` for standard/auto-assigned), saves booking with `status: 'confirmed'`, `bookingCode`, and HMAC-signed `qrPayload` + `qrImageDataUrl`.
- `GET /api/bookings/me` — List logged-in user's bookings populated with event details, sorted newest first.
- `POST /api/bookings/:id/cancel` — Owner-only, pre-event only, cannot be cancelled twice. Marks booking `cancelled`, restores `seatsAvailable` and releases `seatIds` back to `available`, then triggers FIFO waitlist auto-promotion.

## 4. Extended Feature Specifications
### 4.1 Interactive Seating Visualizer
- Event `seatLayout` divides seats into rows (`A`, `B`, `C`...) and numbered columns (`1..cols`).
- Front rows (`A`, `B`) default to **VIP** tier (optional configurable surcharge, default `0` or `+25%` clearly shown, wait: to strictly honor assessment rule `totalPrice = ticketPrice * tickets` when booking without custom surcharge or keep VIP clearly priced, let's keep `ticketPrice` exact when `vipMultiplier = 1` or make VIP seats use `event.vipPrice ?? event.ticketPrice`! Even better: default `vipPrice` equals `ticketPrice` unless admin sets a `vipPrice`, so `ticketPrice * tickets` matches the assessment rule 100% by default while supporting tiered pricing if admin configures it!).
- Live visual legend: Stage/Screen indicator, Available, Selected, VIP, Booked/Occupied.

### 4.2 QR Code Generator & Verification Scanner
- Every confirmed booking stores:
  - `bookingCode`: Unique human-readable code (e.g., `EVF-9A4C2B10`)
  - `qrToken`: Compact JSON/pipe token signed via HMAC-SHA256 using `QR_HMAC_SECRET`
  - `qrDataUrl`: Pre-rendered PNG Data URL generated with `qrcode` on the server (and crisp SVG rendering on the client)
- Admin QR Scanner (`/admin/scanner`) supports:
  - Live camera QR scanning (`html5-qrcode`)
  - QR image file upload decoding
  - Manual `bookingCode` or raw token verification
- Backend check-in endpoint `POST /api/tickets/verify`:
  - Verifies HMAC signature (or looks up `bookingCode` for manual entry)
  - Rejects cancelled bookings, unknown codes, and already-checked-in tickets (returning exact `checkedInAt` timestamp)
  - Atomically marks `checkedIn: true` and `checkedInAt: new Date()`

### 4.3 Automated FIFO Waitlist System
- When an event has `0` available seats (or fewer seats than requested), users can join the waitlist via `POST /api/events/:id/waitlist` with `{ tickets }`.
- Prevent duplicate active waitlist entries for the same user & event.
- Endpoints:
  - `GET /api/waitlist/me` — User's active/promoted waitlist entries with real-time queue position
  - `DELETE /api/waitlist/:id` — Leave waitlist
  - `GET /api/events/:id/waitlist` *(Admin only)* — View event waitlist queue
- **Auto-Promotion Engine (`waitlistService.promoteWaitlistForEvent`)**:
  - Runs automatically inside `cancelBooking` and `addSeats`.
  - Fetches `waiting` entries in strict FIFO order (`createdAt: 1`).
  - For each entry where `entry.tickets <= event.seatsAvailable`, atomically reserves seats, creates a confirmed booking with QR ticket, marks the waitlist entry `promoted` with `promotedBooking` reference, and logs promotion count.

### 4.4 Admin Operations & Analytics
- `GET /api/admin/overview` — Global KPIs (total events, upcoming events, confirmed bookings, tickets sold, gross revenue, check-in count, waiting users) + per-event occupancy table.
- `GET /api/admin/events/:id/bookings` — Attendee roster for an event with booking status, seat numbers, and check-in state.
- Frontend supports one-click **Export Attendee CSV** and quick **+Add Seats** modal.

## 5. Non-Functional Requirements
- **Speed**: Gzip compression (`compression`), indexed MongoDB queries, `.lean()` read paths, debounced frontend search, Vite fast bundling.
- **Security**: `helmet`, `express-rate-limit`, `cors`, JWT auth middleware, `bcryptjs` hashing, HMAC-SHA256 QR verification.
- **UX**: Responsive mobile-first dark/glassmorphism modern aesthetic using Tailwind CSS v4, toast notifications, loading skeletons, quick demo login buttons on auth screens.
