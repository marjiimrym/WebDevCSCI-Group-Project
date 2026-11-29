import { useCallback, useEffect, useState } from 'react';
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

function projectToMap(lat, lon) {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return {
    x: Math.max(12, Math.min(988, x)),
    y: Math.max(12, Math.min(488, y)),
  };
}

function buildTrackSegments(points) {
  if (points.length < 2) return [];
  const segments = [[]];
  for (let i = 0; i < points.length; i += 1) {
    const pt = projectToMap(points[i].latitude, points[i].longitude);
    const currentSeg = segments[segments.length - 1];
    if (currentSeg.length > 0) {
      const prev = currentSeg[currentSeg.length - 1];
      if (Math.abs(pt.x - prev.x) > 400) {
        segments.push([pt]);
        continue;
      }
    }
    currentSeg.push(pt);
  }
  return segments.filter((seg) => seg.length > 1);
}

function IssWorldMap({ iss, trail }) {
  const hasPosition = iss && Number.isFinite(iss.latitude) && Number.isFinite(iss.longitude);
  const pos = hasPosition ? projectToMap(iss.latitude, iss.longitude) : { x: 500, y: 250 };
  const trackSegments = buildTrackSegments(trail);

  return (
    <div className="iss-map-frame">
      <svg
        className="iss-map-svg"
        viewBox="0 0 1000 500"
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

        <g fill="#152238" stroke="#263b5e" strokeWidth="1.25" strokeLinejoin="round">
          <polygon points="75,92 150,72 225,75 268,95 282,126 246,162 214,178 214,205 245,228 228,236 184,198 158,175 112,150 86,120" />
          <polygon points="315,52 368,48 394,70 364,98 326,90" />
          <polygon points="244,242 292,248 338,286 355,332 325,382 296,422 276,440 264,398 256,342 238,288" />
          <polygon points="445,142 465,112 505,82 565,70 660,72 785,84 895,104 912,135 872,162 848,195 812,216 785,244 745,260 704,242 666,272 624,232 586,240 546,210 492,202 454,185" />
          <polygon points="450,118 466,110 470,126 452,132" />
          <polygon points="445,212 512,206 558,224 592,268 576,322 548,376 516,404 490,382 478,325 446,286 432,248" />
          <polygon points="592,344 606,336 604,370 590,374" />
          <polygon points="738,274 790,278 812,296 764,302 732,292" />
          <polygon points="870,142 886,136 894,162 874,168" />
          <polygon points="782,326 838,316 882,340 878,386 842,402 790,394 768,360" />
          <polygon points="908,392 924,380 928,408 912,418" />
          <polygon points="0,468 250,458 520,464 780,456 1000,466 1000,500 0,500" />
        </g>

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
          <g transform={`translate(${pos.x}, ${pos.y})`}>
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
          </g>
        )}
      </svg>
    </div>
  );
}

function IssPanel() {
  const [autoPoll, setAutoPoll] = useState(true);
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
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const result = await fetchMissionFeed('iss');
      setState({ data: result.data, meta: result.meta, loading: false, error: null });
      if (result.data && Number.isFinite(result.data.latitude) && Number.isFinite(result.data.longitude)) {
        setTrail((prev) => [...prev.slice(-29), result.data]);
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error.message || 'Unable to load ISS telemetry.',
      }));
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

  return (
    <div id="panel-iss" role="tabpanel" aria-labelledby="tab-iss" className="missions-panel">
      <div className="iss-toolbar">
        <div className="iss-toolbar__id">
          <span className="iss-toolbar__norad">NORAD ID 25544</span>
          <span aria-hidden="true">·</span>
          <span>Where the ISS at? Live Telemetry</span>
        </div>
        <div className="iss-toolbar__actions">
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
          <IssWorldMap iss={iss} trail={trail} />
        </section>

        <section className="iss-card iss-telemetry-card" aria-labelledby="iss-telemetry-heading">
          <div>
            <h2 id="iss-telemetry-heading" className="iss-telemetry-card__title">
              Orbital Telemetry
            </h2>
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
                <dd>{iss ? `${iss.altitudeKm.toFixed(2)} km` : '—'}</dd>
              </div>
              <div className="iss-metric">
                <dt>Velocity</dt>
                <dd>{iss ? `${numFmt.format(Math.round(iss.velocityKph))} km/h` : '—'}</dd>
              </div>
              <div className="iss-metric">
                <dt>Illumination</dt>
                <dd>{iss ? formatVisibility(iss.visibility) : '—'}</dd>
              </div>
              <div className="iss-metric">
                <dt>Horizon Footprint</dt>
                <dd>{iss ? `${numFmt.format(Math.round(iss.footprintKm))} km` : '—'}</dd>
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