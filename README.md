# D2 Learning Root Academy

Full-stack **Learning Academy Platform** built with React 19, TypeScript, Vite 8, Tailwind CSS v4, TanStack Query, Recharts, PDF.js (`pdfjs-dist`), Express, Zod, Argon2, and SQLite (`better-sqlite3`), architected cleanly behind repository and service interfaces so cloud databases or Firebase can be swapped in without touching REST routes or React portals.

---

## Key Features

- **Public Website:**
  - **Homepage (`/`):** Managed Hero Carousel (`hero_slides`), colored-border Course Cards for Students & Professionals, and Coral CTA band.
  - **Study Notes & Materials (`/notes`):** Public study guides & downloadable/viewable resources.
  - **Audience Catalogs (`/courses/students`, `/courses/professionals`):** Filtered courses by audience with online registration & counselor booking modals.
  - **Unified Login (`/login`):** Role-aware redirect after sign-in (`/admin/dashboard`, `/teacher/dashboard`, `/student/dashboard`, `/parent/dashboard`), returning `403` on unauthorized portal paths and redirecting logged-out users to `/login?next=...`.
- **Four Role Portals (Code-Split Lazy Chunks):**
  - **Admin (`/admin/*`):** Time-range KPI dashboard (`today` / `7d` / `30d` / `90d` / `1y` / `custom`), monthly enrollments & revenue area chart, Course Management Hub (Demo Bookings, Course Registrations w/ CSV export & Convert-to-Student roll-number assignment, Courses & Programs CRUD, Documents Hub w/ view audit logs, Class Timings), Student/Parent/Teacher Rosters, Parent-Student linking, Tuition Invoices & Official Receipts, Notices, Hero Slides manager, and Academy Settings (including `ENABLE_PARENT_PORTAL` runtime toggle).
  - **Teacher (`/teacher/*`):** Educator dashboard with KPI cards, today's live classrooms, `"Schedule New Class"` modal, Course Registrations & Demo Bookings, Class Timings, Teaching Documents Hub (`Upload`, `Send` to students/batches, `"View in Web"`), Homework & Grading, Attendance marking, Students Roster with Weekly Milestone editor (`Focus Topics`, `Practice Tasks`, `Home Support Tip`), Notices, and Read-Only Tuition view.
  - **Student (`/student/*`):** Navy welcome banner with next scheduled class, `"Documents Sent by Your Teacher"` (`"Web View Only · Downloads Disabled"` watermarked web PDF viewer), `"My Classes"` with viewer timezone chip and 30-minute pre-start join gating, `"Learning Progress & Materials"` (`Current Module` & circular progress indicator), Homework submissions, Attendance log, and Notices.
  - **Parent (`/parent/*`):** Read-only Guardian Portal (gated by `ENABLE_PARENT_PORTAL`) with multi-child topbar switcher, active student card, attendance/level/homework/tuition KPIs, `"Curriculum Milestone — What {student} is Learning This Week"` cards, and Official Tuition Receipt viewer.

---

## Local Development Setup

### Prerequisites

- Node.js `>= 22` (`v26.14.0` verified)
- npm `>= 10`

### Installation & Database Initialization

```bash
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

- Frontend dev server: `http://localhost:3000` (proxies `/api/*` to Express)
- Backend API server: `http://localhost:3001`
- Health check: `GET http://localhost:3001/api/health`
- Dev API Docs: `http://localhost:3001/api/docs` (OpenAPI YAML in [`docs/openapi.yaml`](docs/openapi.yaml))

### Seeded Development Accounts (`NODE_ENV=development` / `test` only)

| Role                                  | Email                          | Password            | Portal Route         |
| :------------------------------------ | :----------------------------- | :------------------ | :------------------- |
| **Admin** (`SUPER_ADMIN`)             | `admin@d2learning.in`          | `ChangeMeAdmin123!` | `/admin/dashboard`   |
| **Teacher**                           | `arun.teacher@d2learning.in`   | `Mentor@2026`       | `/teacher/dashboard` |
| **Teacher**                           | `sharma.teacher@d2learning.in` | `Mentor@2026`       | `/teacher/dashboard` |
| **Student**                           | `rohan.student@d2learning.in`  | `Student@2026`      | `/student/dashboard` |
| **Student**                           | `ananya.student@d2learning.in` | `Student@2026`      | `/student/dashboard` |
| **Parent** (linked to Rohan & Ananya) | `parent@d2learning.in`         | `Parent@2026`       | `/parent/dashboard`  |

> **Production Safety:** Setting `NODE_ENV=production` skips demo seeding and **refuses to start** if `ADMIN_PASSWORD` is still `ChangeMeAdmin123!` or JWT/cookie secrets use dev defaults.

---

## Terminology & Feature Configuration

All UI labels (course management titles, `"Courses for Students"` / `"Courses for Professionals"`, `"Focus Topics"`, `"Practice Tasks"`, `"Home Support Tip"`, Roll No prefix `D2L`, currency `₹`, timezone fallback `Asia/Calcutta`) are centralized in [`src/config/content.ts`](src/config/content.ts).

---

## Environment Variables (`.env`)

| Variable                                        | Description                                            | Default / Example       |
| :---------------------------------------------- | :----------------------------------------------------- | :---------------------- |
| `NODE_ENV`                                      | Runtime mode (`development` \| `production` \| `test`) | `development`           |
| `PORT`                                          | Express listen port                                    | `3001`                  |
| `APP_URL`                                       | Canonical frontend origin URL                          | `http://localhost:3000` |
| `CORS_ORIGIN`                                   | Allowed CORS origin                                    | `http://localhost:3000` |
| `DB_PATH`                                       | SQLite file path                                       | `./data/academy.db`     |
| `UPLOAD_DIR`                                    | Local upload storage path                              | `./uploads`             |
| `JWT_ACCESS_SECRET`                             | 32+ char signing secret for access tokens              | _(change in prod)_      |
| `JWT_REFRESH_SECRET`                            | 32+ char signing secret for refresh tokens             | _(change in prod)_      |
| `COOKIE_SECRET`                                 | Cookie signing secret (32+ chars)                      | _(change in prod)_      |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Initial seeded admin credentials                       | `admin@d2learning.in`   |
| `ENABLE_PARENT_PORTAL`                          | Enables `/parent/*` routes and `/api/v1/parent/*`      | `true`                  |

---

## Scripts

| Script               | Purpose                                                                     |
| :------------------- | :-------------------------------------------------------------------------- |
| `npm run dev`        | Run Vite client (`:3000`) + `tsx watch` Express server (`:3001`)            |
| `npm run lint`       | TypeScript typecheck (`tsc --noEmit`) + ESLint                              |
| `npm run format`     | Format codebase with Prettier                                               |
| `npm run build`      | Build production SPA (`dist/`) and bundled server (`dist-server/index.mjs`) |
| `npm start`          | Start production server serving `/api/*` and SPA fallback                   |
| `npm run db:migrate` | Run pending SQLite migrations (`server/db/migrations/`)                     |
| `npm run db:seed`    | Populate courses, programs, hero slides, documents, profiles & dev accounts |
| `npm run db:reset`   | Wipe local SQLite DB, re-run migrations and seed                            |
| `npm test`           | Run Vitest unit & API integration tests                                     |
| `npm run test:e2e`   | Run Playwright end-to-end tests (`tests/e2e/smoke.spec.ts`)                 |

---

## Architecture & Security Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Repository/service contracts & Firebase swap guide
- [`docs/SECURITY.md`](docs/SECURITY.md) — Auth, RBAC, CSRF, and Web Document Viewer threat model
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Engineering decisions log
