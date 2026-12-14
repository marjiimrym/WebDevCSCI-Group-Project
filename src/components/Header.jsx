 // AI-assisted - see AI-USAGE.md #4
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
// AI-assisted - see AI-USAGE.md #14.
import AuthModal from './AuthModal.jsx';
import { AnimatePresence } from 'motion/react';

const links = [
  ['/explore', 'Explore'],
  ['/favourites', 'Favourites'],
  ['/asteroids', 'Asteroids'],
  ['/gallery', 'Gallery'],
  ['/apod', 'Daily Image'],
  ['/space-weather', 'Space Weather'],
  ['/compare', 'Compare'],
  ['/events', 'Events'],
  ['/missions', 'Missions'],
  ['/about', 'About'],
];

export default function Header() {
  const { user, logout } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const loginButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const wasAuthOpen = useRef(false);

  // When the modal closes, put focus back on Log in, or on Menu if the menu has closed. (AI-assisted - see AI-USAGE.md #8)
  useEffect(() => {
    if (authOpen) {
      wasAuthOpen.current = true;
    } else if (wasAuthOpen.current) {
      wasAuthOpen.current = false;
      const login = loginButtonRef.current;
      (login?.checkVisibility() ? login : menuButtonRef.current)?.focus();
    }
  }, [authOpen]);
  const { pathname } = useLocation();
  // The menu button only shows on phones; on wider screens the list is always visible.
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header" onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}>
      <div className="container site-header__inner">
        <Link className="brand" to="/" aria-label="Cosmic Explorer" onClick={() => setOpen(false)}>
          <span className="brand__mark" aria-hidden="true"></span>
          <span className="brand__name">Cosmic Explorer</span>
        </Link>
        {/* Close the menu when focus leaves it, so the focused element is never hidden behind the open sheet (WCAG 2.4.11). */}
        <nav
          className={`site-nav${open ? ' is-open' : ''}`}
          aria-label="Main"
          onClick={(event) => event.target.closest('a, .site-nav__auth button') && setOpen(false)}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
        >
          <button
            className="nav-toggle"
            ref={menuButtonRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-nav-list"
            onClick={() => setOpen((isOpen) => !isOpen)}
          >
            <span className="nav-toggle__icon" aria-hidden="true"></span>
            Menu
          </button>
          <ul id="site-nav-list" className="site-nav__list" role="list">
            {links.map(([to, label]) => (
              <li key={to}>
                <NavLink
                  className={`site-nav__link${to === '/explore' && pathname.startsWith('/objects/') ? ' is-active' : ''}`}
                  to={to}
                >
                  {label}
                </NavLink>
              </li>
            ))}

            <li className="site-nav__auth">
              {user ? (
                <>
                  <span className="site-nav__user">{user.email}</span>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={logout}>
                    Log out
                  </button>
                </>
              ) : (
                <button type="button" ref={loginButtonRef} className="btn btn--primary btn--sm" onClick={() => setAuthOpen(true)}>
                  Log in
                </button>
              )}
            </li>
          </ul>
        </nav>
      </div>
      <AnimatePresence>{authOpen && <AuthModal key="header-auth" onClose={() => setAuthOpen(false)} />}</AnimatePresence>
    </header>
  );
}
