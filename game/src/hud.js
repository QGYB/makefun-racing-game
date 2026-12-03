import { KMH, LAPS } from './config.js';
import { runningOrder } from './race.js';

const ordinals = ['1ST', '2ND', '3RD', '4TH'];
const phases = { title: 'STARTING GRID', countdown: 'LIGHTS ON', race: 'RACE LIVE', results: 'CHEQUERED FLAG' };
const actionLabels = { title: 'START RACE', countdown: 'PAUSE', race: 'PAUSE', results: 'RACE AGAIN' };

export function formatTime(seconds) {
  const ms = Math.round(seconds * 1000);
  return Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0')
    + '.' + String(ms % 1000).padStart(3, '0');
}

export function startSignal(race) {
  if (race.phase === 'countdown') return String(Math.max(1, Math.ceil(race.countdown)));
  if (race.phase === 'race' && race.time < 1.15) return 'GO';
  return '';
}

export function createHud() {
  const nodes = Object.fromEntries(['phase', 'lap', 'place', 'speed', 'bar', 'time', 'best', 'order',
    'lights', 'action', 'field-title', 'venue', 'grid'].map(id => [id, document.getElementById(id)]));
  let lastRows = '';
  let lastSignal = null;
  return (race, paused) => {
    const order = runningOrder(race);
    const { player } = race;
    const results = race.phase === 'results';
    const position = order.indexOf(player);
    nodes.venue.textContent = race.track.name.toUpperCase() + ' ◆ ' + LAPS + ' LAPS';
    nodes.grid.hidden = !results && !paused;
    nodes.phase.textContent = paused ? 'RACE PAUSED' : phases[race.phase];
    nodes.lap.textContent = Math.min(player.laps.length + 1, LAPS) + '/' + LAPS;
    nodes.place.textContent = ordinals[position];
    nodes.speed.textContent = String(Math.round(player.speed * KMH)).padStart(3, '0');
    nodes.bar.style.width = 100 * player.speed / player.topSpeed + '%';
    nodes.time.textContent = formatTime(player.finish ?? race.time);
    nodes.best.textContent = player.laps.length ? formatTime(Math.min(...player.laps)) : '—';
    nodes.action.textContent = paused ? 'RESUME' : actionLabels[race.phase];
    nodes['field-title'].textContent = results ? 'YOUR LAP TIMES' : 'RUNNING ORDER';
    const rows = results
      ? player.laps.map((lap, i) => '<li><span>0' + (i + 1) + '</span><i style="--livery:' + player.color
        + '"></i><span>' + formatTime(lap) + '</span><em>' + (lap === Math.min(...player.laps) ? 'BEST' : '') + '</em></li>').join('')
      : order.map((car, i) => '<li><span>0' + (i + 1) + '</span><i style="--livery:' + car.color
        + '"></i><span>' + car.name + '</span><em>' + (car === player ? 'YOU' : '') + '</em></li>').join('');
    if (rows !== lastRows) nodes.order.innerHTML = lastRows = rows;
    const signal = paused ? '' : startSignal(race);
    const banner = results ? 'RACE COMPLETE' : paused ? 'PAUSED' : signal;
    if (banner !== lastSignal) {
      nodes.lights.className = signal === 'GO' || results ? 'go' : signal ? 'countdown' : '';
      nodes.lights.replaceChildren();
      if (signal && signal !== 'GO') {
        for (let i = 0; i < 3; i++) {
          const bulb = document.createElement('i');
          if (i < 4 - Number(signal)) bulb.className = 'lit';
          nodes.lights.append(bulb);
        }
      }
      if (banner) nodes.lights.append(banner);
      lastSignal = banner;
    }
  };
}
