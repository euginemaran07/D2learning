# Security Architecture & Threat Model

D2 Learning Root Academy implements defense-in-depth authentication, authorization, CSRF protection, and audit logging across its Express REST API (`/api/v1/*`) and React portals.

---

## 1. Authentication & Session Management

- **Password Hashing:** User passwords are hashed with **Argon2id** via `argon2` using unique per-user salts.
- **Token Transport:** Access tokens (`d2_access`) and rotating refresh tokens (`d2_refresh`) are issued strictly inside **`httpOnly` cookies** (`SameSite=Lax`, `Secure` in production) and are never stored in `localStorage`.
- **Refresh Token Rotation & Reuse Detection:** Refresh tokens are SHA-256 hashed before persistence in SQLite (`refresh_tokens`). Presenting an already-rotated or revoked refresh token revokes the token family and logs an audit entry.
- **Brute-Force Protection:** Repeated failed logins increment `failed_login_count` and temporarily lock the account (`locked_until`), alongside IP-level rate limiting on `/api/v1/auth/*`.

---

## 2. CSRF, Headers & Input Validation

- **Double-Submit CSRF:** State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) verify the `X-CSRF-Token` request header against the `d2_csrf` cookie via timing-safe comparison.
- **Security Headers:** Helmet enforces `Content-Security-Policy` (permitting `blob:` workers for `pdfjs-dist` canvas rendering), `X-Content-Type-Options: nosniff`, and strict referrer policy.
- **Input Validation:** Every request body and query parameter is validated through shared Zod schemas (`shared/schemas/index.ts`) prior to touching repositories.

---

## 3. Role-Based Access Control (RBAC) & Object Ownership

- **Roles:** `admin`, `teacher`, `student`, `parent`.
- **Route Guards:** Every protected endpoint chains `authenticate` and `requireRole(...)`. Front-end portal routes are lazy-loaded per role and enforce matching roles client-side (server checks remain authoritative).
- **Object-Level Scoping:**
  - **Parents:** Read-only across `/api/v1/parent/overview`, `/api/v1/invoices`, and `/api/v1/invoices/:id/receipt`. The server verifies `parent_students` membership before returning any student summary or receipt; accessing an unlinked student returns `403 Forbidden`. All write routes reject `parent`.
  - **Teachers:** Can schedule sessions, mark attendance, manage teaching documents, and update weekly learning milestones only for their assigned courses/students (or as administrator). Fee management endpoints are read-only for teachers.
  - **Students:** Can view public/enrolled/assigned documents and submit their own coursework. Unassigned `selected`-visibility documents return `403`.
- **Feature Flags:** `ENABLE_PARENT_PORTAL` (default `true`) plus runtime admin toggle (`site_settings`) cleanly gates parent portal APIs and dashboard routes.

---

## 4. Web-Only Document Viewer (Honest Limitations)

Teaching worksheets and study guides marked `webViewOnly: true` are delivered through `GET /api/v1/documents/:id/view`:

1. **Inline Rendering:** Files stream with `Content-Disposition: inline` and `Cache-Control: no-store` into an in-browser **PDF.js canvas renderer** (`src/components/SecureDocumentViewer.tsx`) without exposing a download button.
2. **Dynamic Watermarking & Deterrence:** Pages render with a repeating diagonal viewer watermark (`{name} ({id}) · {timestamp}`), context-menu (`right-click`) suppression, and keyboard shortcut interception (`Ctrl/Cmd+S`, `Ctrl/Cmd+P`, `Ctrl/Cmd+U`).
3. **Server Audit Trail:** Every view inserts an immutable row into `document_views` recording `document_id`, `viewer_id`, `viewer_name`, `ip_address`, and timestamp, viewable by admins.

> **Important Limitation:** No web browser mechanism provides unbreakable DRM for HTML/canvas assets. Any authenticated user can inspect network responses, capture OS-level screenshots, or record the screen. These controls are designed specifically to **deter casual downloading/sharing and establish an audit trail**, not to replace OS-level DRM.

---

## 5. Production Hardening Checklist

- Set `NODE_ENV=production`. The server refuses to boot if `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, or `ADMIN_PASSWORD` remain at development defaults.
- Serve over HTTPS with reverse-proxy TLS termination so `Secure` cookies are enforced.
- Regularly back up the SQLite database directory (`DB_PATH`) and local uploads (`UPLOAD_DIR`).
