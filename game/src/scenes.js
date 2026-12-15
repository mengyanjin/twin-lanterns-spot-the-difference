// Twin Lanterns — hand-drawn procedural scenes.
// Every scene is drawn twice: once plain (the original) and once with a set of
// difference ids switched on (the twin). All art is original canvas drawing;
// animation time `t` is shared by both panels so motion never counts as a difference.

export const W = 800;
export const H = 600;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function cloud(c, x, y, s, fill, alpha = 1) {
  c.save(); c.globalAlpha = alpha; c.fillStyle = fill;
  ell(c, x, y, 46 * s, 20 * s, fill);
  ell(c, x - 34 * s, y + 6 * s, 32 * s, 15 * s, fill);
  ell(c, x + 36 * s, y + 6 * s, 34 * s, 16 * s, fill);
  ell(c, x + 2 * s, y - 13 * s, 30 * s, 18 * s, fill);
  c.restore();
}
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function glow(c, x, y, r, color, alpha = 0.35) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = alpha; c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function bird(c, x, y, s, color) {
  c.beginPath();
  c.moveTo(x - 14 * s, y);
  c.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 14 * s, y);
  c.strokeStyle = color; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.stroke();
}
function pine(c, x, y, s, dark, light) {
  c.fillStyle = '#5a3d28'; c.fillRect(x - 5 * s, y - 26 * s, 10 * s, 28 * s);
  for (let i = 0; i < 3; i++) {
    const wdt = (58 - i * 13) * s, top = y - (118 - i * 34) * s, bot = y - (34 + i * 30) * s;
    poly(c, [[x - wdt / 2, bot], [x + wdt / 2, bot], [x, top]], i % 2 ? light : dark);
  }
}
function lantern(c, x, y, s, lit, t) {
  if (lit) glow(c, x, y, 44 * s, 'rgba(255,196,86,0.9)', 0.32 + 0.06 * Math.sin(t * 7 + x));
  c.fillStyle = '#2c2c38'; rr(c, x - 11 * s, y - 18 * s, 22 * s, 36 * s, 5 * s); c.fill();
  c.fillStyle = lit ? '#ffd98a' : '#8b93a5'; rr(c, x - 7 * s, y - 13 * s, 14 * s, 26 * s, 3 * s); c.fill();
  if (lit) { ell(c, x, y + 2 * s, 3.4 * s, 6 * s, '#fff3cf'); }
  c.fillStyle = '#2c2c38'; rr(c, x - 13 * s, y - 23 * s, 26 * s, 7 * s, 3 * s); c.fill();
}
function cat(c, x, y, s, body, stripe) {
  ell(c, x, y, 26 * s, 15 * s, body);                       // body
  circ(c, x + 24 * s, y - 14 * s, 13 * s, body);            // head
  poly(c, [[x + 14 * s, y - 24 * s], [x + 19 * s, y - 36 * s], [x + 24 * s, y - 25 * s]], body);
  poly(c, [[x + 26 * s, y - 26 * s], [x + 33 * s, y - 36 * s], [x + 35 * s, y - 22 * s]], body);
  c.beginPath();                                            // tail
  c.moveTo(x - 24 * s, y - 2 * s);
  c.quadraticCurveTo(x - 44 * s, y - 16 * s, x - 38 * s, y - 34 * s);
  c.strokeStyle = body; c.lineWidth = 7 * s; c.lineCap = 'round'; c.stroke();
  if (stripe) {
    line(c, x - 8 * s, y - 13 * s, x - 6 * s, y - 2 * s, stripe, 4 * s);
    line(c, x + 4 * s, y - 14 * s, x + 6 * s, y - 3 * s, stripe, 4 * s);
  }
  circ(c, x + 28 * s, y - 15 * s, 2 * s, '#23232e');        // eye
  line(c, x + 33 * s, y - 9 * s, x + 42 * s, y - 11 * s, 'rgba(35,35,46,0.6)', 1.4 * s);
  line(c, x + 33 * s, y - 7 * s, x + 42 * s, y - 5 * s, 'rgba(35,35,46,0.6)', 1.4 * s);
  ell(c, x - 12 * s, y + 14 * s, 10 * s, 4.5 * s, body);    // paws
  ell(c, x + 14 * s, y + 14 * s, 10 * s, 4.5 * s, body);
}
function windowPane(c, x, y, w, h, lit, frame = '#3a2c22') {
  c.fillStyle = frame; rr(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill();
  c.fillStyle = lit ? '#ffd98a' : '#33506b'; c.fillRect(x, y, w, h);
  if (lit) glow(c, x + w / 2, y + h / 2, w * 1.1, 'rgba(255,205,110,0.8)', 0.25);
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 3);
  c.save(); c.globalAlpha = 0.35; poly(c, [[x + 3, y + h], [x + w * 0.45, y], [x + w * 0.7, y], [x + w * 0.3, y + h]], '#ffffff'); c.restore();
}

/* ---------------- Level 1: Harbor Dawn ---------------- */
function harbor(c, t, d) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, '#2e4a7d'], [0.45, '#7d7fb8'], [0.72, '#e8907c'], [1, '#f7c489']]);
  c.fillRect(0, 0, W, H);
  // sun + rays
  glow(c, 620, 300, 210, 'rgba(255,190,110,0.95)', 0.55);
  circ(c, 620, 300, 52, '#ffd9a0'); circ(c, 620, 300, 44, '#ffe9bf');
  const drift = (t * 6) % 900;
  cloud(c, ((120 + drift) % 900) - 60, 84, 1.1, '#f4d9d2', 0.9);
  cloud(c, ((430 + drift * 0.7) % 900) - 60, 130, 0.8, '#eec9c8', 0.85);
  cloud(c, ((700 + drift * 0.5) % 900) - 60, 62, 0.65, '#f7e3da', 0.9);
  bird(c, 210, 150, 1, '#2c3550'); bird(c, 258, 128, 0.8, '#2c3550'); bird(c, 168, 118, 0.7, '#2c3550');
  if (!d.has('gull')) bird(c, 330, 168, 0.9, '#2c3550');
  // distant headland + houses
  poly(c, [[0, 360], [0, 300], [90, 272], [210, 292], [300, 330], [330, 360]], '#4a4a72');
  const houses = [[36, 288, '#e8b4a0', '#8c4a56'], [104, 278, '#f2d3a7', '#a85751'], [172, 292, '#d9a7b8', '#6e4a6b'], [238, 308, '#eac9a8', '#8c5a4a']];
  houses.forEach(([x, y, wall, roof], i) => {
    c.fillStyle = wall; c.fillRect(x, y, 52, 44);
    poly(c, [[x - 6, y], [x + 58, y], [x + 26, y - 26]], roof);
    windowPane(c, x + 8, y + 12, 13, 16, true);
    windowPane(c, x + 31, y + 12, 13, 16, !(i === 1 && d.has('curtain')));
    if (i === 1 && d.has('curtain')) { c.fillStyle = '#7fb3d9'; c.fillRect(x + 31, y + 12, 13, 16); }
  });
  // lighthouse on rocks
  poly(c, [[648, 470], [690, 392], [748, 392], [792, 470]], '#3d3d58');
  poly(c, [[664, 470], [700, 404], [736, 404], [766, 470]], '#4c4c6e');
  c.save();
  c.beginPath(); c.moveTo(694, 400); c.lineTo(702, 238); c.lineTo(734, 238); c.lineTo(742, 400); c.closePath(); c.clip();
  c.fillStyle = '#f4ede1'; c.fillRect(690, 230, 60, 180);
  c.fillStyle = '#d9534f';
  c.fillRect(690, 262, 60, 30); c.fillRect(690, 322, 60, 30);
  if (!d.has('stripe')) c.fillRect(690, 382, 60, 26);
  c.restore();
  windowPane(c, 709, 300, 17, 22, !d.has('lampwin'), '#33334a');
  c.fillStyle = '#33334a'; rr(c, 698, 214, 40, 26, 4); c.fill();
  glow(c, 718, 227, 66, 'rgba(255,220,140,0.95)', 0.5 + 0.1 * Math.sin(t * 2.2));
  circ(c, 718, 227, 10, '#ffe9a8');
  poly(c, [[694, 214], [742, 214], [718, 188]], '#d9534f');
  // light beam
  c.save(); c.globalAlpha = 0.16 + 0.05 * Math.sin(t * 2.2);
  poly(c, [[718, 227], [470, 168], [470, 252]], '#ffe9a8'); c.restore();
  // sea
  c.fillStyle = grad(c, 0, 360, 0, 600, [[0, '#7d86b8'], [0.25, '#4f6d9e'], [1, '#2c4a73']]);
  c.fillRect(0, 360, W, 240);
  c.save(); c.globalAlpha = 0.5;
  for (let i = 0; i < 26; i++) {
    const y = 378 + i * 8.6, len = 26 + ((i * 37) % 60);
    const x = ((i * 173 + t * (14 + (i % 5) * 5)) % 860) - 40;
    line(c, x, y, x + len, y, i % 3 ? '#a8c4e4' : '#ffd9a0', 2.4);
  }
  c.restore();
  // sun reflection
  c.save(); c.globalAlpha = 0.35;
  for (let i = 0; i < 12; i++) {
    const y = 372 + i * 18, wdt = 30 + i * 9 + Math.sin(t * 3 + i) * 8;
    line(c, 620 - wdt / 2, y, 620 + wdt / 2, y, '#ffcf96', 4);
  }
  c.restore();
  // sailboat
  const bob = Math.sin(t * 1.6) * 4;
  c.save(); c.translate(0, bob);
  line(c, 392, 300, 392, 452, '#4a3428', 6);
  poly(c, [[398, 306], [398, 442], [486, 442]], '#fdf6ec');
  poly(c, [[386, 322], [386, 442], [316, 442]], '#f6e3d3');
  if (!d.has('sailstar')) star(c, 428, 392, 19, '#e2703a');
  poly(c, [[392, 300], [392, 282], [424, 291]], d.has('flag') ? '#3a9e8f' : '#d9534f');
  poly(c, [[300, 452], [502, 452], [472, 492], [330, 492]], '#7a4a3a');
  c.fillStyle = '#96604a'; c.fillRect(300, 452, 202, 10);
  circ(c, 356, 472, 8, '#f4ede1'); circ(c, 402, 472, 8, '#f4ede1'); circ(c, 448, 472, 8, '#f4ede1');
  c.restore();
  ell(c, 402, 506 + bob * 0.4, 118, 9, 'rgba(20,40,70,0.35)');
  // small rowboat
  c.save(); c.translate(0, Math.sin(t * 1.9 + 2) * 3);
  poly(c, [[96, 486], [218, 486], [196, 516], [118, 516]], '#5d7d5a');
  c.fillStyle = '#74956e'; c.fillRect(96, 486, 122, 9);
  line(c, 150, 486, 118, 452, '#8a6a4a', 5);
  circ(c, 182, 472, 11, '#e8b4a0'); poly(c, [[166, 486], [198, 486], [190, 462], [174, 462]], '#3a6ea5');
  c.restore();
  // buoy
  c.save(); c.translate(0, Math.sin(t * 2.3 + 1) * 3);
  poly(c, [[566, 512], [592, 512], [586, 478], [572, 478]], d.has('buoy') ? '#3a9e8f' : '#d9534f');
  c.fillStyle = '#f4ede1'; c.fillRect(569, 492, 20, 9);
  circ(c, 579, 472, 6, '#ffd98a');
  c.restore();
  // dock foreground
  c.fillStyle = '#4a3428'; c.fillRect(0, 548, 470, 52);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#5a4030' : '#523a2c'; c.fillRect(i * 54, 548, 50, 52); }
  c.fillStyle = '#3a2a20'; c.fillRect(0, 544, 470, 8);
  [40, 210, 400].forEach((x) => { c.fillStyle = '#3a2a20'; c.fillRect(x, 520, 14, 34); });
  if (!d.has('docklamp')) { line(c, 452, 548, 452, 470, '#2c2c38', 6); lantern(c, 452, 458, 1.15, true, t); }
  cat(c, 128, 528, 0.95, '#3c3c4c', '#55556c');
  // crates + rope
  c.fillStyle = '#8a6a4a'; c.fillRect(262, 500, 52, 46); c.fillRect(282, 462, 44, 40);
  line(c, 262, 500, 314, 546, '#6e5439', 4); line(c, 314, 500, 262, 546, '#6e5439', 4);
  c.beginPath(); c.arc(352, 532, 17, 0, Math.PI * 2); c.strokeStyle = '#c9a87a'; c.lineWidth = 6; c.stroke();
  c.beginPath(); c.arc(352, 532, 9, 0, Math.PI * 2); c.stroke();
}

/* ---------------- Level 2: Bakery Morning ---------------- */
function bakery(c, t, d) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, '#f7e3c8'], [1, '#eecfae']]);
  c.fillRect(0, 0, W, H);
  // wall tiles
  c.save(); c.globalAlpha = 0.16; c.strokeStyle = '#b98a5e'; c.lineWidth = 2;
  for (let x = 0; x <= 800; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 470); c.stroke(); }
  for (let y = 0; y <= 470; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(800, y); c.stroke(); }
  c.restore();
  // floor
  c.fillStyle = '#a9744f'; c.fillRect(0, 470, W, 130);
  for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#b9825a' : '#a06a45'; poly(c, [[i * 92 - 40, 600], [i * 92 + 10, 470], [i * 92 + 70, 470], [i * 92 + 60, 600]], c.fillStyle); }
  // arched window with morning view
  c.save();
  c.beginPath(); c.moveTo(70, 330); c.lineTo(70, 150); c.arc(160, 150, 90, Math.PI, 0); c.lineTo(250, 330); c.closePath(); c.clip();
  c.fillStyle = grad(c, 0, 40, 0, 340, [[0, '#8fc3e8'], [0.7, '#f7d9a8'], [1, '#f2b98a']]); c.fillRect(60, 40, 200, 300);
  circ(c, 205, 130, 26, '#ffe9a8'); glow(c, 205, 130, 70, 'rgba(255,220,150,0.9)', 0.5);
  cloud(c, 120, 110, 0.55, '#ffffff', 0.95);
  poly(c, [[60, 330], [60, 268], [140, 238], [260, 278], [260, 330]], '#7d9e6e');
  pine(c, 104, 322, 0.62, '#3f6e4e', '#4e8560'); pine(c, 222, 326, 0.5, '#3f6e4e', '#4e8560');
  c.restore();
  c.beginPath(); c.moveTo(70, 330); c.lineTo(70, 150); c.arc(160, 150, 90, Math.PI, 0); c.lineTo(250, 330); c.closePath();
  c.strokeStyle = '#7a4a32'; c.lineWidth = 10; c.stroke();
  line(c, 160, 62, 160, 330, '#7a4a32', 7); line(c, 70, 220, 250, 220, '#7a4a32', 7);
  // awning scallops over window
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fdf3e3' : '#d9534f'; c.beginPath(); c.arc(82 + i * 32, 66, 17, 0, Math.PI); c.fill(); }
  // hanging lamps
  [380, 560, 716].forEach((x, i) => {
    line(c, x, 0, x, 74, '#5a4632', 4);
    const lit = !(i === 1 && d.has('lamp'));
    if (lit) glow(c, x, 108, 74, 'rgba(255,205,120,0.9)', 0.4);
    poly(c, [[x - 34, 108], [x + 34, 108], [x + 14, 72], [x - 14, 72]], '#3f6e5e');
    circ(c, x, 112, 11, lit ? '#ffe2a0' : '#9aa3ad');
  });
  // sign
  c.fillStyle = '#5a3d28'; rr(c, 404, 128, 300, 62, 12); c.fill();
  c.fillStyle = '#f7e3c8'; rr(c, 412, 136, 284, 46, 8); c.fill();
  c.fillStyle = '#7a4a32'; c.font = '700 34px Georgia, serif'; c.textAlign = 'center';
  c.fillText(d.has('sign') ? 'BAKFRY' : 'BAKERY', 554, 171);
  star(c, 438, 159, 11, '#e2703a'); star(c, 670, 159, 11, '#e2703a');
  // shelves with bread
  const shelf = (y) => { c.fillStyle = '#8a5a3a'; rr(c, 330, y, 440, 14, 5); c.fill(); c.fillStyle = '#75502f'; c.fillRect(352, y + 14, 12, 20); c.fillRect(726, y + 14, 12, 20); };
  const loaf = (x, y, s, col = '#d99a55') => {
    ell(c, x, y, 30 * s, 17 * s, col);
    line(c, x - 14 * s, y - 10 * s, x - 8 * s, y - 2 * s, '#b97c3e', 3.4 * s);
    line(c, x - 2 * s, y - 13 * s, x + 4 * s, y - 4 * s, '#b97c3e', 3.4 * s);
    line(c, x + 10 * s, y - 11 * s, x + 16 * s, y - 3 * s, '#b97c3e', 3.4 * s);
  };
  const croissant = (x, y, s) => {
    c.beginPath(); c.arc(x, y, 17 * s, Math.PI * 0.15, Math.PI * 0.95);
    c.strokeStyle = '#e0a458'; c.lineWidth = 13 * s; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.arc(x, y, 17 * s, Math.PI * 0.3, Math.PI * 0.8);
    c.strokeStyle = '#c9853e'; c.lineWidth = 4 * s; c.stroke();
  };
  shelf(268); shelf(356);
  loaf(392, 248, 1); loaf(472, 250, 0.9, '#c9853e'); croissant(548, 250, 1);
  if (!d.has('croissant')) croissant(618, 252, 0.9);
  loaf(700, 248, 1.05);
  // jars on lower shelf
  const jar = (x, y, fill) => {
    c.fillStyle = 'rgba(220,238,244,0.75)'; rr(c, x - 19, y - 52, 38, 52, 8); c.fill();
    c.fillStyle = fill; rr(c, x - 15, y - 34, 30, 30, 6); c.fill();
    c.fillStyle = '#8a5a3a'; rr(c, x - 21, y - 62, 42, 12, 5); c.fill();
  };
  jar(386, 356, d.has('jar') ? '#7fb3d9' : '#d96a6a'); jar(448, 356, '#e8b84a'); jar(510, 356, '#9ec49a');
  loaf(592, 336, 0.95); croissant(672, 338, 1); loaf(738, 334, 0.85, '#e3aa63');
  // counter with display case
  c.fillStyle = '#6e4a32'; rr(c, 60, 420, 680, 96, 10); c.fill();
  c.fillStyle = '#7d563c'; rr(c, 60, 420, 680, 20, 10); c.fill();
  for (let i = 0; i < 6; i++) { c.fillStyle = '#5f3f2a'; rr(c, 88 + i * 108, 452, 84, 48, 8); c.fill(); }
  // glass case
  c.fillStyle = 'rgba(205,232,240,0.4)'; rr(c, 96, 322, 430, 100, 14); c.fill();
  c.strokeStyle = '#8a5a3a'; c.lineWidth = 6; rr(c, 96, 322, 430, 100, 14); c.stroke();
  c.fillStyle = '#a9744f'; c.fillRect(104, 392, 414, 10);
  // cakes inside
  const cake = (x, y, body, icing, cherry) => {
    c.fillStyle = body; rr(c, x - 38, y - 34, 76, 34, 6); c.fill();
    c.fillStyle = icing; rr(c, x - 38, y - 42, 76, 16, 8); c.fill();
    for (let i = 0; i < 4; i++) circ(c, x - 27 + i * 18, y - 27, 6, icing);
    if (cherry) { circ(c, x, y - 50, 8, '#c93a4a'); line(c, x, y - 56, x + 7, y - 66, '#4e7a3a', 3); }
    ell(c, x, y + 3, 46, 6, '#e8e2d5');
  };
  cake(176, 392, '#f2d3a7', '#e88ca0', !d.has('cherry'));
  cake(300, 392, '#8a5a44', '#f7e3c8', true);
  // cupcakes
  [392, 446, 500].forEach((x, i) => {
    poly(c, [[x - 20, 392], [x + 20, 392], [x + 14, 362], [x - 14, 362]], ['#d96a6a', '#7fb3d9', '#9ec49a'][i]);
    ell(c, x, 360, 22, 13, '#fdf3e3'); ell(c, x, 350, 15, 10, '#fdf3e3');
    circ(c, x, 340, 6, '#c93a4a');
  });
  // register + plant + cat on counter
  c.fillStyle = '#3f6e5e'; rr(c, 580, 356, 86, 64, 10); c.fill();
  c.fillStyle = '#2f5547'; rr(c, 592, 332, 62, 34, 8); c.fill();
  c.fillStyle = '#cfe8d8'; rr(c, 600, 340, 46, 18, 4); c.fill();
  c.fillStyle = '#2f5547'; c.font = '700 15px monospace'; c.textAlign = 'center'; c.fillText('12.50', 623, 354);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) circ(c, 600 + i * 17, 384 + r * 18, 5.5, '#f7e3c8');
  if (!d.has('plant')) {
    poly(c, [[700, 420], [744, 420], [736, 382], [708, 382]], '#c96a4a');
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      ell(c, 722 + Math.cos(a) * 26, 372 + Math.sin(a) * 26, 15, 7, i % 2 ? '#5e9e62' : '#4e8560', a);
    }
  }
  cat(c, 150, 540, 1.05, '#e8a45c', '#c97f3e');
  // clock
  circ(c, 316, 128, 40, '#fdf6ec'); c.beginPath(); c.arc(316, 128, 40, 0, Math.PI * 2);
  c.strokeStyle = '#7a4a32'; c.lineWidth = 7; c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; circ(c, 316 + Math.sin(a) * 31, 128 - Math.cos(a) * 31, 2.6, '#7a4a32'); }
  const hourA = d.has('clock') ? 2.6 : 1.05;
  line(c, 316, 128, 316 + Math.sin(hourA) * 20, 128 - Math.cos(hourA) * 20, '#4a3428', 6);
  line(c, 316, 128, 316 + Math.sin(0.6) * 29, 128 - Math.cos(0.6) * 29, '#4a3428', 4);
  circ(c, 316, 128, 4.5, '#d9534f');
  // bunting
  c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(400, 84, 800, 20);
  c.strokeStyle = 'rgba(122,74,50,0.55)'; c.lineWidth = 3; c.stroke();
  const buntCols = ['#d96a6a', '#e8b84a', '#7fb3d9', '#9ec49a', '#e88ca0'];
  for (let i = 0; i < 13; i++) {
    const x = 34 + i * 61, y = 34 + Math.sin((i / 12) * Math.PI) * 26;
    poly(c, [[x - 15, y], [x + 15, y - 2], [x, y + 30]], buntCols[i % 5]);
  }
  // steam from a mug on counter
  c.fillStyle = '#7fb3d9'; rr(c, 540, 392, 34, 28, 6); c.fill();
  c.beginPath(); c.arc(580, 406, 10, -1.2, 1.2); c.strokeStyle = '#7fb3d9'; c.lineWidth = 6; c.stroke();
  c.save(); c.globalAlpha = 0.55; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const sx = 550 + i * 14, ph = Math.sin(t * 2.4 + i * 1.7) * 4;
    c.beginPath(); c.moveTo(sx, 384); c.quadraticCurveTo(sx + ph, 368, sx - ph, 352); c.stroke();
  }
  c.restore();
}

/* ---------------- Level 3: Forest Camp Night ---------------- */
function camp(c, t, d) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, '#101a38'], [0.55, '#1d2f57'], [1, '#2c4a5e']]);
  c.fillRect(0, 0, W, H);
  // stars (seeded positions, twinkle shared)
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + 41) % 800, y = (i * 97 + 23) % 300;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 1.3));
    c.save(); c.globalAlpha = a; circ(c, x, y, i % 7 === 0 ? 2.6 : 1.5, '#fdf6d8'); c.restore();
  }
  // moon
  glow(c, 676, 104, 130, 'rgba(240,240,210,0.85)', 0.4);
  circ(c, 676, 104, 44, '#f4eed2');
  circ(c, 660, 92, 9, '#e2d9ba'); circ(c, 692, 118, 7, '#e2d9ba'); circ(c, 684, 84, 5, '#e2d9ba');
  if (d.has('moonstar')) star(c, 676, 104, 15, '#e8b84a');
  cloud(c, 240, 86, 0.9, '#26355e', 0.85); cloud(c, 520, 140, 0.7, '#22315a', 0.8);
  // far treeline
  for (let i = 0; i < 12; i++) pine(c, 26 + i * 68, 392, 1.25 + (i % 3) * 0.22, '#16283e', '#1c344c');
  // ground
  c.fillStyle = grad(c, 0, 380, 0, 600, [[0, '#24404a'], [1, '#16282e']]);
  c.fillRect(0, 380, W, 220);
  ell(c, 400, 520, 330, 86, '#2c4c52');
  ell(c, 400, 524, 250, 62, '#33565c');
  // side pines framing
  pine(c, 56, 560, 2.5, '#12222e', '#1a3242');
  pine(c, 752, 566, 2.7, '#12222e', '#1a3242');
  pine(c, 128, 520, 1.7, '#162c3a', '#20404e');
  // owl on branch
  line(c, 108, 300, 196, 282, '#3a2c22', 9);
  if (!d.has('owl')) {
    ell(c, 162, 256, 21, 27, '#8a6a4a');
    ell(c, 162, 264, 14, 18, '#e8d9bc');
    circ(c, 154, 242, 8, '#fdf6ec'); circ(c, 170, 242, 8, '#fdf6ec');
    circ(c, 154, 242, 3.6, '#23232e'); circ(c, 170, 242, 3.6, '#23232e');
    poly(c, [[158, 250], [166, 250], [162, 257]], '#e8a45c');
    poly(c, [[146, 232], [150, 218], [156, 230]], '#8a6a4a');
    poly(c, [[168, 230], [176, 218], [178, 234]], '#8a6a4a');
  }
  // tent
  poly(c, [[196, 500], [330, 348], [464, 500]], '#e2703a');
  poly(c, [[330, 348], [464, 500], [330, 500]], '#c95f30');
  poly(c, [[282, 500], [330, 404], [378, 500]], '#5a3428');
  poly(c, [[330, 404], [378, 500], [330, 500]], d.has('tentflap') ? '#7fb3d9' : '#8a5a44');
  glow(c, 330, 470, 56, 'rgba(255,190,110,0.9)', 0.35);
  line(c, 196, 500, 158, 528, '#c9c9c9', 2.5); line(c, 464, 500, 502, 528, '#c9c9c9', 2.5);
  star(c, 258, 452, 13, '#fdf3e3');
  // string lights tent -> tree
  c.beginPath(); c.moveTo(330, 352); c.quadraticCurveTo(560, 300, 724, 356);
  c.strokeStyle = 'rgba(230,220,200,0.5)'; c.lineWidth = 2.5; c.stroke();
  const bulbCols = ['#ffd98a', '#e88ca0', '#7fd9c9', '#e8b84a'];
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const x = (1 - u) * (1 - u) * 330 + 2 * (1 - u) * u * 560 + u * u * 724;
    const y = (1 - u) * (1 - u) * 352 + 2 * (1 - u) * u * 300 + u * u * 356;
    const col = i === 4 && d.has('bulb') ? '#5a6a7d' : bulbCols[i % 4];
    if (!(i === 4 && d.has('bulb'))) glow(c, x, y + 12, 26, 'rgba(255,210,130,0.9)', 0.4);
    line(c, x, y, x, y + 7, '#c9c9c9', 2);
    circ(c, x, y + 13, 6.5, col);
  }
  // campfire
  glow(c, 586, 496, 130, 'rgba(255,150,70,0.95)', 0.45 + 0.08 * Math.sin(t * 9));
  ell(c, 586, 528, 74, 16, '#3a2c22');
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; ell(c, 586 + Math.cos(a) * 58, 526 + Math.sin(a) * 11, 15, 10, '#6e7a86'); }
  line(c, 548, 526, 622, 512, '#5a3d28', 11); line(c, 622, 528, 550, 510, '#6e4a32', 11);
  const fl = 1 + Math.sin(t * 11) * 0.08;
  poly(c, [[586, 428 * fl + 70 * (1 - fl)], [622, 514], [550, 514]], '#e2703a');
  poly(c, [[586, 452], [612, 514], [560, 514]], '#f2a541');
  poly(c, [[586, 478], [600, 514], [572, 514]], '#ffe2a0');
  for (let i = 0; i < 8; i++) {
    const ph = (t * 0.35 + i / 8) % 1;
    c.save(); c.globalAlpha = 1 - ph;
    circ(c, 586 + Math.sin(i * 7 + t * 2) * 22 * ph, 500 - ph * 110, 3 - ph * 1.6, '#ffcf96');
    c.restore();
  }
  // logs to sit on + marshmallow stick
  c.fillStyle = '#6e4a32'; rr(c, 452, 528, 104, 24, 12); c.fill();
  ell(c, 456, 540, 10, 12, '#c9a87a'); ell(c, 552, 540, 10, 12, '#c9a87a');
  if (!d.has('mallow')) {
    line(c, 500, 516, 566, 470, '#8a6a4a', 4);
    rr(c, 560, 452, 20, 22, 7); c.fillStyle = '#fdf6ec'; c.fill();
  }
  // backpack + lantern + mug
  c.fillStyle = '#3a6ea5'; rr(c, 486, 452, 52, 66, 16); c.fill();
  c.fillStyle = '#2f5c8c'; rr(c, 498, 478, 28, 30, 8); c.fill();
  c.fillStyle = '#e8b84a'; rr(c, 486, 466, 52, 9, 4); c.fill();
  lantern(c, 668, 540, 1.2, true, t);
  // mushrooms
  const shroom = (x, y, s, cap) => {
    c.fillStyle = '#f2e6d5'; rr(c, x - 6 * s, y - 20 * s, 12 * s, 22 * s, 5 * s); c.fill();
    c.beginPath(); c.arc(x, y - 18 * s, 20 * s, Math.PI, 0); c.fillStyle = cap; c.fill();
    circ(c, x - 8 * s, y - 28 * s, 3.4 * s, '#fdf6ec'); circ(c, x + 7 * s, y - 33 * s, 2.8 * s, '#fdf6ec');
  };
  shroom(150, 566, 1, '#d9534f');
  if (!d.has('shroom')) shroom(196, 576, 0.75, '#e2703a');
  shroom(706, 584, 0.85, '#d9534f');
  // fox peeking
  if (!d.has('fox')) {
    ell(c, 96, 478, 30, 19, '#e2703a');
    circ(c, 124, 458, 17, '#e2703a');
    poly(c, [[112, 446], [116, 428], [124, 444]], '#c95f30');
    poly(c, [[128, 444], [138, 428], [140, 448]], '#c95f30');
    ell(c, 136, 466, 10, 7, '#fdf3e3');
    circ(c, 128, 456, 2.6, '#23232e'); circ(c, 144, 463, 3, '#23232e');
    c.beginPath(); c.moveTo(70, 472); c.quadraticCurveTo(38, 452, 44, 424);
    c.strokeStyle = '#e2703a'; c.lineWidth = 15; c.lineCap = 'round'; c.stroke();
    circ(c, 44, 422, 9, '#fdf3e3');
  }
  // fireflies
  for (let i = 0; i < 14; i++) {
    const x = 90 + ((i * 137) % 640) + Math.sin(t * 0.9 + i * 2.1) * 16;
    const y = 400 + ((i * 61) % 150) + Math.cos(t * 1.2 + i) * 10;
    c.save(); c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 1.7));
    glow(c, x, y, 16, 'rgba(220,255,160,0.95)', 0.7); circ(c, x, y, 2.6, '#eaffb0');
    c.restore();
  }
  // signpost
  c.fillStyle = '#5a3d28'; c.fillRect(356, 528, 10, 56);
  poly(c, [[330, 532], [404, 532], [418, 544], [404, 556], [330, 556]], '#8a6a4a');
  c.fillStyle = '#fdf3e3'; c.font = '700 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText(d.has('sign') ? 'LAKE →' : '← LAKE', 372, 550);
}

/* ---------------- Level 4: Rooftop Garden ---------------- */
function rooftop(c, t, d) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, '#7fb3d9'], [0.6, '#bfe0ee'], [1, '#f7e3c8']]);
  c.fillRect(0, 0, W, H);
  circ(c, 112, 92, 38, '#ffe9a8'); glow(c, 112, 92, 110, 'rgba(255,230,160,0.95)', 0.55);
  const drift = (t * 8) % 900;
  cloud(c, ((300 + drift) % 900) - 60, 76, 0.95, '#ffffff', 0.95);
  cloud(c, ((640 + drift * 0.6) % 900) - 60, 128, 0.7, '#ffffff', 0.9);
  bird(c, 470, 96, 0.85, '#3a4a63'); bird(c, 522, 76, 0.65, '#3a4a63');
  // skyline
  const towers = [[0, 190, 86, '#8fa8c4'], [92, 140, 70, '#7d99ba'], [168, 220, 96, '#9db4cc'], [470, 160, 80, '#87a3c0'], [556, 210, 66, '#7692b4'], [628, 130, 92, '#93aec9'], [724, 200, 76, '#7d99ba']];
  towers.forEach(([x, y, w, col], ti) => {
    c.fillStyle = col; c.fillRect(x, y, w, 400 - y);
    for (let r = 0; r < 6; r++) for (let i2 = 0; i2 < 3; i2++) {
      const lit = (r * 3 + i2 + ti) % 4 === 0;
      c.fillStyle = lit ? '#ffe2a0' : 'rgba(240,248,255,0.75)';
      c.fillRect(x + 10 + i2 * (w / 3), y + 16 + r * 34, 14, 19);
    }
  });
  // water tower
  c.fillStyle = '#a9744f'; rr(c, 316, 128, 84, 74, 8); c.fill();
  poly(c, [[308, 128], [408, 128], [358, 88]], '#8a5a3a');
  line(c, 330, 202, 316, 268, '#6e4a32', 7); line(c, 386, 202, 400, 268, '#6e4a32', 7);
  line(c, 322, 240, 394, 240, '#6e4a32', 5);
  c.fillStyle = '#8a5a3a'; c.fillRect(316, 156, 84, 7); c.fillRect(316, 182, 84, 7);
  if (!d.has('towerstar')) star(c, 358, 166, 15, '#fdf3e3');
  // billboard
  c.fillStyle = '#5a6a7d'; c.fillRect(676, 252, 10, 70); c.fillRect(748, 252, 10, 70);
  c.fillStyle = '#fdf6ec'; rr(c, 648, 176, 140, 80, 8); c.fill();
  c.strokeStyle = '#5a6a7d'; c.lineWidth = 5; rr(c, 648, 176, 140, 80, 8); c.stroke();
  circ(c, 684, 208, 17, d.has('billboard') ? '#7fb3d9' : '#e8b84a');
  c.fillStyle = '#3a4a63'; c.font = '800 21px Georgia, serif'; c.textAlign = 'center';
  c.fillText('SUNNY', 736, 202); c.fillText('SODA', 736, 228);
  // roof deck
  c.fillStyle = '#b9825a'; c.fillRect(0, 400, W, 200);
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#c48c60' : '#ad7a50'; c.fillRect(i * 70, 400, 66, 200); }
  c.fillStyle = '#8a5a3a'; c.fillRect(0, 392, W, 14);
  // parapet + string lights
  c.beginPath(); c.moveTo(0, 330); c.quadraticCurveTo(400, 392, 800, 326);
  c.strokeStyle = 'rgba(70,60,50,0.6)'; c.lineWidth = 2.5; c.stroke();
  const cols = ['#ffd98a', '#e88ca0', '#7fd9c9', '#e8b84a', '#a8c4e4'];
  for (let i = 0; i < 15; i++) {
    const u = (i + 0.5) / 15;
    const x = u * 800, y = (1 - u) * (1 - u) * 330 + 2 * (1 - u) * u * 392 + u * u * 326;
    circ(c, x, y + 10, 6, cols[i % 5]);
  }
  // greenhouse
  c.fillStyle = 'rgba(190,228,235,0.55)';
  poly(c, [[66, 520], [66, 420], [140, 372], [214, 420], [214, 520]], 'rgba(190,228,235,0.55)');
  c.strokeStyle = '#4e7a6e'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(66, 520); c.lineTo(66, 420); c.lineTo(140, 372); c.lineTo(214, 420); c.lineTo(214, 520); c.stroke();
  line(c, 140, 372, 140, 520, '#4e7a6e', 5); line(c, 66, 462, 214, 462, '#4e7a6e', 4);
  // plants inside
  const plant = (x, y, s, col = '#4e9e62') => {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.45;
      ell(c, x + Math.cos(a) * 20 * s, y + Math.sin(a) * 20 * s, 16 * s, 7 * s, i % 2 ? col : '#3f8560', a);
    }
  };
  plant(104, 500, 1); plant(176, 502, 0.9);
  if (!d.has('ghflower')) { circ(c, 140, 452, 10, '#e88ca0'); circ(c, 140, 452, 4.5, '#ffe2a0'); }
  // planter boxes with flowers
  const planter = (x, y, w, flowers) => {
    c.fillStyle = '#7a4a32'; rr(c, x, y, w, 40, 7); c.fill();
    c.fillStyle = '#8a5a3a'; rr(c, x - 4, y - 8, w + 8, 14, 6); c.fill();
    for (let i = 0; i < flowers; i++) {
      const fx = x + 22 + i * ((w - 40) / Math.max(1, flowers - 1));
      line(c, fx, y - 6, fx + Math.sin(t * 1.6 + fx) * 3, y - 34, '#4e8560', 4);
      ell(c, fx - 9, y - 18, 10, 5, '#5e9e62', -0.6); ell(c, fx + 9, y - 22, 10, 5, '#4e8560', 0.6);
      const fc = ['#e88ca0', '#e8b84a', '#d96a6a', '#a88fd9'][i % 4];
      for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; circ(c, fx + Math.cos(a) * 8, y - 40 + Math.sin(a) * 8, 6.5, fc); }
      circ(c, fx, y - 40, 5, '#ffe9a8');
    }
  };
  planter(258, 520, 210, 5);
  planter(540, 520, 220, 5);
  // sunflowers
  const sunflower = (x, y, s) => {
    line(c, x, y, x + Math.sin(t * 1.3 + x) * 4, y - 92 * s, '#4e8560', 6 * s);
    ell(c, x - 16 * s, y - 44 * s, 17 * s, 8 * s, '#5e9e62', -0.7);
    ell(c, x + 16 * s, y - 62 * s, 17 * s, 8 * s, '#4e8560', 0.7);
    const hx = x + Math.sin(t * 1.3 + x) * 4, hy = y - 104 * s;
    for (let p = 0; p < 12; p++) { const a = (p / 12) * Math.PI * 2; ell(c, hx + Math.cos(a) * 20 * s, hy + Math.sin(a) * 20 * s, 13 * s, 6.5 * s, '#f2c94c', a); }
    circ(c, hx, hy, 15 * s, '#7a4a26');
    for (let i = 0; i < 7; i++) circ(c, hx - 8 * s + (i % 3) * 8 * s, hy - 6 * s + Math.floor(i / 3) * 8 * s, 2 * s, '#5a3418');
  };
  sunflower(510, 540, 1);
  if (!d.has('sunflower')) sunflower(772, 548, 0.85);
  // watering can + tools
  if (!d.has('can')) {
    c.fillStyle = '#3a9e8f'; rr(c, 472, 540, 52, 40, 9); c.fill();
    poly(c, [[472, 552], [438, 528], [446, 518], [478, 540]], '#2f8577');
    circ(c, 442, 522, 9, '#2f8577');
    c.beginPath(); c.arc(498, 540, 20, Math.PI, 0); c.strokeStyle = '#2f8577'; c.lineWidth = 7; c.stroke();
  }
  // pigeons
  const pigeon = (x, y, s, flip) => {
    c.save(); c.translate(x, y); c.scale(flip * s, s);
    ell(c, 0, 0, 22, 15, '#9aa8ba');
    ell(c, -4, 2, 15, 10, '#7d8fa8');
    circ(c, 20, -13, 10, '#6e829e');
    poly(c, [[28, -14], [40, -11], [28, -8]], '#e8a45c');
    circ(c, 22, -15, 2.4, '#23232e');
    poly(c, [[-20, -2], [-42, -12], [-38, 4], [-20, 6]], '#7d8fa8');
    line(c, -4, 14, -4, 24, '#d96a6a', 3); line(c, 8, 14, 8, 24, '#d96a6a', 3);
    c.restore();
  };
  pigeon(330, 452, 1, 1);
  if (!d.has('pigeon')) pigeon(404, 458, 0.85, -1);
  // cat on parapet + bench + pots
  cat(c, 612, 436, 0.95, '#4c4c5c', '#66667c');
  c.fillStyle = '#6e4a32'; rr(c, 236, 448, 130, 13, 6); c.fill(); rr(c, 236, 472, 130, 11, 6); c.fill();
  c.fillRect(248, 461, 11, 42); c.fillRect(342, 461, 11, 42);
  poly(c, [[96, 580], [140, 580], [132, 544], [104, 544]], '#c96a4a'); plant(118, 540, 0.8);
  poly(c, [[664, 584], [712, 584], [703, 546], [673, 546]], d.has('pot') ? '#7fb3d9' : '#c96a4a'); plant(688, 542, 0.85);
  // kite
  const kx = 560 + Math.sin(t * 0.9) * 18, ky = 150 + Math.cos(t * 1.2) * 12;
  poly(c, [[kx, ky - 34], [kx + 26, ky], [kx, ky + 42], [kx - 26, ky]], '#d9534f');
  poly(c, [[kx, ky - 34], [kx + 26, ky], [kx, ky]], '#e88ca0');
  c.beginPath(); c.moveTo(kx, ky + 42);
  c.quadraticCurveTo(kx - 30, ky + 90, kx - 70, ky + 130);
  c.strokeStyle = 'rgba(70,60,50,0.65)'; c.lineWidth = 2.5; c.stroke();
  for (let i = 0; i < 3; i++) { const bx = kx - 14 - i * 20, by = ky + 66 + i * 26; poly(c, [[bx - 9, by], [bx + 9, by], [bx, by + 13]], ['#e8b84a', '#7fd9c9', '#a88fd9'][i]); }
}

/* ---------------- Level 5: Coral Reef ---------------- */
function reef(c, t, d) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, '#3a9ec9'], [0.55, '#2a7fae'], [1, '#17557e']]);
  c.fillRect(0, 0, W, H);
  // light rays
  c.save(); c.globalAlpha = 0.13;
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 160 + Math.sin(t * 0.6 + i) * 14;
    poly(c, [[x, 0], [x + 54, 0], [x + 130, 600], [x - 30, 600]], '#dff6ff');
  }
  c.restore();
  // distant rocks
  poly(c, [[0, 470], [0, 380], [120, 340], [230, 420], [260, 470]], '#1d618c');
  poly(c, [[800, 470], [800, 360], [690, 322], [590, 410], [560, 470]], '#1d618c');
  // sand
  c.fillStyle = grad(c, 0, 470, 0, 600, [[0, '#e8d9ae'], [1, '#d9c48e']]);
  c.beginPath(); c.moveTo(0, 500);
  c.quadraticCurveTo(200, 462, 420, 492); c.quadraticCurveTo(640, 520, 800, 486);
  c.lineTo(800, 600); c.lineTo(0, 600); c.closePath(); c.fill();
  for (let i = 0; i < 40; i++) circ(c, (i * 197) % 800, 512 + ((i * 53) % 76), 2.4, 'rgba(180,155,100,0.7)');
  // seaweed
  const weed = (x, y, s, col) => {
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.sin(t * 1.8 + x) * 16 * s, y - 60 * s, x + Math.sin(t * 1.8 + x + 1) * 22 * s, y - 118 * s);
    c.strokeStyle = col; c.lineWidth = 11 * s; c.lineCap = 'round'; c.stroke();
  };
  weed(66, 560, 1.1, '#2e9e6e'); weed(104, 572, 0.85, '#3ab57e'); weed(716, 566, 1.05, '#2e9e6e'); weed(756, 578, 0.8, '#3ab57e');
  weed(300, 584, 0.7, '#2e9e6e');
  // corals
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineCap = 'round';
    const branch = (bx, by, ang, len, wdt, depth) => {
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      line(c, bx, by, ex, ey, col, wdt);
      circ(c, ex, ey, wdt * 0.62, col);
      if (depth > 0) { branch(ex, ey, ang - 0.5, len * 0.72, wdt * 0.72, depth - 1); branch(ex, ey, ang + 0.45, len * 0.72, wdt * 0.72, depth - 1); }
    };
    branch(x, y, -Math.PI / 2, 44 * s, 13 * s, 3);
  };
  coral(168, 556, 1.15, '#e88ca0');
  coral(636, 562, 1.0, d.has('coral') ? '#7fd9c9' : '#e2703a');
  coral(430, 586, 0.75, '#a88fd9');
  // anemone
  const anemone = (x, y, s) => {
    ell(c, x, y, 30 * s, 15 * s, '#c95f9e');
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + (i / 10) * Math.PI;
      const ex = x + Math.cos(a) * 34 * s + Math.sin(t * 2.6 + i) * 4, ey = y + Math.sin(a) * 30 * s - 8 * s;
      line(c, x + Math.cos(a) * 14 * s, y - 4 * s, ex, ey, '#e88cc0', 6 * s);
      circ(c, ex, ey, 4.5 * s, '#f7c4de');
    }
  };
  anemone(262, 556, 1);
  // fish
  const fish = (x, y, s, body, fin, flip = 1) => {
    c.save(); c.translate(x, y + Math.sin(t * 2.2 + x * 0.05) * 6); c.scale(flip * s, s);
    ell(c, 0, 0, 34, 19, body);
    poly(c, [[-30, 0], [-56, -20], [-50, 0], [-56, 20]], fin);
    poly(c, [[-4, -16], [12, -30], [20, -14]], fin);
    ell(c, 8, 4, 13, 9, 'rgba(255,255,255,0.35)');
    circ(c, 20, -5, 4.6, '#17324a'); circ(c, 21.5, -6.5, 1.6, '#ffffff');
    c.beginPath(); c.arc(28, 4, 6, 0.4, 2.2); c.strokeStyle = 'rgba(23,50,74,0.6)'; c.lineWidth = 2.4; c.stroke();
    c.restore();
  };
  fish(210, 168, 1.05, '#f2a541', '#e2703a');
  fish(330, 116, 0.8, '#e88ca0', '#c95f9e');
  fish(596, 148, 0.95, '#7fd9c9', '#3a9e8f', -1);
  if (!d.has('fish')) fish(492, 220, 0.7, '#f2c94c', '#e8a45c', -1);
  fish(128, 286, 0.75, '#a88fd9', '#7d63b8');
  // clownfish by anemone
  fish(262, 486, 0.62, '#f28c41', '#e2703a');
  c.save(); c.translate(262, 486 + Math.sin(t * 2.2 + 13.1) * 6);
  c.fillStyle = '#ffffff'; c.fillRect(-4, -13, 9, 26); c.restore();
  // turtle
  const tx = 560 + Math.sin(t * 0.5) * 16, ty = 300 + Math.cos(t * 0.8) * 8;
  ell(c, tx - 52, ty + 26, 26, 12, '#5e9e62', 0.6);
  ell(c, tx + 46, ty + 30, 24, 11, '#5e9e62', -0.5);
  ell(c, tx, ty, 66, 42, '#4e8560');
  ell(c, tx, ty - 4, 54, 33, '#6eae72');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ell(c, tx + Math.cos(a) * 30, ty - 4 + Math.sin(a) * 17, 13, 10, '#4e8560');
  }
  ell(c, tx, ty - 4, 16, 13, '#4e8560');
  circ(c, tx + 76, ty - 8, 19, '#6eae72');
  circ(c, tx + 82, ty - 13, 3.6, '#17324a');
  c.beginPath(); c.arc(tx + 84, ty - 2, 7, 0.3, 2.0); c.strokeStyle = 'rgba(23,50,74,0.55)'; c.lineWidth = 2.4; c.stroke();
  if (d.has('turtlehat')) { poly(c, [[tx + 56, ty - 22], [tx + 96, ty - 22], [tx + 76, ty - 62]], '#d9534f'); circ(c, tx + 76, ty - 64, 8, '#fdf6ec'); }
  // jellyfish
  const jelly = (x, y, s, col) => {
    const yy = y + Math.sin(t * 1.5 + x) * 10;
    c.save(); c.globalAlpha = 0.85;
    c.beginPath(); c.arc(x, yy, 30 * s, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
    ell(c, x - 10 * s, yy - 14 * s, 9 * s, 6 * s, 'rgba(255,255,255,0.55)');
    for (let i = 0; i < 5; i++) {
      const sx = x - 22 * s + i * 11 * s;
      c.beginPath(); c.moveTo(sx, yy + 2);
      c.quadraticCurveTo(sx + Math.sin(t * 3 + i * 1.4) * 8, yy + 30 * s, sx + Math.cos(t * 2.6 + i) * 6, yy + 56 * s);
      c.strokeStyle = col; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
    }
    c.restore();
  };
  jelly(112, 120, 1, '#e8a8d9');
  if (!d.has('jelly')) jelly(700, 96, 0.8, '#a8d9f2');
  // treasure chest
  c.save(); c.translate(356, 540); c.rotate(-0.04);
  c.fillStyle = '#7a4a2c'; rr(c, -52, -16, 104, 52, 8); c.fill();
  c.beginPath(); c.arc(0, -16, 52, Math.PI, 0); c.fillStyle = '#8a5a36'; c.fill();
  c.fillStyle = '#5a3d28'; c.fillRect(-52, -20, 104, 9);
  c.fillStyle = '#e8b84a'; c.fillRect(-8, -34, 16, 44);
  circ(c, 0, -4, 9, '#c9952e'); circ(c, 0, -4, 3.6, '#5a3d28');
  if (!d.has('coins')) {
    circ(c, -34, -44, 10, '#f2c94c'); circ(c, -12, -52, 11, '#ffd98a'); circ(c, 14, -50, 10, '#f2c94c'); circ(c, 36, -42, 9, '#ffd98a');
    star(c, 0, -62, 10, '#ffe9a8');
  }
  c.restore();
  // starfish + shells
  const starfish = (x, y, s, col) => {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      ell(c, x + Math.cos(a) * 15 * s, y + Math.sin(a) * 15 * s, 15 * s, 8 * s, col, a);
    }
    circ(c, x, y, 10 * s, col);
    circ(c, x, y, 3 * s, 'rgba(255,255,255,0.7)');
  };
  starfish(520, 562, 1, '#e2703a');
  if (!d.has('starfish')) starfish(96, 540, 0.8, '#e88ca0');
  const shell = (x, y, s, col) => {
    c.beginPath(); c.arc(x, y, 17 * s, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = -2; i <= 2; i++) line(c, x, y, x + i * 7 * s, y - 15 * s, 'rgba(120,80,60,0.45)', 2.4 * s);
  };
  shell(452, 578, 1, '#f2c4b8'); shell(610, 588, 0.8, '#e8d9f2');
  // seahorse
  if (!d.has('seahorse')) {
    c.save(); c.translate(660, 420 + Math.sin(t * 1.7) * 7);
    c.beginPath();
    c.moveTo(0, -44); c.quadraticCurveTo(26, -40, 22, -14);
    c.quadraticCurveTo(18, 12, 2, 26); c.quadraticCurveTo(-16, 42, 2, 54);
    c.strokeStyle = '#f2c94c'; c.lineWidth = 17; c.lineCap = 'round'; c.stroke();
    ell(c, 6, -46, 15, 12, '#f2c94c');
    poly(c, [[16, -50], [38, -44], [16, -38]], '#e8a45c');
    circ(c, 8, -50, 3.2, '#17324a');
    poly(c, [[-8, -58], [-2, -74], [6, -58]], '#e2703a');
    ell(c, -14, -8, 13, 8, '#e8a45c', -0.7);
    c.restore();
  }
  // bubbles
  for (let i = 0; i < 22; i++) {
    const bx = 60 + ((i * 149) % 700);
    const by = 580 - ((t * (26 + (i % 4) * 9) + i * 83) % 560);
    c.save(); c.globalAlpha = 0.5;
    c.beginPath(); c.arc(bx + Math.sin(t * 2 + i) * 5, by, 3 + (i % 4) * 1.8, 0, Math.PI * 2);
    c.strokeStyle = '#dff6ff'; c.lineWidth = 1.8; c.stroke();
    circ(c, bx - 2, by - 2, 1.4, '#ffffff');
    c.restore();
  }
}

/* ---------------- Level 6: Snow Village ---------------- */
function snow(c, t, d) {
  c.fillStyle = grad(c, 0, 0, 0, 600, [[0, '#26355e'], [0.6, '#4a5f8c'], [1, '#8fa8c4']]);
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 211 + 31) % 800, y = (i * 89 + 17) % 260;
    c.save(); c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.2 + i)); circ(c, x, y, 1.6, '#ffffff'); c.restore();
  }
  glow(c, 118, 96, 120, 'rgba(240,244,255,0.9)', 0.45);
  circ(c, 118, 96, 40, '#f4f6fb'); circ(c, 104, 84, 8, '#dde4f0'); circ(c, 132, 110, 6, '#dde4f0');
  // mountains
  poly(c, [[0, 380], [150, 190], [300, 380]], '#5a6f96');
  poly(c, [[110, 248], [150, 190], [192, 248], [168, 232], [150, 252], [132, 234]], '#eef3fa');
  poly(c, [[470, 380], [640, 170], [800, 380]], '#52688e');
  poly(c, [[596, 232], [640, 170], [686, 232], [660, 214], [640, 238], [620, 216]], '#eef3fa');
  poly(c, [[240, 380], [400, 230], [560, 380]], '#647ca4');
  poly(c, [[364, 274], [400, 230], [438, 274], [416, 258], [400, 278], [384, 260]], '#eef3fa');
  // snowy ground
  c.fillStyle = grad(c, 0, 380, 0, 600, [[0, '#eef3fa'], [1, '#cfdef0']]);
  c.beginPath(); c.moveTo(0, 404);
  c.quadraticCurveTo(220, 372, 440, 398); c.quadraticCurveTo(640, 420, 800, 396);
  c.lineTo(800, 600); c.lineTo(0, 600); c.closePath(); c.fill();
  ell(c, 180, 540, 190, 34, 'rgba(190,210,235,0.55)');
  ell(c, 620, 566, 210, 30, 'rgba(190,210,235,0.5)');
  // cabins
  const cabin = (x, y, s, wall, roof, litWindows) => {
    c.fillStyle = wall; c.fillRect(x, y, 130 * s, 92 * s);
    poly(c, [[x - 14 * s, y], [x + 144 * s, y], [x + 65 * s, y - 58 * s]], roof);
    poly(c, [[x - 14 * s, y], [x + 144 * s, y], [x + 65 * s, y - 58 * s]], 'rgba(255,255,255,0)');
    c.save(); c.globalAlpha = 0.9;
    poly(c, [[x + 18 * s, y - 22 * s], [x + 65 * s, y - 58 * s], [x + 112 * s, y - 22 * s], [x + 92 * s, y - 26 * s], [x + 65 * s, y - 44 * s], [x + 40 * s, y - 26 * s]], '#ffffff');
    c.restore();
    c.fillStyle = '#5a3d28'; rr(c, x + 52 * s, y + 38 * s, 28 * s, 54 * s, 5 * s); c.fill();
    circ(c, x + 73 * s, y + 66 * s, 3.4 * s, '#e8b84a');
    windowPane(c, x + 14 * s, y + 22 * s, 26 * s, 30 * s, litWindows);
    windowPane(c, x + 92 * s, y + 22 * s, 26 * s, 30 * s, litWindows);
    // chimney + smoke
    c.fillStyle = '#8a5a4a'; c.fillRect(x + 96 * s, y - 66 * s, 18 * s, 34 * s);
    c.fillStyle = '#ffffff'; c.fillRect(x + 93 * s, y - 72 * s, 24 * s, 8 * s);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.22 + i / 4) % 1;
      c.save(); c.globalAlpha = 0.55 * (1 - ph);
      circ(c, x + 105 * s + ph * 26 * s + Math.sin(t + i) * 4, y - 80 * s - ph * 62 * s, (7 + ph * 13) * s, '#ffffff');
      c.restore();
    }
  };
  cabin(76, 398, 1, '#a85f4a', '#6e3f36', true);
  cabin(560, 408, 0.92, '#7d8fa8', '#4a5a72', !d.has('cabinwin'));
  cabin(330, 428, 0.72, '#c48c60', '#7a4a32', true);
  // big decorated pine center-left
  pine(c, 292, 540, 2.2, '#2c5e46', '#38755a');
  const ornCols = ['#d9534f', '#e8b84a', '#7fd9c9', '#e88ca0', '#a8c4e4'];
  for (let i = 0; i < 14; i++) {
    const row = Math.floor(i / 5), x = 292 + ((i % 5) - 2) * (17 + row * 7), y = 402 + row * 44 + (i % 2) * 12;
    if (i === 6 && d.has('ornament')) continue;
    circ(c, x, y, 6.5, ornCols[i % 5]);
    circ(c, x - 2, y - 2, 2, 'rgba(255,255,255,0.8)');
  }
  if (!d.has('treestar')) star(c, 292, 372, 17, '#f2c94c');
  // snowman
  const sx = 452, sy = 528;
  ell(c, sx, sy + 44, 44, 30, '#ffffff');
  circ(c, sx, sy, 30, '#ffffff');
  circ(c, sx, sy - 44, 21, '#ffffff');
  circ(c, sx - 7, sy - 48, 3, '#23232e'); circ(c, sx + 7, sy - 48, 3, '#23232e');
  poly(c, [[sx, sy - 42], [sx + 26, sy - 37], [sx, sy - 34]], '#e2703a');
  c.beginPath(); c.arc(sx, sy - 36, 11, 0.25, Math.PI - 0.25);
  c.strokeStyle = '#8a9ab0'; c.lineWidth = 2.6; c.stroke();
  // scarf + hat
  c.fillStyle = d.has('scarf') ? '#3a9e8f' : '#d9534f';
  rr(c, sx - 22, sy - 28, 44, 13, 6); c.fill();
  rr(c, sx + 8, sy - 18, 13, 34, 5); c.fill();
  c.fillStyle = '#2c3550'; c.fillRect(sx - 24, sy - 70, 48, 8); c.fillRect(sx - 16, sy - 96, 32, 28);
  c.fillStyle = '#d9534f'; c.fillRect(sx - 16, sy - 76, 32, 7);
  circ(c, sx, sy + 2, 4, '#2c3550'); circ(c, sx, sy + 20, 4, '#2c3550');
  line(c, sx - 26, sy - 4, sx - 62, sy - 30, '#6e4a32', 6);
  line(c, sx + 26, sy - 4, sx + 60, sy - 34, '#6e4a32', 6);
  // sled + gifts
  c.save(); c.translate(150, 556); c.rotate(-0.03);
  c.fillStyle = '#c93a4a'; rr(c, -58, -16, 116, 13, 6); c.fill();
  line(c, -64, 8, 66, 8, '#8a5a3a', 6);
  c.beginPath(); c.arc(72, 0, 11, -1.4, 1.2); c.strokeStyle = '#8a5a3a'; c.lineWidth = 6; c.stroke();
  line(c, -40, -4, -40, 6, '#8a5a3a', 6); line(c, 36, -4, 36, 6, '#8a5a3a', 6);
  if (!d.has('gift')) {
    c.fillStyle = '#3a9e8f'; rr(c, -34, -52, 40, 36, 5); c.fill();
    c.fillStyle = '#e8b84a'; c.fillRect(-18, -52, 8, 36); c.fillRect(-34, -38, 40, 8);
    circ(c, -20, -58, 7, '#e8b84a'); circ(c, -6, -58, 7, '#e8b84a');
  }
  c.fillStyle = '#a88fd9'; rr(c, 16, -44, 32, 28, 5); c.fill();
  c.fillStyle = '#fdf3e3'; c.fillRect(28, -44, 7, 28);
  c.restore();
  // lamp posts
  const lampPost = (x, y, lit) => {
    line(c, x, y, x, y - 104, '#2c3550', 7);
    lantern(c, x, y - 118, 1.25, lit, t);
    ell(c, x, y + 4, 30, 7, 'rgba(160,185,220,0.6)');
  };
  lampPost(238, 580, true);
  lampPost(700, 576, !d.has('lamp'));
  // ice rink + skater silhouette
  ell(c, 620, 540, 118, 30, '#bfe0f2');
  ell(c, 620, 536, 104, 24, '#d6ecfa');
  c.save(); c.globalAlpha = 0.5;
  c.beginPath(); c.ellipse(620, 538, 74, 15, 0, 0.2, Math.PI * 1.5); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
  c.restore();
  if (!d.has('skater')) {
    const kx2 = 612 + Math.sin(t * 0.8) * 26;
    circ(c, kx2, 478, 11, '#f2c9a8');
    poly(c, [[kx2 - 13, 492], [kx2 + 13, 492], [kx2 + 20, 524], [kx2 - 20, 524]], '#c95f9e');
    line(c, kx2 - 8, 522, kx2 - 16, 546, '#3a4a63', 6);
    line(c, kx2 + 8, 522, kx2 + 22, 540, '#3a4a63', 6);
    line(c, kx2 - 10, 498, kx2 - 34, 486, '#c95f9e', 7);
    line(c, kx2 + 10, 498, kx2 + 32, 510, '#c95f9e', 7);
    c.fillStyle = '#e8b84a'; rr(c, kx2 - 12, 462, 24, 10, 5); c.fill();
  }
  // falling snow
  for (let i = 0; i < 80; i++) {
    const x = ((i * 173 + t * (14 + (i % 5) * 6)) % 820) - 10;
    const y = (i * 97 + t * (34 + (i % 4) * 12)) % 610;
    c.save(); c.globalAlpha = 0.55 + (i % 3) * 0.18;
    circ(c, x + Math.sin(t * 1.6 + i) * 8, y, 1.8 + (i % 3), '#ffffff');
    c.restore();
  }
  // footprints
  c.save(); c.globalAlpha = 0.4;
  for (let i = 0; i < 6; i++) ell(c, 330 + i * 26, 584 - (i % 2) * 9, 8, 4.5, '#a8c0dc', 0.4);
  c.restore();
}

export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', tagline: 'Fishing boats, a lighthouse and one very patient cat.',
    par: 95, draw: harbor,
    diffs: [
      { id: 'flag', x: 408, y: 291, r: 30, label: 'the boat flag changed colour' },
      { id: 'sailstar', x: 428, y: 392, r: 34, label: 'the star left the sail' },
      { id: 'gull', x: 330, y: 168, r: 30, label: 'a gull flew away' },
      { id: 'stripe', x: 718, y: 395, r: 36, label: 'a lighthouse stripe is missing' },
      { id: 'lampwin', x: 718, y: 311, r: 30, label: 'the lighthouse window went dark' },
      { id: 'buoy', x: 579, y: 495, r: 34, label: 'the buoy changed colour' },
      { id: 'docklamp', x: 452, y: 470, r: 42, label: 'the dock lantern vanished' },
      { id: 'curtain', x: 141, y: 298, r: 28, label: 'a cottage window turned blue' },
    ],
  },
  {
    id: 'bakery', name: 'Bakery Morning', tagline: 'Warm bread, glass cakes and a sign with a secret.',
    par: 100, draw: bakery,
    diffs: [
      { id: 'sign', x: 554, y: 159, r: 62, label: 'the sign is misspelled' },
      { id: 'lamp', x: 560, y: 100, r: 40, label: 'the middle lamp went out' },
      { id: 'croissant', x: 618, y: 248, r: 36, label: 'a croissant was eaten' },
      { id: 'jar', x: 386, y: 322, r: 40, label: 'the jam turned blueberry' },
      { id: 'cherry', x: 176, y: 344, r: 32, label: 'the cherry is gone' },
      { id: 'plant', x: 722, y: 392, r: 48, label: 'the counter plant moved out' },
      { id: 'clock', x: 316, y: 128, r: 46, label: 'the clock tells another time' },
    ],
  },
  {
    id: 'camp', name: 'Forest Camp Night', tagline: 'Fireflies, marshmallows and something in the trees.',
    par: 105, draw: camp,
    diffs: [
      { id: 'owl', x: 162, y: 252, r: 44, label: 'the owl flew off' },
      { id: 'moonstar', x: 676, y: 104, r: 44, label: 'a star landed on the moon' },
      { id: 'bulb', x: 548, y: 330, r: 34, label: 'one string light went out' },
      { id: 'tentflap', x: 354, y: 452, r: 44, label: 'the tent flap changed colour' },
      { id: 'mallow', x: 570, y: 462, r: 36, label: 'the marshmallow got eaten' },
      { id: 'shroom', x: 196, y: 556, r: 34, label: 'a mushroom is missing' },
      { id: 'fox', x: 96, y: 458, r: 52, label: 'the fox slipped away' },
      { id: 'sign', x: 372, y: 544, r: 46, label: 'the sign points the other way' },
    ],
  },
  {
    id: 'rooftop', name: 'Rooftop Garden', tagline: 'Sunflowers and pigeons above the city hum.',
    par: 100, draw: rooftop,
    diffs: [
      { id: 'towerstar', x: 358, y: 166, r: 38, label: 'the water tower lost its star' },
      { id: 'billboard', x: 684, y: 208, r: 36, label: 'the billboard sun turned blue' },
      { id: 'ghflower', x: 140, y: 452, r: 34, label: 'the greenhouse flower vanished' },
      { id: 'sunflower', x: 772, y: 460, r: 52, label: 'a sunflower is missing' },
      { id: 'can', x: 484, y: 548, r: 48, label: 'the watering can is gone' },
      { id: 'pigeon', x: 404, y: 452, r: 44, label: 'a pigeon flew away' },
      { id: 'pot', x: 688, y: 562, r: 40, label: 'the flower pot changed colour' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', tagline: 'A turtle in a hurry and treasure in plain sight.',
    par: 110, draw: reef,
    diffs: [
      { id: 'fish', x: 492, y: 220, r: 46, label: 'a yellow fish swam off' },
      { id: 'jelly', x: 700, y: 110, r: 48, label: 'a jellyfish drifted away' },
      { id: 'turtlehat', x: 636, y: 262, r: 44, label: 'the turtle found a party hat' },
      { id: 'coral', x: 636, y: 500, r: 56, label: 'the coral changed colour' },
      { id: 'coins', x: 356, y: 492, r: 52, label: 'the treasure coins vanished' },
      { id: 'starfish', x: 96, y: 532, r: 40, label: 'a starfish wandered off' },
      { id: 'seahorse', x: 660, y: 420, r: 52, label: 'the seahorse is missing' },
    ],
  },
  {
    id: 'snow', name: 'Snow Village', tagline: 'Cabin lights, a snowman and fresh footprints.',
    par: 105, draw: snow,
    diffs: [
      { id: 'treestar', x: 292, y: 372, r: 38, label: 'the tree-top star fell' },
      { id: 'ornament', x: 292, y: 458, r: 34, label: 'one ornament is missing' },
      { id: 'scarf', x: 452, y: 500, r: 44, label: 'the scarf changed colour' },
      { id: 'gift', x: 136, y: 514, r: 44, label: 'a gift left the sled' },
      { id: 'lamp', x: 700, y: 458, r: 44, label: 'a street lamp went dark' },
      { id: 'skater', x: 612, y: 500, r: 52, label: 'the skater glided away' },
      { id: 'cabinwin', x: 609, y: 442, r: 80, label: 'a cabin went dark' },
    ],
  },
];
