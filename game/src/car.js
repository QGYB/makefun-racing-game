import { angleDelta, clamp, HALF_ROAD } from './config.js';
import { project, trackAt } from './track.js';

export function gridCar(driver, number, slot) {
  const progress = -30 - Math.floor(slot / 2) * 43 - (slot % 2) * 10;
  const lane = slot % 2 ? 15 : -15;
  const pose = trackAt(progress, lane);
  return { ...driver, ...pose, number, lane, progress, speed: 0, heading: pose.angle,
    slip: 0, shoulder: false, steer: 0, gate: 0, laps: [], lapStart: 0, finish: null };
}

export function drive(car, input, dt) {
  car.shoulder = project(car.x, car.y).distance > HALF_ROAD - 2;
  const steerRate = 3.15 - car.speed / car.topSpeed * 1.39;
  car.steer += (input.steer - car.steer) * Math.min(1, dt * 22);
  car.heading += car.steer * steerRate * Math.min(1, car.speed / 36) * dt;
  const grip = car.grip * (car.shoulder ? 0.45 : input.brake ? 0.64 : 1);
  const yaw = angleDelta(car.heading, car.angle);
  car.angle += yaw * Math.min(1, grip * dt);
  car.slip = yaw;
  const engine = input.throttle * (car.accel - car.speed * 0.35);
  const drag = car.shoulder ? 43 + car.speed * 0.95 : 7 + car.speed * 0.12;
  car.speed = clamp(car.speed + (engine - drag - car.braking * input.brake) * dt, 0, car.topSpeed);
  car.x = clamp(car.x + Math.cos(car.angle) * car.speed * dt, 6, 994);
  car.y = clamp(car.y + Math.sin(car.angle) * car.speed * dt, 6, 674);
}

export function rubBumpers(player, rival) {
  if (Math.abs(player.progress - rival.progress) > 45) return;
  const dx = player.x - rival.x;
  const dy = player.y - rival.y;
  const distance = Math.hypot(dx, dy) || 0.01;
  if (distance >= 16) return;
  const separation = (16 - distance) * 0.38;
  player.x += dx / distance * separation;
  player.y += dy / distance * separation;
  if (player.speed > rival.speed) player.speed -= (player.speed - rival.speed) * 0.06;
}
