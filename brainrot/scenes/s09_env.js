// SC 09 + SC 10 shared helpers (the way home + rebirth): camera helpers, transitions (whip, flash, fades), the composed sets
// (bedroom / Chase's garage / street / porch / house exterior with the coiled dragon), weather + light FX (rain, splashes,
// bokeh, the flashlight beam, rainbow pull), props drawn here (Lulu's toy spade, the loss ribbons, the OPERATION banner,
// the window frame seen from inside Chase's garage), the dragon tail on a custom spine, the coin-mountain cross-section
// (Scatolino's tunnel), memory cards.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const CAST = require('../rig/cast');
const X = require('../rig/extras');
const { S, f, clamp, lerp, ease, seg, bump, hash, ln, ol, T, TF } = K;

// ================================================================ camera
const camAt = ST.camAt;
const camLerp = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), zoom: lerp(a.zoom, b.zoom, u), ...(a.sx !== undefined || b.sx !== undefined ? { sx: lerp(a.sx || 0, b.sx || 0, u), sy: lerp(a.sy || 0, b.sy || 0, u) } : {}) });
const camMove = (t, t0, t1, a, b, e = ease.inOut) => camLerp(a, b, e(seg(t, t0, t1)));
const withShake = (cam, t, t0, dur = 0.35, amp = 12) => { const s = K.shake(t, t0, dur, amp); return s.sx || s.sy ? { ...cam, sx: (cam.sx || 0) + s.sx, sy: (cam.sy || 0) + s.sy } : cam; };
// continuous low rumble (dragon / house creaking)
const rumble = (cam, t, amp = 3) => ({ ...cam, sx: (cam.sx || 0) + amp * Math.sin(t * 37), sy: (cam.sy || 0) + amp * 0.7 * Math.cos(t * 29) });
const toScr = (cam, x, y, k = 1) => { const p = ST.toScreen(cam, x, y, k); return [p[0], p[1]]; };

// ================================================================ transitions (screen space)
function whip(t, tc, dir = 1, dur = 0.16) {
  const a = t - tc;
  if (a < 0 || a > dur) return '';
  const u = a / dur, k = 1 - u;
  let o = S.rect(0, 0, 1920, 1080, 0, { fill: '#F4F0FF', opacity: f(0.5 * k * k) });
  let d = '';
  const vert = dir === 'up' || dir === 'down';
  for (let i = 0; i < 16; i++) {
    const p = hash(i * 3.7 + tc) * (vert ? 1920 : 1080), len = 300 + 700 * hash(i * 5.1 + tc), w = 6 + 16 * hash(i * 1.3);
    const off = (hash(i * 7.9) * 2400 - 300) + (typeof dir === 'number' ? dir : dir === 'down' ? 1 : -1) * 900 * u;
    d += vert ? `M${f(p)} ${f(off)}h${f(w)}v${f(len)}h${f(-w)}Z` : `M${f(off)} ${f(p)}h${f(len)}v${f(w)}h${f(-len)}Z`;
  }
  return o + S.path(d, { fill: '#FFFFFF', opacity: f(0.7 * k) });
}
const flash = (t, tc, dur = 0.22, k0 = 0.85, col = '#FFFFFF') => { const a = t - tc; return a < 0 || a > dur ? '' : S.rect(0, 0, 1920, 1080, 0, { fill: col, opacity: f(k0 * (1 - a / dur) ** 2) }); };
const fill = (col, k) => (k > 0.002 ? S.rect(-10, -10, 1940, 1100, 0, { fill: col, opacity: f(clamp(k, 0, 1)) }) : '');
const letterbox = (k, h = 86) => (k > 0.001 ? S.rect(-10, -10, 1940, 10 + h * k, 0, { fill: '#0C0818' }) + S.rect(-10, 1080 - h * k, 1940, h * k + 10, 0, { fill: '#0C0818' }) : '');
// soft dark frame edges — kept as an API but drawn by the frame vignette now (look().vignette): full-frame translucent
// layers are expensive to raster
function edgeDark() { return ''; }

// ================================================================ composed sets
// the hero's bedroom (room set): p = { outside (k .8, seen through window/roof hole), mid (after the room: belt, the tail,
// things on the desk), seated, chars (standing on the floor), near (over the coin band), top (after the light layer) }
function bedroom(t, cam, o, p = {}) {
  const L = H.bedroom.layers(t, o);
  let s = K.view(cam, L.bg, 0.8);
  if (p.outside) s += K.view(cam, p.outside, 0.8);
  s += K.view(cam, L.mid + (p.mid || '') + (p.seated || '') + L.front + (p.chars || '') + L.coins + (p.near || ''), 1);
  if (L.fg) s += K.view(cam, L.fg, 1.2);
  s += K.view(cam, L.light, 1);
  if (p.top) s += K.view(cam, p.top, 1);
  return s;
}
// Chase's garage (room set): inside = in the cage (behind the bars), after = on the floor line
const garage = (t, cam, o, inside = '', after = '') => ST.chaseHouse.compose(t, { time: 'night', ...o }, [inside], after, cam);
const street = (t, cam, o, slots = {}) => ST.street.compose(t, cam, { time: 'night', ...o }, slots);
// the house exterior (camera set) with the dragon coiled round it; dragon: { k (presence), s, eyeGlow, rise } or null
const COIL_S = 0.24;
const coilRing = (s = COIL_S) => ({ rx: 640 / s, ry: 300 / s, turns: 1.3, rise: 520 });
function exterior(t, cam, o, p = {}) {
  const L = H.houseExterior.layers(t, cam, o);
  const C = H.SPOTS.houseExterior.coil;
  let back = '', front = '';
  if (p.dragon) {
    const d = { x: C.cx, y: C.cy + 40, s: COIL_S, t, pose: 'coil', ring: coilRing(), wings: true, eyeGlow: p.dragon.eyeGlow, face: p.dragon.face };
    back = BR.spaghettone({ ...d, layer: 'back' });
    front = BR.spaghettone({ ...d, layer: 'front' });
  }
  return L.bg + (back ? K.view(cam, back, 1) : '') + (p.behind ? K.view(cam, p.behind, 1) : '') + L.mid + K.view(cam, front + (p.chars || ''), 1) + L.fg + L.light + (p.top ? K.view(cam, p.top, 1) : '');
}
function porch(t, cam, o, chars = '', top = '') {
  const L = H.frontDoor.layers(t, cam, o);
  return L.bg + L.mid + K.view(cam, chars, 1) + L.fg + L.light + (top ? K.view(cam, top, 1) : '');
}

// ================================================================ weather + light
// rain streaks (screen space, ONE path) + splash rings on a ground band [y0, y1] (screen)
function rainFX(t, k = 1, o = {}) {
  if (k <= 0.01) return '';
  const { n = 90, col = '#BFD4FF', op = 0.42, speed = 1700, len = 44, angle = 10, y0 = 900, y1 = 1070, splash = 18, seed = 1 } = o;
  const dx = Math.tan((angle * Math.PI) / 180) * len;
  let d = '';
  for (let i = 0; i < Math.round(n * k); i++) {
    const x = hash(i * 1.3 + seed) * 2200 - 140 + ((t * speed * Math.tan((angle * Math.PI) / 180)) % 200);
    const y = ((t * speed * (0.85 + 0.3 * hash(i * 2.9)) + hash(i * 7.7 + seed) * 1300) % 1300) - 120;
    d += `M${f(x)} ${f(y)}l${f(-dx)} ${len}`;
  }
  let s = S.path(d, ln(4, col, op * Math.min(1, k * 1.4)));
  let r = '';
  for (let i = 0; i < Math.round(splash * k); i++) {
    const per = 0.5 + 0.5 * hash(i * 3.1 + seed), ph = ((t / per) + hash(i * 7.7 + seed)) % 1;
    const cyc = Math.floor(t / per + hash(i * 7.7 + seed));
    const x = hash(i * 1.9 + cyc * 0.37 + seed) * 1920, y = lerp(y0, y1, hash(i * 5.3 + cyc * 0.71 + seed));
    const rr = 6 + 22 * ph;
    r += `M${f(x - rr)} ${f(y)}a${f(rr)} ${f(rr * 0.3)} 0 1 0 ${f(2 * rr)} 0a${f(rr)} ${f(rr * 0.3)} 0 1 0 ${f(-2 * rr)} 0Z`;
  }
  if (r) s += S.path(r, { fill: 'none', stroke: col, 'stroke-width': 2.5, opacity: f(0.5 * k) });
  return s;
}
// soft out-of-focus lights [[x, y, r, col]] (screen)
function bokeh(pts, t = 0, k = 1) {
  if (k <= 0.01) return '';
  return pts.map(([x, y, r, col], i) => S.circle(x, y, r * (0.95 + 0.05 * Math.sin(t * 2 + i)), { fill: col, opacity: f(0.16 * k) }) + S.circle(x, y, r * 0.6, { fill: col, opacity: f(0.12 * k) })).join('');
}
// floating sparkles (screen or world): pts [[x, y, r]]
const twinkle = (x, y, r, t, i = 0) => K.F.sparkle(x, y, r * (0.55 + 0.45 * Math.abs(Math.sin(t * 5 + i * 1.7))));
// rising sparkles drifting from a box toward (tx, ty): coins turning into light (SC10 "Every coin.")
function sparkStream(t, t0, o = {}) {
  const { box = [0, 600, 1920, 1000], to = [400, 200], n = 40, dur = 1.6, seed = 3, col = '#FFF4B0', r = 16 } = o;
  const a = t - t0;
  if (a < 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const st = hash(i * 2.3 + seed) * 1.2, u = (a - st) / dur;
    if (u < 0 || u > 1) continue;
    const x0 = lerp(box[0], box[2], hash(i * 4.1 + seed)), y0 = lerp(box[1], box[3], hash(i * 6.7 + seed));
    const e = ease.inOut(u);
    const x = lerp(x0, to[0], e) + Math.sin(u * 9 + i) * 40 * (1 - u), y = lerp(y0, to[1], e) - Math.sin(u * Math.PI) * 160;
    s += S.g(K.F.sparkle(0, 0, r * (1 - 0.6 * u)), `translate(${f(x)} ${f(y)})`, { opacity: f(1 - u * u) });
    if (u < 0.2) s += S.circle(x0, y0, 22 * (u / 0.2), { fill: 'none', stroke: col, 'stroke-width': 4, opacity: f(1 - u / 0.2) });
  }
  return s;
}

// ================================================================ props
// a flashlight in the hand (x, y = grip, rot = pointing direction in deg, 0 = right) + its beam cone
function flashlight(x, y, rot, s = 1, on = 1) {
  let g = S.rect(-40, -13, 70, 26, 8, ol('#3A3F55', 5)) + S.path('M28 -20 L58 -24 L58 24 L28 20 Z', ol('#5A6078', 5)) + S.rect(-30, -13, 10, 26, 2, { fill: '#FFD21F' });
  if (on > 0) g += S.ellipse(58, 0, 6, 22, { fill: '#FFFBE0', stroke: '#151515', 'stroke-width': 3 });
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`);
}
function beam(x, y, rot, len = 900, spread = 18, k = 1) {
  if (k <= 0.01) return '';
  let g = '';
  for (const [sp, op] of [[1, 0.1], [0.7, 0.1], [0.42, 0.13]]) {
    const a = (spread * sp * Math.PI) / 180;
    g += S.path(`M0 ${f(-8)} L${f(len)} ${f(-Math.tan(a) * len)} Q${f(len * 1.06)} 0 ${f(len)} ${f(Math.tan(a) * len)} L0 8 Z`, { fill: '#FFF6C8', opacity: f(op * k) });
  }
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(${f(rot)})`);
}
// Lulu's toy beach spade (grip at x, y; blade down when rot 0)
function toySpade(x, y, s = 1, rot = 0) {
  const g = S.rect(-9, -150, 18, 170, 8, ol('#FF6FB5', 5)) + S.rect(-26, -170, 52, 26, 12, ol('#FF6FB5', 5)) +
    S.path('M-40 20 Q-44 90 0 112 Q44 90 40 20 Z', ol('#3DD6C8', 5)) + S.path('M-22 36 Q-24 76 0 92', ln(6, '#FFFFFF', 0.6));
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`);
}
// a shovel flying (tossed): the extras prop rotated
const flyingShovel = (x, y, s, rot) => X.shovel({ x, y, s, rot });

// ================================================================ UI pieces
// "OPERATION: DIG TO THE COMPUTER!" mission banner; beats = { op, dig, to, comp } (absolute times)
function opBanner(t, bt, x = 960, y = 210, s = 1, out = 0) {
  if (t < bt.op - 0.15 || out >= 1) return '';
  const k = ease.outBack(seg(t, bt.op - 0.15, bt.op + 0.15));
  let g = B.jelly(-560, -70, 1120, 210, 40, '#5A2EA6', { fill: 'url(#bkPanel)', stripe: true, lip: 14 });
  g += B.jelly(-250, -112, 500, 76, 30, '#FF5FA8', { lip: 8 }) + B.chunky('OPERATION:', 0, -58, 50, '#FFFFFF');
  const words = [['DIG', bt.dig, -330], ['TO THE', bt.to, -60], ['COMPUTER!', bt.comp, 280]];
  for (const [w, tw, wx] of words) {
    const u = seg(t, tw - 0.06, tw + 0.14);
    if (u <= 0) continue;
    const sc = lerp(2.2, 1, ease.outBack(u));
    g += S.g(B.chunky(w, 0, 0, w === 'TO THE' ? 62 : 90, w === 'COMPUTER!' ? '#FFD23F' : '#FFFFFF'), `translate(${f(wx)} 75) scale(${f(sc)})`, { opacity: f(Math.min(1, u * 3)) });
  }
  // little shovel icons
  g += S.g(X.shovel({ x: 0, y: 0, s: 0.16, rot: -30 }), 'translate(-500 110)') + S.g(X.shovel({ x: 0, y: 0, s: 0.16, rot: 30 }), 'translate(500 110)');
  return S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(s * k)}) rotate(-3)`, { opacity: f(1 - out) });
}
// a "you will lose" row slammed over an insert: red ✗ + text (jelly strip)
function lossRow(text, k, x, y, s = 1, t = 0) {
  if (k <= 0) return '';
  const u = ease.outBack(clamp(k, 0, 1));
  const w = B.textW(text, 64, 'L') + 190;
  let g = B.jelly(-w / 2, -54, w, 108, 34, '#2A1648', { lip: 10 });
  g += S.circle(-w / 2 + 66, 0, 34, ol('#FF3D5A', 6)) + S.g(S.path('M-14 -14 L14 14 M14 -14 L-14 14', ln(10, '#FFFFFF')), `translate(${f(-w / 2 + 66)} 0)`);
  g += B.chunky(text, 46, 22, 64, '#FFFFFF');
  if (k < 0.35) g += S.rect(-w / 2, -54, w, 108, 34, { fill: '#FFFFFF', opacity: f(1 - k / 0.35) });
  return S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(s * lerp(1.8, 1, u))}) rotate(-3)`, { opacity: f(Math.min(1, k * 4)) });
}
// a small grey/gold rarity chip with a label (for the journey contrast)
const chip = (text, rarity, x, y, k, s = 1, t = 0) => (k > 0 ? S.g(B.rarityBadge({ rarity, x: 0, y: 0, s: 1, t, text }), `translate(${f(x)} ${f(y)}) scale(${f(s * ease.outBack(clamp(k, 0, 1)))})`) : '');

// ================================================================ the dragon tail on a custom spine (world points, head off-screen)
function dragonTail(t, pts, s = 0.22, o = {}) {
  return BR.spaghettone({ x: 0, y: 0, s, t, spine: pts.map((p) => [p[0] / s, p[1] / s]), wings: false, shadow: false, ...o });
}
// smooth wiggle for tail points: offsets each inner point perpendicular-ish by a travelling sine
function wiggle(pts, t, amp = 20, freq = 3) {
  return pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : [p[0] + amp * Math.sin(t * freq + i * 1.3), p[1] + amp * 0.6 * Math.cos(t * freq * 0.8 + i * 1.7)]));
}

// ================================================================ the coin-mountain cross-section (SC10 tunnel)
// full-frame cutaway: the inside of the coin mountain, a winding tunnel, brainrots sleeping in pockets, the keyboard's RGB
// light at the top. u 0..1 = Scatolino's progress along the tunnel. Returns { svg, at: (u) => [x, y, ang] }.
const TUN = [[150, 1120], [260, 930], [520, 860], [700, 700], [560, 560], [760, 420], [1080, 470], [1260, 330], [1180, 190], [1400, 90], [1560, -40]];
const TUN_W = [140, 120, 54, 110, 46, 120, 120, 50, 110, 120, 140];
function tunnelGeo() {
  const P = [], Wd = [];
  for (let i = 0; i < TUN.length - 1; i++) {
    for (let j = 0; j < 12; j++) {
      const u = j / 12;
      const p0 = TUN[Math.max(0, i - 1)], p1 = TUN[i], p2 = TUN[i + 1], p3 = TUN[Math.min(TUN.length - 1, i + 2)];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
      P.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
      Wd.push(lerp(TUN_W[i], TUN_W[i + 1], (1 - Math.cos(u * Math.PI)) / 2));
    }
  }
  P.push(TUN[TUN.length - 1]); Wd.push(TUN_W[TUN_W.length - 1]);
  const cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, Wd, cum, len: cum[cum.length - 1] };
}
const TG = tunnelGeo();
function tunnelAt(u) {
  const v = clamp(u, 0, 1) * TG.len;
  let i = 0;
  while (i < TG.cum.length - 2 && TG.cum[i + 1] < v) i++;
  const a = TG.P[i], b = TG.P[i + 1], w = (v - TG.cum[i]) / Math.max(1e-6, TG.cum[i + 1] - TG.cum[i]);
  return { x: lerp(a[0], b[0], w), y: lerp(a[1], b[1], w), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), w: lerp(TG.Wd[i], TG.Wd[i + 1], w) };
}
const POCKETS = [
  { key: 'pancakini', x: 330, y: 640, s: 0.62, r: [120, 110], rot: -8 }, { key: 'tostapane', x: 980, y: 760, s: 0.55, r: [130, 80], rot: 6 },
  { key: 'gommarello', x: 1500, y: 560, s: 0.65, r: [90, 90], rot: 0 }, { key: 'cactusko', x: 420, y: 300, s: 0.5, r: [90, 110], rot: 12 },
  { key: 'pizzapollo', x: 1020, y: 180, s: 0.55, r: [120, 90], rot: -6 }, { key: 'ombrellino', x: 1700, y: 900, s: 0.42, r: [100, 130], rot: 4 },
];
function tunnel(t, u, o = {}) {
  let g = S.rect(-20, -20, 1960, 1120, 0, { fill: '#C9871A' }) + S.rect(-20, -20, 1960, 1120, 0, { fill: 'url(#shCoinWall)', opacity: 0.85 });
  // depth shading bands
  g += S.rect(-20, -20, 1960, 1120, 0, { fill: '#6A3A00', opacity: 0.18 });
  // pockets with sleeping brainrots
  for (const [i, p] of POCKETS.entries()) {
    g += S.ellipse(p.x, p.y, p.r[0] + 14, p.r[1] + 12, { fill: '#F2BE3A', stroke: '#151515', 'stroke-width': 5 }) + S.ellipse(p.x, p.y, p.r[0], p.r[1], { fill: '#4A2A06' });
    g += S.g(BR.draw(p.key, { x: 0, y: p.r[1] * 0.75, s: p.s, t: t + i * 0.7, pose: 'idle', shadow: false, face: p.key === 'pancakini' ? 'sleepy' : undefined }), `translate(${f(p.x)} ${f(p.y)}) rotate(${p.rot})`);
  }
  // the tunnel: dark winding tube with a lit rim
  const d = 'M' + TG.P.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');
  let rim = '', core = '';
  for (let i = 0; i < TG.P.length - 1; i++) {
    const p = TG.P[i], q = TG.P[i + 1], w = TG.Wd[i];
    rim += S.path(`M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}`, { stroke: '#151515', 'stroke-width': f(w + 14), 'stroke-linecap': 'round', fill: 'none' });
    core += S.path(`M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}`, { stroke: '#3A1E04', 'stroke-width': f(w), 'stroke-linecap': 'round', fill: 'none' });
  }
  g += rim + core + S.path(d, { ...ln(6, '#7A4A10'), opacity: 0.7, transform: 'translate(0 10)' });
  // dotted progress trail behind him
  const n = Math.floor(clamp(u, 0, 1) * 40);
  for (let i = 0; i < n; i++) { const a = tunnelAt(i / 40); g += S.circle(a.x, a.y + 4, 5, { fill: '#FFE9A8', opacity: 0.55 }); }
  // the keyboard light at the top right (the exit)
  g += S.ellipse(1560, -10, 260, 120, { fill: '#7CF7FF', opacity: 0.18 }) + S.ellipse(1560, -10, 150, 70, { fill: '#FF6FD8', opacity: 0.2 });
  return g;
}

// ================================================================ the brainrots asleep on the coin mountain (continuity with SC 08)
// pull(i) 0..1 = how far each is sucked into the monitor at `to` (SC10 rebirth)
const SLEEPERS = [['gommarello', 640, 0.3], ['pancakini', 760, 0.3], ['cactusko', 1010, 0.28], ['calzino', 1200, 0.3], ['tostapane', 1330, 0.3]];
function mountainY(x, b = 1) {
  const x0 = lerp(700, 520, b), x1 = lerp(1060, 1440, b), px = 880, py = lerp(860, 130, b);
  if (x <= x0 || x >= x1) return 880;
  const uu = x < px ? (x - x0) / (px - x0) : (x1 - x) / (x1 - px);
  return 880 - (880 - py) * Math.pow(Math.sin(uu * Math.PI / 2), 1.5);
}
function sleepers(t, pull = () => 0, to = [970, 350]) {
  let g = '';
  for (const [i, [key, x, s]] of SLEEPERS.entries()) {
    const pk = pull(i);
    if (pk >= 1) continue;
    const y0 = mountainY(x, 1) + 16;
    const px = lerp(x, to[0], pk), py = lerp(y0, to[1], pk) - Math.sin(pk * Math.PI) * 80;
    const p = { x: 0, y: 0, s, t: t + i, pose: key === 'calzino' ? 'curl' : 'idle', face: key === 'pancakini' || key === 'calzino' ? 'sleepy' : undefined, shadow: false, stink: 0.2 };
    g += S.g(BR.draw(key, p), `translate(${f(px)} ${f(py)}) rotate(${f(pk * 540)}) scale(${f(1 - 0.85 * pk)})`);
    if (pk === 0 && i % 2 === 0) g += K.T('z', x + 30 + 8 * Math.sin(t * 2 + i), y0 - 70 - ((t * 20 + i * 13) % 30), 30, '#FFFFFF', { opacity: 0.7 });
  }
  return g;
}

// ================================================================ memory cards (SC10 "just one more")
function memoryCards(t, k, keys, o = {}) {
  if (k <= 0.01) return '';
  const { cx = 960, cy = 520, rx = 760, ry = 360, s = 0.34 } = o;
  let g = '';
  keys.forEach((key, i) => {
    const a = (i / keys.length) * Math.PI * 2 + t * 0.18;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry * 0.8 - 40;
    const ki = clamp(k * keys.length - i * 0.6, 0, 1);
    if (ki <= 0) return;
    g += S.g(B.card({ key, x: 0, y: 0, s, t: t + i, k: 1, rot: 8 * Math.sin(t + i) }), `translate(${f(x)} ${f(y)})`, { opacity: f(0.55 * ki) });
  });
  return g;
}

// rainbow rings + streaks rushing INTO a point (the rebirth pull), without darkening the frame (screen space)
function pullRings(x, y, t, k = 1, R = 1300) {
  if (k <= 0.01) return '';
  const cols = ['#FF3D6E', '#FFB020', '#FFE14D', '#3DDC84', '#3D8BFF', '#A24BFF'];
  let g = '';
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.8 + i / 6) % 1, r = R * (1 - u);
    g += S.ellipse(x, y, r, r * 0.72, { fill: 'none', stroke: cols[i], 'stroke-width': f(8 + 18 * (1 - u)), opacity: f(0.5 * k * Math.min(1, u * 4)) });
  }
  let d = '';
  for (let i = 0; i < 18; i++) {
    const a = hash(i * 3.1) * Math.PI * 2 + t * 0.6, ph = (t * 1.6 + hash(i * 7.3)) % 1, r0 = R * 0.9 * (1 - ph), len = 120 + 160 * hash(i);
    d += `M${f(x + Math.cos(a) * r0)} ${f(y + Math.sin(a) * r0 * 0.72)} L${f(x + Math.cos(a) * (r0 + len))} ${f(y + Math.sin(a) * (r0 + len) * 0.72)}`;
  }
  g += S.path(d, ln(5, '#FFFFFF', 0.55 * k));
  return g + S.circle(x, y, 40 + 10 * Math.sin(t * 12), { fill: '#FFFFFF', opacity: f(0.7 * k) });
}

// ================================================================ hearts rising (hug)
function hearts(x, y, t, t0, n = 6, s = 1) {
  const a = t - t0;
  if (a < 0) return '';
  let g = '';
  for (let i = 0; i < n; i++) {
    const st = i * 0.35, u = ((a - st) % 2.1) / 2.1;
    if (a - st < 0) continue;
    const hx = x + (hash(i * 3.3) - 0.5) * 160 * s + Math.sin(u * 6 + i) * 16 * s, hy = y - u * 220 * s;
    const r = (14 + 8 * hash(i)) * s;
    g += S.path(`M${f(hx)} ${f(hy + r * 0.9)} C${f(hx - r * 1.6)} ${f(hy - r * 0.2)} ${f(hx - r * 0.7)} ${f(hy - r * 1.3)} ${f(hx)} ${f(hy - r * 0.4)} C${f(hx + r * 0.7)} ${f(hy - r * 1.3)} ${f(hx + r * 1.6)} ${f(hy - r * 0.2)} ${f(hx)} ${f(hy + r * 0.9)} Z`, { fill: '#FF5F9E', stroke: '#151515', 'stroke-width': f(3 * s), opacity: f(1 - u * u) });
  }
  return g;
}

module.exports = {
  camAt, camLerp, camMove, withShake, rumble, toScr, whip, flash, fill, letterbox, edgeDark,
  bedroom, garage, street, exterior, porch, COIL_S, coilRing,
  rainFX, bokeh, twinkle, sparkStream, flashlight, beam, toySpade, flyingShovel,
  opBanner, lossRow, chip, dragonTail, wiggle, tunnel, tunnelAt, memoryCards, hearts, pullRings, sleepers, mountainY,
};
