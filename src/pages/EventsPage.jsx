import { useSearchParams } from 'react-router-dom';
import events from '../../data/events.json';
import '../../assets/css/events-timeline.css';

const YEAR = 2027;
const categories = [['all', 'All'], ['eclipse', 'Eclipses'], ['meteor', 'Meteor showers'], ['planet', 'Planets'], ['moon', 'Moon phases'], ['season', 'Seasons']];
const typeLabels = { eclipse: 'Eclipse', meteor: 'Meteor shower', planet: 'Planets', moon: 'Moon phase', season: 'Seasons' };
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const fmt = (iso, options) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'UTC', ...options });
const monthOf = (iso) => Number(iso.slice(5, 7)) - 1;
const count = (type) => events.filter((event) => event.type === type).length;
const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));

function EventDate({ date, end }) {
  const crossesMonth = end && monthOf(end) !== monthOf(date);
  const lastDay = end && !crossesMonth ? `–${Number(end.slice(8, 10))}` : '';
  return (
    <p className="timeline__date">
      <time className="timeline__day" dateTime={date}>{fmt(date, { month: 'short', day: 'numeric' })}{lastDay}</time>
      <span className="timeline__note">
        {crossesMonth ? `to ${fmt(end, { month: 'short', day: 'numeric' })}, peak night` : end ? 'Peak night' : fmt(date, { weekday: 'long' })}
      </span>
    </p>
  );
}

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = categories.some(([value]) => value === params.get('type')) ? params.get('type') : 'all';
  const monthParam = Number(params.get('month'));

  const month = Number.isInteger(monthParam) && monthParam >= 1 && monthParam <= 12 ? monthParam - 1 : null;

  const filtered = sorted.filter((event) => event.title.toLowerCase().includes(q.trim().toLowerCase()) && (type === 'all' || event.type === type));
  const shown = month === null ? filtered : filtered.filter((event) => monthOf(event.date) === month);
  const groups = [...Map.groupBy(shown, (event) => monthOf(event.date))];
  const plural = shown.length === 1 ? 'event' : 'events';
  const period = month === null ? `${YEAR}` : `${monthNames[month]} ${YEAR}`;

  function update(changes) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(changes).forEach(([name, value]) => (value === null ? next.delete(name) : next.set(name, value)));
      return next;
    }, { replace: true });
  }

  return (
    <main id="main" tabIndex={-1}>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="sky" aria-hidden="true"></div>
        <div className="orbits" aria-hidden="true"><span className="orbits__body"></span></div>
        <div className="container">
          <p className="eyebrow">Events</p>
          <h1 id="page-title" className="page-hero__title">Celestial events in 2027</h1>
          <p className="lede page-hero__lede">Eclipses, meteor showers, moon phases, planets and seasons through 2027, with notes on moonlight and what to bring.</p>
          <dl className="stats">
            {[['Events', events.length]].map(([label, value]) => (
              <div className="stat" key={label}><dt className="stat__label">{label}</dt><dd className="stat__value">{value}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <div className="container toolbar-wrap">
        <form className="toolbar" role="search" aria-label="Search and filter events" onSubmit={(event) => event.preventDefault()}>
          <div className="field toolbar__search">
            <label className="field__label" htmlFor="q">Search</label>
            <div className="search">
              <input className="input" id="q" name="q" type="search" placeholder="Search by name, e.g. Eclipse" autoComplete="off" value={q} onChange={(event) => update({ q: event.target.value })} />
            </div>
          </div>
          <fieldset className="field toolbar__filter">
            <legend className="field__label">Type of event</legend>
            <div className="chips">
              {categories.map(([value, label]) => (
                <label className="chip" key={value}>
                  <input type="radio" name="type" value={value} checked={type === value} onChange={() => update({ type: value })} />
                  <span className="chip__face">{label} <span className="chip__count">{value === 'all' ? events.length : count(value)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field toolbar__sort">
            <label className="field__label" htmlFor="month">Month</label>
            <select className="select" id="month" name="month" value={month === null ? 0 : month + 1} onChange={(event) => update({ month: Number(event.target.value) || null, day: null })}>
              <option value={0}>All year ({filtered.length})</option>
              {monthNames.map((name, index) => <option key={name} value={index + 1}>{name} ({filtered.filter((event) => monthOf(event.date) === index).length})</option>)}
            </select>
          </div>
        </form>
      </div>

      <section className="results" aria-labelledby="results-title">
        <div className="container">
          <div className="results__bar">
            <h2 id="results-title" className="results__count" aria-live="polite">
              Showing <strong>{shown.length}</strong> {plural} in {period}
            </h2>
            {month !== null && <button type="button" className="text-link" onClick={() => update({ month: null, day: null })}>Show the whole year</button>}
          </div>

          {groups.map(([index, items]) => (
            <section className="timeline-month" key={index} aria-labelledby={`month-${index}`}>
              <h3 id={`month-${index}`} className="timeline-month__title">{monthNames[index]}</h3>
              <ol className="timeline" role="list">
                {items.map((event) => (
                  <li key={event.id} className={`timeline__item type-${event.type}`}>
                    <EventDate date={event.date} end={event.end} />
                    <span className="timeline__marker" aria-hidden="true"></span>
                    <article className={`card timeline__card type-${event.type}`}>
                      <div className="card__body">
                        <p className="category">{typeLabels[event.type]}</p>
                        <h4 className="card__title">{event.title}</h4>
                        <p className="text">{event.text}</p>
                        <dl className="card__meta">
                          {event.details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                        </dl>
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          {shown.length === 0 && <p className="results__status">No events match in {period}. Try another month or a different filter.</p>}
        </div>
      </section>
    </main>
  );
}