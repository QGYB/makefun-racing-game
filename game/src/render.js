import { paintCircuit } from './scenery.js';
import { drawDriftMarks } from './driftMarks.js';

const outlines = {
  prototype: [[-17,-7],[-13,-9],[-3,-9],[2,-6],[9,-9],[15,-9],[17,-5],[17,5],[15,9],[9,9],[2,6],[-3,9],[-13,9],[-17,7]],
  wedge: [[-16,-8],[1,-8],[16,-4],[17,4],[1,8],[-16,8],[-17,4],[-17,-4]],
  roadster: [[-15,-7],[-9,-9],[8,-8],[16,-5],[16,5],[8,8],[-9,9],[-15,7]],
  coupe: [[-15,-5],[-12,-8],[10,-8],[15,-5],[17,0],[15,5],[10,8],[-12,8],[-15,5]],
};

export function drawCar(ctx, car) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.heading);
  ctx.fillStyle = '#151b20a8';
  ctx.fillRect(-15, -7, 36, 19);
  if (car.speed > 100 && car.finish === null) {
    ctx.strokeStyle = car.color + '85';
    ctx.lineWidth = 1.4;
    for (const y of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(-19, y);
      ctx.lineTo(-20 - (car.speed - 100) * 0.12, y);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#161c20';
  for (const x of [-12, 8]) {
    ctx.fillRect(x, -10, 7, 5);
    ctx.fillRect(x, 5, 7, 5);
  }
  ctx.beginPath();
  outlines[car.type].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = car.color;
  ctx.fill();
  ctx.strokeStyle = '#172325';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#253d47';
  ctx.beginPath();
  ctx.roundRect(-5, -5, car.type === 'roadster' ? 11 : 13, 10, car.type === 'coupe' ? 4 : 2);
  ctx.fill();
  ctx.fillStyle = '#b2d6cc';
  ctx.fillRect(5, -4, 2, 8);
  ctx.fillStyle = '#fff0c0';
  ctx.fillRect(12, -5, 3, 2);
  ctx.fillRect(12, 3, 3, 2);
  ctx.fillStyle = '#e45a50';
  ctx.fillRect(-15, -6, 2, 3);
  ctx.fillRect(-15, 3, 2, 3);
  if (car.type === 'prototype') {
    ctx.fillStyle = '#faeccc';
    ctx.fillRect(-14, -9, 3, 18);
    ctx.fillRect(9, -1, 7, 2);
  }
  ctx.restore();
}

function drawPlayerMarker(ctx, car, track) {
  ctx.save();
  ctx.translate(car.x, car.y);
  const pitStraight = car.y < 155 && car.x > 363 && car.x < (track.id === 'quarry' ? 850 : 775);
  const northTurn = track.id === 'quarry' && car.x > 870 && car.y < 235;
  const labelX = northTurn ? 22 : -19;
  const labelY = northTurn ? -8 : pitStraight ? 20 : -35;
  ctx.fillStyle = '#14262a';
  ctx.strokeStyle = '#ffbd70';
  ctx.lineWidth = 1.3;
  ctx.fillRect(labelX, labelY, 38, 16);
  ctx.strokeRect(labelX, labelY, 38, 16);
  ctx.beginPath();
  if (northTurn) {
    ctx.moveTo(labelX, -4);
    ctx.lineTo(labelX, 4);
    ctx.lineTo(labelX - 5, 0);
  } else {
    const base = pitStraight ? labelY : labelY + 16;
    ctx.moveTo(-4, base);
    ctx.lineTo(4, base);
    ctx.lineTo(0, pitStraight ? base - 5 : base + 5);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffbd70';
  ctx.fill();
  ctx.font = '900 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('YOU', labelX + 19, labelY + 12);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const circuits = new Map();
  return race => {
    if (!circuits.has(race.track)) circuits.set(race.track, paintCircuit(race.track));
    ctx.drawImage(circuits.get(race.track), 0, 0);
    drawDriftMarks(ctx, race.driftMarks, race.time);
    for (const puff of race.dust) {
      const age = race.time - puff.time;
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, 4 + age * 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(228, 200, 143, ' + Math.max(0, 0.43 * (1 - age / 0.65)) + ')';
      ctx.fill();
    }
    race.cars.slice(1).forEach(car => drawCar(ctx, car));
    drawCar(ctx, race.player);
    drawPlayerMarker(ctx, race.player, race.track);
  };
}
