import { angleDelta, clamp } from './config.js';

function spline(a, b, c, d, t) {
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2
    + (-a + 3 * b - 3 * c + d) * t ** 3);
}

export function makeTrack(anchors) {
  const points = [];
  let distance = 0;
  for (let index = 0; index < anchors.length; index++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(offset => anchors[(index + offset + anchors.length) % anchors.length]);
    for (let step = 0; step < 24; step++) {
      const [x, y] = b.map((_, axis) => spline(a[axis], b[axis], c[axis], d[axis], step / 24));
      const last = points.at(-1);
      if (last) distance += Math.hypot(x - last.x, y - last.y);
      points.push({ x, y, s: distance });
    }
  }
  const first = points[0];
  const last = points.at(-1);
  const length = distance + Math.hypot(first.x - last.x, first.y - last.y);
  const wrap = s => ((s % length) + length) % length;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    a.angle = Math.atan2(b.y - a.y, b.x - a.x);
    a.span = Math.hypot(b.x - a.x, b.y - a.y);
    a.dx = (b.x - a.x) / a.span;
    a.dy = (b.y - a.y) / a.span;
  }

  function trackAt(progress, offset = 0) {
    const s = wrap(progress);
    let lo = 0;
    let hi = points.length;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].s <= s) lo = mid;
      else hi = mid;
    }
    const a = points[lo];
    return { x: a.x + a.dx * (s - a.s) - a.dy * offset, y: a.y + a.dy * (s - a.s) + a.dx * offset, angle: a.angle };
  }

  function project(x, y) {
    let best = Infinity;
    let s = 0;
    for (const p of points) {
      const along = clamp((x - p.x) * p.dx + (y - p.y) * p.dy, 0, p.span);
      const dx = x - p.x - p.dx * along;
      const dy = y - p.y - p.dy * along;
      const squared = dx * dx + dy * dy;
      if (squared >= best) continue;
      best = squared;
      s = p.s + along;
    }
    return { s: wrap(s), distance: Math.sqrt(best) };
  }

  function circuitDelta(a, b) {
    return wrap(a - b + length / 2) - length / 2;
  }

  function cornerSpeed(s) {
    let limit = 302;
    for (let ahead = 0; ahead <= 205; ahead += 15) {
      const a = trackAt(s + ahead - 18).angle;
      const b = trackAt(s + ahead + 18).angle;
      const bend = Math.abs(angleDelta(b, a));
      const local = 310 / (1 + bend * 1.95);
      limit = Math.min(limit, Math.sqrt(local ** 2 + 2 * 215 * ahead));
    }
    return limit;
  }

  return { points, length, trackAt, project, circuitDelta, cornerSpeed };
}
