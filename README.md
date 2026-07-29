# KineticAge Slot Booking Application

A full-stack MERN (MongoDB, Express.js, React, Node.js) slot booking application for **KineticAge** senior wellness and mobility programs.

## Features

- **Available Slots** — Browse bookable time slots for the next 3 days
- **KineticAge Services** — Mobility assessments, balance programs, gentle strength training, flexibility sessions, post-rehab mobility, and group wellness classes
- **Authentication** — Users log in during the booking confirmation step (JWT-based)
- **Dashboard** — View and manage upcoming and past bookings; cancel active reservations
- **Payments** — Prepaid (instant confirmation) and Cash on Delivery (COD)
- **Data Integrity (ACID)** — MongoDB transactions + unique partial index prevent double-booking

## Project Structure

```
Slot Booking Management/
├── backend/          # Express.js REST API
│   ├── config/       # Database connection
│   ├── controllers/  # Route handlers
│   ├── middleware/   # Auth & validation
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API routes
│   └── utils/        # Seed script
└── frontend/         # React (Vite) SPA
    └── src/
        ├── api/      # API client
        ├── components/
        ├── context/  # Auth context
        └── pages/
```

## Prerequisites

- **Node.js** 18+
- **MongoDB** 6+ (local or Atlas)

> **Note:** Multi-document transactions require MongoDB to run as a replica set. For local development:
> ```bash
> mongosh --eval "rs.initiate()"
> ```
> Or use [MongoDB Atlas](https://www.mongodb.com/atlas) which supports transactions out of the box.

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # Edit MONGODB_URI and JWT_SECRET if needed
npm run seed           # Seed services and 3-day slots
npm run dev            # Starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev            # Starts on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/services` | No | List all services |
| GET | `/api/slots` | No | Available slots (next 3 days) |
| GET | `/api/slots?serviceId=...` | No | Filter slots by service |
| POST | `/api/bookings` | Yes | Create booking |
| GET | `/api/bookings` | Yes | User's bookings |
| PATCH | `/api/bookings/:id/cancel` | Yes | Cancel booking |

## ACID & Double-Booking Prevention

Booking creation uses **MongoDB multi-document transactions**:

1. **Atomicity** — Slot capacity increment and booking record creation happen in one transaction; both commit or both roll back.
2. **Consistency** — A unique partial index on `slot` (for active bookings) enforces at most one confirmed/pending booking per slot.
3. **Isolation** — Transaction isolation prevents concurrent requests from overbooking the same slot.
4. **Durability** — Committed bookings persist across server restarts.

Cancellation also runs in a transaction: booking status update and slot capacity decrement are atomic.

## Booking Flow

1. Select a KineticAge service
2. Pick an available slot from the next 3 days
3. Review summary and choose Prepaid or COD
4. Log in or register (required at confirmation)
5. Confirm booking → view in Dashboard

## Tech Stack

- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator
- **Frontend:** React 18, React Router, Vite
- **Database:** MongoDB

## License

MIT
