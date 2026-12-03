import { clamp } from './config.js';
import { cornerSpeed, trackAt } from './track.js';

export function runRival(car, player, dt) {
  if (car.finish !== null) return;
  const gap = player.progress - car.progress;
  const pursuit = clamp(gap * 0.022, -16, 16);
  const pace = cornerSpeed(car.progress) * car.pace * 0.90 + pursuit;
  car.speed += clamp(pace - car.speed, -235 * dt, (130 - car.speed * 0.23) * dt);
  car.progress += car.speed * dt;
  const lane = Math.abs(gap) < 81 ? car.lane : car.lane * 0.45;
  const previous = car.line ?? car.lane;
  car.line = previous + (lane - previous) * dt * 2;
  const pose = trackAt(car.progress, car.line);
  Object.assign(car, pose);
  car.heading = pose.angle;
}
