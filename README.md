# UrbanClap – Full-stack backend

This project extends the supplied UrbanClap HTML prototype into an Express + MongoDB application. It preserves the prototype's three roles (customer, provider, administrator), six service categories, provider verification, booking slots, booking statuses, payment choice, reviews and complaints. The accompanying fieldwork report's functional requirements are reflected in the API: customer account and discovery, provider profile/service/availability management, and administrator verification/moderation.

## Requirements
- Node.js 18+
- MongoDB Community running locally, or a MongoDB Atlas connection string

## Setup
```bash
npm install
cp .env.example .env
# Edit .env and set a private JWT_SECRET and your MongoDB URI
npm run seed
npm run dev
```
Open http://localhost:3000. API health check: http://localhost:3000/api/health.

## Demo logins
All seeded accounts use `password123`:
- Customer: `customer@urbanclap.app`
- Provider: `provider@urbanclap.app`
- Admin: `admin@urbanclap.app`

The provider account is approved; `rina@urbanclap.app` is pending. Admin registration is protected by `ADMIN_INVITE_CODE`.

## API overview
All JSON endpoints are prefixed with `/api`. Sign in/register returns a JWT. Send it on protected requests as `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register customer/provider/admin |
| POST | `/auth/login` | Public | Role-specific login |
| GET | `/auth/me` | Signed in | Current profile |
| PATCH | `/auth/profile` | Signed in | Update profile / provider slots |
| GET | `/categories` | Public | Browse categories |
| POST, DELETE | `/categories` | Admin | Manage categories |
| GET | `/services` | Public | Search/filter/sort approved providers' services |
| GET | `/services/mine` | Provider | List own services |
| POST, PATCH, DELETE | `/services` | Provider | Manage own services |
| POST | `/bookings` | Customer | Create booking |
| GET | `/bookings/mine` | Signed in | Customer/provider booking history |
| PATCH | `/bookings/:id/status` | Provider/Admin | Accept, reject, start, complete |
| PATCH | `/bookings/:id/reschedule` | Customer | Reschedule pending/accepted booking |
| PATCH | `/bookings/:id/cancel` | Customer | Cancel pending/accepted booking |
| POST | `/bookings/:id/payment` | Customer | Record demo online payment |
| POST | `/bookings/:id/review` | Customer | Review completed booking |
| POST | `/bookings/:id/complaints` | Customer | Report a problem |
| GET | `/admin/overview` | Admin | Dashboard counts |
| GET/PATCH | `/admin/providers...` | Admin | Verify/suspend providers |
| GET/PATCH | `/admin/customers...` | Admin | Manage customers |
| GET | `/admin/bookings` | Admin | Monitor all bookings |
| GET/PATCH | `/admin/complaints...` | Admin | Resolve complaints |
| PATCH | `/admin/reviews/:id/visibility` | Admin | Hide/show review |

### Example requests
Login:
```http
POST /api/auth/login
Content-Type: application/json

{"email":"customer@urbanclap.app","password":"password123","role":"customer"}
```
Create a booking:
```http
POST /api/bookings
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{"serviceId":"SERVICE_MONGODB_ID","date":"2026-12-15","slot":"09:00","paymentMethod":"Cash"}
```

## Important implementation notes
- Passwords are hashed with bcrypt; passwords are never returned by user queries.
- JWT authentication and role-based access control protect private routes.
- Booking validation checks the provider's configured slots and rejects occupied slots.
- Provider services are hidden from public discovery until the provider is approved.
- The online payment endpoint is deliberately a **demo ledger**, not a real payment gateway. Integrate a provider such as Midtrans/Xendit and verify signed webhooks before accepting real payments.
- For production, use HTTPS, a strong secret, stricter CORS origins, email/OTP verification, audit logs, pagination, database transactions/atomic slot reservation, and automated tests. The unique-slot check should be made atomic under concurrent traffic before production use.

## Source reference
The supplied `UrbanClap2.html` provided the visual language, role-based navigation, service categories, demo users/services, time slots, booking lifecycle, review and complaint flows. `final.pdf` describes the ServiceEase/UrbanClap functional requirements and backlog, including provider verification, transparent pricing, booking history/status, payment choices, reviews, complaints and admin moderation.
