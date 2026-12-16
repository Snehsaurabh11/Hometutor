# HomeTutorsWorld — Design Tokens (v0.5: mint + indigo, "Ting tong")

Visual design canvas: https://claude.ai/artifact/BpPj3Z86LH7A4BhLPLHJAS (option 3, Mint; the garland on it was removed later).
This file is the source of truth for code. The Tailwind theme and CSS variables are generated from it in phase 3.

## Logo
- Official black-and-white "H" mark (from the Tutor T&C PDF). **Needed: a high-resolution PNG or SVG.**
- Use it in violet `#5B2391` on light grounds and white on dark grounds. Next to it: the wordmark **HOMETUTORSWORLD** with the tagline **THE LEARNING ENHANCER**, letter-spaced.

## Colour (mint + indigo)

| Token | Hex | Use |
|---|---|---|
| `primary` | `#5B2391` | brand, links, primary buttons, and all dark areas: steps, footer, side menu (white text) |
| `primary-hover` | `#43176F` | hover / pressed |
| `night` | `#2B0F47` | text and thin outlines only, never large areas |
| `night-chip` | `#7F4DB3` | dividers on indigo |
| `mint` | `#E1F5EB` | large areas: header, first section, questions, sign-in |
| `mint-2` | `#CBEEDC` | cards on white |
| `accent` | `#A6E1C4` | small highlights: banners, selected items, headings on indigo (with `night` text) |
| `cream` | `#FFEABB` | third step card |
| `lavender` | `#F1EAFC` | tinted sections, chips |
| `ink` | `#2B0F47` | body text |
| `muted` | `#5F4F75` | secondary text (passes 4.5:1 on white) |
| `on-night` | `#E3D5F5` | body text on indigo |
| `line` | `#E6DBF3` | borders, dividers |
| `line-strong` | `#C9B3E2` | input borders, chips |
| `paper` | `#FBF8FE` | page background |
| `success` | `#1F7A4D` | verified / paid |
| `sky` / `lilac` / `coral` | `#EAF2FD` / `#E0D2F5` / `#FFD5C9` | section and card tints |
| `live` | `#E5484D` | "LIVE" badge only |

## Type
- **Bricolage Grotesque** (variable, with optical size) for everything. Headings 800, tracking -0.03em, line height about 1.
- Sizes: hero 54 to 112, section headings 38 to 64, card titles 26 to 36, body 18 to 21 on public pages and 16 to 18 in dashboards (page titles 32 to 46).
- Dashboard tables turn into one card per row on phones (`Table` and `Td` in `components/admin/ui.tsx`).

- **Phones (below 768 px) only:** **Gabarito** 700 for headings, **Onest** 400 to 600 for text. Sizes: 38, 28, 18, 16 and 15, with 64 px above and below each section and 24 px at the sides. The fonts and weights switch in `globals.css` ("Phones"); sizes are in each component. Larger screens keep Bricolage Grotesque.

## Shape
- Buttons: 10 to 12 px corners, at least 44 px tall. Cards: 18 to 28 px corners. Content width 1200 px.
- Class cards are doors: 26 px arched top, 9 px white frame, pastel panels and an indigo knob.

## Motion
- **Front door:** opens by itself on page load (CSS, no JavaScript needed). The bell closes it and opens it again.
- **Class doors:** open under the cursor, with the keyboard, or on tap.
- **`pop`** (buttons): grow 4.5% with a shadow on hover, press in on click. **`lift`** (cards): rise 6 px with a shadow. **`glow`** (form and table cards): shadow only, so nothing moves while typing. All three are in `globals.css`.
- Everything stops for people who choose reduced motion.

## Animation technology

| Technology | Use here | Decision |
|---|---|---|
| **Framer Motion** | scroll reveals (`whileInView`), staggered cards, page and dashboard transitions, mouse-follow for the hero | ✅ Main tool |
| **CSS 3D transforms** | card tilt, subtle perspective on hover | ✅ Use, no library needed |
| **SVG (inline)** | the clay-3D illustrations, match scene, floating objects | ✅ Phase 3 default: crisp, tiny, fast on phones |
| **GSAP + ScrollTrigger** | only if a scroll sequence needs scrubbing (e.g. the How-it-works line drawing with scroll) | Optional |
| **Spline** | real 3D models for the hero objects (cap, books, pencil) | ⏳ Optional upgrade. Its runtime is heavy (~0.5–1 MB), so load it only on desktop, after the page shows, with the SVG version as the fallback |
| **Three.js / React Three Fiber** | complex interactive 3D scenes | ❌ Not needed for this site |

Performance rule: the landing page must stay fast on a mid-range phone on 4G. No 3D engine in the first screen load.
