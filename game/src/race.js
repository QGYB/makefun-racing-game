import { angleDelta, drivers, HALF_ROAD, LAPS } from './config.js';
import { drive, gridCar, rubBumpers } from './car.js';
import { createDriftMarks, recordDriftMark, trimDriftMarks } from './driftMarks.js';
import { runRival } from './rivals.js';
import { tracks } from './tracks.js';

const SECTORS = 4;

export function newRace(playerDriver = drivers[0], track = tracks[0]) {
  const rivals = drivers.filter(driver => driver !== playerDriver);
  const cars = [playerDriver, ...rivals].map((driver, i) => gridCar(driver, i + 1, [1, 0, 2, 3][i], track));
  return { track, phase: 'title', countdown: 3, time: 0, cars, player: cars[0], driftMarks: createDriftMarks(), dust: [], sample: 0 };
}

export function startRace(race) {
  race.phase = 'countdown';
}

function recordGate(car, crossing) {
  if (car.gate > 0 && car.gate % SECTORS === 0) {
    car.laps.push(crossing - car.lapStart);
    car.lapStart = crossing;
    if (car.laps.length === LAPS) car.finish = crossing;
  }
  car.gate++;
}

function crossPlayerGate(car, oldX, oldY, time, dt, { trackAt, length }) {
  const sectorLength = length / SECTORS;
  const gateProgress = car.gate * sectorLength;
  if (Math.abs(car.progress - gateProgress) > 70) return;
  const gate = trackAt(gateProgress);
  const forwardX = Math.cos(gate.angle);
  const forwardY = Math.sin(gate.angle);
  const before = (oldX - gate.x) * forwardX + (oldY - gate.y) * forwardY;
  const after = (car.x - gate.x) * forwardX + (car.y - gate.y) * forwardY;
  if (before >= 0 || after < 0) return;
  const fraction = -before / (after - before);
  const x = oldX + (car.x - oldX) * fraction - gate.x;
  const y = oldY + (car.y - oldY) * fraction - gate.y;
  const width = car.gate % SECTORS === 0 ? HALF_ROAD + 5 : HALF_ROAD + 17;
  if (Math.abs(y * forwardX - x * forwardY) <= width) recordGate(car, time - dt + fraction * dt);
}

export function runningOrder(race) {
  return [...race.cars].sort((a, b) => (a.finish ?? Infinity) - (b.finish ?? Infinity)
    || b.gate - a.gate || b.progress - a.progress);
}

export function stepRace(race, input, dt) {
  if (race.phase === 'countdown') {
    race.countdown -= dt;
    if (race.countdown <= 0) race.phase = 'race';
    return;
  }
  if (race.phase !== 'race' && race.phase !== 'results') return;
  if (race.cars.every(car => car.finish !== null)) return;
  const { track } = race;
  const { circuitDelta, length, project } = track;
  const sectorLength = length / SECTORS;
  race.time += dt;
  const { player } = race;
  const { x, y } = player;
  for (const rival of race.cars.slice(1)) {
    const before = rival.progress;
    const { speed, heading } = rival;
    runRival(rival, player, dt, track);
    const turning = Math.abs(angleDelta(rival.heading, heading)) / dt;
    recordDriftMark(race, rival, speed - rival.speed > 85 * dt || turning > 0.85);
    const gate = rival.gate * sectorLength;
    if (rival.finish === null && before < gate && rival.progress >= gate) {
      recordGate(rival, race.time - dt + dt * (gate - before) / (rival.progress - before));
    }
  }
  trimDriftMarks(race.driftMarks, race.time);
  if (race.phase === 'results') return;
  drive(player, input, dt, track);
  for (const rival of race.cars.slice(1)) rubBumpers(player, rival);
  player.progress += circuitDelta(project(player.x, player.y).s, player.progress);
  crossPlayerGate(player, x, y, race.time, dt, track);
  // Keep a missed checkpoint recoverable even after another trip around the circuit.
  if (player.progress > player.gate * sectorLength + length * 0.72) player.progress -= length;

  recordDriftMark(race, player, !player.shoulder && (Math.abs(player.slip) > 0.14 || input.brake > 0.24));
  if (++race.sample % 3 === 0 && player.speed > 65 && player.shoulder) {
    race.dust.push({ x: player.x, y: player.y, time: race.time });
  }
  while (race.dust.length && race.time - race.dust[0].time > 0.65) race.dust.shift();
  if (player.finish !== null) race.phase = 'results';
}
