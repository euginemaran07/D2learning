# Codebase & Design Audit — D2 Learning Root Academy

**Audit Date:** 2026-12-02  
**Baseline Package:** `react-example@0.0.0` (React 19 + TypeScript + Vite 8 + Tailwind CSS v4)

---

## 1. What Currently Exists

### Repository Structure
- **Client SPA (`src/`):**
  - `src/main.tsx` + `src/App.tsx`: Hash-routed SPA (`#/`, `#/courses`, `#/programs`, `#/resources`, `#/about`, `#/contact`) managing all page transitions, 10 modal states, user session state, enrollment IDs, and toast notifications in a single root component.
  - `src/pages/`: 6 static public pages (`HomePage.tsx`, `CoursesPage.tsx`, `ProgramsPage.tsx`, `ResourcesPage.tsx`, `AboutPage.tsx`, `ContactPage.tsx`).
  - `src/components/`: `Navbar.tsx`, `Footer.tsx`, `AdvisoryBanner.tsx`, `BrandLogo.tsx`, `ResilientImage.tsx`, and a monolithic `Modals.tsx` (1,338 lines).
  - `src/data/academyData.ts`: 951 lines of hard-coded static arrays (`HOME_PROGRAMS_SUMMARY`, `COURSES_DATA`, `PROGRAMS_DATA`, `RESOURCES_DATA`, `MENTORS_DATA`, `FAQS_DATA`, `IMAGES`).
  - `src/types.ts`: Client-only TypeScript interfaces.
- **Design Mockups (`design/`):**
  - 6 standalone static HTML prototypes (`D2_Learning_Root_Academy_Homepage.html`, `D2_Learning_Root_Academy_-_Courses_Discovery.html`, `D2_Learning_Root_Academy_-_Learning_Programs.html`, `D2_Learning_Root_Academy_-_Learning_Resources.html`, `D2_Learning_Root_Academy_-_About_Us.html`, `D2_Learning_Root_Academy_-_Contact_Us.html`) using Tailwind CDN v3, Font Awesome CDN, and Google `lh3.googleusercontent.com` hotlinked images, plus `design/prompt.txt`.
- **Assets (`public/` & `src/assets/`):**
  - `src/assets/images/`: 6 large JPEG photos (783 KB – 922 KB each) + `d2_logo_full.png` (473 KB) + `d2_logo_icon.png` (339 KB), totaling ~5.9 MB.
  - `public/assets/d2-logo-icon.png` (339 KB duplicate of `src/assets/images/d2_logo_icon.png`).
  - `public/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.26.37_PM_03f93e7b.jpeg` (84 KB unused AI Studio leftover).
- **Config & AI Studio Leftovers:**
  - `metadata.json` (`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`), `.env.example` (`GEMINI_API_KEY`, `APP_URL`), `bun.lock` (0 bytes), `vite.config.ts` (`DISABLE_HMR` and `copy-unbundled-src-assets` plugin).

---

## 2. Fake, Mocked, and Non-Persistent Behavior

1. **Authentication (`LoginModal` in `src/components/Modals.tsx`):**
   - No password field, no credential verification, no backend session, no roles (`admin`/`teacher`/`student`).
   - Submitting any name + email calls `onLogin(...)` and stores `{ name, email, track }` in React state (`App.tsx`); lost on page refresh.
2. **Course Enrollment (`CourseModal` in `src/components/Modals.tsx`):**
   - Collects name, email, and a hard-coded batch dropdown (`Weekend Live Cohort`, etc.) and appends `course.id` to React `enrolledCourseIds` state only. No persistence, no capacity/batch tracking, no approval workflow.
3. **Counseling Booking (`CounselingModal` in `src/components/Modals.tsx`):**
   - Hard-coded 4 static slot strings (`Today · 6:30 PM IST`, etc.). Submitting sets local `submitted = true` and displays a confirmation toast without saving to any database or checking slot availability.
4. **Custom Resource Request (`ResourceRequestModal` in `src/components/Modals.tsx`):**
   - Submitting calls `onSubmitted(topic)` and shows a toast; topic/format/notes are discarded.
5. **Contact Form (`ContactPage.tsx`):**
   - Client-side validation only; `handleSubmit` stores summary in local component state (`submittedData`) and triggers a toast. Messages are never persisted or delivered to admins.
6. **File & Syllabus Downloads (`triggerTextDownload` in `src/components/Modals.tsx`, used across `App.tsx`, `CoursesPage.tsx`, `ProgramsPage.tsx`, `ResourcesPage.tsx`):**
   - Generates plain `.txt` files client-side via `Blob` + `URL.createObjectURL` even when buttons claim `"Download Syllabus PDF"` (`CoursesPage.tsx`, `ProgramsPage.tsx`). No real file upload/download or download counter increment.
7. **Footer & Social Links (`Footer.tsx`, `Navbar.tsx`, `ContactPage.tsx`):**
   - Social links (`YouTube`, `Instagram`, `LinkedIn`, `Discord`, `GitHub`) and legal links (`Privacy Policy`, `Terms of Service`, `Honor Code`, `Refund Policy`) either redirect to internal pages or show generic toast messages.
8. **Hard-Coded Counts & Stats:**
   - Sidebar category/level counts in `CoursesPage.tsx` (`count: 28`, `42`, etc.) do not match actual `COURSES_DATA` length (9 items).
   - Header/Hero metrics (`5,000+ Active Learners`, `100+ Structured Courses`, `450+ Verified Guides`, `November 2026`) are hard-coded literals rather than computed or configurable via settings.

---

## 3. Dead Code, Unused Dependencies, and Leftovers

- **Unused NPM dependencies (`package.json`):**
  - `@google/genai` (AI Studio leftover; no Gemini feature exists in the app)
  - `express`, `@types/express`, `dotenv`, `tsx`, `esbuild`, `autoprefixer` (currently unused because there is no `server/` yet)
  - `motion` (installed but never imported anywhere in `src/`)
- **Dead/unused props & files:**
  - `AdvisoryBannerProps.onNavigate` (`src/components/AdvisoryBanner.tsx:11`) is declared in the interface and never used.
  - `public/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.26.37_PM_03f93e7b.jpeg` is completely unreferenced.
  - `public/assets/d2-logo-icon.png` duplicates `src/assets/images/d2_logo_icon.png` (only referenced in `index.html` favicon).
  - `bun.lock` is an empty 0-byte file while `package-lock.json` is the real lockfile.
  - `metadata.json` (`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`) is an AI Studio artifact.
  - `vite.config.ts` `copy-unbundled-src-assets` plugin only exists because `academyData.ts` references `/src/assets/images/...` as raw strings instead of ES imports.
  - `package.json` `"name": "react-example"` and `clean` script referencing non-existent `server.js`.
- **Inconsistent `README.md`:** Starts with whitespace/null bytes before `# D2learning` and has no documentation.

---

## 4. Duplicated Logic & Structural Issues

1. **Monolithic `src/components/Modals.tsx` (1,338 lines):**
   - Contains 10 unrelated modal components plus `triggerTextDownload`.
   - Every modal re-implements the same backdrop overlay (`fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs...`), close button, click-outside-to-close handler, and card wrapper.
2. **Duplicated Pagination & Filtering Patterns:**
   - `CoursesPage.tsx` and `ResourcesPage.tsx` each implement independent pagination UI (`ChevronLeft`, page numbers, `ChevronRight`, `PAGE_SIZE = 6`, `safePage`) and search/sort state without shared components or URL query sync.
3. **Duplicated Stats Ribbon:**
   - `HomePage.tsx` (`5,000+`, `50+`, `100+`, `95%`) and `AboutPage.tsx` duplicate the exact 4-column dark green stats banner with slightly different markup.
4. **Duplicated SVG Social Icons:**
   - `Navbar.tsx` and `Footer.tsx` both inline the exact same large YouTube, Instagram, and LinkedIn SVG `<path>` elements.
5. **Routing Limitations:**
   - Hash routing (`window.location.hash`) prevents SSR/deep-link SEO, lacks `/courses/:slug`, lacks protected portal routes (`/admin`, `/teacher`, `/student`), and has no 403/404 handling.
6. **TypeScript Configuration (`tsconfig.json`):**
   - `strict: true` is missing, allowing implicit `any` and unsafe null dereferences (`document.getElementById('root')!`).

---

## 5. Accessibility (a11y) Problems

1. **Modals lack keyboard & ARIA dialog semantics (`Modals.tsx`):**
   - No `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` key handler, focus trap, or focus restoration on close.
   - Backdrop `<div onClick={onClose}>` is clickable without keyboard support.
2. **Clickable non-interactive `<div>` (`HomePage.tsx:243-247`):**
   - Program summary cards use `<div onClick={...}>` with no `role="button"`, `tabIndex={0}`, or `onKeyDown` handler, making them unreachable via keyboard navigation.
3. **Missing form labels & error associations:**
   - `CourseModal` (`Modals.tsx:372-398`) uses placeholders without `<label>` elements (`select` also lacks `aria-label`).
   - `CounselingModal`, `LoginModal`, and `ResourceRequestModal` `<label>` tags do not use `htmlFor`/`id` bindings.
   - `ContactPage.tsx` shows a top-level error string rather than per-field `aria-invalid` / `aria-describedby` inline errors.
4. **Heading hierarchy gaps:**
   - `CoursesPage.tsx` jumps from `<h2>` to `<h4>` in sidebar (`Unsure which course?`); `ResourcesPage.tsx` jumps from `<h2>` to `<h3>`/`<h4>`; `Footer.tsx` uses `<h4>` without a preceding `<h2>`/`<h3>` inside `<footer>`.
5. **No skip-to-content link & missing `<main>` landmark on several pages:**
   - `HomePage.tsx`, `ProgramsPage.tsx`, and `AboutPage.tsx` do not wrap primary content in a `<main>` landmark (`Navbar` uses `<header>`, `Footer` uses `<footer>`, but `App.tsx` wraps pages in a plain `<div>`).
6. **Contrast & text sizes:**
   - Multiple `text-[10px]` / `text-[11px]` labels with `text-slate-400` or `text-emerald-200/60` risk failing WCAG AA 4.5:1 contrast.
7. **Watermark & background noise:**
   - `HomePage.tsx` renders `d2_logo_full.png` (`473 KB`) as a `fixed inset-0` overlay (`opacity-[0.08]`) across the entire viewport, adding unnecessary paint/compositing overhead.

---

## 6. Performance Problems

1. **Unoptimized Images (~5.9 MB in `src/assets/images/`):**
   - 6 hero/card JPEGs are 783 KB – 922 KB each; PNG logos are 339 KB – 473 KB.
   - Served unresized as original `.jpg`/`.png` without WebP/AVIF conversion, responsive `srcset`, or explicit `width`/`height` attributes (causing CLS).
   - No `loading="lazy"` or `decoding="async"` on below-the-fold images; no `<link rel="preload">` for the LCP hero image.
   - `ResilientImage.tsx` renders bare `<img>` without dimensions.
2. **Render-Blocking External Google Fonts (`index.html:19-24`):**
   - Loads `DM Sans`, `JetBrains Mono`, and `Plus Jakarta Sans` from `fonts.googleapis.com` at runtime instead of self-hosted subsetted WOFF2 files with `font-display: swap`.
3. **Zero Code Splitting:**
   - All 6 pages and all 10 modals (plus entire `academyData.ts`) are eagerly imported in `App.tsx` into a single JS bundle.
4. **No Server Optimization Layer:**
   - No HTTP `compression` (gzip/brotli), no immutable `Cache-Control` headers for hashed assets, no ETag handling, and no database/API pagination.
