// Turns raw km / metre values into numbers people can picture.
export const LIGHT_KM_S = 299792.458;
export const MOON_KM = 384400;
const YEAR_S = 31557600; // Julian year

export const lightSeconds = (km) => km / LIGHT_KM_S;
export const moonDistances = (km) => km / MOON_KM;

const UNITS = [
  [YEAR_S * 1e6, 'million years'],
  [YEAR_S, 'years'],
  [86400, 'days'],
  [3600, 'hours'],
  [60, 'minutes'],
  [1, 'seconds'],
];

export function formatNumber(n) {
  return n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en-US');
}

// 500 -> "8.3 minutes"; light: true -> "8.3 light-minutes"
export function formatDuration(seconds, { light = false } = {}) {
  const [size, unit] = UNITS.find(([s]) => seconds >= s) ?? UNITS.at(-1);
  const label = light ? unit.replace(/(\w+)$/, 'light-$1') : unit;
  return `${formatNumber(seconds / size)} ${label}`;
}

export const formatLightTime = (km) => formatDuration(lightSeconds(km), { light: true });

const SIZES = [[10, 'car'], [30, 'bus'], [100, 'building'], [300, 'stadium'], [1000, 'skyscraper']];
export function sizeLabel(metres) {
  return `${SIZES.find(([max]) => metres < max)?.[1] ?? 'mountain'}-sized`;
}

// Closest upcoming flybys; falls back to the whole list when the data is older than `today`.
export function nearestApproaches(asteroids, today, count) {
  const upcoming = asteroids.filter((a) => a.approachDate >= today);
  const pool = upcoming.length >= count ? upcoming : asteroids;
  return [...pool].sort((a, b) => a.missDistanceKm - b.missDistanceKm).slice(0, count);
}

export function distanceGroup(km) {
  if (km < 1e11) return 'Solar System';
  if (km < 1e15) return 'Nearby stars';
  if (km < 1e18) return 'Across the Milky Way';
  return 'Other galaxies';
}
