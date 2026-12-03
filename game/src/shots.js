import { angleDelta, clamp, STEP } from './config.js';
import { newRace, startRace, stepRace } from './race.js';
import { cornerSpeed, trackAt } from './track.js';

export function pilot(race, seed = 1) {
  const car = race.player;
  const lane = 7 + (seed % 7);
  const look = trackAt(car.progress + 15 + car.speed * 0.13, lane);
  const angle = Math.atan2(look.y - car.y, look.x - car.x);
  const target = cornerSpeed(car.progress) * 0.95;
  return {
    steer: clamp(angleDelta(angle, car.heading) * 4.4, -1, 1),
    throttle: clamp((target + 8 - car.speed) / 19, 0, 1),
    brake: clamp((car.speed - target) / 20, 0, 1),
  };
}

export function stageShot(name, seed = 1) {
  const race = newRace();
  startRace(race);
  const limit = { start: 4.05, play: 7.2, overtake: 27.13, end: 180 }[name] ?? 4.05;
  for (let step = 0; step < limit / STEP && race.phase !== 'results'; step++) {
    stepRace(race, pilot(race, seed), STEP);
  }
  return race;
}
