// AI-assisted - see AI-USAGE.md #14.
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
// AI-assisted - see AI-USAGE.md #5.
import NasaHighlights from '../components/NasaHighlights.jsx';
import HeroBackdrop from '../components/ui/HeroBackdrop.jsx';
import ScrollReveal from '../components/motion/ScrollReveal.jsx';
import LiveTiles from '../components/home/LiveTiles.jsx';
import LightJourney from '../components/home/LightJourney.jsx';
import AsteroidRadar from '../components/home/AsteroidRadar.jsx';
import objects from '../../data/objects.json';
import events from '../../data/events.json';
import '../../assets/css/home.css';
import '../../assets/css/events-calendar.css';

const longDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' });

const rise = (delay, y = 18) => ({ initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] } });

export default function HomePage() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const enter = (delay, y) => (reduce ? {} : rise(delay, y));
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((event) => event.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

  const search = (event) => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get('q')?.toString().trim() ?? '';
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <main id="main" tabIndex={-1}>
        {/* Hero */}
        <section className="hero hero--home" aria-labelledby="hero-title">
            <HeroBackdrop variant="home" />

            <div className="container hero__inner">
                <motion.p className="eyebrow" {...enter(0, 12)}>
                    <span className="live-dot" aria-hidden="true" /> Live from NASA and the ISS
                </motion.p>
                <h1 id="hero-title" className="hero__title">
                    <motion.span className="hero__line" {...enter(0.08, 24)}>Explore 26 objects.</motion.span>{' '}
                    <motion.span className="hero__line hero__line--accent" {...enter(0.2, 24)}>An astronomy catalogue.</motion.span>
                </h1>
                <motion.p className="lede hero__lede" {...enter(0.34, 14)}>From the Moon, 1.3 light-seconds away, to a galaxy whose light left 23 million years ago, alongside what is passing Earth this week.</motion.p>

                <motion.form className="hero-search" role="search" onSubmit={search} {...enter(0.44, 12)}>
                    <label className="visually-hidden" htmlFor="hero-q">Search the catalogue</label>
                    <input id="hero-q" name="q" type="search" list="hero-objects" placeholder="Search Mars, Sirius, Andromeda…" autoComplete="off" />
                    <datalist id="hero-objects">
                        {objects.map((object) => <option key={object.id} value={object.title} />)}
                    </datalist>
                    <button className="btn btn--primary" type="submit">Search <span className="arrow" aria-hidden="true">→</span></button>
                </motion.form>
                <motion.div className="hero__actions" {...enter(0.5, 12)}>
                    <Link className="text-link" to="/explore">Open the catalogue <span className="arrow" aria-hidden="true">→</span></Link>
                    <a className="text-link" href="#discover">Race a beam of light <span className="arrow" aria-hidden="true">↓</span></a>
                </motion.div>

                <LiveTiles />
            </div>
        </section>

        {/* Light-speed journey across the catalogue */}
        <section id="discover" className="section" aria-labelledby="journey-title">
            <div className="container">
                <ScrollReveal className="section-head">
                    <div>
                        <p className="section-label">Scale</p>
                        <h2 id="journey-title" className="section-title">How far is everything?</h2>
                    </div>
                    <div className="section-head__aside">
                        <p className="text">Light is the fastest thing there is, and it still takes years to reach the nearest star. Press play, or drag the slider, to follow one beam from Earth past all 26 objects.</p>
                    </div>
                </ScrollReveal>
                <LightJourney />
            </div>
        </section>

        {/* Near-Earth asteroid radar */}
        <section className="section section--alt" aria-labelledby="radar-title">
            <div className="container">
                <ScrollReveal className="section-head">
                    <div>
                        <p className="section-label">Close calls</p>
                        <h2 id="radar-title" className="section-title">Passing Earth soon.</h2>
                    </div>
                    <div className="section-head__aside">
                        <p className="text">The six closest asteroid flybys NASA is tracking. Rings mark the Moon’s distance and ten and a hundred times it. Pick a rock to see how big and how fast it is.</p>
                        <Link className="text-link" to="/asteroids">All tracked approaches <span className="arrow" aria-hidden="true">→</span></Link>
                    </div>
                </ScrollReveal>
                <AsteroidRadar />
            </div>
        </section>

        <NasaHighlights />

        {/* Coming up in the sky */}
        <section className="section" aria-labelledby="upcoming-title">
            <div className="container">
                <div className="section-head">
                    <div>
                        <p className="section-label">Coming up</p>
                        <h2 id="upcoming-title" className="section-title">Next in the sky.</h2>
                    </div>
                    <div className="section-head__aside">
                        <Link className="text-link" to="/events">Full sky calendar <span className="arrow" aria-hidden="true">→</span></Link>
                    </div>
                </div>
                {upcoming.length ? (
                    <ol className="upcoming" role="list">
                        {upcoming.map((event) => (
                            <li key={event.id} className={`upcoming__item type-${event.type}`}>
                                <time className="upcoming__date" dateTime={event.date}>{longDate(event.date)}</time>
                                <h3 className="upcoming__title">{event.title}</h3>
                                <p className="text">{event.text}</p>
                                {event.details?.[0] && <p className="upcoming__detail">{event.details[0][0]}: <span>{event.details[0][1]}</span></p>}
                            </li>
                        ))}
                    </ol>
                ) : <p className="text">No events listed yet. <Link className="text-link" to="/events">See the full calendar →</Link></p>}
            </div>
        </section>

        {/* Closing line */}
        <section className="section cta" aria-labelledby="cta-title">
            <div className="container cta__inner">
                <h2 id="cta-title" className="section-title">Find anything in the catalogue.</h2>
                <div className="cta__actions">
                    <Link className="btn btn--primary btn--lg" to="/explore">Open the catalogue <span className="arrow" aria-hidden="true">→</span></Link>
                </div>
                <p className="cta__credit">Data: NASA APOD, NeoWs, DONKI, Image Library and Where the ISS At.</p>
            </div>
        </section>
    </main>
  );
}
