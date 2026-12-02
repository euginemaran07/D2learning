# Antigravity Prompt: D2 Learning Root Academy — Full Backend, Role Portals, Redesign, Performance & Cleanup

You are a senior full-stack engineer. Work inside the existing repo (React 19 + TypeScript + Vite 8 + Tailwind v4, hash-routed SPA, hard-coded data in `src/data/academyData.ts`, large `src/components/Modals.tsx`, `design/*.html` mockups, an Express + `@google/genai` setup left over from AI Studio). Turn it into a production-quality, full-stack academy platform.

**Hard constraint: DO NOT use or install Firebase (or any Google backend service) anywhere.** Firebase will be added later, so build the data layer so it can be swapped in with minimal change (see "Architecture").

Work in phases. After each phase: run `npm run lint` (tsc) and `npm run build`, fix errors, and commit with a clear message. Do not move to the next phase while the build is red. Ask me only if something is truly blocking; otherwise make a sensible decision and note it in `docs/DECISIONS.md`.

---

## 0. Audit first (no code changes yet)
- Read every file in `src/`, `design/`, and the config files.
- Write `docs/AUDIT.md`: what exists, what is fake/hard-coded (login, counseling, resource requests, contact form, downloads), dead code, unused dependencies, duplicated logic, accessibility and performance problems.
- Then proceed through the phases below.

## 1. Architecture (decide and document in `docs/ARCHITECTURE.md`)
- **Monorepo-lite, single deployable domain:** Express server (TypeScript, run with `tsx` in dev, compiled in prod) serves `/api/*` and the built SPA. All non-API routes fall back to `index.html` so `/admin`, `/teacher`, `/student` work on refresh.
- **Folder layout:**
  - `server/` — `index.ts`, `config/`, `routes/`, `controllers/`, `services/`, `repositories/`, `middleware/`, `validators/`, `db/` (schema, migrations, seed), `utils/`
  - `src/` — `app/` (providers, router), `features/<feature>/` (components, hooks, api), `components/ui/`, `layouts/`, `pages/`, `lib/`
  - `shared/` — types and zod schemas shared by client and server
- **Database for now:** SQLite via `better-sqlite3` (file at `./data/academy.db`, git-ignored) with versioned SQL migrations and a seed script. Use a **repository pattern**: services only talk to repository interfaces (`UserRepository`, `CourseRepository`, …). SQLite is one implementation; a Firebase implementation can be added later without touching services or routes.
- **Validation:** zod on every request body/query/params; return consistent error shape `{ error: { code, message, details? } }`.
- **Config:** typed env loader (zod) with `.env.example` fully documented. No secrets in code.
- Remove the Gemini dependency and AI Studio leftovers unless a feature actually uses them. If kept, the API key must only be used server-side.

## 2. Authentication & authorization
- Email + password login. Hash with `argon2` (or bcrypt cost ≥ 12). Never store or log plaintext.
- Sessions: short-lived JWT access token + rotating refresh token, both in **httpOnly, Secure, SameSite=Lax cookies**. Refresh-token rotation with reuse detection; logout invalidates the refresh token.
- Roles: `admin`, `teacher`, `student`. RBAC middleware `requireRole(...)` on every protected endpoint; teachers may only touch their own courses/students, students only their own data (enforce object-level checks, not just role checks).
- Flows: register (student self-signup, email verification token stub), login, logout, refresh, forgot/reset password (token-based; log the reset link to the server console in dev, behind an `EmailService` interface so a real provider can be plugged in), change password, profile update.
- Security hardening: `helmet`, strict CORS, CSRF protection for cookie auth (double-submit token), rate limiting (stricter on auth routes), account lockout/backoff after repeated failures, input sanitization, request size limits, audit log table for sensitive actions (login, role change, deletions).
- Seed one admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars on first run (refuse to start in production with the default password). Seed demo teachers/students only when `NODE_ENV=development`.

## 3. Routing & role portals (same domain)
Replace hash routing with **React Router (path-based)**.
- Public: `/`, `/courses`, `/courses/:slug`, `/programs`, `/resources`, `/about`, `/contact`, `/login`, `/register`, `/forgot-password`, `/reset-password/:token`
- `/admin/*` → Admin portal. Not logged in → redirect to `/login?next=/admin`. Logged in with wrong role → friendly 403 page. Same for `/teacher/*` (teacher + admin) and `/student/*` (student).
- After login, redirect by role to `/admin`, `/teacher`, or `/student` (or the `next` param if allowed for that role).
- Lazy-load each portal as its own chunk so public visitors never download portal code.
- Portals use their own layout (sidebar + topbar, responsive, collapsible on mobile), with breadcrumbs, empty states, loading skeletons, and error boundaries.

### Admin portal (`/admin`)
- Dashboard: counts (students, teachers, active courses, pending enrollments, open counseling requests, unread messages), recent activity, simple charts.
- Users: list/search/filter/paginate, create, edit, deactivate, change role, reset password, view audit trail.
- Courses & Programs: full CRUD (title, slug, category, level, duration, price, syllabus, outcomes, thumbnail, status draft/published), assign teachers, manage batches.
- Mentors: CRUD.
- Enrollments: review, approve/reject, manual enroll, payment status field (no payment gateway yet — design it behind a `PaymentService` interface).
- Counseling: all requests, assign counselor, change status (new → scheduled → completed → cancelled), notes, calendar/list view.
- Resources: CRUD + file upload, visibility (public / enrolled only), resource requests inbox.
- Contact messages inbox: read/unread, reply notes, archive.
- Announcements: create for everyone / role / specific course.
- Site content: editable FAQs, homepage highlights, contact info.
- Settings: academy profile, working hours, counseling slot rules.
- CSV export for users, enrollments, and counseling.

### Teacher portal (`/teacher`)
- Dashboard: my courses, upcoming sessions, pending submissions.
- My courses: roster, attendance (mark per session), materials upload, announcements to a course.
- Assignments: create, set due date, view submissions, grade with feedback.
- Counseling/mentoring sessions assigned to me: accept, reschedule, add notes.
- Profile and availability.

### Student portal (`/student`)
- Dashboard: enrolled courses with progress, upcoming sessions, deadlines, announcements.
- Browse and enroll in courses (creates a pending enrollment).
- Course page: materials, assignments (submit text/file), grades, attendance record.
- Book counseling: pick topic, preferred slot (respecting admin slot rules), see status, cancel/reschedule.
- Resource library (public + enrolled) and resource requests.
- Profile, change password, notification list.

## 4. API (REST, versioned under `/api/v1`)
Design and implement endpoints for: auth, users, courses, programs, mentors, enrollments, batches/sessions, attendance, assignments & submissions, counseling requests & slots, resources & resource requests, contact messages, announcements, notifications, FAQs, site settings, file uploads, dashboard stats.
- Pagination (`page`, `limit`), sorting, and filtering on all list endpoints.
- File uploads via `multer` to `./uploads` (git-ignored) with type/size limits, random filenames, and authenticated download for private files; put storage behind a `StorageService` interface for a later cloud swap.
- Generate OpenAPI docs (`docs/openapi.yaml` or Swagger UI at `/api/docs` in dev only).
- Replace every fake handler in the frontend (login modal, counseling modal, resource request modal, contact form, downloads via `triggerTextDownload`) with real API calls.

## 5. Frontend rebuild & redesign
- Keep the brand (logo in `src/assets/images`, colors and tone from the `design/` mockups), but **redesign it with your own strong, distinctive visual direction**: confident typography pairing, consistent spacing scale, a defined color system with dark mode, refined cards/forms/tables, meaningful motion (via `motion`, respecting `prefers-reduced-motion`), and polished empty/loading/error states. Avoid generic template looks.
- Build a small design system in `src/components/ui/`: Button, Input, Select, Textarea, Modal/Dialog, Drawer, Table (sortable, paginated), Tabs, Badge, Toast, Skeleton, Avatar, Dropdown, Pagination, FormField with inline errors.
- Fully responsive (mobile-first, test 360px → 1440px), keyboard-accessible, WCAG AA contrast, proper labels/ARIA, visible focus states, semantic landmarks.
- Data fetching with TanStack Query (caching, retries, optimistic updates where sensible). Forms with react-hook-form + the shared zod schemas.
- Break up `Modals.tsx` (1,300+ lines) into one small component per modal, then replace modals with routes or the shared Dialog where appropriate.
- Move data out of `academyData.ts` into the database (via seed) and the API. Keep only minimal static fallbacks.
- SEO basics for public pages: titles/meta per route, Open Graph tags, sitemap, robots, semantic headings.

## 6. Performance
- Route-level and portal-level code splitting with `React.lazy`/`Suspense`; analyze with `rollup-plugin-visualizer` and report before/after bundle sizes in `docs/PERFORMANCE.md`.
- Images: convert to WebP/AVIF, correct `width`/`height`, `loading="lazy"` and `decoding="async"` below the fold, responsive `srcset`, preload the hero image only.
- Fonts: self-host, subset, `font-display: swap`, preload the critical weight.
- Server: `compression`, long-term `Cache-Control` for hashed assets, ETags, short cache for HTML, gzip/brotli static assets.
- Database: indexes on all foreign keys and common filters, no N+1 queries, pagination everywhere, WAL mode for SQLite.
- React: memoize only where profiling shows a win, virtualize long lists, avoid unnecessary re-renders from context.
- Target Lighthouse (mobile) ≥ 90 for Performance, ≥ 95 for Accessibility/Best Practices/SEO on the home and courses pages. Report actual scores.

## 7. Code cleanup & quality
- Rename package from `react-example` to `d2-learning-academy`; remove unused dependencies and files (e.g., unused WhatsApp image in `public/`, dead components, leftover AI Studio config).
- TypeScript `strict: true` with no `any` unless justified; path aliases; consistent naming.
- ESLint + Prettier + `lint-staged` + `husky` pre-commit.
- Tests: Vitest for services/validators/utilities, Supertest for API (auth, RBAC, object-level access), and Playwright smoke tests for login → role redirect → one key action per role.
- Scripts: `dev` (client + server together), `build`, `start`, `lint`, `test`, `db:migrate`, `db:seed`, `db:reset`.
- Write a real `README.md`: overview, setup, env vars, scripts, folder structure, default admin setup, how roles/routes work, deployment steps (Node host or Docker), and a "Switching to Firebase later" section describing which repository/service implementations to replace.
- Add a `Dockerfile` and `.dockerignore`.

## 8. Definition of done
- `npm install && npm run db:migrate && npm run db:seed && npm run dev` works from a clean clone.
- Visiting `/admin`, `/teacher`, `/student` while logged out sends me to login; after login I land on the correct portal; wrong-role access shows 403; refreshing any route works.
- Every form in the app persists to the database; nothing is mocked.
- Admin can create a course and a teacher, a student can enroll and book counseling, the teacher can mark attendance and grade an assignment, and the admin sees all of it.
- Build, lint, and tests all pass. Docs (`README`, `ARCHITECTURE`, `DECISIONS`, `PERFORMANCE`, `openapi`) are present.
- No Firebase imports anywhere.

When finished, give me a summary of what you built, how to run it, the seeded login credentials for development, and a list of anything you deliberately left for later (e.g., payments, real email provider, Firebase).
