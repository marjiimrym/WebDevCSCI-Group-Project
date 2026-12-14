// AI-assisted - see AI-USAGE.md #14.
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import objects from '../../data/objects.json';
import HeroBackdrop from '../components/ui/HeroBackdrop.jsx';
import ObjectCard from '../components/ObjectCard.jsx';
import bgImage from '../../assets/images/background.jpg';
import AnimatedList from '../components/motion/AnimatedList.jsx';
// AI-assisted - see AI-USAGE.md #5.

const categories = [['all', 'All'], ['planet', 'Planets'], ['moon', 'Moons'], ['star', 'Stars'], ['galaxy', 'Galaxies'], ['nebula', 'Nebulae']];
const sorts = { distance: 'Distance from Earth', name: 'Name (A to Z)', size: 'Size' };
const sorters = {
  distance: (a, b) => a.distance - b.distance,
  name: (a, b) => a.title.localeCompare(b.title),
  size: (a, b) => b.radius - a.radius,
};

export default function ExplorePage({ favouriteIds, onToggleFavourite }) {
  const reduce = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = categories.some(([value]) => value === params.get('type')) ? params.get('type') : 'all';
  const sort = Object.hasOwn(sorts, params.get('sort')) ? params.get('sort') : 'distance';
  const results = objects
    .filter((object) => object.title.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((object) => type === 'all' || object.tag.toLowerCase() === type)
    .sort(sorters[sort]);

  function update(name, value) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set(name, value);
      return next;
    }, { replace: true });
  }

  return (
    <main id="main" tabIndex={-1}>
    <div
      className="page-bg"
      aria-hidden="true"
      style={{
        backgroundImage: `linear-gradient(rgba(8, 9, 20, 0.72), rgba(8, 9, 20, 0.9)), url(${bgImage})`,
      }}
    />
      <section className="page-hero page-hero--explore" aria-labelledby="page-title">
        <HeroBackdrop variant="catalogue" />
        <div className="container">
          <motion.p className="eyebrow" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.48 }}>The catalogue</motion.p>
          <motion.h1 id="page-title" className="page-hero__title" initial={reduce ? false : { opacity: 0, y: 36, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduce ? 0 : 0.68, delay: reduce ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}>Explore<br />the cosmos</motion.h1>
          <motion.p className="lede page-hero__lede" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.28, ease: 'easeOut' }}>Twenty-six planets, moons, stars, galaxies and nebulae — from your own backyard to a galaxy 23 million light-years away.</motion.p>
        </div>
      </section>
      <motion.div className="container toolbar-wrap" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.52, delay: reduce ? 0 : 0.42, ease: 'easeOut' }}>
        <form className="toolbar" role="search" aria-label="Search, filter and sort objects" onSubmit={(event) => event.preventDefault()}>
          <div className="field toolbar__search">
            <label className="field__label" htmlFor="q">Search</label>
            <div className="search">
              <input className="input" id="q" name="q" type="search" placeholder="Search by name, e.g. Saturn" autoComplete="off" value={q} onChange={(event) => update('q', event.target.value)} />
            </div>
          </div>
          <fieldset className="field toolbar__filter">
            <legend className="field__label">Type of object</legend>
            <div className="chips">
              {categories.map(([value, label]) => (
                <label className="chip" key={value}>
                  <input type="radio" name="type" value={value} checked={type === value} onChange={() => update('type', value)} />
                  <span className="chip__face">{label} <span className="chip__count">{value === 'all' ? objects.length : objects.filter((object) => object.tag.toLowerCase() === value).length}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field toolbar__sort">
            <label className="field__label" htmlFor="sort">Sort by</label>
            <select className="select" id="sort" name="sort" value={sort} onChange={(event) => update('sort', event.target.value)}>
              {Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </form>
      </motion.div>
      <section className="results" aria-labelledby="results-title">
        <div className="container">
          <div className="results__bar">
            <h2 id="results-title" className="results__count" aria-live="polite">Showing <strong>{results.length}</strong> of {objects.length} objects · sorted by {sorts[sort].toLowerCase()}</h2>
          </div>
          <AnimatedList className="card-grid" role="list" limit={4}>
            {results.map((object) => (
              <li key={object.id}>
                <ObjectCard object={object} isFavourite={favouriteIds.includes(object.id)} onToggleFavourite={() => onToggleFavourite(object.id)} />
              </li>
            ))}
          </AnimatedList>
          {results.length === 0 && <p className="results__status">No objects match. Try a different name or filter.</p>}
        </div>
      </section>
    </main>
  );
}
