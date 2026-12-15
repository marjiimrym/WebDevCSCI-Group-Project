import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import objects from '../../../data/objects.json';
import { distanceGroup, formatDuration, formatLightTime, lightSeconds } from '../../lib/cosmic-scale.js';

const bodies = objects
  .filter((object) => object.distance > 0)
  .map((object) => ({ ...object, seconds: lightSeconds(object.distance), group: distanceGroup(object.distance) }))
  .sort((a, b) => a.seconds - b.seconds);
const groups = [...new Set(bodies.map((body) => body.group))];

// The slider runs on a log scale: 1 light-second at the left, the farthest galaxy at the right.
const STEPS = 1000;
const SWEEP_MS = 16000;
const MAX_LOG = Math.log10(bodies.at(-1).seconds) + 0.12;
const toSeconds = (step) => 10 ** ((MAX_LOG * step) / STEPS);
const toStep = (seconds) => (Math.log10(Math.max(seconds, 1)) / MAX_LOG) * STEPS;
const percent = (seconds) => `${(toStep(seconds) / STEPS) * 100}%`;
const LANDMARKS = new Set(['sun', 'neptune', 'proxima-centauri', 'milky-way', 'galaxy']);

export default function LightJourney() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hoverId, setHoverId] = useState(null);
  const stepRef = useRef(0);
  const started = useRef(false);

  const seek = (value) => { stepRef.current = value; setStep(value); };

  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    let last = performance.now();
    const frame = (now) => {
      const next = Math.min(STEPS, stepRef.current + ((now - last) * STEPS) / SWEEP_MS);
      last = now;
      stepRef.current = next;
      setStep(next);
      if (next >= STEPS) { setPlaying(false); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const seconds = toSeconds(step);
  const reached = bodies.filter((body) => body.seconds <= seconds);
  const latest = reached.at(-1);
  const done = step >= STEPS;

  const toggle = () => {
    if (done) seek(0);
    setPlaying((value) => (done ? true : !value));
  };
  const startOnce = () => {
    if (started.current || reduce) return;
    started.current = true;
    setPlaying(true);
  };

  return (
    <motion.div className="journey" onViewportEnter={startOnce} viewport={{ once: true, amount: 0.45 }}>
      <div className="journey__readout">
        <p className="journey__kicker">Light has been travelling for</p>
        <p className="journey__time">{formatDuration(seconds)}</p>
        <p className="journey__count">
          It has reached <strong>{reached.length}</strong> of {bodies.length} objects
          {latest && <> · just passed <Link to={`/objects/${latest.id}`}>{latest.title}</Link></>}
        </p>
      </div>

      <div className="journey__controls">
        <button type="button" className="btn btn--primary journey__play" onClick={toggle} aria-pressed={playing}>
          <span className={`journey__icon journey__icon--${playing ? 'pause' : done ? 'replay' : 'play'}`} aria-hidden="true" />
          {playing ? 'Pause' : done ? 'Replay' : 'Send a beam of light'}
        </button>
        <label className="visually-hidden" htmlFor="journey-range">Time since light left Earth</label>
        <input
          id="journey-range"
          className="journey__range"
          type="range"
          min="0"
          max={STEPS}
          step="1"
          value={Math.round(step)}
          aria-valuetext={formatDuration(seconds)}
          onChange={(event) => { setPlaying(false); seek(Number(event.target.value)); }}
        />
      </div>

      <div className="journey__track" aria-hidden="true">
        <span className="journey__earth" title="Earth">Earth</span>
        <span className="journey__beam" style={{ width: percent(seconds) }}>
          <span className="journey__photon" />
        </span>
        {bodies.map((body) => (
          <span
            key={body.id}
            className={`journey__dot journey__dot--${body.tag.toLowerCase()}${body.seconds <= seconds ? ' is-reached' : ''}${hoverId === body.id ? ' is-hover' : ''}`}
            style={{ left: percent(body.seconds) }}
            title={`${body.title}: ${formatLightTime(body.distance)}`}
            onClick={() => { setPlaying(false); seek(Math.min(STEPS, toStep(body.seconds) + 2)); }}
          >
            {LANDMARKS.has(body.id) && <span className="journey__landmark">{body.title.replace(/^The /, '')}</span>}
          </span>
        ))}
      </div>

      <div className="journey__groups">
        {groups.map((group) => (
          <section key={group} className="journey__group" aria-label={group}>
            <h3 className="journey__group-title">{group}</h3>
            <ol className="journey__list" role="list">
              {bodies.filter((body) => body.group === group).map((body) => (
                <li key={body.id}>
                  <Link
                    to={`/objects/${body.id}`}
                    className={`journey__row${body.seconds <= seconds ? ' is-reached' : ''}`}
                    onMouseEnter={() => setHoverId(body.id)}
                    onMouseLeave={() => setHoverId(null)}
                    onFocus={() => setHoverId(body.id)}
                    onBlur={() => setHoverId(null)}
                  >
                    <span className={`journey__swatch journey__dot--${body.tag.toLowerCase()}`} aria-hidden="true" />
                    <span className="journey__name">{body.title}</span>
                    <span className="journey__light">{formatLightTime(body.distance)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </motion.div>
  );
}
