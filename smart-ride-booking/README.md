# Smart Ride — Bus & Ride Ticket Booking Platform

A full-stack MERN application for searching buses and rides, comparing fares, reserving seats in real time, paying online, and downloading e-tickets. It includes dedicated customer, operator, and admin interfaces.

## What's included

- **Customer:** search/compare routes, live seat map, passenger details, coupons, payments, booking history, PDF e-tickets, cancellations/refunds, profile.
- **Operator:** fleet management, ride schedules, live bookings, earnings dashboard, transaction history.
- **Admin:** platform analytics, all bookings, buses, operators, customers, payments/refunds.
- **Backend:** REST API, JWT + bcrypt auth, role-based access, httpOnly cookies + Bearer tokens, Express Validator, Multer uploads, Helmet, CORS, rate limiting, Socket.IO, Nodemailer, PDFKit, Razorpay with a built-in mock provider.
- **Data:** MongoDB/Mongoose in production, with an automatic in-process in-memory repository for local demo use when MongoDB is unavailable.

## Project structure

```
smart-ride-booking/
├── client/                 # React + Vite + Tailwind
│   └── src/
│       ├── api/            # Axios client and download helper
│       ├── components/     # Layouts, forms, cards, charts, booking UI
│       ├── context/        # Auth, toast, socket providers
│       ├── hooks/          # useApi, useDebounce
│       ├── pages/          # Customer, admin, operator pages
│       └── utils/          # Formatting and constants
├── server/                 # Node + Express + Mongoose
│   └── src/
│       ├── config/         # Env, database, upload config
│       ├── controllers/    # Route handlers
│       ├── lib/            # Store abstraction, tokens, PDF, email, payments, locks
│       ├── middleware/     # Auth, validation, uploads
│       ├── models/         # Mongoose schemas
│       ├── routes/         # API routers
│       ├── seed/           # Demo data
│       ├── services/       # Business logic and statistics
│       └── socket/         # Socket.IO events
├── docker-compose.yml      # Optional full-stack Docker setup
└── README.md
```

## Quick start

Requirements: Node.js 18+ (Node 20 recommended) and npm. MongoDB is optional for local development.

```bash
# From smart-ride-booking/
npm run install:all

# Copy env templates (optional in demo mode)
cp server/.env.example server/.env
cp client/.env.example client/.env

# Run API (:5000) and Vite client (:5173) together
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies `/api`, `/socket.io`, and `/uploads` to the API at `:5000`.

> If VS Code is opened on the parent folder `smartRide -and-busticket`, a convenience `package.json` there forwards all scripts to `smart-ride-booking`, so `npm run dev` works from either directory.

> **Windows/PowerShell note:** if `npm.ps1` is blocked by execution policy, run npm through `cmd`, e.g. `cmd.exe /c "npm install --no-audit --no-fund"`.

### Demo accounts

The in-memory demo mode seeds these accounts on every server start:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@smartride.test` | `Admin@123` |
| Operator | `operator@smartride.test` | `Operator@123` |
| Customer | `user@smartride.test` | `User@123` |

Restarting the server in memory mode resets and re-seeds all data.

### Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run API and client in watch mode |
| `npm run dev:server` | API only with `node --watch` |
| `npm run dev:client` | Vite dev server only |
| `npm run build` | Production build of the client into `client/dist` |
| `npm start` | Start the API |
| `npm run seed` | Seed MongoDB explicitly (memory mode seeds automatically) |

## Configuration

### Server (`server/.env`)

See `server/.env.example` for all options.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Runtime mode |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin and cookie domain |
| `MONGO_URI` | empty | MongoDB connection. Empty means in-memory demo mode |
| `DB_NAME` | `smart_ride` | Database name |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | placeholder | **Change these in production** |
| `JWT_ACCESS_EXPIRES` / `JWT_REFRESH_EXPIRES` | `15m` / `7d` | Token lifetimes |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | empty | Empty means mock payment provider |
| `PAYMENT_PROVIDER` | `auto` | `auto`, `mock`, or `razorpay` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | empty | Empty logs emails to console |
| `MAX_UPLOAD_MB` | `5` | Bus image upload limit |

### Client (`client/.env`)

```
VITE_API_URL=/api
VITE_SOCKET_URL=
```

Leave both empty/default for the Vite proxy or same-origin Docker deployment. Set them to absolute URLs if the API is hosted separately.

## Booking and payment flow

1. Search results call `GET /api/buses/search`, returning rides, fares, and availability.
2. Seat selection calls `POST /api/bookings/locks` to hold seats for 8 minutes. Socket.IO broadcasts `seats:update` to everyone viewing that ride.
3. `POST /api/bookings` creates a `pending` booking with passengers, fare, coupon, and tax.
4. `POST /api/payments/create-order` creates a Razorpay order, or a mock order when Razorpay credentials are absent.
5. `POST /api/payments/verify` confirms payment, marks the booking `confirmed`, broadcasts seat availability, and sends a confirmation email.
6. `GET /api/bookings/:id/ticket` streams a generated PDF ticket.
7. `POST /api/bookings/:id/cancel` applies the refund policy and updates/refunds the payment.

Mock payment shortcut (when Razorpay is not configured):

```bash
curl -X POST http://localhost:5000/api/payments/mock-pay \
  -H "Authorization: Bearer <customer-access-token>" \
  -H "Content-Type: application/json" \
  -d '{"orderId":"<order.id>","paymentId":"mock_pay_123","signature":"mock-signature"}'
```

Demo coupons: `SAVE10`, `FIRST20`, `WEEKEND15`.

## API overview

All endpoints are prefixed with `/api`. Successful responses have the shape:

```json
{ "success": true, "message": "…", "data": {}, "meta": {} }
```

Public: `/health`, `/buses/search`, `/buses/popular`, `/buses/stats`, `/buses/featured`, `/rides/upcoming`, `/auth/*`, `/payments/config`.

Authenticated:
- `/auth/me`, `/auth/logout`, `/auth/change-password`
- `/rides`, `/rides/:id`, `/bookings/mine`, `/bookings/:id`, `/bookings/:id/ticket`
- `/bookings` (create/quote/locks), `/payments/create-order`, `/payments/verify`

Admin: `/admin/dashboard`, `/admin/operators`, `/bookings/all`, `/payments`, `/buses`, `/rides`, `/users`.

Operator: `/operator/dashboard`, `/bookings/all` (auto-scoped), `/payments` (auto-scoped), `/buses` (auto-scoped), `/rides` (auto-scoped).

> Operators are automatically assigned as owners of buses/rides/bookings they create. Admins can assign an operator when creating a bus.

## Docker deployment (optional)

A complete stack is provided with MongoDB, API, and an nginx-served client:

```bash
cp server/.env.example server/.env   # then set strong JWT secrets
JWT_ACCESS_SECRET='replace-me' JWT_REFRESH_SECRET='replace-me' docker compose up --build
```

- Client: <http://localhost>
- API: <http://localhost:5000/api>

nginx proxies `/api`, `/socket.io`, and `/uploads` to the API and serves the Vite build with SPA fallback. The API runs `npm run seed` once on a fresh MongoDB so demo accounts exist.

## Production notes

1. Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values.
2. Set `MONGO_URI` to a managed MongoDB (e.g. Atlas) and run `npm run seed` once if you want demo data.
3. Provide real Razorpay keys to switch off mock payments. Use Razorpay webhooks/checkout verification in front of `/payments/verify` for live traffic.
4. Configure SMTP so booking/cancellation emails are delivered instead of logged.
5. Serve the client over HTTPS with a reverse proxy and forward `/api`, `/socket.io`, and `/uploads` to the API. Set `CLIENT_URL` to the public HTTPS origin so cookies use `SameSite=None; Secure` correctly.
6. Uploaded bus images are stored under `server/uploads`; mount a persistent volume or switch to object storage for multi-instance deployments.
7. Run the API with a process manager (PM2/systemd) or a container orchestrator. Socket.IO sticky sessions are recommended when scaling to multiple API instances.

## Verification performed

- Backend API smoke-tested: health, login for all three roles, operator dashboard, operator-scoped bookings/payments, booking creation, mock payment confirmation, booking detail access, multipart bus create/update, PDF ticket generation.
- Frontend production build verified with `npm run build`.
