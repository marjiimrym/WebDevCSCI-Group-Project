//see AI-USAGE.md #10

export const MISSION_ENDPOINTS = {
  iss: 'https://api.wheretheiss.at/v1/satellites/25544',
  launches: 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=12',
  news: 'https://api.spaceflightnewsapi.net/v4/articles/?limit=12',
};

// AI-assisted - see AI-USAGE.md #14.
function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function finiteOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function httpsUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const candidate = new URL(value.trim().replace(/^http:\/\//i, 'https://'));
    if (candidate.protocol !== 'https:' || candidate.username || candidate.password) return null;
    return candidate.toString();
  } catch {
    return null;
  }
}

export function normalizeIss(payload) {
  if (!payload || typeof payload !== 'object') throw new Error('Invalid ISS telemetry payload');
  const latitude = Number(payload.latitude);
  const longitude = Number(payload.longitude);
  const altitudeKm = finiteOrNull(payload.altitude ?? payload.altitudeKm);
  const velocityKph = finiteOrNull(payload.velocity ?? payload.velocityKph);
  const footprintKm = finiteOrNull(payload.footprint ?? payload.footprintKm);
  const timestamp = finiteOrNull(payload.timestamp);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Missing ISS coordinates');
  }

  return {
    id: Number(payload.id) || 25544,
    name: cleanText(payload.name, 40).toUpperCase() || 'ISS',
    latitude,
    longitude,
    altitudeKm,
    velocityKph,
    visibility: cleanText(payload.visibility, 30).toLowerCase() || null,
    footprintKm,
    timestamp,
  };
}

export function normalizeLaunches(payload) {
  const results = Array.isArray(payload) ? payload : payload?.results;
  if (!Array.isArray(results)) throw new Error('Invalid Launch Library 2 payload');

  return results.slice(0, 12).map((item, index) => {
    if (!item || typeof item !== 'object') throw new Error('Invalid launch item');
    return {
      id: String(item.id ?? `launch-${index}`),
      name: cleanText(item.name, 220) || 'The Upcoming Orbital Mission',
      status: cleanText(item.status?.name ?? item.status, 80) || 'Scheduled',
      statusAbbrev: cleanText(item.status?.abbrev ?? item.statusAbbrev, 20) ||'TBD',
      provider: cleanText(item.launch_service_provider?.name ?? item.provider, 140) ||'Launch Provider TBD',
      description: cleanText(item.mission?.description ?? item.description, 600) ||'Details TBD.',
      orbit: cleanText(item.mission?.orbit?.name ?? item.orbit, 100) ||'Unknown',
      padLocation: cleanText(item.pad?.location?.name ?? item.pad?.name ?? item.padLocation, 160) ||'Launch Complex TBD',
      net: typeof item.net === 'string' ? item.net : null,
      imageUrl: httpsUrl(item.image ?? item.imageUrl),
      infoUrl: httpsUrl(item.url ?? item.infoUrl),
    };
  });
}

export function normalizeNews(payload) {
  const results = Array.isArray(payload) ? payload : payload?.results;
  if (!Array.isArray(results)) throw new Error('Invalid Spaceflight News payload');

  return results.slice(0, 12).map((item, index) => {
    if (!item || typeof item !== 'object') throw new Error('Invalid news item');
    const url = httpsUrl(item.url);
    if (!url) throw new Error('Missing safe article URL');
    return {
      id: String(item.id ?? `news-${index}`),
      title: cleanText(item.title, 260) || 'Spaceflight Dispatch',
      url,
      imageUrl: httpsUrl(item.image_url ?? item.imageUrl),
      newsSite: cleanText(item.news_site ?? item.newsSite, 100) || 'Spaceflight News',
      summary: cleanText(item.summary, 600),
      publishedAt: typeof (item.published_at ?? item.publishedAt) === 'string' ? (item.published_at ?? item.publishedAt) : null,
    };
  });
}

export const MISSION_NORMALIZERS = {
  iss: normalizeIss,
  launches: normalizeLaunches,
  news: normalizeNews,
};
