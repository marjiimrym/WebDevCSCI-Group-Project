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


### #3 - Asteroid page data loading, search, filter and sort
- **Date:** 2026-10-13
- **Member:** Dhruv Thakar
- **Tool / model:** Not recorded at the time.
- **Files:** `assets/js/asteroid-filters.js`, `assets/js/asteroids.js`, `pages/asteroids.html`, `tests/asteroid-filters.test.mjs`
- **Prompt:** Not saved at the time.
- **What it produced & what I changed:** The asteroid page loads the saved `data/asteroids.json` sample and can be searched by name, filtered by hazard and sorted. The filter/sort logic has no DOM code, so `tests/asteroid-filters.test.mjs` runs it in Node. This entry was written on 2026-11-29 from the commit history (`5c633df`); the original entry was never committed.

### #4 - Start the React migration
- **Date:** 2026-10-29
- **Member:** Dhruv Thakar
- **Tool / model:** OpenAI Codex (GPT-6 family); account tier not available to the assistant.
- **Files:** `package.json`, `package-lock.json`, `vite.config.js`, `eslint.config.js`, `playwright.config.js`, `src/**` (`App.jsx`, `main.jsx`, `Header.jsx`, `Footer.jsx`, `HomePage.jsx`), `index.html`, `.gitignore`, `assets/js/asteroids.js`, `data/objects.json`, `pages/mars.html`, `pages/saturn.html`, `pages/galaxy.html`, `tests/browser/migration.spec.js`, `README.md`, `docs/REACT_MIGRATION_PLAN.md`
- **Prompt (verbatim):**

  ```text
  start the migration plan
  ```

- **What it produced & what I changed:** Converted the existing homepage markup into React components while keeping its stylesheet, added Vite and npm tooling, corrected image paths, and kept the legacy pages and asteroid sample loading in the production build. Added production browser regression checks and setup/progress documentation. Lint, the production build, five logic tests and four production browser checks passed; desktop and mobile screenshots were inspected. This entry was first written in commit `ebcad17`, removed by mistake in `79e09ee`, and restored here.

### #5 - Live NASA data through an Express backend
- **Date:** 2026-11-01
- **Member:** Dhruv Thakar
- **Tool / model:** Not recorded at the time.
- **Files:** `server/app.js`, `server/cache.js`, `server/config.js`, `server/index.js`, `server/normalize.js`, `server/service.js`, `server/upstream.js`, `shared/nasa-contract.js`, `src/lib/nasa-client.js`, `src/hooks/useNasa.js`, `src/components/DataStatus.jsx`, `src/components/NasaHighlights.jsx`, `src/components/NasaImageSearch.jsx`, `src/pages/AsteroidsPage.jsx`, `src/pages/ExplorePage.jsx`, `src/pages/HomePage.jsx`, `assets/js/asteroid-filters.js`, `scripts/check-nasa.mjs`, `scripts/fetch-asteroids.mjs`, `tests/nasa-*.test.mjs`, `tests/fixtures/nasa.mjs`, `tests/browser/nasa.spec.js`, `tests/browser/nasa-mocks.js`, `tests/start-browser-server.mjs`, `docs/LIVE_NASA_API.md`, `docs/LIVE_API_PR.md`
- **Prompt:** Not saved at the time.
- **What it produced & what I changed:** An Express service that calls the NASA APIs (asteroids, APOD, image search, DONKI solar flares) with the key kept on the server, normalises each response into one shared shape checked by `shared/nasa-contract.js`, and caches the last good response on disk. In the browser, `nasa-client.js` and the `useNasa` hook share one request per resource, keep the last good data in `localStorage`, and label offline or fallback data in `DataStatus`. Unit tests cover the cache, normalisation, upstream errors and the client; browser tests use mocked NASA responses. This entry was written on 2026-11-29 from the commit history (`d227998`).

### #6 - Landing hero sky, Vercel deployment and CI fixes
- **Date:** 2026-11-25
- **Member:** Dhruv Thakar
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/components/ui/halftone-nebula.jsx`, `src/components/ui/HeroBackdrop.jsx`, `src/pages/HomePage.jsx`, `src/components/Header.jsx`, `index.html`, `src/main.jsx`, `assets/css/styles.css`, `assets/css/nasa.css`, `vercel.json`, `.gitignore`, `tests/browser/migration.spec.js`
- **Prompt:** Not saved verbatim. I asked Claude to build the animated night-sky hero, deploy the app to Vercel, solve the PR #59 merge conflicts and fix the failing CI tests.
- **What it produced & what I changed:**
  - **Hero sky (`406fa4e`):** the `HalftoneNebula` WebGL background and the `HeroBackdrop` wrapper used on the landing and page heroes.
  - **Merge conflict (PR #59):** combined the Header mobile menu with the login controls from the login branch.
  - **CSP (`3de9691`):** moved the inline hero-entrance script from `index.html` into `src/main.jsx`. The inline script broke the Content Security Policy and made 67 browser tests fail.
  - **CI WebGL (`f4d96b5`):** CI only has a software WebGL renderer, so the hero now detects it and shows a still sky instead of animating.
  - **Header (`d1ce361`):** the nav collapses to the Menu button at a wider breakpoint, so it no longer overflows at 768 px.
  - **Deployment (`a8552ee`):** `vercel.json` and `.gitignore` entries for the Vercel deploy.

  I checked each fix locally with `npm run lint` and the browser tests before pushing.

### #7 - APOD, Space Weather, Gallery and Compare pages
- **Date:** 2026-11-26
- **Member:** Dhruv Thakar
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/pages/ApodPage.jsx`, `src/pages/SpaceWeatherPage.jsx`, `src/pages/GalleryPage.jsx`, `src/pages/ComparePage.jsx`, `src/pages/MilestonesPage.jsx` (removed), `src/App.jsx`, `src/components/Header.jsx`, `src/components/Footer.jsx`, `src/components/NasaHighlights.jsx`, `src/pages/ExplorePage.jsx`, `src/pages/HomePage.jsx`, `src/pages/AboutPage.jsx`, `src/data/pageMetadata.json`, `src/data/legacyRoutes.json`, `assets/css/styles.css`, `playwright.config.js`, `tests/browser/migration.spec.js`, `tests/browser/nasa.spec.js`
- **Prompt:** Not saved verbatim. I asked Claude to remove the Milestones page and suggest separate pages for the NASA data we already load; I picked these four.
- **What it produced & what I changed:** Removed the Milestones page and its route. Each NASA data source now has its own page: APOD, Space Weather (DONKI solar flares, with the flare list pulled out of `NasaHighlights`), Gallery (the image search moved off Explore) and Compare (two catalogue objects side by side with computed ratios). It also added the routes, nav and footer links, page titles, responsive CSS and browser tests for each page. The header breakpoint was raised again so the longer nav does not wrap at 1440 px. Merged in PR #60.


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
- **Files:** `src/data/pageMetadata.json`, `assets/css/events-calendar.css`, `tests/browser/migration.spec.js`, `src/App.jsx`, `src/components/Header.jsx`, `src/lib/missions-client.js`, `server/app.js`, `src/pages/MissionsPage.jsx`, `assets/css/missions.css`, `assets/css/styles.css`
- **Prompt:** Continue the accessibility audit on the new Events and Missions pages. Explain each step and I'll write it.
- **What it produced & what I changed:** I ran Lighthouse, a keyboard-only pass and 320/375 px checks on both new pages. The AI measured overflow and ran axe in a headless browser, pointed to the cause of each problem and suggested the fix, which I typed step by step:
  - **Events (#71, PR #72):** the tab and screen readers announced "Not found" because `/events` was missing from `pageMetadata.json` (Lighthouse still scored 100, since it only checks that a title exists). Lowered the calendar `min-width` so it fits 320 px, and added `/events` to the mobile browser test.
  - **Missions (PR #70):** to get Maryam's page merged in time I fixed the lint error, a file-name mismatch that broke the build, a broken Gallery error message, and added the route, nav link, page title and tests. `missions.css` was never imported, so the page was unstyled; after importing it, Lighthouse dropped to 97 and axe found 25 contrast failures on the Launches tab, fixed by raising `--m-text-dim` to `#8090a6` (5.2–6.1:1).
  - **Mobile menu and Missions tabs (#73):** on a 375×341 screen the menu sheet ran off the bottom and Tab went behind it. The sheet now scrolls within the screen and closes when focus leaves it. The Missions tabs now support ← → Home End with only the selected tab in the Tab order (ARIA tabs pattern). The `onKeyDown` handler was suggested by the AI; I tested every key.

  I checked each fix by keyboard in Chrome and re-ran Lighthouse/axe; lint 0 errors, unit 36/36, browser tests pass.


### #10 - Cancel in-flight NASA requests on unmount or a new search
- **Date:** 2026-11-29
- **Member:** Dhruv Thakar
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/lib/nasa-client.js`, `tests/nasa-client.test.mjs`, plus the `AI-USAGE.md` #6/#7 marker comments in `src/components/ui/halftone-nebula.jsx`, `src/components/ui/HeroBackdrop.jsx`, `src/pages/ApodPage.jsx`, `src/pages/SpaceWeatherPage.jsx`, `src/pages/GalleryPage.jsx`, `src/pages/ComparePage.jsx`
- **Prompt (verbatim):**

  ```text
  Latest Status: Events (#69, #72) and Missions (#70) are merged, all tests green. Still open before the deadline:
  @marjii : AI-USAGE entry for Missions (the page says AI was used for the ISS map), the public URL in the README, and the Firebase login error.
  @Demon King Meliodas : AI-USAGE entries #3–#7, and cancelling in-flight NASA requests on unmount/new search (M3 requirement, only a timeout right now).

  what do i have to do in this canse
  ```

  ```text
  lets do it all please
  ```

- **What it produced & what I changed:** Each NASA resource now has an `AbortController`. Its signal is combined with the existing 40 s timeout (`AbortSignal.any`), and it is aborted when the last component stops listening. That covers both cases: leaving the page unmounts the component, and a new search switches `useNasa` to a different resource, so React unsubscribes from the old one. A cancelled request clears the loading state without showing an error, and fetches again the next time the page subscribes. The new unit test fails on the old code and passes with the change. Claude also drafted entries #3-#7 from the Git history; where the original prompt or tool was not saved, the entry says so.