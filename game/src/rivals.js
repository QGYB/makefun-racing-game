import { clamp } from './config.js';

export function runRival(car, player, dt, { cornerSpeed, trackAt }) {
  if (car.finish !== null) return;
  const gap = player.progress - car.progress;
  const pursuit = clamp((gap - 42) * 0.085, -24, 30);
  const temperament = 1 + ((car.pace ?? 1) - 1) * 0.55;
  const pace = cornerSpeed(car.progress) * temperament * 0.94 + pursuit;
  car.speed += clamp(pace - car.speed, -235 * dt, (130 - car.speed * 0.23) * dt);
  car.progress += car.speed * dt;
  const lane = Math.abs(gap) < 81 ? car.lane : car.lane * 0.45;
  const previous = car.line ?? car.lane;
  car.line = previous + (lane - previous) * dt * 2;
  const pose = trackAt(car.progress, car.line);
  Object.assign(car, pose);
  car.heading = pose.angle;
}
