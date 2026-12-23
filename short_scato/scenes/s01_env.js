// Private helpers for the Short "Nobody Ever Steals The $1 Brainrot… 💔📦" (s01): generic motion/transition helpers (copied from
// the $1-vs-$1M Short), a tiny 3D look-at camera for Chase's base (a real perspective floor, pedestals and actors at their depth),
// the base set (night / morning), the street outside the base gate (rain night / morning: the base wall with glowing windows, the
// laser gate, the trash bin under a streetlight, puddles), YOUR tiny base (one handmade pedestal, fairy lights, PRICELESS), and the
// props the shared kits don't have: the wooden crate pedestal + its $1/s tag, the thief's glove, flashlight beams, the sack
// stand-in, the marker + "SECRET" scribble + spaghetti wrap, the soggy FREE sign, a broken heart, the NIGHT plaque, the ALERT pop-up,
// the question card.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const R = require('./respawn');
const BR = require('../rig/brainrots');
const F = require('../rig/face');
const { S, f, clamp, lerp, ease, seg, hash, ol, ln } = K;

const LINE = '#151515';
const FW = 1080, FH = 1920;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const stroked = (sw, extra = {}) => ({ stroke: LINE, 'stroke-width': f(sw), 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...extra });
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const sc = (inner, x, y, k) => (k <= 0.001 ? '' : Math.abs(k - 1) < 1e-4 ? inner : S.g(inner, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`));
const fade = (inner, op) => (op <= 0.003 || !inner ? '' : op >= 0.997 ? inner : S.g(inner, null, { opacity: f(op) }));
const mod = (a, n) => ((a % n) + n) % n;
const star4 = (x, y, r, rot = 0) => R.star4(x, y, r, rot);
const twinkle = (pts, col = '#FFFFFF') => { const d = pts.map(([x, y, r, rot]) => (r > 0.3 ? star4(x, y, r, rot || 0) : '')).join(''); return d ? S.path(d, { fill: col, stroke: LINE, 'stroke-width': 3, 'stroke-linejoin': 'round' }) : ''; };
function boing(t, t0, amp = 0.25, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return { sx: 1, sy: 1 };
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}
function shakeOf(t, list) {
  let sx = 0, sy = 0;
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); sx += s.sx; sy += s.sy; }
  return { sx, sy };
}
function camLerp(a, b, u) {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k] ?? b[k] ?? 0, b[k] ?? a[k] ?? 0, u);
  return o;
}
function camPath(t, keys, easing = ease.inOut) {
  if (t <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) return camLerp(a, b, easing(seg(t, t0, t1)));
  }
  return { ...keys[keys.length - 1][1] };
}
function whip(t, tc, dir = 1, dur = 0.12) {
  const d = t - tc;
  if (Math.abs(d) > dur) return '';
  const k = 1 - Math.abs(d) / dur;
  let p = '';
  for (let i = 0; i < 14; i++) {
    const y = hash(i * 3.7) * FH, len = 260 + hash(i) * 600, th = 8 + hash(i * 2.2) * 18;
    const x = mod(hash(i * 5.1) * (FW + 800) + dir * d * 14000, FW + 800) - 400;
    p += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.rect(0, 0, FW, FH, 0, { fill: '#FFFFFF', opacity: f(0.4 * k) }) + S.path(p, { fill: '#FFFFFF', opacity: f(0.85 * k) });
}
const flash = (t, tc, dur = 0.14, a = 0.8, col = '#FFFFFF') => (t >= tc && t < tc + dur ? S.rect(0, 0, FW, FH, 0, { fill: col, opacity: f(a * (1 - (t - tc) / dur)) }) : '');
function zoomLines(cx, cy, k, t, col = '#FFFFFF', n = 22, r0b = 330, len = 1100) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i * 3.1) * 0.2, r0 = r0b + hash(i + Math.floor(t * 12)) * 140, r1 = r0 + len;
    const w = 8 + hash(i * 1.7) * 14;
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay * w, ny = ax * w;
    d += `M${f(cx + ax * r0)} ${f(cy + ay * r0)}L${f(cx + ax * r1 + nx)} ${f(cy + ay * r1 + ny)}L${f(cx + ax * r1 - nx)} ${f(cy + ay * r1 - ny)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.7 * k) });
}
const raysAt = (x, y, r, n, rot, col, op, width = 0.45) => (op > 0 ? S.path(B.raysD(n, r, rot, width), { fill: col, opacity: f(op), transform: `translate(${f(x)} ${f(y)})` }) : '');
const heartD = (x, y, r) => F.heartPath(x, y, r);
const heart = (x, y, r, col = '#FF4D6D', w = 5) => (r > 0.5 ? S.path(heartD(x, y, r), ol(col, w)) + S.ellipse(x - r * 0.38, y - r * 0.3, r * 0.2, r * 0.13, { fill: '#FFFFFF', opacity: 0.7 }) : '');

// ================================================================= the 3D look-at camera (Chase's base)
// World units = the hero's body units (he is 951 tall at s 1), Y up, X right, Z away. A camera looks at the target point
// (tx, ty, tz) from distance d at azimuth az (deg; 0 = looking along +Z, − = turned toward −X), from height h, focal F; the
// target lands at frame (540 + ox, fy·1920). No pitch (a shifted lens), so verticals stay vertical — good for cut-outs.
const NEAR = 40;
function cam3(c) {
  const a = (c.az || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const F_ = c.F ?? 1000, d = c.d ?? 1500;
  const px = c.tx - d * sa, pz = c.tz - d * ca;
  const hor = (c.fy ?? 0.55) * FH - (c.h - (c.ty || 0)) * F_ / d;
  return { ...c, ca, sa, px, pz, F: F_, d, hor, ox: c.ox || 0 };
}
const csp = (C, X, Z) => { const dx = X - C.px, dz = Z - C.pz; return [dx * C.ca - dz * C.sa, dx * C.sa + dz * C.ca]; };
// world (X, Y, Z) -> frame { x, y, s, rz } or null behind the camera
function P3(C, X, Y, Z) {
  const [rx, rz] = csp(C, X, Z);
  if (rz < NEAR) return null;
  const s = C.F / rz;
  return { x: 540 + C.ox + rx * s, y: C.hor + (C.h - Y) * s, s, rz };
}
// a world polygon [[X, Y, Z]…] clipped to the near plane -> 'M…Z' path d (or '')
function poly3(C, pts) {
  const cp = pts.map(([X, Y, Z]) => { const [rx, rz] = csp(C, X, Z); return [rx, Y, rz]; });
  const out = [];
  for (let i = 0; i < cp.length; i++) {
    const a = cp[i], b = cp[(i + 1) % cp.length];
    const ina = a[2] >= NEAR, inb = b[2] >= NEAR;
    if (ina) out.push(a);
    if (ina !== inb) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), NEAR]); }
  }
  if (out.length < 3) return '';
  return 'M' + out.map(([rx, Y, rz]) => { const s = C.F / rz; return `${f(540 + C.ox + rx * s)} ${f(C.hor + (C.h - Y) * s)}`; }).join('L') + 'Z';
}
// a ground ellipse (radius r) centred on (X, Z) -> svg (projected centre, perspective-squashed)
function groundEll(C, X, Z, r, attrs, Y = 0) {
  const p = P3(C, X, Y, Z);
  if (!p) return '';
  const tilt = clamp((C.h - Y) / p.rz, 0.05, 0.9);
  return S.ellipse(p.x, p.y, r * p.s, r * p.s * tilt, attrs);
}
const tiltAt = (C, p, Y) => clamp((C.h - Y) / p.rz, 0.05, 0.9);

// ================================================================= the base: layout (world units)
const BASE = {
  zRow: 0,
  dragon: { X: -1400, Z: 2200, R: 720, H: 240, g: 0.5, rarity: 'secret', perSec: 1e6, col: '#B04BFF' },
  snail: { X: -450, Z: 800, R: 500, H: 200, g: 0.34, rarity: 'mythic', perSec: 40000, col: '#FFE066' },
  fridge: { X: 700, Z: 0, R: 400, H: 190, g: 0.48, rarity: 'legendary', perSec: 2500, col: '#FFB020' },
  crate: { X: 1700, Z: 0, W: 190, H: 130, D: 150 },
  backZ: 3300, wallX: 2700, gate: [-700, 250], x0: -4600, zFront: -3800,
  bin: { X: 3350, Z: -250 },
};
const SCA_G = 1.45;                                   // Scatolino next to the cast (a touch over true size: phone-readable)
const PAL = {
  night: { sky0: '#0C1236', sky1: '#28307A', tileA: '#2A2462', tileB: '#30296E', grout: '#1D1848', fence: '#3B2C86', fenceL: '#5240A8', trim: '#FF5FA8', ground: '#151A36', veil: '#0A0F30' },
  morning: { sky0: '#9FC8EC', sky1: '#E8F1F7', tileA: '#C7BDEB', tileB: '#BCB1E5', grout: '#9C8FD0', fence: '#8C6FD8', fenceL: '#B49BF0', trim: '#FF8FC6', ground: '#8E95A8', veil: null },
};

// ---------------------------------------------------------------- sky (azimuth-anchored stars / moon / far bases)
function skyBase(t, C, mode) {
  const p = PAL[mode];
  let g = S.rect(-20, -20, FW + 40, FH + 40, 0, { fill: mode === 'night' ? 'url(#s1SkyN)' : 'url(#s1SkyM)' });
  const kx = C.F * Math.PI / 180;                     // px per degree of azimuth at the centre
  const ax = (deg) => 540 + C.ox + (deg - (C.az || 0)) * kx * 0.55;
  if (mode === 'night') {
    let d = '';
    for (let i = 0; i < 46; i++) {
      const x = mod(ax(hash(i * 2.3) * 300 - 150), 2400) - 660, y = C.hor - 120 - hash(i * 5.7) * 1300;
      const r = 3 + hash(i * 1.9) * 6 * (0.6 + 0.4 * Math.sin(t * 3 + i));
      if (x > -20 && x < FW + 20 && y > -20) d += star4(x, y, r, 0);
    }
    g += S.path(d, { fill: '#FFF6D0', opacity: 0.85 });
    const mx = ax(-38), my = C.hor - 900;
    g += S.circle(mx, my, 230, { fill: '#FFF4C8', opacity: 0.08 }) + S.circle(mx, my, 150, { fill: '#FFF4C8', opacity: 0.1 });
    g += S.circle(mx, my, 96, ol('#FFF1B8', 6)) + S.circle(mx - 30, my - 18, 18, { fill: '#E9D890' }) + S.circle(mx + 28, my + 26, 13, { fill: '#E9D890' }) + S.circle(mx + 34, my - 34, 9, { fill: '#E9D890' });
  } else {
    for (let i = 0; i < 4; i++) g += B.cloud(mod(ax(i * 40 - 60) + t * 14, 2200) - 560, C.hor - 520 - i * 140, 0.8 + 0.2 * i);
  }
  // far rival bases on the horizon (blocky towers, glowing windows / neon)
  let tw = '', win = '';
  for (let i = 0; i < 16; i++) {
    const x = ax(i * 17 - 130), w = 90 + hash(i) * 120, h = 140 + hash(i * 3.3) * 380;
    if (x < -260 || x > FW + 260) continue;
    tw += `M${f(x)} ${f(C.hor + 4)}V${f(C.hor - h)}H${f(x + w)}V${f(C.hor + 4)}Z`;
    if (mode === 'night') win += S.rect(x + 8, C.hor - h + 8, w - 16, 10, 5, { fill: ['#FF5FA8', '#5CC8FF', '#FFD23F', '#8CFF4A'][i % 4], opacity: f(0.5 + 0.3 * Math.sin(t * 2 + i)) });
  }
  g += S.path(tw, { fill: mode === 'night' ? '#151A48' : '#B8C2E0', stroke: mode === 'night' ? '#2C3478' : 'none', 'stroke-width': 4 }) + win;
  return g;
}

// ---------------------------------------------------------------- the floor + walls
function floorBase(t, C, mode) {
  const p = PAL[mode];
  const { x0, wallX, backZ, zFront } = BASE;
  let g = '';
  // the street outside the gate (seen through it)
  g += S.path(poly3(C, [[wallX, 0, backZ + 3000], [wallX + 4000, 0, backZ + 3000], [wallX + 4000, 0, zFront - 2000], [wallX, 0, zFront - 2000]]), { fill: p.ground });
  // base platform
  g += S.path(poly3(C, [[x0, 0, backZ], [wallX, 0, backZ], [wallX, 0, zFront], [x0, 0, zFront]]), { fill: p.tileA });
  let d = '';
  const st = 320;
  for (let X = x0; X < wallX; X += st) for (let Z = zFront; Z < backZ; Z += st) {
    if ((Math.round((X - x0) / st) + Math.round((Z - zFront) / st)) % 2) continue;
    d += poly3(C, [[X, 0, Z], [Math.min(wallX, X + st), 0, Z], [Math.min(wallX, X + st), 0, Math.min(backZ, Z + st)], [X, 0, Math.min(backZ, Z + st)]]);
  }
  g += S.path(d, { fill: p.tileB });
  return g;
}
// the back fence: candy wall panels + neon strip + the owner's banner
function backFence(t, C, mode, o = {}) {
  const p = PAL[mode];
  const { x0, wallX, backZ } = BASE;
  const H = 560;
  let g = S.path(poly3(C, [[x0, 0, backZ], [wallX, 0, backZ], [wallX, H, backZ], [x0, H, backZ]]), ol(p.fence, 5));
  let d = '';
  for (let X = x0 + 400; X < wallX; X += 400) d += poly3(C, [[X - 16, 0, backZ], [X + 16, 0, backZ], [X + 16, H + 60, backZ], [X - 16, H + 60, backZ]]);
  g += S.path(d, ol(p.fenceL, 4));
  const glow = mode === 'night' ? 0.55 + 0.25 * Math.sin(t * 3) : 0.25;
  g += S.path(poly3(C, [[x0, H - 30, backZ - 5], [wallX, H - 30, backZ - 5], [wallX, H, backZ - 5], [x0, H, backZ - 5]]), { fill: p.trim, opacity: f(glow) });
  // banner: "xX_Chase_Xx's BASE" (projected as a sign on the wall)
  const bp = P3(C, -700, H + 260, backZ - 10);
  if (bp && bp.s > 0.05) {
    let sg = B.jelly(-560, -110, 1120, 220, 50, '#5A2EA6', { fill: 'url(#bkPanel)', lip: 16, line: 9, stripe: true });
    sg += S.rect(-540, -90, 1080, 180, 40, { fill: 'none', stroke: mode === 'night' ? (mod(t * 2, 1) < 0.5 ? '#FF5FA8' : '#FF9AD0') : '#FF5FA8', 'stroke-width': 9 });
    sg += B.chunky("CHASE'S BASE", 40, 36, 104, 'url(#bkTxtGold)');
    sg += S.path('M-470 -60 L-420 -60 L-450 -8 L-400 -8 L-480 76 L-455 14 L-500 14 Z', ol('#FFD23F', 6));
    g += S.g(sg, tf(bp.x, bp.y, bp.s));
  }
  return g;
}
// the right wall with the laser gate (inside view). lasers 0..1 on, glitch 0..1
function sideWall(t, C, mode, o = {}) {
  const p = PAL[mode];
  const { wallX, backZ, zFront, gate } = BASE;
  const H = 560;
  let g = '';
  g += S.path(poly3(C, [[wallX, 0, backZ], [wallX, H, backZ], [wallX, H, gate[1] + 90], [wallX, 0, gate[1] + 90]]), ol(p.fence, 5));
  g += S.path(poly3(C, [[wallX, 0, gate[0] - 90], [wallX, H, gate[0] - 90], [wallX, H, zFront], [wallX, 0, zFront]]), ol(p.fence, 5));
  // gate posts
  for (const Z of [gate[0] - 45, gate[1] + 45]) g += S.path(poly3(C, [[wallX, 0, Z - 45], [wallX, H + 160, Z - 45], [wallX, H + 160, Z + 45], [wallX, 0, Z + 45]]), ol('#2A2050', 5));
  // the laser beams across the opening
  const on = o.lasers ?? 1, gl = o.glitch || 0;
  if (on > 0.02) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      if (gl > 0 && hash(i + Math.floor(t * 24)) < gl) continue;
      const Y = 70 + i * 95;
      const a = P3(C, wallX, Y, gate[0]), b = P3(C, wallX, Y, lerp(gate[0], gate[1], on));
      if (a && b) d += `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`;
    }
    const col = mode === 'night' ? '#FF2E6E' : '#FF6FA0';
    g += S.path(d, ln(22, col, 0.25)) + S.path(d, ln(8, col, 0.9)) + S.path(d, ln(3, '#FFFFFF', 0.9));
  }
  // the lock sign over the gate
  const lp = P3(C, wallX, H + 330, (gate[0] + gate[1]) / 2);
  if (lp && lp.s > 0.05 && o.lock !== false) g += B.lockTimer({ x: lp.x, y: lp.y, s: lp.s * 1.5, value: o.lockValue ?? 42, state: o.lockState || 'locked', t, k: 1 });
  return g;
}

// ---------------------------------------------------------------- pedestals
// a candy cylinder pedestal: (x, y) = projected top centre, s = scale, tilt = top ellipse squash
function cylinder(x, yTop, yBot, rx, tilt, o = {}) {
  const ry = rx * tilt, ryb = rx * Math.min(0.95, tilt * 1.08);
  const body = o.body || '#F2ECFF', band = o.band || '#B8BEC8', top = o.top || '#FFFFFF', lw = o.lw || 6;
  let g = '';
  g += S.path(`M${f(x - rx)} ${f(yTop)} L${f(x - rx)} ${f(yBot)} A${f(rx)} ${f(ryb)} 0 0 0 ${f(x + rx)} ${f(yBot)} L${f(x + rx)} ${f(yTop)} Z`, ol(body, lw));
  const bh = (yBot - yTop) * 0.32, by = yTop + (yBot - yTop) * 0.12;
  g += S.path(`M${f(x - rx)} ${f(by)} L${f(x - rx)} ${f(by + bh)} A${f(rx)} ${f(ryb)} 0 0 0 ${f(x + rx)} ${f(by + bh)} L${f(x + rx)} ${f(by)} A${f(rx)} ${f(ryb)} 0 0 1 ${f(x - rx)} ${f(by)} Z`, { fill: band, stroke: LINE, 'stroke-width': f(lw * 0.7) });
  g += S.path(`M${f(x - rx * 0.78)} ${f(yTop + 10)} L${f(x - rx * 0.78)} ${f(yBot - 4)}`, ln(Math.max(3, rx * 0.08), '#FFFFFF', 0.35));
  g += S.ellipse(x, yTop, rx, ry, ol(top, lw)) + S.ellipse(x, yTop, rx * 0.84, ry * 0.8, { fill: 'none', stroke: o.rim || '#E0D6F6', 'stroke-width': f(lw * 0.7) });
  return g;
}
// a lit pedestal with its creature: returns { z, svg, top: {x,y,s}, head: {x,y} }
function pedItem(t, C, key, P0, o = {}) {
  const mode = o.mode || 'night';
  const Z = o.Z ?? P0.Z ?? BASE.zRow;
  const pt = P3(C, P0.X, P0.H, Z), pb = P3(C, P0.X, 0, Z);
  if (!pt || !pb) return null;
  if (pt.x < -2200 || pt.x > FW + 2200) return { z: pt.rz, svg: '', top: pt };
  const night = mode === 'night';
  const tilt = tiltAt(C, pt, P0.H);
  const rx = P0.R * pt.s;
  const rc = B.rarCol(P0.rarity, t);
  const glowK = (o.glow ?? 1);
  let g = '';
  // floor light pool + spotlight cone (lit ones only)
  if (glowK > 0.01 && night) {
    const pul = 0.85 + 0.15 * Math.sin(t * 2.2 + P0.X);
    g += groundEll(C, P0.X, Z, P0.R * 2.2, { fill: P0.col, opacity: f(0.13 * glowK * pul) }) + groundEll(C, P0.X, Z, P0.R * 1.5, { fill: P0.col, opacity: f(0.16 * glowK * pul) });
    const topY = -60, cw = rx * 0.35;
    g += S.path(`M${f(pt.x - cw)} ${f(topY)} L${f(pt.x + cw)} ${f(topY)} L${f(pt.x + rx * 1.45)} ${f(pb.y)} L${f(pt.x - rx * 1.45)} ${f(pb.y)} Z`, { fill: '#FFF6D8', opacity: f(0.07 * glowK) });
  }
  g += groundEll(C, P0.X, Z, P0.R * 1.05, { fill: '#000', opacity: 0.25 });
  const secret = P0.rarity === 'secret';
  g += cylinder(pt.x, pt.y, pb.y, rx, tilt, { body: secret ? '#231A3A' : '#F2ECFF', band: secret ? rc : rc, top: secret ? '#3A2C5A' : '#FFFFFF', rim: secret ? rc : '#E0D6F6', lw: clamp(7 * pt.s * 2, 3, 8) });
  // glow behind the creature
  const cs = P0.g * pt.s;
  const hgt = (BR.SIZE[key] ? BR.SIZE[key].h : 1000) * cs;
  if (glowK > 0.01) {
    const gy = pt.y - hgt * 0.5, pul = 0.8 + 0.2 * Math.sin(t * 3 + P0.X);
    g += S.ellipse(pt.x, gy, rx * 1.25, hgt * 0.62, { fill: rc, opacity: f((night ? 0.16 : 0.08) * glowK * pul) }) + S.ellipse(pt.x, gy, rx * 0.95, hgt * 0.48, { fill: rc, opacity: f((night ? 0.14 : 0.06) * glowK * pul) });
  }
  // the creature
  const DEF = { lampadina: { glow: 0.9 + 0.1 * Math.sin(t * 7), face: 'sleepy' }, spaghettone: { pose: 'sit', face: 'grin', wingScale: 1.4 }, frigorifero: { pose: 'stand' } };
  const co = { x: pt.x, y: pt.y - 2, s: cs, t, seed: P0.X * 0.01, shadow: false, ...(DEF[key] || {}), ...(o.creature || {}) };
  if (o.drawCreature !== false) g += BR.draw(key, co);
  // nameplate sign on the pedestal front (the dragon's is the one Chase polishes)
  if (o.plaque) {
    const py = lerp(pt.y, pb.y, 0.62) + rx * tilt * 0.9;
    g += S.g(plaque(B.info(key).name, P0.rarity, t, o.shine || 0), tf(pt.x, py, pt.s * 1.1));
  }
  const head = BR.anchor(key, co, 'card');
  return { z: pt.rz, svg: g, top: pt, bot: pb, head, co };
}
// the gold name plaque fixed on a pedestal front (centre 0,0 · ≈ 560 × 120)
function plaque(name, rarity, t, shine = 0) {
  let g = S.rect(-300, -62, 600, 124, 26, ol('#C98A1A', 7)) + S.rect(-286, -48, 572, 96, 18, { fill: '#FFD23F' }) + S.rect(-286, -48, 572, 30, 14, { fill: '#FFF0A0', opacity: 0.7 });
  const nm = B.fitText(name.toUpperCase(), 520, 44, 'L');
  g += K.T(nm.text, 0, 18, nm.size, '#5A3A00');
  if (shine > 0) {
    const sx = lerp(-340, 340, mod(shine, 1));
    g += S.path(`M${f(sx - 30)} -62 L${f(sx + 20)} -62 L${f(sx - 10)} 62 L${f(sx - 60)} 62 Z`, { fill: '#FFFFFF', opacity: 0.7 });
    g += twinkle([[sx + 40, -70, 16 * Math.sin(mod(shine, 1) * Math.PI), 0]], '#FFFFFF');
  }
  return g;
}
// the wooden crate (Scatolino's pedestal): (x, y) = bottom-front centre on the floor, s scale (world units W×H)
function crate(x, y, s, o = {}) {
  const W = BASE.crate.W, H = BASE.crate.H, D = 60;
  const wood = o.wood || '#C89A5E', dark = '#9A6E3A', lw = clamp(7 * s, 3, 9);
  let g = S.ellipse(0, 4, W * 0.62, 16, { fill: '#000', opacity: 0.25 });
  // top (slanted back face)
  g += S.path(`M${-W / 2} ${-H} L${-W / 2 + D * 0.5} ${-H - D * 0.42} L${W / 2 + D * 0.5} ${-H - D * 0.42} L${W / 2} ${-H} Z`, ol('#B5854C', lw));
  g += S.path(`M${W / 2} 0 L${W / 2 + D * 0.5} ${-D * 0.42} L${W / 2 + D * 0.5} ${-H - D * 0.42} L${W / 2} ${-H} Z`, ol(dark, lw));
  g += S.rect(-W / 2, -H, W, H, 4, ol(wood, lw));
  // slats
  g += S.path(`M${-W / 2} ${-H * 0.36} H${W / 2} M${-W / 2} ${-H * 0.68} H${W / 2}`, ln(lw * 0.8, LINE));
  g += S.path(`M${-W / 2 + 16} ${-H + 8} V-8 M${W / 2 - 16} ${-H + 8} V-8`, ln(lw * 0.6, '#8A5E2E', 0.7));
  g += S.path(`M${-W / 2 + 26} ${-H * 0.85} H${-W / 2 + 70} M${12} ${-H * 0.5} H${60}`, ln(lw * 0.5, '#E8C08A', 0.8));
  // nails
  for (const [nx, ny] of [[-W / 2 + 14, -H * 0.18], [W / 2 - 14, -H * 0.18], [-W / 2 + 14, -H * 0.52], [W / 2 - 14, -H * 0.52], [-W / 2 + 14, -H * 0.84], [W / 2 - 14, -H * 0.84]]) g += S.circle(nx, ny, 3.2, { fill: LINE });
  // the $1/s tag hanging off the front: a cardboard price tag on a string
  if (o.tag !== false) {
    const sw = Math.sin((o.t || 0) * 2.3) * 4 + (o.tagSwing || 0);
    let tg = S.path('M0 0 Q-8 18 -6 34', ln(3, '#F4E8C8'));
    tg += S.path('M-46 30 L34 30 L52 56 L34 82 L-46 82 Z', ol('#F4E2B4', 5)) + S.circle(-34, 56, 5, ol('#FFFFFF', 3));
    tg += K.T('$1/s', 0, 70, 34, '#3A2A16');
    g += S.g(tg, `translate(${-W / 2 + 34} ${-H * 0.34}) rotate(${f(sw)})`);
  }
  return S.g(g, tf(x, y, s));
}
const CRATE_TOP = BASE.crate.H + 16;                   // Scatolino's feet above the floor (world units)

// ================================================================= the 2D camera (street / tiny base): world point (cx, cy) at
// frame (540 + sx, fy·1920), zoom z; layer k = parallax (1 = the main plane)
function tf2(c, k = 1) {
  const z = Math.pow(c.z, k), REFX = c.refx ?? 1200, REFY = c.refy ?? 1200;
  const cx = REFX + (c.cx - REFX) * k, cy = REFY + (c.cy - REFY) * k;
  const rot = c.rot ? ` rotate(${f(c.rot)})` : '';
  return `translate(${f(540 + (c.sx || 0))} ${f((c.fy ?? 0.5) * FH + (c.sy || 0))})${rot} scale(${f(z)}) translate(${f(-cx)} ${f(-cy)})`;
}
const lay = (c, svg, k = 1) => (svg ? S.g(svg, tf2(c, k)) : '');
const toF2 = (c, x, y) => ({ x: 540 + (c.sx || 0) + (x - c.cx) * c.z, y: (c.fy ?? 0.5) * FH + (c.sy || 0) + (y - c.cy) * c.z });

// ================================================================= the street outside the base (2D set, ground y 1500)
const ST2 = { ground: 1500, win: { x: 560, y: 1000, w: 520, h: 420 }, win2: { x: -260, y: 1060, w: 380, h: 340 }, gate: { x0: 1180, x1: 1460 }, bin: { x: 1720 }, lamp: { x: 2000 }, sca: { x: 1600 } };
function streetSky(t, mode) {
  const rain = mode === 'rain';
  let g = S.rect(-3000, -3000, 9000, 6000, 0, { fill: rain ? 'url(#s1SkyR)' : 'url(#s1SkyM)' });
  return g;
}
function streetFar(t, mode) {
  // far city silhouettes (parallax layer)
  const rain = mode === 'rain';
  let d = '', win = '';
  for (let i = 0; i < 26; i++) {
    const x = -2000 + i * 230, w = 150 + hash(i * 2.2) * 120, h = 300 + hash(i * 1.3) * 560;
    d += `M${f(x)} 1260V${f(1260 - h)}H${f(x + w)}V1260Z`;
    if (rain) for (let j = 0; j < 4; j++) if (hash(i * 7 + j) < 0.45) win += S.rect(x + 24 + (j % 2) * 60, 1260 - h + 40 + Math.floor(j / 2) * 90, 34, 46, 4, { fill: '#FFC872', opacity: 0.35 });
  }
  return S.path(d, { fill: rain ? '#2B3448' : '#B9C6D8' }) + win;
}
// the base wall seen from the street: candy wall, a big arched window (the dragon's head + rainbow glow inside), a smaller window
// (the snail's yellow glow), neon CHASE'S BASE sign, the laser gate (pink force field) with its lock sign
function streetBase(t, mode, o = {}) {
  const rain = mode === 'rain';
  const G = ST2.ground;
  let g = '';
  // wall
  const wl = rain ? '#3A2E6E' : '#8E74D8', wl2 = rain ? '#4A3C86' : '#B39BF0';
  g += S.rect(-1400, 640, 2580, G - 640, 0, ol(wl, 7));
  for (let x = -1300; x < 1180; x += 260) g += S.rect(x, 640, 22, G - 640, 0, { fill: wl2, opacity: 0.6 });
  g += S.rect(-1420, 600, 2620, 60, 12, ol(rain ? '#5A2EA6' : '#C39BFF', 7)) + S.rect(-1400, 612, 2580, 14, 6, { fill: rain ? '#FF5FA8' : '#FFB3D9', opacity: rain ? 0.7 + 0.2 * Math.sin(t * 3) : 0.6 });
  // big arched window with the dragon inside
  const W1 = ST2.win, inner = o.inside !== false;
  const arch = `M${W1.x - W1.w / 2} ${W1.y + W1.h / 2} V${W1.y - W1.h / 2 + W1.w / 2} A${W1.w / 2} ${W1.w / 2} 0 0 1 ${W1.x + W1.w / 2} ${W1.y - W1.h / 2 + W1.w / 2} V${W1.y + W1.h / 2} Z`;
  g += S.path(arch, { fill: rain ? '#1B1446' : '#4C3C8A' });
  if (inner) {
    const id = 's1winclip';
    let ins = '';
    const rb = B.rarCol('secret', t);
    ins += S.circle(W1.x, W1.y + 60, 380, { fill: rb, opacity: rain ? 0.22 : 0.1 }) + S.circle(W1.x, W1.y + 60, 250, { fill: rb, opacity: rain ? 0.2 : 0.08 });
    ins += BR.spaghettone({ x: W1.x + (o.dragonX || 0), y: W1.y + 70, s: 0.42, t, pose: 'peek', headAng: o.dragonAng ?? 0, face: o.dragonFace || 'grin', shadow: false });
    g += `<clipPath id="${id}"><path d="${arch}"/></clipPath>` + S.g(ins, null, { 'clip-path': `url(#${id})` });
  }
  // mullions + frame
  g += S.path(`M${W1.x} ${W1.y - W1.h / 2 + 10} V${W1.y + W1.h / 2} M${W1.x - W1.w / 2} ${W1.y + 40} H${W1.x + W1.w / 2}`, ln(14, rain ? '#2A2050' : '#5A4A9A'));
  g += S.path(arch, { fill: 'none', stroke: LINE, 'stroke-width': 26 }) + S.path(arch, { fill: 'none', stroke: rain ? '#FFD23F' : '#FFE38A', 'stroke-width': 12 });
  if (rain) g += S.path(`M${W1.x - W1.w / 2 + 30} ${W1.y - 40} L${W1.x - W1.w / 2 + 110} ${W1.y - 120}`, ln(8, '#FFFFFF', 0.25));
  // small window: the snail's yellow light
  const W2 = ST2.win2;
  g += S.rect(W2.x - W2.w / 2, W2.y - W2.h / 2, W2.w, W2.h, 20, ol(rain ? '#FFE27A' : '#F3E6A8', 14));
  if (rain) g += S.circle(W2.x + 30, W2.y + 30, 150, { fill: '#FFF2A0', opacity: 0.55 }) + S.circle(W2.x + 30, W2.y + 30, 90, { fill: '#FFFFFF', opacity: 0.4 });
  g += S.path(`M${W2.x} ${W2.y - W2.h / 2} V${W2.y + W2.h / 2} M${W2.x - W2.w / 2} ${W2.y} H${W2.x + W2.w / 2}`, ln(12, rain ? '#2A2050' : '#5A4A9A'));
  // neon sign on the wall top
  let sg = B.jelly(-420, -80, 840, 160, 40, '#5A2EA6', { fill: 'url(#bkPanel)', lip: 14, line: 8, stripe: true });
  sg += S.rect(-404, -64, 808, 128, 30, { fill: 'none', stroke: rain ? (mod(t * 1.7, 1) < 0.85 ? '#FF5FA8' : '#7A2A5A') : '#FF5FA8', 'stroke-width': 8 });
  sg += B.chunky("CHASE'S BASE", 20, 28, 84, rain ? 'url(#bkTxtGold)' : 'url(#bkTxtGold)');
  g += S.g(sg, tf(-120, 470, 1));
  // the gate: posts + laser force field
  const g0 = ST2.gate.x0, g1 = ST2.gate.x1;
  g += S.rect(g0 - 60, 560, 70, G - 560, 10, ol('#2A2050', 7)) + S.rect(g1 - 10, 560, 70, G - 560, 10, ol('#2A2050', 7));
  g += S.rect(g0 - 80, 540, 110, 40, 10, ol('#5A2EA6', 6)) + S.rect(g1 - 30, 540, 110, 40, 10, ol('#5A2EA6', 6));
  const lk = o.lasers ?? 1;
  if (lk > 0) {
    let d = '';
    for (let i = 0; i < 8; i++) { const y = 680 + i * 100; d += `M${g0 + 10} ${y} H${g1 - 10}`; }
    const col = '#FF2E6E';
    g += S.rect(g0 + 10, 620, g1 - g0 - 20, G - 640, 0, { fill: col, opacity: f(0.08 * lk) }) + S.path(d, ln(20, col, 0.22 * lk)) + S.path(d, ln(7, col, 0.9 * lk)) + S.path(d, ln(2.5, '#FFFFFF', 0.9 * lk));
  }
  g += B.lockTimer({ x: (g0 + g1) / 2, y: 470, s: 0.8, value: o.lockValue ?? 42, state: o.lockState || 'locked', t, k: 1 });
  return g;
}
// sidewalk + street (+ puddles with glow reflections, ripples when raining)
function streetGround(t, mode, o = {}) {
  const rain = mode === 'rain', G = ST2.ground;
  let g = S.rect(-3000, G, 9000, 120, 0, ol(rain ? '#4A5266' : '#B9BDC6', 6)) + S.rect(-3000, G + 120, 9000, 1400, 0, { fill: rain ? '#262C3A' : '#8E95A8' });
  let d = '';
  for (let x = -2900; x < 5000; x += 300) d += `M${x} ${G} V${G + 120}`;
  g += S.path(d, ln(5, LINE, 0.5)) + S.path(`M-3000 ${G + 120} H6000`, ln(7, LINE));
  // lane dashes
  let dd = '';
  for (let x = -2900; x < 5000; x += 420) dd += `M${x} ${G + 520} h220`;
  g += S.path(dd, ln(16, rain ? '#C9B86A' : '#FFE27A', rain ? 0.5 : 0.9));
  if (rain) {
    // reflections of the glowing things on the wet street
    // reflections: wobbly vertical streaks under the glowing things
    const refl = (x, w, len, col, op) => { let d = ''; for (let i = 0; i < 4; i++) { const xx = x + (i - 1.5) * w * 0.2 + Math.sin(t * 3 + i) * 6, y0 = G + 150 + i * 14; d += `M${f(xx)} ${f(y0)}V${f(y0 + len * (0.6 + 0.4 * hash(i + x)))}`; } return S.path(d, { ...ln(w * 0.06, col, op), 'stroke-dasharray': '26 18' }); };
    g += refl(ST2.win.x, 360, 460, B.rarCol('secret', t), 0.22) + refl(ST2.win2.x, 260, 380, '#FFE27A', 0.25) + refl((ST2.gate.x0 + ST2.gate.x1) / 2, 240, 320, '#FF2E6E', 0.22) + refl(ST2.lamp.x - 220, 300, 640, '#FFE7A8', 0.2);
    // puddles
    for (const [px, py, pw] of [[ST2.sca.x - 120, G + 70, 360], [700, G + 300, 520], [-300, G + 200, 420], [2400, G + 260, 500], [1300, G + 640, 600]]) {
      g += S.ellipse(px, py, pw / 2, pw * 0.09, { fill: '#5C6A88', opacity: 0.55 }) + S.ellipse(px - pw * 0.12, py - pw * 0.02, pw * 0.22, pw * 0.025, { fill: '#C8D6F0', opacity: 0.35 });
      for (let i = 0; i < 3; i++) {
        const u = mod(t * 1.3 + hash(px + i) * 3, 1), rx = 10 + 70 * u;
        g += S.ellipse(px + (hash(px * 1.7 + i) - 0.5) * pw * 0.6, py + (hash(px + i * 3) - 0.5) * pw * 0.05, rx, rx * 0.22, { fill: 'none', stroke: '#DCE8FF', 'stroke-width': 3, opacity: f(0.7 * (1 - u)) });
      }
    }
  }
  return g;
}
// the streetlamp: post at x, head high above; cone light over the bin
function streetLamp(t, mode, o = {}) {
  const rain = mode === 'rain', G = ST2.ground, x = ST2.lamp.x;
  let g = S.rect(x - 22, 300, 44, G - 300, 10, ol('#3A4258', 7)) + S.path(`M${x} 320 Q${x - 40} 240 ${x - 220} 250`, ln(26, LINE)) + S.path(`M${x} 320 Q${x - 40} 240 ${x - 220} 250`, ln(14, '#3A4258'));
  g += S.path(`M${x - 300} 250 L${x - 140} 250 L${x - 160} 290 L${x - 280} 290 Z`, ol('#3A4258', 7));
  if (rain) {
    const on = o.lampOn ?? 1, flick = 0.9 + 0.1 * Math.sin(t * 31) * (hash(Math.floor(t * 6)) < 0.15 ? 1 : 0);
    g += S.path(`M${x - 270} 292 L${x - 170} 292 L${x + 190} ${G + 40} L${x - 640} ${G + 40} Z`, { fill: '#FFE7A8', opacity: f(0.14 * on * flick) });
    g += S.path(`M${x - 250} 292 L${x - 190} 292 L${x + 40} ${G + 40} L${x - 480} ${G + 40} Z`, { fill: '#FFF3C8', opacity: f(0.12 * on * flick) });
    g += S.ellipse(x - 220, G + 40, 420, 50, { fill: '#FFE7A8', opacity: f(0.22 * on) });
    g += S.ellipse(x - 220, 290, 70, 18, { fill: '#FFF6D0', opacity: 0.95 });
  } else g += S.ellipse(x - 220, 290, 60, 14, { fill: '#E8EEF4' });
  return g;
}
// a classic dented metal trash bin: (x, y) bottom centre, s; lid 0..1 open (bounce), dent
function trashBin(x, y, s = 1, o = {}) {
  const lid = o.lid || 0, wet = o.wet || 0;
  const body = wet ? '#7C8899' : '#9AA6B6', dark = wet ? '#5C6676' : '#76839A';
  let g = S.ellipse(0, 6, 190, 26, { fill: '#000', opacity: 0.3 });
  g += S.path('M-150 -420 L-128 0 L128 0 L150 -420 Z', ol(body, 8));
  let rib = '';
  for (const yy of [-330, -210, -90]) rib += `M-146 ${yy} L146 ${yy}`;
  g += S.path(rib, ln(7, dark));
  for (const xx of [-80, 0, 80]) g += S.path(`M${xx} -410 L${xx * 0.86} -10`, ln(5, dark, 0.6));
  g += S.path('M-110 -380 L-96 -60', ln(12, '#FFFFFF', 0.25));
  // lid
  const la = -lid * 70;
  let L_ = S.ellipse(0, 0, 168, 32, ol(dark, 8)) + S.ellipse(0, -8, 150, 22, { fill: body }) + S.rect(-30, -44, 60, 30, 12, ol(dark, 6));
  g += S.g(L_, `translate(${lid > 0 ? -150 : 0} -420) rotate(${f(la)}) translate(${lid > 0 ? 150 : 0} 0)`);
  if (o.spill) g += S.path('M150 -10 q30 -30 60 -4 q20 -20 40 6', ln(6, '#6A8A4A')) + S.ellipse(210, -6, 40, 14, ol('#C9B48A', 4));
  return S.g(g, tf(x, y, s, o.rot || 0));
}
// the soggy FREE sign (cardboard, taped): centre 0,0 ≈ 200 × 120; wet 0..1 = droop + darker + ink run
function freeSign(x, y, s = 1, o = {}) {
  const wet = o.wet || 0, rot = o.rot || 0, droop = wet * 14;
  let g = S.path(`M-104 -60 L104 -64 L${100 - droop * 0.2} ${60 + droop} L-100 ${58 + droop * 0.4} Z`, ol(wet > 0.4 ? '#BFA474' : '#E3C793', 6));
  g += S.path(`M-90 ${40 + droop * 0.5} Q0 ${50 + droop} 90 ${44 + droop}`, ln(8, '#8A6A3A', 0.3 * wet));
  g += K.T('FREE', 0, 26, 74, wet > 0.4 ? '#2A3A6A' : '#1A2A6A', { transform: `rotate(-4)` });
  if (wet > 0.3) g += S.path('M-30 34 L-28 62 M18 36 L20 70 M50 30 L52 54', ln(5, '#2A3A6A', 0.5));
  g += S.path('M-120 -70 L-70 -42 M120 -74 L70 -46', ln(22, '#E9E4C8', 0.85)) + S.path('M-120 -70 L-70 -42 M120 -74 L70 -46', ln(22, 'none'));
  return S.g(g, tf(x, y, s, rot));
}
// rain streaks over the vertical frame (screen space); k 0..1 density, soft = calmer
function rainFx(t, k = 1, o = {}) {
  if (k <= 0) return '';
  const n = Math.round(90 * k), speed = o.speed ?? 2100, ang = o.ang ?? 10, len = o.len ?? 70, col = o.col || '#B8CCF0';
  const dx = Math.tan(ang * Math.PI / 180) * len;
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = hash(i * 1.37) * (FW + 300) - 150 + mod(t * speed * Math.tan(ang * Math.PI / 180), 300) - 150;
    const y = mod(t * speed * (0.8 + 0.4 * hash(i * 3.1)) + hash(i * 7.7) * (FH + 200), FH + 200) - 100;
    d += `M${f(x)} ${f(y)}l${f(-dx)} ${len}`;
  }
  return S.path(d, ln(o.w ?? 4, col, o.op ?? 0.5));
}
// tiny splashes on the ground line (frame space positions given)
function splashes(t, pts, k = 1) {
  let d = '';
  pts.forEach(([x, y, s], i) => {
    const u = mod(t * 2.2 + hash(i * 3.3), 1);
    if (u < 0.35) { const v = u / 0.35; d += `M${f(x - 18 * s * v)} ${f(y - 14 * s * Math.sin(v * Math.PI))}l${f(-6 * s)} ${f(-8 * s)}M${f(x + 18 * s * v)} ${f(y - 14 * s * Math.sin(v * Math.PI))}l${f(6 * s)} ${f(-8 * s)}`; }
  });
  return d ? S.path(d, ln(3, '#DCE8FF', 0.7 * k)) : '';
}

// ================================================================= YOUR tiny base (2D set, warm). Ground y 1500; pedestal at x 1200
const TB = { ground: 1500, ped: { x: 1200, top: 1500 - 300 }, sign: { x: 820 }, hero: { x: 860 } };
function tinyBase(t, o = {}) {
  const G = TB.ground;
  let g = S.rect(-3000, -3000, 9000, 6000, 0, { fill: 'url(#s1SkyW)' });
  // a few warm stars
  let d = '';
  for (let i = 0; i < 30; i++) { const x = -600 + hash(i * 2.9) * 3600, y = 100 + hash(i * 4.1) * 900; d += star4(x, y, 5 + 5 * (0.5 + 0.5 * Math.sin(t * 2.6 + i)), 0); }
  g += S.path(d, { fill: '#FFE9B8', opacity: 0.8 });
  // hills + far town lights
  g += S.path('M-1500 1230 Q-600 1060 300 1200 Q1100 1060 1900 1190 Q2700 1080 3600 1220 V1600 H-1500 Z', { fill: '#3A2A5A' });
  let lt = '';
  for (let i = 0; i < 28; i++) lt += S.circle(-1200 + i * 170 + hash(i) * 60, 1220 + hash(i * 3) * 40, 6, { fill: '#FFC872', opacity: 0.6 });
  g += lt;
  // the plot: a little wooden deck + a tiny picket fence
  g += S.rect(-1400, G - 20, 5200, 40, 10, ol('#8A5A34', 7)) + S.rect(-1400, G + 20, 5200, 1400, 0, { fill: '#5A3A28' });
  let pl = '';
  for (let x = -1380; x < 3800; x += 240) pl += `M${x} ${G + 20} V${G + 1400}`;
  g += S.path(pl, ln(5, '#3A2418', 0.6));
  let fence = '';
  for (let x = -1300; x < 3600; x += 130) if (x < 700 || x > 1700) fence += S.path(`M${x - 26} ${G - 20} V${G - 190} L${x} ${G - 220} L${x + 26} ${G - 190} V${G - 20} Z`, ol('#F2E2C4', 6));
  g += S.rect(-1300, G - 150, 2000, 22, 6, ol('#E2D0B0', 5)) + S.rect(1700, G - 150, 2000, 22, 6, ol('#E2D0B0', 5)) + fence;
  // warm glow round the pedestal
  const P0 = TB.ped;
  const pul = 0.85 + 0.15 * Math.sin(t * 2);
  g += S.circle(P0.x, P0.top - 40, 620, { fill: '#FFB050', opacity: f(0.12 * pul) }) + S.circle(P0.x, P0.top - 40, 420, { fill: '#FFC872', opacity: f(0.14 * pul) }) + S.circle(P0.x, P0.top - 40, 240, { fill: '#FFE2A8', opacity: f(0.12 * pul) });
  g += S.ellipse(P0.x, G + 6, 520, 60, { fill: '#FFC872', opacity: 0.2 });
  return g;
}
// the handmade pedestal: a painted cardboard drum with hand-drawn stars + fairy lights (x, top-centre y, s)
function homePedestal(x, top, s, t, o = {}) {
  const rx = 190, H = 300, tilt = 0.24;
  let g = S.ellipse(0, H + 6, rx * 1.1, 30, { fill: '#000', opacity: 0.25 });
  g += cylinder(0, 0, H, rx, tilt, { body: '#7FB8E8', band: '#FF8FB8', top: '#F7E6C4', rim: '#E8C89A', lw: 7 });
  // hand-drawn stars and a wonky heart on the body
  g += S.path(star4(-90, 190, 22, 0) + star4(100, 230, 18, 0) + star4(20, 250, 14, 0), ol('#FFE14D', 4));
  g += heart(-20, 170, 22, '#FF5A7A', 4);
  // fairy lights: a sagging wire round the drum + bulbs that twinkle
  const nB = 11;
  let wire = '', bulbs = '';
  const pts = [];
  for (let i = 0; i <= nB; i++) {
    const u = i / nB, a = Math.PI * (1 - u);
    const px = Math.cos(a) * rx * 1.02, py = 60 + Math.sin(a) * rx * tilt + Math.sin(u * Math.PI * 3) * 18 + 40 * u;
    pts.push([px, py]);
  }
  wire = 'M' + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join('L');
  g += S.path(wire, ln(4, '#3A2A1A'));
  const cols = ['#FF5A7A', '#FFE14D', '#7CF24A', '#5CC8FF', '#FF9A2E'];
  pts.forEach(([px, py], i) => {
    const on = 0.55 + 0.45 * Math.sin(t * 4 + i * 1.7);
    const c = cols[i % cols.length];
    bulbs += S.circle(px, py + 12, 26, { fill: c, opacity: f(0.22 * on) }) + S.ellipse(px, py + 12, 9, 12, ol(c, 3)) + S.rect(px - 5, py - 2, 10, 8, 2, { fill: '#3A2A1A' });
  });
  g += bulbs;
  // a second string of lights draped over the top front edge
  return S.g(g, tf(x, top, s));
}
// the hand-drawn sign on a stick: "SCATOLINO — PRICELESS"
function pricelessSign(x, y, s = 1, t = 0, k = 1) {
  if (k <= 0) return '';
  let g = S.rect(-12, 0, 24, 300, 6, ol('#A0703C', 6));
  g += S.path('M-230 -170 L226 -176 L232 10 L-226 16 Z', ol('#FFF6E0', 7));
  g += K.T('SCATOLINO', 0, -88, 66, '#3A6ACA', { transform: 'rotate(-2)' });
  g += S.path('M-140 -60 H140', ln(5, '#FF5A7A'));
  g += K.T('PRICELESS', 0, -2, 58, '#E8453C', { transform: 'rotate(1)' });
  g += heart(-200, -130, 16, '#FF5A7A', 3) + heart(196, -40, 14, '#FF5A7A', 3) + S.path(star4(196, -140, 14, 0), ol('#FFE14D', 3));
  return S.g(g, tf(x, y, s * ease.outBack(k), Math.sin(t * 1.4) * 1.5));
}
// a little knitted blanket draped over Scatolino like a hood (his body space at s 1, pose 'sit', feet 0,0): back part behind him,
// front part = the rim over his forehead + the two side flaps (his face stays free)
function blanketBack() {
  let g = S.path('M-60 12 L-66 -46 Q-70 -92 -30 -96 L30 -96 Q70 -92 66 -46 L60 12 Z', ol('#FF8FB8', 4));
  g += S.path('M-62 -30 H62 M-64 -60 H64', ln(3, '#FFFFFF', 0.6));
  return g;
}
function blanketFront() {
  let g = S.path('M-54 -60 Q0 -72 50 -60 L50 -49 Q0 -60 -54 -47 Z', ol('#FF8FB8', 3.5)) + S.path('M-46 -55 Q0 -65 44 -55', ln(2.4, '#FFFFFF', 0.8));
  g += S.path('M-56 -54 L-44 -50 L-42 10 L-60 12 Z', ol('#FF8FB8', 3.5)) + S.path('M38 -52 L50 -56 L58 12 L40 10 Z', ol('#FF8FB8', 3.5));
  for (const [x, y] of [[-51, 14], [-42, 15], [43, 14], [52, 15]]) g += S.circle(x, y, 4, ol('#FFE14D', 2));
  return g;
}
const blanket = () => blanketBack() + blanketFront();

// ================================================================= small props / UI
// the thief's black glove + sleeve reaching in from the top (frame space): hand centre (x, y), angle deg, s, grab 0..1
function glove(x, y, s = 1, ang = 0, grab = 0) {
  let g = '';
  // sleeve (black hoodie) up out of frame along local −y
  g += S.path('M-62 -40 L-96 -1800 L120 -1800 L74 -40 Z', ol('#1E1E28', 8)) + S.path('M-40 -160 L-66 -1500', ln(9, '#3A3A4A', 0.6));
  g += S.rect(-80, -86, 166, 64, 24, ol('#2A2A36', 7));
  // palm + fingers (spread, curling with grab)
  g += S.path('M-78 -30 Q-96 60 -62 108 L62 108 Q96 60 78 -30 Z', ol('#262630', 8));
  const fing = [[-58, 96, -16], [-20, 108, -5], [20, 108, 5], [56, 98, 15]];
  for (const [fx, fy, a] of fing) {
    const L_ = 96 * (1 - 0.45 * grab);
    g += S.g(S.rect(-17, -6, 34, L_, 17, ol('#262630', 7)) + S.path(`M-7 ${f(L_ * 0.5)} H7`, ln(4, '#4A4A5A')), `translate(${fx} ${fy}) rotate(${f(a + grab * 30 * Math.sign(-fx))})`);
  }
  g += S.g(S.rect(-17, -6, 34, 86, 17, ol('#262630', 7)), `translate(-80 16) rotate(${f(40 - grab * 20)})`);
  g += S.path('M-34 6 Q0 24 34 6', ln(5, '#4A4A5A'));
  return S.g(g, tf(x, y, s, ang));
}
// the angle (deg) that points a glove's sleeve from the hand (hx, hy) to a shoulder point (sx, sy)
const gloveAng = (hx, hy, sx, sy) => Math.atan2(sx - hx, -(sy - hy)) * 180 / Math.PI;
// a flashlight beam (frame space) from (x0, y0) toward angle a (deg, 0 = right, 90 = down), length, spread (deg)
function beam(x0, y0, a, len = 1400, spread = 14, op = 0.22, col = '#FFF6C8') {
  const r = Math.PI / 180, a0 = (a - spread) * r, a1 = (a + spread) * r;
  const d = `M${f(x0)} ${f(y0)}L${f(x0 + Math.cos(a0) * len)} ${f(y0 + Math.sin(a0) * len)}L${f(x0 + Math.cos(a1) * len)} ${f(y0 + Math.sin(a1) * len)}Z`;
  const d2 = `M${f(x0)} ${f(y0)}L${f(x0 + Math.cos(a0 + spread * r * 0.5) * len)} ${f(y0 + Math.sin(a0 + spread * r * 0.5) * len)}L${f(x0 + Math.cos(a1 - spread * r * 0.5) * len)} ${f(y0 + Math.sin(a1 - spread * r * 0.5) * len)}Z`;
  return S.path(d, { fill: col, opacity: f(op) }) + S.path(d2, { fill: col, opacity: f(op * 0.8) });
}
// the stand-in burlap sack (open mouth up): bottom centre, s; wiggle 0..1; mouth cover drawn by caller after the occupant
function sackBack(x, y, s = 1, o = {}) {
  const w = o.wiggle || 0, t = o.t || 0;
  const wx = Math.sin(t * 22) * 10 * w, wy = Math.abs(Math.sin(t * 15)) * 8 * w;
  let g = S.ellipse(0, 6, 150, 24, { fill: '#000', opacity: 0.25 });
  g += S.path(`M-120 0 Q-170 -120 ${-120 + wx} -260 Q-60 ${-300 - wy} 0 -300 Q60 ${-300 - wy} ${120 + wx} -260 Q170 -120 120 0 Z`, ol('#B58A55', 8));
  g += S.path('M-80 -40 Q-110 -140 -70 -230', ln(8, '#FFFFFF', 0.2)) + S.path('M40 -60 Q80 -150 60 -240', ln(6, '#8A6030', 0.5));
  g += S.ellipse(wx * 0.5, -282 - wy, 96, 26, ol('#4A3018', 7));
  return S.g(g, tf(x, y, s));
}
function sackFront(x, y, s = 1, o = {}) {
  const w = o.wiggle || 0, t = o.t || 0;
  const wx = Math.sin(t * 22) * 10 * w, wy = Math.abs(Math.sin(t * 15)) * 8 * w;
  let g = S.path(`M${-100 + wx * 0.5} ${-280 - wy} Q${wx * 0.5} ${-250 - wy} ${100 + wx * 0.5} ${-280 - wy} Q${108 + wx} -200 ${120 + wx * 0.6} -150 L-120 -150 Q${-108 + wx} -200 ${-100 + wx * 0.5} ${-280 - wy} Z`, ol('#C99A62', 7));
  g += S.path('M-60 -210 L-40 -190 M20 -220 L40 -200', ln(5, '#7A5028', 0.7));
  return S.g(g, tf(x, y, s));
}
// the marker (frame / body space): tip at (0,0), body up-right, s, rot deg
function marker(x, y, s = 1, rot = 0) {
  let g = S.path('M0 0 L-6 -22 L10 -26 Z', ol('#151515', 3));
  g += S.g(S.rect(-12, -140, 30, 116, 10, ol('#3A6ACA', 5)) + S.rect(-12, -150, 30, 34, 8, ol('#2A3A6A', 5)) + S.path('M-4 -120 V-50', ln(4, '#FFFFFF', 0.5)), 'rotate(0)');
  return S.g(g, tf(x, y, s, rot + 35));
}
// the wobbly marker scribble "SECRET" across his lower front (Scatolino body space at s 1: face ≈ x −55..55, the mouth at y −55)
function secretScribble(k = 1) {
  if (k <= 0) return '';
  const letters = 'SECRET'.split('');
  let g = '';
  const n = Math.ceil(letters.length * clamp(k, 0, 1));
  for (let i = 0; i < n; i++) g += K.T(letters[i], -33 + i * 13, -9 + (i % 2 ? -1.5 : 1.5), 14, '#151515', { transform: `rotate(${f((i % 3 - 1) * 9)} ${f(-33 + i * 13)} -13)` });
  return g;
}
// spaghetti strands wrapped round him like a dragon (body space at s 1), wobble with t; slip 0..1 = they slide off; fork crest
function spaghettiWrap(t, k = 1, slip = 0) {
  if (k <= 0) return '';
  let g = '';
  const strands = [
    [[-60, 0], [-30, 8], [0, 3], [30, 9], [60, 0]],
    [[-60, -70], [-74, -44], [-58, -20]],
    [[54, -72], [70, -46], [56, -22]],
  ];
  strands.forEach((pts, i) => {
    const P_ = pts.map(([x, y], j) => `${f(x)} ${f(y + Math.sin(t * 3 + j + i) * 2 + slip * (20 + j * 16))}`);
    const d = P_.length === 5 ? `M${P_[0]} Q${P_[1]} ${P_[2]} Q${P_[3]} ${P_[4]}` : `M${P_[0]} Q${P_[1]} ${P_[2]}`;
    g += S.path(d, ln(9, LINE)) + S.path(d, ln(5, '#F4D27A'));
  });
  // a noodle "tail" curling up behind him
  const tail = `M58 0 Q116 ${f(-12 + slip * 40)} 122 ${f(-70 + slip * 60)} Q126 -108 100 ${f(-116 + slip * 70)}`;
  g += S.path(tail, ln(11, LINE)) + S.path(tail, ln(6, '#F4D27A'));
  // a fork crest stuck in the tape on his head (the dragon's!)
  g += S.g(S.rect(-4, -46, 8, 50, 3, ol('#D9DEE8', 3)) + S.path('M-12 -46 V-72 M-4 -46 V-76 M4 -46 V-76 M12 -46 V-72 M-12 -46 H12', ln(5, LINE)) + S.path('M-12 -46 V-72 M-4 -46 V-76 M4 -46 V-76 M12 -46 V-72 M-12 -46 H12', ln(2.4, '#D9DEE8')), `translate(${f(14 + slip * 30)} ${f(-118 + slip * 40)}) rotate(${f(14 + slip * 70)})`);
  // tomato-sauce dots
  g += S.circle(-40, 4, 5, ol('#E8453C', 2.5)) + S.circle(46, 4, 4, ol('#E8453C', 2.5));
  return g;
}
// a broken heart (centre x, y, r), split 0..1
function brokenHeart(x, y, r, split = 1, rot = 0) {
  const d = heartD(0, 0, r);
  const crack = `M0 ${f(-r * 0.5)} L${f(-r * 0.18)} ${f(-r * 0.15)} L${f(r * 0.14)} ${f(r * 0.18)} L${f(-r * 0.1)} ${f(r * 0.5)} L0 ${f(r * 1.2)}`;
  const sx = split * r * 0.16;
  const left = `<clipPath id="s1bhL"><path d="M${f(-r * 2)} ${f(-r * 2)} L0 ${f(-r * 2)} L0 ${f(-r * 0.5)} L${f(-r * 0.18)} ${f(-r * 0.15)} L${f(r * 0.14)} ${f(r * 0.18)} L${f(-r * 0.1)} ${f(r * 0.5)} L0 ${f(r * 2)} L${f(-r * 2)} ${f(r * 2)} Z"/></clipPath>`;
  const right = `<clipPath id="s1bhR"><path d="M${f(r * 2)} ${f(-r * 2)} L0 ${f(-r * 2)} L0 ${f(-r * 0.5)} L${f(-r * 0.18)} ${f(-r * 0.15)} L${f(r * 0.14)} ${f(r * 0.18)} L${f(-r * 0.1)} ${f(r * 0.5)} L0 ${f(r * 2)} L${f(r * 2)} ${f(r * 2)} Z"/></clipPath>`;
  const h = S.path(d, ol('#FF3D6E', r * 0.14)) + S.ellipse(-r * 0.4, -r * 0.3, r * 0.2, r * 0.13, { fill: '#FFFFFF', opacity: 0.7 });
  let g = left + right;
  g += S.g(S.g(h, null, { 'clip-path': 'url(#s1bhL)' }), `translate(${f(-sx)} ${f(sx * 0.3)}) rotate(${f(-split * 8)})`);
  g += S.g(S.g(h, null, { 'clip-path': 'url(#s1bhR)' }), `translate(${f(sx)} ${f(sx * 0.3)}) rotate(${f(split * 8)})`);
  if (split > 0.05) g += S.path(crack, ln(r * 0.08, LINE));
  return S.g(g, tf(x, y, 1, rot));
}
// "NIGHT 1" game plaque (frame space, top-left): moon icon + chunky text; k pop, out
function nightPlaque(label, k, t, o = {}) {
  if (k <= 0) return '';
  const day = o.day;
  const w = o.w || 360;
  let g = B.jelly(0, 0, w, 104, 34, day ? '#FFB020' : '#5A2EA6', { fill: day ? '#FFB020' : 'url(#bkPanel)', lip: 10, line: 7, stripe: true });
  if (day) {
    g += S.circle(56, 52, 30, ol('#FFE14D', 5));
    let r = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t; r += `M${f(56 + Math.cos(a) * 38)} ${f(52 + Math.sin(a) * 38)}L${f(56 + Math.cos(a) * 48)} ${f(52 + Math.sin(a) * 48)}`; }
    g += S.path(r, ln(6, LINE));
  } else g += S.path('M74 22 A32 32 0 1 0 74 84 A26 26 0 1 1 74 22 Z', ol('#FFE14D', 5)) + twinkle([[96, 30, 8 + 3 * Math.sin(t * 5), 0]], '#FFF6C8');
  g += B.chunky(label, 104, 70, 58, day ? '#FFFFFF' : 'url(#bkTxtGold)', { anchor: 'start' });
  return S.g(g, tf(o.x ?? 40, o.y ?? 120, ease.outBack(clamp(k, 0, 1)) * (o.s || 1)), o.out ? { opacity: f(1 - o.out) } : {});
}
// the big game ALERT pop-up: red jelly panel, hazard trim, blinking "!" (centre x, y)
function alertPop(t, k, x, y, s, typed = 1, out = 0) {
  if (k <= 0 || out >= 1) return '';
  const w = 860, h = 400;
  let g = B.jelly(-w / 2, -h / 2, w, h, 50, '#E8203E', { lip: 18, line: 9, stripe: true });
  g += S.rect(-w / 2 + 16, -h / 2 + 16, w - 32, 26, 10, { fill: 'url(#bkHazard)' }) + S.rect(-w / 2 + 16, h / 2 - 42, w - 32, 26, 10, { fill: 'url(#bkHazard)' });
  const bl = mod(t * 3, 1) < 0.6;
  g += S.g(S.path('M-62 46 L0 -62 L62 46 Z', ol(bl ? '#FFE14D' : '#FFFFFF', 8)) + K.T('!', 0, 34, 86, LINE), tf(-w / 2 + 110, -60, 1 + 0.08 * (bl ? 1 : 0)));
  g += S.g(B.chunky('ALERT!', 0, 0, 128, '#FFFFFF'), tf(60, -40, 1));
  const L1 = 'A BRAINROT HAS', L2 = 'BEEN STOLEN!';
  const n = Math.round((L1.length + L2.length) * clamp(typed, 0, 1));
  g += K.TF(L1.slice(0, n), 0, 62, 54, '#FFE14D', stroked(9));
  if (n > L1.length) g += S.g(B.chunky(L2.slice(0, n - L1.length), 0, 0, 70, '#FFFFFF'), tf(0, 140, 1));
  const sh = Math.sin(t * 60) * 5 * (1 - clamp(k, 0, 1) + 0.3);
  return S.g(g, tf(x + sh, y - out * 60, s * ease.outBack(clamp(k, 0, 1)) * (1 - 0.15 * out), -3), out > 0 ? { opacity: f(1 - out) } : {});
}
// the final question card "Would YOU steal him?" + a drawn arrow pointing down at the comments
function questionCard(t, k, x, y, s = 1) {
  if (k <= 0) return '';
  let g = B.jelly(-440, -150, 880, 300, 60, '#FF5FA8', { lip: 16, line: 9, stripe: true });
  g += K.T('Would', -250, -32, 76, '#FFFFFF', stroked(12));
  g += S.g(B.chunky('YOU', 0, 0, 120, 'url(#bkTxtGold)'), tf(-20, -22, 1 + 0.05 * Math.sin(t * 6), -4));
  g += K.T('steal him?', 0, 92, 92, '#FFFFFF', stroked(14));
  g += heart(330, -60, 34, '#FF3D6E', 6);
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), -2));
}
function downArrow(x, y, s, t, k = 1) {
  if (k <= 0) return '';
  const b = Math.abs(Math.sin(t * 5)) * 26;
  const d = 'M-34 -120 L34 -120 L34 0 L80 0 L0 90 L-80 0 L-34 0 Z';
  return S.g(S.path(d, ol('#FFE14D', 9)) + S.path('M-18 -104 L-18 -10', ln(8, '#FFFFFF', 0.6)), tf(x, y + b, s * ease.outBack(clamp(k, 0, 1))));
}
// little floating hearts rising (frame or world space)
function heartsRise(t, x, y, n = 5, s = 1, seed = 0, spread = 160) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const u = mod(t * 0.55 + i / n + hash(seed + i) * 0.3, 1);
    g += fade(heart(x + Math.sin(u * 6 + i + seed) * spread * 0.4 + (hash(i * 3 + seed) - 0.5) * spread, y - u * 360 * s, (18 + 10 * hash(i + seed)) * s * (0.6 + 0.4 * Math.sin(u * Math.PI)), '#FF5A7A', 4 * s), 1 - u * u);
  }
  return g;
}
// a soft spotlight / glow blob (stacked translucent ellipses)
function glowBlob(x, y, rx, ry, col, op) {
  if (op <= 0) return '';
  return S.ellipse(x, y, rx, ry, { fill: col, opacity: f(op * 0.5) }) + S.ellipse(x, y, rx * 0.7, ry * 0.7, { fill: col, opacity: f(op * 0.6) }) + S.ellipse(x, y, rx * 0.42, ry * 0.42, { fill: col, opacity: f(op * 0.7) });
}
// a single tear drop (frame space)
const tear = (x, y, r) => (r > 0.5 ? S.path(`M${f(x)} ${f(y - r * 1.6)} Q${f(x + r)} ${f(y - r * 0.2)} ${f(x)} ${f(y + r)} Q${f(x - r)} ${f(y - r * 0.2)} ${f(x)} ${f(y - r * 1.6)} Z`, ol('#8FD8FF', Math.max(2, r * 0.25))) + S.circle(x - r * 0.3, y - r * 0.1, r * 0.25, { fill: '#FFFFFF' }) : '');

const DEFS = `<defs>` +
  `<linearGradient id="s1SkyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1030"/><stop offset="0.55" stop-color="#1C2468"/><stop offset="1" stop-color="#3A2F86"/></linearGradient>` +
  `<linearGradient id="s1SkyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EC0EA"/><stop offset="0.6" stop-color="#CFE3F2"/><stop offset="1" stop-color="#F4F1EA"/></linearGradient>` +
  `<linearGradient id="s1SkyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="0.6" stop-color="#26304A"/><stop offset="1" stop-color="#36425C"/></linearGradient>` +
  `<linearGradient id="s1SkyW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1440"/><stop offset="0.55" stop-color="#4A2A5E"/><stop offset="1" stop-color="#8A4A5A"/></linearGradient>` +
  `</defs>`;

module.exports = {
  LINE, FW, FH, tf, stroked, pop, sc, fade, mod, star4, twinkle, boing, shakeOf, camLerp, camPath, whip, flash, zoomLines, raysAt, heart, heartD,
  NEAR, cam3, csp, P3, poly3, groundEll, tiltAt, BASE, SCA_G, PAL, skyBase, floorBase, backFence, sideWall, cylinder, pedItem, plaque, crate, CRATE_TOP,
  tf2, lay, toF2, ST2, streetSky, streetFar, streetBase, streetGround, streetLamp, trashBin, freeSign, rainFx, splashes,
  TB, tinyBase, homePedestal, pricelessSign, blanket, blanketBack, blanketFront,
  glove, gloveAng, beam, sackBack, sackFront, marker, secretScribble, spaghettiWrap, brokenHeart, nightPlaque, alertPop, questionCard, downArrow, heartsRise, glowBlob, tear,
  DEFS,
};
