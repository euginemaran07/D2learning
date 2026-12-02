# Engineering Decisions Log — D2 Learning Root Academy

## D1. SQLite Driver Version (`better-sqlite3@12.11.1` on Node v26)
- **Context:** The environment runs Node `v26.14.0` (Module ABI `147`) without `gcc`/`g++`/`make` installed. `better-sqlite3@13.x` does not currently ship prebuilt Linux binaries on GitHub Releases, whereas `better-sqlite3@12.11.1` / `12.12.0` ships prebuilt `node-v147-linux-x64` binaries.
- **Decision:** Pin `better-sqlite3@^12.11.1` so clean clones on Node 22/24/26 work via prebuilt binaries without requiring a C++ compiler toolchain.

## D2. Password Hashing (`argon2`)
- **Context:** Prompt allows `argon2` or `bcrypt` (cost >= 12).
- **Decision:** Use `argon2` (`argon2id` variant) with OWASP-recommended parameters; prebuilt N-API binaries verified on Node `v26.14.0`.

## D3. Removing AI Studio / Gemini Leftovers
- **Context:** Audit showed `@google/genai`, `GEMINI_API_KEY`, `metadata.json`, `public/assets/aistudio/WhatsApp_Image...jpeg`, and `bun.lock` were unused AI Studio artifacts.
- **Decision:** Remove `@google/genai` and unused AI Studio files in Phase 7 cleanup (and stop exposing `GEMINI_API_KEY` in `.env.example`), keeping the codebase clean and free of unused third-party AI SDKs.

## D4. Single-Port Production & Dual-Process Dev Setup
- **Context:** Dev needs fast Vite HMR while keeping `/api/v1/*` and `/uploads/*` same-origin for `httpOnly` cookie authentication and CSRF cookies.
- **Decision:** Run Express on `PORT` (default `3001` in dev, `3000` in prod) and Vite dev server on `3000` proxying `/api` and `/uploads` to `http://localhost:3001`. In production (`npm run build && npm start`), Express serves both `/api/v1/*` and `dist/` on a single port (`3000`).

## D5. Double-Submit CSRF Protection
- **Context:** Access and refresh tokens live in `httpOnly` cookies (`SameSite=Lax`), so mutating API routes should also guard against cross-site request forgery.
- **Decision:** Issue a cryptographically random `d2_csrf` cookie (readable by same-origin JS) via `GET /api/v1/auth/csrf` and on login/register/refresh, and require matching `X-CSRF-Token` headers on all state-changing `/api/v1/*` routes (with header check skipped only for `GET`/`HEAD`/`OPTIONS`).

## D6. OpenAPI Documentation Serving
- **Context:** Avoid bloated `swagger-ui-dist` npm bundle downloads while providing interactive `/api/docs` in development and a complete `docs/openapi.yaml`.
- **Decision:** Author `docs/openapi.yaml` (OpenAPI 3.1) and serve it in development at `/api/docs/openapi.yaml` alongside a lightweight HTML viewer at `/api/docs` (in `NODE_ENV=development` only).

## D7. Dev Port & Default Credentials
- **Decision:** `.env.example` documents `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET`, `DB_PATH`, `UPLOAD_DIR`, and `APP_URL`. Production startup (`NODE_ENV=production`) explicitly refuses to boot if `ADMIN_PASSWORD` or JWT secrets use insecure defaults.
