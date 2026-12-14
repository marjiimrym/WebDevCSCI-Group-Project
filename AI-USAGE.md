# AI usage

## #1 — Milestone 2 code and branch review

- **Date:** 2026-11-01
- **Member:** Dhruv Thakar (repository contributor)
- **Tool / model:** Codex; account tier was not verified.
- **Files:** No project source files changed for this review.
- **Prompt:** Not reproduced or saved, at the contributor's request.
- **What it produced:** Reviewed the React app, local catalogue, component props, UI state, event handling, routes, `.gitignore`, milestone tag, and visible Git history against the supplied Milestone 2 criteria. Compared the synchronized `dhruv` branch with `main` and created the local `audit/milestone-2-react-foundation` branch. No code was generated in this review.


### #2 - Persist favourites with a useFavourites hook
- **Date:** 2026-11-15
- **Member:** Gamze Esen Erdemir
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/lib/favourites.js`, `src/hooks/useFavourites.js`, `tests/favourites.test.mjs`, `src/App.jsx`
- **Prompt:** Let's do my required M3 tasks. Don't edit the code yourself, explain it to me and I'll write it.

- **What it produced** The AI explained the design and suggested the code, and I typed it myself. The favourites logic (toggle, load, save) lives in a plain module so it can be tested with `node --test` without a browser. It is wrapped in a `useFavourites` hook that reads `localStorage` once on start and saves whenever the list changes. Broken or blocked storage falls back to an empty list instead of crashing. I ran the tests, refreshed the browser to confirm favourites persist, and checked the stored value in DevTools.


### #8 - Accessibility audit fixes and favourite button on detail pages
- **Date:** 2026-11-28
- **Member:** Gamze Esen Erdemir
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/pages/ApodPage.jsx`, `src/components/AuthModal.jsx`, `src/components/Header.jsx`, `src/pages/AboutPage.jsx`, `src/context/DetailFavouriteContext.js`, `src/components/DetailFavourite.jsx`, `src/pages/ObjectDetailPage.jsx`, `src/App.jsx`, `src/pages/objects/*.jsx` (one import and one `<DetailFavourite />` line each), `assets/css/styles.css`
- **Prompt:** Let's move on to my M3 tasks. Don't edit the code yourself; explain each step in detail, one at a time, and I'll write it.
- **What it produced & what I changed:** I ran the audit myself: Lighthouse Accessibility on all 10 pages (9 scored 100, `/apod` 98), a keyboard-only pass and a 375 px pass. The AI read my results and the code, pointed to the cause of each problem and suggested the fix, which I typed step by step:
  - **APOD (#62):** a visually hidden `h2` so headings no longer skip from `h1` to `h3`. Lighthouse went from 98 to 100.
  - **Login modal (#63):** `inert` on `#root` while the modal is open, so Tab cannot reach the page behind it. When it closes, focus goes back to Log in, or to Menu if the menu has collapsed. My first version only focused Log in. The AI's browser test showed focus fell to the top of the page because the menu closes when Log in is clicked, so I added the Menu fallback.
  - **About (#65):** "Project at a glance" now lists facts about the app instead of an outdated term and stage. The wording was suggested; I chose the four facts.
  - **Detail favourites (#66):** the per-object profile pages had lost my M2 favourite button. A small context passes the open object's favourite state from `ObjectDetailPage` to a `DetailFavourite` component that reuses my `FavouriteButton`. I added it to the 26 profiles with one VS Code find-and-replace, plus CSS so the heart sits under the title.

  I tested each fix by keyboard in Chrome, re-ran Lighthouse on `/apod`, and checked that `npm test` (36/36), lint (0 errors) and `npm run build` pass.



### #9 - Accessibility check of the Events and Missions pages
- **Date:** 2026-11-29
- **Member:** Gamze Esen Erdemir
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/data/pageMetadata.json`, `assets/css/events-calendar.css`, `tests/browser/migration.spec.js`, `src/App.jsx`, `src/components/Header.jsx`, `src/lib/missions-client.js`, `server/app.js`, `src/pages/MissionsPage.jsx`, `assets/css/missions.css`, `assets/css/styles.css`, `src/pages/AboutPage.jsx`, `src/components/Footer.jsx`
- **Prompt:** Continue the accessibility audit on the new Events and Missions pages. Explain each step and I'll write it.
- **What it produced & what I changed:** I ran Lighthouse, a keyboard-only pass and 320/375 px checks on both new pages. The AI measured overflow and ran axe in a headless browser, pointed to the cause of each problem and suggested the fix, which I typed step by step:
  - **Events (#71, PR #72):** the tab and screen readers announced "Not found" because `/events` was missing from `pageMetadata.json` (Lighthouse still scored 100, since it only checks that a title exists). Lowered the calendar `min-width` so it fits 320 px, and added `/events` to the mobile browser test.
  - **Missions (PR #70):** to get Maryam's page merged in time I fixed the lint error, a file-name mismatch that broke the build, a broken Gallery error message, and added the route, nav link, page title and tests. `missions.css` was never imported, so the page was unstyled; after importing it, Lighthouse dropped to 97 and axe found 25 contrast failures on the Launches tab, fixed by raising `--m-text-dim` to `#8090a6` (5.2–6.1:1).
  - **Mobile menu and Missions tabs (#73):** on a 375×341 screen the menu sheet ran off the bottom and Tab went behind it. The sheet now scrolls within the screen and closes when focus leaves it. The Missions tabs now support ← → Home End with only the selected tab in the Tab order (ARIA tabs pattern). The `onKeyDown` handler was suggested by the AI; I tested every key.
 
### #10 - Missions page UI, ISS tracker map, and API caching pipeline
- **Date:** 2026-11-27
- **Member:** Maryam
- **Tool / model:**  Claude (Claude Code)
- **Files:** `src/pages/MissionsPage.jsx`, `src/lib/missions-client.js`, `shared/missions-contract.js`, `server/missions.js`, `server/app.js`, ``, `tests/missions.test.mjs`, `tests/browser/missions.spec.js`
- **Prompt:**
- Explain to me step by step how I should implement the Where is the ISS at? API to ensure there is minimal issues in caching.
- Why is it crucial to have a client-side missions fetcher and demonstrate the steps needed to implement.
- How can I create a world map so that there is a visual representation for the ISS marker graphics?

- **What it produced & what I changed:** AI helped generate the equirectangular SVG world map and ISS marker graphics in `MissionsPage.jsx`, the in-memory TTL proxy service in `server/missions.js`, and starter unit/browser tests for the `/missions` tabs. I reviewed and adapted the normalization and fallback logic across `shared/missions-contract.js` and `src/lib/missions-client.js`, wired `/api/iss`, `/api/launches`, and `/api/news` in `server/app.js`, adjusted text and layout in `assets/css/missions.css`, and verified everything with `npm test`, `npm run lint`, and Playwright checks.


### #11 - Firebase email/password login and Firestore favourites sync
- **Date:** 2026-11-28
- **Member:** Maryam
- **Tool / model:** Claude
- **Files:** `src/firebase.js`, `src/context/AuthContext.jsx`, `src/components/AuthModal.jsx`, `src/components/Header.jsx`, `src/hooks/useFavourites.js`, `server/app.js`
- **Prompt:**
- If I have implemented a login feature using firebase and everytime I try to create an account it says "Something went wrong. Try again" What is the root cause of this failure, why is it happening and what can I do to fix it. Explain to me in steps.
- Do I have to change anything for the csp to call the firebase server?
- **What it produced & what I changed:** AI assisted with structuring `AuthContext.jsx`, `AuthModal.jsx` (login/signup mode toggle, confirm-password check, and `friendlyError` Firebase error-code mapping), and syncing guest `localStorage` favourites with `users/{uid}` in Firestore. I configured our Firebase project in `src/firebase.js`, added the `users/{uid}` bootstrap write in `signup()`, updated Helmet CSP `connectSrc` in `server/app.js` to allow Firebase endpoints, and tested account creation, sign-in/sign-out, and favourite persistence across reloads. 


### #12 - Cancel stale NASA requests with AbortController
- **Date:** 2026-11-30
- **Member:** Gamze Esen Erdemir
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/lib/nasa-client.js`, `tests/nasa-client.test.mjs`
- **Prompt:** Check our app against the M3 rubric. It asks for an AbortController that cancels stale requests; explain step by step how to add it and I'll write it.
- **What it produced & what I changed:** NASA requests only had a 40-second timeout, so a request kept running after the user left the page or started a new Gallery search. The AI explained where the client's subscriptions end and suggested the change, which I typed: each request gets its own `AbortController`; when the last component using that data unsubscribes, the request is aborted; an aborted request is not shown as an error, while the 40 s timeout still is (`AbortSignal.any`, with a fallback for older browsers). I wrote a unit test with a fetch that only stops when aborted, and checked that it fails without the change and passes with it. Lint 0 errors, unit 42/42, browser 81/81.


### #13 - Browser tests for the Events page
- **Date:** 2026-11-30
- **Member:** Nithin Ponnukumar
- **Tool / model:** Claude (Claude Code), via a teammate
- **Files:** tests/browser/events.spec.js
- **Prompt:** Write Playwright tests for the Events page's filters, month navigation, search and day selection.
- **What it produced & what I changed:** Two browser tests: the type filter and month are kept in the URL and survive a refresh, and search plus picking a calendar day narrow the list. I ran them locally (2 passed) and checked each assertion against the page.


### #14 - Motion system and ISS Missions improvements with GPT-6 Luna
- **Date:** 2026-12-14
- **Member:** Gamze Esen Erdemir
- **Tool / model:** Codex Desktop, GPT-6 Luna (Free account)
- **Files:** `package.json`, `package-lock.json`, `src/main.jsx`, `src/App.jsx`, `src/components/motion/presets.js`, `src/components/motion/PageTransition.jsx`, `src/components/motion/AnimatedList.jsx`, `src/components/motion/ScrollReveal.jsx`, `src/components/AuthModal.jsx`, `src/components/Header.jsx`, `src/components/ObjectCard.jsx`, `src/pages/FavouritesPage.jsx`, `src/pages/HomePage.jsx`, `src/pages/AboutPage.jsx`, `src/pages/ExplorePage.jsx`, `src/pages/MissionsPage.jsx`, `src/lib/iss-tracking.js`, `shared/missions-contract.js`, `assets/css/styles.css`, `assets/css/missions.css`, `tests/missions.test.mjs`, `tests/browser/missions.spec.js`, `src/assets/maps/natural-earth-world.svg`
- **Prompt summary (reconstructed from the staged requests in the earlier account; not verbatim):**
  1. **Motion foundation and page experience:** “Add a reusable Motion system with reduced-motion support and a short shared route transition. Apply coordinated, restrained animations to the Home hero, Explore list, About sections, object cards, and AuthModal. Preserve accessibility, existing interactions, and route behavior.”
  2. **ISS tracker:** “Improve the existing ISS tracker rather than replacing its data flow. Use real ISS telemetry and a Natural Earth world map; smooth new marker updates, show only received ground-track samples, handle antimeridian crossings, and display missing values honestly. Add live/stale/paused status, a UTC update time, accessible zoom/reset and optional Follow controls, without adding a polling loop.”
  3. **Verification and handoff:** “Test the relevant unit and browser behavior, run lint/build/diff checks, report warnings and changed files, and leave all work uncommitted and unpushed.”
- **What it produced and what I changed:** Added the Motion dependency and reduced-motion configuration. Implemented a shared 180 ms pathname transition, an Explore list entrance capped at four items, Home hero choreography, About scroll reveals, card hover/focus emphasis, and AuthModal/backdrop transitions. The ISS view now uses Natural Earth 1:110m continent outlines and a recent track computed from received coordinates, with antimeridian splitting, duplicate-sample suppression, overlapping-poll protection, unavailable states for missing telemetry, LIVE/STALE/PAUSED status, a UTC update time, zoom/reset controls, and Follow ISS off by default. The SVG map is derived from Natural Earth data via Menelabs VectorAtlas under CC BY 4.0; attribution appears in the interface. Events implementation files were not changed. Lint completed with zero errors; all 44 unit tests and 83 Playwright tests passed, as did the production build and `git diff --check`. The existing Fast Refresh lint warning and large-bundle build warning remain.
