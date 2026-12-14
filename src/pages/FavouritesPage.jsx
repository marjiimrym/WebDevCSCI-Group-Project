import { useState } from 'react'; 
import { Link } from 'react-router-dom';
import objects from '../../data/objects.json';
import AuthModal from '../components/AuthModal.jsx'; 
// AI-assisted - see AI-USAGE.md #14.
import { AnimatePresence } from 'motion/react';
import ObjectCard from '../components/ObjectCard.jsx';
import HeroBackdrop from '../components/ui/HeroBackdrop.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import AnimatedList from '../components/motion/AnimatedList.jsx';

const suggestedIds = ['moon', 'mars', 'galaxy'];

export default function FavouritesPage({ favouriteIds, onToggleFavourite, syncError = '' }) {
  const { user } = useAuth();
  const [authMode, setAuthMode] = useState(null);
  const favouriteObjects = objects.filter((object) => favouriteIds.includes(object.id));
  const suggestions = objects.filter((object) => suggestedIds.includes(object.id));
  const count = favouriteObjects.length;

  //for switching description
  const statusText = user
  ? count
    ? `${count} saved ${count === 1 ? 'object' : 'objects'}, synced to ${user.email}.`
    : `Objects you save with the heart button are saved to ${user.email}.`
  : count
    ? `${count} saved ${count === 1 ? 'object' : 'objects'}, kept on this device.`
    : 'Objects you save with the heart button stay here, on this device.';

  return (
    <main id="main" tabIndex={-1}>
      <section className="page-hero" aria-labelledby="page-title">
        <HeroBackdrop variant="article" />
        <div className="container">
          <p className="eyebrow">Your shelf</p>
          <h1 id="page-title" className="page-hero__title">Favourites</h1>
          <p className="lede page-hero__lede"> {statusText}</p>

          {!user && (
            <div className="hero__actions">
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setAuthMode('signup')}>
                Create an account to sync
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAuthMode('login')}>
                Log in
              </button>
            </div>
          )}
          {syncError && <p className="auth-error" role="alert">{syncError}</p>}
        </div>
      </section>

      <section className="section section--tight" aria-label={count ? 'Saved objects' : 'Suggested objects'}>
        <div className="container">
          {count === 0 ? (
            <>
              <div className="empty-state">
                <h2 className="empty-state__title">No favourites yet.</h2>
                <p className="text">Tap the heart on any object to keep it here. These three are a good place to start.</p>
                <Link className="btn btn--primary" to="/explore">Browse all 26 objects <span className="arrow" aria-hidden="true">→</span></Link>
              </div>
              <AnimatedList className="card-grid" role="list" limit={3}>
                {suggestions.map((object) => (
                  <li key={object.id}>
                    <ObjectCard object={object} isFavourite={false} onToggleFavourite={() => onToggleFavourite(object.id)} />
                  </li>
                ))}
              </AnimatedList>
            </>
          ) : (
            <AnimatedList className="card-grid" role="list" limit={4}>
              {favouriteObjects.map((object) => (
                <li key={object.id}>
                  <ObjectCard object={object} isFavourite onToggleFavourite={() => onToggleFavourite(object.id)} />
                </li>
              ))}
            </AnimatedList>
          )}
        </div>
      </section>
      {/* this is added so that the modal renders when opened*/}
      <AnimatePresence>{authMode && <AuthModal key="favourites-auth" initialMode={authMode} onClose={() => setAuthMode(null)} />}</AnimatePresence>
    </main>
  );
}
