import test from 'node:test';
import assert from 'node:assert/strict';
import { distanceGroup, formatDuration, formatLightTime, nearestApproaches, sizeLabel } from '../src/lib/cosmic-scale.js';

test('light-travel time picks the largest sensible unit', () => {
  assert.equal(formatLightTime(384400), '1.3 light-seconds');        // Moon
  assert.equal(formatLightTime(150000000), '8.3 light-minutes');     // Sun
  assert.equal(formatLightTime(40100000000000), '4.2 light-years');  // Proxima Centauri
  assert.equal(formatLightTime(24000000000000000000), '2.5 million light-years'); // Andromeda
  assert.equal(formatDuration(0.2), '0.2 seconds');
});

test('asteroid sizes map to everyday objects', () => {
  assert.equal(sizeLabel(4), 'car-sized');
  assert.equal(sizeLabel(25), 'bus-sized');
  assert.equal(sizeLabel(250), 'stadium-sized');
  assert.equal(sizeLabel(5000), 'mountain-sized');
});

test('nearest approaches prefer upcoming flybys, then fall back to all', () => {
  const list = [
    { id: 'past-close', approachDate: '2026-01-01', missDistanceKm: 1 },
    { id: 'soon-far', approachDate: '2026-12-20', missDistanceKm: 900 },
    { id: 'soon-near', approachDate: '2026-12-18', missDistanceKm: 50 },
  ];
  assert.deepEqual(nearestApproaches(list, '2026-12-15', 2).map((a) => a.id), ['soon-near', 'soon-far']);
  assert.deepEqual(nearestApproaches(list, '2026-12-15', 3).map((a) => a.id), ['past-close', 'soon-near', 'soon-far']);
});

test('distance groups split the catalogue into four bands', () => {
  assert.equal(distanceGroup(225000000), 'Solar System');
  assert.equal(distanceGroup(81400000000000), 'Nearby stars');
  assert.equal(distanceGroup(8140000000000000), 'Across the Milky Way');
  assert.equal(distanceGroup(24000000000000000000), 'Other galaxies');
});
