import { tracks } from './tracks.js';

export function createTrackSelect(select) {
  const panel = document.querySelector('#track-select');
  const cards = tracks.map((track, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'track-card';
    const preview = document.createElement('canvas');
    preview.width = 96;
    preview.height = 64;
    preview.setAttribute('aria-hidden', 'true');
    const ctx = preview.getContext('2d');
    ctx.scale(0.096, 0.094);
    ctx.beginPath();
    ctx.moveTo(track.points[0].x, track.points[0].y);
    for (const point of track.points) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.strokeStyle = track.id === 'quarry' ? '#f6a373' : '#a8ccb0';
    ctx.lineWidth = 29;
    ctx.stroke();
    card.innerHTML = `<strong>${index + 4} · ${track.name}</strong><span>${track.character}</span>`;
    card.prepend(preview);
    card.onclick = () => select(track);
    panel.append(card);
    return card;
  });
  window.addEventListener('keydown', event => {
    if (event.repeat) return;
    if (event.code === 'Digit4') select(tracks[0]);
    if (event.code === 'Digit5') select(tracks[1]);
  });
  return (visible, active) => {
    panel.hidden = !visible;
    cards.forEach((card, index) => card.setAttribute('aria-pressed', tracks[index] === active));
  };
}
