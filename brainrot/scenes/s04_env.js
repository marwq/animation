// Private helpers for SC 04 (the coin-drunk morning) and SC 05 (rich at school): transitions (whip, smash, zoom lines,
// streaks, letterbox), camera helpers, the house room-set composer, stamps / labels, and the small props these two scenes
// need that no kit has: food items for the fridge-rex, the milk carton, dollar bills, a red "DISASTER" timer pill, the
// belt-stop dialog on the monitor, the market stall (folding table + sign), a cursor, a clock chip.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const H = require('./sets_house');
const ST = require('./sets_town');
const BR = require('../rig/brainrots');
const { S, f, clamp, lerp, ease, seg, hash, ol, ln, view } = K;

const LINE = '#151515';
const W = 1920, HH = 1080;

// ---------------------------------------------------------------- tiny utils
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const sc = (inner, x, y, k) => (k <= 0.001 ? '' : Math.abs(k - 1) < 1e-4 ? inner : S.g(inner, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`));
const fade = (inner, op) => (op <= 0.003 ? '' : op >= 0.997 ? inner : S.g(inner, null, { opacity: f(op) }));
// squash/stretch impulse after t0 -> { sx, sy }
function boing(t, t0, amp = 0.25, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return { sx: 1, sy: 1 };
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}
function shakeAll(cam, t, list) {
  const c = { ...cam };
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); c.sx = (c.sx || 0) + s.sx; c.sy = (c.sy || 0) + s.sy; }
  return c;
}
const camAt = ST.camAt;
const toScr = (cam, x, y, k = 1) => { const p = ST.toScreen(cam, x, y, k); return { x: p[0], y: p[1], z: p[2] }; };
// eased camera between two framings over [a, b]
const camLerp = (t, a, b, c0, c1, e = ease.inOut) => { const u = e(seg(t, a, b)); const o = {}; for (const k of new Set([...Object.keys(c0), ...Object.keys(c1)])) o[k] = lerp(c0[k] ?? c1[k] ?? 0, c1[k] ?? c0[k] ?? 0, u); return o; };

// ---------------------------------------------------------------- transitions / screen FX
function whip(t, tc, dir = 1, dur = 0.12) {
  const d = t - tc;
  if (Math.abs(d) > dur) return '';
  const k = 1 - Math.abs(d) / dur;
  let p = '';
  for (let i = 0; i < 16; i++) {
    const y = hash(i * 3.7) * HH, len = 300 + hash(i) * 700, th = 8 + hash(i * 2.2) * 16;
    const x = ((hash(i * 5.1) * 2600 + dir * d * 16000) % 2600 + 2600) % 2600 - 400;
    p += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.rect(0, 0, W, HH, 0, { fill: '#FFFFFF', opacity: f(0.55 * k) }) + S.path(p, { fill: '#FFFFFF', opacity: f(0.85 * k) });
}
const smash = (t, tc, dur = 0.14, a = 0.75) => (t >= tc && t < tc + dur ? K.C.whiteFlash(a * (1 - (t - tc) / dur)) : '');
const flashCol = (t, tc, dur, col, a = 0.6) => (t >= tc && t < tc + dur ? S.rect(0, 0, W, HH, 0, { fill: col, opacity: f(a * (1 - (t - tc) / dur)) }) : '');
function zoomLines(cx, cy, k, t, col = '#FFFFFF', n = 22, r0b = 380) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i * 3.1) * 0.2, r0 = r0b + hash(i + Math.floor(t * 12)) * 160, r1 = r0 + 1100;
    const w = 10 + hash(i * 1.7) * 14;
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay * w, ny = ax * w;
    d += `M${f(cx + ax * r0)} ${f(cy + ay * r0)}L${f(cx + ax * r1 + nx)} ${f(cy + ay * r1 + ny)}L${f(cx + ax * r1 - nx)} ${f(cy + ay * r1 - ny)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.75 * clamp(k, 0, 1)) });
}
function streaks(t, y0, y1, n, seed, col = '#FFFFFF', op = 0.6, speed = 2600, dir = -1) {
  if (op <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, hash(i * 2.3 + seed)), len = 160 + hash(i * 5.7 + seed) * 380, th = 5 + hash(i * 1.1 + seed) * 9;
    const x = (((hash(i * 7.9 + seed) * 2600 + dir * t * speed * (0.6 + 0.8 * hash(i + seed))) % 2600) + 2600) % 2600 - 340;
    d += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(op) });
}
const letterbox = (k, h = 96) => (k > 0 ? S.rect(-10, -10, W + 20, 10 + h * k, 0, { fill: '#05070C' }) + S.rect(-10, HH - h * k, W + 20, h * k + 10, 0, { fill: '#05070C' }) : '');
const tint = (k, col) => (k > 0 ? S.rect(0, 0, W, HH, 0, { fill: col, opacity: f(clamp(k, 0, 1)) }) : '');
// soft pink "aww" frame: stacked translucent borders (cheap)
function softFrame(k, col = '#FF8FC8') {
  if (k <= 0) return '';
  let o = '';
  for (let i = 0; i < 4; i++) { const d = 40 + i * 50; o += S.path(`M-20 -20H${W + 20}V${HH + 20}H-20Z M${d} ${d}H${W - d}V${HH - d}H${d}Z`, { fill: col, 'fill-rule': 'evenodd', opacity: f(0.12 * k) }); }
  return o;
}
// floating hearts rising from (x, y)
function hearts(t, x, y, k = 1, n = 7, spread = 260, seed = 1, s = 1) {
  if (k <= 0) return '';
  let o = '';
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.55 + hash(i * 3.3 + seed)) % 1;
    const hx = x + (hash(i * 7.1 + seed) - 0.5) * spread + Math.sin(t * 2 + i) * 18, hy = y - ph * 300 * s;
    const r = (14 + 12 * hash(i + seed)) * s * (ph < 0.15 ? ph / 0.15 : 1);
    o += S.g(S.path('M0 6 C-14 -6 -10 -20 0 -12 C10 -20 14 -6 0 6 Z', ol('#FF5FA8', 3)), tf(hx, hy, r / 10), { opacity: f(k * (1 - ph) * 1.2 > 1 ? 1 : k * (1 - ph) * 1.2) });
  }
  return o;
}
// a burst of hearts from a point (one-shot, age in s)
function heartBurst(x, y, age, n = 10, r = 1, seed = 2, r0 = 0) {
  if (age < 0 || age > 1.1) return '';
  const u = age / 1.1;
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i + seed) * 0.4, d = r0 + (120 + 160 * hash(i * 2 + seed)) * ease.out(u) * r;
    o += S.g(S.path('M0 6 C-14 -6 -10 -20 0 -12 C10 -20 14 -6 0 6 Z', ol(i % 3 ? '#FF5FA8' : '#FF3D6E', 3)), tf(x + Math.cos(a) * d, y + Math.sin(a) * d - 60 * u, (1.6 + hash(i) * 1.4) * r * (1 - u * 0.5)), { opacity: f(1 - u * u) });
  }
  return o;
}

// ---------------------------------------------------------------- big comic stamp text (slams in from 2.4×, white ring)
function stamp(text, x, y, k, size = 120, rot = -6, fill = '#FFD84A', o = {}) {
  const kk = clamp(k, 0, 1);
  if (kk <= 0) return '';
  const out = clamp(o.out || 0, 0, 1);
  if (out >= 1) return '';
  const s = lerp(2.4, 1, ease.outBack(seg(kk, 0, 0.55))) * (1 + 0.1 * out);
  let g = '';
  if (kk < 0.9) g += S.circle(0, 0, size * (0.8 + 2.2 * kk), { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(14 * (1 - kk)), opacity: f(1 - kk) });
  if (o.plate) {
    const w = B.textW(text, size, 'L') + size * 0.9, h = size * 1.25;
    g += B.jelly(-w / 2, -h * 0.72, w, h, h * 0.4, o.plate, { lip: 10, line: 7 });
  }
  g += B.chunky(text, 0, size * 0.34, size, fill, { drop: size * 0.08 });
  return S.g(g, tf(x, y, s, rot), out > 0 || kk < 0.12 ? { opacity: f(Math.min(1 - out, kk / 0.12)) } : {});
}
// small jelly label chip (e.g. "12:00 PM", "2ND PERIOD")
function chip(text, x, y, k = 1, o = {}) {
  const kk = clamp(k, 0, 1);
  if (kk <= 0) return '';
  const { size = 40, col = B.P.grape, fill = '#FFFFFF', icon = '' } = o;
  const w = B.textW(text, size, 'L') + size * 1.3 + (icon ? size * 1.1 : 0), h = size * 1.5;
  let g = B.jelly(-w / 2, -h / 2, w, h, h / 2, col, { lip: 8, line: 6, stripe: o.stripe });
  if (icon) g += S.g(icon, tf(-w / 2 + size * 0.95, 0, size / 40));
  g += B.chunky(text, icon ? size * 0.55 : 0, size * 0.36, size, fill, { drop: size * 0.06 });
  return S.g(g, tf(x, y, (o.s || 1) * ease.outBack(kk), o.rot || 0));
}
// little clock icon (centre 0,0, r 30)
function clockIcon(h = 12, m = 0) {
  const a1 = ((h % 12) / 12 + m / 720) * 360, a2 = (m / 60) * 360;
  return S.circle(0, 0, 30, ol('#FFFFFF', 5)) + S.path(`M0 0 L${f(Math.sin((a1 * Math.PI) / 180) * 15)} ${f(-Math.cos((a1 * Math.PI) / 180) * 15)}`, ln(5)) + S.path(`M0 0 L${f(Math.sin((a2 * Math.PI) / 180) * 22)} ${f(-Math.cos((a2 * Math.PI) / 180) * 22)}`, ln(4)) + S.circle(0, 0, 4, { fill: LINE });
}

// ---------------------------------------------------------------- house room-set composer
// slots (world space, k 1): mid (belt etc. after the room), seated (before front), stand (after front), over (after the
// coin front band), top (after the light layer)
function room(name, t, o, cam, sl = {}) {
  const L = H[name].layers(t, o);
  let s = view(cam, L.bg, 0.8) + view(cam, L.mid, 1);
  if (sl.mid) s += view(cam, sl.mid, 1);
  if (sl.seated) s += view(cam, sl.seated, 1);
  s += view(cam, L.front, 1);
  if (sl.stand) s += view(cam, sl.stand, 1);
  if (L.coins) s += view(cam, L.coins, 1);
  if (sl.over) s += view(cam, sl.over, 1);
  if (L.fg) s += view(cam, L.fg, 1);
  s += view(cam, L.light, 1);
  if (sl.top) s += view(cam, sl.top, 1);
  return s;
}

// ---------------------------------------------------------------- creature + its money (the rule: everything earns)
function earn(key, pose, t, o = {}) {
  const inf = BR.ALL[key];
  const a = BR.anchor(key, pose, 'card');
  return B.earner({ x: a.x + (o.dx || 0), y: a.y + (o.dy || 0), t, perSec: o.perSec ?? inf.perSec, t0: o.t0 ?? hash(key.length * 1.7) * 0.9, period: o.period || 1, s: o.s ?? 0.7, rarity: inf.rarity, k: o.k ?? 1, out: o.out, land: o.land, seed: o.seed || 0, counter: o.counter, pops: o.pops });
}
const creature = (key, pose) => BR.draw(key, pose);

// ---------------------------------------------------------------- props
// food the fridge-rex eats (centre 0,0, ~80 px at s 1)
const FOODS = ['drumstick', 'cheese', 'melon', 'cake', 'egg', 'jelly', 'sausage', 'pie'];
function food(kind, x, y, s = 1, rot = 0) {
  let g = '';
  switch (kind) {
    case 'drumstick': g = S.path('M-10 10 Q-40 -10 -24 -36 Q-4 -56 18 -34 Q34 -14 10 6 Z', ol('#C8742E', 5)) + S.path('M8 6 L30 30', ln(16)) + S.path('M8 6 L30 30', ln(9, '#FFF6E0')) + S.circle(34, 26, 9, ol('#FFF6E0', 4)) + S.circle(26, 36, 9, ol('#FFF6E0', 4)) + S.path('M-22 -30 Q-12 -42 2 -38', ln(5, '#E89A50')); break;
    case 'cheese': g = S.path('M-40 20 L40 20 L40 -6 L-40 -30 Z', ol('#FFD23F', 5)) + S.circle(-14, 2, 6, { fill: '#E8B020' }) + S.circle(16, 8, 8, { fill: '#E8B020' }) + S.circle(4, -8, 4, { fill: '#E8B020' }); break;
    case 'melon': g = S.path('M-44 -10 A44 44 0 0 0 44 -10 Z', ol('#4FB548', 5)) + S.path('M-36 -10 A36 36 0 0 0 36 -10 Z', { fill: '#FF5A6E' }) + S.circle(-14, 2, 3.5, { fill: LINE }) + S.circle(6, 8, 3.5, { fill: LINE }) + S.circle(18, -2, 3.5, { fill: LINE }); break;
    case 'cake': g = S.path('M-36 24 L36 24 L36 -10 L-36 -10 Z', ol('#FFE6F0', 5)) + S.path('M-36 4 L36 4', ln(8, '#FF7AAE')) + S.path('M-38 -10 Q-26 -24 -12 -12 Q0 -26 12 -12 Q26 -24 38 -10', ol('#FFFFFF', 5)) + S.circle(0, -26, 8, ol('#FF3D5A', 4)); break;
    case 'egg': g = S.ellipse(0, 0, 26, 34, ol('#FFF8EC', 5)) + S.ellipse(-8, -12, 6, 9, { fill: '#FFFFFF' }); break;
    case 'jelly': g = S.path('M-30 22 L-24 -18 Q0 -30 24 -18 L30 22 Z', ol('#7BE05A', 5)) + S.path('M-16 -10 L-12 12', ln(6, '#FFFFFF', 0.6)) + S.rect(-36, 20, 72, 10, 5, ol('#E8ECF2', 4)); break;
    case 'sausage': g = S.path('M-40 -6 Q-44 14 -20 14 L22 14 Q44 14 40 -6 Q36 -20 22 -16 L-20 -16 Q-36 -20 -40 -6 Z', ol('#D8573E', 5)) + S.path('M-24 -6 Q0 -12 24 -6', ln(5, '#FF9A7A')); break;
    default: g = S.path('M-40 10 Q0 -40 40 10 Z', ol('#E8A64A', 5)) + S.path('M-40 10 L40 10', ln(8, '#C8843A')) + S.path('M-16 -6 L-8 -14 M4 -10 L12 -18', ln(4, '#8A4A2A')); break;
  }
  return S.g(g, tf(x, y, s, rot));
}
// milk carton (bottom centre, ~150 tall at s 1)
function milk(x, y, s = 1, rot = 0) {
  let g = S.path('M-40 0 L-40 -110 L-30 -130 L30 -130 L40 -110 L40 0 Z', ol('#FFFFFF', 6));
  g += S.path('M-30 -130 L0 -150 L30 -130', ol('#FFFFFF', 5)) + S.path('M-40 -110 L40 -110', ln(5));
  g += S.rect(-40, -96, 80, 50, 0, { fill: '#3D8BFF' }) + K.T('MILK', 0, -60, 30, '#FFFFFF') + S.path('M-40 -96 L-40 -46 M40 -96 L40 -46', ln(6));
  g += S.path('M-28 -20 Q-14 -34 0 -22 Q14 -34 28 -20', ln(4, '#3D8BFF'));
  return S.g(g, tf(x, y, s, rot));
}
// a frosty puff (centre, age s)
function frost(x, y, age, s = 1) {
  if (age < 0 || age > 1.2) return '';
  const u = age / 1.2;
  let g = '';
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45, d = 40 + 140 * ease.out(u); g += S.circle(Math.cos(a) * d, Math.sin(a) * d * 0.7, (26 + 14 * hash(i)) * (1 - u * 0.4), { fill: '#DFF6FF', stroke: '#9AD8F0', 'stroke-width': 4, opacity: f(0.9 * (1 - u)) }); }
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.9, d = 90 + 140 * ease.out(u); g += S.g(snowflake(), tf(Math.cos(a) * d, Math.sin(a) * d - 40 * u, 0.9 * (1 - u * 0.3), u * 120), { opacity: f(1 - u) }); }
  return S.g(g, tf(x, y, s));
}
const snowflake = () => S.path('M0 -22 L0 22 M-19 -11 L19 11 M-19 11 L19 -11 M-6 -16 L0 -10 L6 -16 M-6 16 L0 10 L6 16', ln(6, '#FFFFFF')) + S.path('M0 -22 L0 22 M-19 -11 L19 11 M-19 11 L19 -11', ln(3, '#7FD4FF'));
// a dollar bill (centre, ~120 × 56 at s 1)
function bill(x, y, s = 1, rot = 0) {
  return S.g(S.rect(-60, -28, 120, 56, 6, ol('#8FD47A', 5)) + S.rect(-48, -18, 96, 36, 4, { fill: 'none', stroke: '#3E8A30', 'stroke-width': 3 }) + S.circle(0, 0, 14, ol('#BDEAA8', 3)) + K.T('$', 0, 9, 24, '#2E6A22'), tf(x, y, s, rot));
}
// mouse cursor (tip at 0,0)
function cursor(x, y, s = 1, press = 0) {
  const g = S.path('M0 0 L0 64 L16 50 L28 76 L40 70 L28 46 L48 46 Z', ol('#FFFFFF', 5));
  return S.g(g, tf(x, y, s * (1 - 0.15 * press)));
}
// the red DISASTER timer pill (centre)
function dangerTimer(x, y, sec, k, t, s = 1, label = 'DISASTER IN') {
  const kk = clamp(k, 0, 1);
  if (kk <= 0) return '';
  const w = 520, h = 112, blink = Math.floor(t * 4) % 2 === 0;
  let g = B.jelly(-w / 2, -h / 2, w, h, 40, '#E8253A', { lip: 10, stripe: true });
  g += S.circle(-w / 2 + 64, 0, 40, ol(blink ? '#FFD84A' : '#FFFFFF', 6));
  g += S.path('M' + (-w / 2 + 64) + ' 0 L' + (-w / 2 + 64) + ' -24 M' + (-w / 2 + 64) + ' 0 L' + (-w / 2 + 80) + ' 10', ln(6));
  g += S.rect(-w / 2 + 52, -52, 24, 12, 4, ol('#FFFFFF', 4));
  g += K.TF(label, -w / 2 + 126, -16, 28, '#FFE4E8', { 'text-anchor': 'start', stroke: LINE, 'stroke-width': 5, 'paint-order': 'stroke', 'letter-spacing': 3 });
  g += B.chunky(B.timerText(sec), w / 2 - 30, 34, 60, '#FFFFFF', { anchor: 'end' });
  const shake = Math.sin(t * 60) * 4 * (blink ? 1 : 0.3);
  return S.g(g, tf(x + shake, y, s * ease.outBack(kk), Math.sin(t * 30) * 2));
}
// the in-game "STOP THE BELT?" dialog (centre 0,0, ~620 × 330 at s 1); hi: 0 none, 1 TURN OFF, 2 ONE MORE; press 0..1 on hi
function beltDialog(t, o = {}) {
  const { x = 0, y = 0, s = 1, k = 1, hi = 0, press = 0 } = o;
  const kk = clamp(k, 0, 1);
  if (kk <= 0) return '';
  const w = 640, h = 340;
  let g = B.jelly(-w / 2, -h / 2, w, h, 44, B.P.grape, { fill: 'url(#bkPanel)', lip: 14, stripe: true });
  g += B.jelly(-170, -h / 2 - 34, 340, 64, 32, B.P.pink, { lip: 8 }) + B.chunky('SYSTEM', 0, -h / 2 + 10, 34, '#FFFFFF');
  g += B.chunky('STOP THE BELT?', 0, -54, 60, '#FFFFFF');
  g += K.TF('Next brainrot in 0:01...', 0, -6, 28, '#FFD6EC', { stroke: LINE, 'stroke-width': 5, 'paint-order': 'stroke' });
  g += B.button({ x: -150, y: 86, w: 250, h: 92, label: 'TURN OFF', col: '#E8253A', press: hi === 1 ? press : 0, size: 38, glow: hi === 1 ? 0.6 : 0 });
  const rb = B.rainbowPaint(t, 20, 280);
  g += rb.def + B.button({ x: 150, y: 86, w: 250, h: 92, label: 'ONE MORE', col: '#2FBF4F', fill: rb.url, press: hi === 2 ? press : 0, size: 38, glow: hi === 2 ? 1 : 0.35, glowCol: '#FFD84A' });
  return S.g(g, tf(x, y, s * ease.outBack(kk)));
}
// the market stall: a teal folding table with a cloth, a hand-painted sign on two sticks (bottom centre of the table front)
function stall(x, y, w = 560, o = {}) {
  const top = y - 210, th = 26;
  let back = '', front = '';
  // sign behind the table, on two sticks
  const sw = w * 0.86, sy = top - 300;
  back += S.path(`M${f(x - sw * 0.36)} ${f(top)} L${f(x - sw * 0.36)} ${f(sy + 60)} M${f(x + sw * 0.36)} ${f(top)} L${f(x + sw * 0.36)} ${f(sy + 60)}`, ln(14, '#8A5A2E'));
  back += S.g(S.rect(-sw / 2, -70, sw, 140, 16, ol('#FFF3D6', 7)) + S.rect(-sw / 2 + 12, -58, sw - 24, 116, 10, { fill: 'none', stroke: '#FF5FA8', 'stroke-width': 4, 'stroke-dasharray': '14 10' }) +
    B.chunky(o.sign || 'BRAINROTS 4 SALE', 0, -6, 52, '#FF5FA8', { drop: 4 }) + K.TF(o.sub || 'COMMONS ONLY · NO REFUNDS', 0, 42, 28, '#5A2EA6'), tf(x, sy + 40, 1, -2));
  // the table top + legs (front layer, hides the seller's legs)
  front += S.path(`M${f(x - w / 2 + 40)} ${f(top + th)} L${f(x - w / 2 + 10)} ${f(y)} M${f(x + w / 2 - 40)} ${f(top + th)} L${f(x + w / 2 - 10)} ${f(y)}`, ln(12, '#5A6478'));
  front += S.rect(x - w / 2, top, w, th, 8, ol('#3FC1B0', 6));
  // cloth front with scallops
  let sc_ = `M${f(x - w / 2 + 6)} ${f(top + th)} L${f(x + w / 2 - 6)} ${f(top + th)} L${f(x + w / 2 - 6)} ${f(top + 150)}`;
  const n = 7;
  for (let i = n; i > 0; i--) sc_ += ` Q${f(x - w / 2 + 6 + ((i - 0.5) / n) * (w - 12))} ${f(top + 190)} ${f(x - w / 2 + 6 + ((i - 1) / n) * (w - 12))} ${f(top + 150)}`;
  front += S.path(sc_ + ' Z', ol('#FF8FC8', 6)) + S.path(`M${f(x - w / 2 + 6)} ${f(top + 60)} L${f(x + w / 2 - 6)} ${f(top + 60)}`, ln(8, '#FFFFFF', 0.6));
  front += B.chunky(o.front || '$$$', x, top + 128, 56, '#FFD84A', { drop: 4 });
  return { back, front, top };
}
// price tag on a string (hangs from x, y)
function priceTag(x, y, text, k = 1, t = 0, s = 1) {
  const kk = clamp(k, 0, 1);
  if (kk <= 0) return '';
  const sw = Math.sin(t * 3 + x) * 6;
  const w = B.textW(text, 34, 'L') + 50;
  const g = S.path('M0 0 L0 26', ln(3, '#8A6A40')) + S.path(`M${f(-w / 2)} 26 L${f(w / 2 - 16)} 26 L${f(w / 2)} 48 L${f(w / 2 - 16)} 70 L${f(-w / 2)} 70 Z`, ol('#FFE14D', 5)) + S.circle(w / 2 - 18, 48, 5, ol('#FFFFFF', 3)) + B.chunky(text, -8, 60, 34, '#2A1640', { drop: 0, sw: 0 });
  return S.g(g, tf(x, y, s * ease.outBack(kk), sw));
}
// a homework sheet (centre; ~200 × 260 at s 1); toast 0..1 browns it into toast
function homeworkSheet(x, y, s = 1, rot = 0, toast = 0) {
  const col = toast > 0 ? (toast > 0.5 ? '#E9B36A' : '#F6E2B8') : '#FFFFFF';
  let g = S.rect(-100, -130, 200, 260, toast > 0.5 ? 40 : 8, ol(col, 6));
  if (toast > 0.5) g += S.rect(-84, -114, 168, 228, 30, { fill: 'none', stroke: '#B8742E', 'stroke-width': 10 });
  g += K.TF('HOMEWORK', 0, -86, 28, toast > 0.5 ? '#7A4A1E' : '#3D8BFF');
  for (let i = 0; i < 5; i++) g += S.path(`M-70 ${-40 + i * 34} L${f(40 + 30 * hash(i))} ${-40 + i * 34}`, ln(5, toast > 0.5 ? '#9A5A22' : '#9AA6BC'));
  return S.g(g, tf(x, y, s, rot));
}

// ---------------------------------------------------------------- shot dispatch
function dispatcher(shots) {
  const S_ = shots.slice().sort((a, b) => a[0] - b[0]);
  const at = (t) => { let i = S_.length - 1; while (i > 0 && t < S_[i][0]) i--; return i; };
  return { shots: S_, at, scene: (t) => S_[at(t)][1](t) };
}

module.exports = {
  LINE, W, HH, tf, pop, sc, fade, boing, shakeAll, camAt, toScr, camLerp,
  whip, smash, flashCol, zoomLines, streaks, letterbox, tint, softFrame, hearts, heartBurst,
  stamp, chip, clockIcon, room, earn, creature, FOODS, food, milk, frost, snowflake, bill, cursor, dangerTimer, beltDialog, stall, priceTag, homeworkSheet,
  dispatcher,
};
