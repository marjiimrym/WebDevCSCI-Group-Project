// AI-assisted - see AI-USAGE.md #14.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../context/AuthContext.jsx';

function friendlyError(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with that email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Email/password sign-in is not enabled in Firebase Authentication yet.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.'; 
    default:
      return code ? `Something went wrong (${code}). Please try again.` : 'Something went wrong. Please try again.';
  }
}
export default function AuthModal({ initialMode = 'login', onClose }) {
  const { login, signup } = useAuth();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState(initialMode); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // While the modal is open, make the page behind it unreachable. (AI-assisted - see AI-USAGE.md #8)
  useEffect(() => {
    const app = document.getElementById('root');
    app?.setAttribute('inert', '');
    return () => app?.removeAttribute('inert');
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    //to enture passwords match before firebase on signup
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else await signup(email, password);
      onClose();
    } catch (err) {
      setError(friendlyError(err.code));
      console.error('Auth error:', err.code, err.message);
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(mode === 'login' ? 'signup' : 'login');
    setConfirmPassword('');
    setError('');
  }

  return createPortal(
    <motion.div className="auth-backdrop" onClick={onClose} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}>
      <motion.form
        className="auth-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.985 }}
        transition={{ duration: reduce ? 0 : 0.24, ease: 'easeOut' }}
      >
        <p className="auth-card__eyebrow">{mode === 'login' ? 'Welcome back' : 'Join the crew'}</p>
        <h2 id="auth-title" className="auth-card__title">
          {mode === 'login' ? 'Log in' : 'Create an account'}
        </h2>

        <label className="auth-field" htmlFor="auth-email">
          Email
          <input
            id="auth-email"
            className="input"
            type="email"
            autoComplete="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="auth-field" htmlFor="auth-password">
          Password
          <input
            id="auth-password"
            className="input"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {mode === 'signup' && (
          <label className="auth-field" htmlFor="auth-confirm-password">
            Confirm password
            <input
              id="auth-confirm-password"
              className="input"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </label>
        )}

        {error && <p className="auth-error" role="alert">{error}</p>}

        <button className="btn btn--primary" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>

        <p className="auth-switch">
          {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
          <button type="button" className="auth-switch__btn" onClick={switchMode}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>

        <button type="button" className="auth-close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </motion.form>
    </motion.div>,
    document.body,
  );
}
