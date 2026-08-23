# 🏋️‍♂️ FitZone Pro — Class & Trainer Booking Platform (MERN)

FitZone Pro is a full-stack MERN booking platform built to eliminate WhatsApp booking chaos, prevent double-bookings, reduce no-shows, and provide seamless schedule management for members, trainers, and administrators.

---

## 📁 Project Structure

```
fitzone-booking/
├── backend/                                  # Express.js + Mongoose REST API
│   ├── .env                                  # Environment variables (PORT, MONGO_URI, JWT_SECRET)
│   ├── package.json
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                         # Mongoose connection with automatic in-memory fallback
│   │   ├── models/
│   │   │   ├── Member.js                     # Member schema (name, email, membershipType enum: basic|premium|platinum)
│   │   │   ├── Trainer.js                    # Trainer schema (name, specialization, available boolean)
│   │   │   └── ClassBooking.js               # ClassBooking schema (refs, enums: booked|attended|cancelled)
│   │   ├── middleware/
│   │   │   ├── requestLogger.js              # [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] on finish
│   │   │   ├── authGuard.js                  # Bearer token validation & req.member attachment
│   │   │   └── errorHandler.js               # Global error handler with Mongoose ValidationError mapping
│   │   ├── controllers/
│   │   │   ├── authController.js             # POST /login & /register
│   │   │   ├── trainerController.js          # GET /trainers, toggle availability
│   │   │   ├── bookingController.js          # POST /bookings, GET /my (populate), PATCH /:id/status
│   │   │   └── adminController.js            # GET /admin/stats
│   │   ├── routes/
│   │   │   ├── authRoutes.js                 # /api/v1/auth
│   │   │   ├── trainerRoutes.js              # /api/v1/trainers
│   │   │   ├── bookingRoutes.js              # /api/v1/bookings
│   │   │   └── adminRoutes.js                # /api/v1/admin
│   │   ├── utils/
│   │   │   └── seeder.js                     # Auto-seed initial demo members, trainers, and bookings
│   │   └── server.js                         # Express entry point
│   └── tests/
│       └── api.test.js                       # Automated verification test script
│
└── frontend/                                 # React 18 + Vite Frontend
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                           # React Router setup & Suspense boundary
        ├── index.css                         # Dark luxury fitness design system & availability badges
        ├── context/
        │   └── AuthContext.jsx               # Global auth state { member, token, role, login, logout }
        ├── components/
        │   ├── Navbar.jsx                    # Client-side router navigation links
        │   ├── ProtectedRoute.jsx            # AuthGuard redirecting unauthenticated users to /
        │   ├── TrainerCard.jsx               # Props-driven trainer card with { true: 'Available', false: 'Fully Booked' } map
        │   └── BookingModal.jsx              # Booking form with live dynamic selection previews
        ├── pages/
        │   ├── LoginPage.jsx                 # Login view with 1-click demo accounts
        │   ├── ClassesPage.jsx               # Trainer roster, loading/error states, specialization filter
        │   ├── MyBookingsPage.jsx            # User bookings with populated trainer details & status actions
        │   └── AdminPanel.jsx                # Lazy-loaded admin roster & live metrics (React.lazy + Suspense)
        └── services/
            └── api.js                        # API client interacting with Express backend
```

---

## 🚀 Quick Start Guide

### 1. Start Backend Server
```bash
cd backend
npm install
npm start
```
*Runs on `http://localhost:5000` (REST API available at `http://localhost:5000/api/v1/`)*

### 2. Start Frontend App
```bash
cd frontend
npm install
npm run dev
```
*Runs on `http://localhost:3000`*

---

## 🔑 Demo Login Accounts

| Role | Email | Password | Membership |
| :--- | :--- | :--- | :--- |
| **Member** | `alex@fitzone.com` | `password123` | Premium |
| **Member** | `sarah@fitzone.com` | `password123` | Platinum |
| **Member** | `jordan@fitzone.com` | `password123` | Basic |
| **Admin** | `admin@fitzone.com` | `password123` | Platinum (Admin) |
| **Trainer** | `trainer@fitzone.com` | `password123` | Platinum (Trainer) |

---

## 🧪 Automated Testing
To run the automated endpoint & validation test suite:
```bash
cd backend
npm test
```

---

## 📋 Task Compliance Matrix

- **Task 1 (React Architecture)**: `TrainerCard` component accepting `name`, `specialization`, `available` with `{ true: 'Available', false: 'Fully Booked' }` object map and dynamic badge CSS classes.
- **Task 2 (Routing & State)**: React Router client navigation (`/`, `/classes`, `/my-bookings`, `/admin`), lazy-loaded `AdminPanel` (`React.lazy` + `Suspense`), `AuthContext`, `ProtectedRoute`, and dynamic booking form state.
- **Task 3 (Express API & Middleware)**: 5+ REST endpoints, `requestLogger` with `res.on('finish')`, `authGuard` Bearer token validator, structured error handler with standard status codes (200, 201, 400, 401, 500).
- **Task 4 (API Consumption)**: `GET /api/v1/trainers` on mount with `trainers`, `loading`, and `error` states; client-side search input filtering by `specialization` via `.filter()`.
- **Task 5 (MongoDB & Mongoose)**: Mongoose schemas with required, unique, and enum constraints; `.populate('memberId', 'name email')` and `.populate('trainerId', 'name specialization')`; `.env` config with automatic in-memory fallback.
