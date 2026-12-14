// AI-assisted - see AI-USAGE.md #14.
import { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import RouteEffects from './components/RouteEffects.jsx';
import HomePage from './pages/HomePage.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import FavouritesPage from './pages/FavouritesPage.jsx';
import ObjectDetailPage from './pages/ObjectDetailPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ApodPage from './pages/ApodPage.jsx';
import SpaceWeatherPage from './pages/SpaceWeatherPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import AsteroidsPage from './pages/AsteroidsPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import MissionsPage from './pages/MissionsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import legacyRoutes from './data/legacyRoutes.json';
import useFavourites from './hooks/useFavourites.js';
import PageTransition from './components/motion/PageTransition.jsx';



function LegacyRedirect({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}

function AppRoutes({ favouriteIds, onToggleFavourite, syncError }) {
    const location = useLocation();
    const [hasHydrated, setHasHydrated] = useState(false);

    useEffect(() => {
      const frame = requestAnimationFrame(() => setHasHydrated(true));
      return () => cancelAnimationFrame(frame);
    }, []);

    return (
      <PageTransition pathname={location.pathname} animate={hasHydrated}>
        <Routes location={location}>
          <Route path="/" element={<HomePage favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
          <Route path="/explore" element={<ExplorePage favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
          <Route path="/objects/:id" element={<ObjectDetailPage favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
          <Route path="/favourites" element={<FavouritesPage favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} syncError={syncError} />} />
          <Route path="/asteroids" element={<AsteroidsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/missions" element={<MissionsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/apod" element={<ApodPage />} />
          <Route path="/space-weather" element={<SpaceWeatherPage />} />
          <Route path="/compare" element={<ComparePage favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
          <Route path="/about" element={<AboutPage />} />
          {Object.entries(legacyRoutes).map(([file, to]) => (
            <Route key={file} path={file === 'index.html' ? '/index.html' : `/pages/${file}`} element={<LegacyRedirect to={to} />} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageTransition>
    );
  }

export default function App() {
  const { favouriteIds, toggleFavourite, syncError} = useFavourites();


  /*
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <Suspense fallback={<main id="main" className="section" tabIndex={-1}><p className="container" role="status">Loading object…</p></main>}>
        <RouteEffects />
        <AppRoutes favouriteIds={favouriteIds} onToggleFavourite={toggleFavourite} />
        <Routes>
          <Route path="/" element={<HomePage favouriteIds={favouriteIds} onToggleFavourite={onToggleFavourite} />} />
          <Route path="/explore" element={<ExplorePage favouriteIds={favouriteIds} onToggleFavourite={toggleFavourite} />} />
          <Route path="/objects/:id" element={<ObjectDetailPage />} />
          <Route path="/favourites" element={<FavouritesPage favouriteIds={favouriteIds} onToggleFavourite={toggleFavourite} />} />
          <Route path="/asteroids" element={<AsteroidsPage />} />
          <Route path="/about" element={<AboutPage />} />
          {Object.entries(legacyRoutes).map(([file, to]) => (
            <Route key={file} path={file === 'index.html' ? '/index.html' : `/pages/${file}`} element={<LegacyRedirect to={to} />} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
  */
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <Suspense fallback={<main id="main" className="section" tabIndex={-1}><p className="container" role="status">Loading object…</p></main>}>
        <RouteEffects />
        <AppRoutes favouriteIds={favouriteIds} onToggleFavourite={toggleFavourite} syncError = {syncError} />
      </Suspense>
      <Footer />
    </BrowserRouter>
  );
}
