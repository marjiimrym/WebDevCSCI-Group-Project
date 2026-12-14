//this file is responsible for the client-side Missions data fetcher with localStorage fallback caching
//See AI-USAGE.md #10

import { MISSION_ENDPOINTS, MISSION_NORMALIZERS } from '../../shared/missions-contract.js';

const configuredBase = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
const STORAGE_PREFIX = 'cosmic-explorer:missions:v1:';

export function readCachedMissionFeed(kind) {
  try {
    const raw = globalThis.localStorage?.getItem(`${STORAGE_PREFIX}${kind}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !('data' in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedMissionFeed(kind, payload) {
  try {
    globalThis.localStorage?.setItem(`${STORAGE_PREFIX}${kind}`, JSON.stringify(payload));
  } catch {
    // Storage is full or blocked – skip caching, the page still works.
  }
}

export async function fetchMissionFeed(kind, { fetchImpl = (...args) => fetch(...args) } = {}) {
  const normalize = MISSION_NORMALIZERS[kind];
  const directUrl = MISSION_ENDPOINTS[kind];
  if (!normalize || !directUrl) throw new Error(`Unknown mission feed: ${kind}`);

  try {
    const response = await fetchImpl(`${configuredBase}/api/${kind}`, {
      signal: AbortSignal.timeout(12000),
      headers: { Accept: 'application/json' },
    });
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await response.json();
      if (response.ok && json && 'data' in json) {
        const result = {
          data: json.data,
          meta: {
            source: json.meta?.source || 'live',
            fetchedAt: json.meta?.fetchedAt || new Date().toISOString(),
            message: json.meta?.message || null,
          },
        };
        writeCachedMissionFeed(kind, result);
        return result;
      }
      if (json?.meta?.source === 'disabled' || json?.meta?.source === 'unavailable') {
        throw new Error(json.meta.message || 'Mission data is temporarily unavailable.');
      }
    }
    if (![404, 502, 504].includes(response.status)) {
      throw new Error(`Request failed (${response.status})`);
    }
  } catch (error) {
    if (error?.name !== 'TypeError' && !error?.message?.includes('Failed to fetch')) {
      throw error;
    }
  }

  //this is for fallback to direct public CORS API when Vite runs without the express proxy.
  const directResponse = await fetchImpl(directUrl, {
    signal: AbortSignal.timeout(12000),
    headers: { Accept: 'application/json' },
  });
  if (!directResponse.ok) {
    throw new Error(
      directResponse.status === 429
        ? 'You have reached the rate limit reached on upstream API. Please wait a moment and retry.'
        : `Upstream returned HTTP ${directResponse.status}.`,
    );
  }
  const rawPayload = await directResponse.json();
  const data = normalize(rawPayload);
  const result = {
    data,
    meta: {
      source: 'live',
      fetchedAt: new Date().toISOString(),
      message: null,
    },
  };
  writeCachedMissionFeed(kind, result);
  return result;
}