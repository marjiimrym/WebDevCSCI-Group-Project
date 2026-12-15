import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import useNasa from '../../hooks/useNasa.js';
import { fetchMissionFeed, readCachedMissionFeed } from '../../lib/missions-client.js';
import { projectToMap } from '../../lib/iss-tracking.js';
import { moonDistances, nearestApproaches, sizeLabel } from '../../lib/cosmic-scale.js';
import events from '../../../data/events.json';
import CountUp from './CountUp.jsx';

const ISS_POLL_MS = 10000;
const oneDecimal = (n) => n.toFixed(1);
const latLabel = (n) => `${Math.abs(n).toFixed(1)}°${n >= 0 ? 'N' : 'S'}`;
const lonLabel = (n) => `${Math.abs(n).toFixed(1)}°${n >= 0 ? 'E' : 'W'}`;
const shortDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const today = () => new Date().toISOString().slice(0, 10);

function useIss() {
  const [iss, setIss] = useState(() => readCachedMissionFeed('iss')?.data ?? null);
  useEffect(() => {
    let alive = true;
    const tick = () => fetchMissionFeed('iss')
      .then((result) => { if (alive) setIss(result.data); })
      .catch(() => { /* keep the last known position */ });
    tick();
    const timer = setInterval(tick, ISS_POLL_MS);
    return () => { alive = false; clearInterval(timer); };
  }, []);
  return iss;
}

const tile = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

function Tile({ to, label, live, children, className = '' }) {
  return (
    <motion.li variants={tile} className={`live-tile ${className}`}>
      <Link to={to} className="live-tile__link">
        <p className="live-tile__label">
          {live && <span className="live-dot" aria-hidden="true" />}
          {label}
        </p>
        {children}
      </Link>
    </motion.li>
  );
}

export default function LiveTiles() {
  const reduce = useReducedMotion();
  const iss = useIss();
  const apod = useNasa('apod');
  const asteroids = useNasa('asteroids');
  const day = today();
  const closest = nearestApproaches(asteroids.data ?? [], day, 1)[0];
  const nextEvent = events.filter((event) => event.date >= day).sort((a, b) => a.date.localeCompare(b.date))[0];
  const daysAway = nextEvent ? Math.max(0, Math.round((new Date(`${nextEvent.date}T12:00:00`) - new Date(`${day}T12:00:00`)) / 864e5)) : null;
  const dot = iss ? projectToMap(iss.latitude, iss.longitude) : null;

  return (
    <motion.ul
      className="live-tiles"
      role="list"
      aria-label="Live from space"
      initial={reduce ? false : 'hidden'}
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.55 } } }}
    >
      <Tile to="/missions" label="ISS right now" live className="live-tile--iss">
        <div className="iss-mini" aria-hidden="true">
          {dot && <span className="iss-mini__dot" style={{ left: `${dot.x / 10}%`, top: `${dot.y / 5}%` }} />}
        </div>
        {iss ? (
          <>
            <p className="live-tile__value">{latLabel(iss.latitude)} {lonLabel(iss.longitude)}</p>
            <p className="live-tile__meta"><CountUp value={iss.velocityKph} /> km/h · {Math.round(iss.altitudeKm)} km up</p>
          </>
        ) : <p className="live-tile__value live-tile__value--wait">Locating…</p>}
      </Tile>

      <Tile to="/asteroids" label="Closest asteroid flyby">
        {closest ? (
          <>
            <p className="live-tile__value"><CountUp value={moonDistances(closest.missDistanceKm)} format={oneDecimal} />× Moon distance</p>
            <p className="live-tile__meta">{closest.name.replace(/^\d+\s/, '')} · {sizeLabel(closest.diameterMaxM)} · {shortDate(closest.approachDate)}</p>
          </>
        ) : <p className="live-tile__value live-tile__value--wait">Scanning…</p>}
      </Tile>

      <Tile to="/apod" label="Picture of the day" className="live-tile--apod">
        {apod.data?.imageUrl && <img className="live-tile__bg" src={apod.data.imageUrl} alt="" loading="lazy" decoding="async" />}
        {apod.data ? (
          <>
            <p className="live-tile__value live-tile__value--text">{apod.data.title}</p>
            <p className="live-tile__meta">{shortDate(apod.data.date)} · NASA APOD</p>
          </>
        ) : <p className="live-tile__value live-tile__value--wait">{apod.loading ? 'Loading…' : 'Unavailable'}</p>}
      </Tile>

      <Tile to="/events" label="Next in the sky">
        {nextEvent ? (
          <>
            <p className="live-tile__value">in <CountUp value={daysAway} /> {daysAway === 1 ? 'day' : 'days'}</p>
            <p className="live-tile__meta">{nextEvent.title} · {shortDate(nextEvent.date)}</p>
          </>
        ) : <p className="live-tile__value live-tile__value--wait">See the calendar</p>}
      </Tile>
    </motion.ul>
  );
}
