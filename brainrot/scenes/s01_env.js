// Private helpers for SC 01 (the cold open) and SC 12 (the finale + outro): transitions (whip / smash / fades / freeze),
// camera helpers, invisible-step coin clinks, the sock's stink cloud, the syrup splat on the lens, the VHS rewind, rarity
// panels, the title card, the CRT switch-off, the plug, the comment bubbles and the end screen.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const { S, f, clamp, lerp, ease, seg, bump, hash, T, TF } = K;

const LINE = '#151515';
const W = 1920, HH = 1080;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TS = (txt, x, y, size, fill, extra = {}) => T(esc(txt), f(x), f(y), f(size), fill, { stroke: LINE, 'stroke-width': f(size * 0.16), 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const TFS = (txt, x, y, size, fill, extra = {}) => TF(esc(txt), f(x), f(y), f(size), fill, { stroke: LINE, 'stroke-width': f(size * 0.16), 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const mod = (a, n) => ((a % n) + n) % n;

// ---------------------------------------------------------------- camera
const camAt = (wx, wy, zoom = 1, extra = {}) => ({ zoom, x: wx - 960, y: wy - 540, ...extra });
// world point -> screen (same maths as env.camTf)
function toScr(cam, x, y, k = 1) {
  const z = 1 + ((cam.zoom ?? 1) - 1) * k, fx = cam.fx ?? 960, fy = cam.fy ?? 540;
  return [fx + (cam.sx || 0) + z * (x - fx - (cam.x || 0) * k), fy + (cam.sy || 0) + z * (y - fy - (cam.y || 0) * k), z];
}
function shakeCam(cam, t, list) {
  const c = { ...cam };
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); c.sx = (c.sx || 0) + s.sx; c.sy = (c.sy || 0) + s.sy; }
  return c;
}
// a camera that follows a list of keys with per-key easing: keys [[t, cam], ...]
const keys = (t, list, e = ease.inOut) => K.camKeys(t, list, e);

function clipRect(x, y, w, h, inner, r = 0) {
  const id = S.uid('s01c');
  return S.clipDef(id, S.rect(x, y, w, h, r)) + S.g(inner, null, { 'clip-path': `url(#${id})` });
}
function clipPoly(d, inner) {
  const id = S.uid('s01p');
  return S.clipDef(id, S.path(d)) + S.g(inner, null, { 'clip-path': `url(#${id})` });
}
// squash / stretch impulse after t0 -> { sx, sy }
function boing(t, t0, amp = 0.2, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return {};
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}

// ---------------------------------------------------------------- transitions / overlays (screen space)
function whip(t, tc, dir = 1, dur = 0.1) {
  const d = t - tc;
  if (Math.abs(d) > dur) return '';
  const k = 1 - Math.abs(d) / dur;
  let p = '';
  for (let i = 0; i < 16; i++) {
    const y = hash(i * 3.7) * HH, len = 300 + hash(i) * 700, th = 8 + hash(i * 2.2) * 16;
    const x = mod(hash(i * 5.1) * 2600 + dir * d * 16000, 2600) - 400;
    p += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.rect(0, 0, W, HH, 0, { fill: '#FFFFFF', opacity: f(0.5 * k) }) + S.path(p, { fill: '#FFFFFF', opacity: f(0.85 * k) });
}
const smash = (t, tc, dur = 0.14, a = 0.75) => (t >= tc && t < tc + dur ? K.C.whiteFlash(a * (1 - (t - tc) / dur)) : '');
const tint = (col, op) => (op > 0.003 ? S.rect(-20, -20, W + 40, HH + 40, 0, { fill: col, opacity: f(clamp(op, 0, 1)) }) : '');
const fadeIn = (t, t0, dur = 0.25, col = '#000000') => tint(col, 1 - seg(t, t0, t0 + dur));
const fadeOut = (t, t1, dur = 0.25, col = '#000000') => tint(col, seg(t, t1 - dur, t1));
function zoomLines(cx, cy, k, t, col = '#FFFFFF', n = 22, r0b = 380) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i * 3.1) * 0.2, r0 = r0b + hash(i + Math.floor(t * 12)) * 160, r1 = r0 + 1100;
    const w = 10 + hash(i * 1.7) * 14;
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay * w, ny = ax * w;
    d += `M${f(cx + ax * r0)} ${f(cy + ay * r0)}L${f(cx + ax * r1 + nx)} ${f(cy + ay * r1 + ny)}L${f(cx + ax * r1 - nx)} ${f(cy + ay * r1 - ny)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.7 * k) });
}
// horizontal speed streaks across the frame (dir +1 = moving right)
function speedStreaks(t, k, dir = 1, col = '#FFFFFF', n = 14, seed = 0) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const y = 60 + hash(seed + i * 3.7) * (HH - 120), len = 200 + hash(seed + i) * 500, th = 4 + hash(seed + i * 2.2) * 8;
    const x = mod(hash(seed + i * 5.1) * 2600 + dir * t * 5200, 2600) - 400;
    d += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.55 * k) });
}
function edgeDark(op = 0.35, col = '#050816') {
  if (op <= 0) return '';
  let o = '';
  for (let i = 0; i < 4; i++) {
    const w = 50 + i * 60, a = op * 0.22;
    o += S.rect(0, 0, W, w, 0, { fill: col, opacity: f(a) }) + S.rect(0, HH - w, W, w, 0, { fill: col, opacity: f(a) });
    o += S.rect(0, 0, w, HH, 0, { fill: col, opacity: f(a) }) + S.rect(W - w, 0, w, HH, 0, { fill: col, opacity: f(a) });
  }
  return o;
}
function star4(x, y, r, rot = 0, fill = '#FFFFFF', op = 1) {
  if (r <= 0.5) return '';
  const q = r * 0.28;
  return S.path(`M0 ${f(-r)}Q${f(q)} ${f(-q)} ${f(r)} 0Q${f(q)} ${f(q)} 0 ${f(r)}Q${f(-q)} ${f(q)} ${f(-r)} 0Q${f(-q)} ${f(-q)} 0 ${f(-r)}Z`, { fill, opacity: f(op), transform: tf(x, y, 1, rot) });
}
// a comic "BURST" word (screen space): text in a jagged star
function burstWord(txt, x, y, k, o = {}) {
  if (k <= 0) return '';
  const size = o.size || 110, col = o.col || '#FFE14D', bg = o.bg || '#FF5FA8', rot = o.rot ?? -8;
  const w = txt.length * size * 0.62 + 90, h = size * 1.6;
  let d = '';
  const n = 18;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.78 : 1 + 0.08 * hash(i * 1.3);
    d += (i ? 'L' : 'M') + f(Math.cos(a) * (w / 2) * r) + ' ' + f(Math.sin(a) * (h / 2) * r);
  }
  const g = S.path(d + 'Z', { fill: bg, stroke: LINE, 'stroke-width': 8, 'stroke-linejoin': 'round' }) + TS(txt, 0, size * 0.36, size, col, { 'stroke-width': f(size * 0.14) });
  return S.g(g, tf(x, y, ease.outBack(clamp(k, 0, 1)), rot));
}

// ---------------------------------------------------------------- SC 01 effects (world space unless noted)
// an invisible footstep landing on a carpet of coins at (x, y): a flat ring + coins hopping out (age 0..0.7 s)
function stepClink(x, y, age, s = 1, seed = 0, big = false) {
  if (age < 0 || age > 0.75) return '';
  let g = '';
  const u = age / 0.75;
  const rr = (big ? 120 : 70) * s;
  g += S.ellipse(x, y, rr * (0.4 + 0.8 * ease.out(u)), rr * 0.22 * (0.4 + 0.8 * ease.out(u)), { fill: 'none', stroke: '#FFF3B0', 'stroke-width': f((big ? 9 : 6) * s * (1 - u) + 0.5), opacity: f(1 - u) });
  if (u < 0.35) g += S.ellipse(x, y + 2 * s, rr * 0.55, rr * 0.14, { fill: '#000', opacity: f(0.25 * (1 - u / 0.35)) });
  const n = big ? 9 : 5;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (hash(seed + i * 1.7) - 0.5) * 2.4;
    const v = (big ? 520 : 330) * s * (0.6 + 0.5 * hash(seed + i * 2.9));
    const ta = age - hash(seed + i * 4.1) * 0.05;
    if (ta < 0) continue;
    const px = x + Math.cos(a) * v * ta * 0.9, py = y - 8 * s + Math.sin(a) * v * ta + 0.5 * 2200 * s * ta * ta;
    if (py > y + 6 * s) continue;
    g += B.coin(px, py, (big ? 15 : 11) * s, ta * 18 + i, 0);
  }
  if (u < 0.5) g += star4(x + 12 * s, y - 30 * s, 16 * s * bump(u, 0, 0.5), age * 300, '#FFF6CC');
  return g;
}
// the sock's stink: a big green cloud (world), k 0..1 grows it, fade 0..1 thins it out
function stinkCloud(x, y, k, t, s = 1, seed = 0, fade = 0) {
  if (k <= 0 || fade >= 1) return '';
  let g = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(seed + i) * 0.6;
    const r = (60 + 80 * hash(seed + i * 2.3)) * s * (0.4 + 0.6 * ease.out(k));
    const d = (70 + 90 * hash(seed + i * 3.1)) * s * ease.out(k);
    const px = x + Math.cos(a + t * 0.4) * d, py = y + Math.sin(a + t * 0.4) * d * 0.6 - 30 * s * k;
    g += S.circle(px, py, r, { fill: i % 2 ? '#A8E06A' : '#8FD45A', stroke: '#4F8A2A', 'stroke-width': f(5 * s), opacity: f(0.62 * (1 - fade)) });
  }
  // wavy stink lines rising
  let d = '';
  for (let i = 0; i < 5; i++) {
    const ph = mod(t * 0.9 + i / 5, 1), lx = x + (i - 2) * 70 * s, ly = y - 140 * s - ph * 160 * s;
    d += `M${f(lx)} ${f(ly + 60 * s)}q${f(18 * s)} ${f(-15 * s)} 0 ${f(-30 * s)}t0 ${f(-30 * s)}`;
  }
  g += S.path(d, { fill: 'none', stroke: '#5E9E34', 'stroke-width': f(7 * s), 'stroke-linecap': 'round', opacity: f(0.8 * k * (1 - fade)) });
  return g;
}
// a big bat-wing shadow gliding over the ground (world)
function wingShadow(x, y, s = 1, op = 0.35) {
  const d = 'M0 0 C-120 -40 -260 -30 -360 30 C-300 20 -250 40 -230 70 C-190 40 -150 50 -120 80 C-90 50 -50 50 0 40 C50 50 90 50 120 80 C150 50 190 40 230 70 C250 40 300 20 360 30 C260 -30 120 -40 0 0Z';
  return S.path(d, { fill: '#05081A', opacity: f(op), transform: `translate(${f(x)} ${f(y)}) scale(${f(s)} ${f(s * 0.35)})` });
}
// syrup splat on the camera lens (screen space): k 0..1 = splat, then drips run down with age
function syrupLens(k, age, seed = 0) {
  if (k <= 0) return '';
  let g = '';
  const blobs = [[300, 260, 230], [1600, 300, 260], [1720, 820, 170], [220, 820, 150], [1180, 140, 120], [760, 120, 90], [960, 980, 120]];
  for (const [i, [x, y, r]] of blobs.entries()) {
    const rr = r * ease.outBack(clamp(k * 1.4 - i * 0.06, 0, 1));
    if (rr <= 1) continue;
    let d = '';
    const n = 14;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2, q = 0.82 + 0.3 * hash(seed + i * 7 + j);
      d += (j ? 'L' : 'M') + f(x + Math.cos(a) * rr * q) + ' ' + f(y + Math.sin(a) * rr * q);
    }
    g += S.path(d + 'Z', { fill: '#C9741E', opacity: 0.5, stroke: '#7A3E0C', 'stroke-width': 6, 'stroke-linejoin': 'round' });
    g += S.ellipse(x - rr * 0.35, y - rr * 0.4, rr * 0.25, rr * 0.12, { fill: '#FFE3B8', opacity: 0.6, transform: `rotate(-30 ${f(x - rr * 0.35)} ${f(y - rr * 0.4)})` });
    // drips
    for (let j = 0; j < 3; j++) {
      const dx = x + (hash(seed + i * 3 + j) - 0.5) * rr * 1.2, dl = Math.max(0, age - 0.1 - j * 0.12) * (120 + 160 * hash(i + j * 9));
      if (dl <= 2) continue;
      const y0 = y + rr * 0.6;
      g += S.path(`M${f(dx - 14)} ${f(y0)}V${f(y0 + dl)}a14 14 0 0 0 28 0V${f(y0)}Z`, { fill: '#C9741E', opacity: 0.6, stroke: '#7A3E0C', 'stroke-width': 4 });
    }
  }
  return g;
}
// a VHS rewind overlay: scanlines, tracking noise, ◀◀ REWIND OSD, a rolling timecode (screen space)
function vhsRewind(t, k, tc = '00:00:00') {
  if (k <= 0) return '';
  let o = S.rect(0, 0, W, HH, 0, { fill: '#2A1E4A', opacity: f(0.22 * k) });
  let lines = '';
  for (let y = 0; y < HH; y += 6) lines += `M0 ${y}h${W}`;
  o += S.path(lines, { stroke: '#000', 'stroke-width': 2, opacity: f(0.2 * k) });
  // tracking bands
  for (let i = 0; i < 3; i++) {
    const by = mod(-t * 1400 + i * 420, HH + 200) - 100;
    o += S.rect(0, by, W, 46, 0, { fill: '#FFFFFF', opacity: f(0.1 * k) }) + S.rect(0, by + 18, W, 5, 0, { fill: '#FFFFFF', opacity: f(0.35 * k) });
  }
  let nz = '';
  for (let i = 0; i < 18; i++) {
    const y = hash(i * 5 + Math.floor(t * 40)) * HH, x = hash(i * 9 + Math.floor(t * 40)) * W;
    nz += `M${f(x)} ${f(y)}h${f(80 + hash(i) * 300)}v3h${f(-(80 + hash(i) * 300))}Z`;
  }
  o += S.path(nz, { fill: '#FFFFFF', opacity: f(0.5 * k) });
  // OSD
  const blink = Math.floor(t * 4) % 2 === 0;
  o += S.g(S.path('M0 0L-44 26L0 52ZM-48 0L-92 26L-48 52Z', { fill: '#FFFFFF', stroke: LINE, 'stroke-width': 5, 'stroke-linejoin': 'round' }), 'translate(190 70)', { opacity: f(k) });
  if (blink) o += TFS('REWIND', 220, 118, 64, '#FFFFFF', { 'text-anchor': 'start', opacity: f(k) });
  o += TFS(tc, 1860, 118, 54, '#FFFFFF', { 'text-anchor': 'end', opacity: f(k) });
  o += TFS('PLAY', 1860, 1010, 0.01, '#FFFFFF', { opacity: 0 });
  return o;
}
// a freeze-frame card: slight wash + a thin white frame + a "paused" OSD
function freezeLook(t, k) {
  if (k <= 0) return '';
  let o = S.rect(0, 0, W, HH, 0, { fill: '#6F6A8E', opacity: f(0.22 * k) });
  o += S.rect(24, 24, W - 48, HH - 48, 18, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 10, opacity: f(0.9 * k) });
  o += S.g(S.rect(-34, -36, 22, 72, 4, { fill: '#FFFFFF', stroke: LINE, 'stroke-width': 5 }) + S.rect(12, -36, 22, 72, 4, { fill: '#FFFFFF', stroke: LINE, 'stroke-width': 5 }), 'translate(120 110)', { opacity: f(k) });
  return o;
}
// a full-frame rarity background: flat colour + slowly turning sunburst (cheap single path)
function raysBg(cx, cy, col, col2, t, op = 0.35, n = 16, spin = 14) {
  return S.rect(-60, -60, W + 120, HH + 120, 0, { fill: col }) + S.path(B.raysD(n, 2400, t * spin, 0.5), { fill: col2, opacity: f(op), transform: `translate(${f(cx)} ${f(cy)})` });
}

// ---------------------------------------------------------------- the title card (screen space)
// k0 = the time the card starts (seconds relative: age); everything slams in from age 0
const TITLE_CREW = [
  ['scatolino', 960, 262, 1.25, 'stand'],
  ['pancakini', 200, 1045, 0.95, 'wave'],
  ['frigorifero', 1800, 1290, 0.52, 'stand'],
  ['calzino', 1520, 270, 0.62, 'fly'],
  ['lampadina', 180, 520, 0.22, 'glide'],
];
function titleCard(t, age, o = {}) {
  if (age < 0) return '';
  let g = '';
  g += raysBg(960, 560, '#3A1A78', '#5A2EA6', t, 0.55, 18, 20);
  // rainbow ring behind the title
  const rb = B.rainbowPaint(t, 300, 1620, 0.5);
  g += rb.def;
  const ringK = ease.out(seg(age, 0.05, 0.4));
  g += S.ellipse(960, 560, 840 * ringK, 330 * ringK, { fill: 'none', stroke: rb.url, 'stroke-width': 30, opacity: f(0.75 * ringK) });
  // the crew pops up around the title
  for (const [i, [key, x, y, s, pose]] of TITLE_CREW.entries()) {
    const k = ease.outBack(seg(age, 0.32 + i * 0.07, 0.62 + i * 0.07));
    if (k <= 0) continue;
    const bob = Math.sin(t * 3 + i) * 8;
    let c = '';
    if (key === 'lampadina') c = BR.lampadina({ x, y: y + bob, s, t, glow: 1, face: 'happy' });
    else if (key === 'calzino') c = BR.calzino({ x, y: y + 120 + bob, s, t, pose, face: 'grin', stink: 0.4, shadow: false });
    else c = BR.draw(key, { x, y: y + bob, s, t, pose, face: key === 'scatolino' ? 'joy' : 'happy', shadow: false });
    g += S.g(c, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`);
  }
  // coins burst from behind the title
  if (age > 0.45) g += B.coinBurst({ x: 960, y: 600, age: age - 0.45, n: 40, power: 1500, spread: 1.25, r: 30, floorY: 1300, seed: 7 });
  // WHAT IF YOUR
  const a1 = ease.outBack(seg(age, 0.0, 0.22));
  if (a1 > 0) g += S.g(B.chunky('WHAT IF YOUR', 0, 0, 92, '#FFFFFF'), tf(960, 400, a1 * (1 + 0.6 * (1 - seg(age, 0, 0.12))), -3));
  // BRAINROTS — letters drop in one by one, rainbow-ish gold
  const word = 'BRAINROTS', cols = ['#FF5FA8', '#FFB020', '#FFE14D', '#7CE07A', '#3DD3FF', '#3D8BFF', '#A24BFF', '#FF5FA8', '#FFB020'];
  const size = 210, adv = size * 0.62, x0 = 960 - (adv * (word.length - 1)) / 2;
  for (let i = 0; i < word.length; i++) {
    const tl = 0.12 + i * 0.035, u = seg(age, tl, tl + 0.2);
    if (u <= 0) continue;
    const yy = 585 - 260 * (1 - ease.outBack(u)), sq = bump(age, tl + 0.17, tl + 0.32) * 0.18;
    const wob = Math.sin(t * 5 + i * 0.8) * 5;
    g += S.g(B.chunky(word[i], 0, 0, size, cols[i]), `translate(${f(x0 + i * adv)} ${f(yy + wob)}) rotate(${f(-4 + Math.sin(i * 2.1) * 3)}) scale(${f(1 + sq)} ${f(1 - sq)})`);
  }
  // CAME TO LIFE? on a pink sash
  const a3 = ease.outBack(seg(age, 0.42, 0.66));
  if (a3 > 0) {
    let sash = S.path('M-560 -70 L560 -88 L600 60 L-600 78 Z', { fill: '#FF5FA8', stroke: LINE, 'stroke-width': 10, 'stroke-linejoin': 'round' });
    sash += S.path('M-560 -70 L560 -88 L568 -58 L-552 -40 Z', { fill: '#FFFFFF', opacity: 0.35 });
    sash += B.chunky('CAME TO LIFE?', 0, 40, 112, '#FFFFFF');
    g += S.g(sash, tf(960, 760, a3 * (1 + 0.5 * (1 - seg(age, 0.42, 0.55))), -3));
  }
  // sparkle twinkles
  const tw = [];
  for (let i = 0; i < 10; i++) { const a = i * 0.63 + t * 0.3, r = 600 + 120 * hash(i); tw.push([960 + Math.cos(a) * r, 560 + Math.sin(a) * r * 0.45, 22 * (0.5 + 0.5 * Math.sin(t * 6 + i * 1.7)), t * 90 + i * 20]); }
  if (age > 0.5) g += B.twinkles(tw, '#FFFFFF', 3);
  return g;
}

// ---------------------------------------------------------------- SC 12 pieces
// the CRT/monitor switch-off: the picture collapses into a white line then a dot (screen box centred at cx, cy)
function tvOff(cx, cy, w, h, k) {
  if (k <= 0 || k >= 1) return '';
  let g = '';
  if (k < 0.45) { const u = k / 0.45; g += S.rect(cx - w / 2, cy - (h / 2) * (1 - u) - 3, w, h * (1 - u) + 6, 0, { fill: '#FFFFFF', opacity: f(0.9 - 0.3 * u) }); }
  else { const u = (k - 0.45) / 0.55; g += S.rect(cx - (w / 2) * (1 - u), cy - 4, w * (1 - u), 8, 4, { fill: '#FFFFFF' }) + S.circle(cx, cy, 10 * (1 - u) + 2, { fill: '#FFFFFF', opacity: f(1 - u) }); }
  return g;
}
// a power plug with its cord (local origin = the plug body centre; the cord trails to +x then down)
function plug(x, y, s = 1, rot = 0, cord = [[60, 10], [180, 60]]) {
  const d = `M0 22 C${cord[0][0]} ${cord[0][1] + 40} ${cord[1][0] - 60} ${cord[1][1]} ${cord[1][0]} ${cord[1][1]}`;
  let g = S.path(d, { fill: 'none', stroke: '#2A2638', 'stroke-width': 9, 'stroke-linecap': 'round' });
  g += S.rect(-17, -22, 34, 44, 7, { fill: '#2A2638', stroke: LINE, 'stroke-width': 4 }) + S.path('M-8 -22v-14M8 -22v-14', { stroke: '#C9D0DC', 'stroke-width': 6, 'stroke-linecap': 'round' });
  g += S.rect(-11, -14, 6, 26, 3, { fill: '#FFFFFF', opacity: 0.25 });
  return S.g(g, tf(x, y, s, rot));
}
// a comment bubble (screen space): name chip + text; k pops it, rises with age
function commentBubble(x, y, text, k, o = {}) {
  if (k <= 0) return '';
  const size = o.size || 40, col = o.col || '#FFFFFF', av = o.av || '#FF5FA8';
  const w = text.length * size * 0.56 + 120, h = size * 1.7;
  let g = S.rect(-w / 2, -h / 2, w, h, h / 2, { fill: col, stroke: LINE, 'stroke-width': 7 });
  g += S.path(`M${f(-w / 2 + 50)} ${f(h / 2 - 4)} l-16 26 l42 -24 Z`, { fill: col, stroke: LINE, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  g += S.circle(-w / 2 + h / 2, 0, h * 0.32, { fill: av, stroke: LINE, 'stroke-width': 5 });
  g += TF(esc(text), -w / 2 + h * 0.95, size * 0.36, size, '#151515', { 'text-anchor': 'start' });
  return S.g(g, tf(x, y, ease.outBack(clamp(k, 0, 1)), o.rot || 0), o.op !== undefined ? { opacity: f(o.op) } : {});
}

module.exports = {
  LINE, W, HH, tf, esc, TS, TFS, pop, mod, camAt, toScr, shakeCam, keys, clipRect, clipPoly, boing,
  whip, smash, tint, fadeIn, fadeOut, zoomLines, speedStreaks, edgeDark, star4, burstWord,
  stepClink, stinkCloud, wingShadow, syrupLens, vhsRewind, freezeLook, raysBg, titleCard, tvOff, plug, commentBubble,
};
