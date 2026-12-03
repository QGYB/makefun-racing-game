export const STEP = 1 / 120;
export const LAPS = 3;
export const HALF_ROAD = 31;
export const MAX_SPEED = 302;
export const KMH = 0.91;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const angleDelta = (target, current) => Math.atan2(Math.sin(target - current), Math.cos(target - current));
export const drivers = [
  { name: 'COPPER', color: '#ffaf54', type: 'prototype' },
  { name: 'VANTA', color: '#bc9aff', type: 'wedge', pace: 0.99 },
  { name: 'SURGE', color: '#50ebd4', type: 'roadster', pace: 1.025 },
  { name: 'KITE', color: '#ff7188', type: 'coupe', pace: 0.965 },
];
