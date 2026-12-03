export const STEP = 1 / 120;
export const LAPS = 3;
export const HALF_ROAD = 31;
export const MAX_SPEED = 302;
export const KMH = 0.91;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const angleDelta = (target, current) => Math.atan2(Math.sin(target - current), Math.cos(target - current));
export const drivers = [
  { name: 'COPPER', color: '#ffaf54', type: 'prototype', topSpeed: 302, accel: 167, grip: 9.5, braking: 265 },
  { name: 'VANTA', color: '#bc9aff', type: 'wedge', topSpeed: 295, accel: 162, grip: 9, braking: 260, pace: 0.99 },
  { name: 'SURGE', color: '#50ebd4', type: 'roadster', topSpeed: 345, accel: 181, grip: 7, braking: 235, pace: 1.025 },
  { name: 'KITE', color: '#ff7188', type: 'coupe', topSpeed: 270, accel: 155, grip: 12, braking: 310, pace: 0.965 },
];
