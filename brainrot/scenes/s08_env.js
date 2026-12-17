// Private helpers for SC 08 (the SECRET): transitions (whip, smash, zoom lines, colour flashes, lightning), the camera helpers,
// the spaghetti dragon ERUPTING out of the house roof (a custom spine growing along a path out of the roof hole, clipped at
// the hole), flying roof debris, the house "hum" rings, the red ✗ stamp, the memory bubble ("JUST ONE MORE!"), the anchor's
// napkin + fork, a small roof hole for the far house in the street set, the news-studio screen picture.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const ST = require('./sets_town');
const { S, f, clamp, lerp, ease, seg, hash, ol, ln, T, TF } = K;

const LINE = '#151515';
const W = 1920, HH = 1080;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const TS = (txt, x, y, size, fill, extra = {}) => T(txt, x, y, size, fill, { stroke: LINE, 'stroke-width': size * 0.16, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const sc = (inner, x, y, k) => (k <= 0.001 ? '' : Math.abs(k - 1) < 1e-4 ? inner : S.g(inner, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`));
const fade = (inner, op) => (op <= 0.003 ? '' : op >= 0.997 ? inner : S.g(inner, null, { opacity: f(op) }));
function shakeAll(cam, t, list) {
  const c = { ...cam };
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); c.sx = (c.sx || 0) + s.sx; c.sy = (c.sy || 0) + s.sy; }
  return c;
}
// a continuous low rumble (the house humming): small jitter on the camera
function hum(cam, t, amp) {
  if (amp <= 0) return cam;
  return { ...cam, sx: (cam.sx || 0) + amp * Math.sin(t * 71) * 0.7 + amp * 0.5 * Math.sin(t * 113), sy: (cam.sy || 0) + amp * Math.cos(t * 89) * 0.6 };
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

// ---------------------------------------------------------------- transitions / overlays (screen space)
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
  return S.rect(0, 0, W, HH, 0, { fill: '#FFFFFF', opacity: f(0.5 * k) }) + S.path(p, { fill: '#FFFFFF', opacity: f(0.85 * k) });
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
  return S.path(d, { fill: col, opacity: f(0.75 * k) });
}
const letterbox = (k, h = 90) => (k > 0 ? S.rect(-10, -10, W + 20, 10 + h * k, 0, { fill: '#05070C' }) + S.rect(-10, HH - h * k, W + 20, h * k + 10, 0, { fill: '#05070C' }) : '');
const dim = (k, col = '#120C24') => (k > 0 ? S.rect(-10, -10, W + 20, HH + 20, 0, { fill: col, opacity: f(clamp(k, 0, 1)) }) : '');
// a forked lightning bolt + sky flash (screen space); age = t - strike
function lightning(age, x, y0, y1, seed = 1, k = 1) {
  if (age < 0 || age > 0.42) return '';
  const on = age < 0.07 || (age > 0.13 && age < 0.2);
  let o = S.rect(-10, -10, W + 20, HH + 20, 0, { fill: '#E9DDFF', opacity: f((on ? 0.34 : 0.1) * k * (1 - age / 0.42)) });
  if (!on) return o;
  let d = `M${f(x)} ${f(y0)}`, px = x, py = y0;
  const n = 9;
  let br = '';
  for (let i = 1; i <= n; i++) {
    py = lerp(y0, y1, i / n); px += (hash(i * 7.3 + seed) - 0.5) * 120;
    d += `L${f(px)} ${f(py)}`;
    if (i === 3 || i === 6) br += `M${f(px)} ${f(py)}l${f((hash(i + seed) - 0.3) * 160)} ${f(90 + 60 * hash(i * 2 + seed))}l${f((hash(i * 4 + seed) - 0.5) * 60)} 70`;
  }
  o += S.path(d + br, ln(26, '#B98CFF', 0.5 * k)) + S.path(d + br, ln(10, '#FFFFFF', k));
  return o;
}
// coloured radial "light rays" behind something (cheap: one path)
function raysAt(x, y, r, n, rot, col, op) {
  return op > 0 ? S.path(B.raysD(n, r, rot), { fill: col, opacity: f(op), transform: `translate(${f(x)} ${f(y)})` }) : '';
}

// ---------------------------------------------------------------- the dragon erupting out of the roof (houseExterior)
// the exterior roof hole: heroHouse local (-30, -680) at house (960, 790) s .72
const HOLE = { x: 938.4, y: 300.4, rx: 158, ry: 86 };
const DS = 0.28;                                 // the dragon's scale in the exterior shots of the eruption
// the curve it rises along (local units, from below the hole up and over to the left — the head ends high over the roof)
const EPATH = [[0, 900], [0, 0], [-30, -700], [-200, -1420], [-560, -1980], [-1080, -2280], [-1640, -2320]];
const ECUM = (() => { const c = [0]; for (let i = 1; i < EPATH.length; i++) c.push(c[i - 1] + Math.hypot(EPATH[i][0] - EPATH[i - 1][0], EPATH[i][1] - EPATH[i - 1][1])); return c; })();
const ETOT = ECUM[ECUM.length - 1], E0 = ECUM[1];
function epAt(v) {
  v = clamp(v, 0, ETOT);
  let j = 0;
  while (j < ECUM.length - 2 && ECUM[j + 1] < v) j++;
  const u = (v - ECUM[j]) / Math.max(1e-6, ECUM[j + 1] - ECUM[j]);
  return [lerp(EPATH[j][0], EPATH[j + 1][0], u), lerp(EPATH[j][1], EPATH[j + 1][1], u), EPATH[j + 1][0] - EPATH[j][0], EPATH[j + 1][1] - EPATH[j][1]];
}
// e 0..1 = how far it is out of the hole; rear = head pulled back (roar), sway
function eruptSpine(e, t, o = {}) {
  const vHead = E0 + clamp(e, 0, 1.2) * (ETOT - E0), pts = [];
  const n = 44;
  for (let i = 0; i < n; i++) {
    const v = vHead - (i / (n - 1)) * vHead;
    const p = epAt(v);
    const l = Math.hypot(p[2], p[3]) || 1, nx = -p[3] / l, ny = p[2] / l;
    const out = clamp((v - E0) / 700, 0, 1);
    const wig = (o.wig ?? 110) * Math.sin(v / 900 - t * 2.6) * out;
    let x = p[0] + nx * wig, y = p[1] + ny * wig;
    // the head end rears back/up
    const hk = clamp(1 - i / 10, 0, 1) * (o.rear || 0);
    x += 260 * hk; y -= 300 * hk;
    pts.push([x, y]);
  }
  return pts;
}
// head position (world) of the erupted dragon
function eruptHead(e, t, o = {}) {
  const p = eruptSpine(e, t, o)[0];
  return { x: HOLE.x + p[0] * DS, y: HOLE.y + p[1] * DS };
}
let clipN = 0;
function erupt(t, e, o = {}) {
  if (e <= 0) return '';
  const id = 's08er' + (clipN++);
  const wingK = clamp((e - 0.25) / 0.5, 0, 1);
  const d = BR.spaghettone({ x: HOLE.x, y: HOLE.y, s: DS, t, pose: 'fly', spine: eruptSpine(e, t, o), face: o.face || 'roar', breath: o.breath || 0, jaw: o.jaw, wings: wingK > 0.02, wingScale: 1.75 * ease.outBack(wingK) + 0.01, eyeGlow: o.eyeGlow });
  return `<clipPath id="${id}"><rect x="-6000" y="-6000" width="14000" height="${f(6000 + HOLE.y + 10)}"/></clipPath>` + S.g(d, null, { 'clip-path': `url(#${id})` }) + holeLip(t);
}
// the near lip of the roof hole drawn over the dragon's root: broken shingles + a splintered rafter + dust
function holeLip(t) {
  const { x, y, rx, ry } = HOLE;
  let d = `M${f(x - rx * 0.95)} ${f(y + 4)}`;
  for (let i = 0; i <= 10; i++) { const u = i / 10, a = Math.PI - u * Math.PI; d += `L${f(x + Math.cos(a) * rx * (0.92 + 0.12 * hash(i * 3.1)))} ${f(y + Math.sin(a) * ry * 0.45 + (i % 2 ? -10 : 6))}`; }
  d += `L${f(x + rx * 1.05)} ${f(y + ry * 0.9)}L${f(x - rx * 1.05)} ${f(y + ry * 0.9)}Z`;
  let o = S.path(d, { fill: '#3E2F6E', stroke: LINE, 'stroke-width': 5, 'stroke-linejoin': 'round' });
  o += S.path(`M${f(x - rx * 0.7)} ${f(y + 8)}l40 -18l24 26M${f(x + rx * 0.2)} ${f(y + 12)}l30 -22l20 30`, ln(5, '#5E4C92'));
  o += S.path(`M${f(x - rx * 0.8)} ${f(y - 6)}L${f(x - rx * 0.1)} ${f(y + 24)}`, ln(14)) + S.path(`M${f(x - rx * 0.8)} ${f(y - 6)}L${f(x - rx * 0.1)} ${f(y + 24)}`, ln(8, '#B07A48'));
  return o;
}
// shingles + planks + dust bursting out of (x, y) (world), age = seconds since the burst
function roofDebris(x, y, age, n = 26, s = 1, seed = 1) {
  if (age < 0 || age > 2.4) return '';
  let o = '', dust = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (hash(i * 3.3 + seed) - 0.5) * 2.6, v = (500 + 900 * hash(i * 1.9 + seed)) * s;
    const px = x + Math.cos(a) * v * age, py = y + Math.sin(a) * v * age + 0.5 * 1800 * s * age * age;
    const r = (hash(i * 5.7 + seed) * 720 + age * 900 * (hash(i) - 0.5)) % 360;
    const w = (18 + 22 * hash(i * 2.1 + seed)) * s, h = w * 0.55;
    const col = i % 5 === 0 ? '#B07A48' : i % 3 === 0 ? '#3A2E63' : '#5E4C92';
    o += S.rect(-w / 2, -h / 2, i % 5 === 0 ? w * 2.2 : w, h, 3, { ...ol(col, 4 * s), transform: `translate(${f(px)} ${f(py)}) rotate(${f(r)})` });
  }
  const dk = 1 - seg(age, 0.3, 2.4);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42, d = (90 + 160 * ease.out(seg(age, 0, 1.2))) * s; dust += S.circle(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, (40 + 30 * hash(i + seed)) * s * (0.6 + age), { fill: '#B9A6D8' }); }
  return S.g(dust, null, { opacity: f(0.5 * dk) }) + o;
}
// vibration rings around a humming object (world or screen)
function humRings(x, y, t, k, r0 = 60, col = '#FF5A7A') {
  if (k <= 0) return '';
  let o = '';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 1.8 + i / 3) % 1, r = r0 + ph * r0 * 2.2;
    o += S.path(`M${f(x - r)} ${f(y)}a${f(r)} ${f(r * 0.6)} 0 0 1 ${f(r * 2)} 0`, ln(6 * (1 - ph) + 2, col, 0.7 * k * (1 - ph)));
  }
  return o;
}
// falling plaster / parmesan dust specks (screen or world rect)
function specks(t, x0, x1, y0, y1, n, col = '#FFF7D6', seed = 1, speed = 160, size = 6) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(i * 1.7 + seed)) + 14 * Math.sin(t * 2 + i);
    const y = y0 + (((t * speed * (0.6 + 0.8 * hash(i * 3.1 + seed)) + hash(i * 5.3 + seed) * (y1 - y0)) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
    const r = size * (0.5 + hash(i * 2.9 + seed));
    d += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
  }
  return S.path(d, { fill: col, stroke: '#C9B77A', 'stroke-width': 1.5 });
}

// ---------------------------------------------------------------- UI bits
// the red ✗ slammed over something (centre x, y), k 0..1
function xStamp(x, y, k, s = 1, rot = -8) {
  if (k <= 0) return '';
  const sk = lerp(2.4, 1, ease.out(clamp(k / 0.6, 0, 1)));
  const d = 'M-110 -110 L110 110 M110 -110 L-110 110';
  const g = S.path(d, ln(70, LINE)) + S.path(d, ln(46, '#FF2E4D')) + S.path('M-96 -104 L-20 -28', ln(10, '#FF9AA6', 0.8));
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s * sk)})`, { opacity: f(clamp(k * 3, 0, 1)) });
}
// a ghostly memory speech bubble (screen space): text, k pop-in, out
function memoryBubble(x, y, text, k, o = {}) {
  if (k <= 0 || (o.out || 0) >= 1) return '';
  const size = o.size || 54, w = B.textW(text, size, 'L', 2) + 70, h = size * 1.7;
  const sk = ease.outBack(clamp(k, 0, 1)) * (o.s || 1);
  let g = S.path(`M${f(-w / 2)} ${f(-h / 2 + 30)}Q${f(-w / 2)} ${f(-h / 2)} ${f(-w / 2 + 30)} ${f(-h / 2)}H${f(w / 2 - 30)}Q${f(w / 2)} ${f(-h / 2)} ${f(w / 2)} ${f(-h / 2 + 30)}V${f(h / 2 - 30)}Q${f(w / 2)} ${f(h / 2)} ${f(w / 2 - 30)} ${f(h / 2)}H${f(-w / 2 + 70)}L${f(-w / 2 + 20)} ${f(h / 2 + 46)}L${f(-w / 2 + 44)} ${f(h / 2)}H${f(-w / 2 + 30)}Q${f(-w / 2)} ${f(h / 2)} ${f(-w / 2)} ${f(h / 2 - 30)}Z`, ol(o.fill || '#FFFFFF', 7));
  g += TS(text, 0, size * 0.36, size, o.col || '#FF5FA8');
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(${f(o.rot || 0)}) scale(${f(sk)})`, { opacity: f((o.op ?? 1) * (1 - (o.out || 0))) });
}
// "+1" pops (screen) for the ten more
function plusOne(x, y, age, text = '+1', col = '#FFE14D', size = 64) {
  if (age < 0 || age > 1) return '';
  const k = ease.outBack(seg(age, 0, 0.22)), op = 1 - seg(age, 0.6, 1);
  return S.g(TS(text, 0, 0, size, col), `translate(${f(x)} ${f(y - 80 * ease.out(age))}) scale(${f(k)})`, { opacity: f(op) });
}

// ---------------------------------------------------------------- the anchor's dinner kit (body space, hero units: feet 0,0)
function napkin(k = 1) {
  if (k <= 0) return '';
  const d = 'M-92 -520 L92 -520 L60 -360 L0 -300 L-60 -360 Z';
  return S.g(S.path(d, ol('#FFFFFF', 7)) + S.path('M-70 -500 L70 -500 M-50 -440 L50 -440', ln(4, '#E2533F', 0.7)) + S.path('M-40 -380 L40 -380', ln(4, '#E2533F', 0.7)), `translate(0 -520) scale(${f(ease.outBack(k))}) translate(0 520)`);
}
function forkProp(rot = 0) {
  return S.g(S.rect(-9, -10, 18, 170, 8, ol('#D6DCE4', 5)) + S.path('M-30 -10 V-90 M-10 -10 V-100 M10 -10 V-100 M30 -10 V-90 M-34 -10 Q0 20 34 -10', ln(9, LINE)) + S.path('M-30 -10 V-90 M-10 -10 V-100 M10 -10 V-100 M30 -10 V-90 M-34 -10 Q0 20 34 -10', ln(5, '#D6DCE4')), `rotate(${f(rot)})`);
}
function knifeProp(rot = 0) {
  return S.g(S.rect(-9, -10, 18, 150, 8, ol('#7A4A2A', 5)) + S.path('M-12 -10 L-12 -130 Q14 -110 12 -10 Z', ol('#E6EBF2', 5)), `rotate(${f(rot)})`);
}

// ---------------------------------------------------------------- the street set's far house #27: a roof hole (the dragon came out)
function streetRoofHole(x = 470, y = 236, s = 1) {
  let d = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, rr = 0.75 + 0.35 * hash(i * 3.3); d += `${i ? 'L' : 'M'}${f(x + Math.cos(a) * 46 * s * rr)} ${f(y + Math.sin(a) * 22 * s * rr)}`; }
  return S.path(d + 'Z', { fill: '#2A1A4A', stroke: LINE, 'stroke-width': 4 }) + S.path(`M${f(x - 40 * s)} ${f(y - 6 * s)}L${f(x - 8 * s)} ${f(y + 14 * s)}M${f(x + 34 * s)} ${f(y - 10 * s)}L${f(x + 6 * s)} ${f(y + 8 * s)}`, ln(5, '#B07A48'));
}

// ---------------------------------------------------------------- the studio monitor picture: City Hall at night with the dragon on top (cheap)
function hallPicture(t, w = 640, h = 360) {
  let g = S.rect(0, 0, w, h, 0, { fill: '#1C2A5C' }) + S.circle(w * 0.82, h * 0.2, 34, { fill: '#FFF3C4' });
  g += S.path(`M${w * 0.18} ${h} V${h * 0.7} H${w * 0.82} V${h} Z`, ol('#D9D2BE', 4));
  g += S.path(`M${w * 0.36} ${h * 0.7} Q${w * 0.5} ${h * 0.34} ${w * 0.64} ${h * 0.7} Z`, ol('#5FC7B0', 4)) + S.rect(w * 0.47, h * 0.62, w * 0.06, h * 0.08, 2, ol('#FFF3C4', 3));
  for (let i = 0; i < 6; i++) g += S.rect(w * (0.22 + i * 0.1), h * 0.76, 10, h * 0.24, 2, { fill: '#B8AF98' });
  g += BR.spaghettone({ x: w * 0.5, y: h * 0.46, s: 0.07, t, pose: 'perch', hang: 700, lod: 0 });
  g += S.rect(0, h * 0.9, w, h * 0.1, 0, { fill: '#FFC93C' });
  return g;
}

module.exports = {
  LINE, W, HH, tf, TS, pop, sc, fade, shakeAll, hum, boing, camAt, toScr,
  whip, smash, flashCol, zoomLines, letterbox, dim, lightning, raysAt,
  HOLE, DS, eruptSpine, eruptHead, erupt, holeLip, roofDebris, humRings, specks,
  xStamp, memoryBubble, plusOne, napkin, forkProp, knifeProp, streetRoofHole, hallPicture,
};
