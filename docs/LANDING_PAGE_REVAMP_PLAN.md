# Landing Page Revamp Plan

**Page:** `src/pages/HomePage.jsx` (route `/`)
**Branch:** `feature/landing-revamp` off `dhruv`
**Date:** 2026-12-15
**Builds on:** `docs/UI_UX_ENHANCEMENT_PLAN.md`, which covers the site-wide visual system and is already shipped. This plan covers only the home page's content and structure.

---

## 1. The problem

The current page is a well-built brochure about the app. It doesn't put the app itself on the page.

| Today | Why it falls short |
|---|---|
| Hero: "Explore 26 objects. An astronomy catalogue." | It describes a feature rather than showing one, and it's the same on every visit. |
| §01 "Browse objects…" with stats 26 / 04 / 05 | "Project milestones: 05" is course scaffolding, and visitors don't care about it. |
| §02 three featured objects (Moon, Mars, Galaxy) | These are fixed picks, so there's nothing new tomorrow. |
| §03 "Four ways into the cosmos" feature cards | This is the generic template pattern, and the nav already does this job. |
| §04 "Built on open NASA data" with numbered tiles | It explains the data sources instead of showing the data. |
| `NasaHighlights` (APOD and solar flares) | This is the best content on the page, and it's buried at the bottom. |
| CTA "Pick a starting point." | It repeats the hero buttons. |
| Design review defects | Numbered section labels, spaced-out capitals, an italic orange accent line, weak contrast and missing visuals. |

**The core change:** turn the page from *a description of the site* into *a live view of the sky right now*, so the page is different every time someone opens it.

---

## 2. Goals and success metrics

| Metric | Target | How we measure it |
|---|---|---|
| Live, dated facts above the fold | 4 | Visual check at 1440 and 390 px |
| Lighthouse Performance / Accessibility | ≥ 95 / 100 | `lighthouse` on `npm run build && npm run preview` |
| LCP / CLS | < 2.5 s / < 0.05 | Lighthouse, mobile profile |
| JS shipped for `/` | < 400 KB (raw) | `vite build` output |
| Images loaded on `/` | < 300 KB before scrolling | Network panel |
| axe violations | 0 | `@axe-core/playwright` if already installed, otherwise a Lighthouse a11y check |
| Catalog reach | All 26 objects within 2 clicks of `/` | Distance ladder plus search |
| Page still works with no API | Every live block shows bundled or cached data and a "Cached" label | Playwright with `/api/*` blocked |

---

## 3. New page structure

Six sections, down from eight. Each one has a single job.

```
┌─ 1. HERO: "Tonight's sky"   4 live tiles + one headline + search
├─ 2. DISTANCE LADDER         All 26 objects, ordered by light-travel time
├─ 3. CLOSE CALLS             This week's nearest asteroids, in human terms
├─ 4. PICTURE OF THE DAY      APOD, full width (moved up from NasaHighlights)
├─ 5. COMING UP               The next 3 sky events + the latest solar flare
└─ 6. FOOTER CTA              One line + search (replaces the current CTA)
```

### Removed sections

| Remove | Reason | Where the content goes |
|---|---|---|
| §01 intro and stats block | Self-description; "Project milestones" is irrelevant to visitors | Nowhere. The one-line lede moves into the hero. |
| §02 three featured objects | Fixed picks | The distance ladder shows all 26 |
| §03 "Four ways" cards | They repeat the nav | Nowhere |
| §04 numbered NASA tiles | They describe the data instead of showing it | One line of credit in the footer: "Data: NASA APOD, NeoWs, DONKI, Image Library" |
| `section-label__num` styles, spaced capitals, italic accent line | Design defects | Deleted from `assets/css/styles.css` |

---

## 4. Section specs

### 4.1 Hero: "Tonight's sky"

**Headline (draft):** "The sky, as of today."
**Lede:** "26 objects, from the Moon to galaxies 23 million light-years away, alongside what NASA is tracking this week."
**Primary action:** a search box that filters the 26 objects as you type (`/explore?q=`). **Secondary action:** "Open the catalogue →".

**Four live tiles** (monospace values, each with an "Updated hh:mm" or "Cached" label):

| Tile | Source | Fields | Display example |
|---|---|---|---|
| Picture of the day | `useNasa('apod')` → `/api/apod` | `title`, `date`, `url` (thumbnail) | "Dec 15 · The Horsehead in infrared" |
| Closest asteroid this week | `useNasa('asteroids')` → `/api/asteroids` (bundled `data/asteroids.json` as fallback) | `name`, `missDistanceKm`, `diameterMinM/MaxM`, `approachDate` | "2005 ST1 · 52.9× Moon distance · stadium-sized" |
| ISS position now | `fetchMissionFeed('iss')` → `/api/iss` (localStorage cache) | lat, lon | "Over the South Pacific · 27,600 km/h" (region label only, no map) |
| Next sky event | `data/events.json` (static, filtered to `date >= today`) | `title`, `date` | "Jan 3 · Quadrantid meteor shower" |

**Backdrop:** keep `HeroBackdrop variant="home"`. Delete the `scroll-cue`.
**Motion:** one staggered fade-up on load (already present). Tile values crossfade when they refresh. Both are off under `prefers-reduced-motion`.
**States:** loading shows a skeleton line with a fixed height (no layout shift); an error shows the last cached value plus "Cached"; if there's no data at all, hide that tile and let the grid reflow to 3.
**Mobile:** tiles become a 2×2 grid, with search above them.

New component: `src/components/home/LiveTiles.jsx`

### 4.2 Distance ladder

**Heading:** "How far is everything?"
**Subhead:** "Ordered by how long light takes to reach us."

- A vertical list of all 26 objects from `data/objects.json`, sorted by `distance`. **`distance` is in km** (Moon = 384,400, Sun = 1.5e8), so the conversion is safe.
- Light time is `distance / 299792.458` seconds, formatted into the largest sensible unit: 1.3 light-seconds, 8.3 light-minutes, 4.2 light-years, 2.5 million light-years.
- Earth (`distance: 0`) is the anchor row: "You are here."
- Group dividers by tag: *Solar System*, *Nearby stars*, *Our galaxy*, *Other galaxies*.
- Each row links to `/objects/:id`, shows the `cover` image at 48 px (`loading="lazy"`), and reuses the existing `FavouriteButton`.
- **Optional, one wow moment:** a thin vertical log-scale rail beside the list. A dot tracks the row under the cursor or focus. Pure CSS/SVG, no new dependency.

New component: `src/components/home/DistanceLadder.jsx`
New helper: `src/lib/light-time.js` (`formatLightTime(km)`) with one `assert`-based test.

### 4.3 Close calls

**Heading:** "Passing Earth this week"

- The 3 nearest approaches from `/api/asteroids` (same `useNasa` call as the hero tile, so no second fetch).
- Each card shows:
  - the name
  - the approach date
  - the miss distance as a multiple of the Moon's distance (`missDistanceKm / 384400`, rounded to 1 decimal)
  - an everyday size label from `diameterMaxM` (< 10 m "car", < 30 m "bus", < 100 m "house", < 300 m "stadium", ≥ 300 m "skyscraper"+)
  - a "Potentially hazardous" badge when `hazardous` is true
  - a link to `jplUrl`
- Footer link: "All 184 tracked approaches →" `/asteroids`

New component: `src/components/home/CloseCalls.jsx`

### 4.4 Picture of the day

- Move the APOD block out of `NasaHighlights` and show it **full width**: the image, then the title, date, and a 2-line explanation that expands on click.
- Use the `media_type === 'video'` fallback that already exists in `NasaHighlights`.
- Link: "Past pictures →" `/apod`

Change: split `NasaHighlights.jsx` into `ApodFeature` and `FlareSummary`, reusing what's there.

### 4.5 Coming up

Two columns:
- **Left:** the next 3 events from `data/events.json` (date, title, the first `details` pair), linking to `/events`.
- **Right:** the latest solar flare from `useNasa('weather')` (class, peak time, plus one plain-language line such as "M-class: can cause brief radio blackouts"), linking to `/space-weather`.

### 4.6 Footer CTA

One line, "Find anything in the catalogue", plus the same search box as the hero, and a data credit line. Delete the duplicate two-button CTA.

---

## 5. Look and feel

| Keep | Change |
|---|---|
| Navy, orange, the serif + Figtree pairing | Orange is for actions and live values only, never decoration |
| Floating glass nav | Use sentence-case section headings, with no numbers and no spaced capitals |
| `HeroBackdrop` (halftone nebula) | Use monospace (`ui-monospace`) only for live data values |
| `motion` (already installed) | Limit motion to the hero entrance, tile refresh and the ladder rail. Delete the `ScrollReveal` wrappers on the home page. |

Contrast: all text must reach 4.5:1 against navy. Check the muted grey (`--text-muted` or equivalent) first, since the design review flagged it.

---

## 6. Data checks (before building)

| Question | Answer | Status |
|---|---|---|
| Units of `objects.json` `distance`? | km (Moon 384,400; Andromeda 2.4e19 km ≈ 2.5 Mly) | Confirmed |
| Does the asteroid data have size and miss distance? | Yes: `diameterMinM`, `diameterMaxM`, `missDistanceKm`, `hazardous`, `jplUrl` | Confirmed |
| Moon-distance multiple | Computed client-side from `missDistanceKm` | No API change needed |
| ISS position source | `/api/iss` through `fetchMissionFeed` with a localStorage fallback | Confirmed. Need a lat/lon → ocean or country label (coarse lookup table, ~20 boxes) |
| APOD on a NASA `DEMO_KEY` | 30 requests/hour per IP. The server already caches it. | Check that `.env` has a real key in production |
| `events.json` coverage | 57 events, through at least Jan 2027 | If none are upcoming, show "No events listed. See the full calendar →" |

---

## 7. Roadmap

Each phase is one PR into `dhruv`. Each must pass `npm run lint`, `npm test`, and the Playwright suite.

| # | PR | Scope | Done when |
|---|---|---|---|
| 1 | **Fix defects** | Remove numbered labels, spaced capitals and the italic accent line. Fix contrast. Delete the scroll cue. | 0 axe violations, Lighthouse a11y 100 |
| 2 | **Trim** | Delete §01–§04 and the duplicate CTA. Move APOD up. Split `NasaHighlights`. | Page has 4 sections, nothing broken on `/apod` or `/space-weather` |
| 3 | **Live hero** | `LiveTiles` and hero search | 4 tiles render live, cached and empty states, with CLS < 0.05 |
| 4 | **Distance ladder** | `DistanceLadder` and `light-time.js` plus its test | All 26 objects are reachable and keyboard navigable |
| 5 | **Close calls + Coming up** | `CloseCalls` and the events/flare columns | Correct Moon multiples and size labels for the bundled data |
| 6 | **Polish and measure** | Ladder rail, reduced-motion pass, image sizes, Lighthouse | Every metric in §2 is met |

Phases 1 and 2 are pure deletion and cleanup, so they're low-risk, fast, and already make a visible difference.

---

## 8. Testing

- **Unit:** `src/lib/light-time.test.js` covers the Moon → "1.3 light-seconds", Sun → "8.3 light-minutes", Andromeda → "2.5 million light-years", and Earth → anchor row cases. It also tests the size-label thresholds.
- **E2E (Playwright, extending the existing suite):**
  - `/` renders 4 hero tiles with dated values.
  - With `page.route('**/api/**', r => r.abort())`, the tiles show "Cached" or fall back, and there's no error page.
  - Typing "mars" in the hero search goes to `/explore?q=mars`.
  - The ladder has 26 links, and Tab reaches each one in order.
  - Under `reducedMotion: 'reduce'`, no animations run.
- **Visual:** screenshots at 390, 768 and 1440 px before and after each PR.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| NASA rate limits or downtime | The server already caches responses. The client falls back to bundled `asteroids.json` and cached localStorage. Every tile has a "Cached" label. |
| ISS feed is slow | Fetch it after first paint, keep the tile height fixed, and hide it after a 5 s timeout. |
| Hero JS grows past budget | No new dependencies. Lazy-load the ladder images and the APOD image below the fold. |
| Team merge conflicts in `HomePage.jsx` and `styles.css` | Land Phase 2 quickly. New code lives in `src/components/home/`, and new CSS goes in `assets/css/home.css`. |
| Course rubric expects certain sections | Check `docs/PROJECT_REQUIREMENTS.md` before Phase 2 deletes anything. |

---

## 10. Out of scope

- A 3D solar system (WebGL): it's heavy, and the distance ladder does the same job in about 5 KB.
- Personalisation based on the visitor's location (for example, "visible from your city"): it needs a geolocation prompt. Revisit after Phase 6.
- New backend endpoints: everything above uses `/api/apod`, `/api/asteroids`, `/api/weather` and `/api/iss`, which already exist.
