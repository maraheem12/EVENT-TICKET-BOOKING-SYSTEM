# EventBook — Full-Stack Event Ticket Booking System

A production-grade Event Ticket Booking System built from scratch using strict Test-Driven Development (TDD), a layered TypeScript/Express/Prisma backend, and a refined white-editorial React/Tailwind frontend.

---

## 1. Project Overview

**EventBook** enables users to discover upcoming events, filter by keyword/category/date/price, reserve tickets with atomic seat-inventory protection, and manage or cancel their reservations. Administrators have role-protected controls to create, edit, and delete events as well as release additional seat inventory.

### Key Features
- **JWT Authentication & Role-Based Access Control**: Secure registration and login with `bcryptjs` password hashing, `jsonwebtoken` bearer tokens, and `USER` / `ADMIN` role enforcement.
- **Transactional Ticket Booking**: Reservations execute inside `prisma.$transaction` with an atomic conditional update (`seatsAvailable >= tickets` and `dateTime > now`) to prevent race-condition overselling, while snapshotting `totalPrice` at booking time.
- **Booking Cancellation & Seat Restoration**: Users can cancel their own `CONFIRMED` bookings prior to event start; cancellations atomically mark the booking `CANCELLED` and restore `seatsAvailable`.
- **Multi-Criteria Event Search**: Case-insensitive partial matching on event name and venue (`q`, `name`, `venue`), plus `category`, `startDate` / `endDate`, and `minPrice` / `maxPrice` filters.
- **Admin Event Management**: Protected endpoints and UI for creating, updating (with unique `eventCode` enforcement), deleting events, and incrementing available seats.
- **White Editorial UI**: Clean `#FFFFFF` canvas with `#F8FAFC` secondary surfaces, `1px solid #E2E8F0` hairline borders, `tabular-nums` alignment for pricing/seats, and clear disabled states (`Sold Out`, `Event Started`).

---

## 2. Tech Stack & Architecture

### Backend (`/backend`)
- **Runtime & Framework**: Node.js, TypeScript, Express.js
- **Database & ORM**: Prisma ORM with file-based SQLite (`prisma/dev.db` for development, `prisma/test.db` for automated tests; PostgreSQL-compatible schema)
- **Security & Validation**: `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `zod`
- **Testing**: Vitest + Supertest + `@vitest/coverage-v8`
- **Layered Architecture (SOLID)**:
  - `routes/` -> `controllers/` -> `services/` -> `repositories/`
  - Centralized `errorHandler` middleware with custom `AppError` hierarchy (`BadRequestError` 400, `UnauthorizedError` 401, `ForbiddenError` 403, `NotFoundError` 404, `ConflictError` 409)
  - Typed Express request extension (`src/types/express.d.ts`) for `req.user`

### Frontend (`/frontend`)
- **Framework**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS v4 + `lucide-react` icons
- **Routing & HTTP**: `react-router-dom` + `axios` with JWT request interceptor and automatic `401` logout/redirect handling

---

## 3. Project Structure

```text
EVENT-TICKET-BOOKING-SYSTEM/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── controllers/      # authController, eventController, bookingController
│   │   ├── lib/              # Prisma client singleton
│   │   ├── middleware/       # authenticate, requireAdmin, errorHandler
│   │   ├── repositories/     # userRepository, eventRepository, bookingRepository
│   │   ├── routes/           # authRoutes, eventRoutes, bookingRoutes
│   │   ├── services/         # authService, eventService, bookingService
│   │   ├── types/            # Express Request.user augmentation
│   │   ├── utils/            # AppError classes, eventQueryBuilder
│   │   ├── validators/       # Zod schemas for auth, events, bookings
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/                # setup.ts, auth.test.ts, events.test.ts, bookings.test.ts
│   ├── .env
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios client with JWT & 401 interceptors
│   │   ├── components/       # Navbar, ProtectedRoute, SearchFilterBar, BookingModal, Admin modals
│   │   ├── context/          # AuthContext
│   │   ├── pages/            # LoginPage, RegisterPage, EventsPage, MyBookingsPage, AdminPage
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── prompts/
│   └── README.txt
├── .gitignore
└── README.md
```

---

## 4. Local Setup & Running Instructions

### Prerequisites
- Node.js 20+ and npm

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx tsx prisma/seed.ts
npm run dev
```
The backend API runs at `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend Vite dev server runs at `http://localhost:5173`.

### 3. Running Automated Tests
```bash
cd backend
npm test -- --coverage
```
*(Ensure `test.db` is synced via `npx prisma db push` with `DATABASE_URL="file:./test.db"` before the first test run.)*

### Seeded Demo Accounts
- **Admin**: `admin@eventbook.com` / `Admin@123`
- **User**: `user@eventbook.com` / `User@123`

---

## 5. API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`USER` by default); rejects duplicate email (`409`). |
| `POST` | `/api/auth/login` | Public | Authenticate user and return `{ token, user }`; rejects invalid credentials (`401`). |
| `GET` | `/api/events` | JWT | List upcoming events (`dateTime > now`) sorted ascending by date/time. |
| `GET` | `/api/events/search` | JWT | Filter events by `q`, `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`. |
| `POST` | `/api/events` | Admin | Create a new event; rejects duplicate `eventCode` (`409`). |
| `PUT` | `/api/events/:id` | Admin | Update an event; rejects `eventCode` collisions with other events (`409`). |
| `DELETE` | `/api/events/:id` | Admin | Delete an event (`404` if not found). |
| `POST` | `/api/events/:id/book` | JWT | Book integer `tickets >= 1` inside a Prisma transaction (`400` if past or insufficient seats). |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically increment `seatsAvailable` by integer `seats >= 1`. |
| `GET` | `/api/bookings/me` | JWT | List the logged-in user's bookings with nested event details, ordered by `bookedAt` desc. |
| `POST` | `/api/bookings/:id/cancel` | JWT | Cancel own `CONFIRMED` booking before event start and restore seats atomically. |

---

## 6. Test Report

Executed `npm test -- --coverage` in `backend/` against `prisma/test.db`:

```text
> event-ticket-booking-backend@1.0.0 test
> vitest run --coverage

 RUN  v3.2.7 D:/Development/EVENT-TICKET-BOOKING-SYSTEM/backend
      Coverage enabled with v8

 ✓ tests/bookings.test.ts (10 tests) 3060ms
 ✓ tests/events.test.ts (12 tests) 2393ms
 ✓ tests/auth.test.ts (6 tests) 763ms

 Test Files  3 passed (3)
      Tests  28 passed (28)
   Duration  7.90s

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   92.91 |    85.08 |   94.11 |   92.91 |                   
 src               |   89.47 |      100 |     100 |   89.47 |                   
 src/controllers   |   94.44 |    84.61 |     100 |   94.44 |                   
 src/lib           |     100 |      100 |     100 |   100 |                   
 src/middleware    |   88.63 |    73.33 |     100 |   88.63 |                   
 src/repositories  |   84.93 |     90.9 |   76.92 |   84.93 |                   
 src/routes        |     100 |      100 |     100 |   100 |                   
 src/services      |   93.65 |    84.78 |     100 |   93.65 |                   
 src/utils         |   92.95 |    93.75 |     100 |   92.95 |                   
 src/validators    |     100 |      100 |     100 |   100 |                   
-------------------|---------|----------|---------|---------|-------------------
```

*(Note: Live browser E2E screenshot capture via Chrome DevTools MCP was skipped because Chrome remote debugging was not active in the local environment; backend integration tests and live HTTP health/UI server checks passed.)*

---

## 7. My AI Usage

### Tools Used
- **Google Antigravity (Gemini)** for architectural planning, strict Red-Green-Refactor TDD execution, TypeScript/Prisma/React implementation, and verification.

### How AI Was Used
- **Monorepo & Database Scaffolding**: Generated the initial `backend/` and `frontend/` TypeScript configurations, Prisma schema (`User`, `Event`, `Booking`), and realistic seed data.
- **TDD Test Suites**: Authored Supertest integration test suites (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`) first to verify failing RED states before implementing each service/controller/repository layer.
- **Transactional Concurrency Logic**: Designed the `prisma.$transaction` booking and cancellation flows using atomic `updateMany` conditional checks (`seatsAvailable >= tickets`, `dateTime > now`) and price snapshots.
- **Frontend UI & Interceptors**: Built the React + Tailwind v4 editorial interface, Axios JWT/401 interceptors, multi-filter search bar, quantity-stepper booking modal, and admin event management views.

### Reflection
AI significantly accelerated boilerplate creation, Zod schema authoring, and edge-case test coverage (such as decimal/negative ticket counts, duplicate `eventCode` checks on `PUT`, and past-event cancellation guards). Human oversight remained essential for enforcing genuine Red -> Green -> Refactor commit discipline, verifying SQLite vs. PostgreSQL Prisma compatibility (such as `contains` behavior and avoiding in-memory DBs), and maintaining visual restraint in the UI without decorative clutter.
