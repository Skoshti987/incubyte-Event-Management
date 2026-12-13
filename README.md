# EventFlow — Full-Stack MERN Event Ticket Booking System

EventFlow is a production-ready **MERN Stack** (MongoDB, Express 5, React 19, Tailwind CSS v4, Node.js) Event Ticket Booking System built for the **Incubyte Event Ticket Booking System Assessment**, extended with an **Interactive Seating Visualizer**, **HMAC-SHA256 Signed QR E-Tickets**, an **Admin QR Scanner & Check-In Console**, an **Automated FIFO Waitlist Engine**, and **Admin Analytics + CSV Export**.

---

## Key Features

### Core Assessment Capabilities
- **JWT Authentication & Role-Based Access Control**: Register and log in as Attendee (`user`) or Event Admin (`admin` via invite code or seeded account).
- **Event Management (Admin)**: Create, update, delete events, enforce globally unique `eventCode`s, and add extra seats dynamically.
- **Advanced Search & Filtering**: Search upcoming events by keyword (`q`/`name`), `venue`, `category`, `startDate`/`endDate`, and `minPrice`/`maxPrice`.
- **Atomic Booking & Cancellation**: Enforces positive integer ticket counts, blocks past events, calculates `totalPrice`, prevents overselling via atomic MongoDB `findOneAndUpdate`, and allows owner-only pre-event cancellation with instant seat restoration.

### Extended Capabilities
1. **Interactive Seating Visualizer**:
   - Color-coded seat grid divided into rows (`A`, `B`, `C`...) with **VIP Front Rows** and **Standard** tiers.
   - Stage/screen indicator, hover tooltips, live seat selection, and a 1-click **"Best 2 Seats"** contiguous auto-picker.
   - Backward-compatible: booking with `{ tickets: N }` auto-assigns the best contiguous seats automatically.
2. **QR Code Generator & E-Ticket Pass**:
   - Every confirmed booking receives an HMAC-SHA256 signed QR payload and unique `bookingCode` (`EVF-XXXXXXXX`).
   - View, copy ticket code, download as PNG, or print the boarding-pass style E-Ticket directly from **My Bookings**.
3. **Admin QR Ticket Scanner & Check-In Console**:
   - Supports **Live Camera Scanning**, **QR Image File Upload**, and **Manual Code / Token Lookup**.
   - Validates cryptographic HMAC signatures, blocks cancelled passes, and prevents duplicate check-ins with exact prior check-in timestamps.
4. **Automated FIFO Waitlist System**:
   - When an event is sold out (or has fewer seats than requested), attendees can join the FIFO waitlist and track their live queue position.
   - **Auto-Promotion Engine**: Whenever seats are freed via booking cancellation or admin `+Seats`, waiting entries are automatically promoted into confirmed bookings with assigned seats and QR tickets.
5. **Admin Operations & Analytics Console**:
   - Real-time KPIs (Upcoming Events, Tickets Sold, Gross Revenue, Checked-In Passes, Active Waitlist).
   - Occupancy bars, attendee roster inspector, waitlist queue monitor, and **1-click Attendee CSV Export**.

---

## Project Structure

```text
Sayali/
├── AGENTS.md                  # Engineering rules & agent conventions
├── docs/
│   ├── PRD.md                 # Product Requirements Document
│   └── PHASES.md              # Phased implementation roadmap
├── server/                    # Express 5 + Mongoose 9 REST API
│   ├── .env / .env.example
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/            # Env loader & MongoDB connection
│       ├── controllers/       # HTTP request/response handlers
│       ├── middleware/        # JWT protect, requireAdmin, error handler
│       ├── models/            # User, Event, Booking, Waitlist schemas
│       ├── routes/            # REST API routers
│       ├── seeds/             # Realistic sample data seeder
│       ├── services/          # Domain logic, atomic booking, QR, waitlist
│       └── utils/             # AppError, HMAC QR utils, seat layout builder
└── client/                    # Vite + React 19 + Tailwind CSS v4 SPA
    ├── .env / .env.example
    └── src/
        ├── api/               # Axios client with JWT interceptor
        ├── components/        # Navbar, SeatVisualizer, QrTicketModal, Modals
        ├── context/           # AuthContext, ToastContext
        ├── pages/             # Events, EventDetail, MyBookings, Waitlist, Admin, Scanner
        └── utils/             # Currency, date, category & CSV helpers
```

---

## Local Setup & Running

### Prerequisites
- **Node.js** v20+ (tested on v24.18.0)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Configure Environment Variables
Templates are already provided in `server/.env.example` and `client/.env.example`.

**`server/.env`**:
```env
NODE_ENV=development
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/eventflow_db
JWT_SECRET=eventflow_dev_jwt_secret_key_2026_super_secure
JWT_EXPIRES_IN=7d
QR_HMAC_SECRET=eventflow_qr_hmac_secret_2026_super_secure
ADMIN_INVITE_CODE=EVENTFLOW-ADMIN-2026
CLIENT_URL=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=500
```

**`client/.env`**:
```env
VITE_API_URL=http://localhost:5001/api
VITE_APP_NAME=EventFlow
```

### 2. Install Dependencies & Seed Database
```bash
# Backend setup & seed
cd server
npm install
npm run seed

# Frontend setup
cd ../client
npm install
```

### 3. Start Backend & Frontend
```bash
# Terminal 1 — Backend API (http://localhost:5001)
cd server
npm run dev

# Terminal 2 — Frontend SPA (http://localhost:5173)
cd client
npm run dev
```

### Demo Credentials (After `npm run seed`)
- **Demo Admin**: `admin@eventflow.io` / `Admin@123`
- **Attendee Account**: `alex@eventflow.io` / `User@123`
- **Attendee Account 2**: `maya@eventflow.io` / `User@123`
- **Admin Invite Code** (for new admin signups): `EVENTFLOW-ADMIN-2026`

---

## Cloud Deployment (Vercel + Render)

EventFlow includes [`render.yaml`](./render.yaml) and [`client/vercel.json`](./client/vercel.json) for production deployment:
- **Backend on Render**: Root directory `server`, build `npm install`, start `npm start`, health check `/api/health` (auto-seeds empty MongoDB Atlas on first boot).
- **Frontend on Vercel**: Root directory `client`, framework `Vite`, `VITE_API_URL=https://<your-render-service>.onrender.com/api`.

See the full step-by-step guide in [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

---

## API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Service health check |
| `POST` | `/api/auth/register` | Public | Register user (optional `adminCode` for admin) |
| `POST` | `/api/auth/login` | Public | Login and obtain JWT |
| `GET` | `/api/auth/me` | Protected | Current user profile |
| `GET` | `/api/events` | Protected | List upcoming events |
| `GET` | `/api/events/search` | Protected | Search/filter events |
| `GET` | `/api/events/:id` | Protected | Event details + interactive seat layout |
| `POST` | `/api/events` | Admin | Create event with unique `eventCode` |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete event & linked records |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats & auto-promote FIFO waitlist |
| `POST` | `/api/events/:id/book` | Protected | Book `{ tickets, seatIds? }` atomically |
| `GET` | `/api/bookings/me` | Protected | Current user's bookings & QR passes |
| `POST` | `/api/bookings/:id/cancel` | Protected | Owner pre-event cancel + waitlist promotion |
| `POST` | `/api/events/:id/waitlist` | Protected | Join FIFO waitlist |
| `GET` | `/api/waitlist/me` | Protected | View user's waitlist positions |
| `DELETE` | `/api/waitlist/:id` | Protected | Leave waitlist |
| `POST` | `/api/tickets/verify` | Admin | Verify QR token or booking code & check in |
| `GET` | `/api/admin/overview` | Admin | KPIs & event performance metrics |
| `GET` | `/api/admin/events/:id/bookings` | Admin | Event attendee roster & waitlist |

---

## My AI Usage

### AI Tools Used
- **Antigravity (Gemini)** — Used as an AI pair-programming assistant throughout architecture planning, backend service implementation, frontend UI engineering, and documentation.

### How I Used AI
1. **Requirements & Phased Planning**: Broke down the Incubyte Event Ticket Booking System specification into `docs/PRD.md`, `docs/PHASES.md`, and `AGENTS.md` to establish clear invariants before coding.
2. **Backend Architecture & Concurrency Safety**: Used AI assistance to structure the Express 5 + Mongoose 9 layered architecture (`routes -> controllers -> services -> models`), implement atomic `findOneAndUpdate` seat locking, design the HMAC-SHA256 QR signing/verification utility, and build the FIFO waitlist promotion engine.
3. **Frontend Engineering**: Collaborated with AI to craft the React 19 + Tailwind CSS v4 SPA, including the interactive `SeatVisualizer`, `QrTicketModal` with PNG export/printing, multi-mode `AdminScannerPage` (`html5-qrcode`), and Admin Console with CSV export.
4. **Verification**: Used terminal runs against a live MongoDB instance and Vite production builds to verify every endpoint and UI flow works end-to-end.

### Reflection on AI Impact
Using AI significantly accelerated boilerplate setup and allowed focus on higher-value engineering concerns such as preventing double-booking race conditions, cleanly avoiding circular service dependencies via `seatReservationService`, and delivering polished UX features like interactive seating maps and waitlist auto-promotion. Every generated module was reviewed, wired, and verified against live runtime behavior.
