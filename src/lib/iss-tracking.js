// AI-assisted - see AI-USAGE.md #14.
export function projectToMap(latitude, longitude) {
  const x = ((longitude + 180) / 360) * 1000;
  const y = ((90 - latitude) / 180) * 500;
  return { x: Math.max(12, Math.min(988, x)), y: Math.max(12, Math.min(488, y)) };
}

export function buildTrackSegments(points) {
  if (points.length < 2) return [];
  const segments = [[]];
  for (const point of points) {
    const projected = projectToMap(point.latitude, point.longitude);
    const current = segments.at(-1);
    if (current.length && Math.abs(projected.x - current.at(-1).x) > 400) segments.push([projected]);
    else current.push(projected);
  }
  return segments.filter((segment) => segment.length > 1);
}

export function appendUniqueSample(samples, sample, limit = 30) {
  if (!sample || !Number.isFinite(sample.latitude) || !Number.isFinite(sample.longitude)) return samples;
  const last = samples.at(-1);
  if (last?.timestamp === sample.timestamp && last?.latitude === sample.latitude && last?.longitude === sample.longitude) return samples;
  return [...samples.slice(-(limit - 1)), sample];
}
