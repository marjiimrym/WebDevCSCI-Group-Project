// AI-assisted - see AI-USAGE.md #18
import { useEffect, useState } from 'react';

const API_URL = 'https://spacecatalog.org/api/v1/events?from=2027-01-01&to=2027-12-31';

const typeOf = { eclipse: 'eclipse', shower: 'meteor', moon: 'moon', season: 'season', opposition: 'planet', elongation: 'planet', conjunction: 'planet' };

function toEvent(item) {
  const c = item.circumstances ?? {};
  const details = [['Time', `${item.time.slice(11, 16)} UTC`]];
  if (c.zhr) details.push(['Peak rate', `Up to ${c.zhr} an hour`]);
  if (item.kind === 'elongation') details.push(['Angle from Sun', `${Math.round(c.elongation_deg)}°`]);
  if (item.kind === 'conjunction') details.push(['Separation', `${c.separation_deg}°`]);
  return { id: item.id, type: typeOf[item.kind], date: item.time.slice(0, 10), title: item.title, text: item.summary, details };
}

let request;
const load = () => {
  request ??= fetch(API_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      return response.json();
    })
    .then((data) => data.events.filter((item) => typeOf[item.kind]).map(toEvent))
    .catch((error) => { request = undefined; throw error; });
  return request;
};

export default function useEvents() {
  const [state, setState] = useState({ events: [], status: 'loading' });
  useEffect(() => {
    let active = true;
    load()
      .then((events) => active && setState({ events, status: 'ready' }))
      .catch(() => active && setState({ events: [], status: 'error' }));
    return () => { active = false; };
  }, []);
  return state;
}