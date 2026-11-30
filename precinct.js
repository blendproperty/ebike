'use strict';

const { randomUUID } = require('node:crypto');

function normalizePoint(point) {
  if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite) ||
      Math.abs(point[0] - (-25.9997972)) > 0.03 || Math.abs(point[1] - 28.1225297) > 0.03) {
    throw Error('Draw the boundary around the Tonetti Street precinct.');
  }
  return point.map(value => Math.round(value * 1e6) / 1e6);
}

// Rings use [latitude, longitude] and close implicitly.
function normalizeBoundary(boundary) {
  if (!Array.isArray(boundary) || boundary.length < 3 || boundary.length > 64) {
    throw Error('Draw a boundary with 3 to 64 corners.');
  }
  const points = boundary.map(normalizePoint);
  if (new Set(points.map(point => point.join(','))).size !== points.length) {
    throw Error('Each boundary corner must be different.');
  }

  // Integer microdegrees keep the orientation checks exact in this small area.
  const origin = points[0];
  const vertices = points.map(point => point.map((value, i) => Math.round((value - origin[i]) * 1e6)));
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const onSegment = (a, b, p) => cross(a, b, p) === 0 &&
    p.every((value, i) => value >= Math.min(a[i], b[i]) && value <= Math.max(a[i], b[i]));
  const overlaps = (a, b, c, d) => (Math.sign(cross(a, b, c)) * Math.sign(cross(a, b, d)) < 0 &&
    Math.sign(cross(c, d, a)) * Math.sign(cross(c, d, b)) < 0) ||
    onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);

  let area = 0;
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    const prior = vertices[(i + vertices.length - 1) % vertices.length];
    if (onSegment(a, b, prior) || onSegment(prior, a, b)) throw Error('The boundary crosses or doubles back on itself.');
    area += cross(vertices[0], a, b);
    for (let j = i + 2; j < vertices.length; j++) {
      if (i === 0 && j === vertices.length - 1) continue;
      if (overlaps(a, b, vertices[j], vertices[(j + 1) % vertices.length])) {
        throw Error('The boundary crosses or doubles back on itself.');
      }
    }
  }
  if (!area) throw Error('The boundary must enclose an area.');
  return points;
}
function precinctView(state) {
  return { boundary: state.precinctBoundary ?? null, hubs: state.precinctHubs ?? [] };
}

function precinctUpdate(state, data) {
  if (!data || typeof data !== 'object') throw Error('Expected a map edit.');
  if (Object.hasOwn(data, 'boundary')) return { precinctBoundary: normalizeBoundary(data.boundary) };

  const hubs = state.precinctHubs ?? [];
  if (Object.hasOwn(data, 'removeHub')) {
    if (!hubs.some(hub => hub.id === data.removeHub)) throw Error('This hub no longer exists.');
    return { precinctHubs: hubs.filter(hub => hub.id !== data.removeHub) };
  }

  const hub = data.hub;
  const name = typeof hub?.name === 'string' ? hub.name.trim().replace(/\s+/g, ' ') : '';
  if (!name || name.length > 60) throw Error('Enter a hub name of up to 60 characters.');
  if (hub.id != null && !hubs.some(item => item.id === hub.id)) throw Error('This hub no longer exists.');
  if (hub.id == null && hubs.length >= 24) throw Error('A precinct can have up to 24 hubs.');
  if (hubs.some(item => item.id !== hub.id && item.name.toLowerCase() === name.toLowerCase())) {
    throw Error('A hub already uses this name.');
  }
  const boundary = Array.isArray(hub.boundary) && hub.boundary.length === 1
    ? [normalizePoint(hub.boundary[0])]
    : normalizeBoundary(hub.boundary);
  const entry = { id: hub.id ?? randomUUID(), name, boundary };
  return { precinctHubs: hub.id == null ? [...hubs, entry] : hubs.map(item => item.id === hub.id ? entry : item) };
}

module.exports = { normalizeBoundary, precinctView, precinctUpdate };
