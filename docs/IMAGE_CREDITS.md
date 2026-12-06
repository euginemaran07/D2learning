# Course Card Image Credits & Replacement Guide

All 12 kids' course card photos are stored locally in `public/images/courses/` at 4:3 aspect ratio (`480w`, `800w`, and `1200w` WebP variants plus an `800x600` JPEG fallback). No external URLs are hotlinked at runtime.

Because image generation quota was exhausted (`HTTP 429 RESOURCE_EXHAUSTED`) during this build, all 12 images were sourced from royalty-free commercial-use stock libraries requiring no attribution (CC0 Public Domain and Pexels License), cropped to 4:3, and color-graded consistently in warm natural light. None depict identifiable children's faces.

## Image Inventory

| Slug                     | Course Title                | Source                   | Source URL                                                                                                    | License               | 800w WebP Size |
| :----------------------- | :-------------------------- | :----------------------- | :------------------------------------------------------------------------------------------------------------ | :-------------------- | :------------: |
| `abacus-kids`            | Abacus Mastery              | Rawpixel (Public Domain) | https://www.rawpixel.com/image/5925011/photo-image-public-domain-art-office                                   | CC0 1.0 Public Domain |    31.2 KB     |
| `vedic-maths-kids`       | Vedic Maths                 | Pexels (`207756`)        | https://www.pexels.com/photo/close-up-of-a-student-writing-math-equations-in-a-notebook-with-a-pencil-207756/ | Pexels License        |    21.8 KB     |
| `finger-math-kids`       | Finger Math                 | Rawpixel (Public Domain) | https://www.rawpixel.com/image/5941100/free-public-domain-cc0-photo                                           | CC0 1.0 Public Domain |    12.3 KB     |
| `us-curriculum-math`     | US Curriculum Math          | Pexels (`5905710`)       | https://www.pexels.com/photo/textbook-with-pens-and-ruler-on-table-5905710/                                   | Pexels License        |    49.2 KB     |
| `jolly-phonics-kids`     | Jolly Phonics               | Pexels (`40282967`)      | https://www.pexels.com/photo/child-s-hand-organizing-wooden-alphabet-blocks-40282967/                         | Pexels License        |    34.8 KB     |
| `jolly-grammar-kids`     | Jolly Grammar               | Pexels (`265076`)        | https://www.pexels.com/photo/two-books-beside-two-chalks-265076/                                              | Pexels License        |    12.3 KB     |
| `handwriting-kids`       | Handwriting Mastery         | Rawpixel (Public Domain) | https://www.rawpixel.com/image/3283992/free-photo-image-writing-write-pencil                                  | CC0 1.0 Public Domain |    17.8 KB     |
| `tamil-phonics-kids`     | Tamil Phonics               | Pexels (`17925153`)      | https://www.pexels.com/photo/close-up-of-a-child-pointing-at-a-card-lying-on-a-table-with-toys-17925153/      | Pexels License        |    53.7 KB     |
| `hindi-phonics-kids`     | Hindi Phonics & Basic Hindi | StockSnap (`FQCCUDQ3N0`) | https://stocksnap.io/photo/chalkboard-chalk-FQCCUDQ3N0                                                        | CC0 1.0 Public Domain |    50.3 KB     |
| `pracharexam-hindi-kids` | Pracharexam Preparation     | Pexels (`5905443`)       | https://www.pexels.com/photo/student-desk-with-copybooks-and-pencil-case-5905443/                             | Pexels License        |    21.9 KB     |
| `rubiks-cube-kids`       | Rubik's Cube & Pyraminx     | StockSnap (`20GVW2WQKZ`) | https://stocksnap.io/photo/rubiks-cube-20GVW2WQKZ                                                             | CC0 1.0 Public Domain |    18.0 KB     |
| `kids-summer-camp`       | Kids Summer Camp            | Pexels (`6965337`)       | https://www.pexels.com/photo/children-exploring-creativity-with-colorful-finger-painting-6965337/             | Pexels License        |    19.5 KB     |

**Total 800w WebP payload (12 cards):** `342.8 KB` (every card under `54 KB`).

## Suggested Owner Photo Replacements

While all 12 stock images are clean, sharp, and safe for commercial use, the owner may want to swap these with real hands-only classroom photos when available:

1. `tamil-phonics-kids` — Replace with a close-up of a student's hand pointing at real Tamil Uyir/Mei flashcards (`அ ஆ இ ஈ`).
2. `hindi-phonics-kids` — Replace with real Devanagari Swar/Vyanjan flashcards next to the academy's small chalkboard.
3. `rubiks-cube-kids` — Replace with a student's hands solving a 3×3 cube with a Pyraminx puzzle nearby on the academy desk.
4. `finger-math-kids` — Replace with two child's hands demonstrating finger-counting positions in natural window light.
5. `abacus-kids` — Replace with a child's hands moving beads on the academy's own 10-row rainbow abacus.

## How to Replace Any Image

- **By filename convention:** Drop a 4:3 file named `<slug>.jpg` into `public/images/courses/` and clear or update the `image` field for that slug in `src/config/academy.ts` (if `image` is omitted for any slug, `KidsCoursesCatalog` automatically loads `/images/courses/<slug>.jpg`).
- **With responsive WebP sizes:** Generate `<slug>-480w.webp`, `<slug>-800w.webp`, `<slug>-1200w.webp`, and `<slug>.jpg` in `public/images/courses/` and set `image: '/images/courses/<slug>-800w.webp'` plus `imageAlt` in `src/config/academy.ts`.
