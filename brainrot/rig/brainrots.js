// The BRAINROTS of "What If Your BRAINROTS Came to Life?" — original absurd creatures from the (fictional) Roblox game
// Brainrot Base. Non-rig characters in the cut-out style of the rig: bold #151515 outlines, flat colours, simple shading.
//
//   Scatolino Gattolino (Common, $1/s)      BR.scatolino   tiny cardboard box-cat — the heart of the story
//   Pancakini Pinguino (Rare, $25/s)        BR.pancakini   pancake-stack penguin with a butter-pat hat
//   Calzino Volante (Epic, $300/s)          BR.calzino     flying striped sock-puppet with bat wings
//   Frigorifero Rex (Legendary, $2,500/s)   BR.frigorifero retro fridge T-rex, the door is the jaw
//   Lampadina Lumacona (Mythic, $40,000/s)  BR.lampadina   giant snail with a light-bulb shell
//   Spaghettone Dragone (SECRET, $1M/s)     BR.spaghettone giant spaghetti dragon (+ BR.spaghettino, the baby)
//   crowd fodder: tostapane, gommarello, pizzapollo, ombrellino, cactusko (cheap, LOD for tiny sizes)
//
// Conventions (docs/BRAINROTS.md):
//  * BR.<key>({ x, y, s, t, ...opts }) or BR.draw(key, opts) → SVG string. (x, y) = feet / bottom-centre on the ground;
//    s = the SAME s as the actors next to them (hero ≈ 950 tall at s 1), so every creature has its true size vs the hero.
//  * Everything idles from t (bob, blink, flap, wobble) deterministically — no randomness, no filters/masks/blend modes.
//  * BR.ALL[key] = { name, chant, rarity, perSec, height, w, h }, BR.SIZE[key] = { w, h } (s 1), BR.anchor(key, opts, which),
//    BR.fit(key, box), BR.speaking(t) (Scatolino's squeak from the voice track).
'use strict';

const S = require('./svg');
const F = require('./face');
const { f, clamp, lerp, ease } = S;

const LINE = '#151515';
const ol = (fill, w = 6) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const ln = (w, col = LINE, op) => ({ fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
const P2 = (p) => `${f(p[0])} ${f(p[1])}`;
const f3 = (n) => { const v = Math.round(n * 1000) / 1000; return Object.is(v, -0) ? '0' : String(v); };
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const T = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, s);
const TF = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, s);
const cid = (p) => S.uid('brr' + p);
const clipped = (d, fill, inner, w = 6) => { const id = cid('c'); return S.clipDef(id, S.path(d)) + S.path(d, { fill }) + (inner ? S.g(inner, null, { 'clip-path': `url(#${id})` }) : '') + (w ? S.path(d, ol('none', w)) : ''); };
const ring = (x, y, r) => `M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z `;
// a cloud of overlapping circles with ONE outline around the union (two paths, any number of circles)
function puffs(circles, fill, w = 6, lineCol = LINE) {
  return S.path(circles.map(([x, y, r]) => ring(x, y, r + w / 2)).join(''), { fill: lineCol }) + S.path(circles.map(([x, y, r]) => ring(x, y, Math.max(0.5, r - w / 2))).join(''), { fill });
}
// thick outlined stroke ("tube"): outline + colour
const band = (d, w, col, ow = 6) => S.path(d, ln(w + ow * 2)) + S.path(d, ln(w, col));
const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const A_ = hex2(a), B_ = hex2(b); return toHex(A_.map((v, i) => v + (B_[i] - v) * k)); };
const shade = (h, k = 0.82) => toHex(hex2(h).map((v) => v * k));
const smooth = (u) => u * u * (3 - 2 * u);
const rot2 = (p, c, deg) => { const a = (deg * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a); const dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs]; };
// argument normaliser: fn({ x, y, s, ...opts }) or fn(x, y, s, opts)
function A(args, defs = {}) {
  const o = { x: 0, y: 0, s: 1, rot: 0, t: 0, ...defs };
  if (args.length === 1 && args[0] && typeof args[0] === 'object') return Object.assign(o, Object.fromEntries(Object.entries(args[0]).filter(([, v]) => v !== undefined)));
  ['x', 'y', 's', 'rot'].forEach((n, i) => { if (args[i] !== undefined && typeof args[i] !== 'object') o[n] = args[i]; });
  for (const a of args) if (a && typeof a === 'object') Object.assign(o, Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)));
  return o;
}
// final placement: authored units * K → hero units at s, around the feet
const place = (o, inner, K = 1, flipX = false) => S.g(inner, `translate(${f(o.x)} ${f(o.y)})${o.rot ? ` rotate(${f(o.rot)})` : ''} scale(${f3((flipX ? -1 : 1) * o.s * K)} ${f3(o.s * K)})`);
const shadowE = (o, rx, ry = rx * 0.13, op = 1) => (o.shadow === false ? '' : S.ellipse(o.x, o.y, rx * o.s, ry * o.s, { fill: 'rgba(0,0,0,0.16)', opacity: op < 1 ? f(op) : undefined }));
// deterministic blink: 0..1 lid closure, one blink every `period` s (phase from seed)
function blinkAt(t, seed = 0, period = 3.4) {
  const u = (t + hash(seed) * period) % period;
  const d = 0.14;
  if (u < d) return Math.sin((u / d) * Math.PI);
  // a double blink now and then
  if (hash(Math.floor((t + hash(seed) * period) / period) + seed) > 0.7 && u > 0.22 && u < 0.22 + d) return Math.sin(((u - 0.22) / d) * Math.PI);
  return 0;
}
const sparkle = (x, y, r, col = '#FFE14D', w = 4) => {
  const d = `M${f(x)} ${f(y - r)} Q${f(x + r * 0.18)} ${f(y - r * 0.18)} ${f(x + r)} ${f(y)} Q${f(x + r * 0.18)} ${f(y + r * 0.18)} ${f(x)} ${f(y + r)} Q${f(x - r * 0.18)} ${f(y + r * 0.18)} ${f(x - r)} ${f(y)} Q${f(x - r * 0.18)} ${f(y - r * 0.18)} ${f(x)} ${f(y - r)} Z`;
  return S.path(d, { fill: col, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round' });
};
const heart = (x, y, r, col = '#FF4D6D', w = 4) => S.path(F.heartPath(x, y, r), ol(col, w));
const zzz = (x, y, t, k = 1, sz = 30, n = 3) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const u = (t * 0.45 + i / n) % 1;
    o += T('Z', x + u * sz * 1.6 + i * sz * 0.25, y - u * sz * 3.6, sz * (0.7 + 0.5 * i / n), '#FFFFFF', { stroke: LINE, 'stroke-width': sz * 0.18, 'paint-order': 'stroke', opacity: f(Math.sin(u * Math.PI) * k) });
  }
  return o;
};
// little sweat / water drop (tip up)
const drop = (x, y, r, col = '#8AD8FF', w = 3.5) => S.path(`M${f(x)} ${f(y - r * 2)} Q${f(x + r * 1.1)} ${f(y - r * 0.3)} ${f(x + r)} ${f(y + r * 0.2)} A${f(r)} ${f(r)} 0 1 1 ${f(x - r)} ${f(y + r * 0.2)} Q${f(x - r * 1.1)} ${f(y - r * 0.3)} ${f(x)} ${f(y - r * 2)} Z`, ol(col, w)) + S.ellipse(x - r * 0.35, y, r * 0.22, r * 0.38, { fill: '#FFFFFF', opacity: 0.8 });

// ---------------------------------------------------------------- 3/4 box camera (Scatolino, the fridge, the toaster)
// world: x right, y up, z toward the camera; yaw in degrees (+ turns the front face toward screen-right); pitch = how much
// of the top we see (sin of the camera tilt). Returns P(x,y,z) → screen [x, y] (y down), Z(x, z) depth, M(o, ux, uy) → an
// SVG matrix() that maps a flat local drawing (x right, y down) onto the plane through o spanned by ux, uy.
function boxCam(yaw, pitch = 0.34) {
  const th = (yaw * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th);
  const P = (x, y, z) => [x * c + z * s, -y + (-x * s + z * c) * pitch];
  const Z = (x, z) => -x * s + z * c;
  const M = (o, ux, uy) => {
    const O = P(o[0], o[1], o[2]), X = P(o[0] + ux[0], o[1] + ux[1], o[2] + ux[2]), Y = P(o[0] + uy[0], o[1] + uy[1], o[2] + uy[2]);
    return `matrix(${f3(X[0] - O[0])} ${f3(X[1] - O[1])} ${f3(Y[0] - O[0])} ${f3(Y[1] - O[1])} ${f(O[0])} ${f(O[1])})`;
  };
  return { P, Z, M, c, s, yaw };
}
const poly = (pts, r = 5) => S.roundedPath(pts, r);

// ====================================================================== SCATOLINO GATTOLINO — the tiny cardboard box-cat
// scatolino({ x, y, s, t, pose, face, look, turn, flip, flat, flatAxis, wet, dusty, crumple, hat, squeak, talk, ears, tail,
//             blink, lean, hop, bed, peek, lod, shadow })
//   (x, y) = feet on the ground. At s 1 he is ≈ 115 tall to the ear tips (0.12 of the hero: he fits in a hood).
//   pose: 'stand' (default) | 'walk' (t drives the steps; faces screen-left, flip → right) | 'hop' (hop 0..1 one jump, or t loops)
//         | 'sit' | 'wave' (paw up, waving with t) | 'sleep' (in Lulu's shoe-box bed: just the ears under a blanket; peek 0..1
//         lifts the eyes over the edge; bed:false = only the blanket lump) | 'belt' (riding the belt, looking around) | 'card'
//   face: 'happy' (default) neutral joy curious sad crying tired determined proud sleepy asleep shocked scared love excited
//         polite smug grumpy confused squish — or { name, eye:{type,pupil,upper,lower,tilt,look,gloss}, mouth, brows, blush, ears, fx }
//   turn −1..1 (3/4 yaw; − faces screen-left), flip mirrors the turn; look [x, y] eye direction.
//   flat 0..1 folds him flat like cardboard (flatAxis 'x' = a thin sheet that slips between bars, 'y' = pancaked under a door).
//   wet 0..1 soggy dark cardboard + drips + puddle; dusty 0..1 smudges + dust puffs; crumple 0..1 dents (0.35 default).
//   hat: 'tea' (tea-party hat) | 'top' | 'party' | 'crown'. squeak 0..1 = open mouth; by default (talk:true) the mouth
//   follows SCATOLINO's voice lines automatically (BR.speaking), and while he speaks an unset face comes from the line's tag.
const SCA = {
  front: '#D89D5F', side: '#B87D43', top: '#E9BA80', crease: '#9C6331', ink: '#3A281A', tape: '#F4E4B4', tapeEdge: '#C9AD76',
  stamp: '#D8412F', ear: '#F7A3B4', leg: '#C88B4F', paw: '#B47640', pad: '#FF9DB0', wet: '#7C4C25', dust: '#8C857A', blush: '#FF8C9E',
  mouth: '#5A1A26', tongue: '#FF7A90',
};
const SCA_K = 0.395;                                    // authored units → hero units (≈ 284 authored tall → 115 at s 1)
const SCA_DIM = { W: 200, H: 150, D: 160, LEG: 54, EAR: 74 };
const SCA_FACE = {
  neutral:    { eye: {}, mouth: 'w' },
  happy:      { eye: { pupil: 1.06, lower: 0.1 }, mouth: 'smile', blush: 0.7 },
  joy:        { eye: { type: 'happy' }, mouth: 'open', blush: 0.95, ears: [-6, 0] },
  curious:    { eye: { pupil: 1.22, look: [0.25, -0.35] }, mouth: 'o', ears: [-16, 0, 26, 0.12], tilt: 7 },
  sad:        { eye: { pupil: 1.28, upper: 0.2, tilt: -0.5, look: [0, 0.45], gloss: true }, brows: 'sad', mouth: 'frown', ears: [40, 0.45], blush: 0.25 },
  crying:     { eye: { pupil: 1.28, upper: 0.18, tilt: -0.5, look: [0, 0.3], gloss: true }, brows: 'sad', mouth: 'wobble', ears: [46, 0.5], fx: ['tears'] },
  tired:      { eye: { upper: 0.56, pupil: 0.92, look: [0, 0.35], tilt: -0.2 }, mouth: 'pant', ears: [44, 0.5], fx: ['bags', 'sweat'] },
  determined: { eye: { upper: 0.3, tilt: 0.55, pupil: 0.86 }, brows: 'firm', mouth: 'flat', ears: [-12, 0.06] },
  proud:      { eye: { type: 'happy' }, mouth: 'smug', blush: 0.8, ears: [-4, 0], tilt: -5, fx: ['sparkles'] },
  sleepy:     { eye: { upper: 0.74, tilt: -0.15 }, mouth: 'yawn', ears: [28, 0.3], fx: ['zzz'] },
  asleep:     { eye: { type: 'closed' }, mouth: 'w', ears: [30, 0.35], blush: 0.4, fx: ['zzz'] },
  shocked:    { eye: { pupil: 0.42 }, mouth: 'O', ears: [-8, 0, -8, 0, 1.16], fx: ['exclaim'] },
  scared:     { eye: { pupil: 0.55, look: [0.35, 0] }, brows: 'sad', mouth: 'wobble', ears: [42, 0.62], fx: ['sweat'] },
  love:       { eye: { type: 'heart' }, mouth: 'smile', blush: 1, fx: ['hearts'] },
  excited:    { eye: { type: 'star' }, mouth: 'open', blush: 0.7, ears: [-10, 0], fx: ['sparkles'] },
  polite:     { eye: { type: 'happy' }, mouth: 'w', blush: 0.85 },
  smug:       { eye: { upper: 0.5, look: [0.55, 0] }, mouth: 'smug', ears: [6, 0.1] },
  grumpy:     { eye: { upper: 0.42, tilt: 0.5 }, brows: 'firm', mouth: 'frown', ears: [34, 0.6], fx: ['anger'] },
  confused:   { eye: { pupil: 1 }, mouth: 'wobble', fx: ['question'], tilt: 9, ears: [-12, 0, 28, 0.2] },
  squish:     { eye: { type: 'squeeze' }, mouth: 'wobble', ears: [10, 0.2] },
};
// line tag → face while he speaks (unset face only)
const SCA_TAG = [[/sad|cry/, 'sad'], [/tired|exhaust/, 'tired'], [/curious|question/, 'curious'], [/polite/, 'polite'], [/happy|joy|excit/, 'joy']];
function scatolinoFace(t, speaker = 'SCATOLINO') {
  const V = vo();
  if (!V) return null;
  const l = V.lineAt(speaker, t, 0.25);
  if (!l) return null;
  const tags = (l.raw.match(/\[([^\]]*)\]/g) || []).join(' ').toLowerCase();
  for (const [re, nm] of SCA_TAG) if (re.test(tags)) return nm;
  return 'happy';
}

function scaEye(side, sp, blink, lw, col, lod) {
  const cx = side * 47, cy = -88, rx = 28, ry = 33;
  let type = sp.type || 'open';
  const ink = LINE;
  if (type === 'open' && blink > 0.6) type = 'closed';
  if (type === 'happy') return S.path(`M${f(cx - 17)} ${f(cy + 9)} Q${f(cx)} ${f(cy - 22)} ${f(cx + 17)} ${f(cy + 9)}`, ln(lw * 1.05, ink));
  if (type === 'closed') return S.path(`M${f(cx - 18)} ${f(cy + 2)} Q${f(cx)} ${f(cy + 15)} ${f(cx + 18)} ${f(cy + 2)}`, ln(lw * 1.05, ink));
  if (type === 'heart') return heart(cx, cy + 2, 19, '#FF4D6D', lw * 0.75) + S.ellipse(cx - 7, cy - 6, 4, 3, { fill: '#FFFFFF', opacity: 0.8 });
  if (type === 'star') return S.path(F.starPath(cx, cy, 27, 12), ol('#FFE14D', lw * 0.75));
  if (type === 'squeeze') { const k = -side; return S.pline([[cx - k * 15, cy - 15], [cx + k * 12, cy], [cx - k * 15, cy + 15]], ln(lw * 1.05, ink)); }
  if (type === 'x') return S.path(`M${f(cx - 13)} ${f(cy - 13)} L${f(cx + 13)} ${f(cy + 13)} M${f(cx + 13)} ${f(cy - 13)} L${f(cx - 13)} ${f(cy + 13)}`, ln(lw * 1.05, ink));
  if (lod === 0) { // tiny: black bean eyes
    const up = Math.max(sp.upper || 0, blink);
    return S.ellipse(cx + (sp.look ? sp.look[0] * 5 : 0), cy + 3, 15, 19 * (1 - up * 0.8), { fill: ink });
  }
  const look = sp.look || [0, 0];
  const pr = Math.min(24, 17 * (sp.pupil ?? 1));
  const px = cx + look[0] * rx * 0.44 - side * rx * 0.08, py = cy + 3 + look[1] * ry * 0.36;
  const id = cid('se');
  let e = S.clipDef(id, S.ellipse(cx, cy, rx, ry));
  let inner = S.ellipse(cx, cy, rx, ry, { fill: '#FFFFFF' });
  inner += S.circle(px, py, pr, { fill: ink });
  if (pr > 8) {
    inner += S.circle(px - pr * 0.34, py - pr * 0.4, pr * (sp.gloss ? 0.46 : 0.38), { fill: '#FFFFFF' }) + S.circle(px + pr * 0.36, py + pr * 0.34, pr * (sp.gloss ? 0.24 : 0.17), { fill: '#FFFFFF' });
    if (sp.gloss) inner += S.path(`M${f(px - pr * 0.7)} ${f(py + pr * 0.55)} Q${f(px)} ${f(py + pr * 0.95)} ${f(px + pr * 0.7)} ${f(py + pr * 0.55)}`, ln(2.5, '#FFFFFF', 0.85));
  }
  const up = clamp(Math.max(sp.upper || 0, blink), 0, 1), lo = clamp(sp.lower || 0, 0, 1), tilt = sp.tilt || 0;
  if (up > 0.01) {
    const yU = cy - ry + 2 * ry * up;
    const yAt = (x) => yU + tilt * ry * 0.55 * ((x - cx) / rx) * -side;
    const xa = cx - rx - 6, xb = cx + rx + 6;
    inner += S.path(`M${f(xa)} ${f(cy - ry - 10)} L${f(xb)} ${f(cy - ry - 10)} L${f(xb)} ${f(yAt(xb))} L${f(xa)} ${f(yAt(xa))} Z`, { fill: col });
    inner += S.path(`M${f(xa)} ${f(yAt(xa))} L${f(xb)} ${f(yAt(xb))}`, ln(lw * 0.8, ink));
  }
  if (lo > 0.01) {
    const yL = cy + ry - 2 * ry * lo;
    inner += S.path(`M${f(cx - rx - 6)} ${f(cy + ry + 10)} L${f(cx + rx + 6)} ${f(cy + ry + 10)} L${f(cx + rx + 6)} ${f(yL + 4)} Q${f(cx)} ${f(yL - 6)} ${f(cx - rx - 6)} ${f(yL + 4)} Z`, { fill: col });
    inner += S.path(`M${f(cx - rx)} ${f(yL + 3)} Q${f(cx)} ${f(yL - 6)} ${f(cx + rx)} ${f(yL + 3)}`, ln(lw * 0.6, ink));
  }
  e += S.g(inner, null, { 'clip-path': `url(#${id})` }) + S.ellipse(cx, cy, rx, ry, ol('none', lw * 0.8));
  return e;
}
function scaMouth(type, k, lw) {
  const ink = LINE, my = -55;
  const nose = S.path(`M-6 ${my - 9} L6 ${my - 9} Q2 ${my - 2} 0 ${my - 1} Q-2 ${my - 2} -6 ${my - 9} Z`, ol('#FF8FA3', lw * 0.45));
  const st = (d, w = lw * 0.72) => S.path(d, ln(w, ink));
  const open = (d, tongue = true) => S.path(d, ol(SCA.mouth, lw * 0.7)) + (tongue ? S.path(d, { fill: 'none' }) : '');
  if (k > 0.04) { // squeak / speaking: an open oval that follows the syllables
    const rx = 8 + 7 * k, ry = 3 + 15 * k;
    return nose + S.ellipse(0, my + 5 + ry * 0.55, rx, ry, ol(SCA.mouth, lw * 0.7)) + (k > 0.35 ? S.ellipse(0, my + 5 + ry * 1.05, rx * 0.62, ry * 0.42, { fill: SCA.tongue }) : '');
  }
  switch (type) {
    case 'smile': return nose + st(`M-21 ${my - 4} Q-11 ${my + 11} 0 ${my} Q11 ${my + 11} 21 ${my - 4}`);
    case 'open': return nose + open(`M-17 ${my} Q0 ${my + 3} 17 ${my} Q15 ${my + 22} 0 ${my + 23} Q-15 ${my + 22} -17 ${my} Z`) + S.ellipse(0, my + 17, 9, 5, { fill: SCA.tongue });
    case 'o': return nose + S.ellipse(0, my + 9, 6, 7.5, ol(SCA.mouth, lw * 0.6));
    case 'O': return nose + S.ellipse(0, my + 13, 11, 14, ol(SCA.mouth, lw * 0.7)) + S.ellipse(0, my + 20, 6.5, 4.5, { fill: SCA.tongue });
    case 'frown': return nose + st(`M-15 ${my + 12} Q0 ${my - 1} 15 ${my + 12}`);
    case 'wobble': return nose + st(`M-18 ${my + 8} Q-12 ${my + 2} -6 ${my + 8} Q0 ${my + 14} 6 ${my + 8} Q12 ${my + 2} 18 ${my + 8}`, lw * 0.6);
    case 'flat': return nose + st(`M-13 ${my + 6} L13 ${my + 5}`);
    case 'pant': return nose + open(`M-12 ${my + 1} Q0 ${my + 4} 12 ${my + 1} Q10 ${my + 14} 0 ${my + 15} Q-10 ${my + 14} -12 ${my + 1} Z`) + S.path(`M-6 ${my + 10} Q-7 ${my + 26} 0 ${my + 26} Q7 ${my + 26} 6 ${my + 10} Z`, ol(SCA.tongue, lw * 0.45));
    case 'yawn': return nose + S.ellipse(0, my + 12, 10, 13, ol(SCA.mouth, lw * 0.7)) + S.ellipse(0, my + 18, 6, 5, { fill: SCA.tongue });
    case 'smug': return nose + st(`M-15 ${my - 1} Q-8 ${my + 9} 0 ${my + 1} Q9 ${my + 8} 19 ${my - 8}`);
    case 'none': return '';
    default: return nose + st(`M-15 ${my - 2} Q-7.5 ${my + 9} 0 ${my} Q7.5 ${my + 9} 15 ${my - 2}`);
  }
}

function scatolino(...args) {
  const o = A(args, { pose: 'stand', face: null, look: null, turn: null, flip: false, flat: 0, flatAxis: 'x', wet: 0, dusty: 0, crumple: 0.35, hat: null, squeak: null, talk: true, ears: null, tail: 1, blink: null, lean: 0, hop: null, bed: true, peek: 0, lod: null, shadow: true, speaker: 'SCATOLINO', seed: 0 });
  if (o.pose === 'sleep') return scatolinoBed(o);
  const t = o.t || 0;
  const lod = o.lod ?? (o.s < 0.32 ? 0 : 1);
  const lw = lod === 0 ? 12 : 9;
  // ---- expression
  let face = o.face;
  const autoFace = o.talk && !face ? scatolinoFace(t, o.speaker) : null;
  if (!face) face = autoFace || (o.pose === 'held' ? 'shocked' : o.flat > 0.5 ? 'squish' : 'happy');
  const fz = typeof face === 'string' ? { name: face } : face;
  const base = SCA_FACE[fz.name] || SCA_FACE.happy;
  const eye = { ...(base.eye || {}), ...(fz.eye || {}) };
  if (o.look != null) eye.look = Array.isArray(o.look) ? o.look : [o.look, 0];
  if (o.flip && eye.look) eye.look = [-eye.look[0], eye.look[1]];
  const mouthT = fz.mouth || base.mouth || 'w';
  const brows = fz.brows !== undefined ? fz.brows : base.brows;
  const blush = fz.blush ?? base.blush ?? 0.45;
  const fx = fz.fx || base.fx || [];
  let squeak = o.squeak;
  if (squeak == null) squeak = o.talk ? speaking(t, o.speaker) : 0;
  const blink = o.blink ?? (fz.name === 'asleep' ? 0 : blinkAt(t, 3.1 + o.seed, 3.3));
  // ---- pose
  const flat = clamp(o.flat, 0, 1), fy = o.flatAxis === 'y';
  const wet = clamp(o.wet, 0, 1), dusty = clamp(o.dusty, 0, 1);
  let { W, H, D, LEG, EAR } = SCA_DIM;
  if (flat > 0) {
    const k = smooth(flat);
    if (fy) { H *= 1 - 0.72 * k; W *= 1 + 0.3 * k; D *= 1 + 0.2 * k; LEG *= 1 - 0.75 * k; EAR *= 1 - 0.5 * k; }
    else { W *= 1 - 0.7 * k; D *= 1 - 0.9 * k; H *= 1 + 0.14 * k; EAR *= 1 + 0.08 * k; }
  }
  const pose = o.pose;
  let turn = o.turn ?? (pose === 'walk' ? -0.72 : pose === 'card' ? -0.28 : -0.32);
  let lookAuto = null;
  if (pose === 'belt' && o.turn == null) { turn = -0.3 + 0.35 * Math.sin(t * 0.8); lookAuto = [0.75 * Math.sin(t * 0.8 + 0.6), -0.15 + 0.2 * Math.sin(t * 1.7)]; }
  if (lookAuto && o.look == null && !fz.eye?.look) eye.look = lookAuto;
  if (o.flip) turn = -turn;
  const yaw = clamp(turn, -1, 1) * 52;
  const cam = boxCam(yaw, 0.34);
  const dir = yaw < 0 ? -1 : 1;                   // screen direction the face points to
  let bob = 0, roll = (base.tilt || 0) * (o.flip ? -1 : 1) + (o.lean || 0) * (o.flip ? -1 : 1), sqx = 1, sqy = 1, air = 0;
  let breath = 1 + 0.018 * Math.sin(t * 3.1 + o.seed);
  const legs = [[-1, 1, 0], [1, -1, 0], [1, 1, Math.PI], [-1, -1, Math.PI]];   // [sx, sz, phase] diagonal pairs
  const legSt = legs.map(() => ({ dz: 0, lift: 0 }));
  if (pose === 'walk') {
    const p = t * Math.PI * 2 * 2.3;
    bob = 5 * Math.abs(Math.sin(p));
    roll += 3.2 * Math.sin(p);
    legs.forEach((L, i) => { const ph = p + L[2]; legSt[i] = { dz: 17 * Math.sin(ph), lift: 13 * Math.max(0, Math.cos(ph)) }; });
    breath = 1;
  } else if (pose === 'hop') {
    const u = o.hop != null ? clamp(o.hop, 0, 1) : (t * 0.9) % 1;
    if (u < 0.2) { const k = Math.sin((u / 0.2) * Math.PI * 0.5); sqy = 1 - 0.16 * k; sqx = 1 + 0.1 * k; }
    else if (u < 0.82) { const v = (u - 0.2) / 0.62; air = 150 * 4 * v * (1 - v); sqy = 1 + 0.12 * Math.max(0, 1 - v * 2.5); sqx = 1 - 0.06 * Math.max(0, 1 - v * 2.5); legSt.forEach((l) => { l.lift = -10; }); }
    else { const k = Math.sin(((u - 0.82) / 0.18) * Math.PI); sqy = 1 - 0.14 * k; sqx = 1 + 0.1 * k; }
  } else if (pose === 'sit') {
    LEG = 8;
  } else if (pose === 'wave') {
    roll += -dir * 3;
  }
  const lean = roll;
  // ---- colours (wet darkens, dusty greys)
  const tone = (c) => mix(mix(c, SCA.wet, wet * 0.42), SCA.dust, dusty * 0.18);
  const cF = tone(SCA.front), cS = tone(SCA.side), cT = tone(SCA.top), cL = tone(SCA.leg), cP = tone(SCA.paw);
  // ---- geometry
  const yb = LEG + bob;                            // box bottom
  const ytop = yb + H * breath;
  const Pp = cam.P;
  const jit = (i, a) => (hash(i * 3.7 + o.seed * 11 + a) - 0.5) * 2 * 7 * o.crumple;
  const corner = (sx, yy, sz, i) => { const p = Pp(sx * W / 2, yy, sz * D / 2); return [p[0] + jit(i, 1), p[1] + jit(i, 2) * 0.7]; };
  const C = {
    fbl: corner(-1, yb, 1, 0), fbr: corner(1, yb, 1, 1), ftr: corner(1, ytop, 1, 2), ftl: corner(-1, ytop, 1, 3),
    bbl: corner(-1, yb, -1, 4), bbr: corner(1, yb, -1, 5), btr: corner(1, ytop, -1, 6), btl: corner(-1, ytop, -1, 7),
  };
  const B0 = Pp(0, 0, 0);                         // pivot for roll / squash (feet centre)
  const bodyT = `translate(0 ${f(-air)}) rotate(${f(lean)} ${f(B0[0])} ${f(B0[1])}) translate(${f(B0[0])} ${f(B0[1])}) scale(${f3(sqx)} ${f3(sqy)}) translate(${f(-B0[0])} ${f(-B0[1])})`;
  let back = '', body = '', front = '', over = '';
  // ---- tail: a folded cardboard strip, behind the box, curling up on the far side
  if (o.tail && lod > 0 && !(flat > 0.6)) {
    const tb = Pp(0, yb + H * 0.62, -D / 2 + 6);
    const td = Math.abs(yaw) < 8 ? 1 : -dir;         // tail sticks out on the back side
    const sw = Math.sin(t * 2.6 + o.seed) * (pose === 'walk' ? 14 : 9);
    const happyWag = ['joy', 'excited', 'love', 'happy', 'proud'].includes(fz.name) ? 1 : 0.4;
    const droop = ['sad', 'crying', 'tired', 'scared'].includes(fz.name) ? 1 : 0;
    let pts;
    if (pose === 'sit') { const sx_ = td; pts = [Pp(sx_ * W * 0.4, 14, -D * 0.4), Pp(sx_ * (W / 2 + 60), 10, -D * 0.1), Pp(sx_ * (W / 2 + 40), 8, D / 2 + 50), Pp(sx_ * (W / 2 - 24 + sw * 0.4), 40, D / 2 + 34)]; }
    else if (droop) pts = [[tb[0], tb[1]], [tb[0] + td * 80, tb[1] + 10], [tb[0] + td * 118, tb[1] + 50 + sw * 0.4], [tb[0] + td * 132, tb[1] + 86]];
    else pts = [[tb[0], tb[1]], [tb[0] + td * 95, tb[1] - 6], [tb[0] + td * (120 + sw * happyWag), tb[1] - 92], [tb[0] + td * (78 + sw * 1.6 * happyWag), tb[1] - 118]];
    const d = `M${P2(pts[0])} C${P2(pts[1])} ${P2(pts[2])} ${P2(pts[3])}`;
    let tl = band(d, 20, cS, lw * 0.5);
    // fold ticks across the strip
    const bz = (u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * pts[0][k] + 3 * v * v * u * pts[1][k] + 3 * v * u * u * pts[2][k] + u * u * u * pts[3][k]); };
    let ticks = '';
    for (let i = 1; i <= 5; i++) {
      const u = 0.25 + i * 0.13; if (u > 0.97) break;
      const a = bz(u), b = bz(u + 0.02); const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1;
      ticks += `M${f(a[0] - (nx / nl) * 9)} ${f(a[1] - (ny / nl) * 9)} L${f(a[0] + (nx / nl) * 9)} ${f(a[1] + (ny / nl) * 9)} `;
    }
    tl += S.path(ticks, ln(3, SCA.crease, 0.8));
    if (pose === 'sit') front += tl; else back += tl;
  }
  // ---- legs (all drawn before the box: their tops hide under it)
  const legW = 32 * (fy ? 1 + flat * 0.4 : 1 - flat * 0.4);
  const fwd = [0, 1];                              // legs step along world z (the box faces +z)
  const legDraw = (i, raised) => {
    const [sx, sz] = legs[i];
    const lx = sx * W / 2 * (fy ? 0.72 + flat * 0.3 : 0.6), lz = sz * D / 2 * 0.72;
    const st = legSt[i];
    let top = Pp(lx, yb + 4, lz);
    if (raised) { const cc = Pp(sx * W / 2, yb + 18, D / 2); top = [cc[0] - sx * 12, cc[1]]; }
    top = rot2([top[0], top[1] - air], [B0[0], B0[1] - air], lean);
    let foot = Pp(lx, st.lift, lz + st.dz * fwd[1]);
    foot = [foot[0], foot[1] - air];
    if (air > 0 || pose === 'held') foot = [top[0] + (foot[0] - top[0]) * 0.4 + (pose === 'held' ? Math.sin(t * 7 + i) * 6 : 0), top[1] + 46];
    if (raised) {
      const sd = sx * (cam.c >= 0 ? 1 : -1);
      const wv = Math.sin(t * 9) * 16;
      foot = [top[0] + sd * (52 + wv * 0.5), top[1] - 92 - Math.abs(wv) * 0.3];
      foot = rot2(foot, [top[0] + sd * 30, top[1] - 10], sd * wv);
      const d = `M${P2(top)} Q${f(top[0] + sd * 58)} ${f(top[1] - 4)} ${P2(foot)}`;
      return band(d, legW, cL, lw * 0.5) + S.circle(foot[0], foot[1], legW * 0.62, ol(cP, lw * 0.55)) +
        (lod ? S.ellipse(foot[0], foot[1] + 2, 8, 7, { fill: SCA.pad }) + S.circle(foot[0] - 9, foot[1] - 8, 3.6, { fill: SCA.pad }) + S.circle(foot[0], foot[1] - 11, 3.6, { fill: SCA.pad }) + S.circle(foot[0] + 9, foot[1] - 8, 3.6, { fill: SCA.pad }) : '');
    }
    const d = `M${P2(top)} L${f(foot[0])} ${f(foot[1] - 8)}`;
    let g = band(d, legW, cL, lw * 0.5);
    // mitten paw: a rounded bump wider than the leg, toes facing the camera
    const pw = legW * 0.68, ph = legW * 0.5, fx_ = foot[0], fy_ = foot[1];
    g += S.path(`M${f(fx_ - pw)} ${f(fy_)} Q${f(fx_ - pw - 2)} ${f(fy_ - ph * 1.5)} ${f(fx_)} ${f(fy_ - ph * 1.55)} Q${f(fx_ + pw + 2)} ${f(fy_ - ph * 1.5)} ${f(fx_ + pw)} ${f(fy_)} Z`, ol(cP, lw * 0.55));
    if (lod) g += S.path(`M${f(fx_ - pw * 0.34)} ${f(fy_ - 1)} l0 -${f(ph * 0.7)} M${f(fx_ + pw * 0.34)} ${f(fy_ - 1)} l0 -${f(ph * 0.7)}`, ln(2.6, LINE, 0.75));
    return g;
  };
  const order = [0, 1, 2, 3].map((i) => ({ i, z: cam.Z(legs[i][0], legs[i][1]) })).sort((a, b) => a.z - b.z);
  const waveLeg = pose === 'wave' ? order[order.length - 1].i : -1;
  if (pose !== 'sit') for (const { i } of order) if (i !== waveLeg) back += legDraw(i, false);
  // ---- the box
  const fVis = cam.c > 0.02, rVis = cam.s < -0.02, lVis = cam.s > 0.02;
  const face4 = (a, b, c_, d, fill, inner = '', w = lw) => {
    const dd = poly([a, b, c_, d], 6);
    return inner ? clipped(dd, fill, inner, w) : S.path(dd, ol(fill, w));
  };
  // decorations drawn flat in each face's own plane
  const mFront = cam.M([0, yb, D / 2], [1, 0, 0], [0, -1 * breath, 0]);
  const mRight = cam.M([W / 2, yb, D / 2], [0, 0, -1], [0, -1 * breath, 0]);
  const mLeft = cam.M([-W / 2, yb, -D / 2], [0, 0, 1], [0, -1 * breath, 0]);
  const mTop = cam.M([0, ytop, 0], [1, 0, 0], [0, 0, 1]);
  const wetInner = (w, h, k) => (k > 0 ? S.path(`M${f(-w / 2 - 10)} ${f(-h * 0.42 * k)} Q${f(-w / 4)} ${f(-h * 0.5 * k)} 0 ${f(-h * 0.4 * k)} T${f(w / 2 + 10)} ${f(-h * 0.44 * k)} L${f(w / 2 + 10)} 10 L${f(-w / 2 - 10)} 10 Z`, { fill: SCA.wet, opacity: f(0.35 * k) }) : '');
  const dustInner = (w, h, k, sd) => (k > 0 ? [0, 1, 2, 3].map((i) => S.ellipse((hash(i + sd) - 0.5) * w * 0.8, -h * (0.15 + 0.7 * hash(i * 2 + sd)), 18 + 14 * hash(i * 3 + sd), 10 + 8 * hash(i * 5 + sd), { fill: '#8F8A80', opacity: f(0.32 * k) })).join('') : '');
  // side faces
  if (rVis) {
    let inner = '';
    if (lod && D > 60 && H > 70) {
      // THIS SIDE UP arrows + the red MEOW stamp
      const ax = D * 0.3, ay = -H * 0.8;
      inner += S.path(`M${f(ax - 12)} ${f(ay + 16)} L${f(ax - 12)} ${f(ay - 6)} M${f(ax - 20)} ${f(ay + 2)} L${f(ax - 12)} ${f(ay - 9)} L${f(ax - 4)} ${f(ay + 2)} M${f(ax + 12)} ${f(ay + 16)} L${f(ax + 12)} ${f(ay - 6)} M${f(ax + 4)} ${f(ay + 2)} L${f(ax + 12)} ${f(ay - 9)} L${f(ax + 20)} ${f(ay + 2)} M${f(ax - 22)} ${f(ay + 22)} L${f(ax + 22)} ${f(ay + 22)}`, ln(4.5, SCA.ink, 0.85));
      inner += S.g(S.rect(-34, -13, 68, 26, 3, { fill: 'none', stroke: SCA.stamp, 'stroke-width': 3.5, opacity: 0.9 }) + T('MEOW', 0, 8, 21, SCA.stamp, { opacity: 0.9, 'letter-spacing': 1 }), `translate(${f(D * 0.62)} ${f(-H * 0.36)}) rotate(-8)`);
      inner += dustInner(D, H, dusty, 7);
    }
    inner = S.g(wetInner(D * 2, H, wet) + inner, mRight);
    body += face4(C.fbr, C.bbr, C.btr, C.ftr, cS, inner);
  }
  if (lVis) {
    let inner = '';
    if (lod && D > 60 && H > 70) {
      const ax = D * 0.66, ay = -H * 0.78;
      inner += S.path(`M${f(ax - 12)} ${f(ay + 16)} L${f(ax - 12)} ${f(ay - 6)} M${f(ax - 20)} ${f(ay + 2)} L${f(ax - 12)} ${f(ay - 9)} L${f(ax - 4)} ${f(ay + 2)} M${f(ax + 12)} ${f(ay + 16)} L${f(ax + 12)} ${f(ay - 6)} M${f(ax + 4)} ${f(ay + 2)} L${f(ax + 12)} ${f(ay - 9)} L${f(ax + 20)} ${f(ay + 2)} M${f(ax - 22)} ${f(ay + 22)} L${f(ax + 22)} ${f(ay + 22)}`, ln(4.5, SCA.ink, 0.85));
      inner += S.g(S.rect(-34, -13, 68, 26, 3, { fill: 'none', stroke: SCA.stamp, 'stroke-width': 3.5, opacity: 0.9 }) + T('MEOW', 0, 8, 21, SCA.stamp, { opacity: 0.9 }), `translate(${f(D * 0.4)} ${f(-H * 0.34)}) rotate(6)`);
      inner += dustInner(D, H, dusty, 9);
    }
    inner = S.g(wetInner(D * 2, H, wet) + inner, mLeft);
    body += face4(C.bbl, C.fbl, C.ftl, C.btl, cS, inner);
  }
  // top face: tape strip along the seam
  {
    let inner = '';
    if (lod) {
      inner += S.rect(-17, -D / 2 - 8, 34, D + 16, 0, { fill: SCA.tape, opacity: 0.92 }) + S.path(`M-17 ${f(-D / 2 - 8)} L-17 ${f(D / 2 + 8)} M17 ${f(-D / 2 - 8)} L17 ${f(D / 2 + 8)}`, ln(2.5, SCA.tapeEdge));
      inner += S.path(`M${f(-W / 2)} ${f(D * 0.1)} L-17 ${f(D * 0.08)} M17 ${f(D * 0.1)} L${f(W / 2)} ${f(D * 0.12)}`, ln(2.5, SCA.crease, 0.35));
      if (wet > 0) inner += S.circle(-W * 0.25, -D * 0.1, 6, { fill: '#FFFFFF', opacity: f(0.6 * wet) }) + S.circle(W * 0.3, D * 0.15, 4, { fill: '#FFFFFF', opacity: f(0.6 * wet) });
      inner += dustInner(W, D * 1.2, dusty, 3);
    }
    body += face4(C.ftl, C.ftr, C.btr, C.btl, cT, inner ? S.g(inner, mTop) : '');
  }
  // front face: the face!
  if (fVis) {
    let inner = '';
    // soft bottom shade + top-left sheen (cardboard is matte: very subtle)
    inner += S.rect(-W / 2 - 10, -H * 0.22, W + 20, H * 0.3, 0, { fill: '#7A4A20', opacity: 0.1 });
    inner += wetInner(W, H, wet);
    if (lod && o.crumple > 0.1) inner += S.path(`M${f(-W * 0.48)} ${f(-H * 0.7)} Q${f(-W * 0.36)} ${f(-H * 0.6)} ${f(-W * 0.42)} ${f(-H * 0.38)}`, ln(3, SCA.crease, 0.45 * Math.min(1, o.crumple * 2)));
    if (lod && flat > 0.15 && !fy) for (let i = -2; i <= 2; i++) inner += S.path(`M${f(i * 30)} ${f(-H)} L${f(i * 30 + (i % 2 ? 12 : -12))} ${f(-H * 0.5)} L${f(i * 30)} 0`, ln(5, SCA.crease, 0.7 * flat));
    if (lod && flat > 0.15 && fy) inner += S.path(`M${f(-W / 2)} ${f(-H * 0.5)} L${f(W / 2)} ${f(-H * 0.5)}`, ln(5, SCA.crease, 0.7 * flat));
    inner += dustInner(W, H, dusty, 1);
    // tape tab hanging over the front edge (one corner peels when wet)
    if (lod) inner += S.path(`M-17 ${f(-H - 6)} L17 ${f(-H - 6)} L17 ${f(-H + 16 + wet * 6)} L9 ${f(-H + 19 + wet * 10)} L0 ${f(-H + 15)} L-9 ${f(-H + 19)} L-17 ${f(-H + 15)} Z`, { fill: SCA.tape, opacity: 0.95, stroke: SCA.tapeEdge, 'stroke-width': 2.5 });
    // face features (y: 0 = box bottom, −150 = top). squash them a bit when the box is pancaked
    let fc = '';
    if (blush > 0 && lod) fc += S.ellipse(-70, -54, 13, 7, { fill: SCA.blush, opacity: f(0.75 * blush) }) + S.ellipse(70, -54, 13, 7, { fill: SCA.blush, opacity: f(0.75 * blush) });
    if (lod) fc += S.path('M70 -64 L96 -70 M72 -54 L97 -52 M-70 -64 L-96 -70 M-72 -54 L-97 -52', ln(3, SCA.ink, 0.75));
    fc += scaEye(-1, eye, blink, lw, cF, lod) + scaEye(1, eye, blink, lw, cF, lod);
    if (lod) fc += scaMouth(mouthT, squeak, lw);
    else fc += S.path('M-9 -53 Q-4.5 -46 0 -52 Q4.5 -46 9 -53', ln(lw * 0.6));
    if (brows && lod) {
      const bd = brows === 'sad' ? 'M-30 -130 L-62 -120 M30 -130 L62 -120' : brows === 'firm' ? 'M-26 -118 L-62 -130 M26 -118 L62 -130' : brows;
      fc += S.path(bd, ln(5.5, SCA.ink));
    }
    if (fx.includes('bags') && lod) fc += S.path('M-66 -52 Q-46 -44 -26 -52 M26 -52 Q46 -44 66 -52', ln(3.5, '#8C6BB8', 0.75));
    if (fx.includes('tears')) for (const sx of [-1, 1]) fc += S.path(`M${sx * 46 - 9} -62 Q${sx * 46 - 12} -30 ${sx * 46 - 5} -6 L${sx * 46 + 9} -6 Q${sx * 46 + 8} -32 ${sx * 46 + 10} -62 Z`, { fill: '#8FD4FF', stroke: LINE, 'stroke-width': 3, opacity: 0.95 });
    // folded flat: the features squash less than the box and bulge over its edges (drawn unclipped)
    let fcOut = '';
    if (flat > 0.02) { const kx = fy ? 1 : clamp((W / 200) * 1.25, 0.55, 1), ky = fy ? clamp((H / 150) * 1.25, 0.5, 1) : 1; fcOut = S.g(fc, `translate(0 ${f(-H / 2)}) scale(${f3(kx)} ${f3(ky)}) translate(0 75)`); fc = ''; }
    inner += fc;
    body += face4(C.fbl, C.fbr, C.ftr, C.ftl, cF, S.g(inner, mFront)) + (fcOut ? S.g(fcOut, mFront) : '');
  }
  // ---- ears: the front flaps, cut into cat ears (in the front plane, just behind the front edge)
  const earSpec = fz.ears || base.ears || [0, 0];
  const twitch = (o.ears == null && (t + o.seed * 1.7) % 4.3 < 0.25) ? Math.sin(((t + o.seed * 1.7) % 4.3) / 0.25 * Math.PI) * 14 : 0;
  const earsOv = o.ears != null ? (Array.isArray(o.ears) ? o.ears : [o.ears * 40, o.ears * 0.4]) : null;
  const es = earsOv || earSpec;
  const droopWet = wet * 16 + (pose === 'walk' ? Math.sin(t * Math.PI * 2 * 2.3) * 4 : 0);
  const earOne = (side) => {
    const angL = es[0] ?? 0, foldL = es[1] ?? 0, angR = es[2] ?? angL, foldR = es[3] ?? foldL, stretch = es[4] ?? 1;
    const ang = (side < 0 ? angL : angR) + droopWet + (side > 0 ? twitch : 0), fold = clamp((side < 0 ? foldL : foldR) + wet * 0.2, 0, 1);
    const ze = D / 2 - 10;
    const xo = side * (W / 2 - 3), xi = side * (W / 2 - Math.min(80, W * 0.42));
    const mid = [(xo + xi) / 2, ytop - 2];
    const eh = EAR * stretch;
    let tip = [side * (W / 2 - Math.min(16, W * 0.08)), ytop + eh];
    const a = (-side * ang * Math.PI) / 180;
    const rel = [tip[0] - mid[0], tip[1] - mid[1]];
    let rx_ = rel[0] * Math.cos(a) - rel[1] * Math.sin(a), ry_ = rel[0] * Math.sin(a) + rel[1] * Math.cos(a);
    const fa = fold * 1.35;
    const tz = ze - ry_ * Math.sin(fa); ry_ = ry_ * Math.cos(fa);
    const T3 = [mid[0] + rx_, mid[1] + ry_, tz];
    const pO = Pp(xo, ytop - 2, ze), pI = Pp(xi, ytop - 2, ze), pT = Pp(...T3);
    const back_ = Math.cos(fa) < 0.35 || !fVis;
    let g = S.path(poly([pO, pT, pI], 7), ol(back_ ? cS : cF, lw));
    if (!back_ && lod) {
      const k = 0.56, cxx = (pO[0] + pI[0] + pT[0]) / 3, cyy = (pO[1] + pI[1] + pT[1]) / 3 + 6;
      const sh = (p) => [cxx + (p[0] - cxx) * k, cyy + (p[1] - cyy) * k];
      g += S.path(poly([sh(pO), sh(pT), sh(pI)], 4), { fill: SCA.ear });
    }
    return g;
  };
  body += earOne(-1) + earOne(1);
  // ---- hat (sits on the top face, between the ears)
  if (o.hat) body += scaHat(o.hat, Pp(0, ytop, 0), lw, t, cam);
  // raised paw (wave) in front of the box
  if (waveLeg >= 0) front += legDraw(waveLeg, true);
  // sit: front paws peeking under the box
  if (pose === 'sit') for (const sx of [-1, 1]) { const p = Pp(sx * W * 0.24, 6, D / 2 + 2); front += S.ellipse(p[0], p[1] - 4, 21, 13, ol(cP, lw * 0.55)) + (lod ? S.path(`M${f(p[0] - 5)} ${f(p[1] + 3)} l0 -7 M${f(p[0] + 5)} ${f(p[1] + 3)} l0 -7`, ln(2.6, LINE, 0.8)) : ''); }
  // ---- screen-space fx around the head
  const hx = Pp(W / 2, ytop, 0), hl = Pp(-W / 2, ytop, 0);
  if (fx.includes('sweat')) over += drop(hx[0] + 26, hx[1] + 20 + 4 * Math.sin(t * 6), 9, '#8AD8FF', 3);
  if (fx.includes('exclaim')) over += T('!', hx[0] + 30, hx[1] - 50, 70, '#FFD21F', { stroke: LINE, 'stroke-width': 8, 'paint-order': 'stroke', transform: `rotate(12 ${f(hx[0] + 30)} ${f(hx[1] - 50)})` });
  if (fx.includes('question')) over += T('?', hx[0] + 34, hx[1] - 46, 66, '#FFFFFF', { stroke: LINE, 'stroke-width': 8, 'paint-order': 'stroke', transform: `rotate(14 ${f(hx[0] + 34)} ${f(hx[1] - 46)})` });
  if (fx.includes('zzz')) over += zzz(hx[0] + 10, hx[1] - 40, t, 1, 26);
  if (fx.includes('sparkles')) over += sparkle(hl[0] - 30, hl[1] - 40, 16 + 4 * Math.sin(t * 5), '#FFE14D', 3.5) + sparkle(hx[0] + 34, hx[1] - 70, 20 + 5 * Math.sin(t * 5 + 2), '#FFE14D', 3.5) + sparkle(hx[0] + 50, hx[1] + 40, 11, '#FFE14D', 3);
  if (fx.includes('hearts')) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; over += S.g(heart(0, 0, 12, '#FF4D6D', 3), `translate(${f(hx[0] + 10 + i * 22 + Math.sin(t * 3 + i) * 8)} ${f(hx[1] - 20 - u * 90)}) scale(${f(Math.sin(u * Math.PI))})`); }
  if (fx.includes('anger')) over += S.g(S.path('M-12 -4 Q-4 -4 -4 -12 M4 -12 Q4 -4 12 -4 M12 4 Q4 4 4 12 M-4 12 Q-4 4 -12 4', ln(5, '#E8243C')), `translate(${f(hx[0] + 26)} ${f(hx[1] - 30)}) scale(1.4)`);
  // ---- wet: drips from the bottom corners + puddle; dusty: puffs at the feet
  let under = '';
  if (wet > 0) {
    under += S.ellipse(B0[0], B0[1] + 2, (W * 0.75 + 40) * (0.6 + 0.4 * wet), 16 * (0.6 + 0.4 * wet), { fill: '#7FB8E8', opacity: f(0.45 * wet), stroke: '#5A90C8', 'stroke-width': 3 });
    for (const [k, c] of [[0, C.fbl], [1, C.fbr], [2, Pp(0, yb, D / 2)]]) {
      const u = (t * 1.3 + k * 0.37) % 1;
      over += drop(c[0], c[1] + 8 + u * u * (yb + 20) - air, 6.5, '#8AD8FF', 2.5).replace('<path', `<path opacity="${f(wet * (1 - u * 0.6))}"`);
    }
  }
  if (dusty > 0 && pose === 'walk') {
    const cs_ = [];
    for (let i = 0; i < 4; i++) { const u = (t * 1.4 + i / 4) % 1; cs_.push([B0[0] - dir * (40 + u * 90), B0[1] - 6 - u * 30, 10 + u * 18]); }
    under += S.g(puffs(cs_, '#D8CBB8', 0.01, '#D8CBB8'), null, { opacity: f(0.55 * dusty) });
  }
  const g = under + S.g(back + body + front + over, bodyT);
  let out = '';
  if (o.shadow && pose !== 'held') out += S.ellipse(o.x, o.y, (W * 0.5 + 34) * SCA_K * o.s * (1 - Math.min(0.5, air / 300)), 13 * SCA_K * o.s, { fill: 'rgba(0,0,0,0.18)' });
  return out + place(o, g, SCA_K);
}
// little hats for the tea party etc. (p = top-centre point of the box, screen coords inside the authored group)
function scaHat(kind, p, lw, t, cam) {
  const tilt = -8 + Math.sin(t * 1.4) * 1.5;
  let g = '';
  if (kind === 'top') {
    g += S.ellipse(0, 0, 46, 13, ol('#2A2633', lw * 0.7)) + S.path('M-28 -2 L-26 -58 Q0 -64 26 -58 L28 -2 Q0 6 -28 -2 Z', ol('#2A2633', lw * 0.7)) + S.path('M-27 -14 Q0 -8 27 -14 L27 -24 Q0 -18 -27 -24 Z', { fill: '#D8412F' });
  } else if (kind === 'party') {
    g += S.path('M-32 0 L0 -88 L32 0 Q0 10 -32 0 Z', ol('#5BC0FF', lw * 0.7)) + S.circle(-8, -24, 5, { fill: '#FFE14D' }) + S.circle(10, -46, 5, { fill: '#FF6FB5' }) + S.circle(-4, -64, 4, { fill: '#FFE14D' }) + S.circle(0, -92, 11, ol('#FF6FB5', lw * 0.6));
  } else if (kind === 'crown') {
    g += S.path('M-40 0 L-44 -44 L-22 -22 L0 -54 L22 -22 L44 -44 L40 0 Q0 8 -40 0 Z', ol('#FFD23F', lw * 0.7)) + S.circle(0, -12, 7, ol('#FF4D6D', 3)) + S.circle(-24, -10, 5, ol('#3D8BFF', 3)) + S.circle(24, -10, 5, ol('#3BD16F', 3));
  } else { // 'tea': a tiny pink tea-party hat with a ribbon, a daisy and a feather
    g += S.path('M18 -30 Q50 -82 64 -70 Q52 -60 24 -28 Z', ol('#FFF4D8', lw * 0.5));
    g += S.ellipse(0, 0, 58, 15, ol('#FF9EC4', lw * 0.7));
    g += S.path('M-32 -2 Q-34 -44 0 -46 Q34 -44 32 -2 Q0 8 -32 -2 Z', ol('#FF9EC4', lw * 0.7));
    g += S.path('M-33 -12 Q0 -4 33 -12 L33 -22 Q0 -14 -33 -22 Z', { fill: '#B98CFF' });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g += S.circle(22 + Math.cos(a) * 9, -16 + Math.sin(a) * 9, 6.5, ol('#FFFFFF', 2.5)); }
    g += S.circle(22, -16, 5, ol('#FFD23F', 2.5));
    g += S.path('M-20 -36 Q-12 -42 -4 -40', ln(4, '#FFFFFF', 0.6));
  }
  return S.g(g, `translate(${f(p[0])} ${f(p[1] + 4)}) rotate(${f(tilt)})`);
}
// Lulu's shoe-box bed (≈ 240 hero units wide at s 1, front wall ≈ 53 tall, lid headboard up to ≈ 150 — the same box as
// rig/extras.js X.shoeboxBed): pink box "SHOES", lid propped as a headboard, pillow, a dotted dish-towel blanket; Scatolino
// asleep under it at his true size with only his ears out (peek 0..1 lifts his eyes over the edge). bed:false → only the
// sleeping Scatolino + the blanket over him (≈ 170 wide); blanket:false → only him (ears + box, eyes when peeking), e.g.
// between X.shoeboxBed({ part: 'back' }) and X.shoeboxBed({ part: 'front' }) (whose front part has its own blanket).
const BED_K = 0.8;
function scatolinoBed(o) {
  const t = o.t || 0, lw = 10;
  const peek = clamp(o.peek || 0, 0, 1);
  const breath = Math.sin(t * 2.2 + (o.seed || 0)) * 3;
  const bed = o.bed !== false;
  let g = '';
  const bw = 300, bh = 66;
  const ex = bed ? -48 : 0;                        // Scatolino's centre (bed units)
  if (bed) {
    g += S.path(poly([[-bw / 2 - 16, -bh - 4], [bw / 2 + 16, -bh - 4], [bw / 2 + 12, -bh - 120], [-bw / 2 - 12, -bh - 120]], 10), ol('#FF8FB1', lw));
    g += S.path(`M${-bw / 2 - 16} ${-bh - 30} L${bw / 2 + 16} ${-bh - 30}`, ln(lw * 0.8)) + S.g(heart(0, 0, 13, '#FFFFFF', 4), `translate(${bw / 2 - 46} ${-bh - 76})`) + S.circle(bw / 2 - 84, -bh - 72, 6, { fill: '#FFFFFF', opacity: 0.8 }) + S.circle(bw / 2 - 8, -bh - 72, 6, { fill: '#FFFFFF', opacity: 0.8 });
    g += S.path(poly([[-bw / 2, -bh], [bw / 2, -bh], [bw / 2 - 14, -bh - 22], [-bw / 2 + 14, -bh - 22]], 4), ol('#E85A8A', lw * 0.8));
    g += S.path(`M${ex - 70} ${-bh - 22} Q${ex - 76} ${-bh - 52} ${ex - 44} ${-bh - 54} L${ex + 40} ${-bh - 52} Q${ex + 68} ${-bh - 50} ${ex + 64} ${-bh - 22} Q${ex + 58} ${-bh - 6} ${ex + 30} ${-bh - 6} L${ex - 44} ${-bh - 6} Q${ex - 68} ${-bh - 6} ${ex - 70} ${-bh - 22} Z`, ol('#FFFFFF', lw * 0.8)) + S.path(`M${ex - 56} ${-bh - 28} Q${ex} ${-bh - 36} ${ex + 50} ${-bh - 26}`, ln(3, '#D8DCEA'));
  }
  // Scatolino under the blanket, at his true size (authored in his own units, scaled into bed units)
  const sk = SCA_K / BED_K;
  const top = bed ? -bh - 30 : -40;                // blanket line
  const sy0 = top + 34 - peek * 36 + breath * 0.3; // his box bottom
  let sc = '';
  const ey = -150;
  const earP = (sx) => { const bx = sx * 52; return S.path(poly([[bx - 32, ey + 30], [bx + sx * 6, ey - 42 - breath * 0.6], [bx + 32, ey + 30]], 7), ol(SCA.front, lw / sk * 0.9)) + S.path(poly([[bx - 17, ey + 24], [bx + sx * 4, ey - 18], [bx + 17, ey + 24]], 4), { fill: SCA.ear }); };
  sc += earP(-1) + earP(1);
  sc += S.path(poly([[-96, ey + 22], [96, ey + 22], [96, 0], [-96, 0]], 8), ol(SCA.front, lw / sk * 0.9));
  if (peek > 0.15) {
    const k = clamp((peek - 0.15) / 0.5, 0, 1);
    const blk = o.blink ?? blinkAt(t, 3.1, 3.3);
    const fz = o.face || (peek > 0.6 ? 'happy' : 'sleepy');
    const fd = SCA_FACE[typeof fz === 'string' ? fz : fz.name] || SCA_FACE.happy;
    sc += S.g(scaEye(-1, { ...(fd.eye || {}) }, blk, 9, SCA.front, 1) + scaEye(1, { ...(fd.eye || {}) }, blk, 9, SCA.front, 1), `translate(0 ${f(ey + 100 + 60)})`, { opacity: f(k) });
  }
  g += S.g(sc, `translate(${ex} ${f(sy0)}) scale(${f3(sk)})`);
  // blanket (dish towel with dots) — the lump over him rises and falls
  const L = bed ? -bw / 2 + 6 : -90, R = bed ? bw / 2 - 6 : 90, Lb = bed ? -bh + 6 : 0;
  const crest = top - 10 + breath;
  const bl = `M${L} ${Lb} L${L} ${top + 18} Q${ex - 70} ${f(crest + 6)} ${ex} ${f(crest)} Q${ex + 80} ${f(crest + 6)} ${R} ${top + 10} L${R} ${Lb} Z`;
  let dots = '';
  for (let i = 0; i < 12; i++) dots += S.circle(L + 18 + (i % 6) * ((R - L - 20) / 5) + (Math.floor(i / 6) % 2) * 18, top + 16 + Math.floor(i / 6) * 28, 6, { fill: '#FFFFFF', opacity: 0.85 });
  if (o.blanket !== false) g += clipped(bl, '#7FB8FF', dots, lw) + S.path(`M${L + 6} ${top + 26} Q${ex - 70} ${f(crest + 16)} ${ex} ${f(crest + 10)} Q${ex + 80} ${f(crest + 16)} ${R - 6} ${top + 20}`, ln(5, '#FFFFFF', 0.75));
  if (bed) {
    g += S.path(poly([[-bw / 2 - 6, 0], [bw / 2 + 6, 0], [bw / 2, -bh], [-bw / 2, -bh]], 6), ol('#FF8FB1', lw));
    g += T('SHOES', 0, -bh / 2 + 12, 34, '#FFFFFF', { stroke: LINE, 'stroke-width': 6, 'paint-order': 'stroke', 'letter-spacing': 2 }) + S.circle(-110, -bh / 2, 6, { fill: '#FFFFFF', opacity: 0.8 }) + S.circle(110, -bh / 2, 6, { fill: '#FFFFFF', opacity: 0.8 });
  }
  if (peek < 0.5) g += zzz(ex + 60, top - 70, t, 1 - peek * 2, 32);
  const out = o.shadow !== false && bed ? S.ellipse(o.x, o.y, 160 * BED_K * o.s, 12 * o.s * BED_K, { fill: 'rgba(0,0,0,0.16)' }) : '';
  return out + place(o, g, BED_K);
}

// ====================================================================== PANCAKINI PINGUINO — the pancake-stack penguin (Rare)
// pancakini({ x, y, s, t, pose, face, look, flip, wobble, beak, syrup, lod, shadow })
//   (x, y) = feet. ≈ 340 tall at s 1 incl. the butter-pat hat (0.36 of the hero). Six pancakes wobble like a jelly tower.
//   pose: 'stand' (default, wobbling idle) | 'waddle' (t drives it; side-to-side rocking walk) | 'slide' (belly-slide on syrup,
//         facing screen-left, flip → right; (x, y) = belly on the ground; draw BR.syrupTrail behind him) | 'wave' (flipper)
//         | 'belt' | 'card'
//   face: 'happy' (default) | 'joy' | 'excited' | 'shocked' | 'scared' | 'sad' | 'sleepy' | 'proud' | 'derp'
//   beak 0..1 opens the beak (auto-flaps while he 'talks' if talk:true and you pass speaker), wobble 0..2 amplitude.
const PAN = { side: '#F0AE55', sideDk: '#D28A34', top: '#F8CC80', rim: '#B8701F', cream: '#FFFBF0', creamSh: '#EFE2CC', syrup: '#B95A16', syrupHi: '#F09A4A', butter: '#FFE27A', butterSh: '#F2C94C', beak: '#FF9A2E', beakDk: '#E0701A', foot: '#FF8A2A', berry: '#2E2C6E', berryHi: '#6A68C8' };
const PAN_STACK = [[78, 34], [96, 34], [104, 34], [105, 34], [100, 34], [91, 34], [79, 34], [65, 34]];    // [half-width, thickness] bottom → top
function pancakini(...args) {
  const o = A(args, { pose: 'stand', face: 'happy', look: null, flip: false, wobble: 1, beak: null, syrup: 1, lod: null, shadow: true, talk: false, speaker: null, seed: 0 });
  const t = o.t || 0, lod = o.lod ?? (o.s < 0.25 ? 0 : 1), lw = lod ? 6 : 9;
  const pose = o.pose;
  const face = typeof o.face === 'string' ? o.face : (o.face && o.face.name) || 'happy';
  let wob = o.wobble, rock = 0, lift = [0, 0], flapL = 0, flapR = 0, bodyY = 0;
  if (pose === 'waddle') {
    const p = t * Math.PI * 2 * 1.7;
    rock = 8 * Math.sin(p);
    lift = [Math.max(0, Math.sin(p)) * 16, Math.max(0, -Math.sin(p)) * 16];
    flapL = 14 + 10 * Math.sin(p * 2); flapR = 14 - 10 * Math.sin(p * 2);
    bodyY = -4 * Math.abs(Math.sin(p));
    wob *= 1.4;
  } else if (pose === 'wave') {
    flapR = 120 + 22 * Math.sin(t * 9);
    flapL = 8 + 4 * Math.sin(t * 2);
  } else {
    flapL = 8 + 5 * Math.sin(t * 2.2); flapR = 8 + 5 * Math.sin(t * 2.2 + 0.8);
  }
  if (face === 'excited' || face === 'joy') { flapL += 30 + 20 * Math.sin(t * 14); flapR += 30 + 20 * Math.sin(t * 14 + 1); }
  if (face === 'shocked' || face === 'scared') { flapL += 50; flapR += 50; }
  let beak = o.beak;
  if (beak == null) beak = o.speaker ? speaking(t, o.speaker) : (face === 'joy' || face === 'excited' || face === 'shocked' ? 0.7 : 0);
  // ---- the stack: 8 pancakes in an egg profile; each sways a bit later than the one below (jelly tower)
  const pads = [];
  let y = -22 + bodyY;
  PAN_STACK.forEach(([hw, h], i) => {
    const k = i / (PAN_STACK.length - 1);
    const dx = wob * (Math.sin(t * 3.1 - i * 0.5 + o.seed) * 8 * k + Math.sin(t * 1.7 - i * 0.3) * 3 * k);
    pads.push({ x: dx, y, hw, h, i, top: y - h / 2, bot: y + h / 2 });
    y -= h - 5;
  });
  const N = pads.length, topP = pads[N - 1], fp = pads[N - 2];
  const headY = topP.top;
  let g = '';
  // feet
  for (const sd of [-1, 1]) {
    const fx = sd * 40, fy = -lift[sd < 0 ? 0 : 1];
    g += S.path(`M${fx - 34} ${fy} Q${fx - 38} ${fy - 16} ${fx - 18} ${fy - 22} L${fx + 18} ${fy - 22} Q${fx + 38} ${fy - 16} ${fx + 34} ${fy} Q${fx + 22} ${fy - 6} ${fx + 12} ${fy} Q${fx} ${fy - 6} ${fx - 12} ${fy} Q${fx - 22} ${fy - 6} ${fx - 34} ${fy} Z`, ol(PAN.foot, lw));
  }
  // flippers: thin pancakes seen edge-on, tapering, hinged at the shoulders (behind the stack)
  const flipper = (sd, ang) => {
    const p = pads[5];
    const bx = p.x + sd * (p.hw - 12), by = p.y - 6;
    return S.g(S.path('M-14 -6 Q8 -22 24 -4 Q34 50 26 108 Q18 128 6 116 Q-8 70 -14 -6 Z', ol(PAN.side, lw)) + (lod ? S.path('M-6 4 Q14 50 12 104', ln(4, PAN.rim, 0.55)) + S.path('M18 0 Q26 50 20 100', ln(5, PAN.sideDk, 0.6)) : ''), `translate(${f(bx)} ${f(by)}) scale(${sd} 1) rotate(${f(-ang)} 0 0)`);
  };
  g += flipper(-1, flapL) + flipper(1, flapR);
  // pancakes bottom → top: a side band (front arcs of the top and bottom rims), browned underside, bubbles
  const E = 11;
  pads.forEach((p, i) => {
    const { x, hw, top, bot } = p, mid = (top + bot) / 2;
    const d = `M${f(x - hw)} ${f(top)} Q${f(x)} ${f(top + E * 2)} ${f(x + hw)} ${f(top)} Q${f(x + hw + 8)} ${f(mid)} ${f(x + hw - 2)} ${f(bot)} Q${f(x)} ${f(bot + E * 2)} ${f(x - hw + 2)} ${f(bot)} Q${f(x - hw - 8)} ${f(mid)} ${f(x - hw)} ${f(top)} Z`;
    // fill, browned underside (an explicit lower-half shape: no clip path), bubbles, sheen, outline
    g += S.path(d, { fill: PAN.side });
    if (lod) {
      g += S.path(`M${f(x - hw - 4)} ${f(mid + 4)} Q${f(x)} ${f(mid + 4 + E * 2)} ${f(x + hw + 4)} ${f(mid + 4)} Q${f(x + hw + 5)} ${f((mid + bot) / 2 + 2)} ${f(x + hw - 2)} ${f(bot)} Q${f(x)} ${f(bot + E * 2)} ${f(x - hw + 2)} ${f(bot)} Q${f(x - hw - 5)} ${f((mid + bot) / 2 + 2)} ${f(x - hw - 4)} ${f(mid + 4)} Z`, { fill: PAN.sideDk });
      g += S.path(`M${f(x - hw * 0.8)} ${f(top + 9)} Q${f(x - hw * 0.4)} ${f(top + 15)} ${f(x - hw * 0.05)} ${f(top + 16)}`, ln(4, '#FFFFFF', 0.4));
      for (let j = 0; j < 3; j++) g += S.circle(x - hw * 0.55 + j * hw * 0.55 + hash(i * 7 + j) * 10, mid + 2 + hash(i * 3 + j) * 4, 2.4, { fill: PAN.rim, opacity: 0.5 });
    }
    g += S.path(d, ol('none', lw));
  });
  // top face of the head pancake
  g += S.ellipse(topP.x, topP.top + 2, topP.hw - 1, E + 2, ol(PAN.top, lw));
  // whipped-cream belly (the penguin's white front)
  {
    const pa = pads[1], pb = pads[5];
    const cx = (pa.x + pb.x) / 2, top = pb.y - 2, bot = pa.bot + 6, rw = 70, ry = (bot - top) / 2, cy = (top + bot) / 2;
    const d = `M${f(cx)} ${f(top)} Q${f(cx + rw * 0.5)} ${f(top - 10)} ${f(cx + rw * 0.8)} ${f(top + ry * 0.3)} Q${f(cx + rw * 1.1)} ${f(cy + ry * 0.5)} ${f(cx + rw * 0.6)} ${f(bot - 4)} Q${f(cx)} ${f(bot + 10)} ${f(cx - rw * 0.6)} ${f(bot - 4)} Q${f(cx - rw * 1.1)} ${f(cy + ry * 0.5)} ${f(cx - rw * 0.8)} ${f(top + ry * 0.3)} Q${f(cx - rw * 0.5)} ${f(top - 10)} ${f(cx)} ${f(top)} Z`;
    g += S.path(d, ol(PAN.cream, lw));
    if (lod) g += S.path(`M${f(cx - rw * 0.45)} ${f(cy - ry * 0.1)} Q${f(cx - rw * 0.2)} ${f(cy - ry * 0.4)} ${f(cx + rw * 0.25)} ${f(cy - ry * 0.25)}`, ln(5, PAN.creamSh)) + S.path(`M${f(cx - rw * 0.5)} ${f(cy + ry * 0.45)} Q${f(cx)} ${f(cy + ry * 0.75)} ${f(cx + rw * 0.45)} ${f(cy + ry * 0.4)}`, ln(5, PAN.creamSh)) + S.circle(cx + rw * 0.4, top + 18, 5, { fill: '#FFFFFF' });
  }
  // maple-syrup glaze: the penguin's dark cap (V between the eyes) + long drips down both sides of the stack
  const fx = (fp.x + topP.x) / 2, eyY = fp.y - 2;
  if (o.syrup) {
    const p = topP, hw = p.hw;
    const L1 = 66 + 10 * Math.sin(t * 1.1), L2 = 96 + 12 * Math.sin(t * 0.9 + 1), L3 = 30 + 6 * Math.sin(t * 1.6 + 2);
    const yl = p.top + 6;
    let d = `M${f(p.x - hw - 2)} ${f(yl)} Q${f(p.x)} ${f(p.top - E - 14)} ${f(p.x + hw + 2)} ${f(yl)}`;
    // right side drip down the flank
    d += ` Q${f(p.x + hw + 10)} ${f(yl + 20)} ${f(fp.x + fp.hw + 4)} ${f(fp.y)} L${f(fp.x + fp.hw + 2)} ${f(fp.y + L1)} Q${f(fp.x + fp.hw - 8)} ${f(fp.y + L1 + 16)} ${f(fp.x + fp.hw - 18)} ${f(fp.y + L1)} L${f(fp.x + fp.hw - 18)} ${f(fp.y + 8)}`;
    // cap edge: over the right eye, V down between the eyes, over the left eye
    d += ` Q${f(fx + 44)} ${f(eyY - 34)} ${f(fx + 14)} ${f(eyY - 24)} Q${f(fx + 4)} ${f(eyY - 16)} ${f(fx)} ${f(eyY - 6 + L3 * 0.15)} Q${f(fx - 4)} ${f(eyY - 16)} ${f(fx - 14)} ${f(eyY - 24)} Q${f(fx - 44)} ${f(eyY - 34)} ${f(fp.x - fp.hw + 18)} ${f(fp.y + 4)}`;
    // left side long drip
    d += ` L${f(fp.x - fp.hw + 18)} ${f(fp.y + L2)} Q${f(fp.x - fp.hw + 8)} ${f(fp.y + L2 + 18)} ${f(fp.x - fp.hw - 2)} ${f(fp.y + L2)} L${f(fp.x - fp.hw - 4)} ${f(fp.y)} Q${f(p.x - hw - 10)} ${f(yl + 20)} ${f(p.x - hw - 2)} ${f(yl)} Z`;
    g += S.path(d, ol(PAN.syrup, lw * 0.9));
    if (lod) g += S.path(`M${f(p.x - hw * 0.55)} ${f(p.top - 2)} Q${f(p.x - hw * 0.15)} ${f(p.top - 10)} ${f(p.x + hw * 0.25)} ${f(p.top - 6)}`, ln(5, PAN.syrupHi, 0.85)) + S.path(`M${f(fp.x - fp.hw + 6)} ${f(fp.y + 10)} l0 ${f(L2 - 16)}`, ln(4, PAN.syrupHi, 0.7));
  }
  // face: blueberry eyes + beak
  const look = o.look != null ? (Array.isArray(o.look) ? o.look : [o.look, 0]) : [0, 0];
  const bl = blinkAt(t, 5.3 + o.seed, 3.9);
  const berry = (sd) => {
    const ex = fx + sd * 30 + look[0] * 5, ey = eyY + look[1] * 4;
    if (face === 'joy' || face === 'proud' || (bl > 0.6 && face !== 'shocked')) return S.path(`M${f(ex - 15)} ${f(ey + 6)} Q${f(ex)} ${f(ey - 15)} ${f(ex + 15)} ${f(ey + 6)}`, ln(lw * 1.2, PAN.berry));
    if (face === 'sleepy') return S.path(`M${f(ex - 14)} ${f(ey)} Q${f(ex)} ${f(ey + 10)} ${f(ex + 14)} ${f(ey)}`, ln(lw * 1.1, PAN.berry));
    if (face === 'excited') return S.path(F.starPath(ex, ey, 20, 9), ol('#FFE14D', lw * 0.8));
    const big = face === 'shocked' || face === 'scared';
    const r = big ? 11 : 16;
    let e = '';
    if (big) e += S.circle(ex, ey, 20, ol('#FFFFFF', lw * 0.8));
    e += S.circle(ex, ey, r, ol(PAN.berry, lw * 0.8));
    if (lod) e += S.path(`M${f(ex - 4)} ${f(ey - r + 2)} L${f(ex)} ${f(ey - r + 7)} L${f(ex + 4)} ${f(ey - r + 2)}`, ln(2.5, '#14123A')) + S.circle(ex - r * 0.38, ey - r * 0.2, r * 0.32, { fill: '#FFFFFF' }) + S.circle(ex + r * 0.35, ey + r * 0.35, r * 0.14, { fill: '#FFFFFF', opacity: 0.8 });
    if (face === 'sad') e += S.path(`M${f(ex - 14)} ${f(ey - 24 + (sd > 0 ? 6 : -2))} L${f(ex + 14)} ${f(ey - 24 + (sd > 0 ? -2 : 6))}`, ln(5, '#5A2A10'));
    return e;
  };
  g += berry(-1) + berry(1);
  if (lod && ['happy', 'joy', 'proud', 'excited'].includes(face)) g += S.ellipse(fx - 50, eyY + 20, 11, 6, { fill: '#FF7F8F', opacity: 0.65 }) + S.ellipse(fx + 50, eyY + 20, 11, 6, { fill: '#FF7F8F', opacity: 0.65 });
  // beak (opens like a little mouth)
  {
    const bx = fx, by = eyY + 14, op = clamp(beak, 0, 1) * 16;
    if (op > 1) g += S.path(`M${f(bx - 14)} ${f(by + 4)} Q${f(bx)} ${f(by + 8 + op)} ${f(bx + 14)} ${f(by + 4)} L${f(bx + 2)} ${f(by + 18 + op)} L${f(bx - 2)} ${f(by + 18 + op)} Z`, ol(PAN.beakDk, lw * 0.8));
    g += S.path(`M${f(bx - 19)} ${f(by - 2)} Q${f(bx)} ${f(by - 12)} ${f(bx + 19)} ${f(by - 2)} Q${f(bx + 8)} ${f(by + 10)} ${f(bx + 2)} ${f(by + 20)} Q${f(bx)} ${f(by + 22)} ${f(bx - 2)} ${f(by + 20)} Q${f(bx - 8)} ${f(by + 10)} ${f(bx - 19)} ${f(by - 2)} Z`, ol(PAN.beak, lw * 0.85));
    if (lod) g += S.path(`M${f(bx - 8)} ${f(by - 3)} Q${f(bx - 2)} ${f(by - 7)} ${f(bx + 6)} ${f(by - 4)}`, ln(3, '#FFFFFF', 0.6));
  }
  // butter-pat hat (slides a little as he wobbles), melting drip
  {
    const p = topP, bx = p.x + Math.sin(t * 3.1 - 3.3) * 4 * wob, by = p.top - 4;
    const tl = -7 + Math.sin(t * 2.4) * 3 * wob;
    let b = S.path(poly([[-30, 0], [30, 0], [27, -34], [-27, -34]], 6), ol(PAN.butter, lw)) + S.path(poly([[-27, -34], [27, -34], [34, -44], [-20, -44]], 5), ol('#FFF1B0', lw));
    if (lod) b += S.path('M6 -2 L6 12 Q6 20 12 20 Q18 20 18 12 L18 -2', ol(PAN.butter, lw * 0.7)) + S.path('M-18 -12 L16 -12', ln(4, PAN.butterSh, 0.7));
    g += S.g(b, `translate(${f(bx)} ${f(by)}) rotate(${f(tl)})`);
  }
  let fxs = '';
  if (face === 'sleepy') fxs += zzz(fx + 60, headY - 50, t, 1, 34);
  if (face === 'excited' || face === 'proud') fxs += sparkle(fx - 120, headY - 30, 18 + 4 * Math.sin(t * 5)) + sparkle(fx + 126, headY - 60, 22);
  if (face === 'scared') fxs += drop(fx + 100, headY + 10 + 4 * Math.sin(t * 6), 10);
  g += fxs;
  let out = '';
  if (pose === 'slide') {
    // lying on his belly, head toward screen-left; feet kick up behind, flippers back
    const kick = Math.sin(t * 10) * 6;
    const body = S.g(g, `rotate(-84 0 -120) translate(0 ${f(kick * 0.3)})`);
    out += S.g(body, `translate(130 ${f(-12)})`);
    out += S.g(S.path('M-4 -8 Q20 -40 42 -26 Q50 -6 30 4 Z', ol('#FFFFFF', 0)), 'translate(0 0)', { opacity: 0 });
    // speed puffs
    for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; out += S.circle(260 + u * 140, -30 - i * 26, 14 * (1 - u) + 4, { fill: '#FFFFFF', opacity: f(0.7 * (1 - u)), stroke: LINE, 'stroke-width': 3 }); }
    if (o.shadow) out = S.ellipse(130, 0, 200, 16, { fill: 'rgba(0,0,0,0.16)' }) + out;
    return place(o, out, 1, o.flip);
  }
  g = S.g(g, `rotate(${f(rock)} ${f(rock > 0 ? 40 : -40)} 0)`);
  if (o.shadow) out += S.ellipse(0, 0, 120, 16, { fill: 'rgba(0,0,0,0.16)' });
  return place(o, out + g, 1, o.flip);
}
// syrup trail on the ground: points [[x, y], ...] in screen space; w = width (s-scaled), k 0..1 = how much of it is laid
function syrupTrail(points, opts = {}) {
  const { w = 60, s = 1, k = 1, t = 0 } = opts;
  if (!points || points.length < 2) return '';
  const n = Math.max(2, Math.round(points.length * clamp(k, 0, 1)));
  const pts = points.slice(0, n);
  const d = 'M' + pts.map(P2).join(' L');
  const h = w * s * 0.36;
  let o = S.path(d, ln(h + 7 * s, '#6A300A')) + S.path(d, ln(h, PAN.syrup)) + S.path(d, { ...ln(h * 0.22, PAN.syrupHi), opacity: 0.8, transform: `translate(0 ${f(-h * 0.22)})` });
  for (let i = 1; i < n; i++) { const p = pts[i]; if (hash(i * 1.7) < 0.5) continue; o += S.ellipse(p[0] + (hash(i) - 0.5) * h, p[1] + h * 0.15, h * (0.6 + 0.4 * hash(i * 3)), h * 0.42, { fill: PAN.syrup, stroke: '#6A300A', 'stroke-width': 3 * s }) + S.ellipse(p[0] + (hash(i) - 0.5) * h - h * 0.2, p[1], h * 0.2, h * 0.08, { fill: PAN.syrupHi, opacity: 0.8 }); }
  return o;
}

// ---------------------------------------------------------------- tubes (sock, spaghetti): a spine + radius → outline polygon
// spine from an angle profile: ang(u) radians (0 = +x, + = clockwise on screen), total length L, n steps, start point p0
function spineFrom(p0, L, n, ang) {
  const pts = [[p0[0], p0[1]]];
  for (let i = 1; i <= n; i++) {
    const u = (i - 0.5) / n, a = ang(u);
    const q = pts[i - 1];
    pts.push([q[0] + Math.cos(a) * (L / n), q[1] + Math.sin(a) * (L / n)]);
  }
  return pts;
}
// left/right edges (L = left of travel direction = screen "up" when travelling +x)
function tubeEdges(pts, rad) {
  const n = pts.length, Lp = [], Rp = [], N = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = ty, ny = -tx;  // left normal (screen-up for +x travel)
    const r = typeof rad === 'function' ? rad(i / (n - 1)) : rad[i];
    N.push([nx, ny, tx, ty]);
    Lp.push([pts[i][0] + nx * r, pts[i][1] + ny * r]);
    Rp.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);
  }
  return { L: Lp, R: Rp, N };
}
// closed outline: left edge forward, rounded end cap, right edge back, rounded start cap (capA/capB = bulge 0..1)
function tubePath(E, pts, capA = 1, capB = 1) {
  const n = pts.length, { L, R, N } = E;
  const end = pts[n - 1], st = pts[0];
  const re = Math.hypot(L[n - 1][0] - end[0], L[n - 1][1] - end[1]), rs = Math.hypot(L[0][0] - st[0], L[0][1] - st[1]);
  const ce = [end[0] + N[n - 1][2] * re * 1.3 * capB, end[1] + N[n - 1][3] * re * 1.3 * capB];
  const cs = [st[0] - N[0][2] * rs * 1.3 * capA, st[1] - N[0][3] * rs * 1.3 * capA];
  let d = 'M' + L.map(P2).join(' L');
  d += ` Q${P2(ce)} ${P2(R[n - 1])}`;
  for (let i = n - 2; i >= 0; i--) d += ` L${P2(R[i])}`;
  d += ` Q${P2(cs)} ${P2(L[0])} Z`;
  return d;
}
// a band of the tube between indices i0..i1 (for stripes / patches)
const tubeBand = (E, i0, i1) => 'M' + E.L.slice(i0, i1 + 1).map(P2).join(' L') + ' L' + E.R.slice(i0, i1 + 1).reverse().map(P2).join(' L') + ' Z';

// ====================================================================== CALZINO VOLANTE — the flying sock-puppet (Epic)
// calzino({ x, y, s, t, pose, face, flip, flap, stink, mouth, lod, shadow })
//   A striped tube sock worn like a puppet: the toe is the head (jaw opens, two little fangs, googly eyes on top), bat wings
//   sprout from the heel, the leg is the body and the open cuff at the back puffs the green stink like an exhaust.
//   Faces screen-left (flip → right). ≈ 470 long and 260 tall at s 1 (0.27 of the hero).
//   pose: 'fly' (default; (x, y) = point under the body, it hovers ~70 above; wings flap from t) | 'dive' (nose-down swoop,
//         wings swept back) | 'hang' (upside down like a bat — the cuff is folded over a bar: (x, y) = the bar; wings wrapped,
//         dozing) | 'curl' (curled up happily on the ground: (x, y) = ground; put BR.plainSock's around him) | 'belt' | 'card'
//   face: 'happy' (default) | 'grin' | 'sleepy' | 'joy' | 'shocked' | 'sneaky' | 'love'; mouth 0..1 opens the jaw.
//   flap: override the wing phase (radians); stink 0..1 the green smell cloud + wavy lines (default 0.6); bar:false hides the bar.
const SOCK = { base: '#FFF6EA', baseSh: '#E9DCCB', s1: '#A24BFF', s2: '#56D6C0', patch: '#FF7A6B', patchDk: '#E0584A', mouth: '#3A1440', tongue: '#FF7A90', wing: '#6A2F9C', wingDk: '#4A2272', bone: '#9A66D2', stink: '#A8E86E', stinkDk: '#5FB83A' };
function calzino(...args) {
  const o = A(args, { pose: 'fly', face: null, flip: false, flap: null, stink: 0.6, mouth: null, lod: null, shadow: true, bar: true, seed: 0 });
  const t = o.t || 0, lod = o.lod ?? (o.s < 0.22 ? 0 : 1), lw = lod ? 6 : 9;
  const pose = o.pose;
  const face = o.face || (pose === 'hang' ? 'sleepy' : pose === 'curl' ? 'joy' : pose === 'dive' ? 'grin' : 'happy');
  const Ln = 300, n = lod ? 30 : 16;
  let ang, p0 = [-108, -130], rot = 0, hover = 0, wingFold = 0, flapPh = o.flap ?? t * Math.PI * 2 * 2.4;
  const heel = (u) => -smooth(clamp((u - 0.08) / 0.22, 0, 1)) * 0.7;           // the leg bends up behind the head
  if (pose === 'curl') {
    ang = (u) => -0.2 - u * Math.PI * 1.25 + 0.04 * Math.sin(t * 2 + u * 4);
    p0 = [-70, -48]; wingFold = 1;
  } else if (pose === 'hang') {
    ang = (u) => -0.15 - smooth(clamp((u - 0.1) / 0.5, 0, 1)) * 0.25 + 0.05 * Math.sin(t * 1.4);
    wingFold = 1;
  } else {
    ang = (u) => heel(u) * 0.75 + 0.62 * smooth(clamp((u - 0.32) / 0.5, 0, 1)) - 0.12 * smooth(clamp((u - 0.8) / 0.2, 0, 1)) + 0.16 * Math.sin(t * 6 - u * 5.5) * u;
    hover = (pose === 'belt' ? 20 : 0) + 9 * Math.sin(flapPh + 1.4);
    if (pose === 'dive') { rot = -40; wingFold = 0.45; }
  }
  const pts = spineFrom([p0[0], p0[1] + hover], Ln, n, ang);
  const rad = (u) => (u < 0.85 ? lerp(42, 38, u) : lerp(38, 44, (u - 0.85) / 0.15));
  const E = tubeEdges(pts, rad);
  const dBody = tubePath(E, pts, 0.2, 0.05);
  let g = '';
  // ---- wings: far one behind everything, near one in front of the body
  const sh = Math.round(n * 0.3);
  const shoulder = E.L[sh];
  const wing = (near) => {
    const fl = Math.sin(flapPh + (near ? 0 : 0.35));
    let sy = lerp(fl, -0.2, wingFold);
    if (Math.abs(sy) < 0.1) sy = 0.1 * Math.sign(sy || 1);
    const sx = lerp(near ? 1.05 : 0.85, 0.5, wingFold);
    const col = near ? SOCK.wing : SOCK.wingDk;
    const d = 'M-4 6 Q-22 -70 10 -132 Q70 -176 150 -180 Q134 -140 150 -102 Q112 -98 104 -60 Q72 -62 60 -24 Q34 -24 26 10 Z';
    let w = S.path(d, ol(col, lw));
    if (lod) w += S.path('M6 -2 Q-6 -66 14 -126 M14 -126 Q66 -162 146 -176 M14 -126 Q66 -118 146 -104 M14 -126 Q58 -86 102 -62 M14 -126 Q40 -64 58 -26', ln(4, SOCK.bone, 0.9)) + S.circle(14, -126, 6, { fill: SOCK.bone });
    if (pose === 'hang') return '';
    return S.g(w, `translate(${f(shoulder[0] + (near ? 6 : -18))} ${f(shoulder[1] + 10)}) rotate(${(near ? 12 : 0) + (pose === 'dive' ? 55 : 0)}) scale(${f3(sx)} ${f3(sy)})`);
  };
  g += wing(false);
  // ---- the leg (body): heel patch, stripes, ribbed cuff; clipped by the outline
  let inner = S.path(tubeBand(E, 0, n), { fill: SOCK.base });
  const c0 = Math.round(n * 0.86);
  if (lod) {
    let k = 0;
    for (let i = Math.round(n * 0.36); i < c0 - 1; i += 2) { inner += S.path(tubeBand(E, i, Math.min(n, i + 1)), { fill: k % 2 ? SOCK.s2 : SOCK.s1 }); k++; }
    const h0 = 1, h1 = Math.round(n * 0.3);
    inner += S.path('M' + E.R.slice(h0, h1 + 1).map(P2).join(' L') + ` Q${P2(pts[Math.round((h0 + h1) / 2)])} ${P2(E.R[h0])} Z`, { fill: SOCK.patch });
    for (let i = c0 + 1; i <= n; i++) inner += S.path(`M${P2(E.L[i])} L${P2(E.R[i])}`, ln(3, SOCK.baseSh));
    inner += S.path('M' + E.R.map(P2).join(' L'), ln(24, '#4A2A6A', 0.12));
    inner += S.path('M' + E.L.slice(4, c0).map((p, i) => P2([p[0] - E.N[i + 4][0] * 11, p[1] - E.N[i + 4][1] * 11])).join(' L'), ln(7, '#FFFFFF', 0.4));
  } else {
    for (let i = Math.round(n * 0.36); i < c0; i += 3) inner += S.path(tubeBand(E, i, Math.min(n, i + 1)), { fill: SOCK.s1 });
  }
  g += clipped(dBody, SOCK.base, inner, lw);
  // the open cuff at the back (dark inside) — the stink comes out of here
  {
    const c = pts[n], a = (Math.atan2(E.N[n][3], E.N[n][2]) * 180) / Math.PI;
    g += S.g(S.ellipse(0, 0, 13, 44, ol(SOCK.base, lw)) + S.ellipse(2, 0, 7, 34, { fill: SOCK.mouth }), `translate(${P2(c)}) rotate(${f(a)})`);
  }
  // ---- the head = the toe, a sock-puppet mouth (upper + lower jaw), pointing back along −tangent from pts[0]
  const hd = (() => {
    const c = pts[0], a = (Math.atan2(-E.N[0][3], -E.N[0][2]) * 180) / Math.PI;     // head points away from the body
    let mo = o.mouth ?? (face === 'grin' || face === 'joy' ? 0.75 : face === 'shocked' ? 1 : face === 'sleepy' || face === 'love' ? 0 : 0.18);
    if (o.mouth == null && pose === 'fly') mo += 0.12 * Math.sin(t * 3);
    mo = clamp(mo, 0, 1);
    const ja = mo * 30;
    // local frame: +x = forward (snout), −y = up (screen-up when facing left: mirror y by flipping the frame)
    let h = '';
    // mouth interior behind the jaws
    if (mo > 0.03) h += S.path(`M-30 2 L${f(70)} ${f(-8)} L${f(66)} ${f(22 + mo * 50)} Z`, ol(SOCK.mouth, lw * 0.8)) + S.ellipse(40, 14 + mo * 30, 22, 9 + mo * 4, { fill: SOCK.tongue, transform: `rotate(${f(ja * 0.8)} -30 6)` });
    // lower jaw (hinged at the back)
    const lower = 'M-34 0 L64 4 Q80 8 74 22 Q60 44 10 46 Q-30 44 -40 26 Z';
    h += S.g(clipped(lower, SOCK.base, lod ? S.path('M14 -10 L120 -10 L120 80 L14 80 Z', { fill: SOCK.patch }) : '', lw), `rotate(${f(ja)} -30 4)`);
    // upper jaw / head top
    const upper = 'M-44 26 Q-56 -30 -10 -46 Q40 -60 76 -30 Q92 -12 84 2 L-30 6 Z';
    let ui = lod ? S.path('M18 -80 Q20 -20 28 20 L120 20 L120 -80 Z', { fill: SOCK.patch }) + S.path('M-30 -36 Q10 -52 48 -44', ln(7, '#FFFFFF', 0.45)) : '';
    h += clipped(upper, SOCK.base, ui, lw);
    // fangs on the upper jaw rim
    if (mo > 0.08) for (const fx of [46, 66]) h += S.path(`M${fx - 7} 2 L${fx + 7} 2 L${fx} ${f(16 + mo * 6)} Z`, ol('#FFFFFF', lw * 0.55));
    else if (face !== 'sleepy') h += S.path('M30 2 Q50 8 74 0', ln(lw * 0.8));
    // nostril dots + blush
    if (lod) h += S.circle(76, -14, 3.5, { fill: LINE }) + S.ellipse(22, 14 - ja * 0.1, 11, 6, { fill: '#FF5F7A', opacity: 0.55, transform: `rotate(${f(ja)} -30 4)` });
    // googly eyes on top of the head (they rattle)
    const eye = (ex, ey, r, ord) => {
      if (face === 'joy' || face === 'love') return S.circle(ex, ey, r, ol('#FFFFFF', lw * 0.8)) + (face === 'love' ? heart(ex, ey + 2, r * 0.55, '#FF4D6D', 3) : S.path(`M${f(ex - r * 0.55)} ${f(ey + r * 0.25)} Q${f(ex)} ${f(ey - r * 0.6)} ${f(ex + r * 0.55)} ${f(ey + r * 0.25)}`, ln(lw * 0.9)));
      let e = S.circle(ex, ey, r, ol('#FFFFFF', lw * 0.8));
      const pr = r * (face === 'shocked' ? 0.32 : 0.5);
      const jig = Math.sin(t * 9 + ord * 1.3) * 0.55 + (pose === 'dive' ? -0.9 : 0);
      const gx = Math.sin(jig) * (r - pr - 3), gy = Math.cos(jig) * (r - pr - 3);
      if (face === 'sleepy') e += S.path(`M${f(ex - r)} ${f(ey)} L${f(ex + r)} ${f(ey)} L${f(ex + r)} ${f(ey - r - 2)} L${f(ex - r)} ${f(ey - r - 2)} Z`, { fill: SOCK.base }) + S.path(`M${f(ex - r * 0.92)} ${f(ey)} L${f(ex + r * 0.92)} ${f(ey)}`, ln(lw * 0.8)) + S.circle(ex + gx * 0.2, ey + r * 0.45, pr * 0.75, { fill: LINE });
      else e += S.circle(ex + gx * 0.7, ey + gy * 0.7, pr, { fill: LINE }) + S.circle(ex + gx * 0.7 - pr * 0.3, ey + gy * 0.7 - pr * 0.35, pr * 0.3, { fill: '#FFFFFF' });
      if (face === 'sneaky') e += S.path(`M${f(ex - r - 2)} ${f(ey - r * 0.15)} L${f(ex + r + 2)} ${f(ey - r * 0.45)}`, ln(lw));
      return e;
    };
    h += eye(-4, -44, 23, 1) + eye(34, -50, 27, 0);
    // the head local frame faces +x; when the sock flies left the head points left: mirror so "up" stays up
    const ax = ((a % 360) + 360) % 360, mirror = ax > 90 && ax < 270;
    return S.g(h, `translate(${P2(c)}) rotate(${f(a)})${mirror ? ' scale(1 -1)' : ''} translate(18 0)`);
  })();
  g += hd;
  g += wing(true);
  // ---- stink: green puffs + wavy lines out of the cuff
  const stink = clamp(o.stink, 0, 1);
  let sk = '';
  if (stink > 0) {
    const cf = pts[n], tx = E.N[n][2], ty = E.N[n][3];
    const cs = [];
    for (let i = 0; i < 6; i++) { const u = (t * 0.55 + i / 6) % 1; cs.push([cf[0] + tx * (30 + u * 150) + Math.sin(t * 2 + i) * 12, cf[1] + ty * (30 + u * 150) - u * 50 + Math.sin(i * 2.3) * 16, (12 + 30 * u) * (0.5 + 0.5 * stink)]); }
    sk += S.g(puffs(cs, SOCK.stink, 5, SOCK.stinkDk), null, { opacity: f(0.6 * stink) });
    if (lod) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1, x0 = cf[0] - 30 + i * 36, y0 = cf[1] - 50 - u * 60; sk += S.path(`M${f(x0)} ${f(y0)} q12 -14 0 -28 q-12 -14 0 -28`, { ...ln(6, SOCK.stinkDk), opacity: f(Math.sin(u * Math.PI) * stink) }); }
  }
  const fx = [];
  if (face === 'sleepy' && pose !== 'hang') fx.push(zzz(pts[0][0] - 30, pts[0][1] - 70, t, 1, 30));
  if (pose === 'curl' || face === 'love') for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; fx.push(S.g(heart(0, 0, 13, '#FF4D6D', 3.5), `translate(${f(pts[0][0] - 20 + i * 50)} ${f(pts[0][1] - 90 - u * 80)}) scale(${f(Math.sin(u * Math.PI))})`)); }
  if (pose === 'dive') for (let i = 0; i < 4; i++) { const u = (t * 3 + i / 4) % 1; fx.push(S.path(`M${f(150 + i * 26)} ${f(-230 + i * 34 - u * 30)} l${f(90 * (1 - u))} ${f(-70 * (1 - u))}`, ln(6, '#FFFFFF', 0.8 * (1 - u)))); }
  g = sk + g + fx.join('');
  let out = '';
  if (pose === 'hang') {
    // the cuff end hangs over the bar: rotate so the cuff is up at (0,0), body hanging down, head at the bottom
    const cf = pts[n];
    const a = (Math.atan2(E.N[n][3], E.N[n][2]) * 180) / Math.PI;
    g = S.g(g, `rotate(${f(-90 - a)}) translate(${f(-cf[0])} ${f(-cf[1])})`);
    g = S.g(g, 'translate(0 26)');
    if (o.bar) out += S.rect(-150, -9, 300, 18, 9, ol('#C9CED8', lw));
    out += g + S.path('M-30 -6 Q0 -30 30 -6 L34 18 L-34 18 Z', ol(SOCK.base, lw)) + S.path('M-22 -4 L-22 12 M-8 -10 L-8 14 M8 -10 L8 14 M22 -4 L22 12', ln(3, SOCK.baseSh));
    // wings wrapped around the hanging body like a cloak
    const br = Math.sin(t * 1.6) * 4;
    for (const sd of [-1, 1]) {
      const d = `M${sd * 30} 40 Q${sd * (86 + br)} 90 ${sd * (70 + br)} 230 Q${sd * 52} 214 ${sd * 44} 236 Q${sd * 30} 222 ${sd * 16} 246 Q${sd * 8} 140 ${sd * 30} 40 Z`;
      out += S.path(d, ol(sd < 0 ? SOCK.wingDk : SOCK.wing, lw)) + (lod ? S.path(`M${sd * 32} 46 Q${sd * 74} 100 ${sd * 66} 222 M${sd * 34} 60 Q${sd * 50} 150 ${sd * 44} 228`, ln(4, SOCK.bone, 0.85)) : '');
    }
    out += zzz(60, 200, t, 1, 30);
    return place(o, out, 1, o.flip);
  }
  if (rot) g = S.g(g, `rotate(${rot} 0 -130)`);
  if (o.shadow) out += S.ellipse(0, 0, pose === 'curl' ? 150 : 130, pose === 'curl' ? 16 : 12, { fill: 'rgba(0,0,0,0.13)' });
  return place(o, out + g, 1, o.flip);
}
// a normal sock (for the sock drawer): x, y = centre of the sock lying flat; colour + stripe; rot
function plainSock(...args) {
  const o = A(args, { col: '#FFFFFF', stripe: '#3D8BFF', rot: 0, curl: 0.3 });
  const n = 14;
  const pts = spineFrom([-90, 0], 200, n, (u) => smooth(clamp((u - 0.55) / 0.25, 0, 1)) * 1.3 * (0.5 + o.curl));
  const E = tubeEdges(pts, () => 30);
  let inner = '';
  for (let i = 2; i < 8; i += 3) inner += S.path(tubeBand(E, i, i + 1), { fill: o.stripe });
  inner += S.path(tubeBand(E, 12, n), { fill: o.stripe, opacity: 0.6 });
  return place(o, clipped(tubePath(E, pts, 0.1, 1), o.col, inner, 6) + S.ellipse(pts[0][0], pts[0][1], 8, 30, { fill: '#000', opacity: 0.12, transform: `rotate(0)` }), 1);
}

// ====================================================================== FRIGORIFERO REX — the fridge T-rex (Legendary)
// frigorifero({ x, y, s, t, pose, face, turn, flip, open, chomp, eat, food, burp, brow, look, magnets, lod, shadow })
//   A retro mint fridge on thick T-rex legs: the freezer door is the head (eyes, the chrome handle is his eyebrow, vent
//   nostrils), the main door is the JAW — hinged at the bottom it drops open like a mouth (ice-cube teeth, a tongue, shelves
//   of food and the fridge light inside). Fridge magnets are his scales, tiny T-rex arms, a tail that ends in the power plug.
//   (x, y) = feet. ≈ 1520 tall at s 1 (1.6 × the hero). 3/4 view facing screen-left (turn −1..1, flip → right).
//   pose: 'stand' (default; breathing, arms twiddle) | 'stomp' (walk cycle from t) | 'roar' | 'belt' | 'card'
//   open 0..1 opens the jaw; chomp:true chomps from t; eat 0..1 + food:svg (authored around 0,0 at hero scale) — the item
//   flies into the mouth, the jaw snaps shut at eat 1; burp 0..1 (cloud + "BURP" + an ice-cream stick flies out);
//   face: 'hungry' (default) | 'happy' | 'satisfied' | 'angry' | 'shocked' | 'sleepy' | 'sad' | 'chomp'; brow −1..1 raises
//   the handle-eyebrow; look [x, y].
const FRG = { front: '#9EE3CB', side: '#79C7AE', top: '#BDF0DD', dk: '#5FA892', chrome: '#DDE3EB', chromeDk: '#9AA6B4', inside: '#EAF6FF', insideDk: '#BFD8EC', light: '#FFF9D8', tongue: '#FF6F86', tongueDk: '#E04A66', teeth: '#F2FBFF', teethSh: '#BFE3F7', claw: '#FFFFFF', cord: '#3A3F4A' };
const FRG_DIM = { W: 560, H: 1050, D: 420, LEG: 300, FZ: 330 };
function iceTooth(x, y, w, h, up, lw) {
  const d = up ? `M${f(x - w / 2)} ${f(y)} L${f(x - w / 2)} ${f(y - h + 8)} Q${f(x - w / 2)} ${f(y - h)} ${f(x - w / 2 + 8)} ${f(y - h)} L${f(x + w / 2 - 8)} ${f(y - h)} Q${f(x + w / 2)} ${f(y - h)} ${f(x + w / 2)} ${f(y - h + 8)} L${f(x + w / 2)} ${f(y)} Z`
    : `M${f(x - w / 2)} ${f(y)} L${f(x - w / 2)} ${f(y + h - 8)} Q${f(x - w / 2)} ${f(y + h)} ${f(x - w / 2 + 8)} ${f(y + h)} L${f(x + w / 2 - 8)} ${f(y + h)} Q${f(x + w / 2)} ${f(y + h)} ${f(x + w / 2)} ${f(y + h - 8)} L${f(x + w / 2)} ${f(y)} Z`;
  return S.path(d, ol(FRG.teeth, lw * 0.8)) + S.rect(x + w * 0.1, up ? y - h + 8 : y + 8, w * 0.28, h - 16, 4, { fill: FRG.teethSh, opacity: 0.9 });
}
function frgMagnets(W, y0, y1, lw, set = 0) {
  // colourful fridge magnets = scales (letters, fruit, a heart, a star, a pizza slice, a fish)
  const M = [
    (x, y) => T('A', x, y + 22, 74, '#FF4D4D', { stroke: LINE, 'stroke-width': lw * 0.8, 'paint-order': 'stroke' }),
    (x, y) => S.path(F.starPath(x, y, 34, 15), ol('#FFD23F', lw * 0.7)),
    (x, y) => S.ellipse(x, y, 34, 26, ol('#FFE45C', lw * 0.7)) + S.path(`M${f(x + 30)} ${f(y - 6)} l12 -6`, ln(lw * 0.7)),
    (x, y) => heart(x, y, 24, '#FF5C8A', lw * 0.7),
    (x, y) => S.path(`M${f(x - 30)} ${f(y - 26)} L${f(x + 30)} ${f(y - 26)} L${f(x)} ${f(y + 34)} Z`, ol('#FFC94A', lw * 0.7)) + S.circle(x - 6, y - 10, 6, { fill: '#E8453C' }) + S.circle(x + 8, y - 14, 5, { fill: '#E8453C' }),
    (x, y) => S.path(`M${f(x - 34)} ${f(y)} Q${f(x - 4)} ${f(y - 26)} ${f(x + 22)} ${f(y)} Q${f(x - 4)} ${f(y + 26)} ${f(x - 34)} ${f(y)} Z M${f(x + 18)} ${f(y)} L${f(x + 38)} ${f(y - 16)} L${f(x + 38)} ${f(y + 16)} Z`, ol('#5BC0FF', lw * 0.7)),
    (x, y) => T('Z', x, y + 22, 70, '#3D8BFF', { stroke: LINE, 'stroke-width': lw * 0.8, 'paint-order': 'stroke' }),
    (x, y) => S.circle(x, y, 26, ol('#B98CFF', lw * 0.7)) + S.circle(x - 8, y - 6, 4, { fill: LINE }) + S.circle(x + 8, y - 6, 4, { fill: LINE }) + S.path(`M${f(x - 10)} ${f(y + 6)} Q${f(x)} ${f(y + 14)} ${f(x + 10)} ${f(y + 6)}`, ln(3.5)),
  ];
  const spots = [[-0.32, 0.18], [0.12, 0.1], [0.36, 0.3], [-0.18, 0.44], [0.24, 0.58], [-0.36, 0.7], [0.02, 0.8], [0.34, 0.86]];
  let o = '';
  spots.forEach(([u, v], i) => { const fn = M[(i + set) % M.length]; o += S.g(fn(0, 0), `translate(${f(u * W)} ${f(lerp(y0, y1, v))}) rotate(${f((hash(i * 3.1 + set) - 0.5) * 30)})`); });
  return o;
}
function frgFood(W, y0, y1, lw, t) {
  // shelves + food in the lit interior (front-plane coords; y0..y1 = interior top..bottom)
  const h = y1 - y0;
  let o = '';
  const sh = [y0 + h * 0.36, y0 + h * 0.68];
  for (const yy of sh) o += S.path(`M${f(-W / 2)} ${f(yy)} L${f(W / 2)} ${f(yy)}`, ln(10, '#FFFFFF', 0.9)) + S.path(`M${f(-W / 2)} ${f(yy + 6)} L${f(W / 2)} ${f(yy + 6)}`, ln(4, FRG.insideDk));
  // top shelf: milk carton + cheese wedge
  const a = sh[0];
  o += S.path(`M-170 ${f(a)} L-170 ${f(a - 130)} L-140 ${f(a - 160)} L-110 ${f(a - 130)} L-110 ${f(a)} Z`, ol('#FFFFFF', lw * 0.7)) + S.rect(-170, a - 90, 60, 40, 0, { fill: '#5BA8FF' }) + S.path(`M-170 ${f(a - 130)} L-110 ${f(a - 130)}`, ln(lw * 0.6));
  o += S.path(`M-60 ${f(a)} L60 ${f(a)} L60 ${f(a - 50)} L-60 ${f(a - 10)} Z`, ol('#FFD23F', lw * 0.7)) + S.circle(-10, a - 18, 8, { fill: '#E8B22A' }) + S.circle(28, a - 30, 6, { fill: '#E8B22A' });
  o += S.path(`M110 ${f(a)} Q100 ${f(a - 40)} 130 ${f(a - 60)} Q160 ${f(a - 80)} 180 ${f(a - 60)} Q190 ${f(a - 40)} 170 ${f(a)} Z`, ol('#7ED957', lw * 0.7)) + S.path(`M126 ${f(a - 50)} Q150 ${f(a - 70)} 170 ${f(a - 56)}`, ln(4, '#FFFFFF', 0.6));
  // middle shelf: drumstick + eggs + soda
  const b = sh[1];
  o += S.path(`M-180 ${f(b - 20)} Q-180 ${f(b - 80)} -120 ${f(b - 76)} Q-70 ${f(b - 70)} -90 ${f(b - 26)} L-40 ${f(b - 20)} L-40 ${f(b - 6)} L-100 ${f(b - 10)} Q-150 ${f(b + 4)} -180 ${f(b - 20)} Z`, ol('#D9823B', lw * 0.7)) + S.circle(-36, b - 13, 10, ol('#FFF4E0', lw * 0.5));
  for (let i = 0; i < 3; i++) o += S.ellipse(10 + i * 40, b - 24, 18, 24, ol('#FFF4E0', lw * 0.6));
  o += S.rect(140, b - 120, 44, 120, 12, ol('#FF5A5A', lw * 0.7)) + S.rect(140, b - 84, 44, 30, 0, { fill: '#FFFFFF' });
  return o;
}
function frigorifero(...args) {
  const o = A(args, { pose: 'stand', face: null, turn: null, flip: false, open: null, chomp: false, eat: null, food: null, burp: 0, brow: null, look: null, magnets: 0, lod: null, shadow: true, seed: 0, interior: true });
  const t = o.t || 0, lod = o.lod ?? (o.s < 0.12 ? 0 : 1), lw = lod ? 8 : 14;
  const pose = o.pose;
  const { W, H, D, FZ } = FRG_DIM;
  let LEG = FRG_DIM.LEG;
  let turn = o.turn ?? (pose === 'card' ? -0.3 : -0.42);
  if (o.flip) turn = -turn;
  const yaw = clamp(turn, -1, 1) * 55;
  const cam = boxCam(yaw, 0.2), Pp = cam.P;
  const dir = yaw < 0 ? -1 : 1;
  // ---- jaw
  let open = o.open ?? 0, face = o.face;
  let eatK = o.eat != null ? clamp(o.eat, 0, 1) : null;
  if (o.chomp) open = Math.pow(Math.abs(Math.sin(t * 6.5)), 0.6);
  if (pose === 'roar') open = Math.max(open, 0.9);
  if (eatK != null) open = eatK < 0.75 ? ease.out(clamp(eatK / 0.4, 0, 1)) : Math.max(0, 1 - (eatK - 0.75) / 0.12);
  const burp = clamp(o.burp, 0, 1);
  if (burp > 0) open = Math.max(open, Math.sin(clamp(burp / 0.5, 0, 1) * Math.PI) * 0.45);
  if (!face) face = burp > 0.1 ? 'satisfied' : eatK != null && eatK > 0.85 ? 'satisfied' : pose === 'roar' ? 'angry' : open > 0.3 ? 'chomp' : 'hungry';
  const th = open * 1.02;                                   // door angle (rad)
  // ---- walk
  let bob = 3 * Math.sin(t * 2.2), roll = 0, step = [0, 0], lift = [0, 0];
  if (pose === 'stomp') {
    const p = t * Math.PI * 2 * 0.9;
    bob = -18 * Math.abs(Math.sin(p)) + 10;
    roll = 3 * Math.sin(p);
    step = [Math.sin(p) * 90, -Math.sin(p) * 90];
    lift = [Math.max(0, Math.cos(p)) * 70, Math.max(0, -Math.cos(p)) * 70];
  }
  const yb = LEG + bob, ytop = yb + H;
  const B0 = Pp(0, 0, 0);
  // ---- face params
  const FACE = {
    hungry: { pupil: 0.85, upper: 0.05, brow: 0.7, tilt: -9, drool: 1, look: [0.25, 0.3] },
    happy: { pupil: 0.95, upper: 0, lower: 0.18, brow: 0.6, tilt: 0 },
    satisfied: { closed: true, brow: 0.5, tilt: 4, blush: 1 },
    angry: { pupil: 0.55, upper: 0.42, brow: -0.6, tilt: 12 },
    chomp: { pupil: 0.6, upper: 0.25, brow: -0.2, tilt: 8 },
    shocked: { pupil: 0.38, upper: 0, brow: 1.2, tilt: 0 },
    sleepy: { pupil: 0.8, upper: 0.66, brow: 0, tilt: -2 },
    sad: { pupil: 1.0, upper: 0.3, brow: 0.5, tilt: -14, look: [0, 0.4] },
  };
  const fd = FACE[face] || FACE.hungry;
  const brow = o.brow ?? fd.brow;
  const look = o.look ? (Array.isArray(o.look) ? o.look : [o.look, 0]) : fd.look || [dir * 0.25, 0.1];
  const blink = blinkAt(t, 7.7 + o.seed, 4.2);
  // ---- planes
  const mFront = cam.M([0, ytop, D / 2], [1, 0, 0], [0, -1, 0]);
  const hingeY = yb + 34;
  const hd = H - FZ - 44;
  const mDoor = cam.M([0, hingeY, D / 2 + 4], [1, 0, 0], [0, -Math.cos(th), -Math.sin(th)]);
  let back = '', body = '', front = '';
  // ---- tail: from the back, sweeping to the far side and down to the ground, ending in the power cord + plug
  {
    const tb = Pp(0, yb + 300, -D / 2 + 40);
    const td = -dir;
    const sw = Math.sin(t * 1.4 + o.seed) * 40 + (pose === 'stomp' ? Math.sin(t * Math.PI * 2 * 0.9) * 30 : 0);
    const pts = spineFrom(tb, 760, lod ? 18 : 8, (u) => (td > 0 ? 0 : Math.PI) + td * (0.25 + u * 0.55 + (sw / 400) * Math.sin(u * 3)));
    const E = tubeEdges(pts, (u) => lerp(150, 26, Math.pow(u, 0.8)));
    let inner = '';
    if (lod) { inner += S.path('M' + E.R.map(P2).join(' L'), ln(40, FRG.dk, 0.35)); for (let i = 3; i < pts.length - 2; i += 3) inner += S.circle(pts[i][0], pts[i][1] - 20, 16 - i, ol(['#FF5C8A', '#FFD23F', '#5BC0FF'][i % 3], lw * 0.5)); }
    back += clipped(tubePath(E, pts, 0.2, 1), FRG.side, inner, lw);
    // cord + plug on the ground
    const e = pts[pts.length - 1];
    const gy = B0[1] - 10;
    const px = e[0] + td * 160 + Math.sin(t * 1.4) * 10;
    back += S.path(`M${P2(e)} Q${f(e[0] + td * 60)} ${f(gy + 10)} ${f(px)} ${f(gy)}`, ln(16, FRG.cord));
    back += S.g(S.rect(-10, -26, 60, 52, 10, ol('#F2F2F2', lw * 0.7)) + S.rect(50, -16, 30, 10, 3, ol('#C9CED8', 4)) + S.rect(50, 6, 30, 10, 3, ol('#C9CED8', 4)), `translate(${f(px)} ${f(gy - 20)}) scale(${td} 1)`);
  }
  // ---- legs: thick T-rex legs at the sides of the cabinet bottom
  const leg = (sx, i) => {
    const hip = Pp(sx * W * 0.38, yb + 70, -20);
    const foot = Pp(sx * W * 0.4 + dir * step[i] * Math.abs(cam.s) * 1.3, lift[i], 30 + (dir < 0 ? -1 : 1) * 0 + step[i] * cam.c * 0.4);
    const knee = [lerp(hip[0], foot[0], 0.5) - dir * 50, lerp(hip[1], foot[1], 0.45) + 10];
    let g = '';
    g += S.path(`M${P2(knee)} L${f(foot[0])} ${f(foot[1] - 60)}`, ln(118 + 2 * lw)) + S.path(`M${P2(knee)} L${f(foot[0])} ${f(foot[1] - 60)}`, ln(118, FRG.side));
    // foot with three toes + claws (toes point toward the camera / the walk direction)
    const fx = foot[0], fy = foot[1];
    for (const k of [-1, 0, 1]) {
      const tx = fx + k * 44 + dir * 30, ty = fy - 6;
      g += S.path(`M${f(tx - 30)} ${f(ty)} Q${f(tx - 32)} ${f(ty - 60)} ${f(tx)} ${f(ty - 62)} Q${f(tx + 32)} ${f(ty - 60)} ${f(tx + 30)} ${f(ty)} Z`, ol(FRG.front, lw));
      g += S.path(`M${f(tx - 12)} ${f(ty - 4)} L${f(tx)} ${f(ty + 22)} L${f(tx + 12)} ${f(ty - 4)} Z`, ol(FRG.claw, lw * 0.7));
    }
    // big thigh
    g += S.ellipse(hip[0] + sx * 50, hip[1] + 50, 132, 172, ol(FRG.front, lw));
    if (lod) g += S.path(`M${f(hip[0] + sx * 50 - 80)} ${f(hip[1] - 40)} Q${f(hip[0] + sx * 50 - 30)} ${f(hip[1] - 100)} ${f(hip[0] + sx * 50 + 40)} ${f(hip[1] - 108)}`, ln(16, '#FFFFFF', 0.35)) + S.circle(hip[0] + sx * 60, hip[1] + 70, 24, ol('#FFD23F', lw * 0.6)) + S.circle(hip[0] + sx * 90, hip[1], 17, ol('#FF5C8A', lw * 0.6));
    return g;
  };
  const legOrder = cam.Z(1, 0) > 0 ? [-1, 1] : [1, -1];
  // the far leg goes behind the cabinet, the near leg in front of its lower side
  const farSx = cam.s > 0 ? 1 : -1;
  back += leg(farSx, farSx < 0 ? 0 : 1);
  // ---- tiny arms (attached at the front vertical edges, at the top of the jaw)
  const arm = (sx, near) => {
    const sh = Pp(sx * W / 2 - sx * 10, ytop - FZ - 90, D / 2 - 30);
    const wig = Math.sin(t * 5 + sx) * 14 + (face === 'angry' || pose === 'roar' ? 20 * Math.sin(t * 14 + sx) : 0);
    const el = [sh[0] + sx * 70, sh[1] + 40];
    const hand = rot2([el[0] + sx * 40, el[1] - 50], el, sx * wig);
    let g = band(`M${P2(sh)} L${P2(el)} L${P2(hand)}`, 44, near ? FRG.front : FRG.side, lw * 0.5);
    for (const k of [-1, 1]) g += S.path(`M${f(hand[0] + k * 10)} ${f(hand[1] - 10)} l${f(sx * 16 + k * 6)} -22 l${f(-sx * 4)} 20 Z`, ol(FRG.claw, lw * 0.5));
    return g;
  };
  back += arm(farSx, false);
  // ---- cabinet
  const c = (sx, yy, sz) => Pp(sx * W / 2, yy, sz * D / 2);
  const fbl = c(-1, yb, 1), fbr = c(1, yb, 1), ftr = c(1, ytop, 1), ftl = c(-1, ytop, 1), bbl = c(-1, yb, -1), bbr = c(1, yb, -1), btr = c(1, ytop, -1), btl = c(-1, ytop, -1);
  if (cam.s < 0) body += S.path(poly([fbr, bbr, btr, ftr], 40), ol(FRG.side, lw)) + (lod ? S.path(poly([fbr, bbr, btr, ftr].map((p, i) => [p[0] + (i < 2 ? 0 : 0), p[1]]), 40), { fill: 'none' }) : '');
  if (cam.s > 0) body += S.path(poly([bbl, fbl, ftl, btl], 40), ol(FRG.side, lw));
  // dorsal plates along the top (back half), then the top face
  let plates = '';
  for (let i = 0; i < 4; i++) {
    const z = -D / 2 + 40 + i * 70, hh = 120 - i * 16;
    const p = Pp(0, ytop - 10, z);
    plates += S.path(`M${f(p[0] - 46)} ${f(p[1] + 10)} Q${f(p[0] - 30)} ${f(p[1] - hh)} ${f(p[0] + 6)} ${f(p[1] - hh - 6)} Q${f(p[0] + 30)} ${f(p[1] - hh * 0.6)} ${f(p[0] + 46)} ${f(p[1] + 10)} Z`, ol(i % 2 ? FRG.dk : FRG.side, lw));
  }
  body += plates;
  body += S.path(poly([ftl, ftr, btr, btl], 40), ol(FRG.top, lw));
  // front face (frame)
  let fr = S.rect(-W / 2, 0, W, H, 46, ol(FRG.front, lw));
  // interior (visible when the jaw opens): lit box, shelves, food, the tongue
  const iy0 = FZ + 14, iy1 = H - 44, iw = W - 64;
  if (open > 0.02 && o.interior) {
    let inn = S.rect(-iw / 2, iy0, iw, iy1 - iy0, 18, { fill: FRG.inside });
    inn += S.path(`M${-iw / 2} ${iy0} L${-iw / 2 + 50} ${iy0 + 50} L${-iw / 2 + 50} ${iy1 - 30} L${-iw / 2} ${iy1} Z`, { fill: FRG.insideDk }) + S.path(`M${iw / 2} ${iy0} L${iw / 2 - 50} ${iy0 + 50} L${iw / 2 - 50} ${iy1 - 30} L${iw / 2} ${iy1} Z`, { fill: FRG.insideDk });
    inn += S.rect(-60, iy0 + 6, 120, 22, 8, { fill: FRG.light, stroke: LINE, 'stroke-width': 4 });
    if (lod) inn += frgFood(iw - 110, iy0, iy1, lw, t);
    // food being eaten (behind the teeth)
    if (o.food && eatK != null && eatK >= 0.55 && eatK < 0.98) {
      const k = clamp(eatK, 0, 1);
      const fx = lerp(dir * 520, 0, ease.inOut(clamp(k / 0.8, 0, 1))), fy = lerp(iy0 - 260, (iy0 + iy1) / 2, ease.inOut(clamp(k / 0.8, 0, 1)));
      inn += S.g(o.food, `translate(${f(fx)} ${f(fy)}) scale(${f(lerp(1, 0.35, clamp((k - 0.5) / 0.4, 0, 1)))})`);
    }
    // the tongue resting on the bottom, flopping out as the jaw opens wide
    inn += S.path(`M${-iw / 2 + 40} ${iy1} Q${-iw / 2 + 30} ${iy1 - 90} 0 ${iy1 - 100} Q${iw / 2 - 30} ${iy1 - 90} ${iw / 2 - 40} ${iy1} Z`, ol(FRG.tongue, lw * 0.8)) + S.path(`M0 ${iy1 - 90} L0 ${iy1 - 20}`, ln(6, FRG.tongueDk));
    // inner light glow
    inn += S.path(`M-60 ${iy0 + 28} L${-iw / 2} ${iy1} L${iw / 2} ${iy1} L60 ${iy0 + 28} Z`, { fill: FRG.light, opacity: 0.22 });
    const cl = cid('fi');
    fr += S.clipDef(cl, S.rect(-iw / 2, iy0, iw, iy1 - iy0, 18)) + S.g(inn, null, { 'clip-path': `url(#${cl})` }) + S.rect(-iw / 2, iy0, iw, iy1 - iy0, 18, ol('none', lw * 0.8));
  }
  // the food on its way into the mouth (outside the fridge, not clipped yet)
  if (o.food && eatK != null && eatK < 0.55) {
    const k = clamp(eatK, 0, 1);
    const fx = lerp(dir * 520, 0, ease.inOut(clamp(k / 0.8, 0, 1))), fy = lerp(iy0 - 260, (iy0 + iy1) / 2, ease.inOut(clamp(k / 0.8, 0, 1)));
    fr += S.g(o.food, `translate(${f(fx)} ${f(fy)}) rotate(${f(k * 200)}) scale(${f(lerp(1, 0.35, clamp((k - 0.5) / 0.4, 0, 1)))})`);
  }
  // upper ice-cube teeth hanging from the freezer section
  if (open > 0.02) for (let i = 0; i < 6; i++) fr += iceTooth(-iw / 2 + 44 + i * ((iw - 88) / 5), iy0 - 4, 56, 64 + (i % 2) * 14, false, lw);
  // freezer door = the head: eyes, handle-eyebrow, vents (nostrils), badge
  {
    let fz = S.rect(-W / 2 + 22, 18, W - 44, FZ - 18, 36, ol(FRG.front, lw));
    if (lod) fz += S.path(`M${-W / 2 + 60} 60 Q${-W / 2 + 70} 36 ${-W / 2 + 120} 34`, ln(18, '#FFFFFF', 0.5));
    // eyes
    const ey = 176, ex = 118, erx = 76, ery = 84;
    const eye = (sx) => {
      if (fd.closed || blink > 0.6) return S.path(`M${f(sx * ex - 50)} ${f(ey + 6)} Q${f(sx * ex)} ${f(ey - (fd.closed ? 40 : -16))} ${f(sx * ex + 50)} ${f(ey + 6)}`, ln(lw * 1.2));
      const id = cid('fe');
      let e = S.clipDef(id, S.ellipse(sx * ex, ey, erx, ery));
      let inner = S.ellipse(sx * ex, ey, erx, ery, { fill: '#FFFFFF' });
      const pr = 30 * fd.pupil;
      const px = sx * ex + look[0] * erx * 0.45, py = ey + 10 + look[1] * ery * 0.4;
      inner += S.circle(px, py, pr, { fill: LINE }) + S.circle(px - pr * 0.35, py - pr * 0.4, pr * 0.32, { fill: '#FFFFFF' });
      const up = Math.max(fd.upper || 0, 0);
      if (up > 0.01) { const yU = ey - ery + 2 * ery * up; const tl = (fd.tilt || 0) * 1.4 * -sx; inner += S.path(`M${f(sx * ex - erx - 6)} ${f(ey - ery - 10)} L${f(sx * ex + erx + 6)} ${f(ey - ery - 10)} L${f(sx * ex + erx + 6)} ${f(yU + tl)} L${f(sx * ex - erx - 6)} ${f(yU - tl)} Z`, { fill: FRG.front }) + S.path(`M${f(sx * ex - erx - 6)} ${f(yU - tl)} L${f(sx * ex + erx + 6)} ${f(yU + tl)}`, ln(lw)); }
      if (fd.lower) { const yL = ey + ery - 2 * ery * fd.lower; inner += S.path(`M${f(sx * ex - erx - 6)} ${f(ey + ery + 10)} L${f(sx * ex + erx + 6)} ${f(ey + ery + 10)} L${f(sx * ex + erx + 6)} ${f(yL)} Q${f(sx * ex)} ${f(yL - 20)} ${f(sx * ex - erx - 6)} ${f(yL)} Z`, { fill: FRG.front }); }
      e += S.g(inner, null, { 'clip-path': `url(#${id})` }) + S.ellipse(sx * ex, ey, erx, ery, ol('none', lw));
      return e;
    };
    fz += eye(-1) + eye(1);
    if (fd.blush && lod) fz += S.ellipse(-190, 250, 34, 16, { fill: '#FF8FA3', opacity: 0.7 }) + S.ellipse(190, 250, 34, 16, { fill: '#FF8FA3', opacity: 0.7 });
    // vent nostrils
    fz += S.path('M-46 272 L-14 272 M14 272 L46 272', ln(lw * 1.4)) + S.path('M-44 290 L-18 290 M18 290 L44 290', ln(lw * 0.9, LINE, 0.6));
    // the handle = his eyebrow (one chrome bar on two posts; tilts and lifts)
    const by = 76 - brow * 34, bt = (fd.tilt || 0) * dir;
    let br = S.rect(-150, 8, 24, 30, 6, ol(FRG.chromeDk, lw * 0.7)) + S.rect(126, 8, 24, 30, 6, ol(FRG.chromeDk, lw * 0.7));
    br += S.rect(-200, -16, 400, 36, 18, ol(FRG.chrome, lw)) + S.path('M-180 -6 L120 -6', ln(8, '#FFFFFF', 0.85));
    fz += S.g(br, `translate(0 ${f(by)}) rotate(${f(bt)})`);
    if (lod) fz += S.g(S.rect(-40, -13, 80, 26, 13, ol(FRG.chrome, 4)) + TF('REX', 0, 8, 20, '#5A6478'), `translate(${W / 2 - 110} 300)`);
    fr += fz;
  }
  body += S.g(fr, mFront);
  // ---- the main door (jaw): magnets on the outside, lower ice teeth on its top edge
  {
    let dr = '';
    dr += S.rect(-W / 2 + 22, -hd, W - 44, hd, 36, ol(FRG.front, lw));
    if (lod) dr += S.path(`M${-W / 2 + 60} ${-hd + 60} Q${-W / 2 + 64} ${-hd + 34} ${-W / 2 + 110} ${-hd + 30}`, ln(18, '#FFFFFF', 0.5)) + S.rect(-W / 2 + 22, -60, W - 44, 40, 0, { fill: FRG.dk, opacity: 0.18 });
    if (lod) dr += S.g(frgMagnets(W - 120, -hd + 120, -90, lw, o.magnets), 'translate(0 0)');
    // lower teeth on the top edge (pointing up into the mouth)
    for (let i = 0; i < 5; i++) dr += iceTooth(-W / 2 + 96 + i * ((W - 192) / 4), -hd + 16, 58, 58 + ((i + 1) % 2) * 12, true, lw);
    // drool when hungry
    if (fd.drool && open < 0.3 && lod) { const dl = 30 + 24 * ((t * 0.7) % 1); dr += S.path(`M${dir * 120 - 12} ${-hd + 8} L${dir * 120 - 12} ${f(-hd + dl)} Q${dir * 120} ${f(-hd + dl + 22)} ${dir * 120 + 12} ${f(-hd + dl)} L${dir * 120 + 12} ${-hd + 8} Z`, ol('#CFEFFF', lw * 0.6)); }
    body += S.g(dr, mDoor);
    // chrome hinges at the bottom corners
    body += S.g(S.rect(-W / 2 + 6, -20, 40, 30, 8, ol(FRG.chrome, lw * 0.7)) + S.rect(W / 2 - 46, -20, 40, 30, 8, ol(FRG.chrome, lw * 0.7)), cam.M([0, hingeY, D / 2 + 4], [1, 0, 0], [0, -1, 0]));
  }
  // kick plate grille
  body += S.g(S.rect(-W / 2 + 40, -30, W - 80, 24, 8, ol(FRG.chromeDk, lw * 0.7)) + (lod ? S.path(`M${-W / 2 + 70} -18 L${W / 2 - 70} -18`, ln(4, LINE, 0.5)) : ''), cam.M([0, yb, D / 2], [1, 0, 0], [0, -1, 0]));
  front += leg(-farSx, -farSx < 0 ? 0 : 1) + arm(-farSx, true);
  // ---- burp: cloud + BURP + ice-cream stick
  let fx = '';
  if (burp > 0) {
    const m = Pp(0, yb + H - FZ - 40, D / 2 + 60);
    const k = burp, u = ease.out(clamp(k / 0.7, 0, 1));
    const cx = m[0] + dir * (120 + 260 * u), cy = m[1] - 120 * u;
    const cs = [[cx, cy, 150 * u], [cx + dir * 130, cy - 70, 110 * u], [cx - dir * 110, cy + 50, 100 * u], [cx + dir * 40, cy + 100, 90 * u], [cx + dir * 150, cy + 60, 80 * u]];
    fx += S.g(puffs(cs, '#F4F0E4', lw), null, { opacity: f(1 - clamp((k - 0.7) / 0.3, 0, 1)) });
    fx += S.g(T('BURP!', 0, 0, 170, '#FFD23F', { stroke: LINE, 'stroke-width': 18, 'paint-order': 'stroke' }), `translate(${f(cx)} ${f(cy + 30)}) rotate(${f(-8 * dir)}) scale(${f(ease.outBack(clamp(k / 0.35, 0, 1)))})`, { opacity: f(1 - clamp((k - 0.8) / 0.2, 0, 1)) });
    const sx = m[0] + dir * (80 + 420 * u), sy = m[1] - 260 * u + 300 * u * u;
    fx += S.g(S.rect(-12, -70, 24, 140, 12, ol('#E8C48A', lw * 0.7)) + S.path('M-12 -10 L12 -30', ln(4, '#C9A06A')), `translate(${f(sx)} ${f(sy)}) rotate(${f(k * 540)})`);
  }
  if (face === 'sleepy') fx += zzz(ftr[0] + 40, ftr[1] - 40, t, 1, 70);
  if (face === 'shocked') fx += T('!', ftr[0] + 80, ftr[1] - 40, 180, '#FFD23F', { stroke: LINE, 'stroke-width': 16, 'paint-order': 'stroke' });
  const g = S.g(back + body + front + fx, `rotate(${f(roll)} ${f(B0[0])} ${f(B0[1])})`);
  let out = '';
  if (o.shadow) out += S.ellipse(B0[0], B0[1], 520, 50, { fill: 'rgba(0,0,0,0.16)' });
  return place(o, out + g, 1);
}
// bite marks for an ordinary fridge (the SC11 gag): a curved row of dents along an edge. x, y = centre of the bite,
// w = bite width (screen units), rot = edge direction, col = the fridge colour (dents are drawn darker)
function toothMarks(...args) {
  const o = A(args, { w: 220, col: '#E9EEF4', n: 7 });
  let g = '';
  const w = o.w;
  // the bitten edge: a scalloped chunk (drawn as a darker crescent) + U-shaped dents
  g += S.path(`M${f(-w / 2)} 0 Q0 ${f(w * 0.42)} ${f(w / 2)} 0`, ln(w * 0.05, shade(o.col, 0.7)));
  for (let i = 0; i < o.n; i++) {
    const u = (i + 0.5) / o.n, a = Math.PI * u;
    const x = -Math.cos(a) * w * 0.48, y = Math.sin(a) * w * 0.21;
    g += S.path(`M${f(x - w * 0.028)} ${f(y - w * 0.02)} Q${f(x)} ${f(y + w * 0.07)} ${f(x + w * 0.028)} ${f(y - w * 0.02)}`, { fill: shade(o.col, 0.78), stroke: shade(o.col, 0.55), 'stroke-width': f(w * 0.012), 'stroke-linejoin': 'round' });
  }
  return S.g(g, `translate(${f(o.x)} ${f(o.y)}) rotate(${f(o.rot || 0)}) scale(${f3(o.s)})`);
}

// ====================================================================== LAMPADINA LUMACONA — the light-bulb snail (Mythic)
// lampadina({ x, y, s, t, pose, face, glow, flip, look, munch, flower, pool, lod, shadow })
//   A giant sleepy periwinkle snail whose shell is a light bulb screwed into its back (the snail is the socket!). Inside the
//   glass the filament is coiled like a snail shell. (x, y) = feet (bottom-centre of the foot). ≈ 2090 tall to the top of the
//   bulb at s 1 (2.2 × the hero), ≈ 2700 long. Faces screen-left (flip → right).
//   glow 0..1 — switches the bulb on (warm yellow glass, bright filament, cheap stacked halo rings; pool:true adds a light pool
//   on the ground). pose: 'glide' (default; slow ripple along the foot, head bob, stalks sway) | 'stand' | 'card'.
//   face: 'sleepy' (default) | 'happy' | 'munch' (chews; flower:true has a petunia sticking out) | 'surprised' | 'asleep'
//   | 'smug'. look [x, y].
const SNL = { body: '#9C8CFF', bodyDk: '#7B6AE0', belly: '#CFC6FF', spot: '#B9AEFF', glass: '#DCE9F5', glassDk: '#A9C0D8', glassOn: '#FFE27A', glassOn2: '#FFF6C8', base: '#C9D0DA', baseDk: '#8C96A6', wire: '#6A6F7A', fil: '#5A5A66', filOn: '#FFFBE8', halo: '#FFE680', blush: '#FF8FB4' };
function lampadina(...args) {
  const o = A(args, { pose: 'glide', face: 'sleepy', glow: 0, flip: false, look: null, munch: null, flower: false, pool: false, lod: null, shadow: true, seed: 0 });
  const t = o.t || 0, lod = o.lod ?? (o.s < 0.08 ? 0 : 1), lw = lod ? 14 : 22;
  const glow = clamp(o.glow, 0, 1);
  const face = o.face || 'sleepy';
  const glide = o.pose === 'glide';
  const ph = t * (glide ? 1.6 : 0.6);
  const bob = 10 * Math.sin(ph * 1.3), hb = 24 * Math.sin(ph * 1.3 + 0.8);
  let g = '', back = '', fx = '';
  // ---- light pool + halo behind everything
  const bulbX = 250, bulbY = -300 + bob * 0.5, tilt = 14 + 2 * Math.sin(ph * 0.9), R = 640;
  const ax = Math.sin((tilt * Math.PI) / 180), ay = -Math.cos((tilt * Math.PI) / 180);
  const gc = [bulbX + ax * 1000, bulbY + ay * 1000];       // globe centre
  if (glow > 0) {
    const fl = 1 + 0.03 * Math.sin(t * 23) * glow;
    // cheap glow: a few stacked translucent discs (one ring path each, so overlaps don't double-paint the centre)
    const rs = [2.2, 1.72, 1.4, 1.16].map((k) => R * k * fl);
    for (let i = 0; i < rs.length; i++) back += S.path(ring(gc[0], gc[1], rs[i]) + (i < rs.length - 1 ? ring(gc[0], gc[1], rs[i + 1]) : ''), { fill: SNL.halo, 'fill-rule': 'evenodd', opacity: f([0.06, 0.11, 0.17, 0.24][i] * glow) });
    if (o.pool) back += S.ellipse(gc[0] - 200, 0, 1900, 180, { fill: SNL.halo, opacity: f(0.26 * glow) });
  }
  // ---- eye stalks (far one behind the head)
  const headX = -930, headY = -700 + hb;
  const stalk = (near) => {
    const sw = Math.sin(t * 1.1 + (near ? 0 : 1.7)) * 8;
    const bx = headX + (near ? -40 : 70), by = headY + 10;
    const a = ((near ? -24 : -2) + sw) * Math.PI / 180;
    const L = near ? 400 : 360;
    const tip = [bx + Math.sin(a) * L, by - Math.cos(a) * L];
    const mid = [bx + Math.sin(a) * L * 0.5 - 30, by - Math.cos(a) * L * 0.5];
    let st = band(`M${bx} ${f(by)} Q${P2(mid)} ${P2(tip)}`, near ? 58 : 50, near ? SNL.body : SNL.bodyDk, lw);
    // the eyeball
    const er = near ? 92 : 80, lk = o.look ? (Array.isArray(o.look) ? o.look : [o.look, 0]) : [-0.35, 0.1];
    let e = '';
    if (face === 'asleep' || face === 'happy') {
      e += S.circle(tip[0], tip[1], er, ol(near ? SNL.body : SNL.bodyDk, lw)) + S.path(`M${f(tip[0] - er * 0.6)} ${f(tip[1] + 10)} Q${f(tip[0])} ${f(tip[1] + (face === 'happy' ? -50 : 40))} ${f(tip[0] + er * 0.6)} ${f(tip[1] + 10)}`, ln(lw * 1.1));
    } else {
      const id = cid('sn');
      e += S.clipDef(id, S.circle(tip[0], tip[1], er));
      const pr = er * (face === 'surprised' ? 0.3 : 0.5);
      let inner = S.circle(tip[0], tip[1], er, { fill: '#FFFFFF' }) + S.circle(tip[0] + lk[0] * er * 0.4, tip[1] + 8 + lk[1] * er * 0.3, pr, { fill: LINE }) + S.circle(tip[0] + lk[0] * er * 0.4 - pr * 0.35, tip[1] + 8 + lk[1] * er * 0.3 - pr * 0.4, pr * 0.3, { fill: '#FFFFFF' });
      const bl = blinkAt(t, 11 + (near ? 0 : 0.4) + o.seed, 5.2);
      const up = clamp(Math.max(face === 'sleepy' ? 0.5 : face === 'smug' ? 0.46 : face === 'surprised' ? 0 : 0.18, bl), 0, 1);
      if (up > 0.01) { const yU = tip[1] - er + 2 * er * up; inner += S.rect(tip[0] - er - 4, tip[1] - er - 10, er * 2 + 8, yU - (tip[1] - er) + 10, 0, { fill: near ? SNL.body : SNL.bodyDk }) + S.path(`M${f(tip[0] - er)} ${f(yU)} L${f(tip[0] + er)} ${f(yU)}`, ln(lw)); }
      e += S.g(inner, null, { 'clip-path': `url(#${id})` }) + S.circle(tip[0], tip[1], er, ol('none', lw));
    }
    return st + e;
  };
  g += stalk(false);
  // ---- the bulb (shell): screw base sunk into the back, glass globe, spiral filament
  const bulb = (() => {
    let b = '';
    // screw base (threads)
    b += S.path('M-210 40 L-210 -230 L210 -230 L210 40 Z', ol(SNL.base, lw));
    if (lod) for (let i = 0; i < 4; i++) b += S.path(`M-218 ${-30 - i * 54} Q0 ${-4 - i * 54} 218 ${-30 - i * 54}`, ln(lw * 0.9, SNL.baseDk));
    b += S.path('M-150 -200 L-150 20', ln(22, '#FFFFFF', 0.45));
    // glass
    const d = `M-200 -226 C-210 -380 ${-R} -560 ${-R} -1000 A${R} ${R} 0 1 1 ${R} -1000 C${R} -560 210 -380 200 -226 Z`;
    const gl = mix(SNL.glass, SNL.glassOn, glow);
    let inner = '';
    if (glow > 0) inner += S.circle(0, -1000, R * 0.75, { fill: SNL.glassOn2, opacity: f(0.7 * glow) }) + S.circle(0, -980, R * 0.42, { fill: '#FFFFFF', opacity: f(0.55 * glow) });
    else inner += S.path(`M${-R * 0.85} -760 Q0 -560 ${R * 0.85} -760 L${R} -200 L${-R} -200 Z`, { fill: SNL.glassDk, opacity: 0.3 });
    // stem + support wires + spiral filament (the snail-shell coil)
    inner += S.path('M-70 -230 L-40 -560 L40 -560 L70 -230 Z', { fill: '#FFFFFF', opacity: 0.35 });
    const fc = glow > 0.5 ? SNL.filOn : SNL.fil;
    inner += S.path('M-36 -230 L-36 -700 L-150 -900 M36 -230 L36 -700 L150 -900', ln(lw * 0.7, SNL.wire));
    let sp = '';
    const turns = 3.1, sR = 250, cx = 0, cy = -1010;
    for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * turns * Math.PI * 2 + Math.PI * 0.4, r = 26 + sR * u; sp += (i ? ' L' : 'M') + `${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`; }
    if (glow > 0) inner += S.path(sp, ln(lw * 3.2, '#FFB020', 0.5 * glow));
    inner += S.path(sp, ln(lw * 1.1, glow > 0.5 ? '#E08A10' : LINE)) + S.path(sp, ln(lw * 0.5, fc));
    // highlight
    inner += S.path(`M${-R * 0.72} -1180 Q${-R * 0.6} ${-1000 - R * 0.62} ${-R * 0.2} ${-1000 - R * 0.8}`, ln(lw * 2.4, '#FFFFFF', glow > 0 ? 0.65 : 0.8)) + S.circle(-R * 0.78, -1000 - R * 0.05, lw * 1.4, { fill: '#FFFFFF', opacity: 0.8 });
    b += clipped(d, gl, inner, lw);
    // contact tip
    b += S.path('M-120 40 L120 40 L80 90 L-80 90 Z', ol(SNL.baseDk, lw));
    return S.g(b, `translate(${f(bulbX)} ${f(bulbY)}) rotate(${f(tilt)})`);
  })();
  g += bulb;
  // ---- body (foot + neck + head), drawn over the bulb's base
  const rp = (x) => 8 * Math.sin(x / 90 + ph * 4);         // ripple on the sole
  const bodyD = `M1290 ${f(-6)} Q1180 -60 1000 ${f(-130 + bob * 0.3)} Q720 ${f(-250 + bob * 0.5)} 420 ${f(-300 + bob * 0.5)} Q0 ${f(-350 + bob * 0.4)} -380 ${f(-360 + bob * 0.3)} Q-600 ${f(-380 + hb * 0.3)} -700 ${f(-540 + hb * 0.7)} Q-780 ${f(-730 + hb)} ${headX - 30} ${f(-760 + hb)} Q-1110 ${f(-760 + hb)} -1130 ${f(-590 + hb)} Q-1140 ${f(-420 + hb * 0.6)} -1040 ${f(-250 + hb * 0.3)} Q-960 -120 -1000 -40 Q-1010 0 -900 0 L1150 0 Q1260 0 1290 -6 Z`;
  let inner = '';
  // belly / sole band with ripples
  let sole = `M-1200 -66`;
  for (let x = -1200; x <= 1300; x += 50) sole += ` L${x} ${f(-66 + rp(x))}`;
  sole += ' L1300 40 L-1200 40 Z';
  inner += S.path(sole, { fill: SNL.belly });
  if (lod) {
    for (let x = -900; x < 1200; x += 120) { const u = ((x + ph * 120) % 120 + 120) % 120; inner += S.path(`M${f(x + u - 30)} -20 Q${f(x + u)} -46 ${f(x + u + 30)} -20`, ln(8, SNL.bodyDk, 0.35)); }
    for (let i = 0; i < 14; i++) inner += S.ellipse(-800 + hash(i * 3.3) * 1900, -120 - hash(i * 5.1) * 200 + bob * 0.4, 18 + hash(i) * 22, 12 + hash(i * 2) * 10, { fill: SNL.spot, opacity: 0.8 });
    inner += S.path(`M-1060 ${f(-690 + hb)} Q-980 ${f(-740 + hb)} -880 ${f(-730 + hb)}`, ln(26, '#FFFFFF', 0.35)) + S.path(`M-300 ${f(-330 + bob * 0.3)} Q200 ${f(-330 + bob * 0.4)} 800 ${f(-190 + bob * 0.4)}`, ln(22, '#FFFFFF', 0.3));
    if (glow > 0) inner += S.ellipse(bulbX, -330, 700, 160, { fill: SNL.halo, opacity: f(0.22 * glow) }) + S.ellipse(bulbX, -340, 420, 90, { fill: SNL.halo, opacity: f(0.2 * glow) });
  }
  g += clipped(bodyD, SNL.body, inner, lw);
  // lower feelers + face
  g += band(`M-1100 ${f(-440 + hb * 0.6)} Q-1150 ${f(-446 + hb * 0.6)} -1166 ${f(-420 + hb * 0.6 + 8 * Math.sin(t * 2))}`, 34, SNL.body, lw * 0.8);
  const my = -510 + hb * 0.75;
  const munch = o.munch ?? (face === 'munch' ? Math.abs(Math.sin(t * 5)) : 0);
  if (munch > 0.05 || face === 'surprised') {
    const oh = face === 'surprised' ? 46 : 14 + 30 * munch;
    g += S.ellipse(-1070, my + oh * 0.4, 40, oh, ol('#4B1A3A', lw * 0.9));
  } else g += S.path(`M-1110 ${f(my)} Q-1070 ${f(my + (face === 'smug' ? 20 : 40))} -1020 ${f(my - 6)}`, ln(lw));
  if (face === 'munch' && o.flower) {
    const fx_ = -1120, fy_ = my + 20 - munch * 8;
    let fl = S.path(`M${fx_ + 30} ${fy_} L${fx_ - 40} ${fy_ + 30}`, ln(10, '#3BA04A'));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + t; fl += S.circle(fx_ - 50 + Math.cos(a) * 24, fy_ + 36 + Math.sin(a) * 24, 20, ol('#FF6FB5', lw * 0.5)); }
    g += fl + S.circle(fx_ - 50, fy_ + 36, 12, ol('#FFE14D', lw * 0.4));
  }
  if (lod && face !== 'surprised') g += S.ellipse(-985, my - 46, 46, 22, { fill: SNL.blush, opacity: 0.6 });
  g += stalk(true);
  if (face === 'sleepy' || face === 'asleep') fx += zzz(headX - 60, headY - 520, t * 0.6, 1, 90);
  if (face === 'surprised') fx += T('!', headX - 200, headY - 500, 260, '#FFD23F', { stroke: LINE, 'stroke-width': 22, 'paint-order': 'stroke' });
  let out = '';
  if (o.shadow) out += S.ellipse(0, 0, 1300, 90, { fill: 'rgba(0,0,0,0.16)' });
  return place(o, out + back + g + fx, 1, o.flip);
}
// glossy slime trail on the ground behind the snail: points [[x, y], ...] screen space; w width (scaled by s), k 0..1 laid
function slimeTrail(points, opts = {}) {
  const { w = 200, s = 1, k = 1, glow = 0 } = opts;
  if (!points || points.length < 2) return '';
  const n = Math.max(2, Math.round(points.length * clamp(k, 0, 1)));
  const d = 'M' + points.slice(0, n).map(P2).join(' L');
  const h = w * s * 0.3;
  return S.path(d, { ...ln(h, '#BFF5EE'), opacity: 0.55 }) + S.path(d, { ...ln(h * 0.55, '#E8FFFB'), opacity: 0.6 }) + S.path(d, { ...ln(h * 0.12, '#FFFFFF'), opacity: 0.9, transform: `translate(0 ${f(-h * 0.2)})` }) + (glow > 0 ? S.path(d, { ...ln(h * 1.4, SNL.halo), opacity: f(0.12 * glow) }) : '');
}

// ====================================================================== SPAGHETTONE DRAGONE — the giant spaghetti dragon (SECRET)
// spaghettone({ x, y, s, t, pose, face, breath, jaw, flip, wings, silhouette, eyeGlow, layer, lod, ... })
//   A huge serpentine dragon made of a bundle of spaghetti: noodle strands, tomato-sauce splotches, MEATBALL eyes, a FORK-tine
//   crest, BASIL-leaf wings, long single-noodle whiskers, the tail twirled around a fork. Breathes parmesan snow.
//   Body ≈ 340 thick at s 1 (a third of the hero), head ≈ 760 long. Poses (each says what (x, y) is):
//   'sit' (default) coiled pile on the ground, head up — (x, y) = ground centre; ≈ 2400 wide × 2600 tall
//   'fly'   serpentine flight, travelling wave from t — (x, y) = body centre; ≈ 5000 long. flip → flies right
//   'coil'  wrapped around a house — (x, y) = centre of the ring; ring: { rx, ry, turns, rise } (local units, default
//           1150 × 300, 1.3 turns); draw layer:'back' BEFORE the house and layer:'front' AFTER it
//   'perch' sitting on a roof (City Hall) — (x, y) = roof top centre; loops on the roof, neck up, tail hanging down `hang`
//           (default 1100); layer:'back'/'front' to tuck the loops' far side behind a spire/dome
//   'squeeze' pushing out of a monitor — (x, y) = screen centre, screen: { w, h } (local units, i.e. screen px / s);
//           squeeze 0..1 = how far out (the part still inside is clipped to the screen)
//   'slurp' being slurped back into the screen like a noodle — (x, y) = the screen point; slurp 0..1; path: [[x, y], ...] the
//           curve it lies along, from the screen outward (local units; default an S up-left); the tail goes in first, the
//           head last (face 'surprised' automatically)
//   'peek'  just the head + a bit of neck (a meatball eye at the window) — (x, y) = head centre; headAng deg (0 = snout left)
//   'card'  compact portrait (same as 'sit')
//   spine: [[x, y], ...] head → tail (local units) overrides any pose; radius r(u) scales with thick (1).
//   face: 'grin' (default, goofy-menacing) | 'roar' | 'hungry' | 'happy' | 'surprised' | 'sleepy' | 'sneeze' | 'angry'
//   breath 0..1 parmesan-snow stream from the mouth; jaw 0..1 override; wings:false; silhouette: true | '#colour' (flat
//   shape, glowing eyes — for the moon); eyeGlow 0..1; lod 0 (cheap) | 1.
const SPG = { noodle: '#F7D57A', noodleDk: '#E2B04A', noodleLn: '#C98E2A', noodleHi: '#FFF0B8', sauce: '#D8352A', sauceDk: '#A8221C', meat: '#8A4A2A', meatDk: '#6A3418', meatHi: '#B87048', basil: '#3FA34D', basilDk: '#2C7A38', basilHi: '#8BD67A', fork: '#D6DCE4', forkDk: '#98A2B0', mouth: '#7A1F2A', parm: '#FFF7D6', parmDk: '#E8D9A0' };
function resample(pts, n) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1] || 1, out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const v = (k / (n - 1)) * tot;
    while (j < L.length - 2 && L[j + 1] < v) j++;
    const u = (v - L[j]) / Math.max(1e-6, L[j + 1] - L[j]);
    out.push([lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)]);
  }
  return { pts: out, len: tot };
}
// a point at arc length v along a polyline (clamped); also returns the tangent
function along(pts, cum, v) {
  let j = 0;
  while (j < cum.length - 2 && cum[j + 1] < v) j++;
  const u = clamp((v - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]), 0, 1);
  return [lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)];
}
const cumLen = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };

// ---- the head (local frame: origin = neck joint, +x = toward the snout, y down; flipped by the caller to stay upright)
function dragonHead(o, jaw, face, lw, sil, t, lod) {
  const col = (c) => (sil ? sil : c);
  let h = '';
  const glow = clamp(o.eyeGlow ?? (sil ? 1 : 0), 0, 1);
  // fork crest (behind the skull): a fork stuck in the head, tines up/back
  {
    let fk = S.path('M-34 0 L34 0 L40 -120 Q90 -130 96 -170 L-96 -170 Q-90 -130 -40 -120 Z', ol(col(SPG.fork), lw));
    for (let i = 0; i < 4; i++) { const x0 = -72 + i * 48; fk += S.path(`M${x0 - 17} -166 L${x0 + 17} -166 L${x0 + 12} -380 Q${x0} -400 ${x0 - 12} -380 Z`, ol(col(SPG.fork), lw)); }
    if (!sil && lod) fk += S.path('M-60 -180 L-62 -360 M-14 -180 L-14 -360', ln(8, '#FFFFFF', 0.7)) + S.path('M-20 -10 L-24 -110', ln(10, '#FFFFFF', 0.6));
    h += S.g(fk, 'translate(-30 -190) rotate(-38)');
  }
  // far whisker
  const wv = Math.sin(t * 2.2) * 30;
  if (lod || sil) h += S.path(`M420 -40 Q520 ${f(120 + wv)} 420 ${f(260 + wv)} Q330 ${f(380 + wv * 1.5)} 400 ${f(480 + wv)}`, ln(lw * 2.6, sil ? sil : SPG.noodleLn)) + (sil ? '' : S.path(`M420 -40 Q520 ${f(120 + wv)} 420 ${f(260 + wv)} Q330 ${f(380 + wv * 1.5)} 400 ${f(480 + wv)}`, ln(lw * 1.3, SPG.noodleDk)));
  // lower jaw (hinged at the back) + mouth interior
  const ja = jaw * 34;
  const lower = 'M-30 34 L440 40 Q486 50 466 100 Q430 170 290 180 Q110 186 4 140 Q-60 100 -30 34 Z';
  if (jaw > 0.02) {
    h += S.g(S.path('M-20 10 L470 0 L470 70 L-20 70 Z', { fill: col(SPG.mouth) }), `rotate(${f(ja * 0.5)} -20 30)`);
    if (!sil) h += S.g(S.path('M60 40 Q260 30 430 40 Q400 100 260 110 Q120 104 60 40 Z', { fill: SPG.sauce }), `rotate(${f(ja)} -20 30)`);
  }
  let lj = S.path(lower, ol(col(SPG.noodle), lw));
  if (!sil && lod) {
    lj += S.path('M20 86 Q240 116 450 76', ln(lw * 0.7, SPG.noodleLn, 0.8)) + S.path('M40 120 Q240 146 410 124', ln(lw * 0.7, SPG.noodleLn, 0.8));
    for (const tx of [140, 270, 390]) lj += S.path(`M${tx - 18} 40 L${tx + 18} 42 L${tx} ${-8} Z`, ol('#FFFFFF', lw * 0.6));
  }
  h += S.g(lj, `rotate(${f(ja)} -20 30)`);
  // skull
  const skull = 'M-90 44 Q-140 -150 20 -260 Q170 -350 310 -270 Q420 -206 468 -120 Q500 -50 470 14 Q446 50 390 50 L-20 56 Q-80 60 -90 44 Z';
  let si = '';
  if (!sil && lod) {
    for (const [a, b] of [[-30, -10], [10, -50], [-90, -120]]) si += S.path(`M-90 ${a + 20} Q200 ${b - 40} 480 ${a * 0.3 - 30}`, ln(lw * 0.75, SPG.noodleLn, 0.75));
    si += S.path('M10 -210 Q130 -290 270 -250', ln(lw * 2.2, SPG.noodleHi, 0.9));
    // sauce splotch on the head top
    si += S.path('M300 -250 Q360 -250 400 -200 Q420 -170 392 -160 Q380 -126 346 -146 Q316 -120 300 -156 Q262 -170 300 -250 Z', { fill: SPG.sauce }) + S.circle(424, -146, 12, { fill: SPG.sauce }) + S.circle(330, -196, 10, { fill: '#FF6A5A', opacity: 0.8 });
    // parmesan specks
    for (let i = 0; i < 7; i++) si += S.rect(20 + hash(i * 3.1) * 380, -220 + hash(i * 7.3) * 200, 12, 8, 2, { fill: SPG.parm, transform: `rotate(${f(hash(i) * 90)} ${f(20 + hash(i * 3.1) * 380)} ${f(-220 + hash(i * 7.3) * 200)})` });
  }
  h += sil ? S.path(skull, { fill: sil }) : clipped(skull, SPG.noodle, si, lw);
  // upper teeth (fangs)
  if (jaw > 0.05 && !sil) for (const [tx, tl] of [[150, 50], [300, 64], [410, 46]]) h += S.path(`M${tx - 20} 46 L${tx + 20} 48 L${tx + 2} ${46 + tl} Z`, ol('#FFFFFF', lw * 0.6));
  else if (!sil) h += S.path('M120 50 Q280 70 440 44', ln(lw * 0.9)) + S.path('M300 52 L312 96 L326 52 Z', ol('#FFFFFF', lw * 0.6));
  // nostrils
  h += S.ellipse(446, -92, 22, 13, { fill: sil ? '#000' : SPG.meatDk, transform: 'rotate(-30 446 -92)' }) + S.ellipse(400, -128, 16, 10, { fill: sil ? '#000' : SPG.meatDk, transform: 'rotate(-30 400 -128)' });
  // near whisker
  h += S.path(`M460 -10 Q590 ${f(140 - wv)} 510 ${f(280 - wv)} Q420 ${f(420 - wv * 1.4)} 510 ${f(540 - wv)}`, ln(lw * 2.8, sil ? sil : LINE)) + (sil ? '' : S.path(`M460 -10 Q590 ${f(140 - wv)} 510 ${f(280 - wv)} Q420 ${f(420 - wv * 1.4)} 510 ${f(540 - wv)}`, ln(lw * 1.4, SPG.noodle)));
  // meatball eye(s): a far one peeking over the brow, the near one big
  const eye = (ex, ey, R, near) => {
    let e = '';
    if (sil) {
      e += S.circle(ex, ey, R, { fill: sil });
      if (glow > 0) e += S.circle(ex, ey, R * 1.5, { fill: '#FFD54A', opacity: f(0.18 * glow) }) + S.circle(ex + 6, ey + 4, R * 0.55, { fill: '#FFE680', opacity: f(glow) }) + S.circle(ex + 12, ey + 6, R * 0.22, { fill: '#1A1030' });
      return e;
    }
    // bumpy meatball
    const bumps = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; bumps.push([ex + Math.cos(a) * R * 0.78, ey + Math.sin(a) * R * 0.78, R * 0.34]); }
    bumps.push([ex, ey, R * 0.8]);
    e += puffs(bumps, SPG.meat, lw);
    if (lod) e += S.circle(ex - R * 0.4, ey - R * 0.45, R * 0.16, { fill: SPG.meatHi }) + S.circle(ex + R * 0.5, ey + R * 0.42, R * 0.1, { fill: SPG.meatDk }) + S.circle(ex - R * 0.6, ey + R * 0.3, R * 0.08, { fill: SPG.meatDk });
    // painted eye on the meatball
    const er = R * 0.58;
    const closed = face === 'happy' || face === 'sleepy' || face === 'sneeze';
    if (closed) return e + S.path(`M${f(ex - er)} ${f(ey + 8)} Q${f(ex)} ${f(ey + (face === 'happy' ? -er : er * 0.5))} ${f(ex + er)} ${f(ey + 8)}`, ln(lw * 1.2));
    const pr = er * (face === 'surprised' ? 0.32 : face === 'roar' || face === 'angry' ? 0.42 : 0.55);
    const lk = o.look ? (Array.isArray(o.look) ? o.look : [o.look, 0]) : [0.35, 0.15];
    e += S.circle(ex, ey, er, ol(glow > 0.5 ? '#FFF3B0' : '#FFFFFF', lw * 0.8));
    if (glow > 0) e += S.circle(ex, ey, er * 1.4, { fill: '#FFE680', opacity: f(0.25 * glow) });
    e += S.circle(ex + lk[0] * er * 0.35, ey + lk[1] * er * 0.35, pr, { fill: LINE }) + S.circle(ex + lk[0] * er * 0.35 - pr * 0.35, ey + lk[1] * er * 0.35 - pr * 0.4, pr * 0.32, { fill: '#FFFFFF' });
    if (face === 'angry' || face === 'roar') e += S.path(`M${f(ex - er - 20)} ${f(ey - er - 30)} L${f(ex + er + 10)} ${f(ey - er + 16)}`, ln(lw * 2.2, SPG.noodleLn)) + S.path(`M${f(ex - er - 20)} ${f(ey - er - 30)} L${f(ex + er + 10)} ${f(ey - er + 16)}`, ln(lw, SPG.noodleDk));
    return e;
  };
  h += eye(40, -270, 74, false) + eye(200, -160, 118, true);
  // hungry: tongue (a long red noodle?) — sauce drool
  if (face === 'hungry' && !sil) h += S.path('M380 54 Q394 130 372 186 Q360 212 344 186 Q352 120 340 56 Z', ol(SPG.sauce, lw * 0.7));
  return h;
}
// basil-leaf wing (local: attach at 0,0, pointing up/back), flap 0..1 → scale
function basilWing(near, lw, sil, lod) {
  const d = 'M0 0 Q-60 -260 120 -560 Q260 -760 520 -820 Q560 -600 460 -380 Q330 -120 0 0 Z';
  let w = S.path(d, ol(sil ? sil : near ? SPG.basil : SPG.basilDk, lw));
  if (!sil && lod) {
    w += S.path('M10 -10 Q200 -360 500 -790', ln(lw * 1.1, SPG.basilHi, 0.9));
    for (const [a, b, c, d2] of [[90, -170, 250, -230], [180, -330, 360, -380], [280, -500, 440, -540], [110, -200, 80, -380], [210, -380, 190, -560]]) w += S.path(`M${a} ${b} Q${(a + c) / 2 + 20} ${(b + d2) / 2 - 20} ${c} ${d2}`, ln(lw * 0.6, SPG.basilHi, 0.7));
    w += S.path('M60 -300 Q140 -520 360 -700', ln(lw * 2, '#FFFFFF', 0.22));
  }
  return w;
}
function dragonBody(spine, z, o, lw, sil, t, lod) {
  // spine: head → tail points; z: per-point depth (≥ 0 = front) or null → { runs: [{ layer, svg }], E, rad }
  const n = spine.length;
  const thick = o.thick ?? 1;
  const rad0 = o._rad || ((u) => (u < 0.05 ? lerp(150, 200, u / 0.05) : u < 0.45 ? 200 - (u - 0.05) * 60 : lerp(176, 46, Math.pow((u - 0.45) / 0.55, 1.1))));
  const rad = (u) => thick * rad0(u) * (1 + 0.03 * Math.sin(u * 60));
  const E = tubeEdges(spine, rad);
  const runs = [];
  if (!z) runs.push({ a: 0, b: n - 1, layer: 'front' });
  else {
    let st = 0;
    for (let i = 1; i <= n; i++) {
      if (i === n || (z[i] >= 0) !== (z[st] >= 0)) { runs.push({ a: Math.max(0, st - (st > 0 ? 1 : 0)), b: Math.min(n - 1, i), layer: z[st] >= 0 ? 'front' : 'back' }); st = i; }
    }
  }
  for (const R of runs) {
    const { a, b } = R;
    R.svg = '';
    if (b - a < 1) continue;
    const sub = spine.slice(a, b + 1);
    const Es = { L: E.L.slice(a, b + 1), R: E.R.slice(a, b + 1), N: E.N.slice(a, b + 1) };
    const capA = a === 0 ? 0.3 : 0, capB = b === n - 1 ? 0.6 : 0;
    const d = tubePath(Es, sub, capA || 0.0001, capB || 0.0001);
    // outline: the two edges (+ the real ends only), so cut joints between runs stay invisible
    let edge = 'M' + Es.L.map(P2).join(' L') + ' M' + Es.R.map(P2).join(' L');
    if (capB) { const m = sub.length - 1; edge += ` M${P2(Es.L[m])} Q${P2([sub[m][0] + Es.N[m][2] * rad(1) * 1.3 * capB, sub[m][1] + Es.N[m][3] * rad(1) * 1.3 * capB])} ${P2(Es.R[m])}`; }
    if (sil) { R.svg = S.path(d, { fill: sil }); continue; }
    let inner = '';
    if (lod) {
      const m = sub.length;
      for (const [k, w] of [[-0.62, 0.6], [-0.25, 0.75], [0.12, 0.7], [0.48, 0.75], [0.8, 0.6]]) {
        let dd = '';
        for (let i = 0; i < m; i++) {
          const gi = a + i, r = rad(gi / (n - 1));
          const off = k + 0.07 * Math.sin(gi * 0.9 + k * 7 + t * 0.8);
          dd += (i ? ' L' : 'M') + P2([sub[i][0] + Es.N[i][0] * r * off, sub[i][1] + Es.N[i][1] * r * off]);
        }
        inner += S.path(dd, ln(lw * w, SPG.noodleLn, 0.85));
      }
      let hl = '', shd = '';
      for (let i = 0; i < m; i++) { const gi = a + i, r = rad(gi / (n - 1)); hl += (i ? ' L' : 'M') + P2([sub[i][0] + Es.N[i][0] * r * 0.4, sub[i][1] + Es.N[i][1] * r * 0.4]); shd += (i ? ' L' : 'M') + P2([sub[i][0] - Es.N[i][0] * r * 0.85, sub[i][1] - Es.N[i][1] * r * 0.85]); }
      inner += S.path(shd, ln(lw * 7, SPG.noodleDk, 0.55)) + S.path(hl, ln(lw * 2.2, SPG.noodleHi, 0.8));
      for (let i = 2; i < m - 1; i += 6) {
        const gi = a + i, u = gi / (n - 1); if (u > 0.9 || u < 0.08) continue;
        const r = rad(u), hh = hash(gi * 1.7);
        const c = [sub[i][0] + Es.N[i][0] * r * (0.5 - hh * 0.7), sub[i][1] + Es.N[i][1] * r * (0.5 - hh * 0.7)];
        const rr = r * (0.26 + 0.18 * hash(gi * 3.1));
        inner += S.path(`M${f(c[0] - rr)} ${f(c[1])} Q${f(c[0] - rr)} ${f(c[1] - rr)} ${f(c[0])} ${f(c[1] - rr * 0.9)} Q${f(c[0] + rr * 1.2)} ${f(c[1] - rr)} ${f(c[0] + rr)} ${f(c[1] + rr * 0.1)} Q${f(c[0] + rr * 0.8)} ${f(c[1] + rr * 0.9)} ${f(c[0] + rr * 0.1)} ${f(c[1] + rr * 0.6)} Q${f(c[0] - rr * 0.3)} ${f(c[1] + rr * 1.3)} ${f(c[0] - rr * 0.5)} ${f(c[1] + rr * 0.6)} Q${f(c[0] - rr * 1.1)} ${f(c[1] + rr * 0.6)} ${f(c[0] - rr)} ${f(c[1])} Z`, { fill: SPG.sauce }) + S.circle(c[0] - rr * 0.3, c[1] - rr * 0.4, rr * 0.2, { fill: '#FF6A5A', opacity: 0.8 });
        if (hash(gi * 9.1) > 0.72) inner += S.circle(c[0] + rr * 0.2, c[1] + rr * 0.1, rr * 0.6, ol(SPG.meat, lw * 0.7)) + S.circle(c[0], c[1] - rr * 0.1, rr * 0.16, { fill: SPG.meatHi });
      }
    }
    const id = cid('db');
    R.svg = S.clipDef(id, S.path(d)) + S.path(d, { fill: SPG.noodle }) + (inner ? S.g(inner, null, { 'clip-path': `url(#${id})` }) : '') + S.path(edge, ln(lw));
    // loose noodle loops on the edges
    if (lod) for (let i = 3; i < sub.length - 2; i += 9) {
      const gi = a + i, u = gi / (n - 1), r = rad(u); if (u > 0.85 || u < 0.1) continue;
      const side = hash(gi) > 0.5 ? 1 : -1;
      const p = [sub[i][0] + Es.N[i][0] * r * side, sub[i][1] + Es.N[i][1] * r * side];
      const q = [p[0] + Es.N[i][0] * side * 80 + Es.N[i][2] * 60, p[1] + Es.N[i][1] * side * 80 + Es.N[i][3] * 60];
      const e2 = [p[0] + Es.N[i][2] * 150, p[1] + Es.N[i][3] * 150];
      const dd = `M${P2(p)} Q${P2(q)} ${P2(e2)}`;
      R.svg += S.path(dd, ln(lw * 3.2)) + S.path(dd, ln(lw * 1.6, SPG.noodle));
    }
  }
  return { runs, E, rad };
}
// tail tip twirled around a fork
function forkTwirl(p, ang, lw, sil, lod) {
  let g = '';
  g += S.path('M-14 0 L14 0 L12 -260 L-12 -260 Z', ol(sil || SPG.fork, lw));
  g += S.path('M-34 -250 L34 -250 L38 -330 Q0 -350 -38 -330 Z', ol(sil || SPG.fork, lw));
  for (let i = 0; i < 4; i++) g += S.path(`M${-30 + i * 20 - 6} -330 L${-30 + i * 20 + 6} -330 L${-30 + i * 20 + 4} -450 L${-30 + i * 20 - 4} -450 Z`, ol(sil || SPG.fork, lw * 0.8));
  // the noodle twirl
  g += S.ellipse(0, -330, 100, 78, ol(sil || SPG.noodle, lw));
  if (!sil && lod) for (let i = 0; i < 4; i++) g += S.path(`M-90 ${-360 + i * 22} Q0 ${-300 + i * 22} 92 ${-370 + i * 24}`, ln(lw * 0.7, SPG.noodleLn, 0.85));
  return S.g(g, `translate(${P2(p)}) rotate(${f(ang)})`);
}
// parmesan-snow breath: a cone of flakes + puffs from the mouth (local head frame, mouth at ~560, 40)
function parmBreath(k, t, lw, lod) {
  if (k <= 0) return '';
  let g = '';
  const cs = [];
  for (let i = 0; i < 8; i++) { const u = (t * 0.9 + i / 8) % 1; cs.push([620 + u * 1500 * k, 60 + Math.sin(i * 2.1 + t * 2) * 140 * u + u * 160, (60 + 230 * u) * k]); }
  g += S.g(puffs(cs, '#FFFDF2', lw * 0.8, '#C9B680'), null, { opacity: f(0.9 * k) });
  const N = lod ? 40 : 14;
  for (let i = 0; i < N; i++) {
    const u = (t * 1.3 + hash(i * 1.37)) % 1, sp = (hash(i * 4.1) - 0.5) * 2;
    const x = 600 + u * 1900 * k, y = 60 + sp * u * 600 * k + Math.sin(t * 3 + i) * 24;
    const r = 12 + 18 * hash(i * 2.2);
    g += S.rect(x - r, y - r * 0.7, r * 2, r * 1.4, r * 0.4, { fill: i % 3 ? SPG.parm : '#FFFFFF', stroke: SPG.parmDk, 'stroke-width': 3, opacity: f((1 - u * 0.7) * k), transform: `rotate(${f(hash(i) * 180 + t * 90)} ${f(x)} ${f(y)})` });
  }
  return g;
}
// ---- pose → spine (head → tail, local units), z (depth) and extras
function dragonPose(o, t) {
  const pose = o.pose;
  const N = o.lod === 0 ? 40 : (o.pose === 'fly' || o.pose === 'squeeze' || o.pose === 'peek' ? 72 : 110);
  let pts = [], z = null, headUp = 0;
  if (o.spine) return { pts: resample(o.spine, N).pts, z: o.z || null };
  if (pose === 'fly') {
    const L = 4800, A_ = 300 * (o.amp ?? 1), lam = 2600;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), x = -1900 + u * L;
      const ph = (x / lam) * Math.PI * 2 - t * 2.6;
      pts.push([x, A_ * Math.sin(ph) * (0.35 + u * 0.65) - (1 - u) * 160 + (u < 0.12 ? -(0.12 - u) * 1400 : 0)]);
    }
    pts = resample(pts, N).pts;
  } else if (pose === 'coil') {
    const r = { rx: 1150, ry: 300, turns: 1.6, rise: 700, ...(o.ring || {}) };
    const raw = [], zz = [];
    // head above the roof, looking down-left
    raw.push([-560, -r.rise - 980 + 30 * Math.sin(t * 1.3)]); zz.push(1);
    raw.push([-260, -r.rise - 820]); zz.push(1);
    raw.push([r.rx * 0.2, -r.rise - 520]); zz.push(1);
    const a0 = -Math.PI * 0.45, a1 = a0 + r.turns * Math.PI * 2;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, a = lerp(a0, a1, u);
      raw.push([Math.cos(a) * r.rx, Math.sin(a) * r.ry - r.rise * (1 - u) + 40 * Math.sin(t * 1.2 + u * 6)]); zz.push(Math.sin(a));
    }
    // tail hangs down to the ground in front
    const last = raw[raw.length - 1];
    raw.push([last[0] + 140, last[1] + 420]); zz.push(1);
    raw.push([last[0] + 40, last[1] + 820 + 20 * Math.sin(t * 2)]); zz.push(1);
    // resample keeping z by nearest
    const rs = resample(raw, N).pts;
    const cr = cumLen(raw), tot = cr[cr.length - 1];
    z = rs.map((p, k) => { const v = (k / (N - 1)) * tot; let j = 0; while (j < cr.length - 2 && cr[j + 1] < v) j++; return zz[j]; });
    pts = rs;
  } else if (pose === 'perch') {
    const hang = o.hang ?? 1100;
    const raw = [], zz = [];
    raw.push([-620, -1700 + 40 * Math.sin(t * 1.1)]); zz.push(1);
    raw.push([-380, -1300]); zz.push(1);
    raw.push([-80, -760]); zz.push(1);
    for (const [cy, rx, ry, a0, fr] of [[-470, 640, 190, -Math.PI * 0.55, 1], [-200, 860, 230, Math.PI * 0.45, 0.9]]) {
      for (let i = 0; i <= 36; i++) { const a = a0 + (i / 36) * Math.PI * 2 * fr; raw.push([Math.cos(a) * rx, cy + Math.sin(a) * ry]); zz.push(Math.sin(a) > -0.1 ? 1 : -1); }
    }
    raw.push([900, -40]); zz.push(1);
    raw.push([940, hang * 0.5]); zz.push(1);
    raw.push([880, hang + 30 * Math.sin(t * 1.6)]); zz.push(1);
    const rs = resample(raw, N).pts;
    const cr = cumLen(raw), tot = cr[cr.length - 1];
    z = rs.map((p, k) => { const v = (k / (N - 1)) * tot; let j = 0; while (j < cr.length - 2 && cr[j + 1] < v) j++; return zz[j]; });
    pts = rs;
  } else if (pose === 'squeeze') {
    const k = ease.inOut(clamp(o.squeeze ?? 0.5, 0, 1));
    const head = [lerp(0, -900, k), lerp(0, -1300, k) + 40 * Math.sin(t * 2)];
    const raw = [head, [lerp(0, -520, k), lerp(0, -560, k)], [lerp(0, -160, k), lerp(0, -140, k)], [0, 0], [60, 40], [160, 80]];
    pts = resample(raw, N).pts;
  } else if (pose === 'slurp') {
    const path = o.path || [[0, 0], [-300, -500], [-1100, -900], [-2200, -800], [-3000, -1300], [-3400, -2200], [-2800, -2900]];
    const P = resample(path, 140).pts, cum = cumLen(P), tot = cum[cum.length - 1];
    const Lb = Math.min(tot, o.bodyLen ?? 5200);
    const sl = clamp(o.slurp ?? 0, 0, 1);
    const d0 = -sl * Lb * 1.02;                                    // arc position of the tail tip (negative = inside)
    pts = [];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);                                       // 0 = head
      const v = d0 + (1 - u) * Lb;
      if (v < 0) break;
      const p = along(P, cum, v), q = along(P, cum, Math.min(tot, v + 10));
      const tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1;
      const whip = Math.sin(t * 9 + u * 7) * 160 * sl * Math.pow(1 - u, 0.5) * clamp(v / 1500, 0, 1);
      pts.push([p[0] - (ty / tl) * whip, p[1] + (tx / tl) * whip]);
    }
    if (pts.length < 3) pts = [];
  } else if (pose === 'peek') {
    const a = ((o.headAng || 0) * Math.PI) / 180;
    pts = [];
    for (let i = 0; i < 14; i++) { const u = i / 13; pts.push([Math.cos(a) * (-u * 1400) + 0 * u, Math.sin(a) * (-u * 1400) + u * u * 500]); }
    pts = pts.map((p) => [p[0] + 300, p[1]]).map((p) => [-p[0] + 600, p[1]]);
  } else {
    // 'sit' / 'card': one big loop on the ground, the body rising in an S to the head (top-left)
    const raw = [], zz = [];
    const bob = 30 * Math.sin(t * 1.2);
    raw.push([-820, -1780 + bob]); zz.push(1);
    raw.push([-560, -1880 + bob * 0.9]); zz.push(1);
    raw.push([-260, -1760 + bob * 0.6]); zz.push(1);
    raw.push([-70, -1450 + bob * 0.3]); zz.push(1);
    raw.push([-160, -880]); zz.push(1);
    raw.push([-520, -560]); zz.push(1);
    for (let i = 0; i <= 40; i++) { const a = Math.PI * 0.82 + (i / 40) * Math.PI * 1.9; raw.push([Math.cos(a) * 860 + 40, -230 + Math.sin(a) * 210]); zz.push(Math.sin(a) > -0.15 ? 1 : -1); }
    const lst = raw[raw.length - 1];
    raw.push([lst[0] + 260, lst[1] + 60]); zz.push(1);
    raw.push([lst[0] + 520, lst[1] - 60 + 20 * Math.sin(t * 1.7)]); zz.push(1);
    const rs = resample(raw, N).pts;
    const cr = cumLen(raw), tot = cr[cr.length - 1];
    z = rs.map((p, k) => { const v = (k / (N - 1)) * tot; let j = 0; while (j < cr.length - 2 && cr[j + 1] < v) j++; return zz[j]; });
    pts = rs;
  }
  return { pts, z };
}
function spaghettone(...args) {
  const o = A(args, { pose: 'sit', face: null, breath: 0, jaw: null, flip: false, wings: true, silhouette: false, eyeGlow: null, layer: 'all', lod: null, shadow: true, seed: 0 });
  const t = o.t || 0;
  const pose = o.pose === 'card' ? 'sit' : o.pose;
  o.pose = pose;
  const lod = o.lod ?? (o.s < 0.05 ? 0 : 1);
  o.lod = lod;
  const lw = lod ? 16 : 26;
  const sil = o.silhouette === true ? '#1A1030' : o.silhouette || null;
  const face = o.face || (pose === 'slurp' ? 'surprised' : o.breath > 0.2 ? 'roar' : pose === 'squeeze' ? 'grin' : 'grin');
  let jaw = o.jaw ?? (face === 'roar' ? 0.9 : face === 'surprised' ? 0.7 : face === 'hungry' ? 0.45 : face === 'sneeze' ? 0.3 : face === 'grin' ? 0.12 + 0.06 * Math.sin(t * 2) : 0);
  if (o.breath > 0) jaw = Math.max(jaw, 0.55 + 0.35 * o.breath);
  if (pose === 'peek') o._rad = (u) => lerp(150, 210, Math.min(1, u * 5));
  if (pose === 'squeeze') { const hs = lerp(0.35, 1, ease.out(clamp(o.squeeze ?? 0.5, 0, 1))); o._rad = (u) => lerp(150, 200, Math.min(1, u * 5)) * lerp(hs * 1.1, hs * 0.55, u); }
  const { pts, z } = dragonPose(o, t);
  if (pose === 'slurp' && pts.length > 2) { const nn = pts.length, fullN = o.lod === 0 ? 40 : 110; o._rad = (u) => { const gu = (u * (nn - 1)) / (fullN - 1); const base = gu < 0.05 ? lerp(150, 200, gu / 0.05) : gu < 0.45 ? 200 - (gu - 0.05) * 60 : lerp(176, 46, Math.pow((gu - 0.45) / 0.55, 1.1)); return base * clamp(0.25 + (1 - u) * 3.5, 0.25, 1); }; }
  const layer = o.layer || 'all';
  let out = '';
  // squeeze: the monitor's inside — a churning mass of noodle loops, clipped to the screen
  if (pose === 'squeeze' && o.screen && layer !== 'front') {
    const { w = 900, h = 560 } = o.screen;
    const id = cid('sq');
    let m = S.rect(-w / 2, -h / 2, w, h, 0, { fill: '#2A1A10' });
    for (let i = 0; i < 4; i++) {
      const a = t * 0.8 + i * 1.7;
      const d = `M${f(-w * 0.6)} ${f(-h * 0.3 + i * h * 0.22)} C${f(-w * 0.2)} ${f(-h * 0.8 + Math.sin(a) * h * 0.3)} ${f(w * 0.2)} ${f(h * 0.6 + Math.cos(a) * h * 0.3)} ${f(w * 0.6)} ${f(-h * 0.1 + i * h * 0.15)}`;
      m += S.path(d, ln(h * 0.34 + lw * 2)) + S.path(d, ln(h * 0.34, SPG.noodle)) + S.path(d, ln(lw * 0.8, SPG.noodleLn, 0.8));
    }
    m += S.circle(-w * 0.2, -h * 0.1, h * 0.12, ol(SPG.meat, lw)) + S.circle(w * 0.25, h * 0.15, h * 0.1, ol(SPG.meat, lw));
    out += S.clipDef(id, S.rect(-w / 2, -h / 2, w, h, 0)) + S.g(m, null, { 'clip-path': `url(#${id})` });
  }
  if (pts.length < 3) return place(o, out, 1, o.flip);
  // head frame (computed from the spine before drawing anything, used for wings/breath)
  const hp = pts[0], hq = pts[2];
  const hAng = (Math.atan2(hp[1] - hq[1], hp[0] - hq[0]) * 180) / Math.PI;
  const an = ((hAng % 360) + 360) % 360;
  const mirror = an > 90 && an < 270;
  let headScale = o.headScale ?? 1.5;
  if (pose === 'squeeze') headScale *= lerp(0.35, 1, ease.out(clamp(o.squeeze ?? 0.5, 0, 1)));
  const headT = `translate(${P2(hp)}) rotate(${f(hAng)})${mirror ? ' scale(1 -1)' : ''} scale(${f3(headScale)}) translate(-40 0)`;
  // body runs (back halves of loops first, then front halves), wings at the shoulders, the tail fork, the head on top
  const B = dragonBody(pts, z, o, lw, sil, t, lod);
  let wingB = '', wingF = '';
  if (o.wings && pose !== 'peek' && pose !== 'slurp') {
    const wi = Math.min(pts.length - 1, Math.round(pts.length * (pose === 'fly' ? 0.17 : 0.1)));
    const fl = pose === 'fly' ? Math.sin(t * 3.2) : 0.3 * Math.sin(t * 1.5);
    // attach on the screen-upper edge of the neck
    const up = B.E.L[wi][1] < B.E.R[wi][1] ? B.E.L[wi] : B.E.R[wi];
    const back_ = mirror ? 1 : -1;          // wings sweep toward the tail side
    const tx = pts[Math.min(pts.length - 1, wi + 3)][0] - pts[wi][0];
    const sx0 = tx >= 0 ? 1 : -1;
    const wing = (near) => {
      const sy = lerp(0.3, 1, (fl + 1) / 2) * (near ? 1 : 0.86);
      const k = (o.wingScale ?? (pose === 'fly' ? 1.9 : 1.45)) * (near ? 1 : 0.85);
      return S.g(basilWing(near, lw, sil, lod), `translate(${f(up[0] + (near ? -sx0 * 30 : sx0 * 70))} ${f(up[1] + 40)}) scale(${f3(sx0 * k)} ${f3(sy * k)}) rotate(${near ? -6 : -24})`);
    };
    const wl = z ? (z[wi] >= 0 ? 'front' : 'back') : 'front';
    if (layer === 'all' || layer === wl) { wingB = wing(false); wingF = wing(true); }
    void back_;
  }
  let head = '';
  const headLayer = z ? (z[0] >= 0 ? 'front' : 'back') : 'front';
  if (layer === 'all' || layer === headLayer) {
    head = S.g(dragonHead(o, jaw, face, lw, sil, t, lod), headT);
    if (o.breath > 0 && !sil) head += S.g(parmBreath(o.breath, t, lw, lod), headT);
    if (face === 'sneeze' && !sil) head += S.g(parmBreath(0.6, t * 2, lw, lod), headT);
  }
  let tail = '';
  const tz = z ? (z[z.length - 1] >= 0 ? 'front' : 'back') : 'front';
  if (pose !== 'peek' && pose !== 'slurp' && pose !== 'squeeze' && (layer === 'all' || layer === tz)) {
    const e = pts[pts.length - 1], e2 = pts[pts.length - 3];
    const ang = (Math.atan2(e[1] - e2[1], e[0] - e2[0]) * 180) / Math.PI + 90;
    tail = forkTwirl(e, ang + 180, lw, sil, lod);
  }
  const backRuns = B.runs.filter((r) => r.layer === 'back').map((r) => r.svg).join('');
  const frontRuns = B.runs.filter((r) => r.layer === 'front').map((r) => r.svg).join('');
  if (layer === 'back') out += backRuns + (tz === 'back' ? tail : '') + (headLayer === 'back' ? head : '');
  else if (layer === 'front') out += wingB + frontRuns + (tz === 'front' ? tail : '') + wingF + head;
  else out += wingB + backRuns + frontRuns + tail + wingF + head;
  if (o.shadow && (pose === 'sit' || pose === 'card') && layer !== 'front') out = S.ellipse(0, 0, 1100, 90, { fill: 'rgba(0,0,0,0.16)' }) + out;
  return place(o, out, 1, o.flip);
}

// ====================================================================== SPAGHETTINO — the baby spaghetti dragon
// spaghettino({ x, y, s, t, pose, face, mug, mugText, pop, sneeze, flip, lod, shadow })
//   A chubby noodle hatchling: big meatball eyes, a tiny three-prong fork crest, little basil wings, a curly tail.
//   ≈ 120 tall at s 1 sitting (dad's coffee mug is ≈ 70 tall at s 1, so he is mostly head when he pops out of it).
//   pose: 'sit' (default) | 'mug' (in a coffee mug — (x, y) = the mug's bottom; pop 0..1 how far he has risen out;
//         mug:false = no mug drawn, (x, y) = the coffee surface) | 'fly' | 'card'
//   sneeze 0..1: wind-up (0–0.4: head back, eyes squeeze) → ACHOO (0.4–0.55) → parmesan burst flying forward (→ 1)
//   face: 'happy' (default) | 'curious' | 'joy' | 'sleepy' | 'shocked'; mugText (default "WORLD'S OKAYEST DAD")
const SPN_K = 0.25;
function spaghettino(...args) {
  const o = A(args, { pose: 'sit', face: 'happy', mug: true, mugText: "WORLD'S OKAYEST DAD", pop: 1, sneeze: 0, flip: false, lod: null, shadow: true, seed: 0 });
  const t = o.t || 0, lod = o.lod ?? (o.s < 0.4 ? 0 : 1), lw = lod ? 12 : 18;
  const pose = o.pose === 'card' ? 'sit' : o.pose;
  const sn = clamp(o.sneeze, 0, 1);
  let face = o.face;
  let headRot = Math.sin(t * 1.8) * 4, headDx = 0;
  if (sn > 0) {
    if (sn < 0.4) { headRot = -14 * (sn / 0.4); face = 'squint'; }
    else if (sn < 0.55) { headRot = lerp(-14, 16, (sn - 0.4) / 0.15); face = 'achoo'; headDx = 30 * ((sn - 0.4) / 0.15); }
    else { headRot = lerp(16, 0, (sn - 0.55) / 0.45); face = sn < 0.75 ? 'achoo' : 'joy'; headDx = 30 * (1 - (sn - 0.55) / 0.45); }
  }
  const bl = blinkAt(t, 13 + o.seed, 3.1);
  let g = '', behind = '', frontO = '';
  const hy = pose === 'mug' ? -300 : -330, hx = headDx;
  // body + curly tail (hidden in the mug pose)
  if (pose !== 'mug') {
    const pts = spineFrom([-10, -250], 440, lod ? 20 : 8, (u) => (u < 0.34 ? Math.PI * 0.5 : u < 0.6 ? lerp(Math.PI * 0.5, 0, smooth((u - 0.34) / 0.26)) : -smooth((u - 0.6) / 0.4) * Math.PI * 1.1) + 0.14 * Math.sin(t * 2.4 + u * 4) * u);
    const E = tubeEdges(pts, (u) => lerp(92, 22, Math.pow(u, 0.8)));
    let inner = '';
    if (lod) for (const k of [-0.5, 0.05, 0.55]) inner += S.path('M' + pts.map((p, i) => P2([p[0] + E.N[i][0] * lerp(92, 22, Math.pow(i / (pts.length - 1), 0.8)) * k, p[1] + E.N[i][1] * lerp(92, 22, Math.pow(i / (pts.length - 1), 0.8)) * k])).join(' L'), ln(6, SPG.noodleLn, 0.8));
    if (lod) inner += S.circle(30, -120, 18, { fill: SPG.sauce }) + S.circle(60, -150, 9, { fill: SPG.sauce });
    g += clipped(tubePath(E, pts, 0.4, 0.8), SPG.noodle, inner, lw);
    // little feet
    for (const sx of [-1, 1]) g += S.ellipse(sx * 46, -14, 34, 20, ol(SPG.noodle, lw));
  }
  // basil wings flapping (behind the head)
  const fl = pose === 'fly' ? Math.sin(t * 14) : 0.3 * Math.sin(t * 3);
  for (const sx of [-1, 1]) behind += S.g(S.path('M0 0 Q-20 -90 50 -170 Q100 -210 170 -216 Q170 -140 130 -80 Q80 -20 0 0 Z', ol(sx < 0 ? SPG.basilDk : SPG.basil, lw)) + (lod ? S.path('M6 -6 Q70 -100 160 -206', ln(6, SPG.basilHi, 0.9)) : ''), `translate(${sx * 100} ${hy + 40}) scale(${f3(sx * 0.9)} ${f3(lerp(0.5, 0.95, (fl + 1) / 2))}) rotate(-10)`);
  // head
  let h = '';
  // fork crest (3 prongs)
  let fk = S.path('M-22 0 L22 0 L26 -50 L-26 -50 Z', ol(SPG.fork, lw * 0.8));
  for (let i = 0; i < 3; i++) fk += S.path(`M${-22 + i * 22 - 7} -46 L${-22 + i * 22 + 7} -46 L${-22 + i * 22 + 5} -120 Q${-22 + i * 22} -128 ${-22 + i * 22 - 5} -120 Z`, ol(SPG.fork, lw * 0.7));
  h += S.g(fk, 'translate(0 -126) rotate(-6)');
  const head = 'M-150 10 Q-160 -130 -40 -150 Q0 -158 40 -150 Q160 -130 150 10 Q140 120 0 126 Q-140 120 -150 10 Z';
  let hi = '';
  if (lod) {
    for (const k of [-90, -40, 10, 60]) hi += S.path(`M-150 ${k} Q0 ${k - 60} 150 ${k}`, ln(6, SPG.noodleLn, 0.75));
    hi += S.path('M-110 -100 Q-60 -140 0 -142', ln(16, SPG.noodleHi, 0.9)) + S.path('M40 -150 Q90 -150 110 -110 Q90 -96 60 -110 Q30 -100 40 -150 Z', { fill: SPG.sauce });
  }
  h += clipped(head, SPG.noodle, hi, lw);
  // whiskers
  const wv = Math.sin(t * 3) * 10;
  for (const sx of [-1, 1]) h += S.path(`M${sx * 120} 40 Q${sx * 200} ${f(60 + wv)} ${sx * 190} ${f(120 + wv)}`, ln(lw * 1.7)) + S.path(`M${sx * 120} 40 Q${sx * 200} ${f(60 + wv)} ${sx * 190} ${f(120 + wv)}`, ln(lw * 0.8, SPG.noodle));
  // meatball eyes
  const eye = (ex, ey, R) => {
    const bumps = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; bumps.push([ex + Math.cos(a) * R * 0.78, ey + Math.sin(a) * R * 0.78, R * 0.36]); }
    bumps.push([ex, ey, R * 0.82]);
    let e = puffs(bumps, SPG.meat, lw);
    const er = R * 0.62;
    if (face === 'joy' || face === 'sleepy' || (bl > 0.6 && face !== 'shocked')) return e + S.path(`M${f(ex - er)} ${f(ey + 6)} Q${f(ex)} ${f(ey + (face === 'sleepy' ? 20 : -er))} ${f(ex + er)} ${f(ey + 6)}`, ln(lw));
    if (face === 'squint' || face === 'achoo') return e + S.pline([[ex - er * 0.7 * Math.sign(ex || 1), ey - er * 0.7], [ex + er * 0.5 * Math.sign(ex || 1), ey], [ex - er * 0.7 * Math.sign(ex || 1), ey + er * 0.7]], ln(lw));
    const pr = er * (face === 'shocked' ? 0.36 : 0.62);
    e += S.circle(ex, ey, er, ol('#FFFFFF', lw * 0.8)) + S.circle(ex + 6, ey + 6, pr, { fill: LINE }) + S.circle(ex + 6 - pr * 0.35, ey + 6 - pr * 0.4, pr * 0.34, { fill: '#FFFFFF' }) + S.circle(ex + 6 + pr * 0.35, ey + 6 + pr * 0.3, pr * 0.14, { fill: '#FFFFFF' });
    return e;
  };
  h += eye(-64, -22, 62) + eye(68, -26, 62);
  // cheeks + mouth
  if (lod) h += S.ellipse(-104, 52, 22, 12, { fill: '#FF6A5A', opacity: 0.55 }) + S.ellipse(104, 52, 22, 12, { fill: '#FF6A5A', opacity: 0.55 });
  if (face === 'achoo') h += S.ellipse(0, 72, 30, 34, ol(SPG.mouth, lw * 0.9));
  else if (face === 'shocked' || face === 'curious') h += S.ellipse(0, 72, 16, 20, ol(SPG.mouth, lw * 0.8));
  else if (face === 'joy') h += S.path('M-34 56 Q0 58 34 56 Q30 100 0 102 Q-30 100 -34 56 Z', ol(SPG.mouth, lw * 0.8)) + S.ellipse(0, 90, 14, 8, { fill: SPG.tongue || '#FF7A90' });
  else h += S.path('M-30 60 Q-15 80 0 64 Q15 80 30 60', ln(lw * 0.8)) + S.path('M12 66 L18 84 L24 66 Z', ol('#FFFFFF', lw * 0.4));
  g += behind + S.g(h, `translate(${f(hx)} ${hy}) rotate(${f(headRot)} 0 100)`);
  // sneeze burst
  if (sn > 0.42) {
    const k = clamp((sn - 0.42) / 0.58, 0, 1);
    const cs = [];
    for (let i = 0; i < 6; i++) { const a = -0.5 + (i / 5) * 1.0; cs.push([hx + 120 + Math.cos(a) * 380 * ease.out(k), hy + 80 + Math.sin(a) * 300 * ease.out(k), (30 + 50 * k) * (1 - k * 0.5)]); }
    frontO += S.g(puffs(cs, '#FFFDF2', lw * 0.6, SPG.parmDk), null, { opacity: f(1 - k) });
    for (let i = 0; i < 18; i++) { const a = -0.8 + hash(i * 2.3) * 1.6, v = 200 + 500 * hash(i * 5.1); const px = hx + 120 + Math.cos(a) * v * k, py = hy + 80 + Math.sin(a) * v * k + 200 * k * k; frontO += S.rect(px - 10, py - 7, 20, 14, 4, { fill: i % 2 ? SPG.parm : '#FFFFFF', stroke: SPG.parmDk, 'stroke-width': 3, opacity: f(1 - k * 0.8), transform: `rotate(${f(i * 40 + k * 200)} ${f(px)} ${f(py)})` }); }
    if (sn < 0.8) frontO += S.g(T('ACHOO!', 0, 0, 90, '#FFFFFF', { stroke: LINE, 'stroke-width': 12, 'paint-order': 'stroke' }), `translate(${f(hx + 260)} ${f(hy - 180)}) rotate(-8) scale(${f(ease.outBack(clamp((sn - 0.42) / 0.12, 0, 1)))})`);
  }
  let out = '';
  if (pose === 'mug') {
    // the mug: back rim, coffee, Spaghettino rising out, front of the mug
    const pop = clamp(o.pop, 0, 1);
    const mw = 280, mh = 300;
    let mugB = '', mugF = '';
    if (o.mug) {
      mugB += S.ellipse(0, -mh, mw / 2, 36, ol('#FFFFFF', lw)) + S.ellipse(0, -mh + 4, mw / 2 - 16, 26, { fill: '#6A3A1C' }) + S.ellipse(-30, -mh, 40, 8, { fill: '#9A5A2C', opacity: 0.8 });
      mugF += S.path(`M${-mw / 2} ${-mh} L${-mw / 2 + 10} -20 Q${-mw / 2 + 12} 0 ${-mw / 2 + 40} 0 L${mw / 2 - 40} 0 Q${mw / 2 - 12} 0 ${mw / 2 - 10} -20 L${mw / 2} ${-mh} Q0 ${-mh + 36} ${-mw / 2} ${-mh} Z`, ol('#FFFFFF', lw));
      mugF = S.path(`M${mw / 2 - 6} ${-mh + 60} Q${mw / 2 + 110} ${-mh + 60} ${mw / 2 + 100} ${-mh + 150} Q${mw / 2 + 90} ${-mh + 230} ${mw / 2 - 14} ${-mh + 220}`, ln(lw * 3.6)) + S.path(`M${mw / 2 - 6} ${-mh + 60} Q${mw / 2 + 110} ${-mh + 60} ${mw / 2 + 100} ${-mh + 150} Q${mw / 2 + 90} ${-mh + 230} ${mw / 2 - 14} ${-mh + 220}`, ln(lw * 1.6, '#FFFFFF')) + mugF;
      if (lod) {
        const words = String(o.mugText || '').split(' ');
        const lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [words.join(' ')];
        mugF += S.path(`M${mw / 2 - 36} ${-mh + 60} L${mw / 2 - 42} -40`, ln(12, '#E6E9F0'));
        lines.forEach((l, i) => { mugF += T(l.replace(/'/g, '&#39;'), 0, -mh * 0.58 + i * 46, 36, '#D8412F'); });
      }
    }
    // Spaghettino clipped above the coffee surface: he rises with pop
    const rise = lerp(360, -40, ease.outBack(pop));
    const id = cid('mg');
    const body = S.g(g, `translate(0 ${f(rise)})`);
    // little noodle arms on the rim
    let arms = '';
    if (pop > 0.6) for (const sx of [-1, 1]) arms += S.path(`M${sx * 70} ${f(-mh + 30)} Q${sx * 120} ${f(-mh - 20)} ${sx * 110} ${f(-mh + 4)}`, ln(lw * 2.4)) + S.path(`M${sx * 70} ${f(-mh + 30)} Q${sx * 120} ${f(-mh - 20)} ${sx * 110} ${f(-mh + 4)}`, ln(lw, SPG.noodle));
    out += mugB + S.clipDef(id, S.rect(-1000, -3000, 2000, 3000 - mh + 6)) + S.g(body, null, { 'clip-path': `url(#${id})` }) + mugF + arms;
    // coffee splash drops while popping
    if (pop > 0.05 && pop < 0.9) for (let i = 0; i < 5; i++) { const u = pop / 0.9, a = -Math.PI / 2 + (i - 2) * 0.5; out += S.circle(Math.cos(a) * 200 * u, -mh + Math.sin(a) * 260 * u + 300 * u * u, 16, ol('#6A3A1C', lw * 0.5)); }
    out += S.g(frontO, `translate(0 ${f(rise)})`);
    if (o.shadow && o.mug) out = S.ellipse(0, 0, 170, 22, { fill: 'rgba(0,0,0,0.16)' }) + out;
    return place(o, out, SPN_K, o.flip);
  }
  if (pose === 'fly') g = S.g(g, `translate(0 ${f(-120 + 20 * Math.sin(t * 3))})`);
  if (o.shadow) out += S.ellipse(0, 0, 160, 24, { fill: 'rgba(0,0,0,0.16)' });
  return place(o, out + g + frontO, SPN_K, o.flip);
}

// ====================================================================== CROWD FODDER (cheap; lod 0 for tiny sizes)
// Each: ({ x, y, s, t, pose: 'idle' | 'walk', flip, lod, seed, col }) — (x, y) = feet; faces screen-left when walking (flip → right).
// lod defaults to 0 below s 0.35 (a handful of shapes). BR.crowd(i, opts) picks a type + colour variant + phase from i.
const crowdBase = (o) => ({ t: (o.t || 0) + hash(o.seed || 0) * 7, lod: o.lod ?? (o.s < 0.35 ? 0 : 1) });
// TOSTAPANE TIGRINO — the toaster tiger: striped toaster, two toast slices for ears (they pop), striped power-cord tail
function tostapane(...args) {
  const o = A(args, { pose: 'idle', flip: false, seed: 0, col: '#F59A3A', shadow: true });
  const { t, lod } = crowdBase(o), lw = lod ? 6 : 9;
  const walk = o.pose === 'walk', ph = t * Math.PI * 2 * 2.2;
  const bob = walk ? -6 * Math.abs(Math.sin(ph)) : 0;
  const pop = Math.max(0, Math.sin(t * 2.4)) ** 6 * 40;           // toast ears pop up now and then
  let g = '';
  // tail (striped cord)
  const tw = Math.sin(t * 3) * 20;
  const td = `M100 ${-70 + bob} Q170 ${-80 + bob} 170 ${f(-140 + tw)} Q168 ${f(-180 + tw)} 140 ${f(-176 + tw)}`;
  g += S.path(td, ln(22 + lw * 2)) + S.path(td, ln(22, o.col)) + (lod ? S.path(td, { ...ln(22, LINE), 'stroke-dasharray': '10 16' }) : '');
  // legs
  for (const [lx, phs] of [[-70, 0], [-30, Math.PI], [30, 0], [70, Math.PI]]) { const lift = walk ? Math.max(0, Math.sin(ph + phs)) * 12 : 0; g += S.rect(lx - 14, -44 - lift, 28, 44, 12, ol('#B9C2CC', lw)); }
  // toast ears
  for (const sx of [-1, 1]) {
    const ex = sx * 44, ey = -150 + bob - pop;
    g += S.path(`M${ex - 32} ${ey + 40} L${ex - 32} ${ey - 20} Q${ex - 40} ${ey - 50} ${ex - 14} ${ey - 52} Q${ex} ${ey - 64} ${ex + 14} ${ey - 52} Q${ex + 40} ${ey - 50} ${ex + 32} ${ey - 20} L${ex + 32} ${ey + 40} Z`, ol('#C98A44', lw));
    if (lod) g += S.path(`M${ex - 20} ${ey + 40} L${ex - 20} ${ey - 16} Q${ex - 24} ${ey - 38} ${ex} ${ey - 40} Q${ex + 24} ${ey - 38} ${ex + 20} ${ey - 16} L${ex + 20} ${ey + 40} Z`, { fill: '#F2CC88' });
  }
  // body
  const bd = `M-120 ${-40 + bob} L-120 ${-150 + bob} Q-120 ${-176 + bob} -94 ${-176 + bob} L94 ${-176 + bob} Q120 ${-176 + bob} 120 ${-150 + bob} L120 ${-40 + bob} Q120 ${-24 + bob} 104 ${-24 + bob} L-104 ${-24 + bob} Q-120 ${-24 + bob} -120 ${-40 + bob} Z`;
  let inner = '';
  if (lod) {
    for (const [x0, y0, a] of [[-122, -150, 1], [-122, -100, 1], [122, -150, -1], [122, -100, -1], [0, -180, 0]]) inner += a ? S.path(`M${x0} ${y0 + bob} L${x0 + a * 34} ${y0 + 8 + bob} L${x0} ${y0 + 18 + bob}`, { fill: LINE }) : S.path(`M-12 ${-180 + bob} L0 ${-158 + bob} L12 ${-180 + bob} Z`, { fill: LINE });
    inner += S.rect(-130, -60 + bob, 260, 40, 0, { fill: '#000', opacity: 0.1 }) + S.path(`M-100 ${-160 + bob} L-30 ${-160 + bob}`, ln(8, '#FFFFFF', 0.4));
  }
  g += clipped(bd, o.col, inner, lw);
  // slots on top
  for (const sx of [-1, 1]) g += S.rect(sx * 44 - 34, -180 + bob, 68, 10, 5, { fill: LINE });
  // face
  const bl = blinkAt(t, 21, 3.6);
  for (const sx of [-1, 1]) g += bl > 0.6 ? S.path(`M${sx * 40 - 14} ${-118 + bob} L${sx * 40 + 14} ${-118 + bob}`, ln(lw)) : S.ellipse(sx * 40, -118 + bob, 15, 19, { fill: LINE }) + (lod ? S.circle(sx * 40 - 5, -125 + bob, 5, { fill: '#FFFFFF' }) : '');
  g += S.path(`M-12 ${-92 + bob} L12 ${-92 + bob} L0 ${-80 + bob} Z`, ol('#FF8FA3', lw * 0.6)) + S.path(`M-20 ${-72 + bob} Q-10 ${-62 + bob} 0 ${-74 + bob} Q10 ${-62 + bob} 20 ${-72 + bob}`, ln(lw * 0.8));
  if (lod) g += S.path(`M-60 ${-92 + bob} L-104 ${-96 + bob} M-60 ${-82 + bob} L-104 ${-76 + bob} M60 ${-92 + bob} L104 ${-96 + bob} M60 ${-82 + bob} L104 ${-76 + bob}`, ln(4)) + S.rect(-128, -120 + bob, 14, 40, 5, ol('#3A3F4A', 4));
  const sh = o.shadow ? S.ellipse(0, 0, 130, 14, { fill: 'rgba(0,0,0,0.15)' }) : '';
  return place(o, sh + g, 1, o.flip);
}
// GOMMARELLO — a bouncing bubblegum blob that blows a bubble
function gommarello(...args) {
  const o = A(args, { pose: 'idle', flip: false, seed: 0, col: '#FF8FC8', shadow: true });
  const { t, lod } = crowdBase(o), lw = lod ? 6 : 9;
  const u = (t * (o.pose === 'walk' ? 1.6 : 1.1)) % 1;
  const air = Math.sin(u * Math.PI) * (o.pose === 'walk' ? 80 : 30);
  const sq = u < 0.08 || u > 0.92 ? 0.82 : 1 + 0.08 * Math.sin(u * Math.PI);
  const sx = 2 - sq;
  let g = '';
  const d = 'M-80 0 Q-92 -70 -60 -112 Q-20 -150 20 -146 Q76 -140 86 -80 Q96 -20 80 0 Q0 10 -80 0 Z';
  let inner = '';
  if (lod) inner += S.path('M-50 -100 Q-20 -130 20 -128', ln(14, '#FFFFFF', 0.5)) + S.circle(50, -40, 6, { fill: '#E0609E' }) + S.circle(-40, -30, 5, { fill: '#E0609E' });
  g += clipped(d, o.col, inner, lw);
  const bl = blinkAt(t, 31, 3.3);
  for (const ex of [-30, 26]) g += bl > 0.6 ? S.path(`M${ex - 12} -86 Q${ex} -78 ${ex + 12} -86`, ln(lw)) : S.ellipse(ex, -88, 13, 17, { fill: LINE }) + (lod ? S.circle(ex - 4, -94, 5, { fill: '#FFFFFF' }) : '');
  // bubble: grows then pops
  const bu = (t * 0.45) % 1;
  const br = bu < 0.85 ? 10 + 60 * (bu / 0.85) : 0;
  if (br > 0) g += S.circle(-4 - br * 0.9, -56 + br * 0.1, br, ol('#FFB8DE', lw * 0.8)) + (lod ? S.circle(-4 - br * 1.25, -56 - br * 0.3, br * 0.22, { fill: '#FFFFFF', opacity: 0.8 }) : '');
  else g += S.path('M-40 -60 l-20 -14 M-40 -50 l-26 4 M-36 -40 l-18 16', ln(lw * 0.8, '#FF8FC8'));
  g += S.ellipse(-4, -56, 8, 6, { fill: '#C2457E' });
  const sh = o.shadow ? S.ellipse(0, 0, 90 * (1 - air / 200), 12, { fill: 'rgba(0,0,0,0.15)' }) : '';
  return place(o, sh + S.g(g, `translate(0 ${f(-air)}) scale(${f3(sx)} ${f3(sq)})`), 1, o.flip);
}
// PIZZAPOLLO — a chubby chicken with pizza-slice wings
function pizzapollo(...args) {
  const o = A(args, { pose: 'idle', flip: false, seed: 0, col: '#FFF6E6', shadow: true });
  const { t, lod } = crowdBase(o), lw = lod ? 6 : 9;
  const walk = o.pose === 'walk', ph = t * Math.PI * 2 * 2.4;
  const bob = walk ? -6 * Math.abs(Math.sin(ph)) : 2 * Math.sin(t * 3);
  const flap = Math.sin(t * (walk ? 9 : 4)) * (walk ? 26 : 10);
  let g = '';
  for (const [sx, phs] of [[-1, 0], [1, Math.PI]]) { const lift = walk ? Math.max(0, Math.sin(ph + phs)) * 14 : 0; g += S.path(`M${sx * 30} ${-50} L${sx * 30} ${-6 - lift} M${sx * 30 - 16} ${-4 - lift} L${sx * 30 + 16} ${-4 - lift}`, ln(lw * 2.4)) + S.path(`M${sx * 30} ${-50} L${sx * 30} ${-6 - lift} M${sx * 30 - 16} ${-4 - lift} L${sx * 30 + 16} ${-4 - lift}`, ln(lw, '#FF9A2E')); }
  const wing = (sx) => {
    let w = S.path('M0 0 L110 -40 Q124 -10 110 20 Z', ol('#FFC94A', lw)) + S.path('M108 -42 Q128 -10 112 22', ln(lw * 2.4, '#D98A3A'));
    if (lod) w += S.circle(50, -6, 11, { fill: '#E04A3A' }) + S.circle(84, -16, 9, { fill: '#E04A3A' }) + S.circle(80, 10, 8, { fill: '#E04A3A' });
    return S.g(w, `translate(${sx * 64} ${-96 + bob}) scale(${sx} 1) rotate(${f(14 - flap)})`);
  };
  g += wing(1);
  g += S.ellipse(0, -110 + bob, 80, 74, ol(o.col, lw));
  if (lod) g += S.path(`M-60 ${-150 + bob} Q-30 ${-180 + bob} 10 ${-182 + bob}`, ln(12, '#FFFFFF', 0.6));
  // comb, beak, wattle, eyes
  g += puffs([[-14, -188 + bob, 16], [6, -194 + bob, 18], [24, -184 + bob, 14]], '#FF4D4D', lw);
  g += S.path(`M-104 ${-132 + bob} L-70 ${-146 + bob} L-70 ${-118 + bob} Z`, ol('#FF9A2E', lw * 0.8)) + S.ellipse(-72, -106 + bob, 9, 14, ol('#FF4D4D', lw * 0.6));
  const bl = blinkAt(t, 41, 2.9);
  g += bl > 0.6 ? S.path(`M-50 ${-150 + bob} L-32 ${-150 + bob}`, ln(lw)) : S.circle(-40, -152 + bob, 10, { fill: LINE }) + (lod ? S.circle(-43, -156 + bob, 3.5, { fill: '#FFFFFF' }) : '');
  g += wing(-1).replace('scale(-1 1)', 'scale(-1 1)');
  const sh = o.shadow ? S.ellipse(0, 0, 90, 12, { fill: 'rgba(0,0,0,0.15)' }) : '';
  return place(o, sh + g, 1, o.flip);
}
// OMBRELLINO FENICOTTERO — an umbrella-flamingo: pink canopy body, the shaft is its one long leg, an S neck
function ombrellino(...args) {
  const o = A(args, { pose: 'idle', flip: false, seed: 0, col: '#FF8DB0', shadow: true });
  const { t, lod } = crowdBase(o), lw = lod ? 6 : 9;
  const walk = o.pose === 'walk';
  const hop = walk ? Math.abs(Math.sin(t * Math.PI * 2 * 1.4)) * 30 : 0;
  const sway = Math.sin(t * 1.6) * 4;
  let g = '';
  // the leg (shaft) with a knee + foot
  g += S.path(`M10 ${-200 - hop} L14 ${-110 - hop * 0.5} L8 ${-hop * 0.2} M8 ${-hop * 0.2} L-26 0`, ln(lw * 2.2)) + S.path(`M10 ${-200 - hop} L14 ${-110 - hop * 0.5} L8 ${-hop * 0.2} M8 ${-hop * 0.2} L-26 0`, ln(lw * 0.9, '#B9C2CC'));
  // tucked leg
  g += S.path(`M24 ${-200 - hop} L44 ${-150 - hop} L20 ${-140 - hop}`, ln(lw * 2)) + S.path(`M24 ${-200 - hop} L44 ${-150 - hop} L20 ${-140 - hop}`, ln(lw * 0.8, '#B9C2CC'));
  // canopy
  const cy = -200 - hop;
  let cp = `M-120 ${cy} Q-120 ${cy - 130} 0 ${cy - 136} Q120 ${cy - 130} 120 ${cy}`;
  for (let i = 0; i < 4; i++) { const x0 = 120 - i * 60, x1 = x0 - 60; cp += ` Q${(x0 + x1) / 2} ${cy - 22} ${x1} ${cy}`; }
  cp += ' Z';
  let ci = '';
  if (lod) ci += S.path(`M-60 ${cy} Q-50 ${cy - 100} 0 ${cy - 134} M60 ${cy} Q50 ${cy - 100} 0 ${cy - 134} M0 ${cy - 134} L0 ${cy}`, ln(5, '#E0608A')) + S.path(`M-90 ${cy - 70} Q-60 ${cy - 118} -10 ${cy - 128}`, ln(10, '#FFFFFF', 0.45));
  g += S.g(clipped(cp, o.col, ci, lw) + S.path(`M0 ${cy - 134} L0 ${cy - 160}`, ln(lw * 1.6)) + S.circle(0, cy - 164, 8, ol('#B9C2CC', 4)), `rotate(${f(sway)} 0 ${cy})`);
  // S neck + head (the umbrella's hook handle)
  const nx = -100, ny = cy - 30;
  const nd = `M${nx} ${ny} Q${nx - 34} ${ny - 50} ${nx} ${ny - 84} Q${nx + 34} ${ny - 118} ${nx - 8} ${ny - 150}`;
  g += S.path(nd, ln(26 + lw * 2)) + S.path(nd, ln(26, o.col));
  const hx = nx - 12, hy = ny - 162;
  g += S.circle(hx, hy, 28, ol(o.col, lw));
  g += S.path(`M${hx - 20} ${hy - 6} Q${hx - 70} ${hy} ${hx - 64} ${hy + 40} Q${hx - 50} ${hy + 20} ${hx - 22} ${hy + 14} Z`, ol('#FFF4E8', lw * 0.8)) + S.path(`M${hx - 66} ${hy + 18} Q${hx - 68} ${hy + 32} ${hx - 64} ${hy + 40} Q${hx - 54} ${hy + 30} ${hx - 52} ${hy + 22} Z`, { fill: LINE });
  const bl = blinkAt(t, 51, 3.4);
  g += bl > 0.6 ? S.path(`M${hx - 4} ${hy - 8} L${hx + 10} ${hy - 8}`, ln(lw * 0.8)) : S.circle(hx + 2, hy - 8, 6, { fill: LINE });
  const sh = o.shadow ? S.ellipse(0, 0, 70, 10, { fill: 'rgba(0,0,0,0.15)' }) : '';
  return place(o, sh + g, 1, o.flip);
}
// CACTUSKO — a cactus in an ushanka (fur hat), hopping in its terracotta pot
function cactusko(...args) {
  const o = A(args, { pose: 'idle', flip: false, seed: 0, col: '#4FBF62', shadow: true });
  const { t, lod } = crowdBase(o), lw = lod ? 6 : 9;
  const walk = o.pose === 'walk';
  const hop = walk ? Math.abs(Math.sin(t * Math.PI * 2 * 1.8)) * 34 : 0;
  const sway = Math.sin(t * 2) * 3;
  let g = '';
  // pot
  g += S.path(`M-60 ${-hop} L-70 ${-70 - hop} L70 ${-70 - hop} L60 ${-hop} Z`, ol('#D9714A', lw)) + S.rect(-80, -92 - hop, 160, 26, 8, ol('#E8865A', lw));
  // cactus body + arms
  let c = '';
  const armL = `M-50 -150 Q-96 -150 -96 -190 L-96 -214`, armR = `M50 -120 Q96 -120 96 -160 L96 -176`;
  c += S.path(armL, ln(34 + lw * 2)) + S.path(armL, ln(34, o.col)) + S.path(armR, ln(34 + lw * 2)) + S.path(armR, ln(34, o.col));
  const bd = 'M-58 -90 L-58 -200 Q-58 -260 0 -262 Q58 -260 58 -200 L58 -90 Z';
  let ci = '';
  if (lod) { ci += S.path('M-20 -250 L-20 -90 M20 -250 L20 -90', ln(5, '#3A9A4C')) + S.path('M-40 -230 Q-36 -250 -16 -254', ln(10, '#FFFFFF', 0.35)); for (const [px, py] of [[-44, -170], [44, -200], [-44, -120], [44, -130], [0, -110]]) c += ''; }
  c += clipped(bd, o.col, ci, lw);
  if (lod) for (const [px, py] of [[-62, -180], [62, -210], [-62, -120], [62, -140], [-100, -200], [100, -168]]) c += S.path(`M${px - 8} ${py} l-10 -4 M${px} ${py - 8} l-2 -10`, ln(3));
  // face
  const bl = blinkAt(t, 61, 3.8);
  for (const ex of [-20, 22]) c += bl > 0.6 ? S.path(`M${ex - 8} -186 L${ex + 8} -186`, ln(lw * 0.8)) : S.circle(ex, -186, 7, { fill: LINE });
  c += S.path('M-14 -164 Q0 -152 14 -164', ln(lw * 0.8));
  if (lod) c += S.ellipse(-36, -168, 9, 5, { fill: '#FF8FA3', opacity: 0.7 }) + S.ellipse(38, -168, 9, 5, { fill: '#FF8FA3', opacity: 0.7 });
  // ushanka
  const flap = Math.sin(t * 5) * 8;
  c += S.path(`M-64 -236 L-74 ${-180 + flap} Q-60 ${-170 + flap} -50 -186 Z`, ol('#8A5A3A', lw)) + S.path(`M64 -236 L74 ${-180 - flap} Q60 ${-170 - flap} 50 -186 Z`, ol('#8A5A3A', lw));
  c += S.path('M-62 -232 Q-66 -300 0 -304 Q66 -300 62 -232 Z', ol('#6A3E26', lw)) + S.rect(-70, -246, 140, 26, 12, ol('#A87850', lw));
  if (lod) c += S.circle(0, -276, 12, ol('#FF4D4D', 4)) + S.path('M-50 -236 L50 -236', ln(4, '#C89A70'));
  // flower on top of an arm
  c += S.circle(-96, -222, 12, ol('#FF6FB5', 4));
  g += S.g(c, `translate(0 ${-hop}) rotate(${f(sway)} 0 -90)`);
  const sh = o.shadow ? S.ellipse(0, 0, 80, 10, { fill: 'rgba(0,0,0,0.15)' }) : '';
  return place(o, sh + g, 1, o.flip);
}
const CROWD_COLS = {
  tostapane: ['#F59A3A', '#F2C14E', '#E86A5A', '#9AA6B8'],
  gommarello: ['#FF8FC8', '#8FD8FF', '#B8F28A', '#C9A0FF'],
  pizzapollo: ['#FFF6E6', '#FFE7B8', '#F2F2F2'],
  ombrellino: ['#FF8DB0', '#FFB36B', '#B98CFF', '#7FD0FF'],
  cactusko: ['#4FBF62', '#6FCF8A', '#3FA88A'],
};
// crowd(i, { x, y, s, t, pose, flip }) — the i-th crowd brainrot: type, colour and phase from i (deterministic)
function crowd(i, opts = {}) {
  const types = ['tostapane', 'gommarello', 'pizzapollo', 'ombrellino', 'cactusko'];
  const k = types[i % 5];
  const cols = CROWD_COLS[k];
  return FN[k]({ seed: i * 1.37, col: cols[Math.floor(i / 5) % cols.length], ...opts });
}

// ====================================================================== voice: Scatolino squeaks in sync with his lines
let _vo;
function vo() {
  if (_vo === undefined) { try { _vo = require('../scenes/vo'); } catch (e) { _vo = null; } }
  return _vo;
}
// speaking(t, speaker = 'SCATOLINO') → 0..1 mouth opening. Words like "Sca-to-li-NO!" are split into syllables (the last
// one is held longer); each syllable opens and closes the mouth once. 0 when he isn't speaking.
let _sylCache = null;
function sylls(l) {
  _sylCache = _sylCache || new Map();
  if (_sylCache.has(l)) return _sylCache.get(l);
  const out = [];
  for (const [w, a, b] of l.words) {
    const parts = w.split('-').map((p) => p.replace(/[^A-Za-z]/g, '')).filter(Boolean);
    if (!parts.length) continue;
    const wts = parts.map((p, i) => (p.length + 1) * (i === parts.length - 1 ? 1.7 : 1));
    const tot = wts.reduce((x, y) => x + y, 0);
    let u = a;
    parts.forEach((p, i) => { const d = ((b - a) * wts[i]) / tot; out.push([u, u + d, /^[A-Z]+$/.test(p) && p.length > 1 ? 1.25 : 1]); u += d; });
  }
  _sylCache.set(l, out);
  return out;
}
function speaking(t, speaker = 'SCATOLINO') {
  const V = vo();
  if (!V) return 0;
  const l = V.lineAt(speaker, t);
  if (!l) return 0;
  for (const [a, b, amp] of sylls(l)) {
    if (t < a || t > b) continue;
    const u = (t - a) / Math.max(0.05, b - a);
    return clamp(Math.pow(Math.sin(Math.min(1, u * 1.25) * Math.PI), 0.7) * 0.85 * amp, 0, 1);
  }
  return 0;
}

// ====================================================================== registry, sizes, anchors, fit
const RARITY = { Common: '#B8BEC8', Rare: '#3D8BFF', Epic: '#A24BFF', Legendary: '#FFB020', Mythic: '#FF3D6E', SECRET: '#151515' };
const RAINBOW = ['#FF3D6E', '#FFB020', '#FFE14D', '#3BD16F', '#3D8BFF', '#A24BFF'];
const FN = {};
// name / chant / rarity / $ per second / height in hero units at s 1 (hero = 950) / w (bbox width at s 1)
// bounding boxes at s 1 of the default / 'card' pose, relative to (x, y) — measured with the browser (getBBox)
const BBOX = {
  scatolino: [-51, -114, 52, 10], pancakini: [-129, -293, 131, 6], calzino: [-247, -285, 194, -41], frigorifero: [-451, -1500, 939, 39],
  lampadina: [-1200, -2048, 1317, 40], spaghettone: [-1825, -2741, 1015, 147], spaghettino: [-63, -149, 62, 3], tostapane: [-130, -208, 170, 0],
  gommarello: [-77, -186, 83, -23], pizzapollo: [-186, -213, 186, -4], ombrellino: [-179, -420, 119, 0], cactusko: [-118, -309, 109, 0],
};
const ALL = {
  scatolino:   { name: 'Scatolino Gattolino', chant: 'Scatolino... GATTOLINO!', rarity: 'Common', perSec: 1 },
  pancakini:   { name: 'Pancakini Pinguino', chant: 'Pancakini... PINGUINO!', rarity: 'Rare', perSec: 25 },
  calzino:     { name: 'Calzino Volante', chant: 'Calzino... VOLANTE!', rarity: 'Epic', perSec: 300 },
  frigorifero: { name: 'Frigorifero Rex', chant: 'Frigorifero... REX!', rarity: 'Legendary', perSec: 2500 },
  lampadina:   { name: 'Lampadina Lumacona', chant: 'Lampadina... LUMACONA!', rarity: 'Mythic', perSec: 40000 },
  spaghettone: { name: 'Spaghettone Dragone', chant: 'Spaghettone... DRAGONE!', rarity: 'SECRET', perSec: 1000000 },
  spaghettino: { name: 'Spaghettino', chant: 'Spaghettino.', rarity: 'SECRET', perSec: 1 },
  tostapane:   { name: 'Tostapane Tigrino', chant: 'Tostapane... TIGRINO!', rarity: 'Common', perSec: 5 },
  gommarello:  { name: 'Gommarello', chant: 'GOMMARELLO!', rarity: 'Common', perSec: 2 },
  pizzapollo:  { name: 'Pizzapollo', chant: 'Pizza... POLLO!', rarity: 'Rare', perSec: 15 },
  ombrellino:  { name: 'Ombrellino Fenicottero', chant: 'Ombrellino... FENICOTTERO!', rarity: 'Rare', perSec: 40 },
  cactusko:    { name: 'Cactusko', chant: 'CACTUSKO!', rarity: 'Epic', perSec: 150 },
};
for (const [k, v] of Object.entries(ALL)) { const b = BBOX[k]; v.h = -b[1]; v.w = b[2] - b[0]; v.cx = (b[0] + b[2]) / 2; v.bbox = b; }
for (const [k, v] of Object.entries(ALL)) { v.key = k; v.height = Math.round((v.h / 950) * 100) / 100; v.color = RARITY[v.rarity]; }
const SIZE = Object.fromEntries(Object.entries(ALL).map(([k, v]) => [k, { w: v.w, h: v.h, cx: v.cx, bbox: v.bbox }]));
const KEYS = Object.keys(ALL);
const CROWD = ['tostapane', 'gommarello', 'pizzapollo', 'ombrellino', 'cactusko'];

function placeholder(key) {
  return (...args) => {
    const o = A(args);
    const z = ALL[key];
    const bob = Math.sin((o.t || 0) * 3) * 6;
    return S.g(S.ellipse(0, -z.h / 2 + bob, z.w / 2, z.h / 2, ol(z.color === LINE ? '#FFD23F' : z.color, 6)) + T(key, 0, -z.h / 2, Math.min(60, z.w / 5), '#FFFFFF', { stroke: LINE, 'stroke-width': 4, 'paint-order': 'stroke' }), `translate(${f(o.x)} ${f(o.y)}) scale(${f3(o.s)})`);
  };
}
function draw(key, ...args) {
  const fn = FN[key];
  if (!fn) throw new Error('unknown brainrot ' + key);
  return fn(...args);
}
// anchor(key, opts, which) → { x, y } in the same space as opts.x / opts.y. which: 'coin' (coins pop out here, just above the
// head), 'head' (top of the head), 'card' (a spot for a card / $/s counter above), 'mouth', 'belt' (contact point on a belt)
function anchors(key, opts = {}) {
  const o = A([opts]);
  const s = o.s, x = o.x, y = o.y;
  const z = ALL[key];
  const fn = AN[key];
  const r = fn ? fn(o) : { head: [0, -z.h], mouth: [0, -z.h * 0.6] };
  const head = r.head, mouth = r.mouth || [0, -z.h * 0.6];
  const fl = o.flip ? -1 : 1;
  const P_ = (p) => ({ x: x + p[0] * s * fl, y: y + p[1] * s });
  return {
    head: P_(head), mouth: P_(mouth), coin: P_([head[0], head[1] - Math.max(30, z.h * 0.08)]), card: P_([head[0], head[1] - Math.max(70, z.h * 0.16)]),
    belt: P_(r.belt || [0, 0]), center: P_(r.center || [0, -z.h / 2]),
  };
}
const anchor = (key, opts, which = 'coin') => anchors(key, opts)[which];
// per-creature anchor offsets (hero units at s 1, relative to the feet), given the pose opts
const AN = {};
// fitScale(key, w, h) → the s that fits the creature's default bbox inside w × h
function fitScale(key, w, h, pad = 0.9) { const b = BBOX[key]; return Math.min((w * pad) / (b[2] - b[0]), (h * pad) / (b[3] - b[1])); }
// fit(key, { x, y, w, h, t, ...opts }) — draws the creature fitted and centred in a box whose bottom-centre is (x, y)
// (pose 'card' unless you pass another; scale: extra factor; shadow off by default)
function fit(key, opts = {}) {
  const { x = 0, y = 0, w = 220, h = 200, scale = 1, ...rest } = opts;
  const b = BBOX[key];
  const s = fitScale(key, w, h) * scale;
  const bh = (b[3] - b[1]) * s;
  return draw(key, { pose: 'card', shadow: false, ...rest, x: x - ((b[0] + b[2]) / 2) * s * (rest.flip ? -1 : 1), y: y - (h - bh) / 2 - b[3] * s, s });
}

// ====================================================================== exports
const IMPL = { scatolino, pancakini, calzino, frigorifero, lampadina, spaghettone, spaghettino, tostapane, gommarello, pizzapollo, ombrellino, cactusko };
// pose normalisation: every creature accepts any pose name — unknown poses fall back to its idle; the kit's 'idle',
// 'held' (carried over someone's head), 'scared' and 'happy' map to a pose + face
const POSES = {
  scatolino: { def: 'stand', known: ['stand', 'walk', 'hop', 'sit', 'wave', 'sleep', 'belt', 'card', 'held'], scared: 'scared', happy: 'joy', held: 'shocked' },
  pancakini: { def: 'stand', known: ['stand', 'waddle', 'wave', 'slide', 'belt', 'card'], scared: 'scared', happy: 'joy', held: 'shocked', alias: { walk: 'waddle' } },
  calzino: { def: 'fly', known: ['fly', 'dive', 'hang', 'curl', 'belt', 'card'], scared: 'shocked', happy: 'joy', held: 'shocked' },
  frigorifero: { def: 'stand', known: ['stand', 'stomp', 'roar', 'belt', 'card'], scared: 'shocked', happy: 'happy', held: 'shocked', alias: { walk: 'stomp' } },
  lampadina: { def: 'glide', known: ['glide', 'stand', 'card'], scared: 'surprised', happy: 'happy', held: 'surprised', alias: { walk: 'glide' } },
  spaghettone: { def: 'sit', known: ['sit', 'fly', 'coil', 'perch', 'squeeze', 'slurp', 'peek', 'card'], scared: 'surprised', happy: 'happy', held: 'surprised' },
  spaghettino: { def: 'sit', known: ['sit', 'mug', 'fly', 'card'], scared: 'shocked', happy: 'joy', held: 'shocked' },
};
for (const k of CROWD) POSES[k] = { def: 'idle', known: ['idle', 'walk'] };
function normPose(k, o) {
  const P = POSES[k];
  if (!P) return o;
  let pose = o.pose;
  if (pose == null) return o;
  if (P.alias && P.alias[pose]) pose = P.alias[pose];
  if ((pose === 'scared' || pose === 'happy' || pose === 'held') && !P.known.includes(pose)) {
    if (o.face == null && P[pose]) o = { ...o, face: P[pose] };
    if (pose === 'held') o = { ...o, shadow: false };
    pose = P.def;
  }
  if (!P.known.includes(pose)) pose = P.def;
  return pose === o.pose ? o : { ...o, pose };
}
for (const k of KEYS) { const fn = IMPL[k]; FN[k] = fn ? (...args) => fn(normPose(k, A(args))) : placeholder(k); }
AN.scatolino = (o) => {
  const k = SCA_K;
  if (o.pose === 'sleep') return { head: [-62 * k, -170 * k], mouth: [-62 * k, -120 * k], belt: [0, 0] };
  const hop = o.pose === 'hop' && o.hop != null ? 150 * 4 * clamp((o.hop - 0.2) / 0.62, 0, 1) * (1 - clamp((o.hop - 0.2) / 0.62, 0, 1)) : 0;
  const lift = o.pose === 'sit' ? -26 : 0;
  const tn = clamp(o.turn ?? (o.pose === 'walk' ? -0.72 : o.pose === 'card' ? -0.28 : -0.32), -1, 1) * (o.flip ? -1 : 1), fxm = 80 * Math.sin((tn * 52 * Math.PI) / 180) * (o.flip ? -1 : 1);
  return { head: [0, (-262 - hop) * k + lift * k], mouth: [fxm * k, (-86 - hop + lift) * k], belt: [0, 0], center: [0, (-120 - hop) * k] };
};
AN.pancakini = (o) => (o.pose === 'slide' ? { head: [-190, -150], mouth: [-230, -80], center: [40, -90] } : { head: [0, -298], mouth: [0, -184], center: [0, -140] });
AN.calzino = (o) => (o.pose === 'hang' ? { head: [0, -40], mouth: [0, 300], center: [0, 170] } : o.pose === 'curl' ? { head: [0, -200], mouth: [-60, -90], center: [0, -90] } : { head: [-40, -290], mouth: [-170, -112], center: [0, -140] });
AN.frigorifero = (o) => ({ head: [-40, -1390], mouth: [-50, -1000], center: [0, -800] });
AN.lampadina = (o) => ({ head: [480, -1910], mouth: [-1075, -505], center: [200, -900] });
AN.spaghettone = (o) => {
  const p = o.pose;
  if (p === 'fly') return { head: [-1850, -560], mouth: [-2350, -170], center: [0, 0] };
  if (p === 'coil') { const r = { rise: 700, ...(o.ring || {}) }; return { head: [-560, -r.rise - 1400], mouth: [-1150, -r.rise - 980], center: [0, 0] }; }
  if (p === 'perch') return { head: [-620, -2120], mouth: [-1200, -1700], center: [0, -400] };
  if (p === 'squeeze' || p === 'slurp' || p === 'peek') return { head: [0, -500], mouth: [-300, 0], center: [0, 0] };
  return { head: [-860, -2200], mouth: [-1350, -1740], center: [0, -1000] };
};
AN.spaghettino = (o) => ({ head: [0, o.pose === 'mug' ? -160 : -150], mouth: [0, o.pose === 'mug' ? -70 : -62], center: [0, -80] });
AN.tostapane = () => ({ head: [0, -205], mouth: [0, -78] });
AN.gommarello = () => ({ head: [0, -160], mouth: [-4, -56] });
AN.pizzapollo = () => ({ head: [0, -212], mouth: [-88, -132] });
AN.ombrellino = () => ({ head: [-110, -430], mouth: [-160, -248] });
AN.cactusko = () => ({ head: [0, -310], mouth: [0, -160] });
const DEFS = '';
module.exports = {
  ALL, INFO: ALL, SIZE, BBOX, KEYS, CROWD, RARITY, RAINBOW, DEFS,
  draw, anchor, anchors, fit, fitScale, speaking, scatolinoFace, blinkAt,
  ...FN,
  scatolinoBed: (opts) => scatolinoBed(A([opts], { pose: 'sleep' })),
  SCA_FACE, POSES, boxCam, syrupTrail, plainSock, toothMarks, slimeTrail, crowd, CROWD_COLS, spineFrom, tubeEdges, tubePath,
};
