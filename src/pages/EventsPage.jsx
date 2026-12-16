// AI-assisted - see AI-USAGE.md #18
import { useSearchParams } from 'react-router-dom';
import useEvents from '../../src/hooks/useEvents';
import '../../assets/css/events-calendar.css';

const YEAR = 2027;
const categories = [['all', 'All'], ['eclipse', 'Eclipses'], ['meteor', 'Meteor showers'], ['planet', 'Planets'], ['moon', 'Moon phases'], ['season', 'Seasons']];
const typeLabels = { eclipse: 'Eclipse', meteor: 'Meteor shower', planet: 'Planets', moon: 'Moon phase', season: 'Seasons' };
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const fmt = (iso, options) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'UTC', ...options });
const formatDate = (iso) => fmt(iso, { year: 'numeric', month: 'long', day: 'numeric' });
const formatRange = ({ date, end }) => {
  if (!end) return formatDate(date);
  const sameMonth = date.slice(5, 7) === end.slice(5, 7);
  return `${fmt(date, { month: 'long', day: 'numeric' })}–${fmt(end, sameMonth ? { day: 'numeric' } : { month: 'long', day: 'numeric' })}, ${YEAR}`;
};
const monthOf = (iso) => Number(iso.slice(5, 7)) - 1;
const toIso = (month, day) => `${YEAR}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const { events, status } = useEvents();
  const count = (type) => events.filter((event) => event.type === type).length;
  const q = params.get('q') ?? '';
  const type = categories.some(([value]) => value === params.get('type')) ? params.get('type') : 'all';
  const monthParam = Number(params.get('month'));
  const month = Number.isInteger(monthParam) && monthParam >= 1 && monthParam <= 12 ? monthParam - 1 : 0;
  const dayParam = Number(params.get('day'));
  const day = Number.isInteger(dayParam) && dayParam >= 1 && dayParam <= 31 ? dayParam : null;

  const filtered = events.filter((event) => event.title.toLowerCase().includes(q.trim().toLowerCase()) && (type === 'all' || event.type === type));
  const monthEvents = filtered.filter((event) => monthOf(event.date) === month);
  const byDay = Map.groupBy(monthEvents, (event) => Number(event.date.slice(8)));
  const picked = day !== null && byDay.has(day);
  const shown = picked ? byDay.get(day) : monthEvents;
  const plural = shown.length === 1 ? 'event' : 'events';

  const offset = new Date(Date.UTC(YEAR, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(YEAR, month + 1, 0)).getUTCDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  function update(changes) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(changes).forEach(([name, value]) => (value === null ? next.delete(name) : next.set(name, value)));
      return next;
    }, { replace: true });
  }
  const goToMonth = (index) => update({ month: index + 1, day: null });
  const navButton = (index, symbol, label) => (
    <button type="button" className="btn calendar__nav" onClick={() => goToMonth(index)} disabled={index < 0 || index > 11} aria-label={`${label} month${monthNames[index] ? `, ${monthNames[index]}` : ''}`}>{symbol}</button>
  );

  return (
    <main id="main" tabIndex={-1}>
      <section className="page-hero" aria-labelledby="page-title">
        <div className="sky" aria-hidden="true"></div>
        <div className="orbits" aria-hidden="true"><span className="orbits__body"></span></div>
        <div className="container">
          <p className="eyebrow">Events</p>
          <h1 id="page-title" className="page-hero__title">Celestial events in 2027</h1>
          <p className="lede page-hero__lede">Eclipses, meteor showers, moon phases, planets and seasons through 2027, with notes on moonlight and what to bring.</p>
        </div>
      </section>

      <div className="container toolbar-wrap">
        <form className="toolbar" role="search" aria-label="Search, filter and jump to a month" onSubmit={(event) => event.preventDefault()}>
          <div className="field toolbar__search">
            <label className="field__label" htmlFor="q">Search</label>
            <div className="search">
              <input className="input" id="q" name="q" type="search" placeholder="Search by name, e.g. Eclipse" autoComplete="off" value={q} onChange={(event) => update({ q: event.target.value, day: null })} />
            </div>
          </div>
          <fieldset className="field toolbar__filter">
            <legend className="field__label">Type of event</legend>
            <div className="chips">
              {categories.map(([value, label]) => (
                <label className="chip" key={value}>
                  <input type="radio" name="type" value={value} checked={type === value} onChange={() => update({ type: value, day: null })} />
                  <span className="chip__face">{label} <span className="chip__count">{value === 'all' ? events.length : count(value)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field toolbar__sort">
            <label className="field__label" htmlFor="month">Month</label>
            <select className="select" id="month" name="month" value={month + 1} onChange={(event) => goToMonth(Number(event.target.value) - 1)}>
              {monthNames.map((name, index) => <option key={name} value={index + 1}>{name} ({filtered.filter((event) => monthOf(event.date) === index).length})</option>)}
            </select>
          </div>
        </form>
      </div>

      <section className="section section--tight" aria-labelledby="calendar-title">
        <div className="container events-layout">
          <div className="calendar-panel">
            <div className="calendar__head">
              {navButton(month - 1, '←', 'Previous')}
              <h2 id="calendar-title" className="calendar__title" aria-live="polite">{monthNames[month]} {YEAR}</h2>
              {navButton(month + 1, '→', 'Next')}
            </div>
            <ul className="calendar__legend" role="list" aria-label="Event types">
              {categories.slice(1).map(([value, label]) => <li key={value} className={`type-${value}`}><span className="calendar__dot" aria-hidden="true"></span>{label}</li>)}
            </ul>
            <div className="calendar__scroll">
              <table className="calendar">
                <caption className="visually-hidden">Astronomical events in {monthNames[month]} {YEAR}. Choose a day with events to see its details below.</caption>
                <thead>
                  <tr>{weekdays.map((name) => <th key={name} scope="col"><abbr title={name}>{name.slice(0, 3)}</abbr></th>)}</tr>
                </thead>
                <tbody>
                  {weeks.map((week, weekIndex) => (
                    <tr key={weekIndex}>
                      {week.map((d, cellIndex) => {
                        const items = byDay.get(d) ?? [];
                        if (d === null) return <td key={cellIndex} className="calendar__cell calendar__cell--empty"></td>;
                        return (
                          <td key={cellIndex} className={`calendar__cell${items.length ? ' calendar__cell--has' : ''}${d === day ? ' calendar__cell--selected' : ''}`}>
                            {items.length ? (
                              <button type="button" className="calendar__day" aria-pressed={d === day} aria-label={`${formatDate(toIso(month, d))}: ${items.map((item) => item.title).join(', ')}`} onClick={() => update({ day: d === day ? null : d })}>
                                <span className="calendar__num">{d}</span>
                                <span className="calendar__events">
                                  {items.map((item) => (
                                    <span key={item.id} className={`calendar__event type-${item.type}`}>
                                      <span className="calendar__dot" aria-hidden="true"></span><span className="calendar__label">{item.title}</span>
                                    </span>
                                  ))}
                                </span>
                              </button>
                            ) : <div className="calendar__day calendar__day--plain"><span className="calendar__num">{d}</span></div>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="notes" aria-labelledby="results-title">
            <p className="eyebrow">Observing notes</p>
            <h2 id="results-title" className="notes__title" aria-live="polite">{picked ? formatDate(toIso(month, day)) : `${monthNames[month]} ${YEAR}`}</h2>
            <p className="notes__count">{shown.length} {plural}</p>
            {status === 'loading' && <p className="notes__status">Loading events…</p>}
            {status === 'error' && <p className="notes__status">Sorry, the events could not be loaded. Please try again later.</p>}
            {status === 'ready' && shown.length === 0 && <p className="notes__status">No events match in {monthNames[month]}. Try another month or a different filter.</p>}
            <ul className="notes__list" role="list">
              {shown.map((event) => (
                <li key={event.id} className={`note type-${event.type}`}>
                  <p className="note__category"><span className="calendar__dot" aria-hidden="true"></span>{typeLabels[event.type]}</p>
                  <h3 className="note__title">{event.title}</h3>
                  <p className="note__text">{event.text}</p>
                  <dl className="note__meta">
                    {[[event.end ? 'Peak night' : 'Date', formatRange(event)], ...event.details].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                  </dl>
                </li>
              ))}
            </ul>
            {picked && <button type="button" className="notes__reset" onClick={() => update({ day: null })}>Show the whole month</button>}
            <p className="notes__credit">Event data from <a href="https://spacecatalog.org">SpaceCatalog.org</a>.</p>
          </aside>
        </div>
      </section>

    </main>
  );
}