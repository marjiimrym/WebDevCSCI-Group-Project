// AI-assisted - see AI-USAGE.md #4, #14 and #16.
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext.jsx';
import { isActive, navigation } from '../data/navigation.js';
import AuthModal from './AuthModal.jsx';
import NavGroup from './NavGroup.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [authOpen, setAuthOpen] = useState(false);
  // The Menu button only shows on compact screens; on wide ones the list is always visible.
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const navRef = useRef(null);
  const menuButtonRef = useRef(null);
  const authButtonRef = useRef(null);

  // Once the modal has gone, put focus back on the auth button, or on Menu on compact screens, where the menu has closed. (AI-assisted - see AI-USAGE.md #8)
  // The page stays inert while the modal animates out, so this waits for the exit to finish and the modal to unmount.
  function restoreFocus() {
    requestAnimationFrame(() => {
      const menuButton = menuButtonRef.current;
      (menuButton?.checkVisibility() ? menuButton : authButtonRef.current)?.focus();
    });
  }

  const anyOpen = menuOpen || openGroup !== null;

  function closeAll() {
    setMenuOpen(false);
    setOpenGroup(null);
  }

  // While something is open, a press outside the navigation or Escape closes it.
  useEffect(() => {
    if (!anyOpen) return undefined;
    const onPointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) closeAll();
    };
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      // The first expanded button is Menu on compact screens and the open group's button on wide ones.
      navRef.current?.querySelector('[aria-expanded="true"]')?.focus();
      closeAll();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [anyOpen]);

  function toggleMenu() {
    // Open the menu with the current page's section already expanded.
    setOpenGroup(menuOpen ? null : navigation.find((entry) => entry.items && isActive(entry, pathname))?.id ?? null);
    setMenuOpen(!menuOpen);
  }

  return (
    <header className="site-header">
      <div className="site-header__bar">
        <Link className="brand" to="/" aria-label="Cosmic Explorer">
          <span className="brand__mark" aria-hidden="true"></span>
          <span className="brand__name">Cosmic Explorer</span>
        </Link>
        {/* Close everything when focus leaves, so the focused element is never hidden behind the open menu (WCAG 2.4.11). */}
        <nav
          ref={navRef}
          className={`site-nav${menuOpen ? ' is-open' : ''}`}
          aria-label="Main"
          onClick={(event) => event.target.closest('a, .site-nav__auth button') && closeAll()}
          onBlur={({ currentTarget, relatedTarget }) => relatedTarget && !currentTarget.contains(relatedTarget) && closeAll()}
        >
          <button
            className="nav-toggle"
            ref={menuButtonRef}
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="site-nav-menu"
            onClick={toggleMenu}
          >
            <span className="nav-toggle__icon" aria-hidden="true"></span>
          </button>
          <div id="site-nav-menu" className="site-nav__menu">
            <ul className="site-nav__list" role="list">
              {navigation.map((entry) => (entry.items ? (
                <NavGroup
                  key={entry.id}
                  group={entry}
                  pathname={pathname}
                  open={openGroup === entry.id}
                  onToggle={() => setOpenGroup(openGroup === entry.id ? null : entry.id)}
                  // In the compact menu a section stays open, so the links below it do not move under the pointer.
                  onFocusLeave={() => !menuOpen && setOpenGroup(null)}
                >
                  {entry.id === 'my-space' && user && (
                    <p className="site-nav__user">Signed in as <span>{user.email}</span></p>
                  )}
                </NavGroup>
              ) : (
                <li key={entry.to}>
                  <NavLink className={`site-nav__link${isActive(entry, pathname) ? ' is-active' : ''}`} to={entry.to}>
                    {entry.label}
                  </NavLink>
                </li>
              )))}
            </ul>
            <div className="site-nav__auth">
              {user ? (
                <button type="button" ref={authButtonRef} className="btn btn--ghost btn--sm" onClick={logout}>
                  Log out
                </button>
              ) : (
                <button type="button" ref={authButtonRef} className="btn btn--primary btn--sm" onClick={() => setAuthOpen(true)}>
                  Log in
                </button>
              )}
            </div>
          </div>
        </nav>
      </div>
      <AnimatePresence onExitComplete={restoreFocus}>{authOpen && <AuthModal key="header-auth" onClose={() => setAuthOpen(false)} />}</AnimatePresence>
    </header>
  );
}
