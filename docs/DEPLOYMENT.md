# Production Deployment Guide — Render (Backend) + Vercel (Frontend)

EventFlow is pre-configured for zero-friction cloud deployment:
- **Backend (`server/`)** → **Render** (`render.yaml`, `trust proxy`, dynamic CORS, `/api/health`, auto-seed on empty DB)
- **Frontend (`client/`)** → **Vercel** (`client/vercel.json` SPA rewrites, split vendor bundles, normalized `VITE_API_URL`)
- **Database** → **MongoDB Atlas**

---

## Step 1: MongoDB Atlas Setup
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user (e.g., `eventflow_user`) with read/write privileges.
3. Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so Render's dynamic IPs can connect.
4. Copy your connection string (include a database name, e.g. `/eventflow_db`):
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/eventflow_db?retryWrites=true&w=majority
   ```

---

## Step 2: Deploy Backend on Render
You can deploy in 1 click using the root [`render.yaml`](../render.yaml) Blueprint, or manually:

1. Push this repository to GitHub (make sure `.env` files are NOT committed — `.gitignore` already excludes them).
2. In **Render Dashboard** → **New +** → **Web Service** (or **Blueprint**):
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Add these **Environment Variables** in Render:
   | Key | Value |
   | :--- | :--- |
   | `NODE_ENV` | `production` |
   | `MONGO_URI` | Your MongoDB Atlas URI |
   | `JWT_SECRET` | Strong random 32+ char string |
   | `JWT_EXPIRES_IN` | `7d` |
   | `QR_HMAC_SECRET` | Strong random 32+ char string |
   | `ADMIN_INVITE_CODE` | `EVENTFLOW-ADMIN-2026` (or your custom code) |
   | `CLIENT_URL` | `https://your-vercel-app.vercel.app` (update after Step 3) |
   | `RATE_LIMIT_WINDOW_MS` | `900000` |
   | `RATE_LIMIT_MAX` | `500` |
4. Deploy! When Render connects to an empty MongoDB Atlas database, `autoSeed.js` automatically seeds the 9 default events, 5 demo accounts, sample QR bookings, and waitlist queue on first boot.
5. Verify your backend is live at: `https://<your-render-service>.onrender.com/api/health`.

---

## Step 3: Deploy Frontend on Vercel
1. In **Vercel Dashboard** → **Add New Project** → import the same GitHub repository.
2. Configure **Project Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variables** in Vercel:
   | Key | Value |
   | :--- | :--- |
   | `VITE_API_URL` | `https://<your-render-service>.onrender.com/api` |
   | `VITE_APP_NAME` | `EventFlow` |
4. Deploy! `client/vercel.json` ensures all React Router paths (`/events`, `/bookings`, `/waitlist`, `/admin`, `/admin/scanner`) resolve cleanly on refresh without `404`.
5. Copy your live Vercel URL (e.g. `https://eventflow-xyz.vercel.app`) and set `CLIENT_URL` to it in Render if you use a custom domain.

---

## Step 4: Post-Deploy Smoke Check
1. Open your Vercel URL — the Landing Page should immediately load live upcoming events from Render + Atlas.
2. Click **Launch Demo / Sign In** → **Demo Attendee** (`alex@eventflow.io` / `User@123`) or **Demo Admin** (`admin@eventflow.io` / `Admin@123`).
3. Test seat booking, QR E-Ticket download, Waitlist promotion, and Admin QR Scanner!
