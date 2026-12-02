# System Architecture — D2 Learning Root Academy

## 1. High-Level Overview

D2 Learning Root Academy is a **single-deployable full-stack TypeScript application**:
- **Frontend (`src/`):** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 SPA with path-based routing (`react-router-dom`), TanStack Query (`@tanstack/react-query`), `react-hook-form`, and shared Zod validation schemas.
- **Backend (`server/`):** Express REST API under `/api/v1/*`, SQLite persistence (`better-sqlite3` in WAL mode), Argon2id password hashing, JWT + rotating refresh token cookies, and local file storage (`./uploads`).
- **Shared (`shared/`):** Framework-agnostic TypeScript domain types and Zod schemas imported by both `src/` and `server/` so request/response contracts never drift.

In **development**, Vite runs on `:5173` (or `:3000` via proxy) and proxies `/api/*` and `/uploads/*` to the Express server (or Express mounts alongside via `concurrently`). In **production**, `npm run build` compiles the client bundle into `dist/` and the Express server compiles/runs to serve both `/api/v1/*` and static assets from `dist/`, with a catch-all HTML fallback for client routes (`/courses/:slug`, `/admin/*`, `/teacher/*`, `/student/*`).

---

## 2. Folder Layout

```text
├── docs/
│   ├── AUDIT.md              # Phase 0 baseline audit
│   ├── ARCHITECTURE.md       # System & data layer design
│   ├── DECISIONS.md          # Architectural decision log
│   ├── PERFORMANCE.md        # Bundle analysis & Lighthouse benchmarks
│   └── openapi.yaml          # OpenAPI 3.1 specification for /api/v1
├── shared/
│   ├── types/                # Shared domain & DTO interfaces
│   └── schemas/              # Shared Zod validation schemas
├── server/
│   ├── index.ts              # Server bootstrap & graceful shutdown
│   ├── app.ts                # Express app factory (testable via Supertest)
│   ├── config/               # Zod-validated env config & constants
│   ├── db/
│   │   ├── connection.ts     # SQLite connection (WAL, foreign_keys=ON)
│   │   ├── migrate.ts        # Versioned SQL migration runner
│   │   ├── migrations/       # Numbered .sql migration files
│   │   └── seed.ts           # Admin + dev demo seed script
│   ├── repositories/
│   │   ├── interfaces/       # Repository contracts (Firebase-swappable)
│   │   └── sqlite/           # SQLite implementations via better-sqlite3
│   ├── services/
│   │   ├── interfaces/       # EmailService, StorageService, PaymentService
│   │   ├── impl/             # ConsoleEmailService, LocalStorageService, ManualPaymentService
│   │   └── ...               # Domain business logic services
│   ├── controllers/          # HTTP request/response adapters
│   ├── middleware/           # Auth, RBAC, CSRF, rate limit, upload, error handler
│   ├── routes/               # Express Router definitions under /api/v1
│   ├── validators/           # Request param/query/body Zod bindings
│   └── utils/                # Crypto, tokens, pagination, CSV export, logger
├── src/
│   ├── app/                  # Providers (QueryClient, Auth, Theme, Toast) & Router
│   ├── components/
│   │   ├── ui/               # Reusable design system primitives
│   │   └── ...               # Shared brand/layout widgets
│   ├── features/             # Feature modules (auth, courses, programs, resources, counseling, admin, teacher, student)
│   ├── layouts/              # PublicLayout & PortalLayout (sidebar + topbar)
│   ├── pages/                # Route-level public & portal pages (lazy-loaded)
│   └── lib/                  # Typed API client, CSRF helper, formatters
├── tests/                    # Vitest unit/API tests & Playwright E2E smoke tests
├── data/                     # Git-ignored SQLite database (./data/academy.db)
└── uploads/                  # Git-ignored uploaded course materials & submissions
```

---

## 3. Repository & Service Abstraction (Firebase-Ready Boundary)

**Hard constraint:** Zero Firebase SDK imports exist anywhere in the codebase.

Instead, all persistence and external side effects sit behind TypeScript interfaces:

1. **Repositories (`server/repositories/interfaces/`):**
   - `UserRepository`, `RefreshTokenRepository`, `PasswordResetRepository`
   - `CourseRepository`, `ProgramRepository`, `MentorRepository`
   - `BatchRepository`, `SessionRepository`, `EnrollmentRepository`, `AttendanceRepository`
   - `AssignmentRepository`, `SubmissionRepository`
   - `CounselingRepository`, `ResourceRepository`, `ResourceRequestRepository`
   - `ContactRepository`, `AnnouncementRepository`, `NotificationRepository`
   - `FaqRepository`, `SettingsRepository`, `AuditLogRepository`
   - Services depend **only** on repository interfaces injected via a composition root (`server/container.ts`). Swapping SQLite for Firestore/Firebase Admin requires implementing the interfaces in `server/repositories/firebase/` and switching the container wiring—routes, controllers, validators, and services remain untouched.

2. **External Services (`server/services/interfaces/`):**
   - `EmailService`: `sendPasswordReset(...)`, `sendVerificationEmail(...)`, `sendNotification(...)` → backed by `ConsoleEmailService` in dev.
   - `StorageService`: `saveFile(...)`, `getFileStream(...)`, `deleteFile(...)` → backed by `LocalStorageService` (`./uploads`) now; swappable to Firebase Storage / S3 later.
   - `PaymentService`: `createIntent(...)`, `verifyPayment(...)`, `markManualStatus(...)` → backed by `ManualPaymentService` tracking `pending | paid | waived | refunded` until a gateway is integrated.

---

## 4. Database Schema (SQLite)

SQLite runs with `PRAGMA journal_mode = WAL;`, `PRAGMA foreign_keys = ON;`, and `PRAGMA busy_timeout = 5000;`.

Core tables (created in `server/db/migrations/001_initial.sql`):
- `users` (`id`, `name`, `email`, `password_hash`, `role`, `phone`, `track`, `bio`, `avatar_initials`, `is_active`, `email_verified`, `verification_token`, `failed_login_attempts`, `locked_until`, `created_at`, `updated_at`)
- `refresh_tokens` (`id`, `user_id`, `token_hash`, `family_id`, `expires_at`, `revoked_at`, `replaced_by_id`, `created_at`)
- `password_reset_tokens` (`id`, `user_id`, `token_hash`, `expires_at`, `used_at`, `created_at`)
- `courses` (`id`, `slug`, `title`, `description`, `category`, `level`, `instructor_id`, `instructor_name`, `instructor_initials`, `instructor_role`, `duration_label`, `duration_bucket`, `lessons_label`, `price_inr`, `original_price_inr`, `is_free`, `is_new`, `rating`, `review_count`, `popularity_rank`, `image_url`, `syllabus_json`, `outcomes_json`, `status`, `created_at`, `updated_at`)
- `programs` (`id`, `slug`, `badge`, `level_tag`, `title`, `summary`, `duration`, `level`, `curriculum_summary`, `footer_note`, `category_filter`, `image_url`, `accent_theme`, `wide_card`, `milestones_json`, `deliverables_json`, `status`, `created_at`, `updated_at`)
- `mentors` (`id`, `user_id`, `name`, `initials`, `badge`, `role`, `bio`, `core_skills`, `experience_years`, `students_mentored`, `office_hours`, `accent_tone`, `featured`, `created_at`, `updated_at`)
- `batches` (`id`, `course_id`, `name`, `schedule_label`, `teacher_id`, `start_date`, `end_date`, `capacity`, `status`, `created_at`)
- `sessions` (`id`, `batch_id`, `course_id`, `title`, `session_date`, `duration_minutes`, `meeting_url`, `notes`, `created_at`)
- `enrollments` (`id`, `user_id`, `course_id`, `batch_id`, `applicant_name`, `applicant_email`, `status`, `payment_status`, `progress_percent`, `reviewer_notes`, `created_at`, `updated_at`)
- `attendance` (`id`, `session_id`, `student_id`, `status`, `marked_by`, `marked_at`)
- `assignments` (`id`, `course_id`, `batch_id`, `teacher_id`, `title`, `description`, `due_date`, `max_points`, `created_at`)
- `submissions` (`id`, `assignment_id`, `student_id`, `content_text`, `file_id`, `status`, `score`, `feedback`, `graded_by`, `submitted_at`, `graded_at`)
- `counseling_requests` (`id`, `student_id`, `counselor_id`, `full_name`, `phone`, `email`, `track`, `topic`, `preferred_slot`, `status`, `notes`, `created_at`, `updated_at`)
- `resources` (`id`, `slug`, `title`, `summary`, `domain`, `category`, `format`, `format_label`, `visibility`, `course_id`, `file_id`, `preview_sections_json`, `code_snippet`, `rating`, `downloads_count`, `accent_color`, `created_at`, `updated_at`)
- `resource_requests` (`id`, `user_id`, `topic`, `preferred_format`, `notes`, `status`, `admin_notes`, `created_at`)
- `contact_messages` (`id`, `full_name`, `email`, `phone`, `subject`, `message`, `whatsapp_consent`, `status`, `reply_notes`, `created_at`, `updated_at`)
- `announcements` (`id`, `author_id`, `title`, `body`, `target_role`, `course_id`, `created_at`)
- `notifications` (`id`, `user_id`, `title`, `body`, `link`, `is_read`, `created_at`)
- `files` (`id`, `original_name`, `stored_name`, `mime_type`, `size_bytes`, `visibility`, `course_id`, `uploaded_by`, `created_at`)
- `faqs` (`id`, `question`, `answer`, `sort_order`, `is_published`, `created_at`)
- `site_settings` (`key`, `value_json`, `updated_at`)
- `audit_logs` (`id`, `actor_id`, `action`, `entity_type`, `entity_id`, `metadata_json`, `ip_address`, `created_at`)

All foreign keys and common filter columns (`email`, `role`, `slug`, `status`, `course_id`, `user_id`, `batch_id`) have explicit SQL indexes.

---

## 5. API Conventions & Auth Security

- **Base Path:** `/api/v1`
- **Error Envelope:** Every error returns `{ error: { code: string, message: string, details?: unknown } }`.
- **Pagination Envelope:** List endpoints return `{ data: T[], meta: { page, limit, total, totalPages } }`.
- **Authentication:**
  - `access_token` (15m JWT) + `refresh_token` (7d opaque random token, SHA-256 hashed in DB) stored in `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookies.
  - Refresh rotation invalidates the used token and revokes the entire token family if reuse is detected.
  - Double-submit CSRF cookie (`csrf_token` readable cookie matched against `X-CSRF-Token` header) on all state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`), exempting only initial unauthenticated auth bootstrap endpoints where appropriate or issuing a CSRF token via `/api/v1/auth/csrf` and on auth responses.
- **Object-Level Authorization:**
  - `admin` has global access.
  - `teacher` may only manage courses/batches/sessions/assignments/attendance/counseling assigned to them.
  - `student` may only view/modify their own enrollments, submissions, counseling requests, notifications, and profile.
