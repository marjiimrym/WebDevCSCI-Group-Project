# CSCI 3230U - Cosmic Explorer

## Team Name

Cosmic Explorer

## Project

Cosmic Explorer is a React single-page application for exploring astronomy and space discovery data. All pages render from JSX using React Router.

**Live site:** [https://web-dev-csci-group-project.vercel.app](https://web-dev-csci-group-project.vercel.app)


**Link to M4 VIDEO** [Click here to view the video](https://drive.google.com/drive/folders/1hA2cgT81yVqLo5lobDhnCMjU8R04tixA?usp=sharing) (file size too large for GitHub)

## Run locally

Use Node.js 22.13 or newer on the Node 22 release line, or Node.js 24 or newer.

```sh
npm ci
# Copy .env.example to .env and set NASA_API_KEY for live asteroid data.
npm run dev
```

Open the URL printed by Vite. This starts Vite and the Express API together. The landing page is at `/`, and the catalogue is at `/explore`. See the [live NASA setup and deployment guide](docs/LIVE_NASA_API.md) for environment variables, refresh schedules, caching and outage behaviour.

The routes are `/`, `/explore`, `/objects/:id`, `/favourites`, `/asteroids`, `/gallery`, `/apod`, `/space-weather`, `/compare`, `/events`, `/missions` and `/about`. All 26 object profiles retain their original facts, images, sections, and previous/next links. Old `/pages/*.html` URLs redirect to the matching React routes, including `/pages/thesun.html` → `/objects/sun`. Unknown URLs show a recovery page. No NASA key is needed to browse the saved asteroid sample.

```sh
npm run lint
npm test
npm run build
# Production: set NODE_ENV=production, then:
npm start
```

The production output is in `dist/`. Express serves it and `/api` together when `NODE_ENV=production`. Deploy a long-running Node service with a writable persistent `CACHE_DIR` and the NASA key in runtime environment variables. Static-only hosting needs a separately deployed API and build-time `VITE_API_BASE_URL`; `public/_redirects` retains the SPA rewrite for compatible static hosts. `npm run preview` previews the build and needs the backend running separately. Do not use `file://`.

`index.html` is the required Vite entry shell; all page content lives in `src/pages/*.jsx` and `src/pages/objects/*.jsx`.

Browser regression checks cover the production landing page, every profile, legacy redirects, direct links and refreshes, navigation/back, images, mobile overflow, keyboard skip link, favourites, and both catalogues' filters:

```sh
npx playwright install chromium
npm run test:e2e
```

Alternatively, use an installed Edge browser. In PowerShell, set `$env:PLAYWRIGHT_CHANNEL = 'msedge'` before running `npm run test:e2e`.

See [the migration plan](docs/REACT_MIGRATION_PLAN.md) for progress and next steps.

Curated image sources live in `assets/images/`. React imports them through Vite so the production build includes the correct asset URLs. Catalogue `cover` values are resolved by `src/data/images.js`. APOD and NASA search images use validated remote HTTPS URLs with a local illustration if an image fails.

## React Features

- React Router for every page, with legacy URL redirects and a not-found page
- Local catalogue data from `data/objects.json`
- Favourites saved in `localStorage` by a tested `useFavourites` hook, with a `FavouriteButton` on every profile; synced to Firestore when logged in
- All 26 object detail pages with full facts and sections
- Search, filters, and sorting for objects and asteroids, stored in URL parameters
- Responsive from 320 px; Lighthouse Accessibility 100 on every page, plus keyboard and screen-reader checks
- Live NASA asteroids, daily APOD feature, searchable NASA imagery and DONKI solar flares
- Persistent server cache, automatic refresh, last-update timestamps and labelled offline/sample states
- Events: a 2027 astronomy calendar with eclipses, meteor showers, moon phases and seasons
- Missions: live ISS tracker, upcoming launches (Launch Library 2) and space news (Spaceflight News API)
- Email/password log-in and sign-up with Firebase Authentication
- Unit tests (`node --test`) and Playwright browser tests, run by GitHub Actions on every push

## Team Members & Roles

### Member 1 - Project Lead / Frontend - Maryam

* Coordinate project structure and development
* Build the main Explore page, Missions Page, and implement login/create an account feature
* Implement reusable UI components

### Members 2 - API / Data and Search / Filtering - Dhruv

The course defines five roles and our team has four members, so Dhruv covers both.

* Research and integrate the NASA API
* Define the application's data structure
* Handle API data mapping and sample data
* Design and implement search functionality
* Implement filtering and sorting
* Build the search results interface

### Member 3 - Object Details / Missions - Nithin

* Build astronomical object detail pages
* Design mission-related interfaces
* Create detailed object and mission views

### Member 4 - UI / Accessibility - Gamze

* Develop responsive layouts
* Implement accessibility requirements
* Build favourites and saved-object interfaces

## API

[https://api.nasa.gov/](https://api.nasa.gov/)

NASA's public API platform provides access to astronomy and space-related datasets.

[https://exoplanetarchive.ipac.caltech.edu/](https://exoplanetarchive.ipac.caltech.edu/)


The project includes a NASA Exoplanet Archive TAP API data script.
The script retrieves selected exoplanet records and saves them locally
in `public/data/exoplanets.json`.

To download or refresh the exoplanet data, run:

```sh
node scripts/downloadPlanets.mjs
```

The React application also uses local catalogue data from
`data/objects.json`.

Live integration now uses NeoWs, the new APOD WordPress endpoint, the NASA Image and Video Library, and the current CCMC DONKI endpoint. The existing asteroid JSON remains the emergency historical fallback. The curated catalogue and exoplanet contributor's data are preserved. See [the integration guide](docs/LIVE_NASA_API.md) for the API contract, tests, deployment constraints and changed-file map.


The Missions page also uses three open, non-NASA APIs, called through the same Express server and cache:

- [Where the ISS at?](https://wheretheiss.at/) for the station's live position
- [Launch Library 2](https://thespacedevs.com/llapi) for upcoming launches
- [Spaceflight News API](https://spaceflightnewsapi.net/) for news
