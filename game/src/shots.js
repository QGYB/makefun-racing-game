import { angleDelta, clamp, STEP } from './config.js';
import { newRace, startRace, stepRace } from './race.js';
import { tracks } from './tracks.js';

export function pilot(race, seed = 1) {
  const { cornerSpeed, trackAt } = race.track;
  const car = race.player;
  const lane = 11 + (seed % 7);
  const look = trackAt(car.progress + 15 + car.speed * 0.13, lane);
  const angle = Math.atan2(look.y - car.y, look.x - car.x);
  // Sample ahead of the car so braking is already underway at turn-in.
  const target = cornerSpeed(car.progress + 24) * 1.04;
  return {
    steer: clamp(angleDelta(angle, car.heading) * 4.4, -1, 1),
    throttle: clamp((target + 17 - car.speed) / 19, 0, 1),
    brake: clamp((car.speed - target) / 13, 0, 1),
  };
}

export function stageShot(name, seed = 1, track = tracks[0]) {
  const race = newRace(undefined, track);
  if (name === 'garage') return race;
  startRace(race);
  const limit = { start: 4.05, play: track.id === 'quarry' ? 21.4 : 8.1, overtake: 5.85, end: 180 }[name] ?? 4.05;
  for (let step = 0; step < limit / STEP && race.cars.some(car => car.finish === null); step++) {
    stepRace(race, pilot(race, seed), STEP);
  }
  return race;
}
