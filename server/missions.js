//this code is responsible for in-memory cached proxy service for /api/iss, /api/launches, and /api/news.
//See AI-USAGE.md

import { MISSION_ENDPOINTS, MISSION_NORMALIZERS } from '../shared/missions-contract.js';

const DEFAULT_TTLS = {
  iss: 4000,
  launches: 15 * 60 * 1000,
  news: 10 * 60 * 1000,
};

export function createMissionsService(config, { fetchImpl = fetch, now = Date.now } = {}) {
  const cache = new Map();
  const inFlight = new Map();

  async function get(kind) {
    const url = MISSION_ENDPOINTS[kind];
    const normalize = MISSION_NORMALIZERS[kind];
    const ttl = DEFAULT_TTLS[kind];
    if (!url || !normalize) throw new Error(`Unknown mission feed: ${kind}`);

    const entry = cache.get(kind);
    const current = now();
    if (entry && current - entry.fetchedAtMs < ttl) {
      return {
        data: entry.data,
        meta: {
          source: 'cached',
          cached: true,
          stale: false,
          fetchedAt: entry.fetchedAt,
          message: null,
        },
      };
    }

    if (!config.enabled) {
      if (entry) {
        return {
          data: entry.data,
          meta: {
            source: 'cached',
            cached: true,
            stale: true,
            fetchedAt: entry.fetchedAt,
            message: 'The live updated are disabled. Showing cached telemetry.',
          },
        };
      }
      return {
        data: kind === 'iss' ? null : [],
        meta: {
          source: 'disabled',
          cached: false,
          stale: true,
          fetchedAt: null,
          message: 'Live updates are disabled.',
        },
      };
    }

    if (!inFlight.has(kind)) {
      const task = (async () => {
        try {
          const response = await fetchImpl(url, {
            signal: AbortSignal.timeout(config.timeoutMs || 8000),
            headers: { Accept: 'application/json', 'User-Agent': 'CosmicExplorer/1.0' },
          });
          if (!response.ok) {
            throw new Error(`Upstream HTTP ${response.status}`);
          }
          const payload = await response.json();
          const normalized = normalize(payload);
          const fetchedAtMs = now();
          const saved = {
            data: normalized,
            fetchedAtMs,
            fetchedAt: new Date(fetchedAtMs).toISOString(),
          };
          cache.set(kind, saved);
          return saved;
        } finally {
          inFlight.delete(kind);
        }
      })();
      inFlight.set(kind, task);
    }

    try {
      const saved = await inFlight.get(kind);
      return {
        data: saved.data,
        meta: {
          source: 'live',
          cached: false,
          stale: false,
          fetchedAt: saved.fetchedAt,
          message: null,
        },
      };
    } catch {
      if (entry) {
        return {
          data: entry.data,
          meta: {
            source: 'cached',
            cached: true,
            stale: true,
            fetchedAt: entry.fetchedAt,
            message: 'Upstream temporarily unavailable. Showing cached data.',
          },
        };
      }
      return {
        data: kind === 'iss' ? null : [],
        meta: {
          source: 'unavailable',
          cached: false,
          stale: true,
          fetchedAt: null,
          message: 'Mission telemetry is temporarily unavailable. Please try again shortly.',
        },
      };
    }
  }

  return { get };
}