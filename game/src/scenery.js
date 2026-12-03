import { HALF_ROAD } from './config.js';
import { length, points, project, trackAt } from './track.js';

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function poly(ctx, vertices, color) {
  ctx.beginPath();
  vertices.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function lake(ctx) {
  ctx.beginPath();
  ctx.moveTo(252, 354);
  ctx.bezierCurveTo(279, 294, 373, 276, 423, 251);
  ctx.bezierCurveTo(490, 215, 549, 232, 558, 273);
  ctx.bezierCurveTo(571, 310, 534, 336, 544, 366);
  ctx.bezierCurveTo(563, 415, 587, 466, 551, 482);
  ctx.bezierCurveTo(511, 501, 456, 452, 421, 419);
  ctx.bezierCurveTo(360, 370, 271, 406, 252, 373);
  ctx.closePath();
}

function terrain(ctx, random) {
  const water = ctx.createLinearGradient(0, 0, 960, 680);
  water.addColorStop(0, '#285960');
  water.addColorStop(1, '#143740');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, 1000, 680);
  const shore = new Path2D('M 34 483 Q 17 425 52 355 Q 46 295 100 238 L 187 203 Q 250 184 250 111 L 261 61 Q 334 34 475 59 L 743 53 Q 912 65 963 170 Q 990 256 950 319 Q 915 377 815 357 Q 763 350 732 360 Q 724 383 811 407 Q 927 452 915 551 Q 896 635 813 647 Q 626 662 487 630 Q 422 619 365 559 Q 331 528 303 554 Q 220 648 122 613 Q 50 591 34 483 Z');
  ctx.strokeStyle = '#447a74';
  ctx.lineWidth = 16;
  ctx.stroke(shore);
  ctx.strokeStyle = '#99a27c';
  ctx.lineWidth = 5;
  ctx.stroke(shore);
  const grass = ctx.createLinearGradient(0, 80, 870, 600);
  grass.addColorStop(0, '#71875d');
  grass.addColorStop(0.52, '#5b7755');
  grass.addColorStop(1, '#42644e');
  ctx.fillStyle = grass;
  ctx.fill(shore);
  ctx.save();
  ctx.clip(shore);
  for (let i = 0; i < 110; i++) {
    const x = random() * 1000;
    const y = random() * 680;
    ctx.fillStyle = i % 2 ? '#d4c48311' : '#182f2620';
    ctx.beginPath();
    ctx.ellipse(x, y, 18 + random() * 78, 4 + random() * 20, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  lake(ctx);
  ctx.strokeStyle = '#9ba27a';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = water;
  ctx.fill();
  ctx.save();
  lake(ctx);
  ctx.clip();
  for (let i = 0; i < 49; i++) {
    const x = 252 + random() * 310;
    const y = 235 + random() * 258;
    ctx.fillStyle = i % 2 ? '#82b1a747' : '#132e3766';
    ctx.fillRect(x, y, 7 + random() * 28, 1);
  }
  ctx.restore();

  for (let i = 0; i < 390; i++) {
    const x = random() * 1000;
    const y = random() * 680;
    if (ctx.isPointInPath(shore, x, y) || (x < 170 && y < 170)) continue;
    ctx.fillStyle = i % 2 ? '#80b7a633' : '#102c3555';
    ctx.fillRect(x, y, 5 + random() * 22, 1);
  }
  for (let i = 0; i < 420; i++) {
    const x = 39 + random() * 921;
    const y = 65 + random() * 565;
    lake(ctx);
    if (!ctx.isPointInPath(shore, x, y) || ctx.isPointInPath(x, y)) continue;
    if (project(x, y).distance < 52 || x > 373 && x < 687 && y < 195) continue;
    const r = 3 + random() * 7;
    ctx.beginPath();
    ctx.ellipse(x + r * 0.55, y + r * 0.65, r * 1.24, r * 0.59, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#233f39a0';
    ctx.fill();
    const colors = ['#345746', '#42684e', '#597e55', '#6e8754'];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.2, y - r * 0.25, r * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = '#b6bd783d';
    ctx.fill();
  }
}

function ribbon(ctx, offset, color, width) {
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

function asphalt(ctx, random) {
  ribbon(ctx, 0, '#415743', 94);
  ribbon(ctx, 0, '#ae9f75', 87);
  ribbon(ctx, 0, '#272c2d', 68);
  ribbon(ctx, 0, '#454949', 62);
  for (let i = 0; i < 1700; i++) {
    const offset = (random() - 0.5) * 84;
    const p = trackAt(random() * length, offset);
    ctx.fillStyle = i % 2 ? '#f5dfab20' : '#171d2840';
    ctx.fillRect(p.x, p.y, 1 + random() * 2, 1);
  }
  for (const side of [-1, 1]) {
    ribbon(ctx, side * 29, '#d3d0b7', 1.5);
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

function pitComplex(ctx, random) {
  ctx.fillStyle = '#344345';
  ctx.fillRect(394, 155, 269, 44);
  ctx.fillStyle = '#24363b';
  ctx.fillRect(409, 177, 241, 26);
  for (let i = 0; i < 10; i++) {
    const x = 408 + i * 24;
    ctx.fillStyle = '#c9b889';
    ctx.fillRect(x, 157, 21, 25);
    ctx.fillStyle = '#485c56';
    ctx.fillRect(x + 2, 160, 17, 18);
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = row % 2 ? '#829a87' : '#b9ae89';
      ctx.fillRect(x + 3, 161 + row * 5, 15, 2);
      for (let seat = 0; seat < 5; seat++) {
        if (random() < 0.55) continue;
        ctx.fillStyle = seat % 2 ? '#e8ad65' : '#405057';
        ctx.fillRect(x + 3 + seat * 3, 160 + row * 5, 2, 2);
      }
    }
  }
  ctx.fillStyle = '#d4c39e';
  ctx.fillRect(405, 183, 245, 3);
  ctx.fillStyle = '#34484a';
  ctx.fillRect(424, 66, 188, 17);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 3 ? '#b0a88a' : '#c77652';
    ctx.fillRect(428 + i * 20, 62, 17, 16);
    ctx.fillStyle = '#6c7d75';
    ctx.fillRect(428 + i * 20, 74, 17, 4);
  }
  const finish = trackAt(0);
  ctx.save();
  ctx.translate(finish.x, finish.y);
  ctx.rotate(finish.angle);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#20272b' : '#fff4d9';
      ctx.fillRect(col * 7 - 7, row * 7.5 - 30, 7.1, 7.6);
    }
  }
  for (const s of [-30, -40, -73, -83]) {
    const lane = s === -30 || s === -73 ? -15 : 15;
    ctx.strokeStyle = '#e9ddba9e';
    ctx.lineWidth = 1;
    ctx.strokeRect(s - 15, lane - 9, 28, 18);
  }
  ctx.restore();
}

function mapLabels(ctx) {
  ctx.fillStyle = '#f3dfad';
  ctx.font = '900 22px system-ui';
  ctx.fillText('COPPERWAKE', 30, 43);
  ctx.fillStyle = '#aad0bf';
  ctx.font = '700 11px monospace';
  ctx.fillText('TIDAL BASIN  /  CIRCUIT MAP', 31, 62);
  ctx.fillStyle = '#f3dfad';
  ctx.font = '800 13px monospace';
  ctx.fillText('START / FINISH', 496, 51);
  ctx.fillStyle = '#b8d0bd';
  ctx.fillText('PIT GRANDSTAND', 464, 218);
  ctx.fillText('EAST HAIRPIN', 822, 379);
  ctx.fillText('LOW TIDE ESSES', 293, 554);
  ctx.fillText('SALT STRAIGHT', 587, 666);
  ctx.save();
  ctx.translate(404, 316);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#afd3b9';
  ctx.textAlign = 'center';
  ctx.font = 'italic 700 30px Georgia';
  ctx.fillText('Copper Basin', 0, 0);
  ctx.font = '700 11px monospace';
  ctx.fillText('TIDAL WATERS', 0, 25);
  ctx.restore();
  poly(ctx, [[58, 149], [64, 124], [70, 149], [64, 144]], '#f3dfad');
  ctx.fillText('N', 60, 119);
  ctx.fillStyle = '#a0c2b0';
  ctx.fillRect(34, 635, 93, 2);
  ctx.fillRect(34, 631, 2, 9);
  ctx.fillRect(125, 631, 2, 9);
  ctx.font = '700 10px monospace';
  ctx.fillText('25 m', 67, 654);
}

function brakeBoards(ctx) {
  for (const [apex, side] of [[{ x: 920, y: 232 }, 1], [{ x: 360, y: 471 }, -1]]) {
    const { s } = project(apex.x, apex.y);
    for (const distance of [100, 50]) {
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

export function paintCircuit() {
  const surface = document.createElement('canvas');
  surface.width = 1000;
  surface.height = 680;
  const ctx = surface.getContext('2d');
  const random = randomSource(173);
  terrain(ctx, random);
  asphalt(ctx, random);
  pitComplex(ctx, random);
  mapLabels(ctx);
  brakeBoards(ctx);
  return surface;
}
