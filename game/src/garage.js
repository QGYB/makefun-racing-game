import { drivers } from './config.js';
import { drawCar } from './render.js';

export const garageCars = [drivers[0], drivers[2], drivers[3]];

export function createGarage(select) {
  const panel = document.querySelector('#garage');
  const field = document.querySelector('#field');
  const notes = ['Twin-fender prototype', 'Open-cockpit roadster', 'Round-roof coupe'];
  const stats = [
    ['TOP SPEED', 'topSpeed', 345],
    ['GRIP', 'grip', 12],
    ['ACCEL', 'accel', 181],
    ['BRAKES', 'braking', 310],
  ];
  panel.innerHTML = '<small>GARAGE · SELECT 1–3</small>';
  const cards = garageCars.map((car, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'garage-card';
    card.style.setProperty('--car-color', car.color);
    card.innerHTML = `<b>${index + 1} · ${car.name}</b><span class="garage-note">${notes[index]}</span><canvas width="216" height="68" aria-hidden="true"></canvas><span class="garage-stats">` +
      stats.map(([label, key, max]) =>
        `<span class="garage-stat"><span>${label}</span><strong>${car[key]}</strong><meter aria-label="${label}" min="0" max="${max}" value="${car[key]}"></meter></span>`).join('') + '</span>';
    const ctx = card.querySelector('canvas').getContext('2d');
    ctx.translate(108, 33);
    ctx.scale(3, 3);
    drawCar(ctx, { ...car, x: 0, y: 0, heading: 0, speed: 0, finish: null });
    card.onclick = () => select(index);
    panel.append(card);
    return card;
  });
  window.addEventListener('keydown', event => {
    if (/^Digit[123]$/.test(event.code) && !event.repeat) select(Number(event.code.at(-1)) - 1);
  });
  return (visible, selected) => {
    panel.hidden = !visible;
    field.hidden = visible;
    cards.forEach((card, index) => card.setAttribute('aria-pressed', index === selected));
  };
}
