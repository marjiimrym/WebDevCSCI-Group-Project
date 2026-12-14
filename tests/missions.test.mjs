// AI-assisted - see AI-USAGE.md #14.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIss, normalizeLaunches, normalizeNews } from '../shared/missions-contract.js';
import { createMissionsService } from '../server/missions.js';
import { fetchMissionFeed } from '../src/lib/missions-client.js';
import { appendUniqueSample, buildTrackSegments, projectToMap } from '../src/lib/iss-tracking.js';

test('normalizeIss formats Where the ISS at? telemetry', () => {
  const iss = normalizeIss({
    id: 25544,
    name: 'iss',
    latitude: -34.25,
    longitude: -52.19,
    altitude: 432.71,
    velocity: 27538.4,
    visibility: 'eclipsed',
    footprint: 4572.2,
    timestamp: 1795920000,
  });
  assert.equal(iss.name, 'ISS');
  assert.equal(iss.latitude, -34.25);
  assert.equal(iss.longitude, -52.19);
  assert.equal(iss.altitudeKm, 432.71);
  assert.equal(iss.velocityKph, 27538.4);
  assert.equal(iss.visibility, 'eclipsed');
  assert.equal(iss.footprintKm, 4572.2);
});

test('normalizeIss leaves missing optional telemetry and timestamps unavailable', () => {
  const iss = normalizeIss({ latitude: 12.5, longitude: -45.2, altitude: null, velocity: '', footprint: undefined });
  assert.equal(iss.latitude, 12.5);
  assert.equal(iss.longitude, -45.2);
  assert.equal(iss.altitudeKm, null);
  assert.equal(iss.velocityKph, null);
  assert.equal(iss.footprintKm, null);
  assert.equal(iss.visibility, null);
  assert.equal(iss.timestamp, null);
});

test('ISS trail rejects duplicate samples and splits at the antimeridian', () => {
  const first = { latitude: 1, longitude: 179, timestamp: 100 };
  const duplicate = appendUniqueSample([first], first);
  assert.equal(duplicate.length, 1);
  const trail = appendUniqueSample(duplicate, { latitude: 2, longitude: -179, timestamp: 110 });
  assert.equal(trail.length, 2);
  assert.equal(buildTrackSegments(trail).length, 0);
  assert.ok(projectToMap(2, -179).x < projectToMap(1, 179).x);
});

test('normalizeLaunches extracts Launch Library 2 fields and upgrades http image links', () => {
  const launches = normalizeLaunches({
    results: [
      {
        id: 'abc-123',
        name: 'Falcon 9 Block 5 | Cygnus CRS-2 NG-25',
        status: { name: 'Go for Launch', abbrev: 'Go' },
        launch_service_provider: { name: 'SpaceX' },
        mission: { description: 'Resupply flight to ISS.', orbit: { name: 'Low Earth Orbit' } },
        pad: { location: { name: 'Cape Canaveral SFS, FL, USA' } },
        net: '2026-11-29T15:47:23Z',
        image: 'http://ll.thespacedevs.com/image.jpg',
        url: 'https://ll.thespacedevs.com/2.2.0/launch/abc-123/',
      },
    ],
  });
  assert.equal(launches.length, 1);
  assert.equal(launches[0].status, 'Go for Launch');
  assert.equal(launches[0].provider, 'SpaceX');
  assert.equal(launches[0].orbit, 'Low Earth Orbit');
  assert.equal(launches[0].padLocation, 'Cape Canaveral SFS, FL, USA');
  assert.equal(launches[0].imageUrl, 'https://ll.thespacedevs.com/image.jpg');
});

test('normalizeNews extracts Spaceflight News v4 articles', () => {
  const news = normalizeNews({
    results: [
      {
        id: 42,
        title: 'Live coverage: SpaceX launch',
        url: 'https://spaceflightnow.com/story',
        image_url: 'https://spaceflightnow.com/cover.jpg',
        news_site: 'Spaceflight Now',
        summary: 'Liftoff from pad 40.',
        published_at: '2026-11-28T10:00:00Z',
      },
    ],
  });
  assert.equal(news.length, 1);
  assert.equal(news[0].newsSite, 'Spaceflight Now');
  assert.equal(news[0].imageUrl, 'https://spaceflightnow.com/cover.jpg');
});

test('createMissionsService caches responses and serves stale cache on upstream failure', async () => {
  let clock = 1000000;
  let calls = 0;
  let fail = false;
  const service = createMissionsService(
    { enabled: true, timeoutMs: 5000 },
    {
      now: () => clock,
      fetchImpl: async () => {
        calls += 1;
        if (fail) return new Response('rate limited', { status: 429 });
        return Response.json({
          results: [
            {
              id: 'l1',
              name: 'Rocket | Payload',
              status: { name: 'Go for Launch', abbrev: 'Go' },
              launch_service_provider: { name: 'SpaceX' },
              mission: null,
              pad: { location: { name: 'Vandenberg SFB, CA, USA' } },
              net: '2026-11-30T02:26:00Z',
            },
          ],
        });
      },
    },
  );

  const first = await service.get('launches');
  assert.equal(first.meta.source, 'live');
  assert.equal(calls, 1);

  const second = await service.get('launches');
  assert.equal(second.meta.source, 'cached');
  assert.equal(calls, 1);

  clock += 16 * 60 * 1000;
  fail = true;
  const third = await service.get('launches');
  assert.equal(third.meta.source, 'cached');
  assert.equal(third.meta.stale, true);
  assert.equal(third.data.length, 1);
  assert.equal(calls, 2);
});

test('fetchMissionFeed falls back to direct public API if /api route is 404', async () => {
  const seenUrls = [];
  const result = await fetchMissionFeed('iss', {
    fetchImpl: async (url) => {
      seenUrls.push(String(url));
      if (String(url).startsWith('/api/')) {
        return new Response('Not found', { status: 404 });
      }
      return Response.json({
        id: 25544,
        name: 'iss',
        latitude: 12.5,
        longitude: -45.2,
        altitude: 420.1,
        velocity: 27600,
        visibility: 'daylight',
        footprint: 4510,
        timestamp: 1795920000,
      });
    },
  });
  assert.equal(seenUrls.length, 2);
  assert.equal(result.data.latitude, 12.5);
  assert.equal(result.data.visibility, 'daylight');
});
