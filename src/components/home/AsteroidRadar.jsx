import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import useNasa from '../../hooks/useNasa.js';
import { formatNumber, moonDistances, nearestApproaches, sizeLabel } from '../../lib/cosmic-scale.js';

const C = 200; // svg centre
const MIN_LD = 0.5;
const MAX_LD = 300;
// Log scale so a flyby at 2× and one at 80× the Moon's distance both fit on screen.
const radius = (ld) => {
  const clamped = Math.min(MAX_LD, Math.max(MIN_LD, ld));
  return 34 + ((Math.log10(clamped) - Math.log10(MIN_LD)) / (Math.log10(MAX_LD) - Math.log10(MIN_LD))) * 150;
};
const RINGS = [[1, 'Moon'], [10, '10× Moon'], [100, '100× Moon']];
const longDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' });
const shortName = (name) => name.replace(/^\d+\s/, '').replace(/[()]/g, '');

export default function AsteroidRadar() {
  const reduce = useReducedMotion();
  const asteroids = useNasa('asteroids');
  const [selectedId, setSelectedId] = useState(null);
  const list = nearestApproaches(asteroids.data ?? [], new Date().toISOString().slice(0, 10), 6).map((rock, index) => {
    const ld = moonDistances(rock.missDistanceKm);
    const angle = ((index * 137.5 + 24) * Math.PI) / 180;
    const r = radius(ld);
    return { ...rock, ld, x: C + r * Math.cos(angle), y: C + r * Math.sin(angle), size: Math.min(8, Math.max(3.5, Math.log10(rock.diameterMaxM) * 2.4)) };
  });
  const selected = list.find((rock) => rock.id === selectedId) ?? list[0];

  if (!list.length) return <p className="nasa-empty">{asteroids.loading ? 'Scanning for nearby asteroids…' : 'Asteroid data is unavailable right now.'}</p>;

  return (
    <div className="radar">
      <div className="radar__scope">
        <svg viewBox="0 0 400 400" role="img" aria-label={`Radar of the ${list.length} closest asteroid flybys, drawn on a log scale around Earth`}>
          <defs>
            <radialGradient id="radar-glow">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <circle cx={C} cy={C} r="190" fill="url(#radar-glow)" />
          {RINGS.map(([ld, label]) => (
            <g key={ld} className="radar__ring">
              <circle cx={C} cy={C} r={radius(ld)} />
              <text x={C + 4} y={C - radius(ld) - 4}>{label}</text>
            </g>
          ))}
          <line className="radar__axis" x1={C - 190} y1={C} x2={C + 190} y2={C} />
          <line className="radar__axis" x1={C} y1={C - 190} x2={C} y2={C + 190} />
          {!reduce && <path className="radar__sweep" d={`M${C},${C} L${C + 190},${C} A190,190 0 0,0 ${C + 190 * Math.cos(-0.6)},${C + 190 * Math.sin(-0.6)} Z`} fill="url(#radar-sweep)" />}
          <g className={reduce ? undefined : 'radar__moon-orbit'}>
            <circle className="radar__moon" cx={C + radius(1)} cy={C} r="3.5" />
          </g>
          <circle className="radar__earth" cx={C} cy={C} r="9" />

          {selected && (
            <motion.line
              key={`path-${selected.id}`}
              className="radar__path"
              x1={C} y1={C} x2={selected.x} y2={selected.y}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          )}
          {list.map((rock, index) => (
            <g key={rock.id} className={`radar__rock${rock.hazardous ? ' is-hazard' : ''}${rock.id === selected?.id ? ' is-selected' : ''}`} onClick={() => setSelectedId(rock.id)}>
              {rock.id === selected?.id && <circle className="radar__halo" cx={rock.x} cy={rock.y} r={rock.size + 6} />}
              <motion.circle
                cx={rock.x} cy={rock.y}
                initial={reduce ? false : { r: 0 }}
                whileInView={{ r: rock.size }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + index * 0.12, type: 'spring', stiffness: 220, damping: 14 }}
                r={rock.size}
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="radar__side">
        <ol className="radar__list" role="list">
          {list.map((rock) => (
            <li key={rock.id}>
              <button
                type="button"
                className={`radar__item${rock.id === selected?.id ? ' is-selected' : ''}`}
                aria-pressed={rock.id === selected?.id}
                onClick={() => setSelectedId(rock.id)}
                onMouseEnter={() => setSelectedId(rock.id)}
              >
                <span className={`radar__pip${rock.hazardous ? ' is-hazard' : ''}`} aria-hidden="true" />
                <span className="radar__item-name">{shortName(rock.name)}</span>
                <span className="radar__item-ld">{formatNumber(rock.ld)}× Moon</span>
              </button>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
          {selected && (
            <motion.div
              key={selected.id}
              className="radar__detail"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              <p className="radar__detail-name">
                {shortName(selected.name)}
                {selected.hazardous && <span className="badge badge--hazard">Potentially hazardous</span>}
              </p>
              <p className="radar__detail-lede">
                A {sizeLabel(selected.diameterMaxM)} rock passing <strong>{formatNumber(selected.ld)} times</strong> farther away than the Moon on {longDate(selected.approachDate)}.
              </p>
              <dl className="radar__facts">
                <div><dt>Miss distance</dt><dd>{Math.round(selected.missDistanceKm).toLocaleString('en-US')} km</dd></div>
                <div><dt>Width</dt><dd>{Math.round(selected.diameterMinM)}–{Math.round(selected.diameterMaxM)} m</dd></div>
                <div><dt>Speed</dt><dd>{Math.round(selected.velocityKph).toLocaleString('en-US')} km/h</dd></div>
              </dl>
              <a className="text-link" href={selected.jplUrl} rel="external">Orbit on NASA JPL <span className="arrow" aria-hidden="true">↗</span></a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
