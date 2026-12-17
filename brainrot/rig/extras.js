// Human props for "What If Your BRAINROTS Came to Life?": Lulu's shoe-box bed (Scatolino sleeps in it), the tea-party set + the tiny
// hat, Dad's WORLD'S OKAYEST DAD mug and the giant barbecue fork, shovels, Chase's heist kit (pizza box, fishing rod, plunger, fake
// moustache, squeegee, grappling hook + his hook backpack, skateboard), Mia's bicycle and her tiny box-cat keychain, the gaming PC
// (with screen anchors for the conveyor belt), headset, phone, Mr. Grubb's watering can + petunias, pizza slice, delivery boxes,
// homework, Lulu's crayon drawing, the anchor's papers, coins (same look as scenes/brkit.js) and coin spills.
//
// Conventions (see docs/CAST.md):
//  * Every function is pure and returns an SVG string. Props take either positional (x, y, s, rot, opts) or one object
//    ({ x, y, s, rot, ...opts }) — both forms work everywhere.
//  * Props are authored in the hero's BODY units (hero ≈ 951 tall at s 1): pass the same s as the actors around them (screen space).
//    cast.js uses them inside rig poses (body space) and compensates the character's size itself.
//  * Devices take `screen`: an SVG string or a function (w, h) => SVG, drawn in a local box (0, 0)-(w, h) clipped to the screen
//    (sizes in DEVICE_SCREENS). `glow` adds a soft light spill.
//  * Static gradients live in DEFS (ids prefixed `ex`); scenes/main.js loads them automatically.
'use strict';

const S = require('./svg');
const C = require('./palette');
const F = require('./face');
// looks8 is required lazily: looks5 requires this file, and looks8 requires looks5 (a load-order cycle)
const L8 = () => require('./looks8');
const { f, clamp } = S;

const LINE = C.line;
const ol = (fill, w = 6) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const ln = (w, col = LINE, op) => ({ fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
const P = (p) => `${f(p[0])} ${f(p[1])}`;
const poly = (pts, r = 6) => S.roundedPath(pts, r);
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const T = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, s);
const TF = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, s);
const cid = (p) => S.uid('ex' + p);
const clipped = (d, fill, inner, w = 6) => { const id = cid('c'); return S.clipDef(id, S.path(d)) + S.path(d, { fill }) + (inner ? S.g(inner, null, { 'clip-path': `url(#${id})` }) : '') + (w ? S.path(d, ol('none', w)) : ''); };
function puffs(circles, fill, w = 6, lineCol = LINE) {
  const ring = (x, y, r) => `M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z`;
  return S.path(circles.map(([x, y, r]) => ring(x, y, r + w / 2)).join(' '), { fill: lineCol }) + S.path(circles.map(([x, y, r]) => ring(x, y, Math.max(0.5, r - w / 2))).join(' '), { fill });
}
const band = (d, w, col, ow = 7) => S.path(d, ln(w + ow)) + S.path(d, ln(w, col));
const shade = (hex, k = 0.82) => '#' + [1, 3, 5].map((i) => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');
const dotD = (x, y, r) => `M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z `;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// argument normaliser: fn(x, y, s, rot, opts) or fn({ x, y, s, rot, ...opts })
function A(args, names = ['x', 'y', 's', 'rot'], defs = {}) {
  const o = { x: 0, y: 0, s: 1, rot: 0, ...defs };
  const defined = (a) => Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined));   // an explicit undefined keeps the default
  if (args.length === 1 && args[0] && typeof args[0] === 'object') return { ...o, ...defined(args[0]) };
  names.forEach((n, i) => { if (args[i] !== undefined && typeof args[i] !== 'object') o[n] = args[i]; });
  for (const a of args) if (a && typeof a === 'object') Object.assign(o, defined(a));
  return o;
}
const place = (o, inner) => (inner ? S.g(inner, `translate(${f(o.x)} ${f(o.y)})${o.rot ? ` rotate(${f(o.rot)})` : ''}${o.s !== 1 || o.flip ? ` scale(${f((o.flip ? -1 : 1) * o.s)} ${f(o.s)})` : ''}`) : '');
// a point of a prop's local frame (anchor-relative) in the caller's space, for the same {x, y, s, rot, flip}
function toSpace(o, p) {
  const r = ((o.rot || 0) * Math.PI) / 180, sx = (o.flip ? -1 : 1) * (o.s ?? 1), sy = o.s ?? 1;
  const x = p[0] * sx, y = p[1] * sy;
  return [(o.x || 0) + x * Math.cos(r) - y * Math.sin(r), (o.y || 0) + x * Math.sin(r) + y * Math.cos(r)];
}
function steam(x, y, t, k = 1, n = 3, h = 120) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const u = (t * 0.7 + i / n) % 1, xx = x + (i - (n - 1) / 2) * 26, yy = y - u * h * 0.5;
    d += `M${f(xx)} ${f(yy)} q${f(12 * Math.sin(t * 3 + i))} ${f(-h * 0.25)} 0 ${f(-h * 0.5)} q${f(-12 * Math.sin(t * 3 + i))} ${f(-h * 0.25)} 0 ${f(-h * 0.5)}`;
  }
  return S.path(d, { ...ln(11, '#FFFFFF'), opacity: f(0.75 * k) });
}

const DEFS = `<defs>
<linearGradient id="exScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3F7A"/><stop offset="1" stop-color="#101A3A"/></linearGradient>
<linearGradient id="exCoffee" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5A2A"/><stop offset="1" stop-color="#5A3418"/></linearGradient>
<linearGradient id="exSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8ECF4"/><stop offset="0.5" stop-color="#B8C0CE"/><stop offset="1" stop-color="#8A94A6"/></linearGradient>
</defs>`;

// ====================================================================== COINS (identical to scenes/brkit.js #bkCoin: r 50 geometry, scaled)
// coin({ x, y, r = 50, spin, rot }) — spin (radians) squashes it sideways (shows a dark edge when narrow)
function coin(...args) {
  const o = A(args, ['x', 'y', 'r', 'spin'], { r: 50, spin: 0 });
  const k = o.r / 50, sx = Math.max(0.1, Math.abs(Math.cos(o.spin || 0)));
  let g = '';
  if (sx < 0.95) g += S.g(S.circle(0, 0, 50, ol('#B87300', 7)), `translate(${f((1 - sx) * 14 * Math.sign(Math.sin(o.spin || 0) || 1))} 0) scale(${f(sx)} 1)`);
  g += S.g(S.circle(0, 0, 50, ol('#FFC93C', 7)) + S.circle(0, 0, 37, { fill: 'none', stroke: '#E09A00', 'stroke-width': 5 }) +
    S.path('M15 -15 Q11 -24 0 -24 Q-15 -24 -15 -12 Q-15 -2 0 1 Q15 4 15 14 Q15 25 0 25 Q-12 25 -16 15 M0 -33 V33', ln(9, '#B97A0E')) +
    S.path('M-34 -18 Q-26 -38 -4 -42', ln(7, '#FFF6CC')), `scale(${f(sx)} 1)`);
  return S.g(g, `translate(${f(o.x)} ${f(o.y)})${o.rot ? ` rotate(${f(o.rot)})` : ''} scale(${f(k)})`);
}
// coins tumbling out of somewhere and piling up: from [x, y] (local) falling `drop` down to the floor (y = 0 local by default),
// drifting dx sideways. k 0..1 = how many; t animates; pile: true leaves a little heap where they land
function coinSpill(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { from: [0, -500], dx: -120, k: 1, t: 0, r: 22, pile: true, floor: 0, rate: 1.4 });
  const n = Math.round(2 + 8 * clamp(o.k, 0, 1));
  const [x0, y0] = o.from, fl = o.floor;
  let g = '';
  if (o.pile && o.k > 0.05) {
    const m = Math.round(2 + 6 * o.k);
    for (let i = 0; i < m; i++) { const px = x0 + o.dx + (hash(i + 3) - 0.5) * 90 * (0.6 + o.k), py = fl - 6 - (i % 3) * 9 * o.k; g += S.ellipse(px, py, o.r * 1.1, o.r * 0.42, ol('#FFC93C', 4)) + S.ellipse(px, py - 2, o.r * 0.7, o.r * 0.22, { fill: 'none', stroke: '#E09A00', 'stroke-width': 3 }); }
  }
  for (let i = 0; i < n; i++) {
    const u = ((o.t * o.rate + i / n + hash(i) * 0.3) % 1 + 1) % 1;
    const x = x0 + o.dx * u * (0.7 + 0.6 * hash(i + 9)), y = y0 - 140 * u + (fl - y0 + 140) * u * u;
    g += coin(x, y, o.r, o.t * 9 + i * 1.7);
  }
  return place(o, g);
}

// ====================================================================== LULU
// the shoe-box bed (matches rig/brainrots.js scatolino({ pose: 'sleep' })): a pink shoe box with "SHOES" on it, the lid propped up
// behind as a headboard (white heart), a white pillow, a blue dotted dish-towel blanket. Anchor = bottom centre · 240 × 52 (+ the
// headboard to −150). occupied: true | 0..1 → two cardboard ears peep out from under the blanket (wiggle with t). part: 'back'
// (headboard + inside + pillow) | 'front' (blanket + front wall) — draw a real Scatolino between them at SHOEBOX.bed (local), or
// leave part out for the whole thing. empty: true flattens the blanket (nobody home); blanket: false leaves it out — for
// X.shoeboxBed({ part: 'back' }) + BR.scatolino({ pose: 'sleep', bed: false, at SHOEBOX.bed }) + X.shoeboxBed({ part: 'front', blanket: false })
const SHOEBOX = { w: 240, h: 52, bed: [0, -48], pillow: [-74, -76] };
function shoeboxBed(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { occupied: false, part: null, t: 0, empty: false, blanket: true, col: '#FF8FB1', rim: '#E85A8A', towel: '#7FB8FF', label: 'SHOES' });
  const occ = o.occupied === true ? 1 : clamp(+o.occupied || 0, 0, 1);
  let back = '', front = '';
  // the lid, standing up behind the box as a little headboard
  back += clipped(poly([[-116, -150], [116, -150], [120, -56], [-120, -56]], 10), o.col, S.path('M-120 -78 L120 -78', ln(5)) + S.path(F.heartPath(70, -118, 16), ol('#FFFFFF', 4)) + S.circle(36, -112, 5, { fill: '#FFFFFF', opacity: 0.8 }) + S.circle(104, -112, 5, { fill: '#FFFFFF', opacity: 0.8 }), 6);
  // the box's back rim (inside seen from above)
  back += S.path(poly([[-120, -52], [120, -52], [110, -76], [-110, -76]], 4), ol(o.rim, 5));
  // pillow
  back += S.path('M-112 -74 Q-116 -102 -92 -104 L-46 -104 Q-26 -102 -28 -76 Q-30 -58 -54 -58 L-92 -58 Q-112 -58 -112 -74 Z', ol('#FFFFFF', 5)) + S.path('M-98 -92 Q-72 -86 -44 -92', ln(3, '#D8DCEA'));
  if (occ > 0 && !o.empty && o.blanket) {
    const up = 14 * occ, wig = Math.sin(o.t * 5) * 5 * occ;
    for (const [x, r] of [[-88, -12 + wig], [-56, 12 - wig]]) {
      const tf = `translate(${x} ${f(-80 - up)}) rotate(${f(r)})`;
      front += S.path('M-13 6 L-3 -28 L15 6 Z', { ...ol('#D89D5F', 5), transform: tf }) + S.path('M-6 2 L-2 -14 L7 2 Z', { fill: '#F7A3B4', transform: tf });
    }
  }
  // the dish-towel blanket (blue, white dots), with a lump when someone is in bed
  const bump = o.empty ? 0 : 1;
  const bl = `M-114 -50 L-114 -70 Q-90 ${-84 - 6 * bump} -60 ${-90 - 12 * bump} Q20 ${-96 - 10 * bump} 112 -72 L112 -50 Z`;
  let dots = '';
  for (let i = 0; i < 10; i++) dots += S.circle(-100 + (i % 5) * 50 + (Math.floor(i / 5) % 2) * 24, -78 + Math.floor(i / 5) * 18, 5.5, { fill: '#FFFFFF', opacity: 0.85 });
  if (o.blanket) front += clipped(bl, o.towel, dots, 5) + S.path(`M-106 -70 Q-84 ${-80 - 6 * bump} -60 ${-84 - 12 * bump} Q20 ${-90 - 10 * bump} 104 -68`, ln(4, '#FFFFFF', 0.75));
  // the front wall
  front += clipped(poly([[-126, 0], [126, 0], [120, -54], [-120, -54]], 5), o.col, S.path('M-110 -12 L110 -12', ln(3.5, o.rim, 0.6)), 6);
  front += T(esc(o.label), 0, -16, 28, '#FFFFFF', { stroke: LINE, 'stroke-width': 5, 'paint-order': 'stroke', 'letter-spacing': 2 }) + S.circle(-94, -30, 5, { fill: '#FFFFFF', opacity: 0.8 }) + S.circle(94, -30, 5, { fill: '#FFFFFF', opacity: 0.8 });
  let g = '';
  if (!o.part || o.part === 'back') g += back;
  if (!o.part || o.part === 'front') g += front;
  return place(o, g);
}
// the tea party: teapot (anchor = handle grip; spout to −x; tilt in degrees pours) and a teacup on a saucer (anchor = saucer bottom)
function teapot(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { tilt: 0, col: '#FFFFFF', col2: '#FF8FC0' });
  let g = S.path('M-140 -50 Q-170 -60 -184 -96 L-170 -100 Q-150 -74 -118 -70 Z', ol(o.col, 6));
  g += S.path('M-118 -20 Q-128 -110 -60 -118 Q8 -110 -2 -20 Q-4 6 -60 8 Q-116 6 -118 -20 Z', ol(o.col, 6));
  g += S.path('M-110 -50 Q-60 -38 -10 -50', ln(10, o.col2)) + S.circle(-60, -84, 10, ol(o.col2, 4)) + S.circle(-90, -30, 8, ol(o.col2, 4)) + S.circle(-32, -26, 8, ol(o.col2, 4));
  g += S.path('M-96 -112 Q-60 -132 -24 -112 Z', ol(o.col2, 5)) + S.circle(-60, -128, 11, ol(o.col2, 5));
  g += band('M-6 -90 Q34 -86 30 -50 Q26 -20 -6 -26', 12, o.col, 7);
  g += S.path('M-104 -90 Q-96 -104 -80 -108', ln(6, '#FFFFFFAA'));
  return place({ ...o, rot: o.rot - o.tilt }, S.g(g, 'translate(14 60)'));
}
function teacup(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { col: '#FFFFFF', col2: '#FF8FC0', saucer: true, tea: true });
  let g = '';
  if (o.saucer) g += S.ellipse(0, -8, 62, 12, ol(o.col, 5)) + S.ellipse(0, -10, 30, 5, { fill: shade(o.col, 0.9) });
  g += band('M30 -56 Q56 -56 52 -36 Q48 -20 28 -24', 8, o.col, 6);
  g += S.path('M-38 -62 L38 -62 Q36 -16 0 -14 Q-36 -16 -38 -62 Z', ol(o.col, 5)) + S.path('M-30 -44 Q0 -36 30 -44', ln(7, o.col2));
  g += S.ellipse(0, -62, 38, 9, ol(o.tea ? '#E8C27A' : shade(o.col, 0.9), 5));
  return place(o, g);
}
// the whole set on a small tray: teapot, three cups, a plate of cookies. Anchor = bottom centre · 420 wide
function teaSet(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { cups: 3, t: 0 });
  let g = S.path(poly([[-210, -30], [210, -30], [196, 0], [-196, 0]], 10), ol('#C9A6E8', 6)) + S.path('M-190 -16 L190 -16', ln(4, '#A884D0'));
  g += teapot({ x: 40, y: -96, s: 0.8 });
  const cx = [-150, -70, 150].slice(0, o.cups);
  for (const x of cx) g += teacup({ x, y: -26, s: 0.7 });
  g += S.ellipse(100, -34, 40, 9, ol('#FFFFFF', 4)) + S.circle(88, -44, 12, ol('#E0A860', 3.5)) + S.circle(110, -46, 12, ol('#E0A860', 3.5)) + S.circle(98, -56, 11, ol('#E0A860', 3.5));
  return place(o, g);
}
// the tiny tea-party hat on its own (anchor = brim centre)
function tinyHat(...args) { const o = A(args); return place(o, L8().tinyHat('front', 0, [0, 0], 1)); }
// Lulu's crayon drawing of Scatolino (anchor = centre · 300 × 230): a box with ears, a heart, a sun, "SCATOLINO" in wobbly letters
function crayonDrawing(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { back: false });
  let g = S.path(poly([[-150, -115], [150, -112], [148, 115], [-148, 112]], 6), ol('#FFFFFF', 6));
  if (o.back) return place(o, g + S.path('M-120 -80 L120 80', ln(3, '#EEE')));
  const crayon = (d, col, w = 7) => S.path(d, { ...ln(w, col), opacity: 0.92 });
  g += crayon('M-70 -10 L-60 -60 L-36 -24 M10 -24 L30 -60 L42 -12 M-76 -14 L48 -14 L44 70 L-74 70 Z', '#C9803A', 7);
  g += S.path('M-70 -12 L44 -12 L42 68 L-72 68 Z', { fill: '#E8B070', opacity: 0.55 });
  g += crayon('M-44 18 h0.1 M10 18 h0.1', '#151515', 14) + crayon('M-26 40 Q-16 50 -6 40', '#151515', 5) + crayon('M44 50 Q80 40 76 10', '#C9803A', 7);
  g += crayon('M-110 -84 h0.1', '#FFD23F', 40) + crayon('M-138 -84 L-150 -84 M-110 -56 L-110 -44 M-84 -84 L-72 -84 M-110 -112 L-110 -100', '#FFD23F', 5);
  g += S.path(F.heartPath(100, -60, 24), { fill: '#FF5F8F', opacity: 0.9 });
  g += T('SCATOLINO', 0, 100, 34, '#7A5CFF', { 'letter-spacing': 3, transform: 'rotate(-3)' });
  g += crayon('M-130 92 L130 92', '#7ED957', 4);
  return place(o, g);
}

// ====================================================================== DAD
// the WORLD'S OKAYEST DAD mug (anchor = centre of the body; handle to +x) · 150 × 140. steam 0..1 (with t), empty
function mug(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { steam: 1, t: 0, col: '#FFFFFF', text: ["WORLD'S", 'OKAYEST', 'DAD'], empty: false, ink: '#2E6B55' });
  let g = steam(-4, -82, o.t, o.steam, 3, 140);
  g += band('M58 -36 Q108 -36 104 8 Q100 44 54 38', 16, o.col, 8);
  const lines = Array.isArray(o.text) ? o.text : [o.text];
  let tx = '';
  lines.forEach((l, i) => { tx += T(esc(l), 0, -22 + i * 30 - (lines.length - 3) * 15, i === lines.length - 1 ? 34 : 22, i === lines.length - 1 ? '#C8463A' : o.ink); });
  g += clipped(poly([[-64, -66], [64, -66], [58, 66], [-58, 66]], 14), o.col, S.rect(34, -74, 40, 150, 0, { fill: '#000', opacity: 0.08 }) + tx, 6);
  g += S.ellipse(0, -66, 64, 14, ol(shade(o.col, 0.88), 6)) + (o.empty ? '' : S.ellipse(0, -64, 52, 9, { fill: 'url(#exCoffee)' }));
  return place(o, g);
}
// the mug's rim centre (local) — where a tiny dragon peeks out: mugRim({ x, y, s, rot }) -> [x, y]
const mugRim = (...args) => toSpace(A(args), [0, -66]);
// a giant barbecue fork (anchor = grip at the end of the handle; points up −y at rot 0) · 640 long.
// noodle 0..1: spaghetti wound round the prongs, strands trailing to `noodleDir` (deg, default 60 = up-right)
function bbqFork(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { noodle: 0, noodleDir: 60, t: 0 });
  let g = S.path(poly([[-20, 10], [20, 10], [24, -210], [-24, -210]], 14), ol('#9A5A2E', 6)) + S.path('M-8 -10 L-8 -190 M8 -20 L8 -180', ln(4, '#7A4220')) + S.circle(0, -2, 6, ol('#C9CED8', 3));
  g += S.rect(-28, -232, 56, 26, 8, ol('#5A5F6E', 5));
  g += S.path(poly([[-9, -232], [9, -232], [9, -500], [-9, -500]], 3), ol('#C9CED8', 5)) + S.path('M-3 -240 L-3 -490', ln(3, '#FFFFFF'));
  g += S.path('M-40 -640 L-40 -520 Q-40 -496 -8 -496 L8 -496 Q40 -496 40 -520 L40 -640', { ...ln(26, LINE), 'stroke-linecap': 'butt' }) + S.path('M-40 -640 L-40 -520 Q-40 -496 -8 -496 L8 -496 Q40 -496 40 -520 L40 -640', { ...ln(14, '#C9CED8'), 'stroke-linecap': 'butt' });
  g += S.path('M-52 -630 L-40 -666 L-28 -630 Z M28 -630 L40 -666 L52 -630 Z', ol('#C9CED8', 5));
  const k = clamp(o.noodle, 0, 1);
  if (k > 0) {
    const col = '#F2C14E', sh = '#D99A2B';
    let wind = '';
    for (let i = 0; i < 3 + Math.round(3 * k); i++) { const y = -600 + i * 18; wind += `M-62 ${y} Q0 ${y - 22} 62 ${y + 6} `; }
    g += S.path(wind, ln(20, LINE)) + S.path(wind, ln(11, col));
    const a = ((o.noodleDir - 90) * Math.PI) / 180, L = 260 + 300 * k;
    let tr = '';
    for (let i = 0; i < 3; i++) {
      const sx = 40 + i * 6, sy = -590 + i * 14, w = Math.sin(o.t * 4 + i) * 30;
      tr += `M${sx} ${sy} q${f(Math.cos(a) * L * 0.5 + w)} ${f(Math.sin(a) * L * 0.5 - 40)} ${f(Math.cos(a) * L)} ${f(Math.sin(a) * L)} `;
    }
    g += S.path(tr, ln(20, LINE)) + S.path(tr, ln(11, col)) + S.path(tr, { ...ln(3, sh), 'stroke-dasharray': '10 30' });
  }
  return place(o, g);
}
// the fork's prong tip (local -> caller space): bbqForkTip({ x, y, s, rot }) -> [x, y]
const bbqForkTip = (...args) => toSpace(A(args), [0, -640]);
// a garden shovel (anchor = the blade tip; the handle points up −y at rot 0) · 680 long. coins: 0..1 heaps the blade with coins
function shovel(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { coins: 0, col: '#E8453C' });
  let g = S.path(poly([[-14, -150], [14, -150], [12, -600], [-12, -600]], 6), ol('#C98A4A', 5)) + S.path('M-4 -160 L-4 -590', ln(3, '#E0A868'));
  g += S.path('M-44 -600 L44 -600 L44 -632 Q44 -680 0 -680 Q-44 -680 -44 -632 Z M-26 -616 L26 -616 L26 -636 Q26 -660 0 -660 Q-26 -660 -26 -636 Z', { ...ol('#2A2A35', 5), 'fill-rule': 'evenodd' });
  g += S.path('M-62 -150 L62 -150 L66 -50 Q60 -6 0 0 Q-60 -6 -66 -50 Z', ol('url(#exSteel)', 6)) + S.path('M-20 -150 L-20 -176 L20 -176 L20 -150', ol(o.col, 5)) + S.path('M-40 -130 Q-44 -70 -24 -30', ln(6, '#FFFFFFAA'));
  const k = clamp(o.coins, 0, 1);
  if (k > 0) { const m = Math.round(3 + 6 * k); for (let i = 0; i < m; i++) g += coin(-40 + (i % 4) * 26 + (hash(i) - 0.5) * 10, -150 - Math.floor(i / 4) * 22 - hash(i + 2) * 10, 20, i * 1.3); }
  return place(o, g);
}


// ====================================================================== CHASE'S HEIST KIT
// a pizza delivery box (anchor = centre; seen from the front, a little from above) · 300 × 120. open 0..1 swings the lid up (pizza inside)
function pizzaBox(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { open: 0, n: 1, logo: true });
  let g = '';
  const k = clamp(o.open, 0, 1);
  for (let i = o.n - 1; i >= 0; i--) {
    const y = -i * 40;
    let b = S.path(poly([[-150, -20], [150, -20], [150, 20], [-150, 20]], 4), ol('#E8C890', 6)) + S.path('M-150 6 L150 6', ln(3, '#C8A470'));
    if (i === 0 && k > 0) {
      const lh = 150 * k;
      b = S.path(`M-150 -20 L-150 ${f(-20 - lh)} L150 ${f(-20 - lh)} L150 -20 Z`, ol('#F2DCAA', 6)) + S.path(`M-130 -26 L-130 ${f(-14 - lh)} L130 ${f(-14 - lh)} L130 -26 Z`, ol('#FFF0D0', 4)) + b;
      b += S.path('M-130 -20 L-150 -50 L150 -50 L130 -20 Z', ol('#C8A470', 5)) + S.ellipse(0, -32, 124, 16, ol('#F2C14E', 5)) + S.circle(-60, -34, 9, ol('#E8453C', 3)) + S.circle(10, -30, 9, ol('#E8453C', 3)) + S.circle(70, -36, 8, ol('#E8453C', 3));
    } else {
      b += S.path('M-150 -20 L-130 -70 L130 -70 L150 -20 Z', ol('#F2DCAA', 6));
      if (o.logo && i === 0) b += S.g(L8().pizzaLogo(0, 0, 1), 'translate(0 -44) scale(0.62 0.28)') + T('PIZZA', 0, 15, 26, '#E8453C');
    }
    g += S.g(b, `translate(0 ${y})`);
  }
  return place(o, g);
}
// a fishing rod (anchor = the grip / reel; the rod points up −y at rot 0, tip at [0, −760]); line hangs `line` long from the tip with a
// hook (sway with t). Use rodTip(o) for the tip, rodHook(o) for the hook point (hang a catch there)
function fishingRod(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { line: 300, t: 0, sway: 1, bend: 1 });
  const bend = 60 * o.bend;
  let g = S.path(poly([[-14, 60], [14, 60], [12, -60], [-12, -60]], 8), ol('#2A2A35', 5));
  g += S.path(`M0 -60 Q${f(bend * 0.2)} -400 ${f(bend)} -760`, ln(17, LINE)) + S.path(`M0 -60 Q${f(bend * 0.2)} -400 ${f(bend)} -760`, ln(9, '#E8453C')) + S.path('M0 -110 L2 -140 M4 -300 L6 -330 M14 -520 L18 -550', ln(5, '#FFFFFF'));
  g += S.circle(-26, 0, 22, ol('#C9CED8', 5)) + S.path('M-26 0 L-48 18', ln(6)) + S.circle(-50, 20, 7, ol('#2A2A35', 3));
  const tip = [bend, -760];
  const [hx, hy] = rodHookLocal(o);
  g += S.path(`M${f(tip[0])} ${f(tip[1])} Q${f((tip[0] + hx) / 2 + 20)} ${f((tip[1] + hy) / 2)} ${f(hx)} ${f(hy)}`, ln(3, '#4A4F5E'));
  g += S.path(`M${f(hx)} ${f(hy)} l0 30 q0 22 -18 20 q-14 -2 -12 -18`, ln(6, '#9AA4B4')) + S.circle(hx, hy - 30, 9, ol('#E8453C', 3));
  return place(o, g);
}
function rodHookLocal(o) {
  const bend = 60 * (o.bend ?? 1), sw = Math.sin((o.t || 0) * 2.2) * 40 * (o.sway ?? 1);
  return [bend + sw - ((o.rot || 0) * (o.line ?? 300)) / 140, -760 + (o.line ?? 300)];
}
const rodTip = (...args) => { const o = A(args); return toSpace(o, [60 * (o.bend ?? 1), -760]); };
const rodHook = (...args) => { const o = A(args); return toSpace(o, rodHookLocal(o)); };
// a plunger (anchor = grip near the top; the red cup at the bottom +y) · 400 long
function plunger(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], {});
  const g = S.path(poly([[-10, -60], [10, -60], [10, 260], [-10, 260]], 6), ol('#C98A4A', 5)) + S.path('M-58 330 Q-60 250 0 246 Q60 250 58 330 Z', ol('#E8453C', 6)) + S.path('M-62 330 L62 330', ln(10)) + S.path('M-36 300 Q-34 268 -10 264', ln(6, '#FF8F8F'));
  return place(o, g);
}
// the fake handlebar moustache (anchor = centre) — upsideDown: true by default (the gag); rot
function fakeMustache(...args) { const o = A(args, ['x', 'y', 's', 'rot'], { upsideDown: true, col: '#3A2418' }); return L8().fakeStache(o.x, o.y, o.s, { col: o.col, upsideDown: o.upsideDown, rot: o.rot || -7 }); }
// a window squeegee on a pole (anchor = grip; the blade at the top) · 520 long
function squeegee(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], {});
  const g = S.path(poly([[-10, 40], [10, 40], [9, -440], [-9, -440]], 6), ol('#C9CED8', 5)) + S.path(poly([[-110, -470], [110, -470], [110, -440], [-110, -440]], 6), ol('#2E5BFF', 5)) + S.path('M-116 -478 L116 -478', ln(12)) + S.path('M-114 -478 L114 -478', ln(6, '#2A2A35')) + S.rect(-14, 0, 28, 50, 8, ol('#FFE14D', 4));
  return place(o, g);
}
// a grappling hook on a rope (anchor = the hook's ring; prongs point up −y at rot 0); rope: length hanging down (+y), coil: true
function grapplingHook(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { rope: 220, t: 0 });
  let g = '';
  if (o.rope > 0) { const sw = Math.sin(o.t * 3) * 20; g += S.path(`M0 10 Q${f(sw)} ${f(o.rope * 0.6)} ${f(sw * 0.5)} ${f(o.rope)}`, ln(14)) + S.path(`M0 10 Q${f(sw)} ${f(o.rope * 0.6)} ${f(sw * 0.5)} ${f(o.rope)}`, { ...ln(8, '#E8C890'), 'stroke-dasharray': '10 6' }); }
  g += S.circle(0, 0, 14, { fill: 'none', stroke: LINE, 'stroke-width': 14 }) + S.circle(0, 0, 14, { fill: 'none', stroke: '#9AA4B4', 'stroke-width': 7 });
  const prong = 'M0 -14 L0 -110 M0 -110 Q-50 -110 -56 -60 L-46 -54 M0 -110 Q50 -110 56 -60 L46 -54 M0 -110 L0 -150';
  g += S.path(prong, ln(18)) + S.path(prong, ln(10, '#C9CED8')) + S.path('M-4 -30 L-4 -100', ln(3, '#FFFFFF'));
  return place(o, g);
}
// Chase's backpack with the grappling hook (BODY space, hero proportions): view 'front' (straps + top behind the shoulders + the hook
// sticking up) | 'behind' (the part behind the torso in front view) | 'side' | 'back'
function hookPack(view = 'front', turn = 0, col = '#3A3D4A', col2 = '#FFE14D') {
  const sh = shade(col, 0.8);
  const hook = (x, y, r) => grapplingHook({ x, y, s: 0.62, rot: r, rope: 0 });
  if (view === 'side') return hook(130, -600, 12) + clipped(poly([[40, -580], [176, -560], [186, -330], [50, -320]], 30), col, S.rect(120, -500, 90, 170, 18, { fill: sh }) + S.path('M40 -470 L200 -470', ln(7, col2)), 7) + S.circle(178, -420, 34, { fill: 'none', stroke: LINE, 'stroke-width': 14 }) + S.circle(178, -420, 34, { fill: 'none', stroke: '#E8C890', 'stroke-width': 8, 'stroke-dasharray': '10 6' }) + S.path('M60 -556 Q-10 -540 -50 -510 M60 -360 Q0 -360 -50 -380', ln(14)) + S.path('M60 -556 Q-10 -540 -50 -510 M60 -360 Q0 -360 -50 -380', ln(8, sh));
  if (view === 'back') {
    let o = hook(84, -600, 14);
    o += clipped(poly([[-124, -580], [124, -580], [132, -300], [-132, -300]], 40), col, S.rect(-140, -480, 280, 18, 0, { fill: col2 }) + S.path('M-100 -560 Q0 -600 100 -560', ln(14, '#FFFFFF33')), 7);
    o += clipped(poly([[-80, -440], [80, -440], [86, -320], [-86, -320]], 24), sh, L8().bolt(0, -380, 70, col2, 8), 6);
    o += S.circle(-112, -420, 40, { fill: 'none', stroke: LINE, 'stroke-width': 15 }) + S.circle(-112, -420, 40, { fill: 'none', stroke: '#E8C890', 'stroke-width': 8, 'stroke-dasharray': '10 6' });
    return o;
  }
  const cx = turn * 30;
  if (view === 'behind') return hook(cx + 96, -626, 16) + clipped(poly([[-134, -600], [134, -600], [140, -330], [-140, -330]], 44), col, S.path('M-100 -580 Q0 -616 100 -580', ln(14, '#FFFFFF33')), 7);
  let o = '';
  for (const sx of [-1, 1]) o += band(`M${f(cx + sx * 74)} -540 Q${f(cx + sx * 82)} -440 ${f(cx + sx * 78)} -340`, 18, sh, 7) + S.rect(cx + sx * 78 - 12, -430, 24, 18, 5, ol(col2, 3.5));
  o += band(`M${f(cx - 76)} -452 L${f(cx + 76)} -452`, 8, sh, 6);
  return o;
}
// Chase's cap held in his hands (the humble ending) — anchor = centre; the brim toward −y
function capProp(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { col: '#6B3CFF', brim: '#FFE14D', logo: '#FFE14D' });
  let g = S.path('M-92 14 Q-98 -84 0 -90 Q98 -84 92 14 Z', ol(o.col, 6)) + S.path('M-60 -60 Q-40 -82 0 -84', ln(12, '#FFFFFF44')) + S.path('M0 -90 Q-40 -50 -50 10 M0 -90 Q40 -50 50 10', ln(4, shade(o.col, 0.75)));
  g += L8().bolt(0, -36, 56, o.logo, 6) + S.circle(0, -90, 9, ol(shade(o.col, 0.8), 4));
  g += S.path('M-104 8 Q0 -8 104 8 Q114 44 62 50 Q0 34 -62 50 Q-114 44 -104 8 Z', ol(o.brim, 6)) + S.path('M-80 26 Q0 14 80 26', ln(4, shade(o.brim, 0.8)));
  return place(o, g);
}
// a skateboard (anchor = bottom centre on the ground) · deck 320. view 'side' (default: along x) | 'front' (end-on) | 'top'
function skateboard(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { view: 'side', col: '#2E5BFF', grip: '#2A2A35' });
  let g = '';
  if (o.view === 'front') {
    g += S.circle(-70, -22, 22, ol('#FFE14D', 5)) + S.circle(70, -22, 22, ol('#FFE14D', 5)) + S.rect(-80, -50, 160, 12, 4, ol('#9AA4B4', 4)) + S.path(poly([[-100, -66], [100, -66], [100, -50], [-100, -50]], 6), ol(o.col, 5));
    return place(o, g);
  }
  if (o.view === 'top') {
    g += S.path(poly([[-160, -40], [160, -40], [160, 40], [-160, 40]], 40), ol(o.grip, 6)) + L8().bolt(0, 0, 60, '#FFE14D', 90, 5);
    return place(o, g);
  }
  for (const x of [-104, 104]) g += S.rect(x - 22, -54, 44, 14, 4, ol('#9AA4B4', 4)) + S.circle(x - 14, -22, 22, ol('#FFE14D', 5)) + S.circle(x - 14, -22, 7, { fill: '#C9A020' });
  g += S.path('M-168 -82 Q-160 -58 -140 -58 L140 -58 Q160 -58 168 -82 L176 -78 Q168 -44 140 -44 L-140 -44 Q-168 -44 -176 -78 Z', ol(o.col, 6)) + S.path('M-150 -52 L150 -52', ln(4, '#FFE14D'));
  return place(o, g);
}

// ====================================================================== MIA
// the bicycle (side view, front wheel to −x like a side-view rig; anchor = ground under the bottom bracket). pedal: crank angle (rad)
// or t (pedals at `cadence` turns/s). BIKE = geometry in local units (saddle, grips, bottom bracket, wheels) for riders
const BIKE = { bb: [0, -170], crank: 62, saddle: [62, -372], grips: [-176, -486], front: [-300, -130], rear: [236, -130], r: 128 };
function bikePedals(pedal) { const a = pedal, c = BIKE.crank; return [[BIKE.bb[0] + Math.cos(a) * c, BIKE.bb[1] + Math.sin(a) * c], [BIKE.bb[0] - Math.cos(a) * c, BIKE.bb[1] - Math.sin(a) * c]]; }
function bicycle(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { col: '#2BB5A0', pedal: null, t: 0, cadence: 1, part: null, basket: true, flip: false });
  const pedal = o.pedal ?? -o.t * Math.PI * 2 * o.cadence;
  const [p1, p2] = bikePedals(pedal);
  const { bb, saddle, grips, front, rear, r } = BIKE;
  const wheel = (c, rot) => { let w = S.circle(c[0], c[1], r, { fill: 'none', stroke: LINE, 'stroke-width': 26 }) + S.circle(c[0], c[1], r, { fill: 'none', stroke: '#3A3D4A', 'stroke-width': 15 }) + S.circle(c[0], c[1], r - 13, { fill: 'none', stroke: '#C9CED8', 'stroke-width': 4 }); let sp = ''; for (let i = 0; i < 6; i++) { const a = rot + (i * Math.PI) / 6; sp += `M${f(c[0] + Math.cos(a) * (r - 14))} ${f(c[1] + Math.sin(a) * (r - 14))} L${f(c[0] - Math.cos(a) * (r - 14))} ${f(c[1] - Math.sin(a) * (r - 14))} `; } return w + S.path(sp, ln(2.5, '#9AA4B4')) + S.circle(c[0], c[1], 12, ol('#C9CED8', 4)); };
  const head = [-150, -400], headLow = [-166, -330], seatTop = [52, -330];
  const tube = (a, b, w = 20) => band(`M${P(a)} L${P(b)}`, w, o.col, 8);
  let back = wheel(rear, pedal * 0.6) + wheel(front, pedal * 0.6);
  back += tube(bb, rear, 16) + tube(seatTop, rear, 14) + tube(bb, seatTop, 20) + tube(seatTop, head) + tube(bb, headLow, 22) + tube(head, front, 16) + tube(head, headLow, 26);
  back += band(`M${P(head)} L${f(head[0] - 8)} ${f(grips[1] + 24)} L${P(grips)}`, 12, '#3A3D4A', 7) + S.rect(grips[0] - 30, grips[1] - 12, 44, 24, 10, ol('#2A2A35', 4));
  back += band(`M${P(seatTop)} L${P(saddle)}`, 10, '#9AA4B4', 7) + S.path(`M${f(saddle[0] - 50)} ${f(saddle[1] - 4)} Q${f(saddle[0] - 50)} ${f(saddle[1] - 22)} ${f(saddle[0] - 10)} ${f(saddle[1] - 20)} L${f(saddle[0] + 40)} ${f(saddle[1] - 22)} Q${f(saddle[0] + 50)} ${f(saddle[1] - 4)} ${f(saddle[0] + 30)} ${f(saddle[1] + 4)} Z`, ol('#2A2A35', 5));
  back += S.path(`M${f(rear[0] - 90)} ${f(rear[1] - r - 14)} Q${f(rear[0])} ${f(rear[1] - r - 36)} ${f(rear[0] + 96)} ${f(rear[1] - r + 10)}`, ln(16)) + S.path(`M${f(rear[0] - 90)} ${f(rear[1] - r - 14)} Q${f(rear[0])} ${f(rear[1] - r - 36)} ${f(rear[0] + 96)} ${f(rear[1] - r + 10)}`, ln(8, o.col));
  if (o.basket) back += clipped(poly([[-260, -470], [-150, -470], [-160, -390], [-250, -390]], 8), '#E8C890', S.path('M-250 -450 L-150 -450 M-250 -430 L-150 -430 M-250 -410 L-150 -410 M-230 -470 L-232 -390 M-205 -470 L-205 -390 M-180 -470 L-178 -390', ln(3, '#B88A50')), 5);
  // chainring + far crank / pedal
  back += S.path(`M${P(bb)} L${P(p2)}`, ln(14)) + S.path(`M${P(bb)} L${P(p2)}`, ln(7, '#9AA4B4')) + S.rect(p2[0] - 22, p2[1] - 6, 44, 12, 4, ol('#2A2A35', 3.5));
  back += S.circle(bb[0], bb[1], 30, ol('#C9CED8', 5)) + S.path(`M${f(bb[0] + 24)} ${f(bb[1] - 18)} L${f(rear[0])} ${f(rear[1] - 10)} M${f(bb[0] + 24)} ${f(bb[1] + 18)} L${f(rear[0])} ${f(rear[1] + 10)}`, ln(4, '#5A5F6E'));
  let frontG = S.path(`M${P(bb)} L${P(p1)}`, ln(14)) + S.path(`M${P(bb)} L${P(p1)}`, ln(7, '#C9CED8')) + S.rect(p1[0] - 24, p1[1] - 7, 48, 14, 4, ol('#2A2A35', 3.5)) + S.circle(bb[0], bb[1], 9, ol('#5A5F6E', 3));
  let g = '';
  if (!o.part || o.part === 'back') g += back;
  if (!o.part || o.part === 'front') g += frontG;
  return place(o, g);
}
// the tiny cardboard box-cat keychain (anchor = the top of the ring, where fingers hold it) · 60 tall. swing (deg) / t sways it
function keychain(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { t: 0, swing: null });
  const sw = o.swing ?? Math.sin(o.t * 3) * 10;
  const g = S.circle(0, 10, 10, { fill: 'none', stroke: LINE, 'stroke-width': 8 }) + S.circle(0, 10, 10, { fill: 'none', stroke: '#C9CED8', 'stroke-width': 4 }) +
    S.g(S.path('M0 0 L0 18', ln(4, '#9AA4B4')) + L8().boxCat(0, 44, 0.7, { sw: 4 }), `translate(0 18) rotate(${f(sw)})`);
  return place(o, g);
}
// a closed book (anchor = centre · 180 × 240) or open: true (two pages, 340 × 220); col; title
function book(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { col: '#2E6B9A', open: false, title: '' });
  let g = '';
  if (o.open) {
    g += S.path('M0 -100 Q-80 -124 -170 -104 L-170 110 Q-80 92 0 112 Q80 92 170 110 L170 -104 Q80 -124 0 -100 Z', ol(o.col, 6));
    g += S.path('M0 -92 Q-76 -114 -158 -96 L-158 98 Q-76 82 0 100 Z M0 -92 Q76 -114 158 -96 L158 98 Q76 82 0 100 Z', ol('#FFF8EA', 5));
    let lines = '';
    for (let i = 0; i < 6; i++) lines += `M-140 ${-70 + i * 26} Q-76 ${-84 + i * 26} -20 ${-72 + i * 26} M20 ${-72 + i * 26} Q76 ${-84 + i * 26} 140 ${-70 + i * 26} `;
    g += S.path(lines, ln(4, '#C8CCD8')) + S.path('M0 -100 L0 112', ln(5));
  } else {
    g += S.path(poly([[-90, -120], [90, -120], [90, 120], [-90, 120]], 10), ol(o.col, 6)) + S.path('M-70 -120 L-70 120', ln(5, shade(o.col, 0.75))) + S.rect(-50, -70, 120, 50, 6, ol('#FFF3DC', 4));
    if (o.title) g += TF(esc(o.title), 10, -38, 22, LINE);
    g += S.path('M90 -110 L100 -100 L100 112 L90 120', ol('#FFF8EA', 4));
  }
  return place(o, g);
}

// ====================================================================== DEVICES
const DEVICE_SCREENS = { phone: [176, 340], gamingPC: [660, 372], tablet: [300, 420] };
function screenBox(x0, y0, w, h, r, screen, opts = {}) {
  const id = cid('s');
  const inner = typeof screen === 'function' ? screen(w, h) : (screen || '');
  let o = S.clipDef(id, S.rect(x0, y0, w, h, r));
  let body = S.rect(x0, y0, w, h, 0, { fill: opts.bg || 'url(#exScreen)' });
  if (!inner && opts.idle) body += S.g(opts.idle, `translate(${f(x0)} ${f(y0)})`);
  body += inner ? S.g(inner, `translate(${f(x0)} ${f(y0)})`) : '';
  if (opts.off) body += S.rect(x0, y0, w, h, 0, { fill: '#0B0D18', opacity: f(clamp(opts.off, 0, 1)) });
  body += S.path(`M${f(x0 + w * 0.62)} ${f(y0)} L${f(x0 + w * 0.82)} ${f(y0)} L${f(x0 + w * 0.5)} ${f(y0 + h)} L${f(x0 + w * 0.3)} ${f(y0 + h)} Z`, { fill: '#FFFFFF', opacity: 0.06 });
  o += S.g(body, null, { 'clip-path': `url(#${id})` });
  return o;
}
// idle picture: a Brainrot-Base-ish lobby (candy sky, a belt with little boxes, the title)
function brainrotIdle(w, h) {
  let o = S.rect(0, 0, w, h, 0, { fill: '#6A4AE0' }) + S.rect(0, h * 0.62, w, h * 0.38, 0, { fill: '#46C46A' });
  o += S.circle(w * 0.85, h * 0.2, h * 0.09, { fill: '#FFE14D' });
  o += S.rect(-10, h * 0.56, w + 20, h * 0.1, 0, ol('#3A3D4A', 4)) + S.path(Array.from({ length: 12 }, (_, i) => `M${f(i * w / 10)} ${f(h * 0.57)} L${f(i * w / 10 - 14)} ${f(h * 0.65)}`).join(' '), ln(3, '#6A6F80'));
  for (let i = 0; i < 4; i++) o += L8().boxCat(w * (0.14 + i * 0.22), h * 0.5, h * 0.0042, { sw: 4, col: ['#D9A060', '#7FB8FF', '#C9A0FF', '#FFC24A'][i] });
  o += T('BRAINROT BASE', w / 2, h * 0.26, h * 0.13, '#FFE14D', { stroke: LINE, 'stroke-width': h * 0.02, 'paint-order': 'stroke' });
  o += S.rect(w * 0.06, h * 0.76, w * 0.3, h * 0.1, h * 0.03, { fill: '#121426', opacity: 0.8 }) + TF('$ 1 / s', w * 0.21, h * 0.835, h * 0.06, '#3BD16F');
  return o;
}
const spill = (x0, y0, w, h, col, k) => (k > 0 ? S.path(`M${f(x0)} ${f(y0 + h)} L${f(x0 + w)} ${f(y0 + h)} L${f(x0 + w + w * 0.4)} ${f(y0 + h * 1.9)} L${f(x0 - w * 0.4)} ${f(y0 + h * 1.9)} Z`, { fill: col, opacity: f(0.06 * k) }) + S.rect(x0 - 18, y0 - 18, w + 36, h + 36, 30, { fill: col, opacity: f(0.12 * k) }) : '');
// the hero's gaming PC: a wide monitor on a stand, an RGB tower to the right, keyboard + mouse. Anchor = bottom centre of the monitor
// stand on the desk · monitor 760 wide. screen 660 × 372 (DEVICE_SCREENS.gamingPC); t cycles the RGB; glow 0..1; off 0..1;
// tower / keyboard / mouse: false to hide; sticker: true (a box-cat sticker on the bezel). The conveyor belt comes OUT of the screen:
// pcAnchors(o) gives the exact screen rectangle and the belt exit in the caller's space.
const PC = { screen: [-330, -560, 660, 372], beltExit: [0, -188], beltW: 420 };
function gamingPC(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { screen: null, glow: 0, t: 0, tower: true, keyboard: true, mouse: true, off: 0, sticker: true, shake: 0 });
  const [sx0, sy0, sw, sh] = PC.screen;
  const rgb = ['#FF3B6B', '#FF8A1F', '#FFE14D', '#3BD16F', '#3DF2FF', '#7A5CFF', '#FF4FD8'];
  const rc = (k) => rgb[Math.floor(((o.t * 2 + k) % rgb.length + rgb.length) % rgb.length)];
  let g = '';
  if (o.tower) {
    g += S.path(poly([[420, -500], [610, -500], [610, 0], [420, 0]], 18), ol('#1B1D26', 8));
    g += S.rect(438, -480, 118, 456, 12, { fill: '#262A36', stroke: rc(0), 'stroke-width': 6 });
    for (let i = 0; i < 3; i++) { const cy = -400 + i * 140; g += S.circle(497, cy, 48, { fill: 'none', stroke: rc(i + 1), 'stroke-width': 8 }) + S.path(`M${497 - 32} ${cy} L${497 + 32} ${cy} M497 ${cy - 32} L497 ${cy + 32}`, { ...ln(6, '#454A58'), transform: `rotate(${f(o.t * 400 + i * 30)} 497 ${cy})` }); }
    g += S.rect(574, -470, 22, 130, 6, { fill: rc(3) }) + S.circle(585, -40, 10, { fill: rc(5) });
  }
  g += S.path(poly([[-120, -12], [120, -12], [140, 0], [-140, 0]], 6), ol('#2A2E3A', 7)) + S.path(poly([[-36, -170], [36, -170], [26, -12], [-26, -12]], 6), ol('#2A2E3A', 6));
  g += S.path(poly([[-380, -584], [380, -584], [380, -164], [-380, -164]], 22), ol('#1B1D26', 9));
  g += screenBox(sx0, sy0, sw, sh, 10, o.screen, { idle: o.screen ? '' : brainrotIdle(sw, sh), off: o.off });
  g += S.rect(-380, -186, 760, 14, 4, { fill: rc(2), opacity: 0.9 }) + S.circle(350, -176, 5, { fill: o.off >= 1 ? '#5A5F6E' : '#3BD16F' });
  if (o.sticker) g += S.g(L8().boxCat(0, 0, 0.7, { sw: 4 }), 'translate(-344 -206) rotate(-10)');
  if (o.keyboard) {
    g += S.path(poly([[-310, 16], [310, 16], [332, 70], [-332, 70]], 12), ol('#1B1D26', 7));
    let keys = '';
    for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) keys += `M${f(-290 + i * 41 + r * 4)} ${28 + r * 13} h30 `;
    g += S.path(keys, ln(7, '#3A3F4E')) + S.path('M-300 64 L300 64', ln(4, rc(4)));
  }
  if (o.mouse) g += S.path('M400 30 Q400 10 430 10 Q460 10 460 30 L460 56 Q460 74 430 74 Q400 74 400 56 Z', ol('#1B1D26', 6)) + S.path('M430 12 L430 34', ln(4, rc(6)));
  g += spill(sx0, sy0, sw, sh, '#9FD8FF', o.glow);
  const sk = o.shake ? `translate(${f(Math.sin(o.t * 60) * 6 * o.shake)} ${f(Math.cos(o.t * 47) * 4 * o.shake)})` : null;
  return place(o, sk ? S.g(g, sk) : g);
}
// where things are on a gamingPC drawn with the same { x, y, s, rot }: screen = {x, y, w, h} (screen space, unrotated box),
// monitorFace = centre of the screen, beltExit = {x, y, w} the middle of the screen's bottom edge where the belt slides out
function pcAnchors(...args) {
  const o = A(args, ['x', 'y', 's', 'rot']);
  const [sx0, sy0, sw, sh] = PC.screen;
  const tl = toSpace(o, [sx0, sy0]);
  const c = toSpace(o, [sx0 + sw / 2, sy0 + sh / 2]);
  const be = toSpace(o, [0, sy0 + sh]);
  return { screen: { x: tl[0], y: tl[1], w: sw * o.s, h: sh * o.s }, monitorFace: { x: c[0], y: c[1] }, beltExit: { x: be[0], y: be[1], w: PC.beltW * o.s }, keyboard: { x: toSpace(o, [0, 40])[0], y: toSpace(o, [0, 40])[1] } };
}
// a gaming headset on its own (anchor = bottom centre; view 'front' | 'side'); glow colours like the worn one
function headset(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { col: '#2A2A35', glow: '#3DF2FF', glow2: '#FF4FD8', view: 'front' });
  let g = S.path('M-150 -110 Q-150 -300 0 -300 Q150 -300 150 -110', ln(36)) + S.path('M-150 -110 Q-150 -300 0 -300 Q150 -300 150 -110', ln(24, o.col));
  for (const x of [-150, 150]) g += S.path(poly([[x - 44, -180], [x + 44, -180], [x + 44, 0], [x - 44, 0]], 36), ol(o.col, 7)) + S.path(poly([[x - 26, -156], [x + 26, -156], [x + 26, -24], [x - 26, -24]], 22), { fill: o.glow, opacity: 0.85 }) + S.path(poly([[x - 13, -140], [x + 13, -140], [x + 13, -40], [x - 13, -40]], 12), { fill: o.glow2 });
  g += band('M-150 -40 Q-120 30 -40 40', 7, o.col) + S.ellipse(-36, 40, 17, 15, ol(o.glow2, 5));
  return place(o, g);
}
// a smartphone (anchor = centre · 208 × 392). face 'screen' (176 × 340) | 'back' (box-cat sticker); col; screen; glow; off
function phone(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { face: 'screen', screen: null, glow: 0, col: '#2BB5A0', off: 0 });
  const [sw, sh] = DEVICE_SCREENS.phone;
  let g = S.path(poly([[-104, -196], [104, -196], [104, 196], [-104, 196]], 34), ol(o.col, 7));
  if (o.face === 'back') {
    g += S.path(poly([[-84, -178], [-30, -178], [-30, -124], [-84, -124]], 14), ol('#1E2230', 5)) + S.circle(-57, -151, 12, { fill: '#4A6AB8' });
    g += S.g(L8().boxCat(0, 0, 1.4, { sw: 5 }), 'translate(10 40) rotate(-8)');
  } else {
    g += S.rect(-96, -188, 192, 376, 26, { fill: '#1E2230' });
    g += screenBox(-sw / 2, -sh / 2, sw, sh, 14, o.screen, { idle: o.screen ? '' : brainrotIdle(sw, sh), off: o.off });
    g += S.rect(-30, -184, 60, 12, 6, { fill: '#0B0C10' });
    g += spill(-sw / 2, -sh / 2, sw, sh, '#9FD8FF', o.glow);
  }
  return place(o, g);
}

// a tablet (anchor = centre · 360 × 500; screen 300 × 420). face 'screen' | 'back'; landscape: true; col; screen; glow; off
function tablet(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { face: 'screen', screen: null, glow: 0, col: '#3A4A6A', landscape: false, off: 0 });
  const [sw, sh] = DEVICE_SCREENS.tablet;
  let g = S.path(poly([[-180, -250], [180, -250], [180, 250], [-180, 250]], 40), ol(o.col, 8));
  if (o.face === 'back') g += S.circle(-118, -196, 20, ol('#1E2230', 5)) + S.circle(-118, -196, 8, { fill: '#4A6AB8' }) + S.g(L8().boxCat(0, 0, 2, { sw: 5 }), 'translate(10 40) rotate(-8)');
  else g += S.rect(-166, -236, 332, 472, 30, { fill: '#1E2230' }) + screenBox(-sw / 2, -sh / 2, sw, sh, 12, o.screen, { idle: o.screen ? '' : brainrotIdle(sw, sh), off: o.off }) + S.circle(0, -226, 5, { fill: '#3A3F4E' }) + spill(-sw / 2, -sh / 2, sw, sh, '#9FD8FF', o.glow);
  return place({ ...o, rot: o.rot + (o.landscape ? 90 : 0) }, g);
}

// ====================================================================== MR. GRUBB
// a watering can (anchor = the top handle grip; spout to −x). pour 0..1 tilts it and pours drops (t animates)
function wateringCan(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { pour: 0, t: 0, col: '#5EA86A' });
  const k = clamp(o.pour, 0, 1);
  let g = S.path('M-80 60 L-190 -20 L-180 -34 L-70 34 Z', ol(o.col, 6)) + S.g(S.path('M-24 -22 L24 -22 L24 22 L-24 22 Z', ol(shade(o.col, 0.85), 5)) + S.path('M24 -22 L24 22', ln(0)), 'translate(-198 -28) rotate(-36)') + S.path(`M${-214} ${-40} h0.1 M-206 -24 h0.1 M-196 -50 h0.1`, ln(5, '#2A3A2A'));
  g += clipped(poly([[-90, 20], [90, 20], [80, 200], [-80, 200]], 16), o.col, S.path('M-90 70 L90 70 M-90 150 L90 150', ln(5, shade(o.col, 0.82))) + S.rect(40, 10, 50, 200, 0, { fill: '#000', opacity: 0.1 }), 6);
  g += S.ellipse(0, 20, 90, 18, ol(shade(o.col, 0.85), 6));
  g += band('M-60 20 Q-50 -60 0 -60 Q50 -60 60 20', 14, shade(o.col, 0.8), 8);
  g += band('M86 40 Q140 60 120 150 Q110 180 84 176', 14, shade(o.col, 0.8), 8);
  if (k > 0.05) {
    let d = '';
    for (let i = 0; i < 9; i++) { const u = ((o.t * 1.8 + i / 9) % 1), x = -220 - 40 * u + (i % 3 - 1) * 16, y = -20 + u * 260; d += dotD(x, y, 7); }
    g += S.path(d, { fill: '#8AD8FF', stroke: LINE, 'stroke-width': 2.5, opacity: f(k) });
  }
  return place({ ...o, rot: o.rot - 30 * k }, S.g(g, 'translate(0 60)'));
}
// a clay pot of petunias (anchor = bottom centre · 220 wide, 300 tall). eaten 0..1 (bitten-off stalks, a slime trail), parmesan 0..1
function petuniaPot(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { eaten: 0, parmesan: 0, t: 0, cols: ['#C04AD8', '#FF6FAE', '#8A5CFF', '#FF8FC0'] });
  const e = clamp(o.eaten, 0, 1), pm = clamp(o.parmesan, 0, 1);
  let g = '';
  const fl = [[-70, -200], [-20, -240], [40, -220], [84, -186], [0, -180], [-96, -160], [60, -260]];
  fl.forEach(([x, y], i) => {
    const gone = hash(i + 5) < e;
    g += S.path(`M${x * 0.5} -110 Q${x * 0.7} ${(y - 110) / 2} ${x} ${gone ? y + 70 : y}`, ln(9)) + S.path(`M${x * 0.5} -110 Q${x * 0.7} ${(y - 110) / 2} ${x} ${gone ? y + 70 : y}`, ln(5, '#5DA04A'));
    if (!gone) {
      const c = o.cols[i % o.cols.length];
      for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2 + i; g += S.ellipse(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 18, 18, ol(c, 4)); }
      g += S.circle(x, y, 10, ol('#FFE14D', 3.5)) + S.path(`M${x - 4} ${y - 4} l8 8`, ln(3, shade(c, 0.7)));
    } else g += S.path(`M${x - 8} ${y + 70} l6 -10 l4 8 l6 -8`, ln(4, '#5DA04A'));
  });
  for (const [x, y, r] of [[-60, -126, 30], [50, -130, 32], [-10, -140, 26]]) g += S.path(`M${x - r} ${y} Q${x - r * 0.4} ${y - r * 1.3} ${x} ${y - r * 0.4} Q${x + r * 0.4} ${y - r * 1.3} ${x + r} ${y} Q${x} ${y + 14} ${x - r} ${y} Z`, ol('#6FAE4E', 4.5));
  g += clipped(poly([[-110, -120], [110, -120], [86, 0], [-86, 0]], 10), '#D9784A', S.rect(-130, -120, 260, 34, 0, { fill: '#C2643A' }) + S.path('M-130 -86 L130 -86', ln(5)) + S.rect(50, -130, 40, 140, 0, { fill: '#000', opacity: 0.1 }), 6);
  if (e > 0.3) g += S.path('M110 -60 Q160 -50 220 -70', { ...ln(16, '#BFF5FF'), opacity: 0.6 });
  if (pm > 0.02) g += S.path(Array.from({ length: Math.round(6 + 24 * pm) }, (_, i) => dotD(-110 + hash(i) * 220, -280 + hash(i + 40) * 170, 5 + 4 * hash(i + 9))).join(''), { fill: '#FFFBEA', stroke: LINE, 'stroke-width': 2 }) + (pm > 0.5 ? puffs([[-40, -124, 20 * pm], [10, -130, 26 * pm], [60, -124, 18 * pm]], '#FFFBEA', 4) : '');
  return place(o, g);
}

// ====================================================================== FOOD · DELIVERIES · SCHOOL
// cut bite marks out of a prop (the shapes in `holes` become transparent)
function bitten(g, holes) {
  const id = cid('b');
  return S.el('clipPath', { id }, S.path(`M-2000 -2000 H2000 V2000 H-2000 Z ${holes}`, { 'clip-rule': 'evenodd' })) + S.g(g, null, { 'clip-path': `url(#${id})` });
}
// a pizza slice (anchor = centre; the tip points down +y) · 200 × 230. bite 0..1 nibbles the crust end
function pizzaSlice(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { bite: 0, drip: true });
  let g = S.path('M-100 -90 Q0 -112 100 -90 L0 130 Z', ol('#FFC24A', 6));
  g += S.path('M-108 -92 Q0 -128 108 -92 Q112 -72 96 -70 Q0 -92 -96 -70 Q-112 -72 -108 -92 Z', ol('#D9883A', 6));
  for (const [x, y] of [[-40, -40], [30, -30], [-6, 20], [14, 70]]) g += S.circle(x, y, 18, ol('#E8453C', 4)) + S.circle(x - 5, y - 5, 4, { fill: '#FF8F8F' });
  if (o.drip) g += S.path('M60 -40 Q70 10 62 30 Q56 40 52 28 Q50 0 44 -30 Z', ol('#FFD86A', 4));
  if (o.bite > 0) { const b = o.bite; g = bitten(g, `M${f(-110 + 200 * (1 - b))} -150 a30 30 0 0 0 0 60 a30 30 0 0 0 34 0 a30 30 0 0 0 34 -60 Z`); }
  return place(o, g);
}
// a cardboard delivery box (anchor = bottom centre). w, h, label ('TV', 'HOT TUB', ...), fragile: true, flaps: open top
function deliveryBox(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { w: 300, h: 220, label: '', fragile: true, flaps: false });
  const w = o.w, h = o.h;
  let g = '';
  if (o.flaps) g += S.path(`M${-w / 2} ${-h} L${-w / 2 - 40} ${-h - 70} L${-w / 2 + 60} ${-h - 70} L${-w / 2 + 70} ${-h} Z M${w / 2} ${-h} L${w / 2 + 40} ${-h - 70} L${w / 2 - 60} ${-h - 70} L${w / 2 - 70} ${-h} Z`, ol('#C89A5E', 5));
  g += clipped(poly([[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]], 6), '#D9AA6A', S.rect(-30, -h - 10, 60, h + 20, 0, { fill: '#E8C890' }) + S.path(`M-30 ${-h} L-30 0 M30 ${-h} L30 0`, ln(3, '#B88A50')) + S.rect(w / 2 - 50, -h, 50, h, 0, { fill: '#000', opacity: 0.08 }), 6);
  if (o.label) g += T(esc(o.label), -w * 0.24, -h * 0.42, Math.min(60, w * 0.16), '#3A2A1A');
  if (o.fragile) g += S.g(S.path('M0 -24 L-18 0 L-6 0 L-6 22 L6 22 L6 0 L18 0 Z', ol('#E8453C', 3)) + S.path('M30 -24 L12 0 L24 0 L24 22 L36 22 L36 0 L48 0 Z', ol('#E8453C', 3)), `translate(${f(w * 0.22)} ${f(-h * 0.5)}) scale(0.8)`);
  return place(o, g);
}
// the hero's homework notebook (anchor = centre · 260 × 320). open: true (two pages of maths), chewed 0..1 (bite marks: the Legendary
// ate it), name
function homework(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { open: false, chewed: 0, col: '#3B82C4', name: 'HOMEWORK' });
  let g = '';
  if (o.open) {
    g += S.path(poly([[-260, -150], [260, -150], [260, 150], [-260, 150]], 10), ol(o.col, 6)) + S.path(poly([[-246, -140], [-6, -140], [-6, 140], [-246, 140]], 4), ol('#FFFFFF', 4)) + S.path(poly([[6, -140], [246, -140], [246, 140], [6, 140]], 4), ol('#FFFFFF', 4));
    let d = '';
    for (let i = 0; i < 8; i++) d += `M-236 ${-112 + i * 32} L-16 ${-112 + i * 32} M16 ${-112 + i * 32} L236 ${-112 + i * 32} `;
    g += S.path(d, ln(3, '#BFDcff')) + TF('2x + 5 = ?', -126, -80, 30, '#3A3D4A') + TF('7 × 8 =', 126, -80, 30, '#3A3D4A') + S.path('M-200 -20 q20 -20 40 0 t40 0 t40 0', ln(4, '#3A3D4A'));
    for (let i = 0; i < 9; i++) g += S.circle(0, -124 + i * 31, 7, { fill: 'none', stroke: '#9AA4B4', 'stroke-width': 4 });
  } else {
    g += S.path(poly([[-130, -160], [130, -160], [130, 160], [-130, 160]], 10), ol(o.col, 6)) + S.rect(-80, -90, 170, 60, 8, ol('#FFFFFF', 4)) + TF(esc(o.name), 5, -50, 28, LINE);
    for (let i = 0; i < 9; i++) g += S.circle(-130, -132 + i * 33, 9, { fill: 'none', stroke: '#9AA4B4', 'stroke-width': 5 });
    g += S.path('M-60 40 L80 40 M-60 70 L60 70', ln(5, shade(o.col, 0.75)));
  }
  if (o.chewed > 0) {
    const n = Math.round(1 + 3 * o.chewed);
    let d = '';
    for (let i = 0; i < n; i++) { const x = (o.open ? 230 : 110) - i * 44, y = (o.open ? -166 : -176) + i * 20; d += `M${x} ${y} a34 34 0 0 0 30 52 a34 34 0 0 0 40 -10 a34 34 0 0 0 0 -52 Z `; }
    g = bitten(g, d);
    if (o.chewed > 0.5) g += S.path(`M${o.open ? 200 : 80} ${o.open ? -40 : -40} q8 10 4 22`, ln(6, '#8AD8FF'));
  }
  return place(o, g);
}
// the anchor's stack of news papers (anchor = centre · 220 × 290); shuffle 0..1 fans them out
function papers(...args) {
  const o = A(args, ['x', 'y', 's', 'rot'], { shuffle: 0 });
  let g = '';
  for (let i = 2; i >= 0; i--) {
    const r = (i - 1) * 4 * (1 + 5 * o.shuffle), dx = (i - 1) * 10 * (1 + 3 * o.shuffle);
    let p = S.path(poly([[-110, -145], [110, -145], [110, 145], [-110, 145]], 4), ol('#FFFFFF', 5));
    if (i === 0) { let d = ''; for (let j = 0; j < 7; j++) d += `M-84 ${-96 + j * 30} L${j % 3 === 2 ? 30 : 84} ${-96 + j * 30} `; p += S.rect(-84, -130, 120, 18, 4, { fill: '#D7263D' }) + S.path(d, ln(5, '#C8CCD8')); }
    g += S.g(p, `translate(${f(dx)} 0) rotate(${f(r)})`);
  }
  return place(o, g);
}
// a messenger bag for the mail carrier (BODY space: strap over the shoulder, the bag at the hip); view
function mailBag(view = 'front', turn = 0, col = '#2E4A7A') {
  const cx = turn * 30;
  if (view === 'side') return band('M-40 -520 L60 -330', 12, shade(col, 0.8), 6) + clipped(poly([[0, -360], [150, -360], [150, -230], [0, -230]], 14), col, S.rect(0, -362, 150, 50, 0, { fill: shade(col, 0.85) }) + S.path('M0 -312 L150 -312', ln(4)), 6);
  if (view === 'back') return band('M80 -540 L-100 -340', 12, shade(col, 0.8), 6);
  return band(`M${f(cx - 80)} -540 L${f(cx + 90)} -340`, 12, shade(col, 0.8), 6) + clipped(poly([[cx + 40, -380], [cx + 190, -380], [cx + 186, -240], [cx + 44, -240]], 14), col, S.rect(cx + 30, -382, 170, 54, 0, { fill: shade(col, 0.85) }) + S.path(`M${f(cx + 30)} -328 L${f(cx + 200)} -328`, ln(4)) + S.path(`M${f(cx + 70)} -300 L${f(cx + 160)} -300 L${f(cx + 160)} -260 L${f(cx + 70)} -260 Z`, ol('#FFFFFF', 3.5)), 6);
}

module.exports = {
  DEFS, A, toSpace, DEVICE_SCREENS, screenBox, brainrotIdle, PC, SHOEBOX, BIKE, bikePedals,
  coin, coinSpill,
  shoeboxBed, teapot, teacup, teaSet, tinyHat, crayonDrawing,
  mug, mugRim, bbqFork, bbqForkTip, shovel,
  pizzaBox, fishingRod, rodTip, rodHook, plunger, fakeMustache, squeegee, grapplingHook, hookPack, capProp, skateboard,
  bicycle, keychain, book,
  gamingPC, pcAnchors, headset, phone, tablet,
  wateringCan, petuniaPot,
  pizzaSlice, deliveryBox, homework, papers, mailBag,
};
