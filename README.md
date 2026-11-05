# Naresh & Naresh Syndicate — B2B Garment Machinery Platform

A dynamic, production-ready garment machinery catalogue, commercial booking, and showroom appointment management platform for **Naresh & Naresh Syndicate** (Tirupur, Tamil Nadu, India).

---

## 🏭 Company Profile
- **Company Name:** Naresh & Naresh Syndicate
- **Industry:** Industrial Sewing Machines & Garment Manufacturing Equipment
- **Location:** Near Usha Theatre, Tirupur, Tamil Nadu, India
- **Contact:** +91 99429 15099 | Mail@nareshsyndicate.com

---

## 🛠️ Architecture & Technology Stack

### Backend
- **Framework:** Express.js (v5) on Node.js (ES Modules)
- **Database:** Persistent SQLite with WAL mode and foreign key constraints enabled via `node:sqlite` (zero external binary drivers needed)
- **Security:**
  - JWT (JSON Web Tokens) with 24-hour expiration
  - Secure password hashing using `bcryptjs`
  - In-memory rate-limiting for auth, booking, and visit endpoints
  - Parameterized SQL queries preventing SQL injection
  - Strict security headers (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`)
- **File Uploads:** Multer with mime-type checking, file signature validation, size limit enforcement (8MB for images, 10MB for documents), and randomized UUID filenames.
- **Notifications Outbox:** Centralized notification service supporting Resend / SMTP for transactional emails, Twilio for official WhatsApp messaging, database-backed outbox audit logs, and retry mechanisms.

### Frontend
- **Framework:** React 19 + React Router DOM v7
- **Bundler:** Vite
- **Styling:** Vanilla Modular CSS3 with custom design system variables (Navy/Gold/Teal industrial palette, responsive breakpoints, accessible focus states)
- **Icons:** Lucide React

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Key environment variables:
| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `JWT_SECRET` | Secret key for admin authentication | `your_secure_secret_key` |
| `OWNER_EMAIL` | Owner address for lead alerts | `Mail@nareshsyndicate.com` |
| `OWNER_PHONE` | Showroom phone number | `+919942915099` |
| `RESEND_API_KEY` | Resend API key for transactional email | *(Optional)* |
| `EMAIL_FROM` | Sender email address | `notifications@nareshsyndicate.com` |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID for WhatsApp | *(Optional)* |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | *(Optional)* |
| `TWILIO_WHATSAPP_FROM` | Twilio approved WhatsApp sender | `whatsapp:+14155238886` |

> **Note on Notifications:** When `RESEND_API_KEY` or `TWILIO_ACCOUNT_SID` are omitted, notifications run in **Console / Simulation Mode**. Messages are logged to standard output and stored in the database `notifications` table without blocking user transactions.

### 3. Database Initialization & Seeding
The database automatically initializes tables and seeds the initial catalog and admin user upon launch. To manually run seeding:
```bash
npm run seed
```

### 4. Running Locally
Run the backend server:
```bash
npm run server
# or: npm start
```

In a second terminal, run the Vite frontend development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` with all `/api` requests proxied to `http://localhost:5000`.

---

## 🔐 Default Administrator Access

- **Admin Login URL:** `http://localhost:5173/admin/login`
- **Initial Username:** `admin` (or `admin@nareshsyndicate.com`)
- **Initial Password:** `Admin@Naresh2026!`

*Admins can update their password at any time from the Admin Portal under "System Audit Logs > Change Password".*

---

## 🧪 Automated Testing

Run the full end-to-end test suite (24 automated tests covering health, catalogue, search/filter, booking workflows, showroom capacity, rate limiting, and admin CRUD):
```bash
npm test
```

---

## 📦 Production Build

To build the optimized client bundle:
```bash
npm run build
```
Production assets are generated in `dist/`.

---

## 🌐 Public & Admin API Endpoints

### Public Endpoints
- `GET  /api/health` — System status
- `GET  /api/machines` — Paginated machines catalogue with search, category & availability filters
- `GET  /api/machines/:slugOrId` — Single machine specification with related models
- `GET  /api/categories` — Machine category list with active machine counts
- `POST /api/bookings` — Submit machine reservation (generates `GMB-YYYY-XXXXXX` reference)
- `GET  /api/bookings/track/:ref` — Track booking status & review progression
- `GET  /api/appointments/available-slots?date=YYYY-MM-DD` — Live capacity check per time slot
- `POST /api/appointments` — Submit showroom visit request with optional attachment (generates `GMA-YYYY-XXXXXX`)
- `GET  /api/appointments/track/:ref` — Track showroom appointment status

### Admin Endpoints (Require `Bearer <token>`)
- `POST  /api/auth/login` — Administrator login
- `GET   /api/auth/me` — Authenticated profile verification
- `POST  /api/auth/change-password` — Change password
- `GET   /api/admin/dashboard` — Live counts, recent bookings & upcoming visits
- `GET   /api/admin/machines` — List all machines (including drafts & archived)
- `POST  /api/admin/machines` — Create new machine
- `PUT   /api/admin/machines/:id` — Update machine details, specs, images, availability
- `DELETE /api/admin/machines/:id` — Soft-delete / archive machine
- `POST  /api/admin/machines/upload-images` — Multipart machine image upload
- `GET   /api/admin/bookings` — Filter & search customer bookings
- `PATCH /api/admin/bookings/:id/status` — Approve, Reject, Cancel, or Complete booking
- `GET   /api/admin/appointments` — Filter & search visit requests
- `PATCH /api/admin/appointments/:id/status` — Approve or Reject visit request
- `POST  /api/admin/appointments/:id/reschedule` — Suggest alternative date & slot with capacity check
- `GET   /api/admin/visiting-hours` — Showroom weekly hours & blackout dates
- `PUT   /api/admin/visiting-hours/:dayOfWeek` — Update hours per day
- `POST  /api/admin/blocked-dates` — Add showroom holiday date
- `DELETE /api/admin/blocked-dates/:id` — Remove holiday date
- `GET   /api/admin/notifications` — Notification outbox delivery log
- `POST  /api/admin/notifications/:id/retry` — Retry failed notifications
- `GET   /api/admin/audit-logs` — Administrative audit trail
