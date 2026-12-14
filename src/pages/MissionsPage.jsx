// AI-assisted - see AI-USAGE.md #14.
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import landMapUrl from '../assets/maps/natural-earth-world.svg';
import { appendUniqueSample, buildTrackSegments, projectToMap } from '../lib/iss-tracking.js';
import { useSearchParams } from 'react-router-dom';
import { fetchMissionFeed, readCachedMissionFeed } from '../lib/missions-client.js';
import earthHorizonImg from '../../assets/images/earth.png';
import newsFallbackImg from '../../assets/images/openpage.jpg';
import '../../assets/css/missions.css';

//AI was used for the graphical compoenets such as the map and the marker on the ISS Tracker
//See AI-USAGE.md


const TABS = [
  ['iss', 'ISS Live Tracker'],
  ['launches', 'Launches'],
  ['news', 'Space News'],
];

const numFmt = new Intl.NumberFormat('en-US');

function formatCoord(value, posLabel, negLabel) {
  if (!Number.isFinite(value)) return '—';
  return `${Math.abs(value).toFixed(2)}° ${value >= 0 ? posLabel : negLabel}`;
}

function formatVisibility(value) {
  if (!value) return 'Unknown';
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function formatLaunchNet(iso) {
  if (!iso) return 'NET TBD';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'NET TBD';
  return date.toUTCString();
}

function formatNewsDate(iso) {
  if (!iso) return 'Recent';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('US', { timeZone: 'UTC' });
}

function IssWorldMap({ iss, trail, zoom, follow }) {
  const hasPosition = iss && Number.isFinite(iss.latitude) && Number.isFinite(iss.longitude);
  const pos = hasPosition ? projectToMap(iss.latitude, iss.longitude) : { x: 500, y: 250 };
  const trackSegments = buildTrackSegments(trail);
  const previous = trail.length > 1 ? projectToMap(trail.at(-2).latitude, trail.at(-2).longitude) : null;
  const crossesDateLine = previous && Math.abs(pos.x - previous.x) > 400;
  const viewWidth = 1000 / zoom;
  const viewHeight = 500 / zoom;
  const viewX = follow && hasPosition ? Math.max(0, Math.min(1000 - viewWidth, pos.x - viewWidth / 2)) : (1000 - viewWidth) / 2;
  const viewY = follow && hasPosition ? Math.max(0, Math.min(500 - viewHeight, pos.y - viewHeight / 2)) : (500 - viewHeight) / 2;

  return (
    <div className="iss-map-frame">
      <svg
        className="iss-map-svg"
        viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
        role="img"
        aria-label={
          hasPosition
            ? `World map showing International Space Station at ${formatCoord(iss.latitude, 'N', 'S')}, ${formatCoord(iss.longitude, 'E', 'W')}`
            : 'World map awaiting International Space Station position'
        }
      >
        <rect width="1000" height="500" fill="#070c17" />

        <g stroke="rgba(148, 163, 184, 0.1)" strokeWidth="1" strokeDasharray="3 5">
          {[125, 250, 375, 625, 750, 875].map((x) => (
            <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="500" />
          ))}
          {[83.3, 166.7, 333.3, 416.7].map((y) => (
            <line key={`lat-${y}`} x1="0" y1={y} x2="1000" y2={y} />
          ))}
        </g>
       
        <line x1="0" y1="250" x2="1000" y2="250" stroke="rgba(148, 163, 184, 0.22)" strokeWidth="1" />
        <line x1="500" y1="0" x2="500" y2="500" stroke="rgba(148, 163, 184, 0.18)" strokeWidth="1" />

        <image className="iss-map-land" href={landMapUrl} x="0" y="0" width="1000" height="500" preserveAspectRatio="none" />

        {trackSegments.map((seg, idx) => (
          <polyline
            key={`track-${idx}`}
            fill="none"
            stroke="rgba(34, 211, 238, 0.45)"
            strokeWidth="2"
            strokeDasharray="4 4"
            points={seg.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ')}
          />
        ))}

        {hasPosition && (
          <motion.g initial={false} animate={{ x: pos.x, y: pos.y }} transition={{ duration: crossesDateLine ? 0 : 0.75, ease: 'easeOut' }}>
            <circle r="22" fill="rgba(34, 211, 238, 0.12)" />
            <circle
              className="iss-pulse-ring"
              r="18"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <g fill="#22d3ee" stroke="#070c17" strokeWidth="0.6">
              <rect x="-10" y="-1.5" width="20" height="3" rx="1" />
              <rect x="-2" y="-10" width="4" height="20" rx="1.2" />
              <rect x="-9" y="-8" width="3" height="6" rx="0.6" />
              <rect x="6" y="-8" width="3" height="6" rx="0.6" />
              <rect x="-9" y="2" width="3" height="6" rx="0.6" />
              <rect x="6" y="2" width="3" height="6" rx="0.6" />
            </g>
          </motion.g>
        )}
      </svg>
    </div>
  );
}

function IssPanel() {
  const requestInFlight = useRef(false);
  const [autoPoll, setAutoPoll] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [follow, setFollow] = useState(false);
  const [state, setState] = useState(() => {
    const cached = readCachedMissionFeed('iss');
    return {
      data: cached?.data ?? null,
      meta: cached?.meta ?? null,
      loading: true,
      error: null,
    };
  });
  const [trail, setTrail] = useState([]);

  const loadIss = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchMissionFeed('iss');
      setState({ data: result.data, meta: result.meta, loading: false, error: null });
      if (result.data && Number.isFinite(result.data.latitude) && Number.isFinite(result.data.longitude)) {
        setTrail((prev) => appendUniqueSample(prev, result.data));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error.message || 'Unable to load ISS telemetry.',
      }));
    } finally {
      requestInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void loadIss();
  }, [loadIss]);

  useEffect(() => {
    if (!autoPoll) return undefined;
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        void loadIss();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPoll, loadIss]);

  const iss = state.data;
  const sampleAge = Number.isFinite(iss?.timestamp) ? Date.now() / 1000 - iss.timestamp : Infinity;
  const telemetryStatus = !autoPoll ? 'PAUSED' : (state.error || state.meta?.stale || sampleAge < 0 || sampleAge > 30 ? 'STALE' : 'LIVE');
  const updatedAt = Number.isFinite(iss?.timestamp)
    ? new Date(iss.timestamp * 1000).toLocaleString('en-CA', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'medium', hour12: false })
    : 'Unavailable';

  return (
    <div id="panel-iss" role="tabpanel" aria-labelledby="tab-iss" className="missions-panel">
      <div className="iss-toolbar">
        <div className="iss-toolbar__id">
          <span className="iss-toolbar__norad">NORAD ID 25544</span>
          <span aria-hidden="true">·</span>
          <span>Where the ISS at? Live Telemetry</span>
        </div>
        <div className="iss-toolbar__actions">
          <span className={`iss-status iss-status--${telemetryStatus.toLowerCase()}`} role="status">
            <span aria-hidden="true" />{telemetryStatus}
          </span>
          <button
            type="button"
            className="missions-btn missions-btn--poll"
            aria-pressed={autoPoll}
            onClick={() => setAutoPoll((on) => !on)}
          >
            {autoPoll ? 'Auto-Poll: 5s On' : 'Auto-Poll: Off'}
          </button>
          <button
            type="button"
            className="missions-btn"
            onClick={() => void loadIss()}
            disabled={state.loading}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
            {state.loading && !iss ? 'Loading…' : 'Refresh Now'}
          </button>
        </div>
      </div>

      {state.error && (
        <div className="missions-alert" role="status">
          <span>{state.error}{iss ? ' Showing last received position.' : ''}</span>
          <button type="button" className="missions-btn" onClick={() => void loadIss()}>
            Retry
          </button>
        </div>
      )}

      <div className="iss-grid">
        <section className="iss-card iss-map-card" aria-label="Live orbital map">
          <div className="iss-map-controls" aria-label="Map controls">
            <button type="button" className="missions-btn" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(4, value + 0.5))} disabled={zoom >= 4}>+</button>
            <button type="button" className="missions-btn" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(1, value - 0.5))} disabled={zoom <= 1}>−</button>
            <button type="button" className="missions-btn" onClick={() => { setZoom(1); setFollow(false); }}>Reset map</button>
            <button type="button" className="missions-btn" aria-pressed={follow} onClick={() => setFollow((value) => !value)}>Follow ISS: {follow ? 'On' : 'Off'}</button>
          </div>
          <IssWorldMap iss={iss} trail={trail} zoom={zoom} follow={follow} />
          <p className="iss-map-caption">Recent ground track · {trail.length} received position samples · no predicted path<br />Map data: Natural Earth 1:110m via Menelabs VectorAtlas, CC BY 4.0</p>
        </section>

        <section className="iss-card iss-telemetry-card" aria-labelledby="iss-telemetry-heading">
          <div>
            <h2 id="iss-telemetry-heading" className="iss-telemetry-card__title">
              Orbital Telemetry
            </h2>
            <p className="iss-updated">Last update (UTC): <time dateTime={Number.isFinite(iss?.timestamp) ? new Date(iss.timestamp * 1000).toISOString() : undefined}>{updatedAt}</time></p>
            <dl className="iss-metrics">
              <div className="iss-metric">
                <dt>Latitude</dt>
                <dd className="iss-metric__value--accent">
                  {iss ? formatCoord(iss.latitude, 'N', 'S') : '—'}
                </dd>
              </div>
              <div className="iss-metric">
                <dt>Longitude</dt>
                <dd className="iss-metric__value--accent">
                  {iss ? formatCoord(iss.longitude, 'E', 'W') : '—'}
                </dd>
              </div>
              <div className="iss-metric">
                <dt>Altitude</dt>
                <dd>{Number.isFinite(iss?.altitudeKm) ? `${iss.altitudeKm.toFixed(2)} km` : '—'}</dd>
              </div>
              <div className="iss-metric">
                <dt>Velocity</dt>
                <dd>{Number.isFinite(iss?.velocityKph) ? `${numFmt.format(Math.round(iss.velocityKph))} km/h` : '—'}</dd>
              </div>
              <div className="iss-metric">
                <dt>Illumination</dt>
                <dd>{iss?.visibility ? formatVisibility(iss.visibility) : '—'}</dd>
              </div>
              <div className="iss-metric">
                <dt>Horizon Footprint</dt>
                <dd>{Number.isFinite(iss?.footprintKm) ? `${numFmt.format(Math.round(iss.footprintKm))} km` : '—'}</dd>
              </div>
            </dl>
          </div>

          <div className="iss-horizon-frame">
            <img
              className="iss-horizon-frame__img"
              src={earthHorizonImg}
              alt="Earth curvature seen from low Earth orbit"
            />
            <svg
              className="iss-horizon-frame__overlay"
              viewBox="0 0 400 155"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="iss-horizon-shade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(7, 11, 20, 0.25)" />
                  <stop offset="65%" stopColor="rgba(7, 11, 20, 0.1)" />
                  <stop offset="100%" stopColor="rgba(7, 11, 20, 0.65)" />
                </linearGradient>
              </defs>
              <rect width="400" height="155" fill="url(#iss-horizon-shade)" />
              <g fill="#0b111f" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1">
                <polygon points="315,155 345,74 360,80 332,155" />
                <polygon points="354,155 382,82 396,88 370,155" />
                <polygon points="335,62 395,86 398,78 338,54" />
              </g>
            </svg>
          </div>
        </section>
      </div>
    </div>
  );
}

function LaunchesPanel() {
  const [state, setState] = useState(() => {
    const cached = readCachedMissionFeed('launches');
    return {
      data: cached?.data ?? [],
      meta: cached?.meta ?? null,
      loading: true,
      error: null,
    };
  });

  const loadLaunches = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchMissionFeed('launches');
      setState({ data: result.data || [], meta: result.meta, loading: false, error: null });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error.message || 'Unable to load upcoming launches.',
      }));
    }
  }, []);

  useEffect(() => {
    void loadLaunches();
  }, [loadLaunches]);

  return (
    <div id="panel-launches" role="tabpanel" aria-labelledby="tab-launches" className="missions-panel">
      <div className="missions-subbar">
        <h2 className="missions-subbar__title">Upcoming Orbital Manifest</h2>
        <p className="missions-subbar__source">
          Source: launch-library-2-{state.meta?.source || 'live'}
        </p>
      </div>

      {state.error && (
        <div className="missions-alert" role="status">
          <span>{state.error}{state.data.length ? ' Showing previously cached manifest.' : ''}</span>
          <button type="button" className="missions-btn" onClick={() => void loadLaunches()}>
            Retry
          </button>
        </div>
      )}

      {state.loading && state.data.length === 0 ? (
        <div className="missions-empty" role="status">Loading upcoming orbital launches…</div>
      ) : state.data.length === 0 ? (
        <div className="missions-empty">No upcoming launches available right now.</div>
      ) : (
        <ul className="launches-grid">
          {state.data.map((launch) => {
            const isGo = /go/i.test(launch.statusAbbrev) || /go for launch/i.test(launch.status);
            return (
              <li key={launch.id}>
                <article className="launch-card">
                  <div className="launch-card__media">
                    <img
                      src={launch.imageUrl || newsFallbackImg}
                      alt={launch.name}
                      loading="lazy"
                      onError={(event) => {
                        if (event.currentTarget.src !== newsFallbackImg) {
                          event.currentTarget.src = newsFallbackImg;
                        }
                      }}
                    />
                  </div>
                  <div className="launch-card__body">
                    <p className="launch-card__status-row">
                      <span className={`launch-card__status ${isGo ? 'is-go' : 'is-tbc'}`}>
                        {launch.status}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="launch-card__provider">{launch.provider}</span>
                    </p>
                    <h3 className="launch-card__title">{launch.name}</h3>
                    <p className="launch-card__desc">{launch.description || 'Details TBD.'}</p>
                    <div className="launch-card__meta">
                      <span>NET: {formatLaunchNet(launch.net)}</span>
                      <span>{launch.orbit} · {launch.padLocation}</span>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function NewsPanel() {
  const [state, setState] = useState(() => {
    const cached = readCachedMissionFeed('news');
    return {
      data: cached?.data ?? [],
      meta: cached?.meta ?? null,
      loading: true,
      error: null,
    };
  });

  const loadNews = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchMissionFeed('news');
      setState({ data: result.data || [], meta: result.meta, loading: false, error: null });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error.message || 'Unable to load Spaceflight News dispatches.',
      }));
    }
  }, []);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  return (
    <div id="panel-news" role="tabpanel" aria-labelledby="tab-news" className="missions-panel">
      <h2 className="visually-hidden">Spaceflight News Dispatches</h2>

      {state.error && (
        <div className="missions-alert" role="status">
          <span>{state.error}{state.data.length ? ' Showing previously cached articles.' : ''}</span>
          <button type="button" className="missions-btn" onClick={() => void loadNews()}>
            Retry
          </button>
        </div>
      )}

      {state.loading && state.data.length === 0 ? (
        <div className="missions-empty" role="status">Loading spaceflight news dispatches…</div>
      ) : state.data.length === 0 ? (
        <div className="missions-empty">No spaceflight news dispatches available right now.</div>
      ) : (
        <ul className="news-grid">
          {state.data.map((article) => (
            <li key={article.id}>
              <article className="news-card">
                <div className="news-card__media">
                  <img
                    src={article.imageUrl || newsFallbackImg}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      if (event.currentTarget.src !== newsFallbackImg) {
                        event.currentTarget.src = newsFallbackImg;
                      }
                    }}
                  />
                </div>
                <div className="news-card__body">
                  <p className="news-card__meta">
                    {article.newsSite} · {formatNewsDate(article.publishedAt)}
                  </p>
                  <h3 className="news-card__title">{article.title}</h3>
                  <p className="news-card__summary">{article.summary}</p>
                  <a
                    className="news-card__link"
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read Dispatch
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MissionsPage() {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get('tab');
  const activeTab = TABS.some(([id]) => id === requestedTab) ? requestedTab : 'iss';

  function selectTab(tabId) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set('tab', tabId);
        return next;
      },
      { replace: true },
    );
  }

  // ← → Home End move between tabs, as screen readers announce (ARIA tabs pattern). AI-assisted - see AI-USAGE.md #9
  function handleTabKeyDown(event) {
    const index = TABS.findIndex(([id]) => id === activeTab);
    const targets = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const [nextId] = TABS[(targets[event.key] + TABS.length) % TABS.length];
    selectTab(nextId);
    document.getElementById(`tab-${nextId}`)?.focus();
  }

  return (
    <main id="main" tabIndex={-1} className="missions-page">
      <div className="missions-shell">
        <header className="missions-header">
          <div className="missions-header__intro">
            <h1 id="page-title" className="missions-header__title">
              Missions, ISS &amp; Space News
            </h1>
            <p className="missions-header__subtitle">
              Live orbital station tracking, Launch Library 2 manifest, and Spaceflight News dispatches.
            </p>
          </div>

          <div className="missions-tabs" role="tablist" aria-label="Missions sections">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                className="missions-tab"
                aria-selected={activeTab === id}
                aria-controls={`panel-${id}`}
                onClick={() => selectTab(id)}
                onKeyDown={handleTabKeyDown}
                tabIndex={activeTab === id ? 0 : -1}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        {activeTab === 'iss' && <IssPanel />}
        {activeTab === 'launches' && <LaunchesPanel />}
        {activeTab === 'news' && <NewsPanel />}
      </div>
    </main>
  );
}
