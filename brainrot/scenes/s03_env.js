// SC 03 helpers (private to scenes/s03.js): camera + transition tools, light, and the scene's own little drawings
// (the close-up hand, the backpack, the pig disguise, the homework stamp, the comparison cards, the door light).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const H = require('./sets_house');
const { S, f, clamp, lerp, ease, seg, bump, hash, T, TF } = K;

const LINE = '#151515';
const W = 1920, HH = 1080;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TS = (txt, x, y, size, fill, extra = {}) => T(esc(txt), f(x), f(y), f(size), fill, { stroke: LINE, 'stroke-width': f(size * 0.16), 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const TFS = (txt, x, y, size, fill, extra = {}) => TF(esc(txt), f(x), f(y), f(size), fill, { stroke: LINE, 'stroke-width': f(size * 0.16), 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const ol = (fill, w = 6) => ({ fill, stroke: LINE, 'stroke-width': f(w), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const ln = (w, c = LINE, op) => ({ fill: 'none', stroke: c, 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));

// ---------------------------------------------------------------- camera
const camAt = (wx, wy, zoom = 1, extra = {}) => ({ zoom, x: wx - 960, y: wy - 540, ...extra });
const toScr = (cam, x, y) => H.toScreen(cam, { x, y });
function shakeCam(cam, t, list) {
  const c = { ...cam };
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); c.sx = (c.sx || 0) + s.sx; c.sy = (c.sy || 0) + s.sy; }
  return c;
}
// a camera that eases between two framings (world point + zoom)
function camMove(t, t0, t1, a, b, easing = ease.inOut) {
  const u = easing(seg(t, t0, t1));
  return camAt(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
}
// punch: a quick zoom accent (returns the zoom factor ≥ 1)
const punch = (t, t0, amp = 0.08, dur = 0.35) => 1 + amp * Math.exp(-Math.max(0, t - t0) * 9) * (t >= t0 && t < t0 + dur * 2 ? 1 : 0);

// ---------------------------------------------------------------- transitions / overlays
function clipPoly(d, inner) {
  const id = S.uid('s03p');
  return S.clipDef(id, S.path(d)) + S.g(inner, null, { 'clip-path': `url(#${id})` });
}
function boing(t, t0, amp = 0.2, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return {};
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}
function whip(t, tc, dir = 1, dur = 0.1) {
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
const tint = (col, op) => (op > 0.003 ? S.rect(-20, -20, W + 40, HH + 40, 0, { fill: col, opacity: f(clamp(op, 0, 1)) }) : '');
const fadeIn = (t, t0, dur = 0.25, col = '#000000') => tint(col, 1 - seg(t, t0, t0 + dur));
function edgeDark(op = 0.35, col = '#050816') {
  return S.path(`M-20 -20H${W + 20}V${HH + 20}H-20Z M120 90 Q960 -10 1800 90 Q1990 540 1800 990 Q960 1090 120 990 Q-70 540 120 90Z`, { fill: col, 'fill-rule': 'evenodd', opacity: f(op) });
}
function star4(x, y, r, rot = 0, fill = '#FFFFFF', op = 1) {
  if (r <= 0.5) return '';
  const d = `M0 ${-r}Q${r * 0.16} ${-r * 0.16} ${r} 0Q${r * 0.16} ${r * 0.16} 0 ${r}Q${-r * 0.16} ${r * 0.16} ${-r} 0Q${-r * 0.16} ${-r * 0.16} 0 ${-r}Z`;
  return S.path(d, { fill, opacity: f(op), transform: tf(x, y, 1, rot) });
}
function zoomLines(cx, cy, k, t, col = '#FFFFFF', n = 22, r0 = 380) {
  if (k <= 0.01) return '';
  let p = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i) * 0.2, ph = (t * 3 + hash(i * 2.3)) % 1;
    const r1 = r0 + ph * 500, r2 = r1 + 160 + 200 * hash(i * 1.3), w = 6 + 10 * hash(i * 4.1);
    const c = Math.cos(a), s = Math.sin(a);
    p += `M${f(cx + c * r1 - s * w)} ${f(cy + s * r1 + c * w)}L${f(cx + c * r2)} ${f(cy + s * r2)}L${f(cx + c * r1 + s * w)} ${f(cy + s * r1 - c * w)}Z`;
  }
  return S.path(p, { fill: col, opacity: f(0.75 * k) });
}
// speed streaks across the frame (fast hide montage)
function speedStreaks(t, k, col = '#FFFFFF', n = 14, seed = 1) {
  if (k <= 0.01) return '';
  let p = '';
  for (let i = 0; i < n; i++) {
    const y = hash(seed + i * 3.7) * HH, len = 260 + hash(seed + i) * 600, th = 4 + hash(i * 2.2 + seed) * 10;
    const x = ((hash(seed + i * 5.1) * 2600 - t * 5200) % 2600 + 2600) % 2600 - 400;
    p += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.path(p, { fill: col, opacity: f(0.6 * k) });
}

// ---------------------------------------------------------------- light
const rainbowAt = B.rainbowAt;
// a cheap soft light: stacked translucent ellipses (no gradients)
function softLight(x, y, rx, ry, col, op, n = 4) {
  if (op <= 0.004) return '';
  let g = '';
  for (let i = 0; i < n; i++) { const u = 1 - i / n; g += S.ellipse(x, y, rx * u, ry * u, { fill: col, opacity: f(op / n * 1.6) }); }
  return g;
}
// rainbow glow (colour cycles with t)
const rainbowLight = (x, y, rx, ry, t, op, n = 4, ph = 0) => softLight(x, y, rx, ry, rainbowAt(t * 0.3 + ph), op, n);
// the hallway light under a door: bright strip + a fan of light on the floor; feet shadows in it
function doorLight(x0, x1, y, k, t, feet = 0) {
  if (k <= 0.01) return '';
  let g = S.path(`M${f(x0)} ${f(y)}L${f(x1)} ${f(y)}L${f(x1 + 120)} ${f(y + 150)}L${f(x0 - 120)} ${f(y + 150)}Z`, { fill: '#FFE08A', opacity: f(0.22 * k) });
  g += S.path(`M${f(x0 + 20)} ${f(y)}L${f(x1 - 20)} ${f(y)}L${f(x1 + 40)} ${f(y + 70)}L${f(x0 - 40)} ${f(y + 70)}Z`, { fill: '#FFE9A8', opacity: f(0.25 * k) });
  g += S.rect(x0, y - 7, x1 - x0, 9, 3, { fill: '#FFF2C0', opacity: f(k) });
  if (feet > 0.01) {
    const fx = (x0 + x1) / 2 + 10 * Math.sin(t * 2);
    g += S.rect(fx - 70, y - 7, 46, 9, 3, { fill: '#2A1A30', opacity: f(0.85 * feet) }) + S.rect(fx + 18, y - 7, 46, 9, 3, { fill: '#2A1A30', opacity: f(0.85 * feet) });
    g += S.path(`M${f(fx - 70)} ${f(y + 2)}L${f(fx - 24)} ${f(y + 2)}L${f(fx - 14)} ${f(y + 60)}L${f(fx - 96)} ${f(y + 60)}Z M${f(fx + 18)} ${f(y + 2)}L${f(fx + 64)} ${f(y + 2)}L${f(fx + 92)} ${f(y + 60)}L${f(fx + 10)} ${f(y + 60)}Z`, { fill: '#1A1028', opacity: f(0.3 * feet) });
  }
  return g;
}

// ---------------------------------------------------------------- monitor glass before the breach
// ripples + a bulging drop at the belt mouth (clipped to the screen rect), k 0..1
function glassRipple(M, t, k, col) {
  if (k <= 0.01) return '';
  const id = S.uid('s03g');
  const ex = M.mouth.x, ey = M.mouth.y;
  let r = '';
  for (let i = 0; i < 5; i++) {
    const ph = ((t * (0.8 + 1.6 * k) + i / 5) % 1);
    const rr = 30 + ph * 340;
    r += S.ellipse(ex, ey, rr, rr * 0.55, { fill: 'none', stroke: i % 2 ? '#FFFFFF' : col, 'stroke-width': f(10 - 7 * ph), opacity: f((1 - ph) * 0.75 * k) });
  }
  // the pixels being pulled toward the mouth
  for (let i = 0; i < 16; i++) {
    const a = hash(i * 3.3) * Math.PI * 2, ph = (t * 0.7 + hash(i * 1.7)) % 1, r0 = (1 - ph) * 260 + 20;
    const px = ex + Math.cos(a) * r0, py = ey + Math.sin(a) * r0 * 0.55;
    r += S.rect(px - 5, py - 5, 10 + 10 * ph, 10, 1, { fill: i % 3 ? '#FFFFFF' : col, opacity: f(0.7 * ph * k), transform: `rotate(${f(a * 57.3)} ${f(px)} ${f(py)})` });
  }
  let o = S.clipDef(id, S.rect(M.x0, M.y0, M.w, M.h, 8)) + S.g(r, null, { 'clip-path': `url(#${id})` });
  // the bulge: a convex drop of glass swelling out of the screen
  const bl = ease.inOut(seg(k, 0.35, 1));
  if (bl > 0.01) {
    const wob = 1 + 0.05 * Math.sin(t * 23) * bl;
    o += S.ellipse(ex, ey + 6 * bl, 70 + 60 * bl * wob, (40 + 46 * bl) / wob, { fill: '#BFF4FF', opacity: f(0.32 * bl), stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-opacity': f(0.85 * bl) });
    o += S.path(`M${f(ex - 70 - 40 * bl)} ${f(ey - 10)}Q${f(ex - 50)} ${f(ey - 50 - 40 * bl)} ${f(ex + 20)} ${f(ey - 44 - 40 * bl)}`, ln(7, '#FFFFFF', 0.85 * bl));
    o += star4(ex + 40, ey - 30 - 30 * bl, 22 * bl, t * 200, '#FFFFFF', bl);
  }
  return o;
}

// ---------------------------------------------------------------- the PC fan screaming
function fanScream(x, y, t, k, s = 1) {
  if (k <= 0.01) return '';
  let g = '';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 3 + i / 3) % 1, r = 40 + 110 * ph;
    g += S.path(`M${f(-r)} ${f(-r * 0.5)}Q${f(-r * 1.2)} 0 ${f(-r)} ${f(r * 0.5)} M${f(r)} ${f(-r * 0.5)}Q${f(r * 1.2)} 0 ${f(r)} ${f(r * 0.5)}`, ln(6, '#FFFFFF', (1 - ph) * 0.8 * k));
  }
  const j = 4 * Math.sin(t * 90);
  g += S.g(TS('WHIRRR!', 0, -150, 54, '#FFE14D', { 'stroke-width': 9 }), tf(j, 0, 0.8 + 0.25 * k, -6 + 3 * Math.sin(t * 40)), { opacity: f(k) });
  return S.g(g, tf(x, y, s));
}

// ---------------------------------------------------------------- the hero's hand, close-up (R6 mitten hand + pajama sleeve)
// (x, y) = the palm centre; rot degrees (0 = fingers pointing screen-left, palm up); o.grip 0..1 curls the fingers; o.point = index out
function bigHand(x, y, s = 1, rot = 0, o = {}) {
  const grip = clamp(o.grip || 0, 0, 1);
  let g = '';
  // sleeve (navy pajamas with gold coin dots + light-blue piping) coming from the right
  g += S.path('M150 -120 L1300 -190 L1300 230 L150 150 Z', ol('#25306B', 10));
  for (let i = 0; i < 9; i++) { const sx = 260 + (i % 3) * 300 + (Math.floor(i / 3) % 2) * 140, sy = -70 + Math.floor(i / 3) * 110; g += S.circle(sx, sy, 18, ol('#F2C230', 4)) + S.path(`M${sx - 6} ${sy - 6}l12 12`, ln(3, '#B98A10')); }
  g += S.path('M150 -126 L150 156', ln(34, '#8FD3FF')) + S.path('M150 -126 L150 156', ln(10, LINE, 0.6));
  // palm (white mitten) — slightly cupped
  const cup = 18 * grip;
  g += S.path(`M160 -100 Q-60 -118 -190 -70 Q-250 -40 -240 10 Q-232 ${f(60 + cup)} -150 ${f(80 + cup)} Q0 ${f(110 + cup)} 160 120 Z`, ol('#FFFFFF', 10));
  g += S.path(`M-200 ${f(10 + cup)} Q-80 ${f(46 + cup)} 80 40`, ln(6, '#D8DCE6'));
  // fingers (a soft mitten edge) + the thumb
  if (o.point) g += S.path('M-180 -70 Q-330 -110 -420 -96 Q-450 -80 -420 -58 Q-330 -52 -200 -20 Z', ol('#FFFFFF', 9));
  g += S.path(`M40 -104 Q-10 ${f(-190 + 40 * grip)} -90 ${f(-190 + 50 * grip)} Q-130 ${f(-180 + 50 * grip)} -110 ${f(-140 + 40 * grip)} Q-70 -100 -40 -96 Z`, ol('#FFFFFF', 9));
  g += S.path('M-150 -40 Q-120 -10 -60 -6', ln(5, '#C9CED8'));
  return S.g(g, tf(x, y, s, rot));
}

// ---------------------------------------------------------------- props
// the hero's school backpack (authored around 0,0 at hero scale, ≈ 200 × 240): teal pack, red pocket, notebook sticking out
function backpack(o = {}) {
  let g = '';
  g += S.path('M-70 -110 Q-80 -150 -40 -150 L40 -150 Q80 -150 70 -110', ln(14, '#1F5E5A'));
  g += S.rect(-92, -120, 184, 230, 44, ol('#2FB8B0', 8)) + S.rect(-92, -120, 184, 70, 40, { fill: '#26968F' });
  g += S.path('M-92 -60 Q0 -40 92 -60', ln(6, LINE));
  g += S.rect(-62, 10, 124, 80, 22, ol('#FF5A5A', 6)) + S.path('M-50 30 H50', ln(5, '#FFFFFF', 0.8));
  if (o.book !== false) g += S.g(S.rect(-40, -60, 80, 96, 6, ol('#3D7BD8', 6)) + S.rect(-28, -48, 56, 18, 3, ol('#FFFFFF', 3)) + TF('HW', 0, -34, 14, LINE), 'translate(20 -100) rotate(10)');
  g += S.circle(-60, -90, 9, ol('#FFE14D', 3));
  return g;
}
// pink paper pig snout + ears for the fridge-rex ("a very... big piggy bank"); (x, y) = snout centre, s ≈ fridge s
function pigDisguise(x, y, s = 1, t = 0, k = 1, earY = -300) {
  if (k <= 0.01) return '';
  let g = '';
  const sc = ease.outBack(clamp(k, 0, 1));
  // ears on top of the head
  for (const sx of [-1, 1]) {
    const fl = 10 * Math.sin(t * 6 + sx);
    g += S.path(`M${f(sx * 60)} ${f(earY + 14)} Q${f(sx * 110)} ${f(earY - 120)} ${f(sx * 215)} ${f(earY - 70 + fl)} Q${f(sx * 230)} ${f(earY + 10 + fl)} ${f(sx * 170)} ${f(earY + 30)} Z`, ol('#FF9CC2', 10));
    g += S.path(`M${f(sx * 95)} ${f(earY + 6)} Q${f(sx * 125)} ${f(earY - 70)} ${f(sx * 190)} ${f(earY - 40 + fl)}`, ln(8, '#FF6FA0'));
  }
  // the string holding the snout
  g += S.path('M-200 -10 Q0 -40 200 -10', ln(4, '#F5F0E6', 0.9));
  // snout
  g += S.ellipse(0, 0, 110, 78, ol('#FF9CC2', 10)) + S.ellipse(0, 0, 80, 54, { fill: '#FFB8D4' });
  g += S.ellipse(-32, 2, 16, 26, { fill: '#B03A6A' }) + S.ellipse(32, 2, 16, 26, { fill: '#B03A6A' });
  // a coin slot drawn on the head (marker)
  g += S.rect(-60, earY - 30, 120, 20, 8, { fill: '#151515' });
  return S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(s * sc)})`);
}
// paper scraps flying out (the burp)
function scraps(x, y, age, n = 10, seed = 3, s = 1) {
  if (age < 0 || age > 1.6) return '';
  let g = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (hash(seed + i * 1.9) - 0.5) * 2.4, v = 380 + 420 * hash(seed + i * 2.7);
    const px = x + Math.cos(a) * v * age * s, py = y + (Math.sin(a) * v * age + 520 * age * age) * s;
    const r = (age * 700 + i * 50) * (i % 2 ? 1 : -1);
    g += S.rect(-14, -18, 28, 36, 2, { ...ol(i % 3 ? '#FFFFFF' : '#CFE4FF', 3), transform: `translate(${f(px)} ${f(py)}) rotate(${f(r)}) scale(${f(s)})`, opacity: f(1 - seg(age, 1.1, 1.6)) });
  }
  return g;
}
// a rubber stamp slamming in (k 0..1)
function stamp(txt, x, y, k, o = {}) {
  if (k <= 0) return '';
  const { size = 120, col = '#E8283C', rot = -10, sub = '' } = o;
  const sc = lerp(2.4, 1, ease.out(clamp(k / 0.6, 0, 1))) * (1 + 0.06 * bump(k, 0.55, 0.9));
  const op = clamp(k * 3, 0, 1);
  const w = B.textW ? B.textW(txt, size, 'L') + 80 : txt.length * size * 0.62 + 80, h = size * 1.35 + (sub ? size * 0.5 : 0);
  let g = S.rect(-w / 2, -h / 2, w, h, 26, { fill: 'none', stroke: col, 'stroke-width': f(size * 0.11) }) + S.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 18, { fill: 'none', stroke: col, 'stroke-width': f(size * 0.04) });
  g += T(esc(txt), 0, f(sub ? size * 0.12 : size * 0.36), f(size), col, { 'letter-spacing': 2 });
  if (sub) g += TF(esc(sub), 0, f(size * 0.62), f(size * 0.3), col);
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(sc)})`, { opacity: f(op) });
}
// "!" over a head
function exclaim(x, y, k, s = 1, col = '#FFE14D') {
  if (k <= 0.01) return '';
  const sc = ease.outBack(clamp(k, 0, 1)) * s;
  return S.g(S.path('M-12 -90 L12 -90 L8 -20 L-8 -20 Z', ol(col, 6)) + S.circle(0, 8, 11, ol(col, 6)), tf(x, y, sc));
}
// dust puffs kicked up along the floor (a heavy landing)
function puffs(x, y, age, n = 8, spread = 320, s = 1) {
  if (age < 0 || age > 0.8) return '';
  const k = age / 0.8;
  let g = '';
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, d = (0.25 + 0.75 * hash(i * 2.3)) * spread * ease.out(k);
    const px = x + side * d, py = y - 14 - 50 * hash(i) * k, r = (22 + 26 * hash(i * 1.7)) * (0.6 + 0.8 * k) * s;
    g += S.circle(px, py, r, { fill: '#E6DEF8', stroke: LINE, 'stroke-width': 4, opacity: f(0.9 * (1 - k)) });
  }
  return g;
}
// a big digital clock plate (time-lapse)
function clockPlate(x, y, txt, s = 1, k = 1) {
  if (k <= 0.01) return '';
  let g = S.rect(-190, -78, 380, 156, 28, ol('#2A2638', 10)) + S.rect(-166, -58, 332, 116, 16, { fill: '#120A0E' });
  g += T(esc(txt), 0, 38, 104, '#FF3A3A', { 'letter-spacing': 4 });
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1))));
}

module.exports = {
  LINE, W, HH, tf, esc, TS, TFS, ol, ln, pop, camAt, toScr, shakeCam, camMove, punch, clipPoly, boing, whip, smash, tint, fadeIn,
  edgeDark, star4, zoomLines, speedStreaks, rainbowAt, softLight, rainbowLight, doorLight, glassRipple, fanScream, bigHand,
  backpack, pigDisguise, scraps, stamp, exclaim, clockPlate, puffs,
};
