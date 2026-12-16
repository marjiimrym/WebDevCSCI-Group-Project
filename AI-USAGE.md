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


### #15 - Cancel in-flight NASA requests on unmount or a new search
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

- **What it produced & what I changed:** Each NASA resource now has an `AbortController`. Its signal is combined with the existing 40 s timeout (`AbortSignal.any`), and it is aborted when the last component stops listening. That covers both cases: leaving the page unmounts the component, and a new search switches `useNasa` to a different resource, so React unsubscribes from the old one. A cancelled request clears the loading state without showing an error, and fetches again the next time the page subscribes. The new unit test fails on the old code and passes with the change. Claude also drafted entries #3-#7 from the Git history; where the original prompt or tool was not saved, the entry says so. **Merge note (2026-12-14):** this entry was #10 on the `dhruv` branch. PR #80 (entry #12) added the same cancellation to `main` first, so when Claude Code merged `main` into `dhruv` it kept the #12 client code and test and dropped this version. The #6/#7 marker comments and entries #3-#7 are what remain from this entry.

### #16 - Navigation redesign: grouped dropdowns and compact menu
- **Date:** 2026-12-14
- **Member:** Dhruv Thakar
- **Tool / model:** Claude (Claude Code, Opus 5.5)
- **Files:** `src/components/Header.jsx`, `src/components/NavGroup.jsx`, `src/components/NavIcon.jsx`, `src/data/navigation.js`, `assets/css/styles.css`, `playwright.config.js` (comment), `tests/browser/navigation.spec.js`, `tests/browser/nav-helpers.js`, `tests/browser/migration.spec.js`, `tests/browser/nasa.spec.js`
- **Prompt (verbatim):**

  <details><summary>Full prompt</summary>

  ```text
  # MASTER PROMPT — COSMIC EXPLORER NAVIGATION REDESIGN

  You are a senior frontend engineer, UI/UX designer, and design systems architect working directly inside my existing Cosmic Explorer codebase.

  Your mission is to transform the existing navigation bar into a premium, modern, futuristic navigation experience while preserving the website's existing identity, functionality, architecture, and routing.

  This is an implementation task, NOT a design proposal. Inspect the codebase, make the changes, run the application, and verify the implementation.

  ---

  ## 1. DESIGN VISION

  Redesign the existing Cosmic Explorer navbar to feel like a premium space exploration platform.

  The visual direction should combine:
  - NASA-inspired space exploration aesthetics.
  - Modern SaaS navigation design.
  - Premium dark interfaces.
  - Subtle glassmorphism.
  - Minimalist typography.
  - Sophisticated micro-interactions.

  The result should feel intentional, polished, futuristic, and production-ready.

  Use the provided redesigned navbar reference image as the primary visual inspiration.

  IMPORTANT: Preserve the original Cosmic Explorer branding, logo, and recognizable orange accent colour. Do not blindly copy the reference image's branding or colours.

  ## 2. CURRENT NAVIGATION AUDIT

  The existing navbar contains these destinations:

  - Explore
  - Favourites
  - Asteroids
  - Gallery
  - Daily Image
  - Space Weather
  - Compare
  - Events
  - Missions
  - About
  - Log in

  First, inspect the existing implementation and understand what every navigation item does.

  Identify:
  - Existing routes and URLs.
  - Authentication behaviour.
  - Active navigation states.
  - Existing dropdowns and interactions.
  - Components and assets that can be reused.

  Do not assume routes based on their labels.

  Every existing feature must remain accessible after the redesign.

  ## 3. NEW NAVIGATION ARCHITECTURE

  Consolidate the navigation into a cleaner hierarchy.

  Use this proposed structure:

  **COSMIC EXPLORER LOGO**
  - Keep the existing logo and wordmark.
  - Clicking it navigates to the existing homepage.

  **EXPLORE — Dropdown**
  - Explore
  - Asteroids
  - Gallery
  - Compare

  **MY SPACE — Dropdown**
  - Favourites

  **DISCOVER — Dropdown**
  - Daily Image
  - Space Weather
  - Events

  **MISSIONS**
  - Direct navigation.

  **ABOUT**
  - Direct navigation.

  **LOG IN**
  - Keep the existing orange CTA.
  - Preserve existing authentication functionality.

  This structure is a starting point. If the existing application architecture suggests a better grouping, make an informed design decision without removing functionality.

  ## 4. VISUAL DESIGN SPECIFICATIONS

  ### Navigation container
  - Floating or elegantly positioned navbar.
  - Deep navy/near-black background.
  - Subtle transparency and backdrop blur.
  - Thin, low-contrast border.
  - Rounded corners between 14px and 20px.
  - Restrained shadow and ambient glow.
  - Comfortable horizontal padding.
  - Consistent vertical alignment.

  ### Typography
  - Use the existing font if it suits the design.
  - Otherwise choose a clean modern sans-serif.
  - Maintain readable font sizes.
  - Use medium font weights for navigation labels.
  - Avoid excessive letter spacing.

  ### Navigation items
  - Comfortable spacing between items.
  - Subtle background highlight on hover.
  - Clearly distinguish active navigation.
  - Smooth colour and background transitions.
  - Use consistent icons where appropriate.
  - Avoid unnecessary decorative elements.

  ### Dropdown menus
  Design dropdowns to feel like a natural extension of the navbar.

  Requirements:
  - Dark elevated surfaces.
  - Subtle borders and shadows.
  - Clean spacing between items.
  - Small icons where appropriate.
  - Clear labels and optional short descriptions.
  - Smooth entrance and exit animations.
  - Clear hover and active states.

  Avoid oversized dropdowns or unnecessarily complicated mega menus.

  ### Login CTA
  - Preserve the original orange colour.
  - Rounded pill or subtly rounded rectangle.
  - Clear visual hierarchy.
  - Refined hover and active feedback.
  - Preserve the existing login action.

  ## 5. INTERACTIONS AND ANIMATIONS

  Implement polished interactions:

  - Smooth dropdown opening and closing.
  - Subtle hover transitions.
  - Active-page indicators.
  - Click-outside dropdown dismissal.
  - Escape key dismissal.
  - Keyboard-accessible navigation.
  - Proper focus indicators.
  - Smooth mobile menu transitions.
  - Respect prefers-reduced-motion.

  Animations should be subtle and performant.

  Avoid excessive bouncing, glowing, scaling, or distracting effects.

  ## 6. RESPONSIVE DESIGN

  The navbar must work properly across desktop, tablet, and mobile.

  **Desktop**
  - Single-line navigation.
  - Logo on the left.
  - Grouped navigation in the centre.
  - Login CTA on the right.
  - Consistent spacing.

  **Tablet**
  - Adjust navigation spacing.
  - Prevent wrapping and overlapping.
  - Transition to a compact navigation layout when necessary.

  **Mobile**
  - Compact navbar.
  - Existing logo remains visible.
  - Hamburger menu on the right.
  - Clean slide-out or full-screen navigation panel.
  - Dropdown groups become expandable sections.
  - Large enough touch targets.
  - Login remains easy to access.
  - Prevent horizontal overflow.

  Do not simply shrink the desktop navbar to fit mobile.

  ## 7. ENGINEERING REQUIREMENTS

  Before implementing anything:

  1. Inspect the repository structure.
  2. Locate the navbar and related components.
  3. Identify the frontend framework and styling conventions.
  4. Inspect routing and authentication integrations.
  5. Understand the existing responsive breakpoints.
  6. Identify reusable components and installed icon libraries.

  Implementation rules:

  - Work within the existing architecture.
  - Reuse existing dependencies wherever possible.
  - Do not introduce unnecessary packages.
  - Avoid duplicated components.
  - Keep the code modular and maintainable.
  - Use semantic HTML.
  - Ensure accessible labels and keyboard interactions.
  - Preserve existing routes and authentication.
  - Avoid breaking unrelated pages.
  - Follow existing naming conventions.
  - Do not replace the entire application to redesign one component.

  If a design decision requires changing multiple components, make the changes consistently.

  ## 8. PERFORMANCE AND QUALITY

  Ensure:
  - No unnecessary re-renders.
  - No layout shifts during navbar interactions.
  - No unnecessary animation libraries.
  - Efficient CSS transitions.
  - No console errors.
  - No broken navigation links.
  - No inaccessible interactive elements.
  - No mobile horizontal overflow.

  Maintain good Lighthouse accessibility and performance practices.

  ## 9. TESTING AND VERIFICATION

  After implementation, run the project using its existing development commands.

  Verify:

  - Every original navigation destination still works.
  - Dropdowns open and close correctly.
  - Active route highlighting works.
  - Login functionality is unchanged.
  - Click-outside behaviour works.
  - Escape key behaviour works.
  - Keyboard navigation works.
  - Mobile menu opens and closes.
  - Responsive layout works at different viewport sizes.
  - No broken imports or build errors.
  - No console errors introduced by the changes.

  Fix any issues you discover before finishing.

  ## 10. DESIGN QUALITY BAR

  The finished product should look like a professionally designed, production-ready space exploration platform.

  Prioritize:

  1. Simplicity over clutter.
  2. Clear navigation hierarchy.
  3. Strong visual consistency.
  4. Premium dark aesthetics.
  5. Subtle, meaningful interactions.
  6. Excellent responsive behaviour.
  7. Preservation of existing functionality.

  Do not overdesign the navbar.

  Do not add unnecessary gradients, icons, borders, animations, or visual effects just to make it look futuristic.

  Every design element must have a purpose.

  ## 11. EXECUTION INSTRUCTIONS

  Work autonomously.

  Do not stop after inspecting the codebase or presenting a plan.

  Do not ask for approval for ordinary design decisions.

  Implement the complete redesign directly in the existing repository.

  If you encounter an issue, investigate and resolve it using the existing architecture rather than working around it with a temporary solution.

  Once complete, provide a concise implementation report containing:

  - Files modified.
  - Design changes implemented.
  - Navigation structure.
  - Responsive behaviour.
  - Functionality preserved.
  - Tests and build commands executed.
  - Any remaining issues or limitations.

  **FINAL OBJECTIVE: Transform Cosmic Explorer's crowded navigation bar into a clean, intuitive, premium space-exploration navigation experience without compromising any existing functionality.**
  ```

  </details>

- **What it produced & what I changed:** The ten flat links became three dropdowns (Explore, My Space, Discover) plus Missions and About, in a floating bar. Routes, the login dialog and the Firebase calls are unchanged. The groups live in `src/data/navigation.js`; the same markup is a dropdown on wide screens and an expandable section in the menu at 960px and below (it was 1360px). Dropdowns close on an outside click, Escape, or when focus leaves. The signed-in email moved from the bar into My Space, so it now also shows on phones. Heroes run up behind the floating bar, and the home hero grows with its text instead of clipping it on small phones. It also fixed focus returning to the page after the login dialog closes, which had stopped working when the dialog got an exit animation (#14). No packages were added. Checks: lint 0 errors, unit 44/44, browser 92/92 (9 new).

### #17 - Events Page redesign: calendar to timeline
- **Date:** 2026-12-14
- **Member:** Nithin Ponnukumar
- **Tool / model:** Claude (Claude Code)
- **Files:** `src/pages/EventsPage.jsx`
- **Prompt:** Remove any unnecessary lines and shorten any codes that can be done so without changing the design.
- **What it produced & what I changed:** The `EventsPage.jsx` file that was written for the old `events-calendar.css` file was rewritten to a timeline gui for the new `events-timeline.css` file. Claude assisted with removing any previous lines that were made for the calendar formatted gui that were no longer needed. It also shortned any functions that were unnecessarily long and could be written shorter and more efficient without changing the gui.

### #18 - Events Page redesign: Added an API for the events page
- **Date:** 2026-12-15
- **Member:** Nithin Ponnukumar
- **Tool / model:** Claude
- **Files:** `src/hooks/useEvents.js`, `src/pages/EventsPage.jsx`
- **Prompt:** Find a website with an API that shows the celestial events coming 2027 similar to the current events page and implement the API.
- **What it produced & what I changed:** I switched back to the old calendar gui format as the api had too many events for a timeline format. Claude created the `useEvents.js` file using `https://spacecatalog.org/api/v1/events?from=2027-01-01&to=2027-12-31` and made adjustments to `EventsPage.jsx` file to implement `useEvents.js`.

### #19 - Calendar Page redesigned
- **Date:** 2026-12-15
- **Member:** Nithin Ponnukumar
- **Tool / model:** Claude
- **Files:** `assets/css/events-calendar.css`
- **Prompt:** Make the notes box look cleaner
- **What it produced & what I changed:** Edited the notes box in `events-calendar.css` to look more modernized and well fitting.