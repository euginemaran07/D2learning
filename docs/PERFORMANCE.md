# Performance, Asset Optimization & SEO Report

**Measured on:** D2 Learning Root Academy production build (`NODE_ENV=production node dist-server/index.mjs`) using Vite 8 (`rolldown`), `rollup-plugin-visualizer`, and Google Chrome `158.0.8127.88` + Lighthouse.

---

## 1. Bundle Size Analysis (Before vs After)

Treemap visualizer output is generated via `ANALYZE=true npm run build` into [`docs/bundle-stats.html`](bundle-stats.html).

| Asset / Chunk | Phase 0 Baseline | Phase 3/5 Unsplit Rebuild | Phase 6 Final Split | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **App Entry (`index-*.js`)** | `422.12 kB` (monolithic SPA) | `865.06 kB` (`258.39 kB` gzip) | **`87.41 kB` (`20.48 kB` gzip)** | Entry code slashed by splitting portals, public sub-routes, modals, and vendor libraries |
| **React + Router Vendor (`vendor-react-*.js`)** | *(inside `index.js`)* | *(inside `index.js`)* | `444.08 kB` (`136.68 kB` gzip) | React 19, React DOM, React Router v7 cached with 1-year `immutable` headers |
| **TanStack Query (`vendor-query-*.js`)** | — | *(inside `index.js`)* | `56.53 kB` (`17.47 kB` gzip) | Dedicated long-term cached vendor chunk |
| **Forms & Zod (`schemas-*.js`)** | — | *(inside `index.js`)* | `131.09 kB` (`39.18 kB` gzip) | Excluded from landing page `modulePreload`; downloaded only on form routes/modals |
| **Admin Portal (`AdminPortalPage-*.js`)** | — | `100.08 kB` (`16.92 kB` gzip) | `100.30 kB` (`17.01 kB` gzip) | Lazy-loaded; never downloaded by public visitors or non-admin roles |
| **Teacher Portal (`TeacherPortalPage-*.js`)** | — | `38.03 kB` (`7.74 kB` gzip) | `38.23 kB` (`7.79 kB` gzip) | Lazy-loaded route chunk |
| **Student Portal (`StudentPortalPage-*.js`)** | — | `37.78 kB` (`7.47 kB` gzip) | `38.01 kB` (`7.55 kB` gzip) | Lazy-loaded route chunk |
| **Stylesheet (`index-*.css`)** | `110.10 kB` | `130.47 kB` (`18.25 kB` gzip) | `130.75 kB` (`18.30 kB` gzip) | Tailwind v4 purged CSS + self-hosted `@font-face` rules |

---

## 2. Image, Font & Caching Optimizations

1. **Images (`public/media/`):**
   - Converted all multi-megabyte source JPG/PNGs (~5.9 MB raw in `src/assets/images/`) into responsive `-640w.webp` and `-1024w.webp` variants (~35–95 KB per image) plus `d2_logo_icon-96.webp` (`4.8 KB`).
   - Added explicit `width` / `height`, `srcSet` + `sizes`, `loading="lazy"` on below-the-fold cards, and `priority` (`loading="eager"`, `decoding="sync"`, `fetchPriority="high"`) on hero LCP images across Home, Courses, Programs, and Resources.
   - Preloaded the hero image in `index.html` with `imagesrcset` and `imagesizes` for immediate discovery.
   - Deleted duplicated AI Studio / legacy raw images from `public/assets/`.
2. **Self-Hosted Fonts (`public/fonts/`):**
   - Replaced Google Fonts network requests (elimination of third-party DNS/TLS roundtrips) with local WOFF2 subsets (`plus-jakarta-sans.woff2`, `fraunces.woff2`, `jetbrains-mono.woff2`) and `font-display: swap`.
3. **HTTP Compression & Caching (`server/app.ts`):**
   - Enabled `compression()` middleware on Express responses.
   - Set `Cache-Control: public, max-age=31536000, immutable` on `/assets/`, `/media/`, and `/fonts/`, and `no-cache, max-age=0, must-revalidate` on HTML documents.
4. **Zero-Error Anonymous Session Check & Deferred Modals:**
   - Added `GET /api/v1/auth/session` returning `200 { user: null }` for anonymous visitors, eliminating HTTP `401` browser console noise and wasted `/auth/refresh` roundtrips on public visits.
   - Lazy-loaded `SearchDialog`, `CounselingDialog`, `IntroDialog`, and `CampusMapDialog` inside `PublicLayout` so dialog code and Zod form schemas are fetched only when opened.
5. **SEO Assets:**
   - Route-specific `<title>`, `<meta name="description">`, Open Graph metadata (`PageMeta`), semantic headings, `public/robots.txt`, and `public/sitemap.xml`.

---

## 3. Observed Lighthouse Audit Results

Audited with `/usr/bin/google-chrome` (Lighthouse container `benchmarkIndex: 972`):

### Mobile Preset (Simulated Slow 4G + 4x CPU Throttling)

| Route | Optimization Pass | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | Initial Phase 6 baseline | `61` | `96` | `96` | `100` | `1.0 s` | `3.8 s` | `0` | `2,080 ms` |
| `/` | Final Phase 6 | **`76`** | **`100`** | **`100`** | **`100`** | `0.9 s` | `3.6 s` | `0.002` | `550 ms` |
| `/courses` | Initial Phase 6 baseline | `55` | `96` | `96` | `100` | `0.9 s` | `5.1 s` | `0` | `1,490 ms` |
| `/courses` | Final Phase 6 | **`66`** | **`100`** | **`100`** | **`100`** | `0.9 s` | `4.4 s` | `0` | `780 ms` |

### Desktop Preset

| Route | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | **`94`** | `96` | **`100`** | **`100`** | `0.3 s` | `0.8 s` | `0.001` | `180 ms` |
| `/courses` | **`94`** | `96` | **`100`** | **`100`** | `0.3 s` | `1.0 s` | `0` | `180 ms` |

> **Honest Note on Simulated Mobile Score:** In this headless Linux container (`benchmarkIndex: 972`), client-side React 19 + React Router v7 hydration (`444 kB` raw / `136.68 kB` gzip vendor chunk) runs at `~435 ms` unthrottled element render delay (`TTFB: 14.6 ms`, hero image load: `35.8 ms`), which Lighthouse's 4x simulated CPU throttling scales to `3.6 s` LCP (`76` Mobile Performance vs `94` Desktop Performance). Reaching `>= 90` on simulated slow-4G mobile CSR would require server-side pre-rendering (SSR/SSG) of the initial `/` HTML shell, which can be layered cleanly onto the existing Express server (`dist-server/`) in a future release without changing the React app or API architecture.
