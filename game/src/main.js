// Twin Lanterns — a spot-the-difference game in six hand-drawn scenes.
// Mouse: click a difference in either picture. Keyboard: arrows/WASD move the
// crosshair, Enter marks, H hint, P pause, R restart, M mute, Esc menu.
import { LEVELS, W as SW, H as SH } from './scenes.js';
import { sfx, unlockAudio, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const FREEZE = SHOT !== null;

let VW = 1280, VH = 800, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  VW = window.innerWidth; VH = window.innerHeight;
  canvas.width = Math.round(VW * DPR);
  canvas.height = Math.round(VH * DPR);
}
window.addEventListener('resize', resize);
resize();

// ---------- persistent progress ----------
const SAVE_KEY = 'twin-lanterns-v1';
let save = { stars: {}, best: {} };
try { save = { ...save, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; } catch { /* private mode */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ } }

// ---------- game state ----------
const state = {
  screen: 'title',           // title | play | complete
  paused: false,
  levelIndex: 0,
  found: new Set(),
  elapsed: 0,
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  message: '',
  messageAt: -9,
  hintDiff: null,
  hintUntil: 0,
  shakeUntil: 0,
  completeAt: 0,
  starsEarned: 0,
  timeBonus: 0,
  cross: { x: SW / 2, y: SH / 2, panel: 0, visible: false },
  mouse: { x: -99, y: -99 },
  t: 0,
};
let particles = [];
let floaters = [];
let ripples = [];
let buttons = [];

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().diffs.length - state.found.size;

function startLevel(i) {
  state.levelIndex = i;
  state.screen = 'play';
  state.paused = false;
  state.found = new Set();
  state.elapsed = 0;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.hintDiff = null;
  state.message = `Find ${level().diffs.length} differences`;
  state.messageAt = state.t;
  particles = []; floaters = []; ripples = [];
  announce(`${level().name}. ${state.message}.`);
}

function announce(text) { if (statusEl) statusEl.textContent = text; }
function say(text) { state.message = text; state.messageAt = state.t; announce(text); }

function burst(x, y, panel) {
  const cols = ['#ffd98a', '#e88ca0', '#7fd9c9', '#ffffff', '#f2a541'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 60 + Math.random() * 170;
    particles.push({
      x, y, panel, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0, ttl: 0.7 + Math.random() * 0.5, r: 2.5 + Math.random() * 3.5,
      col: cols[i % cols.length],
    });
  }
}

function markAt(px, py, panel) {
  if (state.screen !== 'play' || state.paused) return;
  const diffs = level().diffs;
  // already found? gentle reminder, no penalty
  for (const d of diffs) {
    if (state.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r + 8) {
      ripples.push({ x: d.x, y: d.y, panel, at: state.t, good: true });
      say(`Already found — ${d.label}. ${remaining()} to go.`);
      return;
    }
  }
  let best = null, bestDist = Infinity;
  for (const d of diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r + 10 && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    state.found.add(best.id);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    burst(best.x, best.y, 0); burst(best.x, best.y, 1);
    ripples.push({ x: best.x, y: best.y, panel, at: state.t, good: true });
    floaters.push({ x: best.x, y: best.y - best.r - 8, panel, text: `+${gained}`, at: state.t, col: '#ffd98a' });
    if (state.combo >= 3) floaters.push({ x: best.x, y: best.y + best.r + 26, panel, text: `${state.combo} in a row!`, at: state.t, col: '#7fd9c9' });
    sfx.found(state.combo);
    if (state.hintDiff === best.id) state.hintDiff = null;
    if (remaining() === 0) completeLevel();
    else say(`Found it — ${best.label}. ${remaining()} remaining.`);
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score - 30);
    state.elapsed += 5;
    state.shakeUntil = state.t + 0.32;
    ripples.push({ x: px, y: py, panel, at: state.t, good: false });
    floaters.push({ x: px, y: py - 26, panel, text: '-30 · +5s', at: state.t, col: '#ff9a9a' });
    sfx.wrong();
    say(`Not a difference. ${remaining()} remaining.`);
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  if (state.hintsLeft <= 0) { say('No hints left in this scene.'); return; }
  const open = level().diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const d = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintDiff = d.id;
  state.hintUntil = state.t + 2.6;
  sfx.hint();
  say('A lantern glows near one difference…');
}

function completeLevel() {
  state.timeBonus = Math.max(0, Math.round(level().par - state.elapsed)) * 5;
  state.score += state.timeBonus;
  const clean = state.mistakes <= 2 && state.hintsUsed === 0;
  state.starsEarned = state.elapsed <= level().par && clean ? 3
    : state.elapsed <= level().par * 1.7 && state.mistakes <= 6 ? 2 : 1;
  const id = level().id;
  save.stars[id] = Math.max(save.stars[id] || 0, state.starsEarned);
  save.best[id] = Math.max(save.best[id] || 0, state.score);
  persist();
  state.screen = 'complete';
  state.completeAt = state.t;
  sfx.complete();
  for (let i = 0; i < state.starsEarned; i++) setTimeout(() => sfx.star(i), 350 + i * 260);
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * SW, y: -20 - Math.random() * 160, panel: i % 2,
      vx: (Math.random() - 0.5) * 40, vy: 90 + Math.random() * 120,
      life: 0, ttl: 2.4 + Math.random(), r: 3 + Math.random() * 4,
      col: ['#ffd98a', '#e88ca0', '#7fd9c9', '#a8c4e4'][i % 4], confetti: true,
    });
  }
  announce(`${level().name} complete. ${state.starsEarned} stars, score ${state.score}.`);
}

// ---------- layout ----------
function layout() {
  const pad = Math.max(14, VW * 0.016);
  const hudH = 86, footH = 52;
  const availW = VW - pad * 3;
  const availH = VH - hudH - footH - pad * 2;
  let pw = availW / 2;
  let ph = pw * (SH / SW);
  if (ph > availH) { ph = availH; pw = ph * (SW / SH); }
  const totalW = pw * 2 + pad;
  const x0 = (VW - totalW) / 2;
  const y0 = hudH + pad + Math.max(0, (availH - ph) / 2);
  return {
    pad, hudH, footH, pw, ph, scale: pw / SW,
    panels: [{ x: x0, y: y0 }, { x: x0 + pw + pad, y: y0 }],
  };
}
function toScene(mx, my) {
  const L = layout();
  for (let p = 0; p < 2; p++) {
    const { x, y } = L.panels[p];
    if (mx >= x && mx <= x + L.pw && my >= y && my <= y + L.ph) {
      return { x: (mx - x) / L.scale, y: (my - y) / L.scale, panel: p };
    }
  }
  return null;
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, col = '#f4f0e6', weight = 600, align = 'left', font = 'system-ui, sans-serif') {
  ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = col;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function fmtTime(s) {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}
function button(x, y, w, h, label, action, opts = {}) {
  const hover = state.mouse.x >= x && state.mouse.x <= x + w && state.mouse.y >= y && state.mouse.y <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = hover ? 14 : 8; ctx.shadowOffsetY = 3;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) { g.addColorStop(0, '#f2a541'); g.addColorStop(1, '#e2703a'); }
  else if (opts.disabled) { g.addColorStop(0, '#4a5468'); g.addColorStop(1, '#3a4256'); }
  else { g.addColorStop(0, hover ? '#3d4c6e' : '#33415e'); g.addColorStop(1, hover ? '#2f3c58' : '#28344e'); }
  ctx.fillStyle = g; rr(x, y, w, h, Math.min(14, h / 2.4)); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.primary ? 'rgba(255,225,170,0.85)' : 'rgba(200,215,240,0.35)';
  ctx.lineWidth = 1.6; rr(x, y, w, h, Math.min(14, h / 2.4)); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 17, opts.disabled ? '#9aa8ba' : '#ffffff', 700, 'center');
  ctx.restore();
  if (!opts.disabled) buttons.push({ x, y, w, h, action });
}
function drawStarShape(x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, VH);
  g.addColorStop(0, '#141d33'); g.addColorStop(0.55, '#1d2a47'); g.addColorStop(1, '#2a3350');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 70; i++) {
    const x = (i * 197 + 53) % Math.max(VW, 1), y = (i * 113 + 29) % Math.max(VH, 1);
    ctx.save();
    ctx.globalAlpha = 0.14 + 0.3 * Math.abs(Math.sin(state.t * 1.1 + i * 1.7));
    ctx.beginPath(); ctx.arc(x, y, i % 9 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
    ctx.fillStyle = '#fdf6d8'; ctx.fill();
    ctx.restore();
  }
}

// ---------- play screen ----------
function drawPanel(p, L) {
  const { x, y } = L.panels[p];
  const shake = state.t < state.shakeUntil ? Math.sin(state.t * 90) * 4 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#0e1526'; rr(x - 7, y - 7, L.pw + 14, L.ph + 14, 20); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save();
  rr(x, y, L.pw, L.ph, 14); ctx.clip();
  ctx.translate(x, y); ctx.scale(L.scale, L.scale);
  level().draw(ctx, state.t, p === 1 ? new Set(level().diffs.map((d) => d.id)) : new Set());
  // found markers
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(state.t * 3.2) * 0.05;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,217,138,0.95)'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(226,112,58,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    const bx = d.x + d.r * 0.72, by = d.y - d.r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#3a9e6e'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 6.5, by); ctx.lineTo(bx - 2, by + 5); ctx.lineTo(bx + 7, by - 5.5);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  // hint glow
  if (state.hintDiff && state.t < state.hintUntil) {
    const d = level().diffs.find((v) => v.id === state.hintDiff);
    if (d) {
      const a = 0.45 + 0.4 * Math.sin(state.t * 7);
      ctx.save(); ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 22 + Math.sin(state.t * 7) * 6, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.stroke();
      ctx.restore();
    }
  }
  // ripples
  for (const r of ripples) {
    if (r.panel !== p) continue;
    const age = state.t - r.at;
    if (age > 0.65) continue;
    ctx.save(); ctx.globalAlpha = 1 - age / 0.65;
    ctx.beginPath(); ctx.arc(r.x, r.y, 12 + age * 90, 0, Math.PI * 2);
    ctx.strokeStyle = r.good ? '#ffd98a' : '#ff8a8a'; ctx.lineWidth = 5; ctx.stroke();
    if (!r.good) {
      const s = 13;
      ctx.beginPath();
      ctx.moveTo(r.x - s, r.y - s); ctx.lineTo(r.x + s, r.y + s);
      ctx.moveTo(r.x + s, r.y - s); ctx.lineTo(r.x - s, r.y + s);
      ctx.strokeStyle = '#ff8a8a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  }
  // particles + floaters (scene space)
  for (const pt of particles) {
    if (pt.panel !== p) continue;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.ttl);
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fillStyle = pt.col; ctx.fill();
    ctx.restore();
  }
  for (const f of floaters) {
    if (f.panel !== p) continue;
    const age = state.t - f.at;
    if (age > 1.25) continue;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age / 1.25);
    text(f.text, f.x, f.y - age * 44, 27, f.col, 800, 'center');
    ctx.restore();
  }
  // keyboard crosshair
  if (state.cross.visible && state.cross.panel === p && state.screen === 'play') {
    const { x: cx, y: cy } = state.cross;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy); ctx.lineTo(cx - 14, cy);
    ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 36, cy);
    ctx.moveTo(cx, cy - 36); ctx.lineTo(cx, cy - 14);
    ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + 36);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
    ctx.restore();
  }
  ctx.restore(); // unclip
  // frame + label chip
  ctx.strokeStyle = 'rgba(240,220,180,0.5)'; ctx.lineWidth = 2;
  rr(x - 7, y - 7, L.pw + 14, L.ph + 14, 20); ctx.stroke();
  const label = p === 0 ? 'ORIGINAL' : 'TWIN';
  ctx.font = '800 13px system-ui, sans-serif';
  const tw = ctx.measureText(label).width + 26;
  ctx.fillStyle = p === 0 ? 'rgba(38,52,82,0.92)' : 'rgba(150,74,42,0.94)';
  rr(x + 12, y + 12, tw, 27, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; rr(x + 12, y + 12, tw, 27, 13); ctx.stroke();
  text(label, x + 12 + tw / 2, y + 26, 13, '#ffffff', 800, 'center');
  ctx.restore();
}

function drawHUD(L) {
  // top bar
  const g = ctx.createLinearGradient(0, 0, 0, L.hudH);
  g.addColorStop(0, 'rgba(16,24,44,0.96)'); g.addColorStop(1, 'rgba(16,24,44,0.82)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, L.hudH);
  ctx.fillStyle = 'rgba(240,220,180,0.25)'; ctx.fillRect(0, L.hudH - 2, VW, 2);
  // lantern logo
  const lx = 40, ly = 42;
  const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 40);
  lg.addColorStop(0, 'rgba(255,205,120,0.75)'); lg.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 40, ly - 40, 80, 80);
  ctx.fillStyle = '#2c2c38'; rr(lx - 13, ly - 21, 26, 42, 7); ctx.fill();
  ctx.fillStyle = '#ffd98a'; rr(lx - 8, ly - 15, 16, 30, 4); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.ellipse(lx, ly + 2, 4, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c38'; rr(lx - 16, ly - 27, 32, 8, 4); ctx.fill();
  text('Twin Lanterns', 68, 32, 24, '#fdf3e3', 800, 'left', 'Georgia, serif');
  text(`Scene ${state.levelIndex + 1} · ${level().name}`, 68, 60, 15.5, '#a8c4e4', 600);
  // center: remaining + progress dots
  const cx = VW / 2;
  const rem = remaining();
  text(rem === 0 ? 'All found!' : `${rem} remaining`, cx, 30, 27, rem <= 2 && rem > 0 ? '#ffd98a' : '#ffffff', 800, 'center');
  const dots = level().diffs.length;
  const dw = dots * 26;
  level().diffs.forEach((d, i) => {
    const x = cx - dw / 2 + 13 + i * 26;
    ctx.beginPath(); ctx.arc(x, 64, 9, 0, Math.PI * 2);
    if (state.found.has(d.id)) {
      ctx.fillStyle = '#3a9e6e'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 4.5, 64); ctx.lineTo(x - 1.2, 67.5); ctx.lineTo(x + 5, 60.5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
      ctx.strokeStyle = 'rgba(240,220,180,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
      text('?', x, 65, 12, '#d9c9a8', 800, 'center');
    }
  });
  // right stats + buttons
  const bw = 104, bh = 40, gap = 10;
  let bx = VW - 18 - bw;
  button(bx, 22, bw, bh, 'Menu', () => { state.screen = 'title'; sfx.click(); }); bx -= bw + gap;
  button(bx, 22, bw, bh, state.paused ? 'Resume' : 'Pause', () => { state.paused = !state.paused; sfx.click(); }); bx -= bw + gap;
  button(bx, 22, bw + 18, bh, `Hint × ${state.hintsLeft}`, useHint, { disabled: state.hintsLeft <= 0, primary: state.hintsLeft > 0 });
  const statsX = bx - 26;
  text(`⏱ ${fmtTime(state.elapsed)}`, statsX, 30, 21, '#ffffff', 750, 'right');
  text(`Score ${state.score}${state.combo >= 2 ? `   🔥×${state.combo}` : ''}`, statsX, 60, 16, '#ffd98a', 700, 'right');
  // footer
  const fy = VH - L.footH / 2;
  const fresh = state.t - state.messageAt < 6;
  text(state.message, VW / 2, fy - 2, 17.5, fresh ? '#fdf3e3' : '#8fa3c0', 650, 'center');
  text('Click a difference · Arrows + Enter · H hint · P pause · R restart · M sound',
    18, fy, 13.5, 'rgba(160,180,210,0.75)', 550);
  button(VW - 118, VH - L.footH + 8, 100, 36, isMuted() ? '🔇 Sound' : '🔊 Sound',
    () => { toggleMute(); }, { size: 14.5 });
}

function drawPlay() {
  backdrop();
  const L = layout();
  drawPanel(0, L);
  drawPanel(1, L);
  drawHUD(L);
  if (state.paused) {
    ctx.fillStyle = 'rgba(10,16,30,0.66)'; ctx.fillRect(0, 0, VW, VH);
    const w = 420, h = 330, x = (VW - w) / 2, y = (VH - h) / 2;
    ctx.fillStyle = '#1d2a47'; rr(x, y, w, h, 24); ctx.fill();
    ctx.strokeStyle = 'rgba(240,220,180,0.5)'; ctx.lineWidth = 2; rr(x, y, w, h, 24); ctx.stroke();
    text('Paused', VW / 2, y + 58, 38, '#fdf3e3', 800, 'center', 'Georgia, serif');
    text(level().name, VW / 2, y + 98, 17, '#a8c4e4', 600, 'center');
    button(x + 70, y + 132, w - 140, 52, 'Resume', () => { state.paused = false; }, { primary: true, size: 19 });
    button(x + 70, y + 196, w - 140, 52, 'Restart scene', () => startLevel(state.levelIndex), { size: 19 });
    button(x + 70, y + 260, w - 140, 52, 'All scenes', () => { state.screen = 'title'; state.paused = false; }, { size: 19 });
  }
}

// ---------- title screen ----------
function drawTitle() {
  backdrop();
  // hanging lanterns
  for (let i = 0; i < 7; i++) {
    const x = (VW / 8) * (i + 0.7) + Math.sin(state.t * 0.8 + i * 1.6) * 7;
    const drop = 44 + (i % 3) * 26;
    ctx.strokeStyle = 'rgba(220,210,190,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, drop); ctx.stroke();
    const g = ctx.createRadialGradient(x, drop + 22, 0, x, drop + 22, 52);
    g.addColorStop(0, 'rgba(255,205,120,0.65)'); g.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 52, drop - 30, 104, 104);
    ctx.fillStyle = ['#d9534f', '#e8a45c', '#3a9e8f'][i % 3];
    ctx.beginPath(); ctx.ellipse(x, drop + 22, 19, 23, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,0.85)';
    ctx.beginPath(); ctx.ellipse(x, drop + 22, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2c38'; rr(x - 9, drop - 4, 18, 7, 3); ctx.fill(); rr(x - 9, drop + 42, 18, 7, 3); ctx.fill();
  }
  text('Twin Lanterns', VW / 2, 128, 66, '#fdf3e3', 800, 'center', 'Georgia, serif');
  text('Two pictures. A handful of sneaky differences. Light every lantern.',
    VW / 2, 176, 19.5, '#c9d6ee', 550, 'center');
  const totalStars = LEVELS.reduce((s, l) => s + (save.stars[l.id] || 0), 0);
  if (totalStars > 0) text(`★ ${totalStars} / ${LEVELS.length * 3} stars lit`, VW / 2, 206, 16.5, '#ffd98a', 700, 'center');
  // level cards
  const cols = 3, gap = 22;
  const cardW = Math.min(392, (VW - gap * (cols + 1)) / cols);
  const cardH = cardW * 0.78;
  const gridW = cardW * cols + gap * (cols - 1);
  const x0 = (VW - gridW) / 2, y0 = 236;
  LEVELS.forEach((lv, i) => {
    const x = x0 + (i % cols) * (cardW + gap);
    const y = y0 + Math.floor(i / cols) * (cardH + gap);
    const hover = state.mouse.x >= x && state.mouse.x <= x + cardW && state.mouse.y >= y && state.mouse.y <= y + cardH;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = hover ? 30 : 16; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#101a30'; rr(x, y, cardW, cardH, 18); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    rr(x + 5, y + 5, cardW - 10, cardH - 64, 13); ctx.clip();
    ctx.translate(x + 5, y + 5);
    const s = (cardW - 10) / SW;
    ctx.scale(s, s);
    lv.draw(ctx, state.t, new Set());
    ctx.restore();
    ctx.strokeStyle = hover ? 'rgba(255,217,138,0.95)' : 'rgba(240,220,180,0.35)';
    ctx.lineWidth = hover ? 3 : 1.8;
    rr(x, y, cardW, cardH, 18); ctx.stroke();
    text(`${i + 1}. ${lv.name}`, x + 16, y + cardH - 38, 19, '#fdf3e3', 750);
    text(`${lv.diffs.length} differences · par ${fmtTime(lv.par)}`, x + 16, y + cardH - 15, 14, '#9db4cc', 550);
    const stars = save.stars[lv.id] || 0;
    for (let k = 0; k < 3; k++) {
      drawStarShape(x + cardW - 76 + k * 30, y + cardH - 30, 12, k < stars ? '#f2c94c' : 'rgba(255,255,255,0.18)');
    }
    if (save.best[lv.id]) text(`best ${save.best[lv.id]}`, x + cardW - 16, y + cardH - 13, 13, '#ffd98a', 650, 'right');
    ctx.restore();
    buttons.push({ x, y, w: cardW, h: cardH, action: () => { unlockAudio(); sfx.click(); startLevel(i); } });
  });
  text('Click a scene to play · In game: click differences, or arrows + Enter · H hint · P pause',
    VW / 2, VH - 30, 15.5, 'rgba(180,198,226,0.9)', 550, 'center');
}

// ---------- complete screen ----------
function drawComplete() {
  backdrop();
  const L = layout();
  drawPanel(0, L);
  drawPanel(1, L);
  drawHUD(L);
  ctx.fillStyle = 'rgba(10,16,30,0.58)'; ctx.fillRect(0, 0, VW, VH);
  const w = 520, h = 470, x = (VW - w) / 2, y = (VH - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#1d2a47'; rr(x, y, w, h, 26); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,217,138,0.65)'; ctx.lineWidth = 2.2; rr(x, y, w, h, 26); ctx.stroke();
  const last = state.levelIndex === LEVELS.length - 1;
  text(last ? 'Every lantern lit!' : 'Scene complete!', VW / 2, y + 56, 40, '#fdf3e3', 800, 'center', 'Georgia, serif');
  text(level().name, VW / 2, y + 94, 18, '#a8c4e4', 600, 'center');
  const age = state.t - state.completeAt;
  for (let k = 0; k < 3; k++) {
    const on = k < state.starsEarned && age > 0.35 + k * 0.26;
    const pop = on ? 1 + Math.max(0, 0.5 - (age - 0.35 - k * 0.26)) * 0.9 : 1;
    drawStarShape(VW / 2 - 74 + k * 74, y + 152, 31 * pop, on ? '#f2c94c' : 'rgba(255,255,255,0.16)');
  }
  const rows = [
    ['Time', `${fmtTime(state.elapsed)}  (par ${fmtTime(level().par)})`],
    ['Differences', `${level().diffs.length} / ${level().diffs.length}`],
    ['Best streak', `${state.bestCombo} in a row`],
    ['Mistakes', `${state.mistakes}`],
    ['Time bonus', `+${state.timeBonus}`],
    ['Score', `${state.score}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 206 + i * 34;
    text(k, x + 74, ry, 17.5, '#9db4cc', 600);
    text(v, x + w - 74, ry, 17.5, k === 'Score' ? '#ffd98a' : '#ffffff', k === 'Score' ? 800 : 650, 'right');
  });
  const by = y + h - 72;
  if (!last) {
    button(x + 40, by, 200, 52, 'Next scene →', () => startLevel(state.levelIndex + 1), { primary: true, size: 19 });
    button(x + 256, by, 104, 52, 'Replay', () => startLevel(state.levelIndex), { size: 17 });
    button(x + 376, by, 104, 52, 'Scenes', () => { state.screen = 'title'; }, { size: 17 });
  } else {
    button(x + 40, by, 212, 52, 'Play again', () => startLevel(0), { primary: true, size: 19 });
    button(x + 268, by, 212, 52, 'All scenes', () => { state.screen = 'title'; }, { size: 19 });
  }
  ctx.restore();
}

// ---------- input ----------
canvas.addEventListener('pointermove', (e) => {
  state.mouse.x = e.clientX; state.mouse.y = e.clientY;
});
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  state.mouse.x = e.clientX; state.mouse.y = e.clientY;
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h) {
      b.action();
      return;
    }
  }
  const hit = toScene(e.clientX, e.clientY);
  if (hit && state.screen === 'play') {
    state.cross.visible = false;
    markAt(hit.x, hit.y, hit.panel);
  }
});
window.addEventListener('keydown', (e) => {
  unlockAudio();
  const k = e.key.toLowerCase();
  if (state.screen === 'title') {
    const n = parseInt(k, 10);
    if (n >= 1 && n <= LEVELS.length) startLevel(n - 1);
    else if (k === 'enter' || k === ' ') startLevel(0);
    return;
  }
  if (k === 'escape') {
    if (state.paused) state.paused = false;
    else state.screen = 'title';
    return;
  }
  if (k === 'm') { toggleMute(); return; }
  if (state.screen === 'complete') {
    if (k === 'enter' || k === ' ') {
      if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1);
      else state.screen = 'title';
    }
    return;
  }
  if (k === 'p') { state.paused = !state.paused; return; }
  if (state.paused) return;
  if (k === 'h') { useHint(); return; }
  if (k === 'r') { startLevel(state.levelIndex); return; }
  const step = e.shiftKey ? 42 : 18;
  const c = state.cross;
  if (k === 'arrowleft' || k === 'a') { c.x = Math.max(10, c.x - step); c.visible = true; e.preventDefault(); }
  else if (k === 'arrowright' || k === 'd') { c.x = Math.min(SW - 10, c.x + step); c.visible = true; e.preventDefault(); }
  else if (k === 'arrowup' || k === 'w') { c.y = Math.max(10, c.y - step); c.visible = true; e.preventDefault(); }
  else if (k === 'arrowdown' || k === 's') { c.y = Math.min(SH - 10, c.y + step); c.visible = true; e.preventDefault(); }
  else if (k === 'tab') { c.panel = 1 - c.panel; c.visible = true; e.preventDefault(); }
  else if (k === 'enter' || k === ' ') { c.visible = true; markAt(c.x, c.y, c.panel); e.preventDefault(); }
});

// ---------- screenshot staging (?shot=...) ----------
// Stages a real game state (found markers, score, timer) so screenshots are
// honest renders of play, deterministic at a frozen animation time.
function stageShot() {
  state.t = 12.35;
  const lv = Math.min(LEVELS.length - 1, Math.max(0, parseInt(params.get('level') || '0', 10) || 0));
  if (SHOT === 'title') { state.screen = 'title'; return; }
  startLevel(lv);
  const foundN = Math.min(level().diffs.length, parseInt(params.get('found') || '3', 10) || 0);
  for (let i = 0; i < foundN; i++) state.found.add(level().diffs[i].id);
  state.elapsed = parseFloat(params.get('time') || '47');
  state.combo = Math.min(foundN, 3);
  state.bestCombo = state.combo;
  state.score = foundN * 100 + Math.max(0, state.combo - 1) * 50;
  state.hintsLeft = 2;
  state.hintsUsed = 1;
  const lastFound = level().diffs[foundN - 1];
  if (lastFound) {
    say(`Found it — ${lastFound.label}. ${remaining()} remaining.`);
    state.messageAt = state.t;
    burst(lastFound.x, lastFound.y, 1);
    particles.forEach((p) => { p.life = 0.18; p.x += p.vx * 0.18; p.y += p.vy * 0.18; });
    floaters.push({ x: lastFound.x, y: lastFound.y - lastFound.r - 16, panel: 1, text: '+150', at: state.t - 0.15, col: '#ffd98a' });
  }
  if (SHOT === 'complete') {
    level().diffs.forEach((d) => state.found.add(d.id));
    state.elapsed = Math.min(state.elapsed, level().par - 18);
    state.mistakes = 1;
    completeLevel();
    state.completeAt = state.t - 1.6;
    particles = particles.filter((p) => p.confetti);
    particles.forEach((p, i) => { p.y = 60 + (i * 47) % 420; p.life = 0.6; });
  }
}
if (SHOT) stageShot();

// ---------- main loop ----------
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (!FREEZE) {
    state.t += dt;
    if (state.screen === 'play' && !state.paused) state.elapsed += dt;
    for (const p of particles) {
      p.life += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += (p.confetti ? 26 : 190) * dt;
      if (p.confetti) p.x += Math.sin(state.t * 3 + p.y * 0.05) * 22 * dt;
    }
    particles = particles.filter((p) => p.life < p.ttl);
    ripples = ripples.filter((r) => state.t - r.at < 0.7);
    floaters = floaters.filter((f) => state.t - f.at < 1.3);
  }
  buttons = [];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (state.screen === 'title') drawTitle();
  else if (state.screen === 'complete') drawComplete();
  else drawPlay();
  canvas.style.cursor = buttons.some((b) =>
    state.mouse.x >= b.x && state.mouse.x <= b.x + b.w && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h)
    ? 'pointer' : (state.screen === 'play' ? 'crosshair' : 'default');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small handle for automated play-testing (not used by the game itself).
window.__twinLanterns = { state, startLevel, markAt, LEVELS };
