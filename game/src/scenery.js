import { HALF_ROAD } from './config.js';
import { quarryLabels, quarryTerrain } from './quarryScenery.js';
import { tidalGrandstand, tidalLabels, tidalTerrain } from './tidalScenery.js';

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function ribbon(ctx, points, offset, color, width) {
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = p.x - p.dy * offset;
    const y = p.y + p.dx * offset;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function asphalt(ctx, random, { points, length, trackAt, id }) {
  ribbon(ctx, points, 0, id === 'quarry' ? '#643c32' : '#415743', 94);
  ribbon(ctx, points, 0, id === 'quarry' ? '#cf9269' : '#ae9f75', 87);
  ribbon(ctx, points, 0, '#272c2d', 68);
  ribbon(ctx, points, 0, id === 'quarry' ? '#383b42' : '#454949', 62);
  for (let i = 0; i < 1700; i++) {
    const offset = (random() - 0.5) * 84;
    const p = trackAt(random() * length, offset);
    ctx.fillStyle = i % 2 ? '#f5dfab20' : '#171d2840';
    ctx.fillRect(p.x, p.y, 1 + random() * 2, 1);
  }
  for (const side of [-1, 1]) {
    ribbon(ctx, points, side * 29, '#d3d0b7', 1.5);
    for (let s = 0; s < length - 9; s += 10) {
      const p = trackAt(s, side * HALF_ROAD);
      const next = trackAt(s + 8);
      const bend = Math.abs(Math.sin(next.angle - trackAt(s - 40).angle));
      if (bend < 0.13) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = Math.floor(s / 10) % 2 ? '#eddcba' : '#c7654a';
      ctx.fillRect(-1, -3, 10, 6);
      ctx.restore();
    }
  }
  for (let i = 0; i < 170; i++) {
    const s = random() * length;
    const p = trackAt(s, (random() - 0.5) * 41);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle + (random() - 0.5) * 0.25);
    ctx.fillStyle = '#22272a40';
    ctx.fillRect(0, 0, 10 + random() * 15, 1.1);
    ctx.restore();
  }
}

function finishLine(ctx, { id, trackAt }) {
  const finish = trackAt(0);
  ctx.save();
  ctx.translate(finish.x, finish.y);
  ctx.rotate(finish.angle);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#20272b' : '#fff4d9';
      ctx.fillRect(col * 10 - 10, row * 7.5 - 30, 10.1, 7.6);
    }
  }
  for (const s of [-30, -40, -73, -83]) {
    const lane = s === -30 || s === -73 ? -15 : 15;
    ctx.strokeStyle = '#e9ddba9e';
    ctx.lineWidth = 1;
    ctx.strokeRect(s - 15, lane - 9, 28, 18);
  }
  ctx.restore();
  ctx.fillStyle = '#fff4d9';
  ctx.font = '900 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('START / FINISH', finish.x, finish.y - (id === 'tidal' ? 62 : 50));
  ctx.textAlign = 'start';
}

function brakeBoards(ctx, { boards, project, trackAt }) {
  for (const [apexX, apexY, side] of boards) {
    const { s } = project(apexX, apexY);
    for (const distance of [120, 50]) {
      const { x, y } = trackAt(s - distance, side * (HALF_ROAD + 22));
      ctx.fillStyle = '#253636';
      ctx.fillRect(x - 17, y - 10, 34, 20);
      ctx.fillStyle = '#fff0cc';
      ctx.fillRect(x - 15, y - 8, 30, 16);
      ctx.fillStyle = '#202b2a';
      ctx.font = '900 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(distance), x, y + 5);
    }
  }
}

export function paintCircuit(track) {
  const surface = document.createElement('canvas');
  surface.width = 1000;
  surface.height = 680;
  const ctx = surface.getContext('2d');
  const random = randomSource(173);
  if (track.id === 'quarry') quarryTerrain(ctx, random, track);
  else tidalTerrain(ctx, random, track);
  asphalt(ctx, random, track);
  if (track.id === 'quarry') {
    quarryLabels(ctx);
  } else {
    tidalGrandstand(ctx, random);
    tidalLabels(ctx);
  }
  finishLine(ctx, track);
  brakeBoards(ctx, track);
  return surface;
}
