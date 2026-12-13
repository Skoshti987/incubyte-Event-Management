# Product Requirements Document (PRD) — EventFlow

## 1. Vision & Scope
EventFlow is a high-performance, TDD-driven Event Ticket Booking System built on the MERN stack (`MongoDB`, `Express`, `React`, `Node.js`) with Tailwind CSS. It fulfills all requirements of the Incubyte Event Ticket Booking System Kata while adding production-grade capabilities: Interactive Seating Visualization, Cryptographically Signed QR E-Tickets, Admin QR Check-In Scanner, FIFO Auto-Promoted Waitlists, and an Admin Analytics & Operations Console.

## 2. User Roles & Permissions
| Role | Capabilities |
| :--- | :--- |
| **User (`user`)** | Register/login, browse & search upcoming events, inspect live interactive seat maps, book seats (specific seat selection or auto-assigned quantity), view & download QR e-tickets, cancel upcoming bookings, join/leave event waitlists, view live waitlist position. |
| **Admin (`admin`)** | All User capabilities + Create/Update/Delete events, add seats (`+N` capacity & auto-expand seat grid), view per-event attendees & waitlists, scan & verify QR tickets for entry check-in, view revenue & occupancy analytics dashboard. |

## 3. Core Functional Requirements (Assessment Baseline)
1. **Authentication**:
   - `POST /api/auth/register` — Register user, hash password with `bcryptjs`, return JWT & user profile.
   - `POST /api/auth/login` — Authenticate email/password, return JWT & user profile.
   - `GET /api/auth/me` — Return current authenticated user profile.
2. **Events (JWT Protected)**:
   - `POST /api/events` (Admin only) — Create event with unique `eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, `seatsAvailable` (and optional `rows`/`cols`/`description`).
   - `GET /api/events` — List all upcoming events (`dateTime > now`), sorted soonest first.
   - `GET /api/events/search` — Filter by `name`/`q`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`.
   - `GET /api/events/:id` — Get full event details including live seat map layout.
   - `PUT /api/events/:id` (Admin only) — Update event details, enforcing `eventCode` uniqueness.
   - `DELETE /api/events/:id` (Admin only) — Delete event and clean up linked records.
   - `POST /api/events/:id/add-seats` (Admin only) — Add `{ seats: N }` to capacity, expand seat layout, and auto-promote waitlist.
3. **Bookings (JWT Protected)**:
   - `POST /api/events/:id/book` — Accepts `{ tickets }` (and optional `seatIds: string[]`). Validates positive whole integer, event in future, sufficient seats; atomically decrements `seatsAvailable`, marks seats booked, stores booking with `totalPrice = ticketPrice * tickets`, `status: 'confirmed'`, and generates signed QR token.
   - `GET /api/bookings/me` — Returns logged-in user's bookings populated with event metadata.
   - `POST /api/bookings/:id/cancel` — Owner-only, pre-event only, once-only cancellation; restores `seatsAvailable`, releases seats, and triggers FIFO waitlist promotion.

## 4. Extended Features
### 4.1 Interactive Seating Visualizer
- Every event maintains a structured `seatLayout` (`rows`, `cols`, `seats[]` with `seatId`, `row`, `number`, `tier` [`VIP` | `Standard`], `status` [`available` | `booked`]).
- Frontend renders a stage/screen orientation indicator, tiered color-coded rows, hover tooltips, live seat selection, and real-time price calculation.
- Fully backward-compatible: API callers sending only `{ tickets: 2 }` automatically receive the best available contiguous/first-available seats.

### 4.2 QR Code Generator & Ticket Verification Scanner
- Each confirmed booking generates a compact HMAC-SHA256 signed payload (`bookingCode`, `bookingId`, `eventId`, `signature`).
- Users can view and download/print their QR E-Ticket directly from **My Bookings** or immediately post-booking.
- Admins have a dedicated **QR Ticket Scanner** supporting:
  1. Live device webcam scanning (`html5-qrcode`)
  2. QR image file upload scanning
  3. Manual ticket code lookup
- Scanner enforces atomic check-in: rejects invalid signatures, cancelled tickets, and duplicate check-ins (showing exact prior check-in timestamp).

### 4.3 Automated Waitlist System (Sold-Out Protection)
- When `seatsAvailable === 0` (or fewer seats remain than needed), users can join the event's FIFO waitlist via `POST /api/events/:id/waitlist`.
- Users can check their live queue position via `GET /api/waitlist/me` and leave via `DELETE /api/waitlist/:id`.
- **Auto-Promotion Engine**: Whenever seats are freed by a cancellation or added via `add-seats`, the engine scans waiting entries in FIFO order and automatically promotes matching entries into confirmed bookings with assigned seats and QR tickets!

### 4.4 Admin Operations & Analytics Console
- Real-time KPI summary (Total Events, Upcoming Events, Tickets Sold, Gross Revenue, Check-Ins, Waitlist Queue).
- Event occupancy progress bars, attendee roster & check-in status table, waitlist queue viewer, and quick `+Seats` action.

## 5. Non-Functional Requirements
- **Performance**: Indexed MongoDB queries (`eventCode`, `dateTime`, `category`, `user`, `event`), response compression (`compression`), debounced frontend search.
- **Security**: `helmet`, `express-rate-limit`, `bcryptjs` (salt rounds 10), JWT verification, strict role guards, CORS restricted to `CLIENT_URL`.
- **Reliability**: Atomic MongoDB conditional updates prevent race-condition overbooking.
