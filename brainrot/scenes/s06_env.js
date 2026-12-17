// Private helpers for SC 06 (the heists) and SC 07 (the trade): transitions (whip, smash, zoom lines, letterbox, streaks,
// TV switch), camera helpers, clipping, the costume hacks (Chase with an empty pizza hand, Chase with a moustache he can turn
// round), and the props these two scenes draw themselves: the base force-field dome, the RULES card, a window-cleaner's
// ladder, the trampoline trap, the fishing line + hook, pizza smell lines, the CCTV grid on the hero's monitor, purchase tags,
// red sleepless eyes, the jelly pointer, the R6 pointing hand, the memory polaroid and the GIANT cracked "L".
'use strict';

const K = require('./kit');
const B = require('./brkit');
const ST = require('./sets_town');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const { S, f, clamp, lerp, ease, seg, hash, ol, ln, T, TF } = K;

const LINE = '#151515';
const W = 1920, HH = 1080;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const TS = (txt, x, y, size, fill, extra = {}) => T(txt, x, y, size, fill, { stroke: LINE, 'stroke-width': size * 0.16, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const TFS = (txt, x, y, size, fill, extra = {}) => TF(txt, x, y, size, fill, { stroke: LINE, 'stroke-width': size * 0.16, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const scl = (inner, x, y, k) => (k <= 0.001 ? '' : Math.abs(k - 1) < 1e-4 ? inner : S.g(inner, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`));
const fade = (inner, op) => (op <= 0.003 ? '' : op >= 0.997 ? inner : S.g(inner, null, { opacity: f(op) }));
function shakeAll(cam, t, list) {
  const c = { ...cam };
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); c.sx = (c.sx || 0) + s.sx; c.sy = (c.sy || 0) + s.sy; }
  return c;
}
// squash/stretch impulse after t0 -> { sx, sy }
function boing(t, t0, amp = 0.25, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return { sx: 1, sy: 1 };
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}
const camAt = ST.camAt;
const toScr = (cam, x, y, k = 1) => { const p = ST.toScreen(cam, x, y, k); return { x: p[0], y: p[1], z: p[2] }; };
// camera keys helper with absolute times
const camKeys = K.camKeys;

// ---------------------------------------------------------------- transitions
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
    const a = (i / n) * Math.PI * 2 + hash(i * 3.1) * 0.2, r0 = r0b + hash(i + Math.floor(t * 12)) * 160, r1 = r0 + 900;
    const w = 10 + hash(i * 1.7) * 14;
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay * w, ny = ax * w;
    d += `M${f(cx + ax * r0)} ${f(cy + ay * r0)}L${f(cx + ax * r1 + nx)} ${f(cy + ay * r1 + ny)}L${f(cx + ax * r1 - nx)} ${f(cy + ay * r1 - ny)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.75 * k) });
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
const dim = (k, col = '#120C24') => (k > 0 ? S.rect(-20, -20, W + 40, HH + 40, 0, { fill: col, opacity: f(clamp(k, 0, 1)) }) : '');
// old-TV switch: the picture squeezes to a white line, then a dot (k 0..1 = off); on = reverse
function tvSwitch(inner, k) {
  if (k <= 0) return inner;
  if (k >= 1) return S.rect(0, 0, W, HH, 0, { fill: '#05060A' });
  const sy = k < 0.6 ? lerp(1, 0.012, ease.in(k / 0.6)) : 0.012, sx = k < 0.6 ? 1 : lerp(1, 0.004, ease.in((k - 0.6) / 0.4));
  return S.rect(0, 0, W, HH, 0, { fill: '#05060A' }) + S.g(inner + S.rect(0, 0, W, HH, 0, { fill: '#FFFFFF', opacity: f(0.9 * seg(k, 0.2, 0.6)) }), `translate(960 540) scale(${f(sx)} ${f(sy)}) translate(-960 -540)`);
}
// colour wash (night-vision green, monitor blue, sad grey)
const wash = (k, col, a = 0.3) => (k > 0 ? S.rect(-20, -20, W + 40, HH + 40, 0, { fill: col, opacity: f(a * clamp(k, 0, 1)) }) : '');

// ---------------------------------------------------------------- clipping + costume hacks
function clipRect(svg, x, y, w, h) {
  if (!svg) return '';
  const id = S.uid('s6c');
  return S.clipDef(id, S.rect(x, y, w, h, 0)) + S.g(svg, null, { 'clip-path': `url(#${id})` });
}
// temporarily swap obj[key] while fn draws (synchronous; restored even on throw)
function patched(obj, key, val, fn) { const had = Object.prototype.hasOwnProperty.call(obj, key), old = obj[key]; if (val === undefined) delete obj[key]; else obj[key] = val; try { return fn(); } finally { if (had) obj[key] = old; else delete obj[key]; } }
// Chase in the pizza disguise but with EMPTY hands (the fridge ate the box)
const chaseNoBox = (draw) => patched(X, 'pizzaBox', () => '', draw);
// Chase the plumber WITHOUT his built-in upside-down moustache (we draw our own: X.fakeMustache at stachePos)
const chaseNoStache = (draw) => patched(CAST.D.chasePlumber.style.acc, 'fakeStache8', undefined, draw);
const stachePos = (pose) => CAST.toScreen('chase', pose, [(pose.turn || 0) * 40, -642]);

// ---------------------------------------------------------------- props
// the game's base FORCE FIELD dome over the house: (cx, base) bottom centre, rx/ry radii, k rises it 0..1, hex shimmer
function forceDome(cx, base, rx, ry, k, t, col = '#FF5FA8') {
  if (k <= 0) return '';
  const h = ry * ease.out(clamp(k, 0, 1));
  const d = `M${f(cx - rx)} ${f(base)} A${f(rx)} ${f(Math.max(1, h))} 0 0 1 ${f(cx + rx)} ${f(base)} Z`;
  const id = S.uid('s6d');
  let o = S.path(d, { fill: col, opacity: f(0.16 + 0.04 * Math.sin(t * 5)) });
  // hex net (cheap: rows of hexagon outlines) clipped to the dome
  let hx = '';
  const r = 46, dx = r * 1.732, dy = r * 1.5;
  for (let row = 0; row < Math.ceil(ry / dy) + 1; row++) {
    const y = base - row * dy;
    for (let c = -Math.ceil(rx / dx) - 1; c <= Math.ceil(rx / dx) + 1; c++) {
      const x = cx + c * dx + (row % 2 ? dx / 2 : 0);
      let p = '';
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; p += `${i ? 'L' : 'M'}${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)}`; }
      hx += p + 'Z';
    }
  }
  o += S.clipDef(id, S.path(d)) + S.g(S.path(hx, ln(3, '#FFFFFF', 0.35 + 0.15 * Math.sin(t * 3))), null, { 'clip-path': `url(#${id})` });
  // rim + scan band
  o += S.path(`M${f(cx - rx)} ${f(base)} A${f(rx)} ${f(Math.max(1, h))} 0 0 1 ${f(cx + rx)} ${f(base)}`, ln(14, col, 0.55)) + S.path(`M${f(cx - rx)} ${f(base)} A${f(rx)} ${f(Math.max(1, h))} 0 0 1 ${f(cx + rx)} ${f(base)}`, ln(5, '#FFFFFF', 0.85));
  if (k < 1) { const sy = base - h; o += S.ellipse(cx, sy + 6, rx * 0.25 * (1 - k) + 40, 12, { fill: '#FFFFFF', opacity: f(0.7 * (1 - k)) }); }
  return o;
}
// the RULES card ("BRAINROT BASE · RULES"): lines [{ text, k, icon }] reveal one by one
function rulesCard(o = {}) {
  const { x = 1500, y = 300, s = 1, t = 0, lines = [] } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const w = 640, h = 110 + lines.length * 78;
  let g = B.jelly(-w / 2, -h / 2, w, h, 40, B.P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 14 });
  g += S.g(B.jelly(-200, -32, 400, 64, 30, B.P.pink, { lip: 8 }) + B.chunky('GAME RULES', 0, 20, 44, '#FFFFFF'), tf(0, -h / 2 - 4, 1, -2));
  lines.forEach((l, i) => {
    const lk = clamp(l.k ?? 1, 0, 1);
    if (lk <= 0) return;
    const yy = -h / 2 + 96 + i * 78;
    const row = S.rect(-w / 2 + 34, -30, w - 68, 60, 22, { fill: '#1B1030', opacity: 0.55 }) +
      S.circle(-w / 2 + 70, 0, 22, ol(l.col || B.P.lime, 5)) + TF(String(i + 1), -w / 2 + 70, 10, 28, LINE) +
      TF(l.text, -w / 2 + 108, 12, 34, '#FFFFFF', { 'text-anchor': 'start', stroke: LINE, 'stroke-width': 6, 'paint-order': 'stroke' });
    g += S.g(row, `translate(${f(lerp(-60, 0, ease.outBack(lk)))} ${f(yy)})`, { opacity: f(seg(lk, 0, 0.4)) });
  });
  return S.g(g, tf(x + 300 * (1 - ease.outBack(k)), y - out * 40, s * (1 - out * 0.15), 3 * (1 - k)), out > 0 ? { opacity: f(1 - out) } : null);
}
// aluminium ladder from (x, yTop) to the ground (yBot), leaning by `lean` px at the top
function ladder(x, yTop, yBot, s = 1, lean = 30) {
  const w = 110 * s, n = Math.max(3, Math.round((yBot - yTop) / (70 * s)));
  const xl0 = x - w / 2 - lean, xr0 = x + w / 2 - lean, xl1 = x - w / 2, xr1 = x + w / 2;
  let rungs = '';
  for (let i = 1; i < n; i++) { const u = i / n, y = lerp(yBot, yTop, u); rungs += `M${f(lerp(xl1, xl0, u))} ${f(y)} L${f(lerp(xr1, xr0, u))} ${f(y)} `; }
  return S.path(rungs, ln(10 * s, LINE)) + S.path(rungs, ln(5 * s, '#C9D2DE')) +
    S.path(`M${f(xl1)} ${f(yBot)} L${f(xl0)} ${f(yTop)} M${f(xr1)} ${f(yBot)} L${f(xr0)} ${f(yTop)}`, ln(18 * s, LINE)) +
    S.path(`M${f(xl1)} ${f(yBot)} L${f(xl0)} ${f(yTop)} M${f(xr1)} ${f(yBot)} L${f(xr0)} ${f(yTop)}`, ln(10 * s, '#E6ECF4'));
}
// trampoline (x, y = ground centre), squash 0..1 dips the mat
function trampoline(x, y, s = 1, squash = 0) {
  const rx = 260, top = -120, dip = 70 * squash;
  let g = '';
  for (const lx of [-200, -80, 80, 200]) g += S.path(`M${lx} ${top} L${lx * 1.05} 0`, ln(12, LINE)) + S.path(`M${lx} ${top} L${lx * 1.05} 0`, ln(6, '#6A6F80'));
  g += S.ellipse(0, top, rx, 52, ol('#2E6BE6', 7));
  g += S.path(`M${-rx + 30} ${top} Q0 ${top + 34 + dip * 1.4} ${rx - 30} ${top} Q0 ${top - 26 + dip} ${-rx + 30} ${top} Z`, ol('#1B1E2B', 4));
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g += S.path(`M${f(Math.cos(a) * (rx - 12))} ${f(top + Math.sin(a) * 44)} L${f(Math.cos(a) * (rx - 34))} ${f(top + Math.sin(a) * 30)}`, ln(4, '#FFD21F')); }
  g += S.path(`M${-rx} ${top} A${rx} 52 0 0 0 ${rx} ${top}`, ln(14, '#E8453C')) + S.path(`M${-rx} ${top} A${rx} 52 0 0 0 ${rx} ${top}`, ln(5, '#FF8F8F'));
  return S.g(g, tf(x, y, s));
}
// fishing line from (x0, y0) to the hook at (x1, y1) + a J hook
function hookLine(x0, y0, x1, y1, s = 1, sag = 0.15) {
  const mx = (x0 + x1) / 2 + (y1 - y0) * sag * 0.2, my = (y0 + y1) / 2 + Math.abs(x1 - x0) * sag;
  return S.path(`M${f(x0)} ${f(y0)} Q${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}`, ln(3.5 * s, '#F4F6FA', 0.95)) +
    S.g(S.path('M0 0 L0 26 Q0 46 -16 46 Q-30 46 -30 32 L-24 26', ln(10, LINE)) + S.path('M0 0 L0 26 Q0 46 -16 46 Q-30 46 -30 32 L-24 26', ln(5, '#C9D0DC')) + S.circle(0, -4, 6, ol('#C9D0DC', 3)), tf(x1, y1, s));
}
// wavy pizza smell lines drifting from (x, y) toward dir (-1 left), k = strength
function smellLines(x, y, t, k, dir = -1, s = 1) {
  if (k <= 0) return '';
  let o = '';
  for (let i = 0; i < 4; i++) {
    const u = ((t * 0.7 + i * 0.25) % 1);
    const x0 = x + dir * u * 380 * s, y0 = y - 40 * s - u * 60 * s + i * 22 * s;
    let d = `M${f(x0)} ${f(y0)}`;
    for (let j = 1; j <= 6; j++) d += ` Q${f(x0 + dir * (j - 0.5) * 40 * s)} ${f(y0 + (j % 2 ? -18 : 18) * s)} ${f(x0 + dir * j * 40 * s)} ${f(y0)}`;
    o += S.path(d, ln(9 * s, '#FFE7A8', 0.75 * k * Math.sin(u * Math.PI))) + S.path(d, ln(4 * s, '#FFFFFF', 0.8 * k * Math.sin(u * Math.PI)));
  }
  return o;
}
// the 2×2 CCTV grid for the hero's monitor: fn(w, h) centred on (0, 0)
function cctvGrid(t, opts = {}) {
  return (w, h) => {
    const cw = w / 2, ch = h / 2;
    let o = S.rect(-w / 2, -h / 2, w, h, 0, { fill: '#04130A' });
    const cams = ['FRONT DOOR', 'WINDOW', 'HALL', 'YARD'];
    cams.forEach((nm, i) => {
      const x = -w / 2 + (i % 2) * cw, y = -h / 2 + Math.floor(i / 2) * ch;
      let p = S.rect(x + 3, y + 3, cw - 6, ch - 6, 3, { fill: '#0B2A16' });
      const gx = x + cw / 2, gy = y + ch / 2;
      if (i === 0) p += S.rect(gx - 22, gy - 34, 44, 66, 3, { fill: 'none', stroke: '#5BFF8E', 'stroke-width': 3 }) + S.rect(gx - 32, gy - 52, 64, 12, 6, { fill: '#5BFF8E', opacity: 0.8 });
      if (i === 1) p += S.rect(gx - 34, gy - 30, 68, 58, 2, { fill: 'none', stroke: '#5BFF8E', 'stroke-width': 3 }) + S.path(`M${gx} ${gy - 30}V${gy + 28}M${gx - 34} ${gy}H${gx + 34}`, ln(2, '#5BFF8E'));
      if (i === 2) { for (let k = 0; k < 4; k++) p += S.path(`M${gx - 50} ${gy - 30 + k * 18} L${gx + 50} ${gy - 30 + ((k + 1) % 4) * 18}`, ln(2, '#3DFF7A', 0.9)); }
      if (i === 3) p += S.ellipse(gx, gy + 20, 46, 10, { fill: 'none', stroke: '#5BFF8E', 'stroke-width': 3 }) + S.path(`M${gx - 60} ${gy + 34}H${gx + 60}`, ln(2, '#5BFF8E', 0.6));
      // scanline + label + REC
      const sl = y + ((t * 40 + i * 30) % ch);
      p += S.rect(x + 3, sl, cw - 6, 4, 0, { fill: '#5BFF8E', opacity: 0.18 });
      p += TF(`CAM ${i + 1}`, x + 10, y + 20, 14, '#5BFF8E', { 'text-anchor': 'start' }) + TF(nm, x + cw - 10, y + ch - 10, 11, '#5BFF8E', { 'text-anchor': 'end' });
      if (Math.floor(t * 2 + i) % 2 === 0) p += S.circle(x + cw - 16, y + 15, 5, { fill: '#FF3B4E' });
      o += p;
    });
    o += S.path(`M0 ${-h / 2}V${h / 2}M${-w / 2} 0H${w / 2}`, ln(4, '#000000'));
    if (opts.alert) o += S.rect(-w / 2, -h / 2, w, h, 0, { fill: '#FF2E4D', opacity: f(0.3 * (0.5 + 0.5 * Math.sin(t * 10))) });
    return o;
  };
}
// purchase tag: "LASER GRID" + "−$50,000" + a BOUGHT! stamp (k pop, out leave)
function buyTag(o = {}) {
  const { x = 960, y = 200, t = 0, s = 1, name = 'LASER GRID', price = 50000, col = B.P.pink } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const w = 560, h = 150;
  let g = B.jelly(-w / 2, -h / 2, w, h, 38, col, { lip: 12, stripe: true });
  g += B.chunky(name, 0, -8, 52, '#FFFFFF');
  g += S.g(B.jelly(-130, -24, 260, 48, 22, '#E8453C', { lip: 6 }) + TF('−' + B.money(price), 0, 12, 34, '#FFFFFF', { stroke: LINE, 'stroke-width': 6, 'paint-order': 'stroke' }), tf(0, 58));
  const sk = seg(k, 0.45, 0.8);
  if (sk > 0) g += S.g(S.rect(-110, -34, 220, 68, 10, { fill: '#FFFFFF', stroke: '#2FBF4F', 'stroke-width': 9 }) + B.chunky('BOUGHT!', 0, 18, 46, '#2FBF4F', { drop: 0 }), tf(250, -100, lerp(2.2, 1, ease.outBack(sk)), -14), { opacity: f(seg(sk, 0, 0.3)) });
  return S.g(g, tf(x, y - out * 50, s * ease.outBack(k) * (1 - 0.2 * out), -3), out > 0 ? { opacity: f(1 - out) } : null);
}
// red sleepless veins over a front-view face: eye centres (screen) + scale
function veins(ex, ey, s, k = 1, t = 0) {
  if (k <= 0) return '';
  let d = '';
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = (sx < 0 ? Math.PI : 0) + (i - 1) * 0.6 + 0.08 * Math.sin(t * 3 + i);
      const r0 = 30 * s, r1 = 52 * s;
      const x0 = ex + sx * 64 * s + Math.cos(a) * r0, y0 = ey + Math.sin(a) * r0 * 1.2;
      const x1 = ex + sx * 64 * s + Math.cos(a) * r1, y1 = ey + Math.sin(a) * r1 * 1.2;
      d += `M${f(x1)} ${f(y1)} Q${f((x0 + x1) / 2 + 6 * s)} ${f((y0 + y1) / 2 - 6 * s)} ${f(x0)} ${f(y0)} `;
    }
  }
  return S.path(d, ln(3.4 * s, '#E8243C', 0.85 * k));
}
// jelly arrow pointer bobbing above (x, y)
function pointer(x, y, t, k = 1, col = B.P.lemon, s = 1) {
  if (k <= 0) return '';
  const b = 12 * Math.sin(t * 7);
  const g = S.path('M-34 -120 L34 -120 L34 -50 L70 -50 L0 10 L-70 -50 L-34 -50 Z', ol(col, 8)) + S.path('M-20 -108 L-20 -60', ln(8, '#FFFFFF', 0.6));
  return S.g(g, tf(x, y - 20 + b, s * ease.outBack(clamp(k, 0, 1))));
}
// an R6 pointing hand + sleeve coming from (x0, y0) to the fingertip (x1, y1); col = sleeve colour
function pointHand(x0, y0, x1, y1, s = 1, col = '#E8453C') {
  const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, len = Math.hypot(x1 - x0, y1 - y0);
  let g = S.rect(0, -58, Math.max(0, len - 150), 116, 14, ol(col, 8)) + S.rect(0, -58, Math.max(0, len - 150), 30, 10, { fill: '#FFFFFF', opacity: 0.15 });
  g += S.rect(len - 170, -62, 40, 124, 10, ol('#FFE14D', 7));
  g += S.rect(len - 136, -50, 96, 100, 18, ol('#FFFFFF', 8)) + S.rect(len - 60, -22, 70, 34, 16, ol('#FFFFFF', 7)) + S.path(`M${f(len - 110)} 20 L${f(len - 60)} 20`, ln(5, '#C9CED8'));
  return S.g(g, `translate(${f(x0)} ${f(y0)}) rotate(${f(a)}) scale(${f(s)})`);
}
// a memory polaroid (screen space): inner svg authored in a 520×420 box at (0,0); k pop-in, tilt
function polaroid(inner, x, y, s, rot, k = 1, cap = '') {
  if (k <= 0) return '';
  const id = S.uid('s6p');
  let g = S.rect(-300 + 12, -270 + 16, 600, 600, 10, { fill: '#000', opacity: 0.25 }) + S.rect(-300, -270, 600, 600, 10, ol('#FFFDF6', 7));
  g += S.clipDef(id, S.rect(-260, -230, 520, 420, 4)) + S.g(S.g(inner, 'translate(-260 -230)'), null, { 'clip-path': `url(#${id})` });
  g += S.rect(-260, -230, 520, 420, 4, { fill: '#FFC98A', opacity: 0.12 }) + S.rect(-260, -230, 520, 420, 4, { fill: 'none', stroke: LINE, 'stroke-width': 4 });
  if (cap) g += TF(cap, 0, 268, 40, '#5A4A3A', { 'font-family': 'Fredoka, sans-serif' });
  g += S.rect(-70, -292, 140, 44, 6, { fill: '#FFF2A8', opacity: 0.85, transform: 'rotate(-4)' });
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), rot));
}
// the GIANT cracked red "L" block (bottom centre at x, y; h tall)
function bigL(x, y, h, crack = 1, t = 0) {
  const u = h / 600;
  const front = 'M-200 -600 L-40 -600 L-40 -150 L230 -150 L230 0 L-200 0 Z';
  const side = 'M-40 -600 L0 -640 L0 -190 L270 -190 L270 -40 L230 0 L230 -150 L-40 -150 Z';
  const top = 'M-200 -600 L-160 -640 L0 -640 L-40 -600 Z M230 -150 L270 -190 L270 -40 L230 0 Z';
  let g = S.path(side, ol('#A8122E', 8)) + S.path(top, ol('#FF6B83', 8)) + S.path(front, ol('#E8243C', 10));
  g += S.path('M-170 -560 L-170 -190', ln(14, '#FFFFFF', 0.35));
  if (crack > 0) g += S.path('M-110 -600 L-80 -470 L-140 -380 L-90 -260 L-120 -150 M-40 -330 L-90 -300 M60 -150 L40 -90 L90 -40 L70 0', ln(7, '#5A0816', clamp(crack, 0, 1)));
  return S.g(g, tf(x, y, u));
}
// ground impact: a flattened shockwave ring + flying specks; k 0..1 over ~0.5 s, w = ring width
function impact(x, y, k, w = 300, col = '#FFFFFF') {
  if (k <= 0 || k >= 1) return '';
  const u = ease.out(k);
  let o = S.ellipse(x, y, w * (0.3 + 0.9 * u), w * 0.12 * (0.3 + 0.9 * u), { fill: 'none', stroke: col, 'stroke-width': f(14 * (1 - k)), opacity: f(0.9 * (1 - k)) });
  let d = '';
  for (let i = 0; i < 10; i++) { const a = Math.PI + (i / 9) * Math.PI, r = w * 0.6 * u * (0.6 + 0.5 * hash(i * 3.3)); const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.55 + 300 * k * k; d += `M${f(px - 7)} ${f(py)}l7 -7l7 7l-7 7Z`; }
  return o + S.path(d, { fill: col, stroke: LINE, 'stroke-width': 3, opacity: f(1 - k) });
}
// a small speech/chat bubble with text (screen space)
function bubble(x, y, txt, k, col = '#FFFFFF', fg = LINE, size = 44, tail = 1) {
  if (k <= 0) return '';
  const w = B.textW ? B.textW(txt, size, 'L') + 50 : txt.length * size * 0.6 + 50;
  const g = S.rect(-w / 2, -size * 0.9, w, size * 1.6, size * 0.5, ol(col, 6)) + S.path(`M${f(-14 * tail)} ${f(size * 0.7)} L${f(-30 * tail)} ${f(size * 1.3)} L${f(10 * tail)} ${f(size * 0.7)} Z`, ol(col, 6)) + S.rect(-w / 2 + 6, -size * 0.9 + 6, w - 12, size * 0.6, size * 0.3, { fill: '#FFFFFF', opacity: 0.25 }) + T(txt, 0, size * 0.25, size, fg);
  return S.g(g, tf(x, y, ease.outBack(clamp(k, 0, 1))));
}

module.exports = {
  LINE, tf, TS, TFS, pop, scl, fade, shakeAll, boing, camAt, toScr, camKeys, whip, smash, flashCol, zoomLines, streaks, letterbox, dim, tvSwitch, wash,
  clipRect, patched, chaseNoBox, chaseNoStache, stachePos, forceDome, rulesCard, ladder, trampoline, hookLine, smellLines, cctvGrid, buyTag, veins, pointer,
  pointHand, polaroid, bigL, bubble, impact,
};
