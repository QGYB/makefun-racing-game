const excavation = [
  [73, 171], [123, 102], [234, 73], [784, 67], [902, 103],
  [960, 180], [973, 440], [931, 574], [847, 631], [728, 645],
  [614, 605], [457, 634], [263, 632], [145, 555], [132, 405],
  [177, 313], [83, 272], [50, 222],
];

function polygons(ctx, vertices, color) {
  ctx.beginPath();
  vertices.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function quarryTerrain(ctx, random, { project }) {
  ctx.fillStyle = '#512f32';
  ctx.fillRect(0, 0, 1000, 680);
  for (const [scale, color] of [[1.10, '#663b38'], [1.06, '#85473b'],
    [1.025, '#a25b48'], [1, '#683835'], [0.981, '#bb7555'], [0.948, '#b16a50']]) {
    polygons(ctx, excavation.map(([x, y]) => [500 + (x - 500) * scale, 340 + (y - 340) * scale]), color);
  }
  // Deep benches left between the active cuts.
  for (const [x, y, width, height] of [[465, 265, 111, 228], [602, 461, 121, 259]]) {
    for (let bench = 0; bench < 5; bench++) {
      const w = width - bench * 16;
      const h = height - bench * 24;
      polygons(ctx, [[x - w / 2, y - h / 2 + 28], [x + w / 2 - 21, y - h / 2],
        [x + w / 2, y - h / 2 + 18], [x + w / 2, y + h / 2 - 26],
        [x - w / 2 + 24, y + h / 2], [x - w / 2, y + h / 2 - 16]],
      ['#e29d6b', '#965241', '#cc805b', '#783f37', '#5d3835'][bench]);
    }
  }
  for (let i = 0; i < 1200; i++) {
    const x = random() * 1000;
    const y = random() * 680;
    if (project(x, y).distance < 51) continue;
    ctx.fillStyle = i % 2 ? '#f4b9823b' : '#3e25283b';
    ctx.fillRect(x, y, 1 + random() * 5, 1 + random() * 2);
  }
  for (let i = 0; i < 8; i++) {
    const x = 524 + 27 * i;
    ctx.fillStyle = '#653d39';
    ctx.fillRect(x + 3, 171, 24, 36);
    ctx.fillStyle = i % 2 ? '#e5ac72' : '#f0cc94';
    ctx.fillRect(x, 171, 21, 31);
    ctx.fillStyle = '#864b40';
    ctx.fillRect(x + 2, 191, 17, 9);
    ctx.fillRect(x + 5, 176, 11, 2);
  }
}

export function quarryLabels(ctx) {
  ctx.fillStyle = '#ffe0ad';
  ctx.font = '950 29px system-ui';
  ctx.fillText('RED QUARRY', 35, 42);
  ctx.font = '800 13px monospace';
  ctx.fillText('EXCAVATION CIRCUIT', 37, 62);
  ctx.fillText('NORTH STRAIGHT', 641, 79);
  ctx.fillText('PIT GARAGES', 569, 222);
  ctx.fillText('THE CUTBACK', 282, 436);
  ctx.fillText('LOWER BENCH', 735, 623);
  ctx.fillText('WEST SWITCHBACK', 46, 312);
}
