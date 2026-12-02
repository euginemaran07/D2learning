# Mobile & Responsive Layout Audit (`docs/MOBILE_AUDIT.md`)

**Tooling:** Headless Google Chrome via Playwright (`scratch/mobile_audit.mjs`)  
**Tested Viewports:**

- Portrait phones: `320×568`, `360×800`, `375×812`, `390×844`, `414×896`, `430×932`
- Landscape phones: `568×320`, `812×375`, `844×390`
- Tablet: `768×1024`
- Small & Full Desktop: `1024×768`, `1440×900`

---

## 1. Baseline ("Before") Findings Summary

### Global / Shared Chrome (`Navbar`, `Footer`, `AdvisoryBanner`, `FormControls`, `Dialog`, `Toast`, `index.css`)

1. **Critical Horizontal Overflow in `Navbar.tsx` across all pages:**
   - **320px–430px portrait:** Right-side action bar (`Search` + `Theme` + `Enroll Now` + `Menu`) renders up to `right = 461px`, causing **`141px` overflow at 320px**, **`101px` at 360px**, **`86px` at 375px**, **`71px` at 390px**, **`47px` at 414px**, and **`31px` at 430px**. The mobile hamburger menu button is pushed completely off-screen on 320px–430px phones.
   - **1024×768 small desktop:** Six `NAV_ITEMS` plus Search, Theme, Login, and Enroll Now expand to `right = 1096px`, causing **`72px` horizontal overflow**.
   - **Mobile drawer UX:** Lacks route-change auto-close, outside-tap backdrop dismissal, and `dvh` height containment for phone landscape (`320px` height).
   - **Top utility strip:** Wraps into 3 centered lines at `320px`.
2. **Touch Targets `< 44×44px`:**
   - Header icon buttons (`w-9 h-9` = `36×36px`), dialog/drawer close buttons (`w-8 h-8` = `32×32px`), footer links, pagination buttons, filter pills (`h-8`), and card action buttons fall below the `44×44px` mobile minimum target.
3. **iOS Safari Input Auto-Zoom (`font-size < 16px`):**
   - `FormControls.tsx` (`Input`, `Select`, `Textarea`) and inline inputs in `CoursesPage`, `ResourcesPage`, and `SearchDialog` use `text-sm` (`14px`) on mobile instead of `16px`.
4. **Modals (`Dialog.tsx`, `Drawer.tsx`, `ResourceDialog.tsx`, `CounselingDialog.tsx`, `ResourceRequestDialog.tsx`, `SearchDialog.tsx`):**
   - Centered desktop dialogs use `max-h-[90vh]` instead of `dvh`, lack bottom-sheet presentation and `env(safe-area-inset-bottom)` on mobile, and have `32×32px` close buttons.
   - `ResourceDialog` footer wraps tightly on `320px`; `ResourceDialog` code blocks need guaranteed `overflow-x-auto` containment.
5. **Missing Sticky Header Anchor Offset (`scroll-margin-top`):**
   - Anchor jumps (`#main-content`, `#learning-paths`) sit flush under the `68px` sticky navbar without `scroll-margin-top`.
6. **Footer & Toast Safe Areas:**
   - Footer links on phones have `12px` text and tight tap spacing. Toast container ignores `env(safe-area-inset-bottom)` on notched phones.

---

## 2. Per-Page Baseline Checklist

| Page                                         | Baseline Defects Found                                                                                                                                                                                                                               | Fix Strategy                                                                                                                                                                                                  |
| :------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Home (`/`)**                               | `141px–31px` header overflow (`320–430px`), `72px` overflow (`1024px`); hero stats ribbon padding tight at `320px`; 15 `<p>` card descriptions at `12px` (`text-xs`); `AdvisoryBanner` CTA has `whitespace-nowrap`; card CTA buttons `< 44px` height | Fix Navbar responsive layout; bump card body copy to `text-sm`; remove `whitespace-nowrap` on banner CTAs & stack full-width on phones; `min-h-11` CTAs                                                       |
| **Courses (`/courses`)**                     | `141px–31px` header overflow; `6` inputs at `14px` (iOS zoom); `44` controls `< 44×44px`; Filter sidebar occupies full vertical screen above course list on mobile                                                                                   | Add collapsible mobile filter drawer/panel toggle above results; upgrade all inputs/selects to `text-base md:text-sm`; enlarge filter pills/buttons to `min-h-11` on phones; bump card body text to `text-sm` |
| **Course Detail (`/courses/:slug`)**         | Header overflow; quick counseling input `< 16px`; hero metadata chips tight at `320px`; sidebar CTA card spacing                                                                                                                                     | Responsive hero badges & spacing; `16px` mobile inputs; `44×44px` interactive targets; `text-sm` descriptions                                                                                                 |
| **Programs (`/programs`)**                   | Header overflow; `TrackFilter` tabs & `View Program` buttons `< 44px` tall on mobile; `12` body paragraphs at `12px`; `md:grid-cols-2` / `wideCard` span check at `768px` tablet                                                                     | Make tab pills scrollable/wrapping with `min-h-11` touch targets on mobile; `text-sm` summaries; clean `768px` 2-column layout without awkward `lg:col-span-2` imbalance                                      |
| **Resources (`/resources`)**                 | Header overflow; `3` search/filter inputs `< 16px`; horizontal category pills clipping on `320px`; card copy `12px`; download & filter buttons `< 44px`                                                                                              | Mobile-friendly horizontal scroll pill container with `min-h-11` touch pills; `16px` search/select controls; `44×44px` download icon button                                                                   |
| **About (`/about`)**                         | Header overflow; mentor card summaries at `12px`; `Profile` link button `< 44×44px`; timeline/story spacing                                                                                                                                          | Bump mentor bio & value descriptions to `text-sm`; enlarge `Profile` & modal triggers to `min-h-11`; refine `768px` 2-col mentor grid                                                                         |
| **Contact (`/contact`)**                     | Header overflow; `6` form inputs at `14px`; submit button & `Directions` map button `< 44×44px`; missing explicit `inputMode="tel"` / `inputMode="email"`                                                                                            | `16px` inputs + `inputMode`/`autoComplete`; full-width `min-h-11` submit CTA on phones; `44px` Directions button & `text-sm` body copy                                                                        |
| **Login & Register (`/login`, `/register`)** | Header overflow; `14px` form inputs (`smallInputs=2/5`); tight `demo credential` quick-fill chips `< 44px` tall on mobile                                                                                                                            | `16px` inputs on mobile; `min-h-11` full-width submit & demo credential buttons; comfortable phone card padding (`p-5 sm:p-7`)                                                                                |

---

## 3. After Verification Results

_(Updated after completing all page & modal fixes and re-running the 12-viewport Playwright verification suite.)_
