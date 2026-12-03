import { HALF_ROAD } from './config.js';

const lifetime = 60;
const capacity = 7200;
const interval = 0.025;

export function createDriftMarks() {
  return { segments: [], previous: new Map() };
}

export function recordDriftMark(race, car, sliding) {
  const { segments, previous } = race.driftMarks;
  if (!sliding || car.speed < 65 || car.finish !== null) {
    previous.delete(car);
    return;
  }
  const last = previous.get(car);
  if (last && race.time - last.time < interval - 1e-6) return;
  const sin = Math.sin(car.heading);
  const cos = Math.cos(car.heading);
  const x = car.x - cos * 9;
  const y = car.y - sin * 9;
  const left = [x - sin * 6, y + cos * 6];
  const right = [x + sin * 6, y - cos * 6];
  if ([left, right].some(([tx, ty]) => race.track.project(tx, ty).distance > HALF_ROAD - 1)) {
    previous.delete(car);
    return;
  }
  const sample = { left, right, time: race.time };
  if (last) segments.push({ from: last, to: sample });
  previous.set(car, sample);
}

export function trimDriftMarks({ segments }, time) {
  while (segments.length && (segments.length > capacity || time - segments[0].to.time >= lifetime)) {
    segments.shift();
  }
}

export function drawDriftMarks(ctx, { segments }, time) {
  ctx.save();
  ctx.strokeStyle = '#e0e6e3';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (const { from, to } of segments) {
    const freshness = Math.max(0, 1 - (time - to.time) / lifetime);
    ctx.globalAlpha = 0.88 * freshness ** 5;
    ctx.beginPath();
    ctx.moveTo(...from.left);
    ctx.lineTo(...to.left);
    ctx.moveTo(...from.right);
    ctx.lineTo(...to.right);
    ctx.stroke();
  }
  ctx.restore();
}
