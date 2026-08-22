# Society Maintenance Tracker

A full-stack platform for apartment societies to raise, track, and resolve maintenance
complaints — with photo evidence, priority/status workflows, a full audit history,
overdue detection, a pinned notice board, an admin dashboard, and email notifications.

**Live demo**: https://society-maintenance-tracker-two-xi.vercel.app
(backend API: https://society-maintenance-tracker-kxm5.onrender.com — free tier, may take
30-50s to wake up on the first request after inactivity)

Demo accounts:
- Admin — `admin@society.local` / `Admin@123`
- Resident — `resident@society.local` / `Resident@123`

## Tech Stack

| Layer     | Choice                                                            |
|-----------|--------------------------------------------------------------------|
| Backend   | Node.js, Express, Prisma ORM, PostgreSQL, JWT auth, Multer, Nodemailer |
| Frontend  | React 18 (Vite), React Router, Tailwind CSS, Axios                |
| Database  | PostgreSQL                                                        |
| Hosting   | Render/Railway (API + Postgres), Vercel/Render (frontend)         |

## Project Structure

```
society maintenance/
├── backend/           Express API, Prisma schema, seed script
├── frontend/           React app (Vite + Tailwind)
├── docker-compose.yml  Local Postgres for development
└── SYSTEM_DESIGN.md    Design write-up
```

## 1. Local Setup

### Prerequisites
- Node.js 18+
- A PostgreSQL database. Easiest options:
  - **Docker**: `docker compose up -d` from the repo root (starts Postgres on `localhost:5432`, user/pass `postgres`/`postgres`, db `society_maintenance`)
  - **Free hosted Postgres**: [Neon](https://neon.tech), [Supabase](https://supabase.com), or a free Render Postgres instance — just copy the connection string

### Backend

```bash
cd backend
cp .env.example .env      # then edit DATABASE_URL, JWT_SECRET, SMTP_* as needed
npm install
npx prisma migrate dev --name init   # creates tables
npm run seed                          # creates demo admin + resident + sample data
npm run dev                           # http://localhost:5000
```

Demo accounts created by the seed script:
- **Admin**: `admin@society.local` / `Admin@123`
- **Resident**: `resident@society.local` / `Resident@123`

### Frontend

```bash
cd frontend
cp .env.example .env       # VITE_API_URL defaults to http://localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

### Email (optional for local dev)

If `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` are left blank in `backend/.env`, the app
**does not fail** — it logs the email to the console instead. To send real emails, use
any free-tier SMTP provider, e.g.:
- Gmail with an [App Password](https://myaccount.google.com/apppasswords) (`smtp.gmail.com`, port 587)
- [Brevo](https://www.brevo.com) (formerly Sendinblue) free tier
- [Mailtrap](https://mailtrap.io) for a safe sandbox inbox during development

## 2. Deployment

- **Backend + Postgres**: Render (Web Service + free Postgres) or Railway. Set the same
  environment variables as `.env.example`, then run `npx prisma migrate deploy` as the
  build/release command before starting the server.
- **Frontend**: Vercel or Render Static Site. Set `VITE_API_URL` to your deployed
  backend URL. Build command `npm run build`, output directory `dist`.
- Set `CLIENT_URL` on the backend to your deployed frontend origin (for CORS).
- **Security**: generate a strong random `JWT_SECRET` for production (e.g. `openssl rand -hex 32`) — never reuse the placeholder from `.env.example`.

## 3. Database Schema

| Table                      | Purpose                                                                 |
|-----------------------------|--------------------------------------------------------------------------|
| `users`                    | Residents and admins. `role` is `RESIDENT` or `ADMIN`.                  |
| `complaints`               | One row per complaint: category, description, photo, status, priority. |
| `complaint_status_history` | Append-only log of every status transition (from, to, actor, note, timestamp). |
| `notices`                  | Notice board posts, with `isImportant` for pinning + resident email.    |
| `settings`                 | Singleton row holding the configurable overdue threshold (days).        |

Enums: `Role`, `ComplaintStatus` (`OPEN`, `IN_PROGRESS`, `RESOLVED`), `Priority` (`LOW`,
`MEDIUM`, `HIGH`), `Category` (`PLUMBING`, `ELECTRICAL`, `CLEANING`, `SECURITY`,
`ELEVATOR`, `PARKING`, `STRUCTURAL`, `OTHER`).

Full definition: [backend/prisma/schema.prisma](backend/prisma/schema.prisma).

## 4. API Documentation

Base URL: `/api`. All routes except `/auth/register` and `/auth/login` require
`Authorization: Bearer <token>`.

### Auth
| Method | Route             | Access | Body                                             |
|--------|-------------------|--------|---------------------------------------------------|
| POST   | `/auth/register`  | Public | `{ name, email, password, flatNumber? }`          |
| POST   | `/auth/login`     | Public | `{ email, password }`                             |
| GET    | `/auth/me`        | Auth   | —                                                  |

### Complaints
| Method | Route                          | Access   | Notes                                                        |
|--------|----------------------------------|----------|---------------------------------------------------------------|
| POST   | `/complaints`                   | Resident | `multipart/form-data`: `category`, `description`, `photo?`   |
| GET    | `/complaints/mine`               | Resident | All of the caller's complaints, with full history            |
| GET    | `/complaints`                    | Admin    | Query: `category`, `status`, `from`, `to`. Overdue-first sort |
| GET    | `/complaints/:id`                | Owner/Admin | Full detail with history                                   |
| PATCH  | `/complaints/:id/priority`       | Admin    | `{ priority: LOW\|MEDIUM\|HIGH }`                             |
| PATCH  | `/complaints/:id/status`         | Admin    | `{ status, note? }`. Rejected once complaint is `RESOLVED`.   |

### Notices
| Method | Route            | Access | Notes                                              |
|--------|------------------|--------|------------------------------------------------------|
| GET    | `/notices`       | Auth   | Important notices pinned first, then newest first     |
| POST   | `/notices`       | Admin  | `{ title, content, isImportant? }`. Emails all residents if important. |
| DELETE | `/notices/:id`   | Admin  | —                                                      |

### Dashboard & Settings
| Method | Route        | Access | Notes                                                              |
|--------|--------------|--------|----------------------------------------------------------------------|
| GET    | `/dashboard` | Admin  | `totalComplaints`, `byStatus[]`, `byCategory[]`, `overdueCount`       |
| GET    | `/settings`  | Admin  | Current overdue threshold                                            |
| PATCH  | `/settings`  | Admin  | `{ overdueThresholdDays }`                                            |

Uploaded photos are served statically at `/uploads/<filename>`.

## 5. System Design

See [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) for the complaint history model, overdue
detection, photo handling, and notification flow.
