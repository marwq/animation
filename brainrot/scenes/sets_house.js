// HOUSE sets for "What If Your BRAINROTS Came to Life?".   Reference: docs/SETS_HOUSE.md   Contact sheet: concept/sets_house.png
//
// The hero's family house (a NEW family — nothing from earlier videos): YOUR violet gamer bedroom (THE main set: the big
// monitor the conveyor belt comes out of, the window it leaves through, the SOCK drawer, BRAINROT BASE posters, the shelf of
// brainrot figurines, the lime coin duvet), Lulu's pastel room (candy-stripe walls, crayon Scatolinos, the tea-party table,
// the shoe-box bed, the star night light), the retro kitchen (tomato-red cabinets, sky tiles, mint checker floor, the mint
// retro FRIDGE), the upstairs hallway (YOUR door, the bathroom door + its laser grid, the stairs, Lulu's door), the front
// porch close (teal door 27, the lock-timer spot, the doormat) and the whole house on the street (butter-yellow siding,
// plum roof, chimney + antenna, the belt out of YOUR window).
//
// Every set is drawn in WORLD SPACE for the full 1920x1080 frame (camera at rest = the frame). Room sets are padded far past
// the frame (x -900..2820, y -700..1800) so zoom-outs to ~0.55 and pans never show a gap. `t` = absolute seconds, used ONLY
// for idle motion (curtains, steam, LEDs, the siren, flicker, bubbles, birds, smoke). Static gradients / patterns live in
// DEFS (ids `sh*`; scenes/main.js loads them automatically).
//
// ROOM sets (fixed world, you apply the camera):  set(t, o) -> svg of all layers;  set.layers(t, o) ->
//   { bg, mid, front, coins, fg, light }
//   bg    — what is seen through windows / the roof hole (sky, street)     draw with view(cam, bg, 0.8)
//   mid   — the room: walls, floor, furniture, props, the BACK part of the coin flood          view(cam, mid, 1)
//   front — furniture FRONTS (bed duvet, chair back, table + cloth, tea table, hot tub, shoe-box blanket, laser beams in
//           front of Dad, the lip of the keyboard hole). Draw it AFTER the characters sitting behind / inside that
//           furniture and BEFORE the characters standing on the FLOOR line.
//   coins — the FRONT part of the coin flood (option `coins`): draw it AFTER the standing characters -> they stand IN the
//           coins (knee-deep at coins 1 on the FLOOR line). '' when there are no coins.
//   fg    — close occluders (usually '')                                   view(cam, fg, 1.15..1.3)
//   light — moonbeams, lamp pools, night darkness, screen glows, flicker, sirens, flashes      draw LAST at k 1
// CAMERA sets (frontDoor, houseExterior): set(t, cam, o) -> svg; set.layers(t, cam, o) -> { bg, mid, fg, light } ALREADY
//   transformed by cam ({ zoom, x, y, fx, fy, sx, sy } straight from K.camKeys / K.shake); anchors carry k: draw on them with
//   K.view(cam, svg, a.k) between L.mid and L.fg; H.toScreen(cam, a) -> where an anchor is on screen right now.
// FLOOR[set] = the stand line (feet y) in the default framing; SPOTS[set] = anchors (seats, props, belt path, spots...).
// Screens take an svg centred on (0,0) of the screen box, or fn(w, h) => svg.
//
// Index:
//   bedroom(t, o)      o: time 'evening'|'night'|'morning'|'day', screen, tvScreen, monitor, glow, glowCol, flicker, alert,
//                      coins, coinsDepth, luxury, defense, alarm, buried, dig, empty, roofHole, storm, drawer, win, door, plug,
//                      backpack, chair, lamp, led, clock, mess, curtains
//   luluRoom(t, o)     o: time 'day'|'evening'|'night'|'morning', empty, tea, shoebox, wiggle, door, nightLight, rain, lamp
//   kitchen(t, o)      o: time 'morning'|'evening'|'day'|'night', fridge 'normal'|'eaten'|'teethMarks', fridgeOpen, food,
//                      meal 'breakfast'|'dinner'|false, coins, coinsDepth, lamp, chairs
//   hallway(t, o)      o: time 'night'|'morning'|'day'|'evening', lasers, alarm, coins, coinsDepth, heroDoor, doorCoins,
//                      bathDoor, railFront, lamp
//   frontDoor(t, cam, o)       o: time 'day'|'evening'|'night'|'morning', door, wet, coins, trucks, porchLight, lockGlow, lockCol
//   houseExterior(t, cam, o)   o: time 'night'|'day'|'evening'|'morning'|'storm', coins, roofHole, dragonCoil, heroWindow,
//                      luluWindow, trucks, belt, alert, stars, smoke, birds
//   props: brainrotTitle, poster, figurine, gamingChair, throneChair, hotTub, giantTV, padlock, chain, siren, energyCan,
//          piggyBank, shoeBoxBed, teaSet, nightLight, crayonSheet, retroFridge, doorPanel, deliveryTruck, heroHouse, nbHouse,
//          skyline, roundTree, shCloud, shBird, streetLamp, windowFrame (the "seen from outside through the window" overlay),
//          coinFloor, coinWade, coinHeap, coinMountain
//   helpers: toScreen, camTf, vis, mix, tone, frameIn, glow, pool, darkRing, seatPose, makeSet, layersOf
'use strict';

const S = require('../rig/svg');
const { f, clamp, lerp } = S;
// the cast's props (bcast, rig/extras.js): the shoe-box bed + the tea set are shared with the characters' hand props so they
// match shot to shot; the set falls back to its own versions if extras is missing
let XP = null;
try { XP = require('../rig/extras'); } catch (e) { XP = null; }

const LINE = '#151515';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const R = (x, y, w, h, r = 0, a = {}) => S.rect(f(x), f(y), f(Math.max(0, w)), f(Math.max(0, h)), r, a);
const P = (d, a = {}) => (d ? S.path(d, a) : '');
const E = (cx, cy, rx, ry, a = {}) => S.ellipse(f(cx), f(cy), f(Math.max(0, rx)), f(Math.max(0, ry)), a);
const CI = (cx, cy, r, a = {}) => S.circle(f(cx), f(cy), f(Math.max(0, r)), a);
const G = (inner, tf, extra) => (inner ? S.g(inner, tf, extra) : '');
const T = (s, x, y, size, fill, extra = {}) => S.el('text', { x: f(x), y: f(y), 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, esc(s));
const TF = (s, x, y, size, fill, extra = {}) => S.el('text', { x: f(x), y: f(y), 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, esc(s));
const OUTX = (w = 8, col = LINE) => ({ stroke: col, 'stroke-width': w, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const md = (a, n) => ((a % n) + n) % n;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const b01 = (v, d = 0) => (v === true ? 1 : v === false || v === undefined || v === null ? d : clamp(+v, 0, 1));
const tr = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const outBack = (u) => { u = clamp(u, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };

// path-data builders (batch many shapes of one style into ONE <path>)
const dR = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
function dRR(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!r) return dR(x, y, w, h);
  const a = `a${f(r)} ${f(r)} 0 0 1`;
  return `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}${a} ${f(r)} ${f(r)}v${f(h - 2 * r)}${a} ${f(-r)} ${f(r)}h${f(-(w - 2 * r))}${a} ${f(-r)} ${f(-r)}v${f(-(h - 2 * r))}${a} ${f(r)} ${f(-r)}Z`;
}
const dC = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0Z`;
const dE = (cx, cy, rx, ry) => `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 1 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 1 ${f(-2 * rx)} 0Z`;
const dP = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
const dL = (pts) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
const dStar = (x, y, r, k = 0.42, n = 5, rot = -90) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? r * k : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } return dP(pts); };
const dHeart = (x, y, s) => `M${f(x)} ${f(y + s * 0.9)} C${f(x - s * 1.3)} ${f(y)} ${f(x - s * 0.7)} ${f(y - s * 0.9)} ${f(x)} ${f(y - s * 0.3)} C${f(x + s * 0.7)} ${f(y - s * 0.9)} ${f(x + s * 1.3)} ${f(y)} ${f(x)} ${f(y + s * 0.9)}Z`;
const dSpark = (x, y, r) => `M${f(x)} ${f(y - r)}Q${f(x + r * 0.16)} ${f(y - r * 0.16)} ${f(x + r)} ${f(y)}Q${f(x + r * 0.16)} ${f(y + r * 0.16)} ${f(x)} ${f(y + r)}Q${f(x - r * 0.16)} ${f(y + r * 0.16)} ${f(x - r)} ${f(y)}Q${f(x - r * 0.16)} ${f(y - r * 0.16)} ${f(x)} ${f(y - r)}Z`;
// one silhouette made of circles + rects with a single outside outline (clouds, bushes, tree crowns, coin heaps)
const blob = (d, fill, w = 6, line = LINE) => P(d, { fill: line, stroke: line, 'stroke-width': f(w * 2), 'stroke-linejoin': 'round' }) + P(d, { fill });

// padded full-cover bounds for ROOM sets
const XL = -900, XR = 2820, YT = -700, YB = 1800;
const cover = (a) => R(XL, YT, XR - XL, YB - YT, 0, a);
const band = (y0, y1, a) => R(XL, y0, XR - XL, y1 - y0, 0, a);

// ---------------------------------------------------------------- colour
const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
function mix(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const A = hx(a), B = hx(b);
  return toHex(A.map((v, i) => lerp(v, B[i], k)));
}
// tone(o) -> a colour transformer + outline helpers for one frame of one set. Every fill goes through it, so one set renders
// in the morning, the evening, at night, in the purple storm night, dimmed or desaturated (sad).
//   o: { morn, eve, night, storm, dim, sad } all 0..1
//   tn.c(col) colour · tn.ol(fill, w) outlined fill · tn.ln(w, col, op) stroke only · tn.fl(col, op) fill only
//   A colour written as '!#RRGGBB' is emissive (lit windows, LEDs, screens, lasers) and is never toned.
function tone(o = {}) {
  const morn = o.morn || 0, eve = o.eve || 0, night = o.night || 0, storm = o.storm || 0, dim = o.dim || 0, sad = o.sad || 0;
  const any = morn + eve + night + storm + dim + sad;
  const cache = new Map();
  const c = (col) => {
    if (typeof col === 'string' && col[0] === '!') return col.slice(1);
    if (!any || typeof col !== 'string' || col[0] !== '#' || col.length !== 7) return col;
    let v = cache.get(col);
    if (v) return v;
    let [r, g, b] = hx(col);
    if (sad) { const L = 0.3 * r + 0.59 * g + 0.11 * b; r = lerp(r, L * 0.8 + 10, sad * 0.55); g = lerp(g, L * 0.8 + 14, sad * 0.55); b = lerp(b, L * 0.8 + 30, sad * 0.55); }
    if (morn) { r = lerp(r, r * 0.97 + 14, morn); g = lerp(g, g * 0.94 + 10, morn); b = lerp(b, b * 0.86 + 6, morn); }
    if (eve) { r = lerp(r, r * 0.9 + 18, eve); g = lerp(g, g * 0.74 + 12, eve); b = lerp(b, b * 0.7 + 26, eve); }
    if (night) { r = lerp(r, r * 0.34 + 14, night); g = lerp(g, g * 0.4 + 20, night); b = lerp(b, b * 0.58 + 54, night); }
    if (storm) { r = lerp(r, r * 0.42 + 34, storm); g = lerp(g, g * 0.32 + 14, storm); b = lerp(b, b * 0.52 + 62, storm); }
    if (dim) { r *= 1 - 0.5 * dim; g *= 1 - 0.47 * dim; b *= 1 - 0.4 * dim; }
    v = toHex([r, g, b]);
    cache.set(col, v);
    return v;
  };
  const dark = night + storm > 0.5;
  const line = dark ? '#0E0C1C' : LINE;
  const ol = (fill, w = 5, extra) => ({ fill: c(fill), stroke: line, 'stroke-width': f(w), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...extra });
  const ln = (w, col = LINE, op) => ({ fill: 'none', stroke: col === LINE ? line : c(col), 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(clamp(op, 0, 1)) } : {}) });
  const fl = (col, op) => (op === undefined ? { fill: c(col) } : { fill: c(col), opacity: f(clamp(op, 0, 1)) });
  return { c, ol, ln, fl, line, morn, eve, night, storm, dim, dark };
}
// the tone + sky id for a set's `time`
function timeTone(time, extra = {}) {
  const k = { night: { night: 0.74 }, storm: { storm: 0.8 }, evening: { eve: 0.62 }, morning: { morn: 0.55 }, day: {} }[time] || {};
  return tone({ ...k, ...extra });
}
const SKY = { night: 'shSkyNight', storm: 'shSkyStorm', evening: 'shSkyEve', morning: 'shSkyMorn', day: 'shSkyDay' };

// ---------------------------------------------------------------- static defs
const DEF = [];
const def = (s) => { DEF.push(s); };
const stops = (st) => st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lg = (id, st, x2 = 0, y2 = 1, extra = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"${extra}>${stops(st)}</linearGradient>`;
const rg = (id, st, extra = '') => `<radialGradient id="${id}"${extra}>${stops(st)}</radialGradient>`;
const pat = (id, w, h, inner, extra = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${extra}>${inner}</pattern>`;

// skies (windows, the roof hole, exteriors)
def(lg('shSkyDay', [[0, '#55A8F2'], [0.6, '#96D2FA'], [1, '#DDF3FF']]));
def(lg('shSkyMorn', [[0, '#8EC2F6'], [0.5, '#CDE8FA'], [0.8, '#FFF0C8'], [1, '#FFD9A0']]));
def(lg('shSkyEve', [[0, '#3A3C8E'], [0.42, '#8A5AB0'], [0.75, '#F08A8E'], [1, '#FFC07A']]));
def(lg('shSkyNight', [[0, '#0B1240'], [0.55, '#1B2A6E'], [1, '#33479A']]));
def(lg('shSkyStorm', [[0, '#140A30'], [0.5, '#3A1A62'], [0.85, '#6A2A78'], [1, '#8A3A6A']]));
def(pat('shStars', 240, 170, '<circle cx="22" cy="28" r="2.4" fill="#FFF"/><circle cx="150" cy="20" r="1.7" fill="#FFF" opacity="0.7"/><circle cx="96" cy="96" r="2.6" fill="#FFF6C8"/><circle cx="210" cy="128" r="1.8" fill="#FFF" opacity="0.8"/><circle cx="54" cy="142" r="1.4" fill="#FFF" opacity="0.6"/><path d="M186 62 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z" fill="#FFF" opacity="0.85"/>'));
// soft glows (small radii only) + beams
def(rg('shGlowWarm', [[0, '#FFE6A0', 0.85], [0.45, '#FFC46A', 0.3], [1, '#FFC060', 0]]));
def(rg('shGlowBlue', [[0, '#C4E4FF', 0.8], [0.45, '#6AA8FF', 0.28], [1, '#5A8CFF', 0]]));
def(rg('shGlowCyan', [[0, '#CFFFFA', 0.85], [0.4, '#4DE8E0', 0.3], [1, '#2AC8D8', 0]]));
def(rg('shGlowPink', [[0, '#FFD0EC', 0.75], [0.45, '#FF7AC8', 0.26], [1, '#FF5AB8', 0]]));
def(rg('shGlowRed', [[0, '#FFB0A8', 0.85], [0.45, '#FF3A3A', 0.32], [1, '#FF2020', 0]]));
def(rg('shGlowGold', [[0, '#FFF4B0', 0.9], [0.45, '#FFD03A', 0.34], [1, '#FFB020', 0]]));
def(rg('shGlowGreen', [[0, '#D8FFC8', 0.8], [0.45, '#6AF06A', 0.26], [1, '#3AD04A', 0]]));
def(rg('shGlowPurple', [[0, '#E8C8FF', 0.8], [0.45, '#A86AFF', 0.28], [1, '#8A4AFF', 0]]));
def(rg('shGlowMoon', [[0, '#EAF0FF', 0.6], [0.5, '#B8C8FF', 0.18], [1, '#B8C8FF', 0]]));
def(rg('shGlowWhite', [[0, '#FFFFFF', 0.9], [0.45, '#FFFFFF', 0.28], [1, '#FFFFFF', 0]]));
def(lg('shShine', [[0, '#FFFFFF', 0.3], [0.5, '#FFFFFF', 0]], 1, 1));
def(lg('shBeamSun', [[0, '#FFF0C0', 0.7], [1, '#FFF0C0', 0]]));
def(lg('shBeamMoon', [[0, '#C8D8FF', 0.5], [1, '#C8D8FF', 0]]));
def(lg('shBeamScreen', [[0, '#A8E8FF', 0.55], [1, '#A8E8FF', 0]]));
def(lg('shBeamRed', [[0, '#FF6A5A', 0.6], [1, '#FF3A3A', 0]]));
def(lg('shRGB', [[0, '#FF4FB8'], [0.25, '#A05CFF'], [0.5, '#33D0FF'], [0.75, '#5DFF8A'], [1, '#FFC43B']], 1, 0));
def(lg('shRainbowV', [[0, '#FF4F6E'], [0.2, '#FFA03A'], [0.4, '#FFE34A'], [0.6, '#4AE07A'], [0.8, '#3AA8FF'], [1, '#A05CFF']]));
def(lg('shScreenOff', [[0, '#272B3E'], [1, '#0F1119']]));
def(lg('shTitleSky', [[0, '#3A1E8A'], [0.6, '#8A3AC8'], [1, '#FF7AB8']]));
def(lg('shCoinFace', [[0, '#FFE36A'], [1, '#F2A81E']]));
def(lg('shGoldV', [[0, '#FFE680'], [0.5, '#FFC93C'], [1, '#D89414']]));
// textures (semi-transparent overlays so they work on any toned colour)
def(pat('shGrain', 260, 52, '<path d="M0 51 H260 M0 25 Q50 20 100 26 T200 23 T260 25" stroke="#000" stroke-width="2.5" opacity="0.1" fill="none"/><path d="M160 0 V25 M70 25 V51" stroke="#000" stroke-width="2.5" opacity="0.12"/>'));
def(pat('shBoards', 58, 200, '<path d="M0 0 V200" stroke="#000" stroke-width="3" opacity="0.18"/><path d="M5 0 V200" stroke="#FFF" stroke-width="2" opacity="0.12"/>'));
def(pat('shPlus', 90, 90, '<path d="M20 14 v12 M14 20 h12" stroke="#FFF" stroke-width="3.2" stroke-linecap="round" opacity="0.28"/><path d="M65 59 v12 M59 65 h12" stroke="#FFF" stroke-width="3.2" stroke-linecap="round" opacity="0.28"/><circle cx="66" cy="20" r="2.6" fill="#FFF" opacity="0.22"/><circle cx="20" cy="66" r="2.6" fill="#FFF" opacity="0.22"/>'));
def(pat('shCoinDuvet', 84, 84, '<circle cx="21" cy="21" r="9" fill="#FFD84A" stroke="#C79A1A" stroke-width="2.4"/><path d="M18 17 h6 M18 21 h6 M18 25 h6" stroke="#C79A1A" stroke-width="1.8"/><circle cx="63" cy="63" r="9" fill="#FFD84A" stroke="#C79A1A" stroke-width="2.4"/><path d="M60 59 h6 M60 63 h6 M60 67 h6" stroke="#C79A1A" stroke-width="1.8"/><path d="M50 18 l6 6 l6 -6 l6 6 M8 60 l6 6 l6 -6 l6 6" stroke="#3E8A2A" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>'));
def(pat('shStarsCurtain', 70, 80, '<path d="M18 14 l3.5 7.5 l8 1 l-6 5.5 l1.6 8 l-7.1 -4 l-7.1 4 l1.6 -8 l-6 -5.5 l8 -1 Z" fill="#FFF" opacity="0.5"/><circle cx="52" cy="58" r="3.4" fill="#FFF" opacity="0.45"/>'));
def(pat('shStripePink', 64, 64, '<rect width="22" height="64" fill="#FFF" opacity="0.34"/><circle cx="43" cy="16" r="3.2" fill="#FFF" opacity="0.5"/><circle cx="43" cy="48" r="3.2" fill="#FFF" opacity="0.5"/>'));
def(pat('shHeartsSm', 72, 64, '<path d="M18 26 C6 18 10 6 18 12 C26 6 30 18 18 26 Z" fill="#FFF" opacity="0.7"/><path d="M54 58 C42 50 46 38 54 44 C62 38 66 50 54 58 Z" fill="#FFF" opacity="0.7"/>'));
def(pat('shGingham', 40, 40, '<rect width="20" height="40" fill="#FFF" opacity="0.42"/><rect width="40" height="20" fill="#FFF" opacity="0.42"/>'));
def(pat('shTiles', 60, 34, '<rect width="60" height="34" fill="#A9DDF2"/><path d="M0 33 H60 M0 16 H60 M30 0 V16 M0 16 V33 M60 16 V33" stroke="#FFFFFF" stroke-width="3.2" fill="none"/><path d="M3 3 h20" stroke="#FFF" stroke-width="2.4" opacity="0.6"/>'));
def(pat('shChecker', 120, 120, '<rect width="120" height="120" fill="#FFF8EC"/><rect width="60" height="60" fill="#BCE6D4"/><rect x="60" y="60" width="60" height="60" fill="#BCE6D4"/>', ' patternTransform="scale(1 0.42) rotate(0)"'));
def(pat('shVine', 120, 120, '<path d="M10 110 Q30 80 20 60 Q10 40 34 20" stroke="#FFF" stroke-width="3" fill="none" opacity="0.32"/><path d="M20 60 q14 -6 18 4 q-12 6 -18 -4 Z M24 36 q-14 -2 -14 -12 q12 2 14 12 Z M80 90 q14 -6 18 4 q-12 6 -18 -4 Z" fill="#FFF" opacity="0.32"/><circle cx="86" cy="30" r="3" fill="#FFF" opacity="0.3"/>'));
def(pat('shRunner', 60, 40, '<path d="M0 20 L15 8 L30 20 L45 8 L60 20 M0 32 L15 20 L30 32 L45 20 L60 32" stroke="#FFF" stroke-width="3" fill="none" opacity="0.28" stroke-linejoin="round"/>'));
def(pat('shSiding', 40, 30, '<path d="M0 28 H40" stroke="#000" stroke-width="3" opacity="0.13"/><path d="M0 2 H40" stroke="#FFF" stroke-width="2" opacity="0.24"/>'));
def(pat('shShingle', 48, 28, '<path d="M0 26 H48 M24 0 V13 M0 13 H48 M12 13 V26 M36 13 V26" stroke="#000" stroke-width="2.5" opacity="0.18" fill="none"/>'));
def(pat('shBrick', 60, 30, '<path d="M0 14 H60 M0 29 H60 M30 0 V14 M0 14 V29 M60 14 V29" stroke="#000" stroke-width="2.5" opacity="0.16" fill="none"/>'));
def(pat('shLawn', 76, 46, '<path d="M8 34 l4 -12 l4 12 M42 16 l3 -10 l3 10 M58 40 l3 -9 l3 9" stroke="#1E6B2A" stroke-width="2.5" fill="none" opacity="0.24" stroke-linejoin="round"/>'));
def(pat('shRoad', 140, 70, '<circle cx="14" cy="10" r="2" fill="#FFF" opacity="0.1"/><circle cx="92" cy="48" r="2.5" fill="#000" opacity="0.12"/><circle cx="58" cy="26" r="1.6" fill="#FFF" opacity="0.08"/><circle cx="120" cy="14" r="2" fill="#000" opacity="0.1"/>'));
def(pat('shRugDots', 34, 34, '<circle cx="8" cy="8" r="2" fill="#000" opacity="0.08"/><circle cx="25" cy="25" r="2" fill="#FFF" opacity="0.14"/>'));
def(pat('shPorch', 900, 26, '<path d="M0 25 H900" stroke="#000" stroke-width="2.5" opacity="0.18"/><path d="M0 3 H900" stroke="#FFF" stroke-width="2" opacity="0.2"/><path d="M220 3 V25 M610 3 V25" stroke="#000" stroke-width="2" opacity="0.14"/>'));
// the coin flood: near (big) + far (small) coin carpets on a dark-gold base
const coinTile = (w, h, r, ry) => {
  const cs = [[0.25, 0.3], [0.75, 0.8], [0.75, -0.2], [-0.25, 0.8], [1.25, 0.3], [0.5, 0.55], [0, 0.05], [1, 0.05], [0, 1.05], [1, 1.05]];
  let o = `<rect width="${w}" height="${h}" fill="#D9900F"/>`;
  for (const [u, v] of cs) {
    const x = f(u * w), y = f(v * h);
    o += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="#FFC93C" stroke="#B97A0E" stroke-width="${f(r * 0.12)}"/><ellipse cx="${x}" cy="${f(v * h - ry * 0.18)}" rx="${f(r * 0.62)}" ry="${f(ry * 0.5)}" fill="none" stroke="#E09A00" stroke-width="${f(r * 0.09)}"/>`;
  }
  return o;
};
def(pat('shCoinSea', 96, 52, coinTile(96, 52, 22, 9.5)));
def(pat('shCoinSeaFar', 58, 30, coinTile(58, 30, 13.5, 5.6)));
def(pat('shCoinWall', 70, 70, '<rect width="70" height="70" fill="#D9900F"/><circle cx="18" cy="18" r="15" fill="#FFC93C" stroke="#B97A0E" stroke-width="2.6"/><circle cx="53" cy="53" r="15" fill="#FFC93C" stroke="#B97A0E" stroke-width="2.6"/><ellipse cx="53" cy="16" rx="15" ry="6" fill="#FFD95A" stroke="#B97A0E" stroke-width="2.6"/><ellipse cx="16" cy="52" rx="6" ry="15" fill="#F2B832" stroke="#B97A0E" stroke-width="2.6"/><path d="M14 14 h8 M14 19 h8 M49 49 h8 M49 54 h8" stroke="#C98A12" stroke-width="2"/>'));
def(pat('shCheckLaser', 26, 26, '<path d="M0 0 L26 26 M26 0 L0 26" stroke="#FF2A2A" stroke-width="1.5" opacity="0.3"/>'));

// ---------------------------------------------------------------- camera helpers (same conventions as scenes/env.js)
function camTf(cam = {}, k = 1) {
  cam = cam || {};
  const z = 1 + ((cam.zoom ?? 1) - 1) * k;
  const fx = cam.fx ?? 960, fy = cam.fy ?? 540;
  const x = (cam.x || 0) * k, y = (cam.y || 0) * k;
  return `translate(${f(fx + (cam.sx || 0))} ${f(fy + (cam.sy || 0))}) scale(${f(z)}) translate(${f(-fx - x)} ${f(-fy - y)})`;
}
const V = (cam, svg, k) => (svg ? S.g(svg, camTf(cam || {}, k)) : '');
function vis(cam = {}, k = 1) {
  cam = cam || {};
  const z = 1 + ((cam.zoom ?? 1) - 1) * k;
  const fx = cam.fx ?? 960, fy = cam.fy ?? 540, sx = cam.sx || 0, sy = cam.sy || 0;
  const x = (cam.x || 0) * k, y = (cam.y || 0) * k;
  return { x0: fx + x - (fx + sx) / z, x1: fx + x + (1920 - fx - sx) / z, y0: fy + y - (fy + sy) / z, y1: fy + y + (1080 - fy - sy) / z, z };
}
function toScreen(cam, a) {
  cam = cam || {};
  const k = a.k ?? 1, z = 1 + ((cam.zoom ?? 1) - 1) * k, fx = cam.fx ?? 960, fy = cam.fy ?? 540;
  return { x: fx + (cam.sx || 0) + z * (a.x - fx - (cam.x || 0) * k), y: fy + (cam.sy || 0) + z * (a.y - fy - (cam.y || 0) * k), z, s: (a.s || 1) * z };
}
function layersOf(bg = '', mid = '', fg = '', light = '', extra = {}) {
  const o = { bg, mid, fg, light, ...extra };
  Object.defineProperty(o, 'toString', { value() { return this.bg + this.mid + this.fg + this.light; }, enumerable: false });
  return o;
}
function makeSet(layersFn) {
  const fn = (t = 0, opts = {}) => { const L = layersFn(t, opts); return (L.bg || '') + (L.mid || '') + (L.front || '') + (L.coins || '') + (L.fg || '') + (L.light || ''); };
  fn.layers = layersFn;
  return fn;
}
const screenOf = (inner, w, h) => (typeof inner === 'function' ? inner(w, h) : inner || '');
const frameIn = (svg, w, h) => G(svg, `translate(${f(-w / 2)} ${f(-h / 2)}) scale(${f(w / 1920)} ${f(h / 1080)})`);
// seated character pose on a seat anchor: hips on spot.hip, straight legs (hidden by the furniture front). size = the
// character's rig size factor (docs/CAST.md), so a bigger adult's hips still land on the cushion. spot.pose / rot / turn /
// view are applied too; `extra` wins.
const seatPose = (spot, size = 1, extra = {}) => ({ x: spot.x, y: +f(spot.hip + 306 * spot.s * size), s: spot.s, ...(spot.turn ? { turn: spot.turn } : {}), ...(spot.rot ? { rot: spot.rot } : {}), ...(spot.view ? { view: spot.view } : {}), ...(spot.flip ? { flip: true } : {}), ...(spot.pose || {}), ...extra });

// ---------------------------------------------------------------- light helpers (no big radial gradients)
const GLOWID = { warm: 'shGlowWarm', blue: 'shGlowBlue', cyan: 'shGlowCyan', pink: 'shGlowPink', red: 'shGlowRed', gold: 'shGlowGold', green: 'shGlowGreen', purple: 'shGlowPurple', white: 'shGlowWhite', moon: 'shGlowMoon' };
const glow = (x, y, r, id = 'shGlowWarm', op = 1) => (op > 0.003 ? CI(x, y, r, { fill: `url(#${GLOWID[id] || id})`, opacity: f(clamp(op, 0, 1)) }) : '');
// cel-shaded light pool: n nested ellipses of one colour (cheap fake radial)
function pool(x, y, rx, ry, col, op, n = 4) {
  if (op <= 0.003) return '';
  let o = '';
  for (let i = 0; i < n; i++) { const k = 1 - i / n; o += E(x, y, rx * k, ry * k, { fill: col, opacity: f(op / n) }); }
  return o;
}
// darkness everywhere except around (x, y): n full-cover sheets with growing elliptical holes (evenodd)
function darkRing(x, y, rx, ry, col, op, n = 6, box = [XL, YT, XR, YB]) {
  if (op <= 0.003) return '';
  const [x0, y0, x1, y1] = box;
  let o = '';
  for (let i = 0; i < n; i++) {
    const k = 0.62 + i * 0.26 + i * i * 0.03;
    o += P(dR(x0, y0, x1 - x0, y1 - y0) + dE(x, y, rx * k, ry * k), { fill: col, opacity: f(op / n), 'fill-rule': 'evenodd' });
  }
  return o;
}
// the rainbow colour cycle used by the glowing belt / Lucky Hour light (t in seconds)
const RAINBOW = ['#FF4F6E', '#FFA03A', '#FFE34A', '#4AE07A', '#3AA8FF', '#A05CFF'];
const rainbowAt = (u) => { const n = RAINBOW.length, x = md(u, 1) * n, i = Math.floor(x); return mix(RAINBOW[i % n], RAINBOW[(i + 1) % n], x - i); };

// ================================================================= the COIN FLOOD
// gold stays gold at night (only slightly dimmed) — the coins are the stars of the colour script
const goldC = (tn, col) => (tn.night + tn.storm > 0 ? mix(col, '#7A6080', 0.22 * Math.min(1, tn.night + tn.storm)) : tn.c(col));
const gol = (tn, col, w = 4) => ({ fill: goldC(tn, col), stroke: tn.line, 'stroke-width': f(w), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const gln = (tn, w, col, op) => ({ fill: 'none', stroke: goldC(tn, col), 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
// coinFloor(k, o) -> { back, front, line } — a room floor flooding with coins. k 0..1: 0..0.2 scattered coins + little
// stacks, from .15 a coin sea rising to `depth` px (default 150 = knee-deep for a s .5 hero standing on o.floor).
//   back  : the coin surface from the wall (piled up the wall base) to the front line — draw in mid, after the furniture
//   front : the coin band in front of the standing characters (top edge at floor - level), draw AFTER them (layers.coins)
//   line  : y of the front band's top edge (feet on o.floor are covered up to there)
// o: { base (wall base y), floor (stand line y), x0, x1 (flood extent, default the padded room), depth, t, tn, seed,
//      gaps: [[x0, x1, yTop]] (furniture fronts the back sea must not cover above yTop — unused unless given) }
function coinFloor(k, o = {}) {
  const tn = o.tn || tone(), base = o.base ?? 770, floor = o.floor ?? 990, x0 = o.x0 ?? XL, x1 = o.x1 ?? XR, seed = o.seed || 1, t = o.t || 0;
  const depth = o.depth ?? 96;
  k = b01(k);
  if (k <= 0.001) return { back: '', front: '', line: floor };
  let back = '', front = '';
  // scattered coins + stacks (fade out under the sea)
  const sc = 1 - sm(0.3, 0.55, k);
  if (sc > 0.01) {
    const n = Math.round(46 * sm(0, 0.2, k));
    let d = '', dh = '';
    for (let i = 0; i < n; i++) {
      const u = hash(i * 3.7 + seed), v = hash(i * 9.1 + seed * 2);
      const x = lerp(Math.max(x0, -200), Math.min(x1, 2120), u), y = lerp(base + 20, floor + 70, v), r = 13 + 10 * (y - base) / (floor - base);
      d += dE(x, y, r, r * 0.42);
      dh += `M${f(x - r * 0.5)} ${f(y - r * 0.08)}q${f(r * 0.5)} ${f(-r * 0.22)} ${f(r)} 0`;
    }
    // stacks
    const ns = Math.round(7 * sm(0.04, 0.2, k));
    let st = '';
    for (let i = 0; i < ns; i++) {
      const x = lerp(Math.max(x0, -100), Math.min(x1, 2000), hash(i * 5.3 + seed * 7)), y = lerp(base + 40, floor + 40, hash(i * 2.1 + seed)), h = 3 + Math.floor(hash(i * 4.4) * 6), r = 17 + 8 * (y - base) / (floor - base);
      for (let j = 0; j < h; j++) st += dE(x + (hash(i * 7 + j) - 0.5) * 3, y - j * r * 0.32, r, r * 0.4);
    }
    back += G(P(d + st, gol(tn, '#FFC93C', 2.6)) + P(dh, gln(tn, 2.2, '#FFF2B0', 0.8)), null, sc < 1 ? { opacity: f(sc) } : {});
  }
  const lv = sm(0.15, 1, k) * depth;
  if (lv > 0.5) {
    const wallY = base - lv * 0.42, line = floor - lv;
    // back: wall pile line + far coin carpet, then near carpet
    let top = `M${f(x0)} ${f(wallY)}`;
    for (let x = x0; x < x1; x += 70) { const h = (hash(Math.round(x / 70) * 1.3 + seed) - 0.3) * 18 * sm(0.2, 0.6, k); top += ` Q${f(x + 35)} ${f(wallY - 12 - h)} ${f(x + 70)} ${f(wallY)}`; }
    const body = top + ` L${f(x1)} ${YB} L${f(x0)} ${YB} Z`;
    back += P(body, { fill: goldC(tn, '#E0A626'), stroke: tn.line, 'stroke-width': 5, 'stroke-linejoin': 'round' }) + P(body, { fill: 'url(#shCoinSeaFar)', opacity: f(tn.dark ? 0.75 : 1) });
    const midY = lerp(wallY, line, 0.45);
    back += R(x0, midY, x1 - x0, YB - midY, 0, { fill: 'url(#shCoinSea)', opacity: f(tn.dark ? 0.7 : 0.95) });
    // glints on the surface
    let gl = '';
    for (let i = 0; i < 22; i++) { const x = lerp(-200, 2120, hash(i * 6.1 + seed)), y = lerp(wallY + 10, line + 30, hash(i * 3.9 + seed)); gl += dSpark(x, y, 5 + 7 * hash(i * 2.2) * (0.6 + 0.4 * Math.sin(t * 3 + i * 1.7))); }
    back += P(gl, { fill: '#FFF8D8', opacity: tn.dark ? 0.55 : 0.85 });
    // front band: bumpy coin rim + standing coins on edge + the near carpet
    let ft = `M${f(x0)} ${f(line + 8)}`;
    for (let x = x0; x < x1; x += 46) { const i = Math.round(x / 46), h = 6 + 16 * hash(i * 2.9 + seed); ft += ` Q${f(x + 23)} ${f(line - h)} ${f(x + 46)} ${f(line + 6 * hash(i))}`; }
    const fb = ft + ` L${f(x1)} ${YB} L${f(x0)} ${YB} Z`;
    front += P(fb, { fill: goldC(tn, '#E8AE2C'), stroke: tn.line, 'stroke-width': 5, 'stroke-linejoin': 'round' }) + P(fb, { fill: 'url(#shCoinSea)', opacity: f(tn.dark ? 0.72 : 1) });
    let edge = '', edgeHi = '';
    for (let i = 0; i < 40; i++) {
      const x = lerp(-260, 2180, (i + 0.5 * hash(i + seed)) / 40), y = line - 2 + 10 * hash(i * 1.9 + seed), r = 18 + 6 * hash(i * 3.1);
      if (hash(i * 5.5 + seed) > 0.55) { edge += dE(x, y - r * 0.55, r * 0.34, r); edgeHi += `M${f(x - r * 0.1)} ${f(y - r * 1.2)}v${f(r * 0.9)}`; } else { edge += dE(x, y, r, r * 0.42); edgeHi += `M${f(x - r * 0.5)} ${f(y - r * 0.1)}q${f(r * 0.5)} ${f(-r * 0.22)} ${f(r)} 0`; }
    }
    front += P(edge, gol(tn, '#FFD24A', 3)) + P(edgeHi, gln(tn, 3, '#FFF4C0', 0.9));
    let big = '', bigHi = '';
    for (let i = 0; i < 26; i++) {
      const x = lerp(-220, 2140, hash(i * 2.71 + seed * 5)), y = lerp(line + 40, 1060, hash(i * 6.13 + seed)), r = 26 + 16 * (y - line) / (1080 - line) + 8 * hash(i * 9.7);
      big += dE(x, y, r, r * 0.42); bigHi += `M${f(x - r * 0.55)} ${f(y - r * 0.1)}q${f(r * 0.55)} ${f(-r * 0.24)} ${f(r * 1.1)} 0`;
    }
    front += P(big, gol(tn, '#FFD650', 3)) + P(bigHi, gln(tn, 3.5, '#FFF4C0', 0.9)) + R(x0, line + 120, x1 - x0, YB - line, 0, { fill: '#8A4A00', opacity: 0.08 }) + R(x0, line + 220, x1 - x0, YB - line, 0, { fill: '#8A4A00', opacity: 0.08 });
    let fg = '';
    for (let i = 0; i < 12; i++) { const x = lerp(-200, 2120, hash(i * 8.3 + seed * 3)), y = lerp(line + 30, 1070, hash(i * 4.7 + seed)); fg += dSpark(x, y, 7 + 8 * Math.abs(Math.sin(t * 2.6 + i * 2.1))); }
    front += P(fg, { fill: '#FFF8D8', opacity: tn.dark ? 0.6 : 0.9 });
    return { back, front, line };
  }
  return { back, front, line: floor };
}
// a small mound of coins in front of a character standing at another depth (x, y = feet; s = their scale; k = 0..1 depth)
function coinWade(x, y, s = 0.5, k = 1, tn = tone()) {
  if (k <= 0.01) return '';
  const w = 230 * s * 2, h = 260 * s * k;
  let d = `M${f(x - w / 2)} ${f(y + 10)}`;
  for (let i = 0; i < 6; i++) { const xx = x - w / 2 + (i + 1) * w / 6; d += ` Q${f(xx - w / 12)} ${f(y - h - 10 * hash(i) * s)} ${f(xx)} ${f(y - h * (0.82 + 0.18 * hash(i * 3)))}`; }
  d += ` L${f(x + w / 2 + 20 * s)} ${f(y + 30 * s)} L${f(x - w / 2 - 20 * s)} ${f(y + 30 * s)} Z`;
  return P(d, gol(tn, '#E8AE2C', 4)) + P(d, { fill: 'url(#shCoinSea)' });
}
// a free-standing heap of coins (origin = bottom centre; w x h). o: { t, seed, sparkle }
function coinHeap(x, y, w, h, tn = tone(), o = {}) {
  const seed = o.seed || 3;
  let d = `M${f(x - w / 2)} ${f(y)}`;
  const n = Math.max(3, Math.round(w / 60));
  for (let i = 0; i <= n; i++) {
    const u = i / n, xx = x - w / 2 + u * w, yy = y - h * Math.pow(Math.sin(Math.PI * u), 0.8) - 8 * hash(i + seed);
    d += i === 0 ? ` Q${f(xx)} ${f(y - h * 0.2)} ${f(xx + w / n / 2)} ${f(yy)}` : ` Q${f(xx - w / n / 4)} ${f(yy - 14)} ${f(Math.min(x + w / 2, xx + w / n / 2))} ${f(lerp(yy, y, u === 1 ? 1 : 0))}`;
  }
  d += ` L${f(x + w / 2)} ${f(y)} Z`;
  let o2 = P(d, gol(tn, '#E8AE2C', 4.5)) + P(d, { fill: 'url(#shCoinSea)' });
  let c = '';
  for (let i = 0; i < Math.round(w / 40); i++) { const u = hash(i * 3.3 + seed), xx = x - w / 2 + u * w, yy = y - h * Math.sin(Math.PI * u) * (0.3 + 0.6 * hash(i * 7.7 + seed)); c += dE(xx, yy, 16, 7); }
  o2 += P(c, gol(tn, '#FFD24A', 2.5));
  return o2;
}
// a mountain of coins (the buried desk). x0..x1 on the floor line `base`, peak (px, py). o: { t, seed, tn, hole: {x, y, rx,
// ry, k} } — the hole is a dug-out cave (dark gold inside) the scene can show the keyboard through
function coinMountain(x0, x1, base, px, py, o = {}) {
  const tn = o.tn || tone(), seed = o.seed || 5, t = o.t || 0;
  const pts = [];
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(x0, x1, u);
    const left = x < px, uu = left ? (x - x0) / Math.max(1, px - x0) : (x1 - x) / Math.max(1, x1 - px);
    const y = base - (base - py) * Math.pow(Math.sin(uu * Math.PI / 2), 1.5) + (i % 2 ? 1 : -1) * 10 * hash(i + seed) * (uu > 0.02 ? 1 : 0);
    pts.push([x, y]);
  }
  let d = `M${f(x0 - 30)} ${f(base + 40)} L${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; d += ` Q${f((ax + bx) / 2)} ${f(Math.min(ay, by) - 16)} ${f(bx)} ${f(by)}`; }
  d += ` L${f(x1 + 30)} ${f(base + 40)} Z`;
  let m = P(d, gol(tn, '#E2A62A', 6)) + P(d, { fill: 'url(#shCoinWall)', opacity: f(tn.dark ? 0.8 : 1) });
  // light side + shade side
  m += P(`M${f(px)} ${f(py + 10)} Q${f(lerp(px, x1, 0.5))} ${f(lerp(py, base, 0.35))} ${f(x1 - 40)} ${f(base)} L${f(px + 60)} ${f(base)} Q${f(px + 40)} ${f(lerp(py, base, 0.5))} ${f(px)} ${f(py + 10)} Z`, { fill: '#7A4A00', opacity: 0.16 });
  m += P(`M${f(px - 30)} ${f(py + 20)} Q${f(lerp(x0, px, 0.6))} ${f(lerp(py, base, 0.3))} ${f(lerp(x0, px, 0.35))} ${f(lerp(py, base, 0.62))}`, gln(tn, 12, '#FFF0A0', 0.45));
  // loose coins on the slopes + rolling at the foot
  let c = '', ch = '';
  for (let i = 0; i < 30; i++) {
    const u = hash(i * 4.1 + seed), x = lerp(x0 + 40, x1 - 40, u), uu = x < px ? (x - x0) / (px - x0) : (x1 - x) / (x1 - px);
    const yTop = base - (base - py) * Math.pow(Math.sin(clamp(uu, 0, 1) * Math.PI / 2), 1.5);
    const y = lerp(yTop + 20, base, hash(i * 7.3 + seed)), r = 17 + 7 * hash(i);
    if (hash(i * 2.9) > 0.6) c += dE(x, y - r * 0.5, r * 0.36, r); else c += dE(x, y, r, r * 0.45);
    ch += `M${f(x - r * 0.4)} ${f(y - r * 0.12)}q${f(r * 0.4)} ${f(-r * 0.2)} ${f(r * 0.8)} 0`;
  }
  m += P(c, gol(tn, '#FFD24A', 3)) + P(ch, gln(tn, 3, '#FFF4C0', 0.85));
  const hole = o.hole;
  if (hole && hole.k > 0.01) {
    const k = hole.k, rx = hole.rx * k, ry = hole.ry * k;
    m += E(hole.x, hole.y, rx + 16, ry + 12, gol(tn, '#F2BE3A', 5)) + E(hole.x, hole.y, rx, ry, { fill: goldC(tn, '#5A3206') }) + E(hole.x, hole.y + ry * 0.35, rx * 0.86, ry * 0.55, { fill: goldC(tn, '#7A4A0E') });
  }
  let sp = '';
  for (let i = 0; i < 9; i++) { const x = lerp(x0 + 80, x1 - 80, hash(i * 6.6 + seed)), y = lerp(py + 40, base - 40, hash(i * 1.3 + seed)); sp += dSpark(x, y, 6 + 9 * Math.abs(Math.sin(t * 2.2 + i * 1.9))); }
  m += P(sp, { fill: '#FFFBE0', opacity: tn.dark ? 0.6 : 0.9 });
  return m;
}

// ================================================================= shared props
// The Brainrot Base title screen for any screen box (centred on 0,0; designed at 460 x 258, scaled to w x h). o: { lucky,
// dark }. Original logo: chunky yellow BRAINROT over a pink BASE plate, a conveyor carrying mystery boxes, coins, stars.
function brainrotTitle(w = 460, h = 258, t = 0, o = {}) {
  const s = Math.min(w / 460, h / 258);
  let g = R(-230, -129, 460, 258, 0, { fill: 'url(#shTitleSky)' });
  g += R(-230, -129, 460, 258, 0, { fill: 'url(#shStars)', opacity: 0.6 });
  // podiums + the belt
  g += P('M-230 70 H230 V129 H-230 Z', { fill: '#2A1450' });
  const off = md(t * 60, 40);
  let belt = R(-240, 58, 480, 26, 6, { fill: '#2E2A3E', stroke: LINE, 'stroke-width': 4 });
  let seg = '';
  for (let x = -260 + off; x < 240; x += 40) seg += `M${f(x)} 61 v20 `;
  belt += P(seg, { fill: 'none', stroke: '#5A5470', 'stroke-width': 4 });
  for (let x = -200; x <= 200; x += 80) belt += CI(x, 84, 9, { fill: '#8A84A8', stroke: LINE, 'stroke-width': 3 });
  g += belt;
  // mystery boxes riding the belt
  const cols = ['#B8BEC8', '#3D8BFF', '#A24BFF', '#FFB020', '#FF3D6E'];
  for (let i = 0; i < 5; i++) {
    const x = -250 + md(t * 60 + i * 110, 550), c = cols[i];
    g += G(R(-17, -34, 34, 34, 7, { fill: c, stroke: LINE, 'stroke-width': 4 }) + T('?', 0, -9, 24, '#FFFFFF', OUTX(4)), `translate(${f(x)} 59)`);
  }
  // logo
  const wob = Math.sin(t * 2.4) * 2;
  g += G(R(-88, -6, 176, 44, 14, { fill: '#FF4FA0', stroke: LINE, 'stroke-width': 5 }) + T('BASE', 0, 30, 38, '#FFFFFF', OUTX(6)), `translate(0 ${f(-34 + wob * 0.5)})`);
  g += G(T('BRAINROT', 0, 0, 62, '#FFE34A', OUTX(10)) + P('M-118 -40 l-8 -12 M126 -42 l10 -10', { stroke: '#FFE34A', 'stroke-width': 5, 'stroke-linecap': 'round' }), `translate(0 ${f(-48 + wob)}) rotate(-3)`);
  // coins
  for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * 1.6, x = -170 + i * 110, y = -100 + Math.sin(a) * 8; g += G(CI(0, 0, 11, { fill: '#FFC93C', stroke: LINE, 'stroke-width': 3 }) + T('$', 0, 6, 15, '#B97A0E'), `translate(${f(x)} ${f(y)}) scale(${f(Math.max(0.15, Math.abs(Math.cos(a))))} 1)`); }
  if (o.lucky) g += G(R(-110, -16, 220, 32, 12, { fill: '#2BD46A', stroke: LINE, 'stroke-width': 4 }) + TF('LUCKY HOUR x1000', 0, 8, 20, '#FFFFFF'), 'translate(0 108)');
  else if (Math.floor(t * 1.6) % 2 === 0) g += TF('PRESS START', 0, 116, 20, '#FFFFFF', OUTX(5, '#2A1450'));
  if (o.dark) g += R(-230, -129, 460, 258, 0, { fill: '#000', opacity: f(o.dark) });
  return G(g, `scale(${f(w / 460)} ${f(h / 258)})`);
}
// wall posters (origin = centre; w x h). kinds: 'base' (BRAINROT BASE key art), 'rarity' (the rarity ladder), 'lucky'
// (LUCKY HOUR x1000), 'secret' (SECRET ??? silhouette), 'gg' (a GG pennant)
function poster(kind, x, y, w, h, tn = tone(), o = {}) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  let p = R(-w / 2 + 6, -h / 2 + 8, w, h, 4, { fill: '#000', opacity: 0.14 });
  const tape = (tx, ty, r) => R(tx - 18, ty - 8, 36, 16, 2, { fill: C('#F6EFD8'), opacity: 0.85, transform: `rotate(${r} ${f(tx)} ${f(ty)})` });
  if (kind === 'base') {
    p += R(-w / 2, -h / 2, w, h, 6, O('#2A1E66', 5)) + R(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 3, FL('#4A2E9A'));
    // rays + podium with a glowing ? capsule
    let ray = '';
    const cy0 = h * 0.12, hw = w / 2 - 10, hh0 = h / 2 - 10;
    const edge = (a) => { const dx = Math.cos(a), dy = Math.sin(a); const k = Math.min(Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : 1e9, dy < 0 ? (hh0 + cy0) / -dy : dy > 0 ? (hh0 - cy0) / dy : 1e9); return [dx * k, cy0 + dy * k]; };
    for (let i = 0; i < 10; i++) { const a = (-90 + (i - 4.5) * 22) * Math.PI / 180, a2 = a + 10 * Math.PI / 180, [ax, ay] = edge(a), [bx, by] = edge(a2); ray += `M0 ${f(cy0)} L${f(ax)} ${f(ay)} L${f(bx)} ${f(by)} Z`; }
    p += P(ray, FL('#6A44C8'));
    p += E(0, h * 0.28, w * 0.3, h * 0.05, O('#7A5AD8', 4)) + R(-w * 0.3, h * 0.28, w * 0.6, h * 0.08, 0, FL('#5A3EB0')) + E(0, h * 0.36, w * 0.3, h * 0.05, O('#5A3EB0', 4));
    p += P(`M${f(-w * 0.17)} ${f(h * 0.27)} L${f(-w * 0.17)} ${f(h * 0.02)} Q${f(-w * 0.17)} ${f(-h * 0.14)} 0 ${f(-h * 0.14)} Q${f(w * 0.17)} ${f(-h * 0.14)} ${f(w * 0.17)} ${f(h * 0.02)} L${f(w * 0.17)} ${f(h * 0.27)} Z`, O('!#3A2A6A', 4)) + T('?', 0, h * 0.18, h * 0.32, C('#FFE34A'), OUTX(6, tn.line));
    p += T('BRAINROT', 0, -h * 0.3, w * 0.2, C('#FFE34A'), OUTX(7, tn.line)) + G(R(-w * 0.2, -h * 0.27, w * 0.4, h * 0.09, 8, O('#FF4FA0', 3.5)) + TF('BASE', 0, -h * 0.205, w * 0.1, C('#FFFFFF')), '');
    p += R(-w / 2 + 10, h * 0.4, w - 20, h * 0.1 - 10, 0, FL('#2A1450'));
    let cn = '';
    for (const [cx, cy] of [[-0.34, -0.06], [0.34, -0.1], [-0.3, 0.16], [0.32, 0.12]]) cn += dC(cx * w, cy * h, w * 0.045);
    p += P(cn, O('#FFC93C', 3)) + TF('$1/s ... $1,000,000/s', 0, h * 0.465, w * 0.068, C('#FFE9A8'));
    p += tape(-w / 2 + 14, -h / 2 + 4, -20) + tape(w / 2 - 14, -h / 2 + 4, 20);
  } else if (kind === 'rarity') {
    p += R(-w / 2, -h / 2, w, h, 6, O('#1E2236', 5)) + T('RARITIES', 0, -h / 2 + h * 0.13, w * 0.17, C('#FFFFFF'), OUTX(5, tn.line));
    const rs = [['COMMON', '#B8BEC8'], ['RARE', '#3D8BFF'], ['EPIC', '#A24BFF'], ['LEGENDARY', '#FFB020'], ['MYTHIC', '#FF3D6E'], ['SECRET', '#151515']];
    rs.forEach(([nm, c], i) => {
      const yy = -h / 2 + h * 0.2 + i * h * 0.13, ww = w * (0.5 + i * 0.07);
      p += R(-ww / 2, yy, ww, h * 0.105, 6, i === 5 ? { fill: 'url(#shRGB)', stroke: tn.line, 'stroke-width': 3 } : O(c, 3)) + TF(nm, 0, yy + h * 0.08, w * 0.075, C(i === 5 ? '#FFFFFF' : '#151515'), i === 5 ? OUTX(4, tn.line) : {});
    });
    p += tape(0, -h / 2 + 2, 4);
  } else if (kind === 'lucky') {
    p += R(-w / 2, -h / 2, w, h, 6, O('#1F8A4C', 5)) + R(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 3, LN(3, '#FFE34A', 0.8));
    const cl = dC(-w * 0.09, -h * 0.05, w * 0.1) + dC(w * 0.09, -h * 0.05, w * 0.1) + dC(0, -h * 0.17, w * 0.1) + dC(0, h * 0.07, w * 0.1);
    p += P(cl, O('#5DE07A', 3.5)) + P(`M0 ${f(h * 0.1)} Q${f(w * 0.04)} ${f(h * 0.2)} ${f(w * 0.1)} ${f(h * 0.24)}`, LN(5, '#3EAE4A'));
    p += T('LUCKY', 0, -h * 0.3, w * 0.2, C('#FFE34A'), OUTX(6, tn.line)) + T('HOUR', 0, h * 0.36, w * 0.16, C('#FFFFFF'), OUTX(5, tn.line)) + T('x1000', 0, h * 0.46, w * 0.12, C('#FFE34A'), OUTX(4, tn.line));
    p += tape(-w / 2 + 12, -h / 2 + 4, -15) + tape(w / 2 - 12, h / 2 - 4, -15);
  } else if (kind === 'secret') {
    p += R(-w / 2, -h / 2, w, h, 6, { fill: 'url(#shRainbowV)', stroke: tn.line, 'stroke-width': 5 }) + R(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 4, FL('#151020'));
    p += P(`M${f(-w * 0.22)} ${f(h * 0.25)} Q${f(-w * 0.3)} ${f(-h * 0.05)} ${f(-w * 0.08)} ${f(-h * 0.12)} Q${f(w * 0.1)} ${f(-h * 0.3)} ${f(w * 0.26)} ${f(-h * 0.18)} Q${f(w * 0.1)} ${f(-h * 0.1)} ${f(w * 0.2)} ${f(h * 0.05)} Q${f(w * 0.3)} ${f(h * 0.2)} ${f(w * 0.1)} ${f(h * 0.25)} Z`, FL('#2A2040'));
    p += T('???', 0, h * 0.08, w * 0.26, C('#FFFFFF'), OUTX(6, '#000')) + T('SECRET', 0, -h * 0.34, w * 0.2, C('#FFFFFF'), { ...OUTX(6, '#000') }) + TF('1 in 1,000,000', 0, h * 0.42, w * 0.08, C('#B8A8E8'));
    p += tape(0, -h / 2 + 2, -3);
  } else if (kind === 'gg') {
    p = P(`M${f(-w / 2)} ${f(-h / 2)} L${f(w / 2)} 0 L${f(-w / 2)} ${f(h / 2)} Z`, O(o.col || '#FF7A3A', 4)) + T(o.text || 'GG', -w * 0.12, h * 0.1, h * 0.36, C('#FFFFFF'), OUTX(4, tn.line)) + R(-w / 2 - 8, -h / 2 - 6, 8, h + 12, 3, O('#8A5A3A', 3));
  }
  return G(p, tr(x, y, 1, o.rot || 0));
}
// a vinyl brainrot figurine on a round base (origin = bottom centre, ~56 px tall at s 1). kinds: box, pancake, sock, bulb,
// fridge, noodle, trophy, tiger
function figurine(kind, x, y, s = 1, tn = tone()) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  let g = E(0, -3, 22, 6, O('#2E2A3E', 2.5));
  const eyes = (ex, ey, d = 7) => CI(ex - d, ey, 3, FL(LINE)) + CI(ex + d, ey, 3, FL(LINE)) + CI(ex - d + 1, ey - 1, 1, FL('#FFFFFF')) + CI(ex + d + 1, ey - 1, 1, FL('#FFFFFF'));
  if (kind === 'box') g += P('M-16 -6 L-16 -34 L-10 -44 L-6 -34 L6 -34 L10 -44 L16 -34 L16 -6 Z', O('#C9965A', 3)) + P('M-16 -34 H16', LN(2.5, '#8A6034')) + eyes(0, -22, 6) + P('M-3 -15 q3 3 6 0', LN(2));
  else if (kind === 'pancake') g += E(0, -10, 18, 6, O('#E8A04A', 2.5)) + E(0, -18, 17, 6, O('#F2B45A', 2.5)) + E(0, -26, 16, 6, O('#E8A04A', 2.5)) + R(-6, -36, 12, 7, 2, O('#FFE07A', 2)) + eyes(0, -18, 6) + P('M-3 -12 l3 3 l3 -3', O('#FF9A2A', 1.5));
  else if (kind === 'sock') g += P('M-6 -8 L-6 -42 L8 -42 L8 -20 Q8 -8 -2 -8 Z', O('#FFFFFF', 3)) + P('M-6 -34 H8 M-6 -27 H8', LN(4, '#E84A5A')) + P('M-6 -36 Q-22 -46 -24 -30 Q-16 -34 -6 -28 Z M8 -36 Q24 -46 26 -30 Q18 -34 8 -28 Z', O('#5A4A7A', 2.5)) + eyes(1, -38, 4);
  else if (kind === 'bulb') g += P('M-18 -8 Q-20 -18 -8 -20 L14 -20 Q20 -16 16 -8 Z', O('#8ADA6A', 2.5)) + CI(2, -32, 13, O('!#FFF29A', 2.5)) + R(-4, -22, 12, 6, 2, O('#9AA0B0', 2)) + eyes(-12, -14, 3);
  else if (kind === 'fridge') g += R(-13, -44, 26, 38, 5, O('#E8F2F4', 3)) + P('M-13 -30 H13', LN(2.5)) + P('M-9 -24 l3 4 l3 -4 l3 4 l3 -4 l3 4', LN(2, '#151515')) + eyes(0, -37, 5);
  else if (kind === 'noodle') g += P('M-16 -8 Q-22 -26 -6 -30 Q8 -34 4 -44 Q14 -40 12 -28 Q8 -18 -4 -18 Q-12 -14 -6 -8 Z', O('#FFD86A', 2.5)) + CI(-4, -26, 4, O('#B8503A', 1.5)) + CI(6, -38, 3, O('#B8503A', 1.5)) + eyes(4, -38, 3);
  else if (kind === 'tiger') g += R(-15, -30, 30, 24, 6, O('#C9CED8', 2.5)) + P('M-15 -24 h6 M-15 -16 h6 M15 -24 h-6 M15 -16 h-6', LN(3, '#FF9A2A')) + P('M-8 -30 l-4 -8 l8 4 Z M8 -30 l4 -8 l-8 4 Z', O('#FF9A2A', 2)) + R(-7, -36, 4, 8, 1, FL('#6A6A70')) + R(3, -36, 4, 8, 1, FL('#6A6A70')) + eyes(0, -19, 6);
  else if (kind === 'trophy') g += P('M-12 -42 H12 Q12 -22 0 -20 Q-12 -22 -12 -42 Z', O('#FFC93C', 2.5)) + P('M-12 -38 q-8 0 -6 8 q2 4 8 2 M12 -38 q8 0 6 8 q-2 4 -8 2', LN(3, '#E0A21A')) + R(-3, -20, 6, 8, 1, O('#E0A21A', 2)) + R(-9, -13, 18, 6, 2, O('#7A4AA8', 2)) + P(dStar(0, -33, 4.5), FL('#FFFFFF'));
  return G(g, tr(x, y, s));
}
// gaming chair (origin = floor under the seat centre; seat top at -132 at s 1). part: 'back' (the backrest seen from BEHIND a
// sitter in view 'back' — draw it in FRONT of them), 'front' (backrest facing camera — draw it BEHIND the sitter), 'base'
// (seat + post + star base, behind the sitter). o: col, col2
function gamingChair(part, x, y, s = 1, tn = tone(), o = {}) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl;
  const c1 = o.col || '#2FB8B0', c2 = o.col2 || '#2A2638', seat = -132;
  let g = '';
  if (part === 'base') {
    g += R(-100, seat - 8, 200, 34, 15, O(c2, 5)) + R(-84, seat - 4, 168, 8, 4, FL(c1));
    g += P(`M0 ${seat + 26} V-34`, LN(16)) + P(`M0 ${seat + 26} V-34`, LN(8, '#8A90A4')) + R(-22, seat + 22, 44, 14, 5, O('#3A3550', 3.5));
    const leg = 'M-84 -12 L0 -34 L84 -12 M-36 -4 L0 -34 L36 -4';
    g += P(leg, LN(13)) + P(leg, LN(6, c2)) + P(dC(-84, -8, 8) + dC(84, -8, 8) + dC(-36, -2, 8) + dC(36, -2, 8), O('#3A3550', 3));
  } else if (part === 'front') {
    const hb = 300;
    const back = `M-96 ${seat} L-90 ${seat - hb + 90} Q-112 ${seat - hb + 40} -84 ${seat - hb + 6} Q0 ${seat - hb - 14} 84 ${seat - hb + 6} Q112 ${seat - hb + 40} 90 ${seat - hb + 90} L96 ${seat} Z`;
    g += P(back, O(c2, 5)) + P(`M-50 ${seat - 4} L-46 ${seat - hb + 40} Q0 ${seat - hb + 26} 46 ${seat - hb + 40} L50 ${seat - 4} Z`, FL(c1));
    g += R(-40, seat - hb + 34, 80, 44, 14, O(c2, 3)) + P(dStar(0, seat - hb + 56, 14, 0.45), FL(c1)) + R(-44, seat - 120, 88, 52, 20, O(c2, 3)) + P(`M-30 ${seat - 94} H30`, LN(4, c1));
    g += P(`M-96 ${seat - 70} L-118 ${seat - 64} L-114 ${seat + 4} M96 ${seat - 70} L118 ${seat - 64} L114 ${seat + 4}`, LN(13)) + P(`M-96 ${seat - 70} L-118 ${seat - 64} L-114 ${seat + 4} M96 ${seat - 70} L118 ${seat - 64} L114 ${seat + 4}`, LN(6, c2));
  } else {
    const hb = o.hb || 178;
    const back = `M-98 ${seat + 6} L-92 ${seat - hb + 44} Q-88 ${seat - hb} 0 ${seat - hb - 8} Q88 ${seat - hb} 92 ${seat - hb + 44} L98 ${seat + 6} Z`;
    g += P(back, O(c2, 5)) + P(`M-14 ${seat - hb + 4} L-12 ${seat + 4} M14 ${seat - hb + 4} L12 ${seat + 4}`, LN(7, c1)) + P(`M-60 ${seat - hb + 40} Q0 ${seat - hb + 26} 60 ${seat - hb + 40}`, LN(4, '#FFFFFF', 0.25));
    g += P(`M-98 ${seat - 64} L-122 ${seat - 58} L-116 ${seat + 10} M98 ${seat - 64} L122 ${seat - 58} L116 ${seat + 10}`, LN(14)) + P(`M-98 ${seat - 64} L-122 ${seat - 58} L-116 ${seat + 10} M98 ${seat - 64} L122 ${seat - 58} L116 ${seat + 10}`, LN(7, c2));
    g += R(-100, seat - 6, 200, 30, 14, O(c2, 5)) + P(`M-96 ${seat + 26} L-82 ${seat + 70} L82 ${seat + 70} L96 ${seat + 26} Z`, O('#3A3550', 4.5));
  }
  return G(g, tr(x, y, s));
}
// the gold gaming THRONE (luxury): red velvet, gold frame, a crown of gems — much taller and wider than a sitter.
// origin = floor under the seat (seat top -140); part 'back' | 'front' | 'base' like gamingChair
function throneChair(part, x, y, s = 1, tn = tone(), o = {}) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl;
  const seat = -140;
  let g = '';
  const crown = (hb, w) => `M${-w} ${seat} L${-w + 6} ${seat - hb + 90} L${-w - 16} ${seat - hb + 20} L${-w * 0.55} ${seat - hb + 56} L${-w * 0.28} ${seat - hb - 26} L0 ${seat - hb + 30} L${w * 0.28} ${seat - hb - 26} L${w * 0.55} ${seat - hb + 56} L${w + 16} ${seat - hb + 20} L${w - 6} ${seat - hb + 90} L${w} ${seat} Z`;
  const gems = (hb, w) => P(dC(-w - 16, seat - hb + 20, 11) + dC(w + 16, seat - hb + 20, 11) + dC(-w * 0.28, seat - hb - 26, 11) + dC(w * 0.28, seat - hb - 26, 11), O('!#FF4FA0', 3)) + P(dC(0, seat - hb + 34, 10), O('!#3AD8FF', 3));
  if (part === 'base') {
    g += R(-130, seat - 10, 260, 46, 18, O('#C8283C', 5)) + R(-140, seat + 30, 280, 24, 9, O('#FFC93C', 5));
    g += P(`M-118 ${seat + 54} L-104 -8 M118 ${seat + 54} L104 -8`, LN(18)) + P(`M-118 ${seat + 54} L-104 -8 M118 ${seat + 54} L104 -8`, LN(10, '#FFC93C')) + P(dC(-104, -8, 13) + dC(104, -8, 13), O('#FFC93C', 3.5));
    g += P(`M-140 ${seat + 10} Q-150 ${seat - 60} -132 ${seat - 90} M140 ${seat + 10} Q150 ${seat - 60} 132 ${seat - 90}`, LN(22)) + P(`M-140 ${seat + 10} Q-150 ${seat - 60} -132 ${seat - 90} M140 ${seat + 10} Q150 ${seat - 60} 132 ${seat - 90}`, LN(13, '#FFC93C'));
  } else if (part === 'front') {
    const hb = 470, w = 150;
    g += P(crown(hb, w), O('#FFC93C', 6)) + P(`M${-w + 34} ${seat - 4} L${-w + 38} ${seat - hb + 120} Q0 ${seat - hb + 76} ${w - 38} ${seat - hb + 120} L${w - 34} ${seat - 4} Z`, FL('#C8283C'));
    g += P(`M-80 ${seat - 300} h160 M-90 ${seat - 220} h180 M-96 ${seat - 140} h192`, LN(4, '#8A1A2A', 0.5)) + P(dStar(0, seat - hb + 150, 24, 0.45), O('#FFC93C', 3)) + gems(hb, w);
  } else {
    const hb = 300, w = 140;
    g += P(crown(hb, w), O('#FFC93C', 6)) + P(`M${-w + 30} ${seat} L${-w + 34} ${seat - hb + 110} Q0 ${seat - hb + 80} ${w - 34} ${seat - hb + 110} L${w - 30} ${seat} Z`, FL('#E0A21A')) + gems(hb, w);
    g += R(-130, seat - 8, 260, 40, 16, O('#C8283C', 5)) + P(`M-120 ${seat + 30} L-104 ${seat + 74} L104 ${seat + 74} L120 ${seat + 30} Z`, O('#FFC93C', 4.5));
  }
  return G(g, tr(x, y, s));
}
// HOT TUB (origin = bottom centre; 520 x 230 at s 1). returns { back, front }: back = the far rim + bubbling water + steam
// (draw before the sitter), front = the near wall + rim (draw after them). o: t, duck
function hotTub(x, y, s = 1, tn = tone(), o = {}) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl, t = o.t || 0;
  let b = P('M-260 -150 Q-260 -196 -200 -196 L200 -196 Q260 -196 260 -150 Z', O('#4AA8D8', 5)) + R(-260, -172, 520, 30, 14, O('#E8F2F8', 5));
  b += E(0, -150, 238, 22, FL('!#6FD8F2')) + E(0, -150, 238, 22, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4, opacity: 0.6 });
  let bu = '';
  for (let i = 0; i < 16; i++) { const u = md(t * (0.6 + 0.3 * hash(i)) + hash(i * 3.1), 1); bu += dC(-210 + 420 * hash(i * 5.7), -150 - u * 14, 4 + 6 * hash(i * 2.3) * (1 - u)); }
  b += P(bu, { fill: '#FFFFFF', opacity: 0.8 });
  let st = '';
  for (let i = 0; i < 4; i++) { const u = md(t * 0.25 + i / 4, 1); st += dC(-160 + i * 110 + Math.sin(t + i) * 14, -190 - u * 160, 22 + u * 30); }
  b += P(st, { fill: '#FFFFFF', opacity: 0.22 });
  let fr = R(-260, -150, 520, 150, 16, O('#3A8FC2', 6)) + R(-260, -150, 520, 150, 16, { fill: 'url(#shBoards)', opacity: 0.6 });
  fr += R(-272, -164, 544, 28, 14, O('#F2F6FA', 5)) + P('M-230 -40 H230', LN(4, '#2A6E9A', 0.6));
  fr += CI(-200, -80, 9, O('!#FFE34A', 3)) + CI(-170, -80, 9, O('!#FF4FA0', 3));
  if (o.duck !== false) { const db = Math.sin(t * 2.2) * 3; fr += G(E(0, 0, 26, 16, O('#FFD83A', 3.5)) + CI(16, -18, 13, O('#FFD83A', 3.5)) + P('M28 -18 l14 3 l-14 5 Z', O('#FF8A2A', 2.5)) + CI(19, -21, 2.6, FL(LINE)), `translate(150 ${f(-176 + db)})`); }
  // folded towel on the rim
  fr += G(R(-50, -14, 100, 22, 8, O('#FF8AB8', 3.5)) + P('M-40 -4 H40', LN(3, '#FFFFFF', 0.6)), 'translate(-170 -170)');
  return { back: G(b, tr(x, y, s)), front: G(fr, tr(x, y, s)) };
}
// the GIANT TV (origin = centre of the screen; w x h screen). screen svg | fn(w, h)
function giantTV(x, y, w, h, tn = tone(), screen = '', o = {}) {
  const O = tn.ol, FL = tn.fl;
  let g = R(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 18, O('#16141E', 6)) + R(-w / 2, -h / 2, w, h, 6, FL(screen ? '#05060A' : '#1C2030'));
  if (screen) g += G(screenOf(screen, w, h), null, { 'clip-path': o.clip ? `url(#${o.clip})` : undefined });
  else g += P(`M${f(-w / 2 + 40)} ${f(-h / 2)} L${f(-w / 2 + 160)} ${f(-h / 2)} L${f(-w / 2 + 50)} ${f(h / 2)} L${f(-w / 2)} ${f(h / 2)} L${f(-w / 2)} ${f(-h / 2 + 90)} Z`, { fill: '#FFFFFF', opacity: 0.06 });
  g += R(-w / 2, -h / 2, w, h, 6, { fill: 'url(#shShine)', opacity: 0.35 }) + R(-60, h / 2 + 10, 120, 10, 4, FL('#2A2838')) + CI(w / 2 - 6, h / 2 + 12, 4, FL('!#3DFF9A'));
  return G(g, tr(x, y));
}
// giant padlock (origin = bottom centre of the body; ~150 x 210 at s 1). o: open 0..1 (shackle up)
function padlock(x, y, s = 1, tn = tone(), o = {}) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl;
  const op = b01(o.open) * 40;
  let g = P(`M-46 ${f(-120 - op)} V${f(-160 - op)} Q-46 ${f(-214 - op)} 0 ${f(-214 - op)} Q46 ${f(-214 - op)} 46 ${f(-160 - op)} V-120`, LN(30)) + P(`M-46 ${f(-120 - op)} V${f(-160 - op)} Q-46 ${f(-214 - op)} 0 ${f(-214 - op)} Q46 ${f(-214 - op)} 46 ${f(-160 - op)} V-120`, LN(18, '#C9D0DC'));
  g += R(-76, -130, 152, 130, 22, O('#FFC93C', 6)) + R(-76, -130, 152, 30, 14, FL('#FFE07A')) + P('M-60 -12 H60', LN(5, '#D89414', 0.6));
  g += CI(0, -74, 17, FL('#3A2A0A')) + P('M-7 -70 L-10 -40 L10 -40 L7 -70 Z', FL('#3A2A0A')) + P('M-56 -108 L-30 -108', LN(6, '#FFFFFF', 0.7));
  return G(g, tr(x, y, s));
}
// a chain (from a to b), links every ~26 px
function chain(ax, ay, bx, by, tn = tone(), sag = 30) {
  const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 26));
  let d1 = '', d2 = '';
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = lerp(ax, bx, u), y = lerp(ay, by, u) + Math.sin(u * Math.PI) * sag;
    if (i % 2) d1 += dE(x, y, 15, 8); else d2 += dE(x, y, 15, 4);
  }
  return P(d1, { fill: 'none', stroke: tn.line, 'stroke-width': 10 }) + P(d1, { fill: 'none', stroke: tn.c('#AEB6C4'), 'stroke-width': 5 }) + P(d2, { fill: 'none', stroke: tn.line, 'stroke-width': 9 }) + P(d2, { fill: 'none', stroke: tn.c('#C9D0DC'), 'stroke-width': 4 });
}
// alarm siren beacon (origin = bottom centre; ~70 x 80 at s 1). on (0..1) lights the dome
function siren(x, y, s = 1, tn = tone(), on = 0, t = 0) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl;
  const lit = on > 0.01 && Math.sin(t * 12) > -0.2;
  let g = R(-40, -18, 80, 18, 5, O('#3A3550', 4)) + P('M-30 -18 L-28 -62 Q0 -86 28 -62 L30 -18 Z', O(lit ? '!#FF4A3A' : '#C83A3A', 4));
  g += P('M-16 -26 L-14 -60', LN(6, '#FFFFFF', lit ? 0.8 : 0.4)) + CI(0, -88, 5, O('#3A3550', 2.5));
  return G(g, tr(x, y, s));
}
// energy-drink can (origin = bottom centre, 26 x 50 at s 1). o: col, crushed, rot
function energyCan(x, y, s = 1, tn = tone(), o = {}) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl, col = o.col || '#5DE04A';
  let g = o.crushed ? P('M-13 0 L-15 -18 L-9 -24 L-14 -34 L-12 -44 L12 -44 L15 -32 L9 -24 L14 -14 L13 0 Z', O('#2A2638', 3)) + P('M-12 -30 L12 -26', LN(5, col)) : R(-13, -50, 26, 50, 4, O('#2A2638', 3)) + R(-13, -38, 26, 14, 0, FL(col)) + P('M-6 -36 l4 -5 l-1 5 l5 0 l-6 8 l1 -6 Z', FL('#FFFFFF')) + R(-10, -50, 20, 5, 2, FL('#9AA0B0')) + P('M-8 -46 V-6', LN(3, '#FFFFFF', 0.3));
  return G(g, tr(x, y, s, o.rot || 0));
}
// pink piggy bank (origin = bottom centre; ~110 x 80 at s 1)
function piggyBank(x, y, s = 1, tn = tone()) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl;
  let g = R(-34, -14, 14, 14, 4, O('#E87AA8', 3)) + R(18, -14, 14, 14, 4, O('#E87AA8', 3));
  g += E(0, -42, 52, 34, O('#FF9EC8', 4)) + P('M-30 -70 l-8 -16 l16 8 Z M2 -74 l2 -16 l12 12 Z', O('#FF9EC8', 3)) + E(-50, -42, 12, 15, O('#FFB8D8', 3)) + CI(-53, -45, 2.4, FL('#B84A7A')) + CI(-53, -38, 2.4, FL('#B84A7A'));
  g += CI(-28, -52, 4, FL(LINE)) + R(-10, -78, 24, 6, 3, FL('#B84A7A')) + P('M52 -44 q12 -2 10 8 q-4 6 -8 0', LN(3.5, '#E87AA8')) + P('M-20 -62 Q0 -72 24 -64', LN(4, '#FFFFFF', 0.5));
  return G(g, tr(x, y, s));
}
// puffy cloud (one silhouette, outline outside only). origin = bottom centre
function shCloud(x, y, s = 1, tn = tone(), col = '#FFFFFF', sh = '#DDEBF8') {
  const d = dC(-66, -28, 30) + dC(-18, -58, 42) + dC(32, -44, 36) + dC(76, -22, 24) + dRR(-96, -34, 196, 34, 17);
  return G(blob(d, tn.c(col), 4.5 / s, tn.line) + P(dRR(-92, -13, 188, 11, 5), { fill: tn.c(sh) }), tr(x, y, s));
}
// small flying bird. origin = body centre. o: flap 0..1, col, flip
function shBird(x, y, s = 1, tn = tone(), o = {}) {
  const col = o.col || '#4A4A6A';
  const fl = Math.sin((o.flap ?? 0.5) * Math.PI * 2);
  let b = P(`M-2 -2 Q-18 ${f(-14 - 18 * fl)} -32 ${f(-6 - 22 * fl)} Q-16 2 -2 4 Z M2 -2 Q18 ${f(-14 - 18 * fl)} 32 ${f(-6 - 22 * fl)} Q16 2 2 4 Z`, tn.ol(col, 3.5));
  b += E(0, 0, 12, 8.5, tn.ol(col, 3.5)) + P('M11 -3 L19 0 L11 3 Z', tn.ol('#FFB13B', 2));
  return G(b, `translate(${f(x)} ${f(y)}) scale(${f(o.flip ? -s : s)} ${f(s)})`);
}
// round lollipop-ish yard tree (origin = trunk base; ~360 wide, 520 tall at s 1). o: col, hi, dark, sway
function roundTree(x, y, s = 1, tn = tone(), o = {}) {
  const col = o.col || '#56B65A', hi = o.hi || '#8ADA72', dk = o.dark || '#3E9446';
  let t = P('M-26 0 Q-18 -100 -16 -210 L16 -210 Q18 -100 26 0 Z', tn.ol('#8A5634', 6)) + P('M-12 -200 L-70 -270 M8 -210 L60 -290', tn.ln(14, tn.line)) + P('M-12 -200 L-70 -270 M8 -210 L60 -290', tn.ln(7, '#8A5634'));
  const cd = dC(0, -380, 150) + dC(-120, -320, 96) + dC(124, -318, 96) + dC(-60, -460, 90) + dC(70, -452, 90);
  let cn = blob(cd, tn.c(col), 6, tn.line) + P(dC(-110, -290, 52) + dC(116, -286, 50) + dC(0, -260, 70), { fill: tn.c(dk), opacity: 0.55 });
  cn += P(dC(-70, -440, 36) + dC(30, -490, 26) + dC(-140, -350, 22) + dC(100, -400, 22), { fill: tn.c(hi), opacity: 0.9 });
  if (o.fruit) cn += P(dC(-40, -350, 11) + dC(60, -400, 11) + dC(100, -320, 11) + dC(-100, -400, 11), tn.ol('#FF6A5A', 3));
  t += o.sway ? G(cn, `rotate(${f(o.sway)} 0 -210)`) : cn;
  return G(t, tr(x, y, s));
}
// a street lamp (origin = base). on lights the head
function streetLamp(x, y, tn, on, s = 1) {
  let l = R(-9, -420, 18, 420, 4, tn.ol('#3A4060', 4)) + R(-20, -16, 40, 18, 4, tn.ol('#3A4060', 4));
  l += P('M0 -416 Q0 -452 40 -452', tn.ln(16)) + P('M0 -416 Q0 -452 40 -452', tn.ln(8, '#3A4060'));
  l += P('M22 -456 L60 -456 L66 -430 L16 -430 Z', tn.ol('#3A4060', 4)) + R(20, -432, 42, 10, 4, tn.ol(on ? '!#FFF0B0' : '#E8E8F0', 3));
  return G(l, tr(x, y, s));
}

// a hallway glimpse through an open doorway (x0..x1, top..base): warm wall, runner, light
function doorGlimpse(x0, x1, top, base, tn, lit = true) {
  let g = R(x0, top, x1 - x0, base - top + 4, 0, tn.fl('#B9D6A8')) + R(x0, top, x1 - x0, base - top, 0, { fill: 'url(#shVine)' });
  g += R(x0, base - 120, x1 - x0, 120, 0, tn.fl('#F4F0E6')) + R(x0, base - 6, x1 - x0, 30, 0, tn.fl('#B07A48')) + R(x0, base + 4, x1 - x0, 20, 0, tn.fl('#C8443C'));
  g += R((x0 + x1) / 2 - 40, top + 60, 80, 64, 4, tn.ol('#FFFFFF', 3)) + R((x0 + x1) / 2 - 30, top + 70, 60, 44, 2, tn.fl('#8AC0E8'));
  if (lit) g += R(x0, top, x1 - x0, base - top, 0, { fill: '#FFD890', opacity: 0.22 });
  return g;
}
// a panelled interior door (x0..x1, top..base). o: col, knob 'L'|'R', sign (svg drawn at the panel centre top)
function doorPanel(x0, x1, top, base, tn, o = {}) {
  const w = x1 - x0, col = o.col || '#FFFFFF', pc = o.panel || mix(col, '#000000', 0.12);
  let d = R(x0, top, w, base - top, 4, tn.ol(col, 5));
  d += P(dRR(x0 + w * 0.14, top + 30, w * 0.72, (base - top) * 0.36, 8) + dRR(x0 + w * 0.14, top + 52 + (base - top) * 0.36, w * 0.72, (base - top) * 0.46, 8), { fill: 'none', stroke: tn.c(pc), 'stroke-width': 5 });
  const kx = o.knob === 'L' ? x0 + 24 : x1 - 24, ky = top + (base - top) * 0.55;
  d += R(kx - 7, ky - 22, 14, 44, 6, tn.ol('#E8C86A', 3)) + CI(kx, ky, 9, tn.ol('#FFD86A', 3));
  if (o.sign) d += o.sign;
  return d;
}

// ================================================================= 1. BEDROOM — YOUR gamer room (THE main set)
// Violet walls (white pixel-plus pattern) over a deep-violet board wainscot with a lime chair rail, oak plank floor, the
// turquoise oval rug. LEFT (off-frame at rest, x < 0): the door to the hallway (KEEP OUT · BASE sign, light switch). In
// frame: the orange bed with the lime COIN duvet (bed front = layers.front) under the BRAINROT BASE poster, a GG pennant, a
// string of party lights and the hanging lamp; CENTRE: the charcoal desk with a turquoise LED edge, the BIG MONITOR (the
// belt comes OUT of it), speakers, RGB keyboard, the red digital desk clock, notebooks; the shelf of brainrot figurines above
// the monitor; the PC tower under the desk + the wall socket / power strip (SC12 "unplug it"); the turquoise gaming chair.
// RIGHT: the cream DRESSER with the SOCKS drawer (it can open), a piggy bank + a lava lamp on top, the RARITIES poster; the
// big double-hung WINDOW (the belt leaves through it; turquoise star curtains) — Chase climbs in, the dragon's eye looks in.
// Layer order: bg (sky / street through the window + the roof hole) · [things OUTSIDE the window: SPOTS.bedroom.outside, k .8]
//   · mid (room, furniture, figurines, the coin sea's back part, the buried mountain) · [YOU in the chair / on the bed / in
//   the hot tub: H.seatPose] · front (duvet + bed front, the chair back, the hot-tub wall, the keyboard-hole lip) ·
//   [standing characters on FLOOR 990, brainrots] · coins (front coin band) · fg ('') · light
// opts: see the index at the top / docs/SETS_HOUSE.md
const BR = {
  ceil: 40, rail: 612, base: 770,
  door: { x0: -350, x1: -100, top: 236 }, sw: { x: -50, y: 520 },
  bed: { x0: 20, x1: 650, top: 688, floor: 902, head: 430 },
  posterA: { x: 300, y: 292, w: 250, h: 330 }, pennant: { x: 560, y: 236 },
  shelf: { x0: 704, x1: 1236, y: 150 },
  desk: { x0: 650, x1: 1280, top: 600, floor: 842 },
  mon: { cx: 970, cy: 350, w: 460, h: 258 },
  chair: { x: 880, floor: 902, s: 1 },
  dresser: { x0: 1310, x1: 1560, top: 556, floor: 802 },
  posterB: { x: 1435, y: 318, w: 186, h: 246 },
  win: { x0: 1600, y0: 150, x1: 1890, y1: 600 },
  plug: { x: 724, y: 740 },
  rug: { x: 1000, y: 948, rx: 400, ry: 72 },
  lamp: { x: 520, y: 40 },
  clock: { x: 772, y: 600 },
  backpack: { x: 600, y: 872 },
  tower: { x: 1150 },
  tv: { x: 330, y: 300, w: 560, h: 315 },
  tub: { x: 350, y: 1084, s: 0.95 },
  hole: { x: 780 },
};
const BR_FIG = ['box', 'pancake', 'sock', 'tiger', 'bulb', 'fridge', 'noodle', 'trophy'];
// the jagged roof-hole outline (k 0..1), centred on BR.hole.x
function roofHolePath(k, cx = BR.hole.x, top = -700) {
  const w = lerp(120, 860, k), bot = lerp(70, 300, k);
  const pts = [[cx - w * 0.5, top]];
  const n = 13;
  for (let i = 1; i < n; i++) {
    const u = i / n, x = cx - w / 2 + u * w;
    const y = lerp(BR.ceil - 10, bot, Math.pow(Math.sin(u * Math.PI), 0.7)) + (i % 2 ? -1 : 1) * 26 * hash(i * 3.7) * k;
    pts.push([x + (hash(i * 9.1) - 0.5) * 30, y]);
  }
  pts.push([cx + w * 0.5, top]);
  return pts;
}
function bedroomLayers(t, o = {}) {
  const time = o.time || 'evening', nite = time === 'night', morn = time === 'morning', eve = time === 'evening';
  const empty = !!o.empty;
  const tn = timeTone(time, { sad: empty ? 0.25 : 0 });
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const W = BR.win, B = BR.bed, D = BR.desk, M = BR.mon, DR = BR.dresser;
  const coinsK = empty ? 0 : b01(o.coins), buried = empty ? 0 : b01(o.buried), dig = b01(o.dig), hole = b01(o.roofHole);
  const lux = typeof o.luxury === 'object' && o.luxury ? o.luxury : null;
  const luxK = lux ? 0 : b01(o.luxury);
  const L_TV = lux ? b01(lux.tv) : sm(0, 0.3, luxK), L_TH = lux ? b01(lux.throne) : sm(0.33, 0.62, luxK), L_TUB = lux ? b01(lux.tub) : sm(0.66, 0.96, luxK);
  const def_ = typeof o.defense === 'object' && o.defense ? o.defense : null;
  const dK = def_ ? 0 : b01(o.defense);
  const D_CAN = def_ ? b01(def_.cans) : sm(0, 0.25, dK), D_LOCK = def_ ? b01(def_.lock) : sm(0.25, 0.5, dK), D_SIR = def_ ? b01(def_.siren) : sm(0.5, 0.75, dK), D_LAS = def_ ? b01(def_.lasers) : sm(0.75, 1, dK);
  const alarm = b01(o.alarm), alert = b01(o.alert), flick = b01(o.flicker);
  const winK = b01(o.win), drawer = b01(o.drawer), doorK = b01(o.door);
  const monOn = o.monitor !== undefined ? o.monitor !== false && o.monitor !== 'off' : !empty && o.plug !== false;
  const mess = empty ? 0 : o.mess === undefined ? 0.45 : b01(o.mess);
  const lampK = b01(o.lamp, eve ? 1 : 0);
  const ledOn = o.led === undefined ? (nite || eve) && !empty : !!o.led;
  const flOn = flick > 0 ? hash(Math.floor(t * 13) * 1.7) > 0.38 : true;     // the flicker state this frame
  const holeP = hole > 0.02 ? roofHolePath(hole) : null;
  const holeId = holeP ? S.uid('shBRh') : '';
  // ---------------- bg: sky (through the window + the roof hole) + the street outside
  const skyT = o.storm || (nite && hole > 0.3) ? 'storm' : time;
  let bg = cover({ fill: `url(#${SKY[skyT] || 'shSkyDay'})` });
  if (nite || skyT === 'storm') bg += R(XL, YT, XR - XL, 1100, 0, { fill: 'url(#shStars)' }) + glow(1700, 220, 110, 'moon', 0.9) + CI(1700, 220, 30, { fill: '#FFF4C8', stroke: '#E8D490', 'stroke-width': 4 }) + CI(1690, 212, 6, { fill: '#F0E2A8' }) + CI(1710, 230, 4.5, { fill: '#F0E2A8' });
  else if (morn) bg += glow(1680, 300, 130, 'warm', 0.95) + CI(1680, 300, 34, { fill: '#FFEBA8', stroke: '#FFC24A', 'stroke-width': 5 }) + shCloud(1820, 230, 0.4, tn, '#FFFFFF', '#FFE2CC');
  if (skyT === 'storm') bg += shCloud(560 + Math.sin(t * 0.2) * 30, -40, 1.1, tn, '#4A2A72', '#3A1E5A') + shCloud(1040 + Math.sin(t * 0.17) * 30, 60, 0.9, tn, '#5A3282', '#42245E') + shCloud(1800, 120, 0.6, tn, '#4A2A72', '#3A1E5A');
  else bg += shCloud(1760, 240, 0.42, tn, '#FFFFFF', eve ? '#F2B0C0' : '#DCEBFA') + (eve ? glow(1700, 520, 160, 'warm', 0.8) : '');
  // the house across the street + a streetlamp + the branch
  bg += P('M1560 640 L1560 470 L1690 400 L1830 470 L1830 640 Z', O(nite ? '#2E3A72' : eve ? '#C07A9A' : '#9FD0A0', 4)) + P('M1548 478 L1690 392 L1842 478', LN(12, nite ? '#1C2452' : eve ? '#6A3A6A' : '#4A7A9A')) + R(1650, 500, 46, 44, 4, O(nite || eve ? '!#FFD27A' : '#CDEEFF', 3));
  bg += R(1860, 380, 10, 300, 3, O('#3A4060', 3)) + P('M1865 384 Q1865 360 1840 360', LN(8, '#3A4060')) + R(1820, 356, 30, 14, 5, O(nite || eve ? '!#FFE6A0' : '#E8E8F0', 3));
  if (nite || eve) bg += glow(1835, 372, 90, 'warm', 0.8);
  const sw = Math.sin(t * 0.7) * 1.5;
  bg += G(P('M1940 190 Q1850 214 1790 200', LN(14, nite ? '#141A38' : '#7A4A2A')) + blob(dE(1792, 196, 38, 22) + dE(1836, 218, 30, 18) + dE(1866, 186, 26, 16), C(nite ? '#1C2752' : eve ? '#5A8A5A' : '#5DB55A'), 3, tn.line), `rotate(${f(sw)} 1940 190)`);
  // ---------------- mid: the room
  let m = '';
  const doorOpen = doorK > 0.01;
  const holeD = holeP ? dP(holeP) : '';
  // walls + ceiling (window + open door cut out; the roof hole clips the whole wall group below)
  const wallHoles = dR(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0) + (doorOpen ? dR(BR.door.x0, BR.door.top, BR.door.x1 - BR.door.x0, BR.base - BR.door.top) : '');
  let wl = P(dR(XL, BR.ceil, XR - XL, BR.base - BR.ceil) + wallHoles, { fill: C('#8F7CE6'), 'fill-rule': 'evenodd' });
  wl += P(dR(XL, BR.ceil, XR - XL, BR.rail - BR.ceil) + wallHoles, { fill: 'url(#shPlus)', 'fill-rule': 'evenodd' });
  wl += R(XL, YT, XR - XL, BR.ceil - YT, 0, FL('#ECE6FA'));
  // wainscot + chair rail + crown moulding + the LED strip
  wl += band(BR.rail, BR.base, FL('#5B47A8')) + band(BR.rail, BR.base, { fill: 'url(#shBoards)' }) + band(BR.rail - 8, BR.rail + 10, O('#9BE05A', 4));
  wl += band(BR.ceil - 4, BR.ceil + 12, O('#FFFFFF', 4));
  if (ledOn) wl += band(BR.ceil + 12, BR.ceil + 18, { fill: 'url(#shRGB)', opacity: flOn ? 1 : 0.3 });
  // ---- wall decor (clipped out of the roof hole)
  let wd = '';
  // the door (off-frame left) + light switch
  {
    const Dd = BR.door;
    wd += R(Dd.x0 - 20, Dd.top - 20, Dd.x1 - Dd.x0 + 40, BR.base - Dd.top + 22, 4, O('#FFFFFF', 5));
    if (doorOpen) {
      wd += doorGlimpse(Dd.x0, Dd.x1, Dd.top, BR.base, tn, true);
      const dw = (Dd.x1 - Dd.x0) * (1 - doorK * 0.82);
      wd += G(doorPanel(Dd.x0, Dd.x0 + dw, Dd.top - 4 * doorK, BR.base + 10 * doorK, tn, { col: '#F6F2EA', knob: 'R' }), null);
    } else {
      const sign = G(R(-74, -40, 148, 80, 10, O('#FFE34A', 4)) + P('M-74 -26 h148 M-74 26 h148', LN(6, '#151515', 0.85)) + TF('KEEP OUT!', 0, -4, 22, C('#151515')) + TF('BASE', 0, 20, 20, C('#C8283C')), `translate(${(Dd.x0 + Dd.x1) / 2} ${Dd.top + 110}) rotate(-3)`);
      wd += doorPanel(Dd.x0, Dd.x1, Dd.top, BR.base, tn, { col: '#F6F2EA', knob: 'R', sign: sign + G(R(-22, -26, 44, 52, 8, O('#C9965A', 3)) + P('M-22 -12 l6 -10 l6 10 M10 -12 l6 -10 l6 10', O('#C9965A', 2.5)) + CI(-8, 2, 3, FL(LINE)) + CI(8, 2, 3, FL(LINE)), `translate(${(Dd.x0 + Dd.x1) / 2 + 40} ${Dd.top + 330}) rotate(8)`) });
    }
    wd += R(BR.sw.x - 22, BR.sw.y - 34, 44, 68, 8, O('#FFFFFF', 3.5)) + R(BR.sw.x - 7, BR.sw.y - 16, 14, 32, 4, O('#E8E4F0', 2.5));
  }
  // the hanging lamp (dangles when the roof breaks)
  if (L_TV < 0.5) {
    const lx = BR.lamp.x, sw2 = hole > 0.4 ? 18 * Math.sin(t * 2.3) + 24 : 0;
    const lit = lampK > 0.02 && flOn;
    const shade = P('M-60 0 Q-58 -36 0 -40 Q58 -36 60 0 Z', O(lit ? '!' + mix('#F7A64A', '#FFD27A', lampK * 0.6) : '#F7A64A', 4)) + R(-62, -4, 124, 10, 5, O('#FFFFFF', 3)) + E(0, 8, 26, 8, O(lit ? '!#FFF2C0' : '#F4EAD0', 3));
    wd += G(P('M0 0 V70', LN(4)) + G(shade, 'translate(0 110)'), `translate(${lx} ${BR.ceil}) rotate(${f(sw2)})`);
  }
  // string party lights over the bed
  {
    let wire = 'M30 150', bulbs = '';
    const lit = (nite || eve) && !empty && flOn;
    for (let i = 0; i <= 10; i++) { const x = 30 + i * 62, y = 150 + Math.sin((i / 10) * Math.PI * 3) * 14 + 22 * Math.sin((i / 10) * Math.PI); wire += ` L${x} ${f(y)}`; }
    for (let i = 0; i < 10; i++) { const x = 61 + i * 62, u = (i + 0.5) / 10, y = 150 + Math.sin(u * Math.PI * 3) * 14 + 22 * Math.sin(u * Math.PI) + 14; const c = ['#FF5A7A', '#FFD84A', '#5ADF8A', '#4AB8FF', '#C07AFF'][i % 5]; bulbs += E(x, y, 8, 11, O(lit ? '!' + c : c, 2.5)); }
    wd += P(wire, LN(3.5)) + bulbs;
  }
  wd += poster('base', BR.posterA.x, BR.posterA.y, BR.posterA.w, BR.posterA.h, tn, { rot: -2 });
  wd += poster('gg', BR.pennant.x, BR.pennant.y, 140, 70, tn, { rot: 6, col: '#2FB8B0', text: 'GG' });
  wd += poster('lucky', 560, 410, 120, 150, tn, { rot: 4 });
  wd += poster('rarity', BR.posterB.x, BR.posterB.y, BR.posterB.w, BR.posterB.h, tn, { rot: 1.5 });
  // the figurine shelf above the monitor
  {
    const Sh = BR.shelf;
    let sh = R(Sh.x0, Sh.y, Sh.x1 - Sh.x0, 16, 4, O('#F08C3A', 4)) + P(`M${Sh.x0 + 40} ${Sh.y + 16} l0 22 l20 -22 M${Sh.x1 - 40} ${Sh.y + 16} l0 22 l-20 -22`, O('#C9C4D8', 3));
    BR_FIG.forEach((k, i) => { sh += figurine(k, Sh.x0 + 40 + i * ((Sh.x1 - Sh.x0 - 80) / (BR_FIG.length - 1)), Sh.y + 2, 1.05, tn); });
    wd += sh;
  }
  // the giant TV (luxury) covers the bed wall
  if (L_TV > 0.01) {
    const s = outBack(L_TV), tvS = o.tvScreen !== undefined ? o.tvScreen : (w, h) => brainrotTitle(w, h, t);
    wd += G(giantTV(0, 0, BR.tv.w, BR.tv.h, tn, flOn ? tvS : '', {}), `translate(${BR.tv.x} ${BR.tv.y}) scale(${f(s)})`);
  }
  // security camera (defense)
  if (D_LAS > 0.3) wd += G(R(-40, -16, 70, 32, 8, O('#E8ECF2', 3.5)) + R(26, -10, 18, 20, 4, O('#2A2638', 3)) + CI(-28, 0, 4, FL(Math.sin(t * 5) > 0 ? '!#FF3A3A' : '#7A2A2A')) + P('M-40 0 L-60 -24 L-60 -40', LN(6, '#9AA0B0')), `translate(1290 ${BR.ceil + 70}) rotate(14)`);
  m += holeP ? G(wl + wd, null, { 'clip-path': `url(#${holeId})` }) : wl + wd;
  if (holeP) m += S.clipDef(holeId, P(dR(XL, YT, XR - XL, YB - YT) + holeD, { 'clip-rule': 'evenodd' }));
  // ---- the window: frame, sashes (the lower one slides up with o.win), curtains, sill (+ laser grid with defense)
  {
    const wc = (W.x0 + W.x1) / 2, sashH = (W.y1 - W.y0) / 2, up = winK * (sashH - 8);
    let w = P(`M${W.x0 - 22} ${W.y0 - 22} H${W.x1 + 22} V${W.y1 + 8} H${W.x0 - 22} Z M${W.x0} ${W.y0} V${W.y1} H${W.x1} V${W.y0} Z`, { fill: C('#FFFFFF'), 'fill-rule': 'evenodd', stroke: tn.line, 'stroke-width': 6 });
    // upper sash (fixed)
    const sash = (y0) => P(`M${W.x0} ${f(y0)} H${W.x1} V${f(y0 + sashH)} H${W.x0} Z M${W.x0 + 14} ${f(y0 + 14)} V${f(y0 + sashH - 10)} H${W.x1 - 14} V${f(y0 + 14)} Z`, { fill: C('#FFFFFF'), 'fill-rule': 'evenodd', stroke: tn.line, 'stroke-width': 4 }) + P(`M${wc} ${f(y0 + 14)} V${f(y0 + sashH - 10)}`, LN(8)) + P(`M${wc} ${f(y0 + 14)} V${f(y0 + sashH - 10)}`, LN(4, '#FFFFFF'));
    const glassShine = (y0) => P(`M${W.x0 + 26} ${f(y0 + sashH - 24)} L${W.x0 + 70} ${f(y0 + 26)} L${W.x0 + 92} ${f(y0 + 26)} L${W.x0 + 48} ${f(y0 + sashH - 24)} Z`, { fill: '#FFFFFF', opacity: nite ? 0.06 : 0.2 });
    w += glassShine(W.y0) + sash(W.y0);
    const ly = W.y0 + sashH - up;
    if (winK < 0.98) w += glassShine(ly) + sash(ly);
    else w += sash(ly);
    w += R(W.x0 - 36, W.y1 + 2, W.x1 - W.x0 + 72, 22, 6, O('#FFFFFF', 4.5));
    // curtains
    const curt = o.curtains === undefined ? 0.12 : b01(o.curtains);
    const cs = Math.sin(t * 1.1) * 3 + (winK > 0.5 ? Math.sin(t * 2.7) * 6 : 0), cw = 56 + curt * (W.x1 - W.x0) * 0.42;
    for (const [cx, d] of [[W.x0 - 30, 1], [W.x1 + 30, -1]]) {
      const inner = cx + d * cw;
      const cp = `M${cx - 30 * d} ${W.y0 - 44} L${f(inner)} ${W.y0 - 44} Q${f(inner - d * 14 + cs)} ${(W.y0 + W.y1) / 2} ${f(inner - d * 22 + cs)} ${W.y1 + 60} Q${f(cx + d * 10)} ${W.y1 + 74} ${f(cx - 30 * d + cs)} ${W.y1 + 66} Z`;
      w += P(cp, O('#36BFB6', 5)) + P(cp, { fill: 'url(#shStarsCurtain)' }) + P(`M${f(cx + d * cw * 0.45)} ${W.y0 - 34} Q${f(cx + d * cw * 0.5 + cs)} ${(W.y0 + W.y1) / 2} ${f(cx + d * cw * 0.4 + cs)} ${W.y1 + 54}`, LN(4, '#1E8A84', 0.8));
      w += R(cx + d * cw * 0.2 - 16, W.y0 + 300, 32, 14, 6, O('#FFD84A', 3));
    }
    w += R(W.x0 - 70, W.y0 - 54, W.x1 - W.x0 + 140, 12, 6, O('#5B47A8', 3.5)) + CI(W.x0 - 70, W.y0 - 48, 10, O('#9BE05A', 3)) + CI(W.x1 + 70, W.y0 - 48, 10, O('#9BE05A', 3));
    m += w;
  }
  // ---- floor: oak planks + skirting + the oval rug
  {
    m += R(XL, BR.base, XR - XL, YB - BR.base, 0, FL('#D69A5E')) + R(XL, BR.base, XR - XL, YB - BR.base, 0, { fill: 'url(#shGrain)' });
    let jn = '';
    for (let i = 0; i < 6; i++) { const y = BR.base + 24 + i * 26 + i * i * 9; jn += `M${XL} ${f(y)} H${XR} `; }
    m += P(jn, LN(3, '#B07A44', 0.55)) + band(BR.base - 14, BR.base + 2, O('#3E2E7A', 3.5)) + band(BR.base + 2, BR.base + 12, { fill: '#000', opacity: 0.1 });
    const Rg = BR.rug;
    m += E(Rg.x, Rg.y, Rg.rx, Rg.ry, O('#2FB8B0', 5)) + E(Rg.x, Rg.y, Rg.rx - 34, Rg.ry - 14, { fill: 'none', stroke: C('#FFD84A'), 'stroke-width': 10 }) + E(Rg.x, Rg.y, Rg.rx - 74, Rg.ry - 28, FL('#3FCFC6')) + E(Rg.x, Rg.y, Rg.rx, Rg.ry, { fill: 'url(#shRugDots)' }) + E(Rg.x, Rg.y, Rg.rx - 140, Rg.ry - 42, { fill: 'none', stroke: C('#FF7FB0'), 'stroke-width': 8 });
  }
  // ---- the bed (back part): headboard, mattress, pillow, a plush
  {
    let b = P(`M${B.x0} ${B.floor} L${B.x0} ${B.head + 40} Q${B.x0} ${B.head} ${B.x0 + 45} ${B.head} Q${B.x0 + 90} ${B.head} ${B.x0 + 90} ${B.head + 40} L${B.x0 + 90} ${B.floor} Z`, O('#F08C3A', 6)) + R(B.x0 + 16, B.head + 46, 58, 180, 12, FL('#D8742A')) + CI(B.x0 + 45, B.head + 26, 9, O('#FFD84A', 3));
    b += R(B.x0 + 80, B.top - 6, B.x1 - B.x0 - 110, 40, 12, O('#FFFFFF', 5));
    b += P(`M${B.x0 + 96} ${B.top + 2} Q${B.x0 + 86} ${B.top - 66} ${B.x0 + 150} ${B.top - 70} L${B.x0 + 236} ${B.top - 70} Q${B.x0 + 286} ${B.top - 66} ${B.x0 + 276} ${B.top + 2} Q${B.x0 + 186} ${B.top + 16} ${B.x0 + 96} ${B.top + 2} Z`, O('#FFFFFF', 5)) + P(`M${B.x0 + 112} ${B.top - 22} Q${B.x0 + 186} ${B.top - 8} ${B.x0 + 262} ${B.top - 26}`, LN(4, '#D8D0EC'));
    // footboard (back part)
    b += P(`M${B.x1 - 40} ${B.floor} L${B.x1 - 40} 630 Q${B.x1 - 40} 600 ${B.x1 - 10} 600 Q${B.x1 + 20} 600 ${B.x1 + 20} 630 L${B.x1 + 20} ${B.floor} Z`, O('#F08C3A', 6));
    // a plush (box-cat) at the pillow
    if (!empty) b += G(R(-24, -44, 48, 44, 9, O('#C9965A', 3.5)) + P('M-24 -36 l8 -16 l8 12 M8 -40 l8 -12 l8 16', O('#C9965A', 3)) + CI(-8, -24, 3.5, FL(LINE)) + CI(8, -24, 3.5, FL(LINE)) + P('M-4 -14 q4 4 8 0', LN(2.5)), `translate(${B.x0 + 330} ${B.top + 6}) rotate(-6)`);
    m += b;
  }
  // ---- wall socket + power strip + cords
  {
    const Pl = BR.plug, plugged = o.plug !== false;
    m += R(Pl.x - 24, Pl.y - 34, 48, 68, 8, O('#F4F0E6', 3.5)) + P(`M${Pl.x - 7} ${Pl.y - 14} v10 M${Pl.x + 7} ${Pl.y - 14} v10 M${Pl.x - 7} ${Pl.y + 8} v10 M${Pl.x + 7} ${Pl.y + 8} v10`, LN(4));
    const cordEnd = plugged ? [Pl.x, Pl.y - 9] : [Pl.x - 70, BR.base + 92];
    m += P(`M${BR.tower.x - 30} ${D.floor - 60} Q${BR.tower.x - 90} ${D.floor + 10} ${f(lerp(BR.tower.x - 30, cordEnd[0], 0.6))} ${D.floor - 10} Q${f(cordEnd[0] + 10)} ${f(cordEnd[1] + 60)} ${f(cordEnd[0])} ${f(cordEnd[1] + 16)}`, LN(6, '#2A2638'));
    m += G(R(-14, -16, 28, 30, 6, O('#2A2638', 3)) + P('M-6 -16 v-8 M6 -16 v-8', LN(4, '#C9D0DC')), plugged ? `translate(${Pl.x} ${Pl.y + 6})` : `translate(${cordEnd[0]} ${cordEnd[1]}) rotate(80)`);
  }
  // ---- the desk: PC tower, desk top + LED edge, monitor, speakers, keyboard, clock, notebooks, mouse
  {
    let d = R(D.x0 + 12, D.top + 18, 22, D.floor - D.top - 18, 4, O('#2A2638', 4)) + R(D.x1 - 34, D.top + 18, 22, D.floor - D.top - 18, 4, O('#2A2638', 4));
    // tower (glass side, RGB fans)
    const tx = BR.tower.x, pcOn = o.plug !== false && monOn;
    d += R(tx - 58, D.floor - 196, 116, 196, 8, O('#24212E', 4.5)) + R(tx - 46, D.floor - 182, 66, 166, 5, FL('#18161F'));
    for (const fy of [-146, -98, -50]) d += CI(tx - 13, D.floor + fy, 20, pcOn ? { fill: 'url(#shRGB)', stroke: tn.line, 'stroke-width': 3, opacity: nite ? 1 : 0.85 } : O('#2A2836', 3)) + CI(tx - 13, D.floor + fy, 6, FL('#151515'));
    d += R(tx + 28, D.floor - 182, 16, 6, 2, FL(pcOn ? '!#3DFF9A' : '#2A2836'));
    d += R(D.x0 - 10, D.top - 16, D.x1 - D.x0 + 20, 26, 6, O('#2E2A3E', 5)) + R(D.x0, D.top + 4, D.x1 - D.x0, 6, 3, pcOn ? { fill: C('#2FE8DC'), opacity: flOn ? 1 : 0.4 } : FL('#3A3550'));
    // monitor
    const x0 = M.cx - M.w / 2, y0 = M.cy - M.h / 2;
    d += R(M.cx - 18, y0 + M.h + 12, 36, D.top - 16 - y0 - M.h - 12, 4, O('#24212E', 4)) + E(M.cx, D.top - 16, 92, 10, O('#24212E', 4));
    d += R(x0 - 15, y0 - 15, M.w + 30, M.h + 34, 14, O('#1C1A26', 5)) + R(M.cx - 14, y0 - 24, 28, 12, 4, O('#24212E', 3)) + CI(M.cx, y0 - 18, 3, FL('#5A5470'));
    d += CI(x0 + M.w - 6, y0 + M.h + 10, 3.5, FL(monOn ? '!#3DFF9A' : '!#FF8A2A'));
    let scr = R(x0, y0, M.w, M.h, 5, FL(monOn ? '#05060A' : '#151824'));
    if (monOn) {
      const inner = o.screen !== undefined && o.screen !== null && o.screen !== false ? screenOf(o.screen, M.w, M.h) : brainrotTitle(M.w, M.h, t, { lucky: nite });
      scr += G(G(inner, tr(M.cx, M.cy)), null, { 'clip-path': 'url(#shClipBRMon)' });
      if (flick > 0 && !flOn) scr += R(x0, y0, M.w, M.h, 5, { fill: rainbowAt(t * 2), opacity: f(0.55 * flick) });
      if (alert > 0) scr += R(x0, y0, M.w, M.h, 5, { fill: '#FF2A2A', opacity: f(0.3 * alert * (0.6 + 0.4 * Math.sin(t * 10))) });
    } else scr += P(`M${x0 + 30} ${y0} L${x0 + 120} ${y0} L${x0 + 40} ${y0 + M.h} L${x0} ${y0 + M.h} L${x0} ${y0 + 70} Z`, { fill: '#FFFFFF', opacity: 0.06 });
    d += scr + R(x0, y0, M.w, M.h, 5, { fill: 'url(#shShine)', opacity: 0.35 }) + R(x0, y0, M.w, M.h, 5, LN(3, '#0A0B10'));
    // speakers
    for (const sx of [D.x0 + 12, D.x1 - 62]) d += R(sx, D.top - 108, 50, 92, 10, O('#2A2638', 4)) + CI(sx + 25, D.top - 78, 14, O('#3A3550', 3)) + CI(sx + 25, D.top - 38, 9, O('#3A3550', 3)) + CI(sx + 25, D.top - 78, 4, FL(pcOn && flOn ? '!#2FE8DC' : '#5A5470'));
    // keyboard + mouse
    const kb = dP([[M.cx - 130, D.top - 26], [M.cx + 130, D.top - 26], [M.cx + 140, D.top - 10], [M.cx - 140, D.top - 10]]);
    d += P(kb, { fill: pcOn ? 'url(#shRGB)' : C('#2A2638'), stroke: tn.line, 'stroke-width': 3.5, 'stroke-linejoin': 'round', opacity: 1 }) + P(`M${M.cx - 120} ${D.top - 20} H${M.cx + 120} M${M.cx - 126} ${D.top - 15} H${M.cx + 126}`, { stroke: '#151515', 'stroke-width': 1.6, opacity: 0.45, 'stroke-dasharray': '10 4' });
    d += E(M.cx + 196, D.top - 15, 17, 9, O('#2A2638', 3)) + R(M.cx + 160, D.top - 8, 80, 6, 2, FL('#3A3550'));
    // desk clock (red digits) + notebooks + a pencil cup
    const Ck = BR.clock;
    d += R(Ck.x - 46, Ck.y - 58, 92, 44, 8, O('#2A2638', 3.5)) + R(Ck.x - 38, Ck.y - 51, 76, 30, 4, FL('#120A0E')) + TF(o.clock || (nite ? '23:59' : eve ? '19:42' : '7:15'), Ck.x, Ck.y - 28, 24, '#FF3A3A', { 'letter-spacing': 1 });
    if (!empty || true) d += G(R(-52, -12, 104, 12, 3, O('#FF7FB0', 3)) + R(-48, -22, 96, 10, 3, O('#4AB8FF', 3)) + R(-50, -31, 100, 9, 3, O('#FFE34A', 3)), `translate(${M.cx + 210} ${D.top - 16}) rotate(-3)`);
    m += d;
  }
  // ---- the DRESSER with the SOCK drawer (o.drawer opens it), piggy bank, lava lamp
  {
    const x0 = DR.x0, x1 = DR.x1, w = x1 - x0, top = DR.top;
    let r = R(x0 + 14, DR.floor - 16, 20, 18, 3, O('#C9B89A', 3)) + R(x1 - 34, DR.floor - 16, 20, 18, 3, O('#C9B89A', 3));
    r += R(x0, top, w, DR.floor - 14 - top, 8, O('#F4EEE0', 5)) + R(x0 - 8, top - 8, w + 16, 18, 6, O('#FFF8EC', 4));
    const dh = 66, dys = [top + 22, top + 22 + dh + 8, top + 22 + 2 * (dh + 8)];
    // lower two drawers
    for (const dy of dys.slice(1)) r += R(x0 + 12, dy, w - 24, dh, 6, O('#FFF8EC', 3.5)) + R(x0 + w / 2 - 22, dy + dh / 2 - 6, 44, 12, 6, O('#2FB8B0', 3));
    // the sock drawer: pulled out = its front slides down + toward camera; inside, a nest of colourful socks peeks over it
    const dy = dys[0], op = drawer;
    const label = (x, y) => G(R(-34, -10, 68, 20, 2, O('#F6E8B8', 2)) + TF('SOCKS', 0, 7, 15, C('#5A3E2A')), `translate(${f(x)} ${f(y)}) rotate(-2)`);
    if (op > 0.01) {
      const fy = dy + 30 * op, grow = 1 + 0.07 * op;
      r += R(x0 + 12, dy, w - 24, dh, 4, FL('#3A2A20'));
      // the drawer box sides seen from above + the sock pile inside
      r += P(dP([[x0 + 12, dy], [x1 - 12, dy], [x1 - 6, f(fy)], [x0 + 6, f(fy)]]), O('#E8DCC4', 3));
      // a sock = leg + heel + foot, striped (origin = top of the cuff); hanging ones flop over the drawer front
      const sockD = 'M-11 0 h22 v40 q0 8 8 10 l14 4 q10 3 7 13 q-3 9 -13 6 l-26 -7 q-12 -4 -12 -16 Z';
      const sock = (sx, sy, c1, c2, rot, sc = 1) => G(P(sockD, O(c1, 3)) + P('M-11 8 h22 M-11 18 h22', LN(4.5, c2)) + R(-12, -4, 24, 8, 3, O(c2, 2.5)), `translate(${f(sx)} ${f(sy)}) rotate(${f(rot)}) scale(${f(sc)})`);
      const cols = [['#FF5A7A', '#FFFFFF'], ['#4AB8FF', '#FFE34A'], ['#5ADF8A', '#FFFFFF'], ['#C07AFF', '#FF9AD0'], ['#FFD84A', '#FF5A7A'], ['#FF9A3A', '#FFFFFF']];
      // cuffs peeking up inside the drawer
      let pile = '';
      cols.forEach(([c1, c2], i) => { pile += sock(x0 + 40 + i * ((w - 80) / 5), fy - 4 - 10 * op - 6 * hash(i * 3.1), c1, c2, (hash(i) - 0.5) * 50, 0.7); });
      r += pile;
      r += G(R(-(w - 24) / 2, 0, w - 24, dh, 6, O('#FFF8EC', 3.5)) + R(-22, dh / 2 - 6, 44, 12, 6, O('#2FB8B0', 3)) + label(0, dh / 2 - 22), `translate(${(x0 + x1) / 2} ${f(fy)}) scale(${f(grow)})`);
      // socks flopping over the front edge
      r += sock(x0 + 52, fy + 2, '#FF5A7A', '#FFFFFF', -6) + sock(x1 - 70, fy + 2, '#4AB8FF', '#FFE34A', 4, 0.9) + sock(x0 + 150, fy + 2, '#5ADF8A', '#FFFFFF', 10, 0.8);
    } else {
      r += R(x0 + 12, dy, w - 24, dh, 6, O('#FFF8EC', 3.5)) + R(x0 + w / 2 - 22, dy + dh / 2 - 6, 44, 12, 6, O('#2FB8B0', 3)) + label((x0 + x1) / 2, dy + dh / 2 - 22);
      r += P(`M${x0 + 70} ${dy + dh} q-6 18 4 26 l14 -2 l-2 -24 Z`, O('#FF5A7A', 2.5));
    }
    // top: piggy bank, lava lamp (siren with defense)
    r += piggyBank(x0 + 64, top - 8, 0.8, tn);
    const lav = Math.sin(t * 0.9);
    r += G(P('M-16 0 L-10 -24 L-14 -70 L14 -70 L10 -24 L16 0 Z', O('#3A3550', 3.5)) + P('M-12 -26 L-14 -66 L14 -66 L12 -26 Z', O(nite || eve ? '!#FF7FB0' : '#FF9AC8', 2.5)) + CI(-2, f(-40 + lav * 8), 6, FL(nite || eve ? '!#FFE34A' : '#FFD84A')) + CI(4, f(-56 - lav * 4), 4, FL(nite || eve ? '!#FFE34A' : '#FFD84A')) + R(-10, -82, 20, 12, 5, O('#3A3550', 3)), `translate(${x1 - 40} ${top - 8})`);
    m += r;
  }
  // ---- backpack + mess (clothes, snack bags, a controller)
  if (o.backpack !== false && !empty) m += G(R(-48, -104, 96, 104, 24, O('#FF7A3A', 4.5)) + R(-32, -52, 64, 40, 10, O('#E05A2A', 3.5)) + P('M-28 -104 Q0 -140 28 -104', LN(7)) + P('M-28 -104 Q0 -140 28 -104', LN(3.5, '#5B47A8')) + R(-34, -100, 14, 70, 6, FL('#5B47A8')) + G(R(-20, -10, 40, 20, 3, O('#FFFFFF', 2.5)) + P('M-14 -2 h28 M-14 4 h20', LN(2, '#4AB8FF')), 'translate(14 -112) rotate(14)'), `translate(${BR.backpack.x} ${BR.backpack.y}) rotate(-6)`);
  if (mess > 0.1) m += G(P('M-60 0 Q-40 -30 20 -24 Q70 -26 60 4 Q0 16 -60 0 Z', O('#E84A5A', 4)) + P('M-30 -14 Q10 -20 40 -12', LN(3, '#B8303A')), 'translate(1420 920)');
  if (mess > 0.3) m += G(R(-26, -36, 52, 36, 8, O('#FFD84A', 3)) + P('M-26 -36 l8 -8 h36 l8 8', O('#FFE680', 3)) + TF('CHIPS', 0, -12, 13, C('#E84A5A')), 'translate(1196 846) rotate(-12)') + G(R(-30, -8, 60, 16, 8, O('#5A5470', 3)) + CI(-14, 0, 4, FL('#FF5A7A')) + CI(14, 0, 4, FL('#5ADF8A')), 'translate(560 960) rotate(8)');
  if (mess > 0.6) m += G(P('M-40 0 L-30 -30 L30 -30 L40 0 Z', O('#4AB8FF', 3.5)) + P('M-20 -30 v-10 h40 v10', LN(3, '#2A6EBA')), 'translate(1500 900) rotate(10)');
  // ---- defense: energy cans, chains + the giant padlock on the dresser, the siren, laser emitters on the window
  if (D_CAN > 0.01) {
    let cn = '';
    const nDesk = Math.round(4 * D_CAN), cols = ['#5DE04A', '#C07AFF', '#FF5A7A', '#4AB8FF'];
    for (let i = 0; i < nDesk; i++) cn += energyCan(D.x0 + 90 + i * 30, D.top - 16, 0.9, tn, { col: cols[i % 4] });
    // the can pyramid on the floor
    const rows = [4, 3, 2, 1], nP = Math.round(10 * D_CAN);
    let k = 0;
    rows.forEach((n, r) => { for (let i = 0; i < n; i++) { if (k++ >= nP) return; cn += energyCan(1170 + (i - (n - 1) / 2) * 28 + 0, 862 - r * 46, 0.92, tn, { col: cols[(i + r) % 4] }); } });
    if (D_CAN > 0.5) cn += energyCan(640, 952, 0.95, tn, { col: '#C07AFF', crushed: true, rot: 70 }) + energyCan(1490, 980, 0.95, tn, { col: '#5DE04A', crushed: true, rot: -60 });
    m += cn;
  }
  if (D_LOCK > 0.01) {
    const yk = DR.top + 120, k = D_LOCK;
    m += G(chain(DR.x0 - 10, yk - 40, DR.x1 + 10, yk + 40, tn, 10) + chain(DR.x0 - 10, yk + 40, DR.x1 + 10, yk - 40, tn, 10) + padlock((DR.x0 + DR.x1) / 2, yk + 110, 0.55, tn), null, k < 1 ? { opacity: f(k) } : {});
  }
  if (D_SIR > 0.01) m += siren((DR.x0 + DR.x1) / 2 + 10, DR.top - 8, 0.95 * outBack(D_SIR), tn, alarm, t);
  if (D_LAS > 0.01) {
    let em = '';
    for (const [ex, ey] of [[W.x0 - 6, W.y0 + 40], [W.x0 - 6, W.y1 - 40], [W.x1 + 6, W.y0 + 40], [W.x1 + 6, W.y1 - 40], [W.x0 - 6, (W.y0 + W.y1) / 2], [W.x1 + 6, (W.y0 + W.y1) / 2]]) em += R(ex - 16, ey - 14, 32, 28, 6, O('#2A2638', 3.5)) + CI(ex, ey, 6, FL('!#FF3A3A'));
    m += em;
  }
  // ---- the gaming chair / the THRONE (luxury): base + facing-camera back in mid; the back seen from behind goes in front
  const chairMode = o.chair === undefined ? (buried > 0.5 ? false : 'back') : o.chair;
  const CH = BR.chair;
  const chairX = chairMode === 'aside' ? 470 : empty ? CH.x + 40 : CH.x;
  const throne = L_TH > 0.5;
  const chairFn = throne ? throneChair : gamingChair;
  if (chairMode === 'front' || chairMode === 'aside') m += chairFn('front', chairX, CH.floor, CH.s, tn) + chairFn('base', chairX, CH.floor, CH.s, tn);
  else if (chairMode === 'back') m += chairFn('base', chairX, CH.floor, CH.s, tn);
  // ---- the roof hole: torn plaster rim, the roof's shingle layer, a broken rafter, dangling laths, debris on the floor
  if (holeP) {
    const k = hole, cx = BR.hole.x, w = lerp(120, 860, k);
    let rim = '';
    // the cut wall thickness: a pale plaster band just inside the hole edge
    const inner = holeP.map(([x, y], i) => (i === 0 || i === holeP.length - 1 ? [x, y] : [x + (cx - x) * 0.04, y - 16 - 6 * hash(i * 5.3)]));
    rim += P(dP(holeP.concat(inner.slice().reverse())), { fill: C('#D8D0F0'), stroke: tn.line, 'stroke-width': 5, 'stroke-linejoin': 'round' });
    // the roof deck + shingles seen in the gap above the ceiling line
    rim += P(dP([[cx - w * 0.5, -260], [cx + w * 0.5, -260], [cx + w * 0.46, -170], [cx - w * 0.46, -170]]), O('#5E4C92', 5)) + P(dP([[cx - w * 0.5, -260], [cx + w * 0.5, -260], [cx + w * 0.46, -170], [cx - w * 0.46, -170]]), { fill: 'url(#shShingle)' });
    // a broken rafter poking down into the hole + dangling laths
    rim += P(`M${f(cx - w * 0.46)} -120 L${f(cx - w * 0.08)} ${f(BR.ceil + 70 * k)} L${f(cx - w * 0.02)} ${f(BR.ceil + 40 * k)} L${f(cx - w * 0.06)} ${f(BR.ceil + 96 * k)}`, LN(28)) + P(`M${f(cx - w * 0.46)} -120 L${f(cx - w * 0.08)} ${f(BR.ceil + 70 * k)}`, LN(18, '#B07A48'));
    let la = '';
    for (let i = 3; i < holeP.length - 3; i += 3) { const [x, y] = holeP[i]; la += `M${f(x)} ${f(y - 10)} l${f((hash(i) - 0.5) * 24)} ${f(34 + 30 * hash(i * 2))} `; }
    rim += P(la, LN(11)) + P(la, LN(5, '#D8A870'));
    // a wire with the dangling lamp is drawn above; a few shingles falling
    let sh = '';
    for (let i = 0; i < 4; i++) { const x = cx - w * 0.3 + i * w * 0.2, y = BR.ceil + 120 + 120 * hash(i * 3) + md(t * 60 + i * 50, 200) * k; sh += G(P(dP([[-26, -14], [26, -10], [24, 14], [-24, 12]]), O('#5E4C92', 3)), `translate(${f(x)} ${f(y)}) rotate(${f(t * 90 * (i % 2 ? 1 : -1) + i * 40)})`); }
    rim += sh;
    m += rim;
    // debris on the floor
    let db = '';
    for (let i = 0; i < Math.round(14 * k); i++) { const x = cx - 300 + 600 * hash(i * 4.4), y = 880 + 90 * hash(i * 2.2), r = 10 + 16 * hash(i * 7.7); db += dP([[x - r, y], [x - r * 0.4, y - r * 0.8], [x + r, y - r * 0.4], [x + r * 0.7, y + r * 0.3]]); }
    m += P(db, O('#ECE6FA', 3)) + (k > 0.5 ? P(dP([[cx - 120, 900], [cx - 30, 860], [cx + 60, 880], [cx + 40, 910], [cx - 100, 914]]), O('#5E4C92', 3.5)) : '');
  }
  // ---- coins: the back part of the flood (+ scattered coins)
  const cf = coinFloor(coinsK, { base: BR.base, floor: 990, t, tn, seed: 2, depth: o.coinsDepth });
  m += cf.back;
  // ---- the buried desk: a mountain of coins (dig = the hole at the keyboard)
  let digLip = '';
  if (buried > 0.01) {
    const py = lerp(860, 130, buried), px = 880;
    const hk = dig > 0.01 ? { x: M.cx, y: D.top - 30, rx: 170, ry: 80, k: sm(0, 0.6, dig) } : null;
    m += coinMountain(lerp(px - 180, 520, buried), lerp(px + 180, 1440, buried), 880, px, py, { tn, t, seed: 4, hole: hk });
    if (hk && hk.k > 0.05) {
      // the keyboard in the cave, then the coin lip in front of it (layers.front): a tiny brainrot pops up between them
      const k = hk.k, cx = hk.x, cy = hk.y, rx = hk.rx * k, ry = hk.ry * k, kw = Math.min(130, rx * 0.8);
      const kb = dP([[cx - kw, D.top - 26], [cx + kw, D.top - 26], [cx + kw + 10, D.top - 10], [cx - kw - 10, D.top - 10]]);
      m += G(R(cx - rx * 0.92, D.top - 16, rx * 1.84, 22, 4, O('#2E2A3E', 4)) + P(kb, { fill: o.plug !== false ? 'url(#shRGB)' : C('#2A2638'), stroke: tn.line, 'stroke-width': 3.5 }), null, { opacity: f(sm(0.3, 0.8, dig)) });
      const ly = cy + ry * 0.62;
      let top = `M${f(cx - rx - 30)} ${f(ly + 14)}`;
      for (let i = 0; i < 6; i++) { const x0_ = cx - rx - 30 + (i / 6) * (2 * rx + 60), x1_ = cx - rx - 30 + ((i + 1) / 6) * (2 * rx + 60); top += ` Q${f((x0_ + x1_) / 2)} ${f(ly - 18 - 10 * hash(i * 3.3))} ${f(x1_)} ${f(ly + (i === 5 ? 14 : 2 * hash(i)))}`; }
      const lip = top + ` L${f(cx + rx + 40)} ${f(cy + ry + 90)} L${f(cx - rx - 40)} ${f(cy + ry + 90)} Z`;
      digLip = P(lip, { fill: goldC(tn, '#E2A62A') }) + P(lip, { fill: 'url(#shCoinWall)', opacity: f(tn.dark ? 0.8 : 1) }) + P(top, LN(5)) + P(top.replace(/M[^Q]*/, `M${f(cx - rx - 20)} ${f(ly + 8)}`), gln(tn, 4, '#FFF0A0', 0.5));
    }
  }
  // ---------------- front: duvet + bed front + footboard, the chair back, the hot tub wall, the dig lip
  let bedFront = '';
  {
    bedFront += R(B.x0 + 80, B.floor - 70, B.x1 - B.x0 - 110, 70, 4, O('#D8742A', 4)) + R(B.x0 + 92, B.floor - 22, 22, 26, 3, O('#B8601E', 3)) + R(B.x1 - 64, B.floor - 22, 22, 26, 3, O('#B8601E', 3));
    const dd = B.floor - 74;
    const dv = `M${B.x0 + 84} ${B.top + 16} L${B.x1 - 26} ${B.top + 16} Q${B.x1 - 14} ${(B.top + dd) / 2} ${B.x1 - 22} ${dd} Q${(B.x0 + B.x1) / 2} ${dd + 16} ${B.x0 + 88} ${dd} Z`;
    bedFront += P(dv, O('#8FD14F', 5)) + P(dv, { fill: 'url(#shCoinDuvet)' }) + P(`M${B.x0 + 90} ${dd - 10} Q${(B.x0 + B.x1) / 2} ${dd + 6} ${B.x1 - 24} ${dd - 10}`, LN(6, '#FFFFFF', 0.85));
    // the folded duvet top + a fold line
    const tq = `M${B.x1 - 250} ${B.top + 20} Q${B.x1 - 262} ${B.top - 34} ${B.x1 - 210} ${B.top - 36} L${B.x1 - 70} ${B.top - 32} Q${B.x1 - 24} ${B.top - 24} ${B.x1 - 24} ${B.top + 20} Z`;
    bedFront += P(tq, O('#9ADE5A', 5)) + P(tq, { fill: 'url(#shCoinDuvet)' }) + P(`M${B.x1 - 250} ${B.top - 6} Q${B.x1 - 240} ${B.top - 30} ${B.x1 - 200} ${B.top - 30}`, LN(8, '#FFFFFF', 0.9));
    let fo = '';
    for (const fx of [250, 400, 540]) fo += `M${fx} ${B.top + 40} Q${fx - 10} ${(B.top + dd) / 2} ${fx + 6} ${dd - 16} `;
    bedFront += P(fo, LN(4, '#4E8A26', 0.5));
    bedFront += R(B.x1 - 40, 650, 60, B.floor - 650, 4, O('#F08C3A', 6)) + R(B.x1 - 30, 670, 14, B.floor - 700, 5, FL('#FFB06A')) + R(B.x1 - 46, 638, 72, 18, 6, O('#FFA04A', 4)) + CI(B.x1 - 10, 620, 16, O('#FFD84A', 4));
  }
  let fr = '';
  if (chairMode === 'back') fr += chairFn('back', chairX, CH.floor, CH.s, tn);
  if (L_TUB > 0.01) {
    // the hot tub stands in front of the bed: the bed front moves to mid, the sitter goes between mid and front
    const s = BR.tub.s * outBack(L_TUB), tb = hotTub(BR.tub.x, BR.tub.y, s, tn, { t });
    m += bedFront + tb.back;
    fr += tb.front;
  } else fr = bedFront + fr;
  fr += digLip;
  // ---------------- coins (front band)
  const coinsFront = cf.front;
  // ---------------- light
  let light = '';
  const gk = Array.isArray(o.glow) ? 0 : b01(o.glow, nite && monOn ? 1 : 0);
  const gcol = o.glowCol || (alert > 0.5 ? 'red' : 'blue');
  const gid = gcol === 'rainbow' ? 'shGlow' + ['Pink', 'Gold', 'Green', 'Cyan', 'Purple'][Math.floor(md(t * 1.5, 5))] : (GLOWID[gcol] || 'shGlowBlue');
  if (nite) {
    light += cover({ fill: '#060A2A', opacity: 0.14 }) + darkRing(monOn ? M.cx : 1000, 560, 900, 520, '#02041A', monOn ? 0.32 : 0.4, 6);
    light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x0 - 60, 1040], [W.x0 - 420, 1040]]), { fill: 'url(#shBeamMoon)', opacity: 0.32 });
    if (ledOn) light += band(BR.ceil + 18, BR.ceil + 120, { fill: '#B07CFF', opacity: flOn ? 0.07 : 0.02 });
  } else if (morn) {
    light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x0 - 180, 1040], [W.x0 - 620, 1040]]), { fill: 'url(#shBeamSun)', opacity: 0.34 });
    let dm = '';
    for (let i = 0; i < 9; i++) { const u = md(t * 0.03 + hash(i * 3.3), 1), x = lerp(W.x0 - 300, W.x1, hash(i * 7.1)) + Math.sin(t * 0.7 + i) * 18 - u * 140, y = lerp(W.y0 + 60, 860, u); dm += dC(x, y, 2.6 + hash(i) * 1.8); }
    light += P(dm, { fill: '#FFF6D8', opacity: 0.7 }) + cover({ fill: '#FFB060', opacity: 0.05 });
  } else if (eve) light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x0 - 100, 1040], [W.x0 - 520, 1040]]), { fill: 'url(#shBeamSun)', opacity: 0.22 }) + cover({ fill: '#FF7A50', opacity: 0.05 });
  if (lampK > 0.02 && flOn) light += glow(BR.lamp.x, BR.ceil + 130, 260, 'warm', 0.85 * lampK) + pool(BR.lamp.x, 900, 520, 120, '#FFD58A', 0.1 * lampK, 3);
  if ((nite || eve) && !empty && flOn) light += glow(340, 170, 200, 'pink', 0.35);
  if (monOn) {
    const mk = nite ? 1 : 0.45;
    light += glow(M.cx, M.cy, 330, gid, 0.5 * mk) + P(dP([[M.cx - M.w / 2, M.cy + M.h / 2], [M.cx + M.w / 2, M.cy + M.h / 2], [M.cx + 360, 1040], [M.cx - 360, 1040]]), { fill: 'url(#shBeamScreen)', opacity: f(0.2 * mk) });
  }
  if (gk > 0.01) light += glow(CH.x, 600, 230, gid, 0.42 * gk) + glow(M.cx + 80, 760, 300, gid, 0.3 * gk) + pool(M.cx, 960, 440, 80, '#8FD8FF', 0.1 * gk, 3);
  if (Array.isArray(o.glow)) for (const g of o.glow) { const k = g.k ?? 1; if (k > 0.01) light += glow(g.x, g.y, g.r || 180, GLOWID[g.col] || gid, 0.75 * k); }
  if (D_SIR > 0.5 && alarm > 0.01) {
    const a = t * 7, sx = (DR.x0 + DR.x1) / 2 + 10, sy = DR.top - 60;
    light += glow(sx, sy, 160, 'red', 0.9 * alarm * (0.6 + 0.4 * Math.sin(t * 12)));
    for (const d of [0, Math.PI]) { const aa = a + d, ex = sx + Math.cos(aa) * 1600, ey = sy + Math.sin(aa) * 500; light += P(dP([[sx, sy], [ex - 140 * Math.sin(aa), ey + 140 * Math.cos(aa) * 0.3], [ex + 140 * Math.sin(aa), ey - 140 * Math.cos(aa) * 0.3]]), { fill: '#FF2A2A', opacity: f(0.14 * alarm) }); }
    light += cover({ fill: '#FF1A1A', opacity: f(0.08 * alarm * (0.5 + 0.5 * Math.sin(t * 12))) });
  }
  if (D_LAS > 0.01) {
    const pts = [[W.x0 - 6, W.y0 + 40], [W.x1 + 6, W.y1 - 40], [W.x0 - 6, W.y1 - 40], [W.x1 + 6, W.y0 + 40], [W.x0 - 6, (W.y0 + W.y1) / 2], [W.x1 + 6, (W.y0 + W.y1) / 2]];
    let bm = '';
    const n = D_LAS;
    for (let i = 0; i < 6; i += 2) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; bm += `M${f(ax)} ${f(ay)} L${f(lerp(ax, bx, n))} ${f(lerp(ay, by, n))} `; }
    bm += `M${W.x0 - 6} ${W.y0 + 40} L${f(lerp(W.x0, W.x1 + 6, n))} ${W.y0 + 40} M${W.x0 - 6} ${W.y1 - 40} L${f(lerp(W.x0, W.x1 + 6, n))} ${W.y1 - 40}`;
    const pulse = 0.8 + 0.2 * Math.sin(t * 20);
    light += P(bm, { fill: 'none', stroke: '#FF3A3A', 'stroke-width': 14, opacity: f(0.25 * pulse), 'stroke-linecap': 'round' }) + P(bm, { fill: 'none', stroke: '#FF8A7A', 'stroke-width': 4, 'stroke-linecap': 'round' });
  }
  if (alert > 0.01) light += cover({ fill: '#FF2030', opacity: f(0.12 * alert * (0.65 + 0.35 * Math.sin(t * 9))) }) + glow(M.cx, M.cy, 420, 'red', 0.6 * alert);
  if (flick > 0.01 && !flOn) light += cover({ fill: '#03041A', opacity: f(0.42 * flick) }) + glow(M.cx, M.cy, 380, ['shGlowPink', 'shGlowCyan', 'shGlowGold', 'shGlowPurple'][Math.floor(t * 13) % 4], 0.8 * flick);
  if (holeP && (nite || skyT === 'storm')) light += P(dP([[BR.hole.x - 200, BR.ceil], [BR.hole.x + 200, BR.ceil], [BR.hole.x + 460, 1040], [BR.hole.x - 360, 1040]]), { fill: 'url(#shBeamMoon)', opacity: f(0.14 * hole) });
  if (empty) light += cover({ fill: '#0A0E2A', opacity: nite ? 0.1 : 0.04 });
  return { bg, mid: m, front: fr, coins: coinsFront, fg: '', light };
}
const bedroom = makeSet(bedroomLayers);
def(`<clipPath id="shClipBRMon"><rect x="${BR.mon.cx - BR.mon.w / 2}" y="${BR.mon.cy - BR.mon.h / 2}" width="${BR.mon.w}" height="${BR.mon.h}" rx="5"/></clipPath>`);
// ================================================================= 2. LULU'S ROOM — pastel, crayon Scatolinos, tea party, the shoe-box bed
// crayon drawing on paper (origin = centre; w x h). kinds: 'scato' (the box-cat + SCATOLINO), 'family' (stick family + the
// box), 'rainbow' (rainbow, sun face, box on a cloud), 'tea' (tea party, box in a top hat), 'heart' (big heart SCATO),
// 'house' (our house + the box in the window)
function crayonSheet(kind, x, y, w, h, rot = 0, tn = tone()) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const cr = (d, col, wd = 6) => P(d, { fill: 'none', stroke: C(col), 'stroke-width': wd, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const crF = (d, col, op = 0.75) => P(d, { fill: C(col), opacity: op });
  const box = (bx, by, s, col = '#B8834A') => { const d = `M${f(bx - 26 * s)} ${f(by)} L${f(bx - 24 * s)} ${f(by - 40 * s)} L${f(bx - 16 * s)} ${f(by - 56 * s)} L${f(bx - 8 * s)} ${f(by - 42 * s)} L${f(bx + 8 * s)} ${f(by - 42 * s)} L${f(bx + 16 * s)} ${f(by - 56 * s)} L${f(bx + 24 * s)} ${f(by - 40 * s)} L${f(bx + 26 * s)} ${f(by)} Z`; return crF(d, col, 0.6) + cr(d, '#7A4A22', 5 * s) + P(dC(bx - 9 * s, by - 26 * s, 3.5 * s) + dC(bx + 9 * s, by - 26 * s, 3.5 * s), FL('#2A1A10')) + cr(`M${f(bx - 7 * s)} ${f(by - 14 * s)} Q${f(bx)} ${f(by - 8 * s)} ${f(bx + 7 * s)} ${f(by - 14 * s)}`, '#2A1A10', 3 * s); };
  let g = R(-w / 2 + 5, -h / 2 + 6, w, h, 3, { fill: '#000', opacity: 0.12 }) + R(-w / 2, -h / 2, w, h, 3, O('#FFFDF6', 3.5));
  const s = Math.min(w, h) / 140;
  if (kind === 'scato') {
    g += box(0, h * 0.22, s * 1.5) + cr(dHeart(-w * 0.3, -h * 0.25, 10 * s), '#FF4F8A', 5) + cr(dHeart(w * 0.32, -h * 0.05, 8 * s), '#FF4F8A', 5);
    g += TF('SCATOLINO', 0, -h * 0.32, w * 0.13, C('#3A8AE8'), { 'font-family': 'Lilita One, sans-serif' }) + cr(`M${f(-w * 0.4)} ${f(h * 0.36)} Q0 ${f(h * 0.3)} ${f(w * 0.4)} ${f(h * 0.38)}`, '#5ACB5A', 6);
  } else if (kind === 'family') {
    const fig = (fx, fh, head, body, extra = '') => cr(`M${f(fx)} ${f(h * 0.36 - fh * 0.45)} L${f(fx - 8 * s)} ${f(h * 0.36)} M${f(fx)} ${f(h * 0.36 - fh * 0.45)} L${f(fx + 8 * s)} ${f(h * 0.36)} M${f(fx - 14 * s)} ${f(h * 0.36 - fh * 0.75)} L${f(fx + 14 * s)} ${f(h * 0.36 - fh * 0.75)}`, '#2A2A3A', 4) + crF(dRR(fx - 9 * s, h * 0.36 - fh * 0.9, 18 * s, fh * 0.45, 4), body, 0.8) + crF(dC(fx, h * 0.36 - fh, 11 * s), head, 0.9) + cr(dC(fx, h * 0.36 - fh, 11 * s), '#2A2A3A', 3) + extra;
    g += fig(-w * 0.32, 80 * s, '#FFFFFF', '#C8453C') + fig(-w * 0.08, 58 * s, '#FFFFFF', '#E8402E', cr(`M${f(-w * 0.08 - 12 * s)} ${f(h * 0.36 - 66 * s)} Q${f(-w * 0.08)} ${f(h * 0.36 - 76 * s)} ${f(-w * 0.08 + 12 * s)} ${f(h * 0.36 - 66 * s)}`, '#FF7A1A', 7)) + fig(w * 0.12, 44 * s, '#FFFFFF', '#FFD23A') + box(w * 0.32, h * 0.36, s * 0.7);
    g += cr(`M${f(-w * 0.44)} ${f(-h * 0.36)} l${f(14 * s)} 0 M${f(w * 0.3)} ${f(-h * 0.34)} a${f(14 * s)} ${f(14 * s)} 0 1 1 0.1 0`, '#FFB020', 5) + TF('MY FAMLY', 0, -h * 0.3, w * 0.12, C('#A24BFF'));
  } else if (kind === 'rainbow') {
    const rc = ['#FF4F6E', '#FFA03A', '#FFE34A', '#4AE07A', '#3AA8FF'];
    rc.forEach((c, i) => { g += cr(`M${f(-w * 0.42 + i * 7 * s)} ${f(h * 0.2)} A${f(w * 0.42 - i * 7 * s)} ${f(h * 0.5 - i * 7 * s)} 0 0 1 ${f(w * 0.42 - i * 7 * s)} ${f(h * 0.2)}`, c, 6); });
    g += crF(dC(w * 0.32, -h * 0.3, 13 * s), '#FFD23A', 0.9) + cr(dC(w * 0.32, -h * 0.3, 13 * s), '#FFA020', 3) + crF(dRR(-w * 0.2, h * 0.16, w * 0.4, 18 * s, 9 * s), '#E8F4FF', 1) + cr(dRR(-w * 0.2, h * 0.16, w * 0.4, 18 * s, 9 * s), '#7AB8F0', 4) + box(0, h * 0.18, s * 0.8);
  } else if (kind === 'tea') {
    g += cr(`M${f(-w * 0.36)} ${f(h * 0.16)} H${f(w * 0.36)} M${f(-w * 0.26)} ${f(h * 0.16)} V${f(h * 0.4)} M${f(w * 0.26)} ${f(h * 0.16)} V${f(h * 0.4)}`, '#FF7AB8', 6);
    g += crF(dRR(-w * 0.32, h * 0.04, 16 * s, 12 * s, 3), '#3AA8FF') + crF(dRR(w * 0.2, h * 0.04, 16 * s, 12 * s, 3), '#4AE07A') + box(0, h * 0.14, s * 0.9) + crF(dRR(-12 * s, -h * 0.1 - 34 * s, 24 * s, 22 * s, 2) + dRR(-18 * s, -h * 0.1 - 14 * s, 36 * s, 6 * s, 2), '#2A2A3A', 0.9);
    g += TF('TEA TIME', 0, -h * 0.36, w * 0.12, C('#FF4F8A'));
  } else if (kind === 'heart') {
    g += crF(dHeart(0, -h * 0.02, w * 0.28), '#FF7AB8', 0.55) + cr(dHeart(0, -h * 0.02, w * 0.28), '#FF2E7A', 6) + TF('SCATO', 0, h * 0.04, w * 0.16, C('#FFFFFF'), { stroke: C('#FF2E7A'), 'stroke-width': 5, 'paint-order': 'stroke' }) + TF('4 EVER', 0, h * 0.4, w * 0.11, C('#A24BFF'));
  } else if (kind === 'house') {
    g += crF(dR(-w * 0.28, -h * 0.05, w * 0.56, h * 0.38), '#FFD86A', 0.7) + cr(dR(-w * 0.28, -h * 0.05, w * 0.56, h * 0.38), '#C8963A', 5) + crF(dP([[-w * 0.36, -h * 0.05], [0, -h * 0.4], [w * 0.36, -h * 0.05]]), '#8A6AD8', 0.8) + cr(dP([[-w * 0.36, -h * 0.05], [0, -h * 0.4], [w * 0.36, -h * 0.05]]), '#5A3AA8', 5);
    g += crF(dR(-w * 0.06, h * 0.12, w * 0.12, h * 0.21), '#2BA59E', 0.9) + crF(dR(w * 0.1, h * 0.0, w * 0.13, h * 0.1), '#9FD8FF', 0.9) + box(-w * 0.16, h * 0.1, s * 0.45);
  }
  g += R(-14, -h / 2 - 8, 28, 16, 2, { fill: C('#FFF4C0'), opacity: 0.85 });
  return G(g, tr(x, y, 1, rot));
}
// the SHOE-BOX BED (origin = bottom centre of the box; 160 x 58 at s 1). returns { back, front }: back = the lid propped up
// as a headboard (SCATOLINO + heart), the box inside, the tiny pillow; front = the box's front wall + the patchwork blanket.
// The little sleeper goes between them (SPOTS.luluRoom.shoebox.sleep). o: empty (flat folded blanket), wiggle (0..1 the
// blanket bulges + twitches, t), t
function shoeBoxBed(x, y, s = 1, tn = tone(), o = {}) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl, t = o.t || 0;
  let b = G(R(-80, -48, 160, 50, 5, O('#7AC4F0', 4)) + P('M-60 -24 Q0 -40 60 -24', LN(5, '#FFFFFF', 0.85)) + TF('SCATOLINO', 0, -6, 18, C('#FF4F8A'), { stroke: C('#FFFFFF'), 'stroke-width': 4, 'paint-order': 'stroke' }) + P(dHeart(64, -36, 7), FL('#FF4F8A')), `translate(0 -56) rotate(-6)`);
  b += R(-80, -58, 160, 14, 3, O('#4A9AD0', 3.5)) + R(-74, -54, 148, 8, 2, FL('#2E6E9A'));
  b += E(-46, -56, 28, 13, O('#FFFFFF', 3)) + P('M-62 -58 Q-46 -50 -30 -58', LN(2.5, '#E8D8F0'));
  let fr = '';
  const wig = b01(o.wiggle);
  if (o.empty) {
    fr += P('M10 -60 Q40 -64 76 -58 L76 -46 L10 -48 Z', O('#FFB8D8', 3)) + P('M20 -56 h50', LN(3, '#FFFFFF', 0.7));
  } else {
    const bump = 10 + 6 * wig * Math.abs(Math.sin(t * 9)), sx = wig * 4 * Math.sin(t * 13);
    const bl = `M-36 -44 Q${f(-30 + sx)} ${f(-58 - bump)} ${f(6 + sx)} ${f(-60 - bump)} Q${f(48 + sx)} ${f(-62 - bump * 0.6)} 76 -50 L78 -30 L-38 -30 Z`;
    fr += P(bl, O('#FFB8D8', 3.5)) + G(P(`M-16 -40 h20 v10 h-20 Z M24 -44 h20 v12 h-20 Z M54 -42 h18 v10 h-18 Z`, FL('#FFE58F')), null, {}) + P(`M-30 -46 Q${f(10 + sx)} ${f(-56 - bump)} 72 -48`, LN(3, '#FFFFFF', 0.7));
  }
  fr += R(-82, -40, 164, 40, 5, O('#6AB8E8', 4)) + R(-82, -40, 164, 10, 3, FL('#8ACCF2')) + G(R(-22, -9, 44, 18, 2, O('#FFFFFF', 2)) + TF('SIZE 6', 0, 5, 11, C('#2E6E9A')), 'translate(40 -16)');
  return { back: G(b, tr(x, y, s)), front: G(fr, tr(x, y, s)) };
}
// a tea set on a table top (origin = table centre top). o: cups (n seats, default 3)
function teaSet(x, y, s = 1, tn = tone(), o = {}) {
  const O = tn.ol, LN = tn.ln, FL = tn.fl, t = o.t || 0;
  let g = '';
  // teapot
  g += G(P('M-34 0 Q-40 -44 0 -46 Q40 -44 34 0 Z', O('#FFFFFF', 4)) + P('M32 -30 Q54 -36 60 -54 L66 -50 Q60 -26 34 -16', O('#FFFFFF', 3.5)) + P('M-32 -32 Q-54 -32 -50 -14 Q-46 -2 -32 -8', LN(7)) + P('M-32 -32 Q-54 -32 -50 -14 Q-46 -2 -32 -8', LN(3.5, '#FFFFFF')) + E(0, -46, 20, 6, O('#FF9EC8', 3)) + CI(0, -54, 6, O('#FF9EC8', 3)) + P(dC(-14, -22, 5) + dC(12, -18, 5) + dC(0, -32, 4), FL('#FF7AB8')), 'translate(0 -2)');
  if (o.steam !== false) { let sd = ''; for (let i = 0; i < 2; i++) { const u = md(t * 0.4 + i * 0.5, 1); sd += `M${f(60 + Math.sin(t * 2 + i) * 4)} ${f(-60 - u * 40)} q-8 -10 0 -20 `; } g += P(sd, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.5 }); }
  const cup = (cx, col) => E(cx, 2, 26, 6, O('#FFFFFF', 3)) + P(`M${cx - 15} -16 Q${cx - 14} 0 ${cx} 0 Q${cx + 14} 0 ${cx + 15} -16 Z`, O(col, 3)) + P(`M${cx + 14} -12 q9 0 8 6 q-2 5 -9 3`, LN(3, col));
  g += cup(-110, '#FF9EC8') + cup(110, '#9FD8F2') + (o.cups === 2 ? '' : '');
  // cookie plate
  g += E(-62, 6, 30, 7, O('#FFF4E0', 3)) + P(dC(-74, 0, 9) + dC(-56, -2, 9) + dC(-64, -10, 8), O('#E8A85A', 2.5)) + P(dC(-74, 0, 2) + dC(-56, -2, 2) + dC(-64, -10, 2), FL('#7A4A22'));
  // a daisy in a tiny vase
  g += R(56, -24, 14, 24, 4, O('#B8E8D8', 3)) + P('M63 -24 V-44', LN(3, '#4AA84A')) + P(dC(63, -52, 4) + dC(55, -46, 4) + dC(71, -46, 4) + dC(58, -40, 4) + dC(68, -40, 4), O('#FFFFFF', 2)) + CI(63, -46, 3.5, FL('#FFD23A'));
  return G(g, tr(x, y, s));
}
// the star night light plugged into a wall socket (origin = socket centre). on 0..1
function nightLight(x, y, s = 1, tn = tone(), on = 0) {
  const O = tn.ol, FL = tn.fl;
  let g = R(-22, -30, 44, 60, 8, O('#FFFFFF', 3)) + P(dStar(0, 0, 30, 0.5), O(on > 0.05 ? '!' + mix('#FFE58F', '#FFF6C8', on) : '#FFE58F', 3.5)) + CI(-8, -2, 2.6, FL(LINE)) + CI(8, -2, 2.6, FL(LINE)) + P('M-5 6 q5 4 10 0', { fill: 'none', stroke: LINE, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  return G(g, tr(x, y, s));
}
const LU = {
  ceil: 40, rail: 560, base: 770,
  door: { x0: 40, x1: 290, top: 236 },
  win: { x0: 380, y0: 170, x1: 700, y1: 500 },
  bed: { x0: 1290, x1: 1890, top: 690, floor: 905, head: 420 },
  canopy: { x: 1600, y: 80 },
  socket: { x: 1240, y: 728 },
  shoebox: { x: 1160, y: 912, s: 1, cs: 0.62 },
  table: { x: 840, y: 812, rx: 236, hem: 958 },
  rug: { x: 840, y: 936, rx: 440, ry: 80 },
  shelf: { x0: 770, x1: 1230, y: 520 },
};
function luluRoomLayers(t, o = {}) {
  const time = o.time || 'day', nite = time === 'night', morn = time === 'morning', eve = time === 'evening';
  const empty = !!o.empty;
  const tn = timeTone(time, { sad: empty ? 0.32 : 0, ...(nite ? { night: 0.66 } : {}) });
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const W = LU.win, B = LU.bed, Tb = LU.table;
  const tea = !!o.tea, doorK = b01(o.door), nl = b01(o.nightLight, nite || eve ? 1 : 0), rain = o.rain === undefined ? empty : !!o.rain;
  const lampK = b01(o.lamp, eve ? 1 : 0);
  // ---------------- bg: the garden through the window
  let bg = cover({ fill: `url(#${SKY[rain && !nite ? 'evening' : time] || 'shSkyDay'})` });
  if (rain && !nite) bg += cover({ fill: '#7A86A8', opacity: 0.55 });
  if (nite) bg += R(XL, YT, XR - XL, 900, 0, { fill: 'url(#shStars)' }) + glow(470, 250, 90, 'moon', 0.9) + CI(470, 250, 26, { fill: '#FFF4C8', stroke: '#E8D490', 'stroke-width': 4 });
  else if (!rain) bg += shCloud(640, 270, 0.4, tn, '#FFFFFF', morn ? '#FFE2CC' : '#F6DCEC') + (morn ? glow(430, 300, 110, 'warm', 0.9) + CI(430, 300, 28, { fill: '#FFEBA8', stroke: '#FFC24A', 'stroke-width': 5 }) : '');
  bg += P('M330 560 Q420 420 520 470 Q600 400 720 480 L760 560 Z', O(nite ? '#1E3A4A' : '#7ACB7A', 4)) + P('M300 470 h500', LN(5, nite ? '#3A3A5A' : '#FFFFFF', 0.8)) + P('M330 470 v80 M390 470 v80 M450 470 v80 M510 470 v80 M570 470 v80 M630 470 v80 M690 470 v80 M750 470 v80', LN(8, nite ? '#3A3A5A' : '#FFFFFF'));
  bg += roundTree(640, 640, 0.42, tn, { col: nite ? '#1E4A3A' : '#5DBB5A', hi: nite ? '#2A5A4A' : '#8ADA72', dark: nite ? '#163A2E' : '#3E9446', fruit: !nite, sway: Math.sin(t * 0.8) * 1.5 });
  // ---------------- mid
  let m = '';
  const doorOpen = doorK > 0.01, Dd = LU.door;
  const holes = dR(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0) + (doorOpen ? dR(Dd.x0, Dd.top, Dd.x1 - Dd.x0, LU.base - Dd.top) : '');
  m += P(dR(XL, LU.ceil, XR - XL, LU.base - LU.ceil) + holes, { fill: C('#FFC6DD'), 'fill-rule': 'evenodd' }) + P(dR(XL, LU.ceil, XR - XL, LU.rail - LU.ceil) + holes, { fill: 'url(#shStripePink)', 'fill-rule': 'evenodd' });
  m += R(XL, YT, XR - XL, LU.ceil - YT, 0, FL('#FFF4FA'));
  // scalloped lemon border under the ceiling
  let sc = `M${XL} ${LU.ceil} H${XR} V${LU.ceil + 30}`;
  for (let x = XR; x > XL; x -= 60) sc += ` Q${x - 30} ${LU.ceil + 62} ${x - 60} ${LU.ceil + 30}`;
  m += P(sc + ' Z', O('#FFE38A', 4)) + P(Array.from({ length: Math.ceil((XR - XL) / 60) }, (_, i) => dC(XL + 30 + i * 60, LU.ceil + 34, 6)).join(''), FL('#FF9EC8'));
  m += band(LU.ceil - 6, LU.ceil + 6, O('#FFFFFF', 4));
  // mint wainscot + white rail
  m += band(LU.rail, LU.base, FL('#B6EAD6')) + band(LU.rail, LU.base, { fill: 'url(#shBoards)' }) + band(LU.rail - 8, LU.rail + 10, O('#FFFFFF', 4));
  // door (lavender, LULU letters + stars) or the hallway glimpse
  {
    m += R(Dd.x0 - 20, Dd.top - 20, Dd.x1 - Dd.x0 + 40, LU.base - Dd.top + 22, 4, O('#FFFFFF', 5));
    const letters = ['L', 'U', 'L', 'U'].map((c, i) => G(CI(0, 0, 22, O(['#FF7AB8', '#FFD23A', '#5ACB8A', '#7AB8FF'][i], 3.5)) + T(c, 0, 10, 28, C('#FFFFFF'), OUTX(4, tn.line)), `translate(${f((Dd.x0 + Dd.x1) / 2 - 75 + i * 50)} ${Dd.top + 90 + (i % 2) * 10}) rotate(${(i % 2 ? 8 : -8)})`)).join('');
    if (doorOpen) {
      m += doorGlimpse(Dd.x0, Dd.x1, Dd.top, LU.base, tn, true);
      const dw = (Dd.x1 - Dd.x0) * (1 - doorK * 0.82);
      m += doorPanel(Dd.x1 - dw, Dd.x1, Dd.top - 4 * doorK, LU.base + 10 * doorK, tn, { col: '#C9B0F0', knob: 'L' });
    } else m += doorPanel(Dd.x0, Dd.x1, Dd.top, LU.base, tn, { col: '#C9B0F0', knob: 'R', sign: letters + P(dStar(Dd.x0 + 60, Dd.top + 300, 18) + dStar(Dd.x1 - 70, Dd.top + 360, 14), O('#FFE58F', 3)) });
  }
  // window: frame, cross bars, rain drops, curtains, sill + a potted flower
  {
    const wc = (W.x0 + W.x1) / 2, wm = (W.y0 + W.y1) / 2;
    let w = P(`M${W.x0 - 20} ${W.y0 - 20} H${W.x1 + 20} V${W.y1 + 6} H${W.x0 - 20} Z M${W.x0} ${W.y0} V${W.y1} H${W.x1} V${W.y0} Z`, { fill: C('#FFFFFF'), 'fill-rule': 'evenodd', stroke: tn.line, 'stroke-width': 6 });
    w += P(`M${W.x0 + 24} ${W.y1 - 20} L${W.x0 + 80} ${W.y0 + 20} L${W.x0 + 104} ${W.y0 + 20} L${W.x0 + 48} ${W.y1 - 20} Z`, { fill: '#FFFFFF', opacity: nite ? 0.06 : 0.2 });
    if (rain) { let rd = ''; for (let i = 0; i < 22; i++) { const x = W.x0 + 14 + (W.x1 - W.x0 - 28) * hash(i * 3.7), y = W.y0 + md(hash(i * 5.1) * (W.y1 - W.y0) + t * 60 * (0.5 + hash(i)), W.y1 - W.y0 - 20); rd += dE(x, y, 3.2, 5.2); } w += P(rd, { fill: '#DFF0FF', opacity: 0.7 }); }
    w += R(wc - 6, W.y0, 12, W.y1 - W.y0, 3, O('#FFFFFF', 3.5)) + R(W.x0, wm - 6, W.x1 - W.x0, 12, 3, O('#FFFFFF', 3.5));
    w += R(W.x0 - 34, W.y1 + 2, W.x1 - W.x0 + 68, 20, 6, O('#FFFFFF', 4.5));
    const cs = Math.sin(t * 1.1) * 3;
    for (const [cx, d] of [[W.x0 - 26, 1], [W.x1 + 26, -1]]) {
      const inner = cx + d * 70;
      const cp = `M${cx - 24 * d} ${W.y0 - 40} L${f(inner)} ${W.y0 - 40} Q${f(inner - d * 16 + cs)} ${wm} ${f(inner - d * 30 + cs)} ${W.y1 + 40} Q${f(cx + d * 8)} ${W.y1 + 54} ${f(cx - 24 * d + cs)} ${W.y1 + 46} Z`;
      w += P(cp, O('#FF9EC8', 5)) + P(cp, { fill: 'url(#shHeartsSm)', opacity: 0.6 }) + P(`M${cx - 24 * d} ${W.y0 - 40} L${f(inner + d * 6)} ${W.y0 - 40} L${f(inner)} ${W.y0 - 8} Q${f(cx + d * 30)} ${W.y0 + 6} ${cx - 24 * d} ${W.y0 - 8} Z`, O('#FFFFFF', 3.5));
    }
    w += R(W.x0 - 60, W.y0 - 50, W.x1 - W.x0 + 120, 10, 5, O('#FFE38A', 3));
    w += G(P('M-24 0 L-30 -36 L30 -36 L24 0 Z', O('#FF9A7A', 3.5)) + P('M0 -36 V-70 M-4 -50 q-16 -6 -20 4 M4 -56 q16 -6 20 4', LN(4, '#4AA84A')) + P(dC(0, -78, 9) + dC(-11, -70, 8) + dC(11, -70, 8), O('#FF7AB8', 3)) + CI(0, -72, 5, FL('#FFE34A')), `translate(${W.x1 - 50} ${W.y1 + 2})`);
    m += w;
  }
  // crayon drawings wall (above the tea table) + the toy shelf
  {
    const sheets = [['scato', 830, 236, 150, 120, -5], ['family', 1010, 220, 170, 130, 3], ['rainbow', 1180, 250, 130, 110, -3], ['heart', 860, 400, 120, 110, 6], ['tea', 1030, 390, 150, 120, -4], ['house', 1190, 410, 120, 110, 5]];
    m += sheets.map(([k, x, y, w, h, r]) => crayonSheet(k, x, y, w, h, r, tn)).join('');
    const Sh = LU.shelf;
    // (the shelf sits above the wainscot; plushies)
    let sh = R(Sh.x0, Sh.y, Sh.x1 - Sh.x0, 14, 4, O('#FFFFFF', 3.5));
    sh += G(E(0, -22, 24, 22, O('#FFFFFF', 3)) + E(-12, -54, 7, 20, O('#FFFFFF', 3)) + E(10, -54, 7, 20, O('#FFFFFF', 3)) + CI(0, -36, 16, O('#FFFFFF', 3)) + CI(-6, -38, 2.4, FL(LINE)) + CI(6, -38, 2.4, FL(LINE)) + CI(0, -32, 2.4, FL('#FF7AB8')), `translate(${Sh.x0 + 50} ${Sh.y})`);
    sh += G(P('M-26 0 Q-30 -40 0 -42 Q30 -40 26 0 Z', O('#C9A8F0', 3)) + P('M-2 -42 L6 -66 L10 -40 Z', O('#FFE34A', 2.5)) + CI(-8, -26, 2.6, FL(LINE)) + CI(8, -26, 2.6, FL(LINE)) + P('M-26 -30 Q-40 -26 -36 -10', LN(6, '#FF9EC8')), `translate(${Sh.x0 + 130} ${Sh.y})`);
    sh += G(R(-14, -40, 28, 40, 4, O('#FFFFFF', 3)) + R(-10, -48, 4, 10, 1, FL('#FF4F6E')) + R(-3, -52, 4, 14, 1, FL('#3AA8FF')) + R(4, -46, 4, 8, 1, FL('#4AE07A')), `translate(${Sh.x1 - 60} ${Sh.y})`);
    sh += G(R(-36, -30, 72, 30, 4, O('#7AB8FF', 3)) + R(-30, -36, 60, 8, 3, O('#FFD23A', 2.5)), `translate(${Sh.x1 - 150} ${Sh.y})`);
    m += sh;
  }
  // floor + skirting + the scalloped lemon rug
  {
    m += R(XL, LU.base, XR - XL, YB - LU.base, 0, FL('#EBC08A')) + R(XL, LU.base, XR - XL, YB - LU.base, 0, { fill: 'url(#shGrain)' });
    let jn = '';
    for (let i = 0; i < 6; i++) { const y = LU.base + 24 + i * 26 + i * i * 9; jn += `M${XL} ${f(y)} H${XR} `; }
    m += P(jn, LN(3, '#C89A62', 0.5)) + band(LU.base - 14, LU.base + 2, O('#FFFFFF', 3.5));
    const Rg = LU.rug;
    let rd = '';
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; rd += dC(Rg.x + Math.cos(a) * Rg.rx, Rg.y + Math.sin(a) * Rg.ry, 22); }
    m += blob(rd + dE(Rg.x, Rg.y, Rg.rx, Rg.ry), C('#FFFFFF'), 3.5, tn.line) + E(Rg.x, Rg.y, Rg.rx - 6, Rg.ry - 4, FL('#FFE58F')) + E(Rg.x, Rg.y, Rg.rx - 6, Rg.ry - 4, { fill: 'url(#shHeartsSm)', opacity: 0.5 }) + E(Rg.x, Rg.y, Rg.rx - 70, Rg.ry - 22, { fill: 'none', stroke: C('#FF9EC8'), 'stroke-width': 8 });
  }
  // the bed (back part): cloud headboard on the right, canopy crown + tulle, mattress, pillows, bunny
  {
    const cx = LU.canopy.x, cy = LU.canopy.y;
    for (const d of [-1, 1]) {
      const ox = d < 0 ? B.x0 + 40 : B.x1 - 10, tie = 430;
      const dr = `M${cx + d * 30} ${cy + 36} Q${f(lerp(cx, ox, 0.55))} ${cy + 120} ${f(ox - d * 30)} ${tie} Q${f(ox - d * 10)} ${tie + 60} ${f(ox + d * 6)} 640 L${f(ox - d * 60)} 640 Q${f(ox - d * 70)} ${tie + 40} ${f(ox - d * 70)} ${tie} Q${f(lerp(cx, ox, 0.4))} ${cy + 140} ${cx + d * 4} ${cy + 40} Z`;
      m += P(dr, { fill: C('#FFE0F0'), opacity: 0.88, stroke: tn.line, 'stroke-width': 4, 'stroke-linejoin': 'round' }) + P(`M${f(lerp(cx, ox, 0.3))} ${cy + 90} Q${f(lerp(cx, ox, 0.7))} ${cy + 200} ${f(ox - d * 44)} ${tie - 10}`, LN(3, '#FFB8D8', 0.8));
      m += G(P('M0 0 L-22 -14 L-22 14 Z M0 0 L22 -14 L22 14 Z', O('#FF7AB8', 3)) + CI(0, 0, 6, O('#FF7AB8', 2.5)), `translate(${f(ox - d * 34)} ${tie + 4})`);
    }
    m += G(P('M-70 30 L-80 -20 L-40 6 L0 -34 L40 6 L80 -20 L70 30 Z', O('#FFD23A', 4)) + P(dC(-80, -20, 7) + dC(0, -34, 8) + dC(80, -20, 7), O('!#FF7AB8', 2.5)), `translate(${cx} ${cy})`);
    const hd = dC(B.x1 - 46, B.head + 40, 50) + dC(B.x1 - 90, B.head + 90, 46) + dC(B.x1 - 20, B.head + 110, 40) + dR(B.x1 - 120, B.head + 90, 130, B.floor - B.head - 90);
    m += blob(hd, C('#FFFFFF'), 5, tn.line) + P(dC(B.x1 - 46, B.head + 40, 30), FL('#FFE0F0'));
    m += R(B.x0 + 30, B.top - 6, B.x1 - B.x0 - 120, 40, 12, O('#FFFFFF', 5));
    m += P(`M${B.x1 - 280} ${B.top + 2} Q${B.x1 - 290} ${B.top - 64} ${B.x1 - 226} ${B.top - 68} L${B.x1 - 150} ${B.top - 68} Q${B.x1 - 100} ${B.top - 64} ${B.x1 - 108} ${B.top + 2} Q${B.x1 - 194} ${B.top + 14} ${B.x1 - 280} ${B.top + 2} Z`, O('#FFFFFF', 5)) + P(dHeart(B.x1 - 194, B.top - 34, 14), O('#FF9EC8', 3));
    m += G(E(0, -20, 26, 22, O('#F8F4FF', 3)) + E(-12, -58, 8, 24, O('#F8F4FF', 3)) + E(10, -60, 8, 24, O('#F8F4FF', 3)) + E(-12, -58, 3.5, 14, FL('#FFB8D8')) + E(10, -60, 3.5, 14, FL('#FFB8D8')) + CI(0, -36, 18, O('#F8F4FF', 3)) + CI(-7, -38, 2.6, FL(LINE)) + CI(7, -38, 2.6, FL(LINE)) + CI(0, -32, 2.6, FL('#FF7AB8')), `translate(${B.x1 - 330} ${B.top + 2}) rotate(-8)`);
  }
  // the night light + bedside: socket next to the bed
  m += nightLight(LU.socket.x, LU.socket.y, 1, tn, nl);
  // cushions behind the tea table (Lulu, the guest, Scatolino's stack)
  {
    const cu = (x, y, col, w = 90) => E(x, y, w / 2, 16, O(col, 4)) + P(`M${x - w / 2 + 12} ${y - 2} Q${x} ${y - 14} ${x + w / 2 - 12} ${y - 2}`, LN(3, '#FFFFFF', 0.6));
    m += cu(Tb.x - 175, Tb.y + 30, '#FF9EC8') + cu(Tb.x + 10, Tb.y + 26, '#9FD8F2', 110) + cu(Tb.x + 182, Tb.y + 16, '#FFD23A', 70) + cu(Tb.x + 182, Tb.y - 6, '#B6EAD6', 64) + cu(Tb.x + 182, Tb.y - 26, '#C9A8F0', 58);
  }
  // the shoe-box bed (back part)
  const SB = LU.shoebox;
  const sb = o.shoebox === false ? null : XP && XP.shoeboxBed
    ? { back: XP.shoeboxBed({ x: SB.x, y: SB.y, s: SB.cs, part: 'back', t }), front: XP.shoeboxBed({ x: SB.x, y: SB.y, s: SB.cs, part: 'front', empty, occupied: empty ? 0 : b01(o.wiggle), t }) }
    : shoeBoxBed(SB.x, SB.y, SB.s, tn, { empty, wiggle: o.wiggle, t });
  if (sb) m += sb.back;
  // ---------------- front: bed front (duvet), the tea table, the shoe-box front
  let fr = '';
  {
    fr += R(B.x0 + 20, B.floor - 66, B.x1 - B.x0 - 100, 66, 4, O('#FFFFFF', 4)) + R(B.x0 + 30, B.floor - 22, 22, 26, 3, O('#F0E4F4', 3));
    const dd = B.floor - 70;
    const dv = `M${B.x0 + 26} ${B.top + 16} L${B.x1 - 90} ${B.top + 16} Q${B.x1 - 80} ${(B.top + dd) / 2} ${B.x1 - 86} ${dd} Q${(B.x0 + B.x1) / 2} ${dd + 16} ${B.x0 + 30} ${dd} Q${B.x0 + 20} ${(B.top + dd) / 2} ${B.x0 + 26} ${B.top + 16} Z`;
    fr += P(dv, O('#C9A8F0', 5)) + P(dv, { fill: 'url(#shHeartsSm)', opacity: 0.85 }) + P(`M${B.x0 + 34} ${dd - 10} Q${(B.x0 + B.x1) / 2} ${dd + 4} ${B.x1 - 92} ${dd - 10}`, LN(6, '#FFFFFF', 0.85));
    let ruf = `M${B.x0 + 30} ${dd}`;
    for (let x = B.x0 + 30; x < B.x1 - 90; x += 40) ruf += ` Q${x + 20} ${dd + 26} ${x + 40} ${dd}`;
    fr += P(ruf, { fill: C('#FFE0F0'), stroke: tn.line, 'stroke-width': 3.5 });
    fr += R(B.x0 + 4, 620, 40, B.floor - 620, 8, O('#FFFFFF', 5)) + CI(B.x0 + 24, 612, 16, O('#FF9EC8', 4));
  }
  {
    const x = Tb.x, y = Tb.y, rx = Tb.rx;
    let tb = '';
    let hem = `M${x - rx} ${y + 8} L${x - rx + 6} ${Tb.hem}`;
    for (let xx = x - rx + 6; xx < x + rx - 6; xx += 30) hem += ` Q${f(xx + 15)} ${Tb.hem + 16} ${f(Math.min(x + rx - 6, xx + 30))} ${Tb.hem}`;
    hem += ` L${x + rx} ${y + 8} Z`;
    tb += P(hem, O('#FFFFFF', 4.5)) + P(hem, { fill: 'url(#shGingham)', opacity: 0.0 }) + P(hem, { fill: C('#FF9EC8'), opacity: 0.0 });
    tb += P(hem.replace(/Z$/, ''), { fill: 'none' }) + P(`M${x - rx + 20} ${y + 40} Q${x - rx + 14} ${Tb.hem - 30} ${x - rx + 28} ${Tb.hem}`, LN(3.5, '#F0C0D8'));
    let dots = '';
    for (let i = 0; i < 16; i++) dots += dC(x - rx + 30 + (i % 8) * ((2 * rx - 60) / 7), y + 40 + Math.floor(i / 8) * 46, 7);
    tb += P(dots, FL('#FF9EC8')) + E(x, y + 6, rx + 6, 30, O('#FFE0F0', 4.5)) + E(x, y, rx, 26, O('#FFFFFF', 4));
    if (tea) tb += XP && XP.teaSet ? XP.teaSet({ x, y: y + 4, s: 0.55, t }) : teaSet(x, y + 6, 1, tn, { t });
    else tb += G(R(-60, -6, 80, 52, 4, O('#FFFDF6', 3)) + P('M-50 8 q20 -10 40 4 M-48 24 q14 6 30 -4', LN(4, '#3AA8FF')) + R(40, -2, 10, 50, 3, O('#FF4F6E', 2.5)) + R(56, 2, 10, 46, 3, O('#4AE07A', 2.5)) + R(72, -4, 10, 52, 3, O('#FFD23A', 2.5)), `translate(${x - 30} ${y - 22}) scale(1 0.4)`);
    fr += tb;
  }
  if (sb) fr += sb.front;
  // ---------------- light
  let light = '';
  if (nite) {
    light += cover({ fill: '#0A0E30', opacity: 0.12 }) + darkRing(nl > 0.05 ? LU.socket.x : 900, 700, 800, 480, '#050420', 0.36, 6);
    light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x1 + 420, 1040], [W.x0 + 120, 1040]]), { fill: 'url(#shBeamMoon)', opacity: 0.3 });
  } else if (morn) light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x1 + 520, 1040], [W.x0 + 200, 1040]]), { fill: 'url(#shBeamSun)', opacity: 0.32 }) + cover({ fill: '#FFB060', opacity: 0.04 });
  else if (eve) light += cover({ fill: '#FF7A70', opacity: 0.05 });
  else if (!rain) light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x1 + 300, 1040], [W.x0 + 120, 1040]]), { fill: 'url(#shBeamSun)', opacity: 0.2 });
  if (rain) light += cover({ fill: '#3A4A7A', opacity: nite ? 0.06 : 0.1 });
  if (nl > 0.02) light += glow(LU.socket.x, LU.socket.y, 230, 'gold', 0.55 * nl) + pool(LU.shoebox.x, 930, 300, 70, '#FFE8A0', 0.14 * nl, 3) + glow(LU.canopy.x, LU.canopy.y + 20, 110, 'pink', 0.4 * nl);
  if (lampK > 0.02) light += cover({ fill: '#FFC080', opacity: 0.05 * lampK });
  return { bg, mid: m, front: fr, coins: '', fg: '', light };
}
const luluRoom = makeSet(luluRoomLayers);
// ================================================================= 3. KITCHEN — the retro family kitchen (SC02 dinner, SC04 the fridge, SC11)
// Butter-cream walls with little white daisies, tomato-red cabinets with cream knobs, sky-blue subway tiles, a cream
// counter, a mint + cream checker floor. LEFT: the open arch to the hallway (stairs glimpse). The counter run: the toaster,
// a fruit bowl, the SINK under the window (yellow gingham valance; the back garden), the stove + the red kettle. CENTRE: the
// family table — blue gingham cloth (= layers.front) — 3 yellow chairs behind it (Dad, YOU, Lulu's booster); the red pendant
// lamp; the cat wall clock. RIGHT: the MINT RETRO FRIDGE (magnets, Lulu's crayon Scatolino, WORLD'S OKAYEST DAD, the
// shopping list) — the fridge-rex eats it: fridge 'normal' | 'eaten' (a clean patch on the wall, the dangling plug, a
// magnet on the floor) | 'teethMarks' (back, with a bite out of the corner); fridgeOpen 0..1 (the door swings open, food
// inside, light); beyond it the back door + a pantry shelf (pan right).
// Layer order: bg (garden) · mid (room, counter, fridge, chairs) · [seated family: H.seatPose(SPOTS.kitchen.seats.x, size);
//   Dad peeking over YOUR shoulder: SPOTS.kitchen.overShoulder] · front (table + cloth + the meal) · [standing on FLOOR 990,
//   the fridge-rex at SPOTS.kitchen.rex] · coins · fg ('') · light
def(pat('shDaisy', 110, 110, '<g fill="#FFFFFF" opacity="0.55"><circle cx="22" cy="18" r="5"/><circle cx="30" cy="24" r="5"/><circle cx="26" cy="33" r="5"/><circle cx="17" cy="33" r="5"/><circle cx="14" cy="24" r="5"/></g><circle cx="22" cy="26" r="4" fill="#FFD84A" opacity="0.7"/><g fill="#FFFFFF" opacity="0.55"><circle cx="78" cy="72" r="5"/><circle cx="86" cy="78" r="5"/><circle cx="82" cy="87" r="5"/><circle cx="73" cy="87" r="5"/><circle cx="70" cy="78" r="5"/></g><circle cx="78" cy="80" r="4" fill="#FFD84A" opacity="0.7"/>'));
const KT = {
  ceil: 40, base: 770,
  arch: { x0: 40, x1: 290, top: 230 },
  counter: { x0: 330, x1: 1080, top: 556 },
  upper: [[330, 500], [830, 1080]], upperY: [110, 322],
  win: { x0: 540, y0: 160, x1: 790, y1: 420 },
  stove: { x0: 880, x1: 1060 },
  fridge: { x0: 1500, x1: 1770, top: 150, floor: 790 },
  table: { x0: 640, x1: 1380, top: 700, hem: 884, feet: 905 },
  lamp: { x: 1010, y: 190 },
  clock: { x: 1240, y: 220 },
  backDoor: { x0: 1900, x1: 2140, top: 230 },
};
const KSEAT = { dad: { x: 790, hip: 712, s: 0.48 }, you: { x: 1012, hip: 712, s: 0.48 }, lulu: { x: 1232, hip: 660, s: 0.48 } };
// the mint retro fridge (x0..x1, top..floor). o: open 0..1, food 0..1, bite 0..1 (teeth marks), tn
function retroFridge(F, tn, o = {}) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const w = F.x1 - F.x0, fz = F.top + 170, op = b01(o.open), food = b01(o.food, 1), bite = b01(o.bite);
  let g = R(F.x0 + 16, F.floor - 20, 30, 22, 4, O('#7A8494', 3)) + R(F.x1 - 46, F.floor - 20, 30, 22, 4, O('#7A8494', 3));
  const body = dRR(F.x0, F.top, w, F.floor - 14 - F.top, 46);
  g += P(body, O('#9ED9C8', 6)) + P(`M${F.x0 + 22} ${F.top + 60} Q${F.x0 + 24} ${F.top + 22} ${F.x0 + 60} ${F.top + 18}`, LN(10, '#FFFFFF', 0.6)) + P(`M${F.x0 + 24} ${fz + 40} V${F.floor - 60}`, LN(9, '#FFFFFF', 0.35));
  g += P(`M${F.x0 + 6} ${fz} H${F.x1 - 6}`, LN(5)) + R(F.x0 + 12, F.floor - 56, w - 24, 26, 8, FL('#7EC4B0')) + P(`M${F.x0 + 40} ${F.floor - 43} h${w - 80}`, { fill: 'none', stroke: C('#5EA894'), 'stroke-width': 4, 'stroke-dasharray': '10 8' });
  // freezer handle + badge
  g += R(F.x1 - 40, F.top + 70, 16, 70, 8, O('#E8ECF2', 4)) + G(R(-34, -12, 68, 24, 12, O('#E8ECF2', 3)) + TF('COOLMAX', 0, 6, 13, C('#3A8A7A')), `translate(${(F.x0 + F.x1) / 2} ${F.top + 36})`);
  if (op > 0.01) {
    // open: the cavity + shelves + food + the door swung toward camera on the right hinge
    const cx0 = F.x0 + 18, cx1 = F.x1 - 18, cy0 = fz + 14, cy1 = F.floor - 64;
    let inn = R(cx0, cy0, cx1 - cx0, cy1 - cy0, 14, O('!' + mix('#DFF4F8', '#FFFFFF', 0.5), 4));
    for (const sy of [cy0 + 130, cy0 + 260, cy0 + 380]) inn += R(cx0 + 4, sy, cx1 - cx0 - 8, 8, 3, O('#BFE0EA', 2.5));
    if (food > 0.05) {
      const n = Math.round(food * 9);
      const items = [
        (x, y) => R(x - 20, y - 70, 40, 70, 4, O('#FFFFFF', 3)) + P(`M${x - 20} ${y - 70} L${x} ${y - 90} L${x + 20} ${y - 70}`, O('#FFFFFF', 3)) + R(x - 20, y - 50, 40, 22, 0, FL('#5AA8F0')) + TF('MILK', x, y - 34, 12, C('#FFFFFF')),
        (x, y) => E(x, y - 22, 46, 22, O('#5ACB5A', 3)) + P(`M${x - 40} ${y - 30} Q${x} ${y - 46} ${x + 40} ${y - 30}`, LN(4, '#2E8A3A')),
        (x, y) => P(`M${x - 30} ${y} L${x - 24} ${y - 44} L${x + 24} ${y - 44} L${x + 30} ${y} Z`, O('#FFF4E0', 3)) + R(x - 26, y - 56, 52, 14, 6, O('#FF9EC8', 3)) + CI(x, y - 62, 6, O('#E2434B', 2.5)),
        (x, y) => R(x - 34, y - 26, 68, 26, 4, O('#E8D8B8', 3)) + P(dE(x - 18, y - 30, 9, 11) + dE(x, y - 30, 9, 11) + dE(x + 18, y - 30, 9, 11), O('#FFF8EC', 2.5)),
        (x, y) => R(x - 14, y - 50, 28, 50, 8, O('#E8453C', 3)) + R(x - 10, y - 60, 20, 12, 3, O('#FFFFFF', 2.5)),
        (x, y) => E(x, y - 24, 40, 24, O('#E8A060', 3)) + P(`M${x + 30} ${y - 34} l18 -12 M${x + 34} ${y - 26} l18 -4`, LN(6, '#FFF4E0')),
        (x, y) => R(x - 18, y - 40, 36, 40, 6, O('#FFD84A', 3)) + R(x - 18, y - 40, 36, 10, 4, FL('#E8453C')),
        (x, y) => P(`M${x - 34} ${y} L${x + 34} ${y} L${x + 26} ${y - 36} L${x - 26} ${y - 36} Z`, O('#B8E86A', 3)) + P(`M${x - 20} ${y - 36} q20 -24 40 0`, O('#6AC84A', 3)),
        (x, y) => R(x - 16, y - 46, 32, 46, 6, O('#FFFFFF', 3)) + R(x - 16, y - 30, 32, 14, 0, FL('#FF9A3A')),
      ];
      const slots = [[cx0 + 50, cy0 + 128], [cx0 + 150, cy0 + 128], [cx1 - 50, cy0 + 128], [cx0 + 60, cy0 + 258], [cx0 + 160, cy0 + 258], [cx1 - 50, cy0 + 258], [cx0 + 60, cy0 + 378], [cx0 + 150, cy0 + 378], [cx1 - 50, cy0 + 378]];
      for (let i = 0; i < n; i++) inn += items[i](slots[i][0], slots[i][1]);
    } else inn += TF('...', (cx0 + cx1) / 2, cy0 + 120, 40, C('#9AB8C8'));
    g += inn;
    // the door: swings open to the right (narrowing panel + its inside face with bottle shelves)
    const dw = w * (1 - 0.62 * op), dx = F.x1 - 6;
    const door = `M${dx} ${fz + 6} L${f(dx + dw * 0.9)} ${f(fz - 30 * op)} L${f(dx + dw * 0.9)} ${f(F.floor - 30 + 34 * op)} L${dx} ${F.floor - 30} Z`;
    g += P(door, O('#BFE8DC', 5)) + P(`M${f(dx + dw * 0.18)} ${f(fz + 60)} L${f(dx + dw * 0.78)} ${f(fz + 40 - 20 * op)} M${f(dx + dw * 0.18)} ${f(fz + 220)} L${f(dx + dw * 0.78)} ${f(fz + 214)} M${f(dx + dw * 0.18)} ${f(fz + 380)} L${f(dx + dw * 0.78)} ${f(fz + 388 + 14 * op)}`, LN(6, '#8ACCBC'));
    g += P(dRR(dx + dw * 0.26, fz + 150, 22, 64, 6) + dRR(dx + dw * 0.5, fz + 156, 20, 58, 6) + dRR(dx + dw * 0.3, fz + 320, 26, 56, 6), O('#FFE680', 2.5));
  } else {
    g += R(F.x1 - 40, fz + 60, 16, 150, 8, O('#E8ECF2', 4)) + P(`M${F.x1 - 36} ${fz + 70} V${fz + 200}`, LN(4, '#FFFFFF', 0.8));
    // magnets, Lulu's drawing, the dad magnet, the shopping list, a photo
    g += crayonSheet('scato', F.x0 + 80, fz + 120, 110, 90, -6, tn) + CI(F.x0 + 80, fz + 74, 8, O('#FF4F6E', 2.5));
    g += G(R(-48, -16, 96, 32, 8, O('#FFFFFF', 3)) + TF("WORLD'S", 0, -2, 12, C('#3A4A8A')) + TF('OKAYEST DAD', 0, 11, 12, C('#E8453C')), `translate(${F.x0 + 90} ${fz + 230}) rotate(4)`);
    g += G(R(-36, -50, 72, 100, 3, O('#FFF8D8', 3)) + TF('LIST', 0, -30, 14, C('#E8453C')) + P('M-24 -14 h44 M-24 2 h36 M-24 18 h40 M-24 34 h28', LN(3, '#6A7AB8')) + CI(0, -50, 7, O('#3AA8FF', 2.5)), `translate(${F.x1 - 96} ${fz + 150}) rotate(-3)`);
    g += G(R(-34, -26, 68, 52, 3, O('#FFFFFF', 3)) + R(-28, -20, 56, 40, 2, FL('#8AC8F0')) + CI(-8, -2, 8, FL('#FFFFFF')) + CI(10, 4, 6, FL('#FFD23A')) + CI(0, -26, 6, O('#5ACB5A', 2.5)), `translate(${F.x1 - 96} ${fz + 300}) rotate(5)`);
    g += P(dStar(F.x0 + 60, F.top + 110, 14) + dHeart(F.x0 + 130, F.top + 104, 12), O('#FFD23A', 3));
  }
  // teeth marks: a scalloped BITE out of the top-right corner (wall-colour fill, only the bite edge outlined) + dents down the side
  if (bite > 0.01) {
    const bx = F.x1 + 2, by = F.top - 2, r = 84 * bite;
    let arc = `M${f(bx - r)} ${f(by - 6)}`;
    for (let i = 0; i < 5; i++) { const a0 = Math.PI + (i / 5) * Math.PI / 2, a1 = Math.PI + ((i + 1) / 5) * Math.PI / 2; const mx = bx + Math.cos((a0 + a1) / 2) * r * 0.74, my = by - Math.sin((a0 + a1) / 2) * r * 0.74; arc += ` Q${f(mx)} ${f(my)} ${f(bx + Math.cos(a1) * r)} ${f(by - Math.sin(a1) * r)}`; }
    g += P(arc + ` L${f(bx + 12)} ${f(by + r)} L${f(bx + 12)} ${f(by - 12)} L${f(bx - r)} ${f(by - 12)} Z`, { fill: C(o.wall || '#FFEFC2') }) + P(arc + ` L${f(bx + 1)} ${f(by + r + 1)}`, LN(5));
    let dents = '';
    for (let i = 0; i < 5; i++) dents += dP([[F.x1 - 2, F.top + 160 + i * 34], [F.x1 - 16, F.top + 170 + i * 34], [F.x1 - 2, F.top + 180 + i * 34]]);
    g += P(dents, O('#7EC4B0', 3));
  }
  return g;
}
function kitchenLayers(t, o = {}) {
  const time = o.time || 'morning', morn = time === 'morning', eve = time === 'evening', nite = time === 'night';
  const tn = timeTone(time);
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const W = KT.win, TB = KT.table, CT = KT.counter, F = KT.fridge, A = KT.arch;
  const fridge = o.fridge || 'normal', meal = o.meal === undefined ? (eve ? 'dinner' : 'breakfast') : o.meal;
  const lampK = b01(o.lamp, eve || nite ? 1 : 0);
  // ---------------- bg: the back garden through the window
  const bx0 = W.x0 - 40, bx1 = W.x1 + 40, by0 = W.y0 - 40, by1 = W.y1 + 40;
  let bg = R(bx0 - 200, by0 - 200, bx1 - bx0 + 400, by1 - by0 + 400, 0, { fill: `url(#${SKY[time] || 'shSkyDay'})` });
  if (nite) bg += R(bx0, by0, bx1 - bx0, 200, 0, { fill: 'url(#shStars)' }) + CI(720, 230, 22, { fill: '#FFF4C8', stroke: '#E8D490', 'stroke-width': 4 });
  else bg += shCloud(700, 250, 0.36, tn, '#FFFFFF', eve ? '#F2B0C0' : '#FFE2CC') + (morn ? glow(600, 330, 90, 'warm', 0.9) + CI(600, 336, 24, { fill: '#FFEBA8', stroke: '#FFC24A', 'stroke-width': 4 }) : '');
  bg += R(bx0 - 100, 340, bx1 - bx0 + 200, 200, 0, FL(nite ? '#1E3A3A' : '#7ACB6A')) + roundTree(720, 420, 0.34, tn, { col: nite ? '#1E4A3A' : '#5DBB5A', fruit: !nite, sway: Math.sin(t * 0.8) * 1.5 });
  bg += P(`M${bx0 - 100} 360 H${bx1 + 100}`, LN(5, nite ? '#4A4A6A' : '#C8955A')) + P(Array.from({ length: 10 }, (_, i) => `M${bx0 - 80 + i * 40} 340 v40`).join(' '), LN(8, nite ? '#4A4A6A' : '#E8B87A'));
  // ---------------- mid
  let m = '';
  const holes = dR(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0) + `M${A.x0} ${KT.base} V${A.top + 80} Q${A.x0} ${A.top} ${(A.x0 + A.x1) / 2} ${A.top} Q${A.x1} ${A.top} ${A.x1} ${A.top + 80} V${KT.base} Z`;
  m += P(dR(XL, KT.ceil, XR - XL, KT.base - KT.ceil) + holes, { fill: C('#FFEFC2'), 'fill-rule': 'evenodd' }) + P(dR(XL, KT.ceil, XR - XL, KT.base - KT.ceil) + holes, { fill: 'url(#shDaisy)', 'fill-rule': 'evenodd' });
  m += R(XL, YT, XR - XL, KT.ceil - YT, 0, FL('#FFF8E6')) + band(KT.ceil - 4, KT.ceil + 12, O('#FFFFFF', 4));
  // the arch to the hallway (a glimpse of the stairs)
  {
    let a = R(A.x0, A.top, A.x1 - A.x0, KT.base - A.top, 0, FL('#B9D6A8')) + R(A.x0, A.top, A.x1 - A.x0, KT.base - A.top, 0, { fill: 'url(#shVine)' });
    a += P(`M${A.x0} ${KT.base - 40} L${A.x1} ${KT.base - 300}`, LN(16)) + P(`M${A.x0} ${KT.base - 40} L${A.x1} ${KT.base - 300}`, LN(9, '#A0683E'));
    for (let i = 0; i < 5; i++) { const x = A.x0 + 30 + i * 50, y = KT.base - 40 - (i * 50 + 30) * (260 / 250); a += P(`M${f(x)} ${f(y)} V${f(y + 120)}`, LN(8, '#FFFFFF')); }
    a += R(A.x0, KT.base - 6, A.x1 - A.x0, 26, 0, FL('#B07A48')) + R(A.x0, A.top, A.x1 - A.x0, KT.base - A.top, 0, { fill: '#FFD890', opacity: 0.15 });
    m += a + P(`M${A.x0 - 18} ${KT.base} V${A.top + 80} Q${A.x0 - 18} ${A.top - 18} ${(A.x0 + A.x1) / 2} ${A.top - 18} Q${A.x1 + 18} ${A.top - 18} ${A.x1 + 18} ${A.top + 80} V${KT.base}`, LN(28)) + P(`M${A.x0 - 18} ${KT.base} V${A.top + 80} Q${A.x0 - 18} ${A.top - 18} ${(A.x0 + A.x1) / 2} ${A.top - 18} Q${A.x1 + 18} ${A.top - 18} ${A.x1 + 18} ${A.top + 80} V${KT.base}`, LN(18, '#FFFFFF'));
  }
  // backsplash tiles + upper cabinets + window + counter run
  {
    m += R(CT.x0, KT.upperY[1], CT.x1 - CT.x0, CT.top - KT.upperY[1], 0, { fill: C('#A9DDF2') }) + R(CT.x0, KT.upperY[1], CT.x1 - CT.x0, CT.top - KT.upperY[1], 0, { fill: 'url(#shTiles)', opacity: tn.night ? 0.6 : 1 });
    for (const [x0, x1] of KT.upper) {
      const y0 = KT.upperY[0], y1 = KT.upperY[1], n = Math.round((x1 - x0) / 120);
      m += R(x0, y0, x1 - x0, y1 - y0, 6, O('#E2533F', 5)) + R(x0 - 8, y0 - 12, x1 - x0 + 16, 16, 4, O('#FFF8EC', 4));
      for (let i = 0; i < n; i++) { const dx0 = x0 + 10 + i * (x1 - x0 - 20) / n, dw = (x1 - x0 - 20) / n - 10; m += R(dx0, y0 + 12, dw, y1 - y0 - 24, 6, O('#EE6A52', 3.5)) + CI(i % 2 ? dx0 + 18 : dx0 + dw - 18, y1 - 40, 7, O('#FFF0D0', 2.5)); }
    }
    // window with a yellow gingham valance
    m += P(`M${W.x0 - 18} ${W.y0 - 18} H${W.x1 + 18} V${W.y1 + 6} H${W.x0 - 18} Z M${W.x0} ${W.y0} V${W.y1} H${W.x1} V${W.y0} Z`, { fill: C('#FFFFFF'), 'fill-rule': 'evenodd', stroke: tn.line, 'stroke-width': 6 });
    m += R((W.x0 + W.x1) / 2 - 5, W.y0, 10, W.y1 - W.y0, 3, O('#FFFFFF', 3)) + R(W.x0, (W.y0 + W.y1) / 2 - 5, W.x1 - W.x0, 10, 3, O('#FFFFFF', 3)) + P(`M${W.x0 + 20} ${W.y1 - 16} L${W.x0 + 70} ${W.y0 + 20} L${W.x0 + 90} ${W.y0 + 20} L${W.x0 + 40} ${W.y1 - 16} Z`, { fill: '#FFFFFF', opacity: 0.18 });
    let val = `M${W.x0 - 40} ${W.y0 - 30} H${W.x1 + 40} V${W.y0 + 40}`;
    for (let x = W.x1 + 40; x > W.x0 - 40; x -= 46) val += ` Q${x - 23} ${W.y0 + 70} ${Math.max(W.x0 - 40, x - 46)} ${W.y0 + 40}`;
    m += P(val + ' Z', O('#FFD84A', 4)) + P(val + ' Z', { fill: 'url(#shGingham)' });
    m += R(W.x0 - 30, W.y1 + 4, W.x1 - W.x0 + 60, 16, 5, O('#FFFFFF', 4)) + G(P('M-18 0 L-22 -26 L22 -26 L18 0 Z', O('#E8764A', 3)) + P('M0 -26 q-14 -30 -4 -50 M0 -26 q10 -24 20 -40 M0 -26 q-2 -20 -24 -34', LN(5, '#4AA84A')) + P(dE(-4, -54, 7, 10) + dE(20, -46, 7, 10) + dE(-24, -42, 7, 10), O('#5ACB5A', 2.5)), `translate(${W.x0 + 30} ${W.y1 + 4})`);
    // lower cabinets + counter top
    m += R(CT.x0, CT.top + 16, CT.x1 - CT.x0, KT.base - CT.top - 16, 4, O('#E2533F', 5)) + R(CT.x0, KT.base - 16, CT.x1 - CT.x0, 18, 0, FL('#8A2A22'));
    const doors = [[CT.x0 + 10, 160], [CT.x0 + 180, 160], [CT.x0 + 350, 190]];
    for (const [x, dw] of doors) m += R(x, CT.top + 70, dw - 10, KT.base - CT.top - 100, 6, O('#EE6A52', 3.5)) + R(x, CT.top + 26, dw - 10, 34, 5, O('#EE6A52', 3)) + R(x + dw / 2 - 26, CT.top + 38, 42, 10, 5, O('#FFF0D0', 2.5)) + CI(x + dw - 32, CT.top + 110, 7, O('#FFF0D0', 2.5));
    // the stove (oven with a window, knobs) + burners + the red kettle
    const S0 = KT.stove;
    m += R(S0.x0, CT.top + 8, S0.x1 - S0.x0, KT.base - CT.top - 8, 6, O('#F4F0E6', 5)) + R(S0.x0 + 16, CT.top + 70, S0.x1 - S0.x0 - 32, 130, 10, O('#3A3550', 4)) + R(S0.x0 + 28, CT.top + 82, S0.x1 - S0.x0 - 56, 70, 6, FL(eve || nite ? '!#FF9A4A' : '#5A5470')) + R(S0.x0 + 24, CT.top + 56, S0.x1 - S0.x0 - 48, 10, 5, O('#C9CED8', 2.5));
    m += P(dC(S0.x0 + 30, CT.top + 32, 8) + dC(S0.x0 + 70, CT.top + 32, 8) + dC(S0.x1 - 70, CT.top + 32, 8) + dC(S0.x1 - 30, CT.top + 32, 8), O('#2A2638', 2.5));
    m += R(CT.x0 - 10, CT.top - 6, CT.x1 - CT.x0 + 20, 24, 6, O('#F7F1E1', 5)) + P(`M${CT.x0} ${CT.top + 12} H${CT.x1}`, LN(4, '#D8CDB4'));
    m += G(P('M-34 0 Q-40 -50 0 -54 Q40 -50 34 0 Z', O('#E8453C', 4)) + P('M30 -30 Q52 -36 56 -56 L62 -52 Q58 -24 32 -14', O('#E8453C', 3.5)) + P('M-22 -52 Q0 -78 22 -52', LN(6)) + CI(0, -56, 6, O('#2A2638', 2.5)) + P('M-20 -38 q6 -10 16 -12', LN(4, '#FFFFFF', 0.6)), `translate(${S0.x0 + 60} ${CT.top - 6})`);
    // sink + faucet (under the window), toaster, fruit bowl, knife block
    const sx = (W.x0 + W.x1) / 2;
    m += R(sx - 100, CT.top - 6, 200, 12, 4, O('#C9D0DC', 3)) + P(`M${sx} ${CT.top - 6} V${CT.top - 70} Q${sx} ${CT.top - 86} ${sx + 22} ${CT.top - 86} Q${sx + 40} ${CT.top - 86} ${sx + 40} ${CT.top - 62}`, LN(13)) + P(`M${sx} ${CT.top - 6} V${CT.top - 70} Q${sx} ${CT.top - 86} ${sx + 22} ${CT.top - 86} Q${sx + 40} ${CT.top - 86} ${sx + 40} ${CT.top - 62}`, LN(7, '#D8DDE4'));
    m += G(R(-46, -60, 92, 60, 16, O('#5ACBB8', 4)) + R(-30, -70, 22, 14, 3, O('#E8B060', 2.5)) + R(6, -70, 22, 14, 3, O('#E8B060', 2.5)) + R(46, -40, 8, 18, 3, O('#2A2638', 2.5)) + P('M-36 -48 V-14', LN(5, '#FFFFFF', 0.5)), `translate(${CT.x0 + 80} ${CT.top - 6})`);
    m += G(E(0, -14, 56, 16, O('#FFFFFF', 3.5)) + CI(-22, -30, 18, O('#FF6A4A', 3)) + CI(14, -34, 18, O('#FFB03A', 3)) + P('M-8 -26 Q20 -70 50 -40 Q30 -46 -8 -26 Z', O('#FFE34A', 3)) + CI(-4, -44, 14, O('#8ACB4A', 3)), `translate(${CT.x0 + 200} ${CT.top - 4})`);
    m += G(P('M-24 0 L-18 -60 L18 -60 L24 0 Z', O('#A0683E', 3.5)) + P('M-10 -60 l-4 -30 M0 -60 l0 -34 M10 -60 l4 -28', LN(7, '#2A2638')), `translate(${W.x1 + 90} ${CT.top - 6})`);
  }
  // the pendant lamp + the cat wall clock + a calendar
  {
    const lk = lampK > 0.02;
    m += P(`M${KT.lamp.x} ${KT.ceil} V${KT.lamp.y - 40}`, LN(4)) + P(`M${KT.lamp.x - 70} ${KT.lamp.y} Q${KT.lamp.x - 66} ${KT.lamp.y - 54} ${KT.lamp.x} ${KT.lamp.y - 58} Q${KT.lamp.x + 66} ${KT.lamp.y - 54} ${KT.lamp.x + 70} ${KT.lamp.y} Z`, O('#E2533F', 4)) + E(KT.lamp.x, KT.lamp.y + 2, 30, 8, O(lk ? '!#FFF2C0' : '#F4EAD0', 3));
    const ck = KT.clock;
    m += G(P('M-40 -34 L-34 -70 L-12 -44 Z M40 -34 L34 -70 L12 -44 Z', O('#2A2638', 4)) + CI(0, 0, 48, O('#2A2638', 4)) + CI(0, 0, 36, O('#FFF8EC', 3)) + P(`M0 0 L${f(Math.sin(t * 0.02) * 22)} -18 M0 0 L20 8`, LN(4)) + CI(-12, -14, 4, FL('#FFD23A')) + P('M-30 56 Q-40 90 -20 110', LN(8, '#2A2638')), `translate(${ck.x} ${ck.y})`);
    m += G(R(-56, -60, 112, 120, 4, O('#FFFFFF', 3.5)) + R(-56, -60, 112, 28, 4, FL('#E2533F')) + TF('MAY', 0, -40, 18, C('#FFFFFF')) + P(Array.from({ length: 4 }, (_, i) => `M-46 ${-16 + i * 20} h92`).join(' ') + ' M-23 -26 v80 M0 -26 v80 M23 -26 v80', LN(2, '#C9C4D8')) + CI(12, 14, 8, { fill: 'none', stroke: C('#E2533F'), 'stroke-width': 3 }), `translate(1380 300) rotate(2)`);
  }
  // the floor: mint + cream checker + skirting
  m += R(XL, KT.base, XR - XL, YB - KT.base, 0, { fill: 'url(#shChecker)' }) + R(XL, KT.base, XR - XL, YB - KT.base, 0, { fill: C('#FFFFFF'), opacity: tn.night ? 0 : 0.0 });
  if (tn.night || tn.eve) m += R(XL, KT.base, XR - XL, YB - KT.base, 0, { fill: tn.night ? '#101848' : '#5A2A40', opacity: tn.night ? 0.62 * tn.night : 0.22 * tn.eve });
  m += band(KT.base - 12, KT.base + 2, O('#FFFFFF', 3.5)) + band(KT.base + 2, KT.base + 12, { fill: '#000', opacity: 0.08 });
  // the back door + pantry shelf (off-frame right, pan)
  {
    const Bd = KT.backDoor;
    m += doorPanel(Bd.x0, Bd.x1, Bd.top, KT.base, tn, { col: '#5ACBB8', knob: 'L', sign: R(Bd.x0 + 50, Bd.top + 40, Bd.x1 - Bd.x0 - 100, 150, 8, O(nite ? '#26315A' : '#BFE2F6', 4)) });
    m += R(2200, 300, 300, 16, 4, O('#FFFFFF', 3.5)) + R(2200, 460, 300, 16, 4, O('#FFFFFF', 3.5));
    for (let i = 0; i < 5; i++) m += R(2216 + i * 56, 244, 40, 56, 6, O(['#FFD23A', '#E8453C', '#5ACBB8', '#FF9EC8', '#7AB8FF'][i], 3)) + R(2220 + i * 56, 404, 36, 56, 18, O('#F4EAD0', 3));
  }
  // the fridge (or its ghost)
  if (fridge === 'eaten') {
    let gh = R(F.x0 + 6, F.top + 6, F.x1 - F.x0 - 12, F.floor - F.top - 20, 40, { fill: C('#FFF8E0') }) + R(F.x0 + 6, F.top + 6, F.x1 - F.x0 - 12, F.floor - F.top - 20, 40, { fill: 'none', stroke: C('#E8D8A8'), 'stroke-width': 6, 'stroke-dasharray': '18 12' });
    gh += E((F.x0 + F.x1) / 2, F.floor + 8, (F.x1 - F.x0) / 2 + 10, 18, { fill: '#8A7A5A', opacity: 0.25 });
    gh += R(F.x0 + 40, 700, 44, 60, 6, O('#F4F0E6', 3)) + P(`M${F.x0 + 62} 716 Q${F.x0 + 40} 760 ${F.x0 + 70} 790 Q${F.x0 + 110} 820 ${F.x0 + 96} 842`, LN(6, '#2A2638')) + R(F.x0 + 84, 838, 24, 20, 4, O('#2A2638', 2.5));
    gh += crayonSheet('scato', F.x1 - 40, 880, 90, 70, 74, tn) + P(dStar(F.x0 + 180, 900, 12), O('#FFD23A', 3)) + CI(F.x1 + 30, 930, 9, O('#FF4F6E', 2.5));
    // crumbs
    gh += P(dC(F.x0 + 150, 880, 4) + dC(F.x0 + 200, 896, 3) + dC(F.x0 + 120, 910, 3.5) + dC(F.x1 - 120, 870, 3), FL('#C89A5A'));
    m += gh;
  } else m += retroFridge(F, tn, { open: o.fridgeOpen, food: o.food, bite: fridge === 'teethMarks' ? 1 : 0, wall: '#FFEFC2' });
  // chairs behind the table (yellow) + Lulu's booster
  if (o.chairs !== false) {
    for (const sp of [KSEAT.dad, KSEAT.you, KSEAT.lulu]) {
      const x = sp.x, top = sp === KSEAT.lulu ? 560 : 590;
      m += R(x - 70, top, 140, TB.top - top + 20, 26, O('#FFD04D', 5)) + R(x - 50, top + 24, 100, 16, 8, FL('#FFE680')) + R(x - 50, top + 54, 100, 16, 8, FL('#FFE680'));
    }
    m += R(KSEAT.lulu.x - 64, TB.top - 54, 128, 46, 12, O('#FF9EC8', 4));
  }
  // ---- coins (back)
  const cf = coinFloor(b01(o.coins), { base: KT.base, floor: 990, t, tn, seed: 7, depth: o.coinsDepth });
  m += cf.back;
  // ---------------- front: the table with a blue gingham cloth + the meal
  let fr = '';
  {
    const x0 = TB.x0, x1 = TB.x1, top = TB.top;
    fr += R(x0 + 30, TB.hem - 10, 26, TB.feet - TB.hem + 16, 4, O('#A0683E', 4)) + R(x1 - 56, TB.hem - 10, 26, TB.feet - TB.hem + 16, 4, O('#A0683E', 4));
    let hem = `M${x0 - 14} ${top + 6} L${x0 - 6} ${TB.hem}`;
    for (let x = x0 - 6; x < x1 + 6; x += 52) hem += ` L${Math.min(x1 + 6, x + 26)} ${TB.hem + 12} L${Math.min(x1 + 6, x + 52)} ${TB.hem}`;
    hem += ` L${x1 + 14} ${top + 6} Z`;
    fr += P(hem, O('#7AB8F0', 5)) + P(hem, { fill: 'url(#shGingham)' }) + R(x0 - 18, top - 10, x1 - x0 + 36, 22, 8, O('#E8F2FC', 4.5)) + P(`M${x0 + 40} ${top + 30} Q${x0 + 30} ${(top + TB.hem) / 2} ${x0 + 46} ${TB.hem - 6} M${x1 - 40} ${top + 30} Q${x1 - 30} ${(top + TB.hem) / 2} ${x1 - 46} ${TB.hem - 6}`, LN(4, '#4A88C8', 0.6));
    if (meal === 'breakfast') {
      const bowl = (x, col) => P(`M${x - 40} ${top - 30} Q${x - 38} ${top} ${x} ${top} Q${x + 38} ${top} ${x + 40} ${top - 30} Z`, O(col, 3.5)) + E(x, top - 30, 40, 9, O('#FFFBF2', 3)) + P(Array.from({ length: 6 }, (_, i) => dC(x - 25 + i * 10, top - 33 + (i % 2) * 3, 5)).join(''), O('#F2B84B', 1.5));
      fr += bowl(KSEAT.dad.x + 6, '#E2533F') + bowl(KSEAT.you.x - 6, '#7AB8F0') + bowl(KSEAT.lulu.x, '#FF9EC8');
      fr += G(R(-26, -86, 52, 86, 4, O('#FFFFFF', 3.5)) + P('M-26 -86 L0 -106 L26 -86', O('#FFFFFF', 3.5)) + R(-26, -64, 52, 30, 0, FL('#5AA8F0')) + TF('MILK', 0, -44, 14, C('#FFFFFF')), `translate(${(KSEAT.dad.x + KSEAT.you.x) / 2} ${top - 4})`);
      fr += G(R(-30, -96, 60, 96, 6, O('#FFD23A', 3.5)) + R(-30, -76, 60, 40, 0, FL('#E2533F')) + TF('O-RINGS', 0, -50, 12, C('#FFFFFF')) + P(dC(-10, -22, 6) + dC(10, -18, 6), O('#F2B84B', 2)), `translate(${(KSEAT.you.x + KSEAT.lulu.x) / 2} ${top - 4})`);
      fr += G(R(-16, -50, 32, 50, 8, O('#FFFFFF', 3)) + R(-14, -30, 28, 28, 6, FL('#FFA030')), `translate(${TB.x1 - 60} ${top - 4})`);
      fr += G(P('M-34 -8 L-30 -36 Q0 -48 30 -36 L34 -8 Z', O('#F2C46A', 3)) + P('M-26 -30 Q0 -40 26 -30', LN(4, '#C8853A')), `translate(${TB.x0 + 70} ${top - 2})`);
      fr += G(R(-26, -54, 52, 54, 10, O('#FFFFFF', 3.5)) + P('M26 -42 q16 0 16 14 q0 14 -16 14', LN(9)) + P('M26 -42 q16 0 16 14 q0 14 -16 14', LN(4.5, '#FFFFFF')) + TF('#1 DAD', 0, -24, 12, C('#E2533F')), `translate(${KSEAT.dad.x - 60} ${top - 4})`);
    } else if (meal === 'dinner') {
      // spaghetti + meatballs (foreshadowing!), salad, bread, water
      const plate = (x) => E(x, top - 8, 54, 12, O('#FFFFFF', 3.5)) + P(`M${x - 34} ${top - 12} Q${x - 30} ${top - 40} ${x} ${top - 42} Q${x + 30} ${top - 40} ${x + 34} ${top - 12} Z`, O('#FFD86A', 3)) + P(`M${x - 26} ${top - 20} q10 -12 20 0 q10 12 20 0 M${x - 20} ${top - 30} q10 -10 20 0 q8 8 14 0`, LN(3, '#E8B840')) + P(dC(x - 10, top - 34, 7) + dC(x + 12, top - 30, 7), O('#B8503A', 2.5)) + P(`M${x - 6} ${top - 40} q-2 -8 4 -10`, LN(3, '#4AA84A'));
      fr += plate(KSEAT.dad.x + 6) + plate(KSEAT.you.x - 6) + plate(KSEAT.lulu.x);
      fr += G(P('M-50 -6 Q-48 -40 0 -42 Q48 -40 50 -6 Z', O('#E8F2F4', 3.5)) + P(dC(-24, -38, 12) + dC(0, -44, 14) + dC(24, -38, 12), O('#6ACB5A', 3)) + P(dC(-10, -40, 5) + dC(16, -42, 5), O('#E8453C', 2)), `translate(${(KSEAT.dad.x + KSEAT.you.x) / 2} ${top - 2})`);
      fr += G(P('M-40 0 Q-46 -30 -10 -34 L30 -34 Q50 -30 44 0 Z', O('#E8B060', 3.5)) + P('M-20 -30 l8 -8 M0 -32 l8 -8 M20 -30 l8 -8', LN(3, '#B8803A')), `translate(${(KSEAT.you.x + KSEAT.lulu.x) / 2} ${top - 4})`);
      fr += G(R(-14, -60, 28, 60, 8, O('!#E8F8FF', 3)) + R(-14, -34, 28, 34, 6, FL('#AEDDF8')), `translate(${TB.x1 - 60} ${top - 4})`);
    }
  }
  // ---------------- light
  let light = '';
  if (morn) {
    light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x1 + 560, 1040], [W.x0 + 260, 1040]]), { fill: 'url(#shBeamSun)', opacity: 0.3 });
    let dm = '';
    for (let i = 0; i < 8; i++) { const u = md(t * 0.03 + hash(i * 3.3), 1), x = lerp(W.x0, W.x1 + 400, hash(i * 7.1)) + Math.sin(t * 0.7 + i) * 18 + u * 160, y = lerp(W.y0 + 60, 860, u); dm += dC(x, y, 2.6 + hash(i) * 1.8); }
    light += P(dm, { fill: '#FFF6D8', opacity: 0.7 }) + cover({ fill: '#FFB060', opacity: 0.05 });
  } else if (eve) light += cover({ fill: '#FF7A50', opacity: 0.06 });
  else if (nite) light += cover({ fill: '#060A2A', opacity: 0.18 }) + darkRing(KT.lamp.x, 520, 900, 520, '#02041A', 0.3, 5);
  if (lampK > 0.02) light += glow(KT.lamp.x, KT.lamp.y + 20, 300, 'warm', 0.85 * lampK) + pool(KT.lamp.x, TB.top, 520, 70, '#FFD58A', 0.14 * lampK, 3);
  if (b01(o.fridgeOpen) > 0.05 && fridge !== 'eaten') light += glow((F.x0 + F.x1) / 2, (F.top + F.floor) / 2 + 60, 320, 'cyan', 0.55 * b01(o.fridgeOpen)) + P(dP([[F.x0 + 20, F.top + 200], [F.x1, F.top + 200], [F.x1 + 200, 1040], [F.x0 - 260, 1040]]), { fill: 'url(#shBeamScreen)', opacity: f(0.18 * b01(o.fridgeOpen)) });
  return { bg, mid: m, front: fr, coins: cf.front, fg: '', light };
}
const kitchen = makeSet(kitchenLayers);
// ================================================================= 4. HALLWAY — upstairs (SC04 the coin avalanche, SC06 Dad in the laser grid, SC09)
// Sage vine wallpaper over a white panelled wainscot, honey floor with a long red runner. LEFT: the stairs going DOWN (the
// landing ends at x 420: steps descend to the lower left, handrail + white balusters, the newel post). YOUR door (KEEP OUT ·
// BASE sign, a Brainrot sticker) — heroDoor 0..1 opens it (the bedroom glimpse: violet + screen glow), doorCoins 0..1 fills
// the opening with a solid WALL of coins (the avalanche bursts out of it: SPOTS.hallway.heroDoor.mouth). Family photos +
// a little shelf. The BATHROOM door (blue, a rubber-duck sign) with the LASER GRID: emitters on the wall + two floor posts,
// beams behind (mid) AND in front of (front) whoever is stuck in it (SPOTS.hallway.laserStuck). The end window. Off-frame
// right: Lulu's door (pan).
// Layer order: bg (night sky through the window) · mid · [Dad stuck in the grid] · front (the front laser beams) · [standing
//   on FLOOR 990] · coins · fg (the newel post + handrail when someone climbs the stairs: drawn in front) · light (alarm)
const HW = {
  ceil: 40, rail: 560, base: 770,
  stairX: 420,
  heroDoor: { x0: 560, x1: 800, top: 250 },
  bathDoor: { x0: 1250, x1: 1490, top: 250 },
  luluDoor: { x0: 1980, x1: 2220, top: 250 },
  win: { x0: 1610, y0: 190, x1: 1830, y1: 510 },
  lamps: [680, 1370],
  runner: { y0: 820, y1: 950 },
  laser: { x0: 1196, x1: 1544, post: [1150, 1590] },
};
function hallwayLayers(t, o = {}) {
  const time = o.time || 'night', nite = time === 'night', morn = time === 'morning', eve = time === 'evening';
  const tn = timeTone(time);
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const W = HW.win, HD = HW.heroDoor, BD = HW.bathDoor, LD = HW.luluDoor;
  const las = b01(o.lasers), alarm = b01(o.alarm), hdK = b01(o.heroDoor), dc = b01(o.doorCoins), bdK = b01(o.bathDoor);
  const lampK = b01(o.lamp, eve ? 1 : 0);
  // ---------------- bg
  let bg = cover({ fill: `url(#${SKY[time] || 'shSkyDay'})` });
  if (nite) bg += R(XL, YT, XR - XL, 900, 0, { fill: 'url(#shStars)' }) + CI(1760, 280, 24, { fill: '#FFF4C8', stroke: '#E8D490', 'stroke-width': 4 });
  else bg += shCloud(1700, 300, 0.36, tn, '#FFFFFF', eve ? '#F2B0C0' : '#DCEBFA');
  bg += roundTree(1700, 760, 0.6, tn, { col: nite ? '#1E3A4A' : '#5DBB5A', hi: nite ? '#2A4A5A' : '#8ADA72', dark: nite ? '#16303A' : '#3E9446', sway: Math.sin(t * 0.7) * 1.4 });
  // ---------------- mid
  let m = '';
  const holes = dR(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0) + (hdK > 0.01 || dc > 0.01 ? dR(HD.x0, HD.top, HD.x1 - HD.x0, HW.base - HD.top) : '') + (bdK > 0.01 ? dR(BD.x0, BD.top, BD.x1 - BD.x0, HW.base - BD.top) : '');
  m += P(dR(XL, HW.ceil, XR - XL, HW.base - HW.ceil) + holes, { fill: C('#B8D8B0'), 'fill-rule': 'evenodd' }) + P(dR(XL, HW.ceil, XR - XL, HW.rail - HW.ceil) + holes, { fill: 'url(#shVine)', 'fill-rule': 'evenodd' });
  m += R(XL, YT, XR - XL, HW.ceil - YT, 0, FL('#F6F4EC')) + band(HW.ceil - 4, HW.ceil + 12, O('#FFFFFF', 4));
  // white panelled wainscot (with holes for open doors)
  {
    let wd = P(dR(XL, HW.rail, XR - XL, HW.base - HW.rail) + (hdK > 0.01 || dc > 0.01 ? dR(HD.x0, HW.rail, HD.x1 - HD.x0, HW.base - HW.rail) : '') + (bdK > 0.01 ? dR(BD.x0, HW.rail, BD.x1 - BD.x0, HW.base - HW.rail) : ''), { fill: C('#F4F0E6'), 'fill-rule': 'evenodd' });
    let pn = '';
    for (let x = Math.floor(XL / 160) * 160; x < XR; x += 160) { if ((x + 140 > HD.x0 && x < HD.x1) || (x + 140 > BD.x0 && x < BD.x1) || (x + 140 > LD.x0 && x < LD.x1)) continue; pn += dRR(x + 16, HW.rail + 26, 128, HW.base - HW.rail - 60, 6); }
    wd += P(pn, { fill: 'none', stroke: C('#D8D0BE'), 'stroke-width': 4 });
    m += wd + band(HW.rail - 8, HW.rail + 10, O('#FFFFFF', 4));
  }
  // the floor (honey planks) — only right of the stairwell; the runner
  {
    const sx = HW.stairX;
    m += R(sx, HW.base, XR - sx, YB - HW.base, 0, FL('#C98A52')) + R(sx, HW.base, XR - sx, YB - HW.base, 0, { fill: 'url(#shGrain)' });
    let jn = '';
    for (let i = 0; i < 6; i++) { const y = HW.base + 24 + i * 26 + i * i * 9; jn += `M${sx} ${f(y)} H${XR} `; }
    m += P(jn, LN(3, '#A06A3A', 0.55)) + R(sx, HW.base - 14, XR - sx, 16, 0, O('#FFFFFF', 3.5));
    const ru = HW.runner;
    m += R(sx + 40, ru.y0, XR - sx, ru.y1 - ru.y0, 6, O('#C8443C', 4)) + R(sx + 40, ru.y0, XR - sx, ru.y1 - ru.y0, 6, { fill: 'url(#shRunner)' }) + P(`M${sx + 56} ${ru.y0 + 14} H${XR} M${sx + 56} ${ru.y1 - 14} H${XR}`, LN(5, '#FFD23A'));
    // the stairwell: steps descending to the lower left
    let st = R(XL, HW.base, sx - XL, YB - HW.base, 0, FL('#8A5A3A'));
    for (let i = 0; i < 14; i++) { const x1 = sx - i * 70, y = HW.base + i * 46; st += R(x1 - 70 - 600, y, 670, 14, 0, FL('#D8A06A')) + R(x1 - 70 - 600, y + 14, 670, 32, 0, FL('#F4F0E6')) + P(`M${x1 - 670} ${y} H${x1} M${x1 - 670} ${y + 14} H${x1} M${x1} ${y} V${y + 46}`, LN(3.5)); }
    m += st + R(XL, HW.base - 14, sx - XL, 16, 0, O('#FFFFFF', 3.5));
  }
  // YOUR door (or the open doorway: the bedroom glimpse / the coin wall)
  {
    m += R(HD.x0 - 20, HD.top - 20, HD.x1 - HD.x0 + 40, HW.base - HD.top + 22, 4, O('#FFFFFF', 5));
    const open = hdK > 0.01 || dc > 0.01;
    if (open) {
      let gl = R(HD.x0, HD.top, HD.x1 - HD.x0, HW.base - HD.top, 0, FL('#8F7CE6')) + R(HD.x0, HD.top, HD.x1 - HD.x0, HW.base - HD.top, 0, { fill: 'url(#shPlus)' }) + R(HD.x0, HW.base - 160, HD.x1 - HD.x0, 160, 0, FL('#5B47A8'));
      gl += G(poster('base', 0, 0, 90, 120, tn), `translate(${HD.x0 + 70} ${HD.top + 140})`) + R(HD.x0, HW.base - 6, HD.x1 - HD.x0, 30, 0, FL('#D69A5E'));
      if (nite || eve) gl += R(HD.x0, HD.top, HD.x1 - HD.x0, HW.base - HD.top, 0, { fill: '#3A6AFF', opacity: 0.18 });
      if (dc > 0.01) {
        const ch = (HW.base - HD.top + 30) * dc, cy = HW.base + 20 - ch;
        let top = `M${HD.x0 - 4} ${f(cy + 20)}`;
        for (let i = 0; i < 6; i++) top += ` Q${f(HD.x0 + (i + 0.5) * (HD.x1 - HD.x0) / 6)} ${f(cy - 14 - 10 * hash(i * 2.1))} ${f(HD.x0 + (i + 1) * (HD.x1 - HD.x0) / 6)} ${f(cy + 12 * hash(i))}`;
        const cw = top + ` L${HD.x1 + 4} ${HW.base + 20} L${HD.x0 - 4} ${HW.base + 20} Z`;
        gl += P(cw, gol(tn, '#E2A62A', 5)) + P(cw, { fill: 'url(#shCoinWall)' });
      }
      m += gl;
      const dw = (HD.x1 - HD.x0) * (1 - Math.max(hdK, dc > 0.01 ? 1 : 0) * 0.82);
      m += doorPanel(HD.x0, HD.x0 + dw, HD.top - 4, HW.base + 10, tn, { col: '#FFFFFF', knob: 'R' });
    } else {
      const sign = G(R(-74, -40, 148, 80, 10, O('#FFE34A', 4)) + P('M-74 -26 h148 M-74 26 h148', LN(6, '#151515', 0.85)) + TF('KEEP OUT!', 0, -4, 22, C('#151515')) + TF('BASE', 0, 20, 20, C('#C8283C')), `translate(${(HD.x0 + HD.x1) / 2} ${HD.top + 110}) rotate(-3)`);
      m += doorPanel(HD.x0, HD.x1, HD.top, HW.base, tn, { col: '#FFFFFF', knob: 'R', sign: sign + G(R(-22, -26, 44, 52, 8, O('#C9965A', 3)) + P('M-22 -12 l6 -10 l6 10 M10 -12 l6 -10 l6 10', O('#C9965A', 2.5)) + CI(-8, 2, 3, FL(LINE)) + CI(8, 2, 3, FL(LINE)), `translate(${(HD.x0 + HD.x1) / 2 + 50} ${HD.top + 340}) rotate(8)`) });
      // the light / screen glow leaking under the door at night
      if (nite) m += R(HD.x0 + 10, HW.base - 6, HD.x1 - HD.x0 - 20, 8, 3, FL('!#8AD8FF'));
    }
  }
  // family photos + a little shelf between the doors
  {
    const ph = (x, y, w, h, col, inner) => R(x - w / 2, y - h / 2, w, h, 4, O(col, 4)) + R(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, 2, FL('#CFE8F6')) + inner;
    m += ph(900, 300, 120, 150, '#C9965A', P(dC(880, 300, 16) + dC(920, 310, 12), FL('#FFFFFF')) + P(dC(880, 288, 12), FL('#FF7A1A')) + P(dR(866, 316, 70, 24), FL('#E2533F')));
    m += ph(1060, 270, 110, 90, '#FFFFFF', P(dC(1060, 272, 18), FL('#FFD23A')) + P(dR(1030, 292, 60, 10), FL('#6ACB5A')));
    m += ph(1080, 420, 140, 110, '#5A5470', P(dRR(1046, 410, 26, 34, 4) + dRR(1080, 400, 30, 44, 4) + dRR(1116, 416, 20, 28, 4), FL('#FFFFFF')) + P(dC(1059, 400, 11) + dC(1095, 388, 13) + dC(1126, 406, 9), FL('#FFE0C8')));
    m += ph(940, 470, 90, 100, '#FF9EC8', P(dRR(918, 470, 44, 30, 6), FL('#C9965A')) + P('M920 470 l8 -12 l8 12 M948 470 l8 -12 l8 12', FL('#C9965A')));
    m += R(860, 590, 260, 14, 4, O('#FFFFFF', 3.5)) + G(P('M-20 0 L-24 -34 L24 -34 L20 0 Z', O('#E8764A', 3)) + P(dE(-10, -50, 12, 18) + dE(12, -56, 12, 20) + dE(0, -70, 10, 16), O('#5ACB5A', 3)), 'translate(900 590)') + G(E(0, -10, 34, 10, O('#7AB8F0', 3)) + P('M-10 -14 l6 -10 l8 10 M8 -16 l10 -6', LN(4, '#FFD23A')), 'translate(1060 590)');
  }
  // the BATHROOM door (or the open bathroom)
  {
    m += R(BD.x0 - 20, BD.top - 20, BD.x1 - BD.x0 + 40, HW.base - BD.top + 22, 4, O('#FFFFFF', 5));
    const duck = G(R(-60, -34, 120, 68, 12, O('#FFFFFF', 3.5)) + E(-20, 6, 22, 14, O('#FFD83A', 3)) + CI(-6, -10, 11, O('#FFD83A', 3)) + P('M4 -10 l10 3 l-10 4 Z', O('#FF8A2A', 2)) + CI(-4, -12, 2, FL(LINE)) + TF('BATH', 30, 8, 20, C('#3A7AB8')), `translate(${(BD.x0 + BD.x1) / 2} ${BD.top + 110})`);
    if (bdK > 0.01) {
      let gl = R(BD.x0, BD.top, BD.x1 - BD.x0, HW.base - BD.top, 0, { fill: 'url(#shTiles)' }) + R(BD.x0, HW.base - 6, BD.x1 - BD.x0, 30, 0, FL('#E8F2F8'));
      gl += G(R(-50, -80, 100, 80, 10, O('#FFFFFF', 4)) + E(0, -80, 54, 12, O('#FFFFFF', 4)) + R(-34, -150, 68, 60, 10, O('#FFFFFF', 4)), `translate(${(BD.x0 + BD.x1) / 2 + 30} ${HW.base})`);
      m += gl;
      const dw = (BD.x1 - BD.x0) * (1 - bdK * 0.82);
      m += doorPanel(BD.x1 - dw, BD.x1, BD.top - 4, HW.base + 10, tn, { col: '#8ACBF0', knob: 'L' });
    } else m += doorPanel(BD.x0, BD.x1, BD.top, HW.base, tn, { col: '#8ACBF0', knob: 'L', sign: duck });
  }
  // the end window + a radiator + Lulu's door (off-frame right)
  {
    let w = P(`M${W.x0 - 18} ${W.y0 - 18} H${W.x1 + 18} V${W.y1 + 6} H${W.x0 - 18} Z M${W.x0} ${W.y0} V${W.y1} H${W.x1} V${W.y0} Z`, { fill: C('#FFFFFF'), 'fill-rule': 'evenodd', stroke: tn.line, 'stroke-width': 6 });
    w += R((W.x0 + W.x1) / 2 - 5, W.y0, 10, W.y1 - W.y0, 3, O('#FFFFFF', 3)) + R(W.x0, (W.y0 + W.y1) / 2 - 5, W.x1 - W.x0, 10, 3, O('#FFFFFF', 3)) + R(W.x0 - 30, W.y1 + 2, W.x1 - W.x0 + 60, 18, 5, O('#FFFFFF', 4));
    w += R(W.x0 - 50, W.y0 - 46, W.x1 - W.x0 + 100, 10, 5, O('#8A5634', 3)) + P(`M${W.x0 - 40} ${W.y0 - 40} Q${W.x0 - 10} ${W.y0 + 120} ${W.x0 - 40} ${W.y1 + 40} L${W.x0 - 70} ${W.y1 + 40} L${W.x0 - 70} ${W.y0 - 40} Z M${W.x1 + 40} ${W.y0 - 40} Q${W.x1 + 10} ${W.y0 + 120} ${W.x1 + 40} ${W.y1 + 40} L${W.x1 + 70} ${W.y1 + 40} L${W.x1 + 70} ${W.y0 - 40} Z`, O('#F2A33A', 4));
    w += R(W.x0 - 10, 600, W.x1 - W.x0 + 20, 120, 10, O('#F4F0E6', 4)) + P(Array.from({ length: 8 }, (_, i) => `M${W.x0 + 10 + i * 28} 614 V706`).join(' '), LN(5, '#D8D0BE'));
    m += w;
    m += R(LD.x0 - 20, LD.top - 20, LD.x1 - LD.x0 + 40, HW.base - LD.top + 22, 4, O('#FFFFFF', 5)) + doorPanel(LD.x0, LD.x1, LD.top, HW.base, tn, { col: '#C9B0F0', knob: 'L', sign: ['L', 'U', 'L', 'U'].map((c, i) => G(CI(0, 0, 22, O(['#FF7AB8', '#FFD23A', '#5ACB8A', '#7AB8FF'][i], 3.5)) + T(c, 0, 10, 28, C('#FFFFFF'), OUTX(4, tn.line)), `translate(${(LD.x0 + LD.x1) / 2 - 75 + i * 50} ${LD.top + 90 + (i % 2) * 10})`)).join('') });
  }
  // ceiling lights + a smoke alarm
  for (const lx of HW.lamps) m += E(lx, HW.ceil + 14, 70, 18, O(lampK > 0.02 || morn ? '!#FFF6D8' : '#F4F0E6', 4)) + R(lx - 74, HW.ceil + 2, 148, 10, 4, O('#E8E2D4', 3));
  // the laser emitters (wall boxes + 2 floor posts) — beams in light / front
  const LS_ = HW.laser, wallY = [330, 470, 610];
  if (las > 0.01) {
    let em = '';
    for (const x of [LS_.x0, LS_.x1]) for (const y of wallY) em += R(x - 18, y - 16, 36, 32, 6, O('#2A2638', 3.5)) + CI(x, y, 6, FL('!#FF3A3A'));
    for (const x of LS_.post) em += R(x - 14, 830, 28, 140, 6, O('#2A2638', 3.5)) + E(x, 970, 34, 10, O('#3A3550', 3)) + CI(x, 860, 6, FL('!#FF3A3A')) + CI(x, 920, 6, FL('!#FF3A3A'));
    m += em;
  }
  // the newel post + handrail + balusters along the stairwell (mid; fg copy available for climbers)
  const rail = (() => {
    const sx = HW.stairX;
    let r = '';
    for (let i = 0; i < 9; i++) { const x = sx - 40 - i * 70, y0 = HW.base - 40 + i * 46; r += `M${x} ${y0 - 230} V${y0 + 20} `; }
    let o2 = P(r, LN(14)) + P(r, LN(8, '#FFFFFF'));
    o2 += P(`M${sx + 30} ${HW.base - 300} L${sx - 40 - 8 * 70 - 60} ${HW.base - 300 + 9 * 46 + 30}`, LN(22)) + P(`M${sx + 30} ${HW.base - 300} L${sx - 40 - 8 * 70 - 60} ${HW.base - 300 + 9 * 46 + 30}`, LN(13, '#A0683E'));
    o2 += R(sx + 10, HW.base - 330, 44, 360, 8, O('#A0683E', 5)) + CI(sx + 32, HW.base - 340, 26, O('#B8784A', 5)) + R(sx + 4, HW.base - 40, 56, 30, 6, O('#8A5634', 4));
    return o2;
  })();
  m += rail;
  // ---- coins (back)
  const cf = coinFloor(b01(o.coins), { base: HW.base, floor: 990, t, tn, seed: 11, x0: HW.stairX - 60, depth: o.coinsDepth });
  m += cf.back;
  // ---------------- front: the front laser beams (diagonals to the floor posts)
  let fr = '';
  const beam = (d, k = 1) => P(d, { fill: 'none', stroke: '#FF3A3A', 'stroke-width': 16, opacity: f(0.28 * k), 'stroke-linecap': 'round' }) + P(d, { fill: 'none', stroke: '#FFB0A0', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: f(k) });
  let backBeams = '', frontBeams = '';
  if (las > 0.01) {
    const n = las, pulse = 0.85 + 0.15 * Math.sin(t * 20);
    for (const y of wallY) backBeams += `M${LS_.x0} ${y} L${f(lerp(LS_.x0, LS_.x1, n))} ${y} `;
    backBeams += `M${LS_.x0} ${wallY[0]} L${f(lerp(LS_.x0, LS_.x1, n))} ${f(lerp(wallY[0], wallY[2], n))} M${LS_.x1} ${wallY[0]} L${f(lerp(LS_.x1, LS_.x0, n))} ${f(lerp(wallY[0], wallY[2], n))}`;
    for (const [i, x] of LS_.post.entries()) { const ox = LS_.post[1 - i]; frontBeams += `M${x} 860 L${f(lerp(x, ox, n))} ${f(lerp(860, 920, n))} M${x} 920 L${f(lerp(x, i ? LS_.x0 : LS_.x1, n))} ${f(lerp(920, wallY[1], n))} M${x} 860 L${f(lerp(x, i ? LS_.x0 : LS_.x1, n))} ${f(lerp(860, wallY[2], n))} `; }
    m += beam(backBeams, pulse);
    fr += beam(frontBeams, pulse);
  }
  // ---------------- fg: the newel post again (climbers on the stairs go behind it) — '' unless o.railFront
  const fg = o.railFront ? rail : '';
  // ---------------- light
  let light = '';
  if (nite) {
    light += cover({ fill: '#060A2A', opacity: 0.12 }) + darkRing(1000, 560, 1000, 560, '#02041A', 0.26, 6) + P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x1 - 60, 1040], [W.x0 - 420, 1040]]), { fill: 'url(#shBeamMoon)', opacity: 0.3 });
    if (!(hdK > 0.01 || dc > 0.01)) light += pool((HD.x0 + HD.x1) / 2, HW.base + 30, 200, 30, '#8AD8FF', 0.25, 3);
    else light += glow((HD.x0 + HD.x1) / 2, (HD.top + HW.base) / 2, 300, 'blue', 0.6);
  } else if (morn) light += P(dP([[W.x0 + 6, W.y0 + 6], [W.x1 - 6, W.y0 + 6], [W.x1 - 100, 1040], [W.x0 - 520, 1040]]), { fill: 'url(#shBeamSun)', opacity: 0.3 }) + cover({ fill: '#FFB060', opacity: 0.05 });
  else if (eve) light += cover({ fill: '#FF7A50', opacity: 0.05 });
  if (lampK > 0.02) for (const lx of HW.lamps) light += glow(lx, HW.ceil + 40, 260, 'warm', 0.7 * lampK) + pool(lx, 880, 360, 70, '#FFD58A', 0.1 * lampK, 3);
  if (las > 0.01) light += glow((LS_.x0 + LS_.x1) / 2, 600, 420, 'red', 0.35 * las);
  if (alarm > 0.01) {
    const pz = 0.5 + 0.5 * Math.sin(t * 12);
    light += cover({ fill: '#FF1A1A', opacity: f(0.16 * alarm * pz) }) + glow(HW.lamps[1], HW.ceil + 40, 300, 'red', 0.9 * alarm * pz);
  }
  if (dc > 0.01) light += glow((HD.x0 + HD.x1) / 2, HW.base - 100, 260, 'gold', 0.5 * dc);
  return { bg, mid: m, front: fr, coins: cf.front, fg, light };
}
const hallway = makeSet(hallwayLayers);
// ================================================================= exterior props
// THE HOUSE (origin = bottom centre on the lawn line; ~940 wide x 900 tall at s 1): butter-yellow siding, white trim, plum
// shingle roof (side gable) + a front gable on the RIGHT holding YOUR double window (teal flower box) — the belt comes out of
// it; Lulu's window upstairs LEFT (pink curtains, a star sticker), a round bathroom window; the covered PORCH (plum roof,
// two white posts, grey-blue boards) with the teal door 27 + lantern; the living-room window (teal shutters); the brick
// chimney (left, smoke) and the TV antenna on the ridge (the roof spot is between them).
// o: { t, night, dark (dusk: windows lit), heroWin 'off'|'lit'|'screen'|'rainbow'|'red', luluWin 'off'|'lit'|'night',
//      living, porch, roofHole 0..1, smoke, stress 0..1 (the dragon squeezes: creak lines, popping shingles), open (hero
//      window sash up — the belt goes through) }
const HOUSE = { w: 940, ridge: -790, eaves: -572, floor2: -300, heroWin: { x: 240, y: -425 }, luluWin: { x: -270, y: -420 }, door: { x: -160, y: -24 }, roof: { x: -80, y: -790 }, porch: { x: -190, y: -24 } };
function heroHouse(x, y, s = 1, tn = tone(), o = {}) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl, t = o.t || 0, nite = !!o.night;
  const glass = (on, col) => (on ? '!' + (col || '#FFD27A') : nite ? '#2A3866' : '#BFE2F6');
  const stress = b01(o.stress), shake = stress > 0 ? Math.sin(t * 31) * 2 * stress : 0;
  let h = '';
  // chimney + smoke
  h += R(-320, -905, 76, 220, 4, O('#C1583C', 5)) + R(-320, -905, 76, 220, 4, { fill: 'url(#shBrick)' }) + R(-332, -922, 100, 24, 5, O('#7A3A26', 4));
  if (o.smoke !== false) { let sd = ''; for (let i = 0; i < 4; i++) { const u = md(t * 0.12 + i / 4, 1); sd += dC(-282 + u * 80 + Math.sin(t * 0.8 + i) * 10, -950 - u * 200, 16 + u * 26); } h += P(sd, { fill: nite ? '#6A7498' : '#FFFFFF', opacity: 0.45 }); }
  // main roof (side gable, seen as a trapezoid) + ridge cap
  const roofD = `M-472 ${HOUSE.eaves} L-350 ${HOUSE.ridge} L330 ${HOUSE.ridge} L472 ${HOUSE.eaves} Z`;
  h += P(roofD, O('#5E4C92', 7)) + P(roofD, { fill: 'url(#shShingle)' }) + P(`M-350 ${HOUSE.ridge} H200`, LN(16)) + P(`M-350 ${HOUSE.ridge} H200`, LN(9, '#3A2E63'));
  // the antenna on the ridge
  h += P(`M60 ${HOUSE.ridge} V${HOUSE.ridge - 130} M20 ${HOUSE.ridge - 100} H100 M30 ${HOUSE.ridge - 74} H90 M40 ${HOUSE.ridge - 50} H80`, LN(9)) + P(`M60 ${HOUSE.ridge} V${HOUSE.ridge - 130} M20 ${HOUSE.ridge - 100} H100 M30 ${HOUSE.ridge - 74} H90 M40 ${HOUSE.ridge - 50} H80`, LN(4, '#C9D0DC'));
  // walls (siding) + corner boards + the floor band
  h += R(-430, HOUSE.eaves, 860, -HOUSE.eaves, 4, O('#F4D58A', 7)) + R(-430, HOUSE.eaves, 860, -HOUSE.eaves, 4, { fill: 'url(#shSiding)' });
  h += R(-444, HOUSE.eaves, 22, -HOUSE.eaves, 3, O('#FFFFFF', 4)) + R(422, HOUSE.eaves, 22, -HOUSE.eaves, 3, O('#FFFFFF', 4)) + R(-430, HOUSE.floor2 - 8, 860, 16, 0, O('#FFFFFF', 4));
  // the front gable (right) with its rake boards + a round attic vent
  const gab = `M40 ${HOUSE.eaves + 4} L240 ${HOUSE.ridge - 40} L440 ${HOUSE.eaves + 4} Z`;
  h += P(gab, O('#F4D58A', 6)) + P(gab, { fill: 'url(#shSiding)' }) + CI(240, HOUSE.eaves - 110, 30, O('#FFFFFF', 4)) + P(`M216 ${HOUSE.eaves - 110} H264 M240 ${HOUSE.eaves - 134} V${HOUSE.eaves - 86}`, LN(4, '#D8C8A0'));
  h += P(`M14 ${HOUSE.eaves + 14} L240 ${HOUSE.ridge - 72} L466 ${HOUSE.eaves + 14}`, LN(30)) + P(`M14 ${HOUSE.eaves + 14} L240 ${HOUSE.ridge - 72} L466 ${HOUSE.eaves + 14}`, LN(19, '#5E4C92')) + P(`M-486 ${HOUSE.eaves + 6} H30 M450 ${HOUSE.eaves + 6} H486`, LN(16)) + P(`M-486 ${HOUSE.eaves + 6} H30 M450 ${HOUSE.eaves + 6} H486`, LN(8, '#FFFFFF'));
  // roof hole (the dragon came out here): jagged dark hole + broken rafters + light from inside
  const rh = b01(o.roofHole);
  if (rh > 0.02) {
    const cx = -30, cy = HOUSE.ridge + 110, rw = 220 * rh, rhh = 120 * rh;
    const pts = [];
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, rr = 0.75 + 0.35 * hash(i * 3.3); pts.push([cx + Math.cos(a) * rw * rr, cy + Math.sin(a) * rhh * rr]); }
    h += P(dP(pts), { fill: o.heroWin && o.heroWin !== 'off' ? C('!#2A1A4A') : C('#1A1030'), stroke: tn.line, 'stroke-width': 6, 'stroke-linejoin': 'round' });
    h += P(`M${f(cx - rw * 0.8)} ${f(cy - rhh * 0.2)} L${f(cx - rw * 0.2)} ${f(cy + rhh * 0.5)} M${f(cx + rw * 0.7)} ${f(cy - rhh * 0.5)} L${f(cx + rw * 0.1)} ${f(cy + rhh * 0.3)}`, LN(16)) + P(`M${f(cx - rw * 0.8)} ${f(cy - rhh * 0.2)} L${f(cx - rw * 0.2)} ${f(cy + rhh * 0.5)} M${f(cx + rw * 0.7)} ${f(cy - rhh * 0.5)} L${f(cx + rw * 0.1)} ${f(cy + rhh * 0.3)}`, LN(9, '#B07A48'));
  }
  // windows
  const win = (x0, y0, w, hh, on, col, extra = '', shutters = false) => {
    let ww = '';
    if (shutters) ww += R(x0 - 52, y0 - 4, 40, hh + 8, 4, O('#2BA59E', 4)) + R(x0 + w + 12, y0 - 4, 40, hh + 8, 4, O('#2BA59E', 4)) + P(`M${x0 - 44} ${y0 + 20} h24 M${x0 - 44} ${y0 + 44} h24 M${x0 + w + 20} ${y0 + 20} h24 M${x0 + w + 20} ${y0 + 44} h24`, LN(3, '#1E7E78'));
    ww += R(x0 - 12, y0 - 12, w + 24, hh + 24, 5, O('#FFFFFF', 4)) + R(x0, y0, w, hh, 3, O(glass(on, col), 3.5)) + extra + P(`M${x0 + w / 2} ${y0} V${y0 + hh} M${x0} ${y0 + hh / 2} H${x0 + w}`, LN(6, '#FFFFFF')) + (on ? '' : P(`M${x0 + 10} ${y0 + hh - 12} L${x0 + w * 0.42} ${y0 + 10}`, LN(7, '#FFFFFF', nite ? 0.12 : 0.5)));
    return ww;
  };
  // Lulu's window (upstairs left): pink curtains + a star sticker
  const lw = o.luluWin || (o.dark ? 'lit' : 'off'), lwOn = lw !== 'off';
  h += win(-340, -500, 140, 150, lwOn, lw === 'night' ? '#FFB8E0' : '#FFD8A0', P('M-340 -500 Q-320 -440 -336 -350 L-340 -350 Z M-200 -500 Q-220 -440 -204 -350 L-200 -350 Z', O('#FF9EC8', 3)) + P(dStar(-232, -470, 12), FL('#FFE34A')));
  h += R(-352, -344, 164, 14, 4, O('#FFFFFF', 3));
  // the round bathroom window
  h += CI(-60, -440, 40, O('#FFFFFF', 4)) + CI(-60, -440, 28, O(glass(!!o.dark && !nite, '#FFF0C0'), 3)) + P('M-88 -440 H-32 M-60 -468 V-412', LN(4, '#FFFFFF'));
  // YOUR window (in the gable): a big double window + teal flower box
  {
    const hw = o.heroWin || 'off', on = hw !== 'off';
    const pulse = 0.55 + 0.45 * Math.sin(t * 3) * Math.sin(t * 7.3);
    const col = hw === 'screen' ? mix('#5A8AF0', '#9AC4FF', pulse) : hw === 'rainbow' ? rainbowAt(t * 0.6) : hw === 'red' ? mix('#E8303A', '#FF7A6A', 0.5 + 0.5 * Math.sin(t * 9)) : '#FFD27A';
    const x0 = 150, y0 = -510, w = 180, hh = 170;
    h += R(x0 - 14, y0 - 14, w + 28, hh + 28, 6, O('#FFFFFF', 4.5)) + R(x0, y0, w, hh, 3, O(on ? '!' + col : glass(false), 3.5));
    if (on) h += P(`M${x0 + 20} ${y0 + hh} L${x0 + 20} ${y0 + 80} Q${x0 + 50} ${y0 + 60} ${x0 + 80} ${y0 + 76} L${x0 + 80} ${y0 + hh} Z`, FL(hw === 'lit' ? '!#E0A050' : '!' + mix(col, '#1A1440', 0.55))) + R(x0 + 110, y0 + 40, 54, 40, 4, FL('!' + mix(col, '#FFFFFF', 0.4)));
    if (o.open) h += R(x0 + 4, y0 + hh / 2, w - 8, hh / 2 - 2, 2, FL(on ? '!' + mix(col, '#101030', 0.35) : '#2A2A44'));
    h += P(`M${x0 + w / 2} ${y0} V${y0 + hh} M${x0} ${y0 + (o.open ? 14 : hh / 2)} H${x0 + w}`, LN(7, '#FFFFFF')) + (on ? '' : P(`M${x0 + 12} ${y0 + hh - 12} L${x0 + 60} ${y0 + 12}`, LN(7, '#FFFFFF', nite ? 0.12 : 0.5)));
    h += R(x0 - 18, y0 + hh + 10, w + 36, 26, 6, O('#2BA59E', 4)) + P(dC(x0, y0 + hh + 6, 12) + dC(x0 + 34, y0 + hh + 2, 13) + dC(x0 + 70, y0 + hh + 6, 12) + dC(x0 + 110, y0 + hh + 2, 13) + dC(x0 + 146, y0 + hh + 6, 12) + dC(x0 + 180, y0 + hh + 4, 11), O('#FF8FB0', 3)) + P(dC(x0 + 18, y0 + hh + 10, 6) + dC(x0 + 92, y0 + hh + 10, 6) + dC(x0 + 162, y0 + hh + 10, 6), FL('#5DB55A'));
  }
  // the porch: shed roof + fascia, posts, boards, the door 27, lantern, a window under it
  {
    h += R(-430, -26, 490, 26, 3, O('#A9B4C8', 4)) + R(-430, -26, 490, 26, 3, { fill: 'url(#shPorch)' });
    h += R(-380, -240, 110, 140, 3, O(glass(!!o.dark, '#FFE6B0'), 3.5)) + R(-392, -252, 134, 164, 5, { fill: 'none', stroke: tn.line, 'stroke-width': 4 }) + R(-392, -252, 134, 164, 5, LN(5, '#FFFFFF')) + P('M-325 -240 V-100 M-380 -170 H-270', LN(5, '#FFFFFF'));
    h += R(-222, -284, 124, 262, 6, O('#2BA59E', 5)) + CI(-160, -222, 22, O(glass(!!o.porch || !!o.dark, '#FFE6B0'), 3)) + P(dRR(-206, -180, 92, 66, 6) + dRR(-206, -104, 92, 66, 6), { fill: 'none', stroke: C('#1E7E78'), 'stroke-width': 4 }) + CI(-112, -150, 7, O('#FFD23A', 2.5));
    h += R(-80, -226, 22, 32, 6, O('#2A2D38', 3)) + R(-76, -222, 14, 22, 4, FL(o.porch || nite ? '!#FFE28A' : '#F2E2B8'));
    h += P('M-448 -330 L84 -330 L64 -300 L-428 -300 Z', O('#5E4C92', 5)) + P('M-448 -330 L84 -330 L64 -300 L-428 -300 Z', { fill: 'url(#shShingle)' }) + R(-436, -302, 496, 16, 3, O('#FFFFFF', 4));
    h += R(-424, -288, 22, 264, 5, O('#FFFFFF', 4)) + R(24, -288, 22, 264, 5, O('#FFFFFF', 4));
    h += R(-232, 0, 144, 18, 3, O('#FFFFFF', 3.5)) + R(-246, 18, 172, 18, 3, O('#FFFFFF', 3.5));
  }
  // living-room window (ground right) with shutters + flower box
  {
    const lit = o.living !== undefined ? o.living : !!o.dark;
    h += win(140, -250, 220, 160, lit, '#FFD27A', '', true);
    h += R(128, -76, 244, 24, 5, O('#8A5634', 3.5)) + P(dC(150, -78, 12) + dC(186, -82, 13) + dC(224, -78, 12) + dC(262, -82, 13) + dC(300, -78, 12) + dC(340, -80, 12), O('#FFD23A', 3)) + P(dC(168, -72, 6) + dC(244, -72, 6) + dC(320, -72, 6), FL('#5DB55A'));
  }
  // foundation + bushes
  h += R(-436, -14, 872, 14, 0, FL('#C9B48A'));
  const fb = dC(-450, -12, 32) + dC(400, -14, 34) + dC(450, -10, 28) + dC(110, -10, 26) + dR(-470, -16, 60, 18) + dR(380, -14, 100, 16);
  h += blob(fb, C('#4FA85A'), 4, tn.line) + P(dC(-440, -30, 6) + dC(420, -28, 6) + dC(110, -22, 5), FL('#FF8FC0'));
  if (stress > 0.01) {
    let cr = '';
    for (let i = 0; i < 5; i++) { const xx = -380 + i * 180, yy = -500 + 80 * hash(i * 3); cr += `M${xx} ${yy} l${f(14 + 10 * hash(i))} ${f(30)} l-12 20 l16 26 `; }
    h += P(cr, LN(4, '#5A4030', 0.7 * stress));
    let sh = '';
    for (let i = 0; i < Math.round(6 * stress); i++) { const u = md(t * 0.8 + i * 0.37, 1), xx = -300 + 600 * hash(i * 5.5) + u * 140 * (hash(i) - 0.5), yy = HOUSE.ridge + 40 - u * 220 + u * u * 400; sh += G(P(dP([[-18, -10], [18, -8], [16, 10], [-16, 9]]), O('#5E4C92', 3)), `translate(${f(xx)} ${f(yy)}) rotate(${f(u * 700 + i * 50)})`); }
    h += sh;
  }
  return G(h, `translate(${f(x + shake)} ${f(y)}) scale(${f(s)})`);
}
// a neighbour house (origin = bottom centre, ~600 wide). i picks palette + shape. o: lit, night
const NB_PAL = [['#B8E3C8', '#3A6A8A', '#E8764A'], ['#F6C8B8', '#4A4A7A', '#3E9C8A'], ['#C8DAF6', '#7A3A4A', '#FFD23A'], ['#E8E0F6', '#3A7A5A', '#E2533F'], ['#FFE6B0', '#6A4A8A', '#3A8AC8'], ['#D8F0E8', '#8A4A3A', '#C07AFF']];
function nbHouse(x, y, i, tn = tone(), o = {}) {
  const [wall, roof, door] = NB_PAL[md(i, NB_PAL.length)];
  const w = 520 + 100 * hash(i * 2.3), two = hash(i * 7.7) > 0.4, hh = two ? 400 : 260;
  const glass = (on) => tn.ol(on ? '!#FFD27A' : o.night ? '#26315A' : '#BFE2F6', 3.5);
  const win = (wx, wy, ww, wh, on) => R(wx - 8, wy - 8, ww + 16, wh + 16, 4, tn.ol('#FFFFFF', 3.5)) + R(wx, wy, ww, wh, 3, glass(on)) + P(`M${wx + ww / 2} ${wy} V${wy + wh} M${wx} ${wy + wh / 2} H${wx + ww}`, tn.ln(4, '#FFFFFF'));
  let s = R(x - w / 2, y - hh, w, hh, 4, tn.ol(wall, 6)) + R(x - w / 2, y - hh, w, hh, 4, { fill: 'url(#shSiding)' });
  const peak = y - hh - 160 - 30 * hash(i * 4.1);
  const rd = hash(i * 5.9) > 0.5 ? `M${x - w / 2 - 30} ${y - hh + 8} L${x} ${peak} L${x + w / 2 + 30} ${y - hh + 8} Z` : `M${x - w / 2 - 30} ${y - hh + 8} L${x - w / 2 + 80} ${peak + 40} L${x + w / 2 - 80} ${peak + 40} L${x + w / 2 + 30} ${y - hh + 8} Z`;
  s += P(rd, tn.ol(roof, 6)) + P(rd, { fill: 'url(#shShingle)' });
  s += win(x - w / 2 + 50, y - hh + 44, 100, 86, o.lit && hash(i * 5.1) > 0.4) + win(x + w / 2 - 150, y - hh + 44, 100, 86, o.lit && hash(i * 6.3) > 0.55);
  if (two) s += win(x - w / 2 + 50, y - 180, 100, 86, o.lit && hash(i * 8.9) > 0.6) + R(x - w / 2, y - 230, w, 12, 0, tn.ol('#FFFFFF', 3));
  s += R(x + 24, y - 180, 80, 180, 6, tn.ol(door, 4.5)) + CI(x + 90, y - 90, 6, tn.ol('#FFC23A', 2)) + R(x + 8, y - 6, 112, 10, 3, tn.ol('#E8E2D4', 3));
  s += blob(dC(x - w / 2 + 44, y - 14, 30) + dC(x - 40, y - 12, 26) + dR(x - w / 2 + 12, y - 16, 130, 16), tn.c('#4FA85A'), 4, tn.line);
  return s;
}
// box DELIVERY TRUCK (origin = bottom centre under the wheels; ~620 x 340 at s 1, cab on the LEFT; flip to face right).
// o: label, col (box colour), cab, lights, flip, open (rear door up 0..1)
function deliveryTruck(x, y, s = 1, tn = tone(), o = {}) {
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const col = o.col || '#FFFFFF', cab = o.cab || '#E2533F';
  let v = E(0, 0, 300, 16, { fill: '#000', opacity: 0.18 });
  v += R(-130, -330, 440, 272, 10, O(col, 5)) + R(-120, -320, 420, 30, 6, FL(mix(col, '#000000', 0.06)));
  v += T(o.label || 'MEGA MART', 90, -210, 46, C('#E2533F'), OUTX(7, '#FFFFFF')) + TF(o.sub || 'FAST DELIVERY', 90, -160, 24, C('#3A4676'));
  v += P('M-130 -64 L-300 -64 L-300 -170 Q-296 -206 -262 -214 L-210 -250 Q-196 -260 -176 -260 L-130 -260 Z', O(cab, 5)) + P('M-202 -244 L-150 -244 L-150 -190 L-262 -190 Z', O(o.night ? '#26315A' : '#BFE2F6', 4)) + P('M-226 -234 L-248 -196', LN(5, '#FFFFFF', 0.5));
  v += R(-306, -96, 50, 26, 8, O('#C9CED8', 3.5)) + R(-296, -170, 24, 20, 6, O(o.lights ? '!#FFF4C0' : '#FFF8E0', 3)) + R(-130, -70, 440, 14, 3, FL('#3A3A4A'));
  if (o.open) v += R(300, -326, 14, 266 * (1 - b01(o.open)), 3, O('#D8D8E0', 3));
  for (const wx of [-220, 70, 220]) v += CI(wx, -36, 40, O('#2A2D38', 5)) + CI(wx, -36, 17, O('#C9CED8', 3.5));
  return G(v, `translate(${f(x)} ${f(y)}) scale(${f(o.flip ? -s : s)} ${f(s)})`);
}
// windowFrame(t, o): a full-frame overlay = the house wall seen from OUTSIDE with a big window in the middle. Draw it OVER
// any room set (e.g. luluRoom night empty, or the bedroom with Chase's rod) to get "seen through the window" shots.
// o: { which 'lulu'|'hero', time, cx, cy, w, h (the opening, default 960 540 900 620), rain, glassOp }
function windowFrame(t, o = {}) {
  const which = o.which || 'lulu', time = o.time || 'night';
  const tn = timeTone(time), C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const cx = o.cx ?? 960, cy = o.cy ?? 520, w = o.w ?? 900, h = o.h ?? 620;
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  let g = P(dR(-400, -400, 2720, 1880) + dR(x0, y0, w, h), { fill: C('#F4D58A'), 'fill-rule': 'evenodd' }) + P(dR(-400, -400, 2720, 1880) + dR(x0, y0, w, h), { fill: 'url(#shSiding)', 'fill-rule': 'evenodd' });
  g += P(dR(x0 - 40, y0 - 40, w + 80, h + 80) + dR(x0, y0, w, h), { fill: C('#FFFFFF'), 'fill-rule': 'evenodd', stroke: tn.line, 'stroke-width': 8 });
  g += R(cx - 9, y0, 18, h, 3, O('#FFFFFF', 5)) + R(x0, cy - 9, w, 18, 3, O('#FFFFFF', 5));
  g += P(`M${x0 + 40} ${y1 - 30} L${x0 + 160} ${y0 + 30} L${x0 + 210} ${y0 + 30} L${x0 + 90} ${y1 - 30} Z M${cx + 60} ${y1 - 30} L${cx + 160} ${y0 + 200}`, { fill: '#FFFFFF', opacity: o.glassOp ?? 0.1, stroke: '#FFFFFF', 'stroke-width': 0 });
  if (o.rain) { let rd = ''; for (let i = 0; i < 40; i++) { const x = x0 + 20 + (w - 40) * hash(i * 3.7), y = y0 + md(hash(i * 5.1) * h + t * 80 * (0.5 + hash(i)), h - 30); rd += dE(x, y, 4, 7); } g += P(rd, { fill: '#DFF0FF', opacity: 0.6 }); }
  if (which === 'lulu') g += P(`M${x0 - 60} ${y0 - 60} Q${x0 + 40} ${cy} ${x0 - 40} ${y1 + 40} L${x0 - 120} ${y1 + 40} L${x0 - 120} ${y0 - 60} Z M${x1 + 60} ${y0 - 60} Q${x1 - 40} ${cy} ${x1 + 40} ${y1 + 40} L${x1 + 120} ${y1 + 40} L${x1 + 120} ${y0 - 60} Z`, O('#FF9EC8', 5)) + P(dStar(x1 - 70, y0 + 60, 26), O('#FFE34A', 4));
  g += R(x0 - 70, y1 + 36, w + 140, 50, 10, O(which === 'hero' ? '#2BA59E' : '#FFFFFF', 5));
  if (which === 'hero') g += P(Array.from({ length: 10 }, (_, i) => dC(x0 - 40 + i * (w + 80) / 9, y1 + 30, 20)).join(''), O('#FF8FB0', 3.5));
  if (tn.night) g += R(-400, -400, 2720, 1880, 0, { fill: '#050820', opacity: 0.12 });
  return g;
}

// ================================================================= 5a. FRONT DOOR — the porch close (camera set)
// The teal door 27 under the porch roof (white fascia + plum shingles at the top), butter-yellow siding, two windows with
// teal shutters + flower boxes, the brass lantern, the doorbell, a bench + potted plants, the WELCOME-ISH doormat (the low
// camera spot where wet Scatolino knocks), the porch boards + 3 white steps down to the path; white posts at the porch
// corners. Over the door: the clean wall where the game's LOCK TIMER floats (SPOTS.frontDoor.lock). Right of the porch
// (pan x +600): the front yard + the street at k .78 with the delivery-truck spots.
// opts: { time 'day'|'evening'|'night'|'morning', door 0..1 (opens inward: the warm hall), wet (puddles, drips, wet boards,
//   darker sky), coins 0..1 (the porch floods), trucks 0..3, porchLight (default on evening / night), lockGlow 0..1, lockCol }
const FD = { base: 856, edge: 944, door: { x0: 770, x1: 1010, top: 250 }, lock: { x: 890, y: 150 }, mat: { x: 890, y: 884 }, corner: 1700, postL: 110, postR: 1640 };
function frontDoorLayers(t, cam = {}, o = {}) {
  cam = cam || {};
  const time = o.time || 'day', nite = time === 'night', eve = time === 'evening', morn = time === 'morning', dark = nite || eve;
  const wet = !!o.wet;
  const tn = timeTone(time, wet && !nite ? { sad: 0.2 } : {});
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const Dd = FD.door, doorK = b01(o.door), porchOn = o.porchLight === undefined ? dark : !!o.porchLight;
  // ---- bg (k .78): sky, the yard, the street + trucks
  const vb = vis(cam, 0.78);
  let bg = R(vb.x0 - 200, vb.y0 - 300, vb.x1 - vb.x0 + 400, vb.y1 - vb.y0 + 600, 0, { fill: `url(#${wet && !nite ? 'shSkyEve' : SKY[time] || 'shSkyDay'})` });
  if (wet && !nite) bg += R(vb.x0 - 200, vb.y0 - 300, vb.x1 - vb.x0 + 400, vb.y1 - vb.y0 + 600, 0, { fill: '#6A7498', opacity: 0.6 });
  if (nite) bg += R(vb.x0 - 200, vb.y0 - 300, vb.x1 - vb.x0 + 400, 900, 0, { fill: 'url(#shStars)' });
  bg += nbHouse(2500, 640, 3, tn, { lit: dark, night: nite }) + nbHouse(3250, 640, 1, tn, { lit: dark, night: nite });
  bg += R(1600, 640, 2600, 400, 0, FL('#6CC85E')) + R(1600, 640, 2600, 400, 0, { fill: 'url(#shLawn)' });
  bg += R(1600, 760, 2600, 60, 0, FL('#EAE3D6')) + R(1600, 820, 2600, 400, 0, FL(dark ? '#4E5070' : '#7C8096')) + P(`M1600 760 H4200 M1600 820 H4200`, LN(4, LINE, 0.5)) + P('M1600 940 H4200', { fill: 'none', stroke: C('#FFE6A0'), 'stroke-width': 8, 'stroke-dasharray': '60 50' });
  bg += streetLamp(2160, 770, tn, dark, 0.9);
  const nT = Math.round(clamp(+o.trucks || 0, 0, 3));
  const truckCols = [['#FFFFFF', '#E2533F', 'MEGA MART'], ['#3A8AC8', '#FFD23A', 'TV WORLD'], ['#FFD23A', '#5E4C92', 'SPA KING']];
  for (let i = nT - 1; i >= 0; i--) bg += deliveryTruck(2000 + i * 560, 900, 0.62, tn, { col: truckCols[i][0], cab: truckCols[i][1], label: truckCols[i][2], sub: i === 2 ? 'HOT TUBS' : 'DELIVERY', night: nite, lights: dark });
  // ---- mid (k 1): the facade
  let m = '';
  const holeD = doorK > 0.01 ? dR(Dd.x0, Dd.top, Dd.x1 - Dd.x0, FD.base - Dd.top) : '';
  m += P(dR(-1000, -900, FD.corner + 1000, FD.base + 900) + holeD, { fill: C('#F4D58A'), 'fill-rule': 'evenodd' }) + P(dR(-1000, -900, FD.corner + 1000, FD.base + 900) + holeD, { fill: 'url(#shSiding)', 'fill-rule': 'evenodd' });
  m += R(FD.corner - 30, -900, 40, FD.base + 900, 3, O('#FFFFFF', 5));
  // the door (or the warm hall behind it)
  {
    m += R(Dd.x0 - 34, Dd.top - 34, Dd.x1 - Dd.x0 + 68, FD.base - Dd.top + 34, 6, O('#FFFFFF', 6)) + R(Dd.x0 - 46, Dd.top - 52, Dd.x1 - Dd.x0 + 92, 26, 6, O('#FFFFFF', 5));
    if (doorK > 0.01) {
      let hall = R(Dd.x0, Dd.top, Dd.x1 - Dd.x0, FD.base - Dd.top, 0, FL('#B9D6A8')) + R(Dd.x0, Dd.top, Dd.x1 - Dd.x0, FD.base - Dd.top, 0, { fill: 'url(#shVine)' }) + R(Dd.x0, FD.base - 30, Dd.x1 - Dd.x0, 30, 0, FL('#C98A52'));
      hall += P(`M${Dd.x0 + 40} ${FD.base - 30} L${Dd.x1 - 30} ${Dd.top + 160}`, LN(14)) + P(`M${Dd.x0 + 40} ${FD.base - 30} L${Dd.x1 - 30} ${Dd.top + 160}`, LN(8, '#A0683E')) + R(Dd.x0, Dd.top, Dd.x1 - Dd.x0, FD.base - Dd.top, 0, { fill: '#FFD890', opacity: dark ? 0.3 : 0.15 });
      m += hall;
      const dw = (Dd.x1 - Dd.x0) * (1 - doorK * 0.84);
      m += R(Dd.x0, Dd.top - 4, dw, FD.base - Dd.top + 10, 6, O('#2BA59E', 5)) + R(Dd.x0 + dw - 10, Dd.top, 8, FD.base - Dd.top, 2, FL('#1E7E78'));
    } else {
      m += R(Dd.x0, Dd.top, Dd.x1 - Dd.x0, FD.base - Dd.top, 6, O('#2BA59E', 6));
      m += P(dRR(Dd.x0 + 30, Dd.top + 170, Dd.x1 - Dd.x0 - 60, 150, 10) + dRR(Dd.x0 + 30, Dd.top + 350, Dd.x1 - Dd.x0 - 60, 200, 10), { fill: 'none', stroke: C('#1E7E78'), 'stroke-width': 6 });
      m += CI((Dd.x0 + Dd.x1) / 2, Dd.top + 90, 50, O('#FFFFFF', 5)) + CI((Dd.x0 + Dd.x1) / 2, Dd.top + 90, 38, O(dark ? '!#FFE6B0' : nite ? '#26315A' : '#BFE2F6', 4)) + P(`M${(Dd.x0 + Dd.x1) / 2 - 38} ${Dd.top + 90} H${(Dd.x0 + Dd.x1) / 2 + 38} M${(Dd.x0 + Dd.x1) / 2} ${Dd.top + 52} V${Dd.top + 128}`, LN(5, '#FFFFFF'));
      m += R(Dd.x1 - 50, Dd.top + 330, 20, 70, 8, O('#D8A83A', 3.5)) + CI(Dd.x1 - 40, Dd.top + 382, 11, O('#FFD23A', 3)) + R((Dd.x0 + Dd.x1) / 2 - 40, Dd.top + 470, 80, 18, 6, O('#D8A83A', 3)) + P(`M${(Dd.x0 + Dd.x1) / 2 - 30} ${Dd.top + 479} H${(Dd.x0 + Dd.x1) / 2 + 30}`, LN(3, '#7A5A1A'));
      // a wreath of little coins? no — a heart-shaped name sign
      m += G(R(-60, -22, 120, 44, 10, O('#FFFFFF', 3.5)) + TF('HOME', 0, 10, 26, C('#5E4C92')) + P(dHeart(46, -4, 7), FL('#FF7AB8')), `translate(${(Dd.x0 + Dd.x1) / 2} ${Dd.top + 230})`);
    }
  }
  // house number, lantern, doorbell, mailbox slot
  m += G(R(-40, -28, 80, 56, 8, O('#FFFFFF', 4)) + T('27', 0, 16, 40, C('#5E4C92')), `translate(${Dd.x0 - 92} 250)`);
  m += G(P('M-10 -60 h20 v14 h-20 Z', O('#2A2D38', 3)) + P('M-28 -46 L28 -46 L22 30 L-22 30 Z', O('#2A2D38', 4)) + R(-16, -38, 32, 60, 4, O(porchOn ? '!#FFE28A' : '#F2E2B8', 3)) + P('M-28 30 L0 44 L28 30', O('#2A2D38', 3.5)), `translate(${Dd.x1 + 100} 430)`);
  m += G(R(-20, -30, 40, 60, 8, O('#FFFFFF', 3.5)) + CI(0, 0, 11, O('#FFD23A', 3)), `translate(${Dd.x1 + 80} 610)`);
  // two windows with teal shutters + flower boxes
  const fWin = (x0, x1, y0, y1) => {
    const w = x1 - x0, hh = y1 - y0;
    let g = R(x0 - 70, y0 - 6, 56, hh + 12, 5, O('#2BA59E', 4.5)) + R(x1 + 14, y0 - 6, 56, hh + 12, 5, O('#2BA59E', 4.5));
    let sl = '';
    for (let i = 1; i < 8; i++) sl += `M${x0 - 62} ${y0 + i * hh / 8} h40 M${x1 + 22} ${y0 + i * hh / 8} h40 `;
    g += P(sl, LN(3.5, '#1E7E78')) + R(x0 - 16, y0 - 16, w + 32, hh + 32, 6, O('#FFFFFF', 5)) + R(x0, y0, w, hh, 3, O(dark ? '!#FFD27A' : nite ? '#26315A' : '#BFE2F6', 4));
    if (dark) g += P(`M${x0 + 20} ${y1} L${x0 + 20} ${y0 + 160} Q${x0 + 70} ${y0 + 130} ${x0 + 110} ${y0 + 160} L${x0 + 110} ${y1} Z`, FL('!#E0A050'));
    g += P(`M${(x0 + x1) / 2} ${y0} V${y1} M${x0} ${(y0 + y1) / 2} H${x1}`, LN(8, '#FFFFFF')) + (dark ? '' : P(`M${x0 + 20} ${y1 - 20} L${x0 + 90} ${y0 + 20} M${x0 + 50} ${y1 - 20} L${x0 + 110} ${y0 + 60}`, LN(9, '#FFFFFF', 0.45)));
    g += R(x0 - 30, y1 + 14, w + 60, 40, 8, O('#8A5634', 4)) + P(Array.from({ length: 8 }, (_, i) => dC(x0 - 10 + i * (w + 20) / 7, y1 + 12 - (i % 2) * 6, 18)).join(''), O(['#FF8FB0'][0], 3)) + P(Array.from({ length: 4 }, (_, i) => dC(x0 + 20 + i * (w - 40) / 3, y1 + 22, 9)).join(''), FL('#5DB55A'));
    return g;
  };
  m += fWin(240, 560, 330, 700) + fWin(1230, 1530, 330, 700);
  // porch ceiling fascia (top) + the plum roof edge above it
  m += R(-1000, -300, FD.corner + 1100, 300, 0, FL('#F4F0E6')) + P(Array.from({ length: 40 }, (_, i) => `M${-1000 + i * 70} -300 V0`).join(' '), LN(3, '#D8D0BE')) + R(-1000, -40, FD.corner + 1100, 90, 4, O('#FFFFFF', 6)) + P(`M-1000 -60 H${FD.corner + 100}`, LN(14, '#5E4C92')) + R(-1000, -96, FD.corner + 1100, 36, 0, FL('#5E4C92')) + R(-1000, -96, FD.corner + 1100, 36, 0, { fill: 'url(#shShingle)' });
  if (porchOn) m += E(Dd.x0 - 120, 40, 40, 10, O('!#FFF2C0', 3));
  // the porch floor + steps + yard below
  {
    m += R(-1000, FD.base, FD.corner + 1000, FD.edge - FD.base, 0, FL('#A9B4C8')) + R(-1000, FD.base, FD.corner + 1000, FD.edge - FD.base, 0, { fill: 'url(#shPorch)' }) + R(-1000, FD.base - 10, FD.corner + 1000, 12, 0, O('#FFFFFF', 3.5));
    m += R(-1000, FD.edge, FD.corner + 1000, 40, 0, O('#FFFFFF', 4)) + R(-1000, FD.edge + 40, FD.corner + 1100, 500, 0, FL('#5DAF5A')) + R(-1000, FD.edge + 40, FD.corner + 1100, 500, 0, { fill: 'url(#shLawn)' });
    // steps
    const sx0 = 700, sx1 = 1080;
    for (let i = 0; i < 3; i++) m += R(sx0 - i * 30, FD.edge + 40 + i * 44, sx1 - sx0 + i * 60, 44, 4, O('#FFFFFF', 4)) + R(sx0 - i * 30, FD.edge + 40 + i * 44, sx1 - sx0 + i * 60, 12, 3, FL('#E8E2D4'));
    // bushes under the porch edge
    const bu = Array.from({ length: 10 }, (_, i) => dC(-300 + i * 90, FD.edge + 70, 46)).join('') + Array.from({ length: 6 }, (_, i) => dC(1160 + i * 90, FD.edge + 70, 46)).join('');
    m += blob(bu, C('#4FA85A'), 5, tn.line) + P(dC(-200, FD.edge + 54, 8) + dC(60, FD.edge + 60, 8) + dC(400, FD.edge + 56, 8) + dC(1250, FD.edge + 60, 8) + dC(1500, FD.edge + 54, 8), FL('#FF8FC0'));
  }
  // the bench + potted plants + boots (left), the WELCOME-ISH mat
  m += G(R(-150, -100, 300, 20, 6, O('#8A5634', 4)) + R(-150, -170, 300, 18, 6, O('#8A5634', 4)) + R(-150, -140, 300, 18, 6, O('#8A5634', 4)) + R(-136, -80, 18, 80, 4, O('#6A4428', 3.5)) + R(118, -80, 18, 80, 4, O('#6A4428', 3.5)) + R(-50, -124, 90, 24, 10, O('#FF9EC8', 3.5)), `translate(420 ${FD.base + 20})`);
  m += G(P('M-34 0 L-42 -70 L42 -70 L34 0 Z', O('#E8764A', 4)) + blob(dC(0, -110, 40) + dC(-34, -90, 30) + dC(34, -90, 30), C('#4FA85A'), 4, tn.line) + P(dC(-14, -116, 8) + dC(16, -100, 8), FL('#FFD23A')), `translate(640 ${FD.base + 30})`);
  m += G(P('M-30 0 L-36 -56 L36 -56 L30 0 Z', O('#7AB8F0', 4)) + P('M0 -56 V-120 M0 -90 q-30 -10 -36 -30 M0 -100 q26 -8 32 -28', LN(6, '#3E8A4A')), `translate(1160 ${FD.base + 30})`);
  m += G(R(-22, -48, 30, 48, 8, O('#FFD23A', 3)) + R(10, -44, 30, 44, 8, O('#FFD23A', 3)), `translate(240 ${FD.base + 30})`);
  {
    const M = FD.mat;
    m += P(`M${M.x - 160} ${M.y + 20} L${M.x - 140} ${M.y - 22} L${M.x + 140} ${M.y - 22} L${M.x + 160} ${M.y + 20} Z`, O('#C8955A', 4)) + P(`M${M.x - 140} ${M.y + 12} L${M.x - 126} ${M.y - 14} L${M.x + 126} ${M.y - 14} L${M.x + 140} ${M.y + 12} Z`, { fill: 'none', stroke: C('#8A5634'), 'stroke-width': 4, 'stroke-dasharray': '10 6' });
    m += TF('WELCOME-ISH', M.x, M.y + 9, 30, C('#6A3E1E'));
  }
  // porch posts
  for (const px of [FD.postL, FD.postR]) m += R(px - 26, 20, 52, FD.edge - 20, 6, O('#FFFFFF', 5)) + R(px - 34, FD.edge - 30, 68, 30, 5, O('#FFFFFF', 4)) + R(px - 34, 40, 68, 24, 5, O('#FFFFFF', 4)) + P(`M${px - 12} 70 V${FD.edge - 34}`, LN(4, '#E8E2D4'));
  // wet: puddles + darker boards
  if (wet) m += R(-1000, FD.base, FD.corner + 1000, FD.edge - FD.base, 0, { fill: '#1A2A4A', opacity: 0.18 }) + P(dE(1180, 910, 80, 12) + dE(520, 900, 60, 10) + dE(980, 930, 50, 8), { fill: C('#A8C8F0'), opacity: 0.6 });
  // coins on the porch
  const cf = coinFloor(b01(o.coins), { base: FD.base, floor: 925, t, tn, seed: 13, x0: -1000, x1: FD.corner + 100, depth: o.coinsDepth ?? 70 });
  m += cf.back;
  // ---- fg: '' (coins front go on top)
  let fg = cf.front;
  // ---- light
  let light = '';
  const lv = vis(cam, 0);
  const wash = (col, op) => V(cam, R(lv.x0 - 300, lv.y0 - 300, lv.x1 - lv.x0 + 600, lv.y1 - lv.y0 + 600, 0, { fill: col, opacity: op }), 0);
  if (porchOn) light += V(cam, glow(Dd.x1 + 100, 430, 220, 'warm', 0.85) + pool(Dd.x1 + 40, FD.base + 40, 520, 70, '#FFD58A', 0.14, 3) + glow(Dd.x0 - 120, 60, 160, 'warm', 0.6), 1);
  if (doorK > 0.01) light += V(cam, pool((Dd.x0 + Dd.x1) / 2, FD.base + 40, 260, 50, '#FFD890', 0.25 * doorK, 3), 1);
  const lg_ = b01(o.lockGlow);
  if (lg_ > 0.01) light += V(cam, glow(FD.lock.x, FD.lock.y, 240, o.lockCol === 'red' ? 'red' : 'green', 0.55 * lg_), 1);
  if (nite) light += wash('#060A26', 0.16);
  else if (eve) light += wash('#FF6A7A', 0.06);
  else if (morn) light += wash('#FFB060', 0.05);
  if (wet) {
    let dr = '';
    for (let i = 0; i < 26; i++) { const x = -200 + i * 80 + 30 * hash(i), y = 60 + md(t * 900 + hash(i * 3.3) * 1000, 900); dr += `M${f(x)} ${f(y)} l-3 26 `; }
    light += V(cam, P(dr, { fill: 'none', stroke: '#CFE4FF', 'stroke-width': 4, opacity: 0.5, 'stroke-linecap': 'round' }), 1) + wash('#2A3A6A', nite ? 0.06 : 0.12);
  }
  return layersOf(V(cam, bg, 0.78), V(cam, m, 1), V(cam, fg, 1), light);
}
const frontDoor = (t = 0, cam = {}, o = {}) => String(frontDoorLayers(t, cam, o));
frontDoor.layers = frontDoorLayers;

// ================================================================= 5b. HOUSE EXTERIOR — the whole house on the street (camera set)
// THE HOUSE big at x 960 (s .8, lawn line 790): YOUR window upper right (the belt comes out of it, runs down the lawn to the
// street and away to the right), Lulu's window upper left, the porch + teal door, the chimney + antenna on the plum roof
// (the ROOF spot on the ridge between them: YOU in pyjamas in the cold open / SC08). The lawn with a round tree, the
// mailbox, the path, the hedge; the sidewalk (stand 930) + the road; neighbour houses left / right (k 1, they make room
// when dragonCoil > 0), back roofs + trees (k .5), the far town skyline (k .2: City Hall dome, water tower, the power
// plant), sky (k 0), moon / sun (k .03), clouds (k .06), birds (k .7).
// opts: { time 'night'|'day'|'evening'|'morning'|'storm' (default night), coins 0..1 (piles on the lawn -> a river of gold
//   down the street), roofHole 0..1, dragonCoil 0..1 (room + stress for the dragon: neighbours fade out, the house creaks,
//   shingles pop; coil the dragon on SPOTS.houseExterior.coil), heroWindow 'off'|'lit'|'screen'|'rainbow'|'red' (default:
//   night 'screen'), luluWindow 'off'|'lit'|'night', belt (default false: draw the belt yourself on SPOTS..beltPath; true
//   just opens the window), trucks 0..3, stars, smoke, birds }
const EXH = { base: 790, s: 0.72, house: 960, walk: { y0: 880, y1: 960 }, stand: 930, road: 975 };
const exAt = (p) => ({ x: +f(EXH.house + p.x * EXH.s), y: +f(EXH.base + p.y * EXH.s) });
function skyline(x0, x1, base, tn, lit, t = 0) {
  let g = '';
  for (let x = Math.floor(x0 / 900) * 900; x < x1; x += 900) {
    const i = Math.round(x / 900);
    // a block of buildings, City Hall dome every 3rd block, a water tower, the power plant
    for (let j = 0; j < 4; j++) { const bx = x + j * 200 + 40 * hash(i * 3 + j), bw = 120 + 60 * hash(i + j * 7), bh = 140 + 200 * hash(i * 5 + j * 2); g += R(bx, base - bh, bw, bh, 4, tn.ol(mix('#7A86B8', '#5A6498', hash(j + i)), 3)); if (lit) for (let k = 0; k < 4; k++) if (hash(i * 9 + j * 3 + k) > 0.45) g += R(bx + 18 + (k % 2) * 50, base - bh + 24 + Math.floor(k / 2) * 50, 22, 26, 2, { fill: '#FFD27A', opacity: 0.85 }); }
    if (md(i, 3) === 0) g += R(x + 300, base - 230, 220, 230, 4, tn.ol('#8A94C8', 3.5)) + P(`M${x + 320} ${base - 230} Q${x + 410} ${base - 360} ${x + 500} ${base - 230} Z`, tn.ol('#A8B0D8', 3.5)) + P(`M${x + 410} ${base - 340} V${base - 390}`, tn.ln(5));
    if (md(i, 3) === 1) g += R(x + 520, base - 160, 12, 160, 2, tn.fl('#5A6498')) + R(x + 600, base - 160, 12, 160, 2, tn.fl('#5A6498')) + P(`M${x + 496} ${base - 200} L${x + 496} ${base - 160} Q${x + 566} ${base - 140} ${x + 636} ${base - 160} L${x + 636} ${base - 200} Z`, tn.ol('#7A86B8', 3.5)) + P(`M${x + 490} ${base - 198} L${x + 566} ${base - 250} L${x + 642} ${base - 198} Z`, tn.ol('#8A94C8', 3.5));
    if (md(i, 3) === 2) g += R(x + 120, base - 300, 50, 300, 4, tn.ol('#6A74A8', 3)) + R(x + 200, base - 260, 50, 260, 4, tn.ol('#6A74A8', 3)) + R(x + 80, base - 140, 260, 140, 4, tn.ol('#7A86B8', 3)) + CI(x + 145, base - 300, 6, { fill: lit ? '#FF4A4A' : '#9A4A4A' });
  }
  return g;
}
function houseExteriorLayers(t, cam = {}, o = {}) {
  cam = cam || {};
  const time = o.time || 'night', storm = time === 'storm', nite = time === 'night' || storm, eve = time === 'evening', morn = time === 'morning';
  const dark = nite || eve;
  const tn = timeTone(time, nite ? (storm ? { storm: 0.62 } : { night: 0.62 }) : {});
  const C = tn.c, O = tn.ol, LN = tn.ln, FL = tn.fl;
  const coil = b01(o.dragonCoil), coins = b01(o.coins), rh = b01(o.roofHole);
  const heroWin = o.heroWindow || (storm ? 'red' : nite ? 'screen' : eve ? 'lit' : 'off');
  // ---- sky (k 0), sun/moon (k .03), clouds (k .06)
  const v0 = vis(cam, 0);
  let sky = R(v0.x0 - 200, v0.y0 - 200, v0.x1 - v0.x0 + 400, v0.y1 - v0.y0 + 400, 0, { fill: `url(#${SKY[time] || 'shSkyNight'})` });
  if (nite && o.stars !== false) sky += R(v0.x0 - 200, v0.y0 - 200, v0.x1 - v0.x0 + 400, 900 - v0.y0, 0, { fill: 'url(#shStars)', opacity: storm ? 0.5 : 1 });
  const sunP = nite ? [1560, 170] : eve ? [1640, 520] : morn ? [320, 420] : [1540, 150];
  const sun = nite ? glow(sunP[0], sunP[1], 170, 'moon', 0.9) + CI(sunP[0], sunP[1], 48, { fill: '#FFF4C8', stroke: '#E8D490', 'stroke-width': 5 }) + CI(sunP[0] - 14, sunP[1] - 10, 9, { fill: '#F0E2A8' }) + CI(sunP[0] + 14, sunP[1] + 14, 6, { fill: '#F0E2A8' })
    : glow(sunP[0], sunP[1], 220, 'warm', 0.9) + CI(sunP[0], sunP[1], 60, { fill: eve ? '#FFD08A' : '#FFE45C', stroke: '#FFB42E', 'stroke-width': 7 });
  const vc = vis(cam, 0.06);
  let cl = '';
  for (let i = Math.floor((vc.x0 - 500) / 700); i * 700 < vc.x1 + 500; i++) {
    const x = i * 700 + md(hash(i * 2.7) * 400 + t * (5 + 5 * hash(i)), 700), y = 90 + 170 * hash(i * 9.3), s = 0.5 + 0.4 * hash(i * 5.5);
    cl += shCloud(x, y, s, tn, storm ? '#4A2A72' : nite ? '#34406E' : eve ? '#FFD6E6' : '#FFFFFF', storm ? '#3A1E5A' : nite ? '#26305A' : eve ? '#F2A0C0' : morn ? '#FFE2CC' : '#DCEBFA');
  }
  // ---- the far town (k .2) + hills
  const vh = vis(cam, 0.2);
  let far = R(vh.x0 - 300, 600, vh.x1 - vh.x0 + 600, 700, 0, FL(eve ? '#9A86B8' : nite ? '#3A4478' : '#A6D8A4'));
  far += skyline(vh.x0 - 300, vh.x1 + 300, 620, tn, dark, t);
  // ---- back row (k .5)
  const vb = vis(cam, 0.5);
  let back = R(vb.x0 - 300, 640, vb.x1 - vb.x0 + 600, 900, 0, FL(eve ? '#7EA060' : '#86C874'));
  for (let i = Math.floor((vb.x0 - 500) / 620); i * 620 < vb.x1 + 500; i++) {
    const x = i * 620 + 120 * hash(i * 3.7), pal = NB_PAL[md(i * 3, NB_PAL.length)];
    const hz = (c) => mix(c, eve ? '#E8B0C8' : nite ? '#4A5A90' : '#CFE8FF', 0.4);
    back += R(x - 160, 520, 320, 140, 4, O(hz(pal[0]), 4)) + P(`M${x - 186} 528 L${x} 420 L${x + 186} 528 Z`, O(hz(pal[1]), 4)) + R(x - 104, 556, 52, 44, 4, O(dark && hash(i * 2.2) > 0.5 ? '!#FFD27A' : hz('#BFE2F6'), 3)) + R(x + 52, 556, 52, 44, 4, O(dark && hash(i * 4.4) > 0.7 ? '!#FFD27A' : hz('#BFE2F6'), 3));
    if (hash(i * 4.9) > 0.3) back += roundTree(x + 310, 700, 0.5, tn, { col: hz('#4FAE5A'), hi: hz('#86D477'), dark: hz('#3A8C48'), sway: Math.sin(t * 0.8 + i) * 1.1 });
  }
  let fly = '';
  if (o.birds === undefined ? !dark : o.birds) for (let i = 0; i < 4; i++) {
    const u = md(t * 0.03 + i * 0.09, 1), x = -400 + u * 3200 + i * 60 + (cam.x || 0) * 0.7, y = 220 + i * 26 + Math.sin(t * 1.3 + i) * 12;
    fly += shBird(x, y, 0.7, tn, { flap: md(t * 4.4 + i * 0.37, 1) });
  }
  // ---- the plane (k 1)
  const v1 = vis(cam, 1);
  const X0 = v1.x0 - 400, X1 = v1.x1 + 400;
  let m = R(X0, 640, X1 - X0, EXH.walk.y0 - 640, 0, FL('#6CC85E')) + R(X0, 640, X1 - X0, EXH.walk.y0 - 640, 0, { fill: 'url(#shLawn)' });
  const nbK = 1 - sm(0.05, 0.4, coil);
  for (const [hx_, i] of [[-120, 2], [2080, 0], [-860, 4], [2860, 5], [-1600, 1], [3640, 3]]) {
    if (!(hx_ + 450 > X0 && hx_ - 450 < X1)) continue;
    const near = hx_ > -300 && hx_ < 2300;
    if (near && nbK < 0.02) continue;
    const g = nbHouse(hx_, EXH.base - 30, i, tn, { lit: dark, night: nite });
    m += near && nbK < 1 ? G(g, `translate(${f((hx_ < 960 ? -1 : 1) * 500 * (1 - nbK))} 0)`, { opacity: f(nbK) }) : g;
  }
  // path + the house + mailbox + the round tree + hedge
  m += P(dE(830, 812, 52, 11) + dE(820, 846, 58, 12) + dE(812, 874, 62, 10), O('#E8E2D4', 3.5));
  m += heroHouse(EXH.house, EXH.base, EXH.s, tn, { t, night: nite, dark, heroWin, luluWin: o.luluWindow, roofHole: rh, smoke: o.smoke, stress: coil, open: !!o.belt || heroWin !== 'off', porch: dark });
  m += G(R(-7, -150, 14, 150, 3, O('#8A5634', 4)) + R(-44, -204, 88, 58, 16, O('#2BA59E', 4.5)) + R(38, -216, 7, 40, 2, O('#E2533F', 2.5)) + R(38, -216, 22, 14, 2, O('#E2533F', 2.5)) + TF('27', 0, -168, 18, C('#FFFFFF')), `translate(600 ${EXH.walk.y0 - 4})`);
  m += roundTree(330, EXH.base + 60, 0.9, tn, { col: '#56B65A', fruit: !nite, sway: Math.sin(t * 0.7) * 1.2 + (coil > 0 ? Math.sin(t * 9) * 2 * coil : 0) });
  {
    let hd = '';
    for (let x = Math.floor(X0 / 60) * 60; x < X1; x += 60) { if (x > 760 && x < 900) continue; hd += dC(x + 30, EXH.walk.y0 - 26, 30) + dR(x, EXH.walk.y0 - 26, 60, 26); }
    m += blob(hd, C('#4FA85A'), 4, tn.line);
    m += R(X0, EXH.walk.y0, X1 - X0, EXH.walk.y1 - EXH.walk.y0, 0, FL('#EAE3D6')) + R(X0, EXH.walk.y1, X1 - X0, EXH.road - EXH.walk.y1, 0, FL('#C2BBAE')) + R(X0, EXH.road, X1 - X0, 1500 - EXH.road, 0, FL(dark ? '#4E5070' : '#7C8096')) + R(X0, EXH.road, X1 - X0, 1500 - EXH.road, 0, { fill: 'url(#shRoad)' });
    let jn = '';
    for (let x = Math.floor(X0 / 150) * 150; x < X1; x += 150) jn += `M${x} ${EXH.walk.y0} L${x - 20} ${EXH.walk.y1} `;
    m += P(jn, LN(3, '#CFC6B6')) + P(`M${f(X0)} ${EXH.walk.y0} H${f(X1)} M${f(X0)} ${EXH.walk.y1} H${f(X1)} M${f(X0)} ${EXH.road} H${f(X1)}`, LN(4, LINE, 0.55)) + P(`M${f(X0)} 1120 H${f(X1)}`, { fill: 'none', stroke: C('#FFE6A0'), 'stroke-width': 9, 'stroke-dasharray': '70 60' });
  }
  // delivery trucks at the curb (right of the house)
  const nT = Math.round(clamp(+o.trucks || 0, 0, 3));
  const truckCols = [['#FFFFFF', '#E2533F', 'MEGA MART', 'DELIVERY'], ['#3A8AC8', '#FFD23A', 'TV WORLD', 'DELIVERY'], ['#FFD23A', '#5E4C92', 'SPA KING', 'HOT TUBS']];
  for (let i = nT - 1; i >= 0; i--) m += deliveryTruck(1560 + i * 520, 1060, 0.62, tn, { col: truckCols[i][0], cab: truckCols[i][1], label: truckCols[i][2], sub: truckCols[i][3], night: nite, lights: dark });
  // street lamps
  let lampGlow = '';
  for (let i = Math.floor((X0 - 100) / 1800) - 1; 160 + i * 1800 < X1 + 200; i++) { const lx = 160 + i * 1800; if (lx < X0 - 100) continue; m += streetLamp(lx, EXH.walk.y0 + 10, tn, dark); if (dark) lampGlow += glow(lx + 40, EXH.walk.y0 - 386, 200, 'warm', 0.8) + P(dP([[lx + 26, EXH.walk.y0 - 410], [lx + 54, EXH.walk.y0 - 410], [lx + 160, EXH.walk.y1], [lx - 70, EXH.walk.y1]]), { fill: 'url(#shBeamSun)', opacity: 0.24 }); }
  // coins: lawn heaps + a river of gold down the street
  if (coins > 0.01) {
    let cg = '';
    const heaps = [[560, EXH.base + 70, 220, 70], [1340, EXH.base + 60, 260, 90], [1780, EXH.base + 70, 200, 60], [140, EXH.base + 70, 200, 60], [1100, EXH.walk.y0 + 10, 300, 70]];
    heaps.forEach(([hx_, hy, w, h], i) => { const k = sm(i * 0.08, 0.3 + i * 0.08, coins); if (k > 0.01) cg += coinHeap(hx_, hy, w * (0.5 + 0.5 * k), h * k, tn, { seed: i + 3 }); });
    const rv = sm(0.35, 1, coins);
    if (rv > 0.01) {
      const top = lerp(1060, EXH.walk.y1 - 10, rv);
      let d = `M${f(X0)} ${f(top + 10)}`;
      for (let x = Math.floor(X0 / 80) * 80; x < X1; x += 80) d += ` Q${x + 40} ${f(top - 10 - 8 * hash(Math.round(x / 80)))} ${x + 80} ${f(top + 6 * hash(Math.round(x / 80) * 3))}`;
      d += ` L${f(X1)} 1600 L${f(X0)} 1600 Z`;
      cg += P(d, gol(tn, '#E8AE2C', 5)) + P(d, { fill: 'url(#shCoinSea)' });
      let fl = '';
      for (let i = 0; i < 18; i++) { const u = md(hash(i * 3.1) + t * 0.08 * (0.6 + hash(i)), 1), x = lerp(X0, X1, u), y = lerp(top + 30, 1180, hash(i * 7.7)); fl += `M${f(x)} ${f(y)} q30 -8 60 0 `; }
      cg += P(fl, gln(tn, 5, '#FFF4C0', 0.8));
    }
    m += cg;
  }
  // ---- fg (k 1.25): flowers peeking at the bottom edge
  const vf = vis(cam, 1.25);
  let fg = '';
  for (let i = Math.floor((vf.x0 - 300) / 1500); i * 1500 < vf.x1 + 300; i++) { const x = i * 1500 + 300 * hash(i * 4.3); fg += blob(dC(x, 1150, 70) + dC(x + 80, 1170, 60) + dC(x - 80, 1170, 56), C('#3E9446'), 5, tn.line) + P(dC(x - 30, 1110, 12) + dC(x + 40, 1120, 12) + dC(x + 100, 1140, 10), O('#FF8FC0', 3)); }
  // ---- light
  let light = '';
  const lv0 = vis(cam, 0);
  const wash = (col, op) => V(cam, R(lv0.x0 - 300, lv0.y0 - 300, lv0.x1 - lv0.x0 + 600, lv0.y1 - lv0.y0 + 600, 0, { fill: col, opacity: op }), 0);
  if (dark) light += V(cam, lampGlow, 1);
  const hw = exAt(HOUSE.heroWin);
  if (heroWin === 'screen') light += V(cam, glow(hw.x, hw.y, 220, 'blue', 0.7) + glow(hw.x, hw.y, 100, 'cyan', 0.4), 1);
  else if (heroWin === 'rainbow') light += V(cam, glow(hw.x, hw.y, 260, ['pink', 'gold', 'green', 'cyan', 'purple'][Math.floor(md(t * 1.2, 5))], 0.8), 1);
  else if (heroWin === 'red') light += V(cam, glow(hw.x, hw.y, 280, 'red', 0.7 + 0.3 * Math.sin(t * 9)), 1);
  else if (heroWin === 'lit') light += V(cam, glow(hw.x, hw.y, 170, 'warm', 0.7), 1);
  if (o.luluWindow === 'night') { const lw = exAt(HOUSE.luluWin); light += V(cam, glow(lw.x, lw.y, 150, 'pink', 0.6), 1); }
  if (dark) { const dp = exAt({ x: HOUSE.door.x + 92, y: -210 }); light += V(cam, glow(dp.x, dp.y, 110, 'warm', 0.8), 1); }
  if (rh > 0.05 && (heroWin !== 'off')) { const rp = exAt({ x: -30, y: HOUSE.ridge + 110 }); light += V(cam, glow(rp.x, rp.y, 260 * rh, heroWin === 'red' ? 'red' : 'purple', 0.7), 1); }
  if (coins > 0.3) light += V(cam, pool(1000, 1080, 1400, 120, '#FFD84A', 0.1 * coins, 3), 1);
  if (storm) light += wash('#2A0A40', 0.14) + (o.alert ? wash('#FF2030', 0.1 * (0.5 + 0.5 * Math.sin(t * 9))) : '');
  else if (nite) light += wash('#060A26', 0.12);
  else if (morn) light += wash('#FFB060', 0.06);
  else if (eve) light += wash('#FF6A9A', 0.06);
  return layersOf(V(cam, sky, 0) + V(cam, sun, 0.03) + V(cam, cl, 0.06) + V(cam, far, 0.2) + V(cam, back, 0.5) + V(cam, fly, 0.7), V(cam, m, 1), V(cam, fg, 1.25), light);
}
const houseExterior = (t = 0, cam = {}, o = {}) => String(houseExteriorLayers(t, cam, o));
houseExterior.layers = houseExteriorLayers;
// @@END@@

// ================================================================= floor lines + anchors
// Room sets: anchors in world px (= screen px at cam rest). Camera sets: anchors carry k (draw with K.view(cam, svg, a.k)).
const FROG = { legL: 90, legR: 90, kneeL: 90, kneeR: 90 };
const TUCK = { legL: -60, legR: -60, kneeL: 60, kneeR: 60 };
const coinLineAt = (k, floor = 990, depth = 96) => +f(floor - sm(0.15, 1, b01(k)) * depth);
const FLOOR = { bedroom: 990 };
const SPOTS = {};
{
  const M = BR.mon, Wn = BR.win, CHh = +f(BR.chair.floor - 132 * BR.chair.s);
  SPOTS.bedroom = {
    ceiling: BR.ceil, wallBase: BR.base, stand: { y: 990, s: 0.5 },
    monitor: { cx: M.cx, cy: M.cy, w: M.w, h: M.h, x0: M.cx - M.w / 2, y0: M.cy - M.h / 2, x1: M.cx + M.w / 2, y1: M.cy + M.h / 2, mouth: { x: 1000, y: 430, w: 210 } },
    keyboard: { x: M.cx, y: BR.desk.top - 18, s: 0.5 },                        // a tiny brainrot pops out here (buried + dig): draw it between mid and front
    desk: { x0: BR.desk.x0, x1: BR.desk.x1, top: BR.desk.top, floor: BR.desk.floor },
    beltPath: [                                                                // the conveyor out of the screen -> desk -> floor -> out of the window (w = belt width there)
      { x: 1000, y: 430, w: 210 }, { x: 1050, y: 586, w: 220 }, { x: 1196, y: 622, w: 220 }, { x: 1250, y: 838, w: 210 },
      { x: 1470, y: 848, w: 200 }, { x: 1660, y: 742, w: 182 }, { x: 1745, y: 612, w: 168 }, { x: 1768, y: 470, w: 120, k: 0.8 },
    ],
    chair: { x: BR.chair.x, hip: CHh, s: 0.5, view: 'back', pose: TUCK },      // YOU at the PC (chair 'back'): the chair back (front layer) hides your body
    chairFront: { x: BR.chair.x, hip: CHh, s: 0.5, pose: FROG },               // chair 'front': facing camera (Dad in SC12)
    chairAside: { x: 470, hip: CHh, s: 0.5, pose: FROG },                      // chair 'aside': pushed away from the belt
    head: { x: BR.chair.x, y: 560 },                                           // YOUR head in the chair (screen-glow target)
    bed: {
      x0: BR.bed.x0, x1: BR.bed.x1, top: BR.bed.top, floor: BR.bed.floor, pillow: { x: BR.bed.x0 + 186, y: BR.bed.top - 36 },
      sit: { x: 420, hip: 700, s: 0.5 },                                       // sitting up in bed under the duvet: draw before front
      edge: { x: 540, hip: 716, s: 0.5, pose: FROG },                          // on the bed edge, feet on the floor: draw AFTER front
      sleepers: [{ x: 250, y: 690, s: 0.5 }, { x: 420, y: 692, s: 0.5 }, { x: 560, y: 690, s: 0.5 }],   // brainrots asleep ON the bed (bottom-centre on the mattress; draw before front)
    },
    hotTub: { x: BR.tub.x, hip: 1000, s: 0.5, pose: FROG },                    // luxury: sitting IN the hot tub (draw before front)
    tub: { x: BR.tub.x, y: BR.tub.y, s: BR.tub.s, rim: +f(BR.tub.y - 164 * BR.tub.s) },
    tv: { cx: BR.tv.x, cy: BR.tv.y, w: BR.tv.w, h: BR.tv.h },
    window: { x0: Wn.x0, y0: Wn.y0, x1: Wn.x1, y1: Wn.y1, sill: { x: (Wn.x0 + Wn.x1) / 2, y: Wn.y1 }, climb: { x: (Wn.x0 + Wn.x1) / 2, y: Wn.y1 + 4, s: 0.5 } },   // win 1 = the lower sash up (open)
    outside: { x: (Wn.x0 + Wn.x1) / 2, y: 400, s: 0.6, k: 0.8 },              // the dragon's eye / Chase's rod OUTSIDE: draw between bg and mid at k .8
    sockDrawer: { x: (BR.dresser.x0 + BR.dresser.x1) / 2, y: BR.dresser.top + 55, inside: { x: (BR.dresser.x0 + BR.dresser.x1) / 2, y: BR.dresser.top + 40 } },
    dresser: { ...BR.dresser }, piggy: { x: BR.dresser.x0 + 64, y: BR.dresser.top - 8 },
    plug: { x: BR.plug.x, y: BR.plug.y, floor: { x: BR.plug.x - 70, y: BR.base + 92 } },   // the wall socket (SC12 unplug: plug false)
    clock: { x: BR.clock.x, y: BR.clock.y - 36 }, backpack: { x: BR.backpack.x, y: BR.backpack.y, s: 1 },
    shelf: { x0: BR.shelf.x0, x1: BR.shelf.x1, y: BR.shelf.y }, posterA: { ...BR.posterA }, posterB: { ...BR.posterB },
    lamp: { x: BR.lamp.x, y: BR.ceil + 130 }, siren: { x: (BR.dresser.x0 + BR.dresser.x1) / 2 + 10, y: BR.dresser.top - 60 },
    padlock: { x: (BR.dresser.x0 + BR.dresser.x1) / 2, y: BR.dresser.top + 230 }, lasers: { x0: Wn.x0 - 6, x1: Wn.x1 + 6, y0: Wn.y0 + 40, y1: Wn.y1 - 40 },
    roofHole: { x: BR.hole.x, y: 120, sky: { x: BR.hole.x, y: -200 } },
    door: { x0: BR.door.x0, x1: BR.door.x1, top: BR.door.top, stand: { x: (BR.door.x0 + BR.door.x1) / 2, y: 790, s: 0.46 }, exit: { x: (BR.door.x0 + BR.door.x1) / 2, y: 990, s: 0.5 } },
    rug: { ...BR.rug }, coinLine: (k) => coinLineAt(k),                      // y of the front coin band's top edge for coins k
    monitorBox: { x0: M.cx - M.w / 2, y0: M.cy - M.h / 2, x1: M.cx + M.w / 2, y1: M.cy + M.h / 2 }, windowBox: { x0: Wn.x0, y0: Wn.y0, x1: Wn.x1, y1: Wn.y1 },
  };
}
SPOTS.luluRoom = {
  ceiling: LU.ceil, wallBase: LU.base, stand: { y: 990, s: 0.5 },
  tea: { x: LU.table.x, y: LU.table.y, top: LU.table.y - 26, x0: LU.table.x - LU.table.rx, x1: LU.table.x + LU.table.rx,
    lulu: { x: LU.table.x - 175, hip: 846, s: 0.5, pose: FROG },             // on the pink cushion behind the table (H.seatPose(spot, luluSize)); draw before front
    guest: { x: LU.table.x + 10, hip: 842, s: 0.5, pose: FROG },             // YOU in the tiny hat, behind the table (knees up — hidden by the cloth)
    scatolino: { x: LU.table.x + 182, y: LU.table.y - 38 },                 // bottom-centre on top of the cushion stack (a brainrot: draw before front)
    cups: [{ x: LU.table.x - 110, y: LU.table.y + 4 }, { x: LU.table.x + 110, y: LU.table.y + 4 }], teapot: { x: LU.table.x, y: LU.table.y - 50 } },
  shoebox: { x: LU.shoebox.x, y: LU.shoebox.y, s: LU.shoebox.cs, sleep: { x: LU.shoebox.x, y: +f(LU.shoebox.y - 48 * LU.shoebox.cs), s: LU.shoebox.cs }, x0: +f(LU.shoebox.x - 120 * LU.shoebox.cs), x1: +f(LU.shoebox.x + 120 * LU.shoebox.cs), top: +f(LU.shoebox.y - 150 * LU.shoebox.cs) },   // the sleeper (bottom-centre) goes between mid and front: the blanket covers it
  bed: { x0: LU.bed.x0, x1: LU.bed.x1, top: LU.bed.top, floor: LU.bed.floor, sit: { x: 1450, hip: 704, s: 0.5 }, edge: { x: 1400, hip: 716, s: 0.5, pose: FROG } },
  nightLight: { x: LU.socket.x, y: LU.socket.y }, drawings: { x0: 760, x1: 1250, y0: 160, y1: 470, scato: { x: 830, y: 236 } },
  window: { ...LU.win }, door: { x0: LU.door.x0, x1: LU.door.x1, top: LU.door.top, stand: { x: (LU.door.x0 + LU.door.x1) / 2, y: 790, s: 0.46 }, enter: { x: (LU.door.x0 + LU.door.x1) / 2 + 60, y: 990, s: 0.5 } },
  rug: { ...LU.rug },
};
FLOOR.luluRoom = 990;
SPOTS.kitchen = {
  ceiling: KT.ceil, wallBase: KT.base, stand: { y: 990, s: 0.5 },
  seats: KSEAT,                                                            // dad / you / lulu (booster: hips higher) — H.seatPose(spot, size); draw before front
  overShoulder: { x: KSEAT.you.x + 128, y: 884, s: 0.5 },                 // Dad standing behind YOUR chair peeking at the screen (feet hidden by the table): draw before front
  table: { ...KT.table }, plates: { dad: { x: KSEAT.dad.x + 6, y: KT.table.top - 8 }, you: { x: KSEAT.you.x - 6, y: KT.table.top - 8 }, lulu: { x: KSEAT.lulu.x, y: KT.table.top - 8 } },
  fridge: { x0: KT.fridge.x0, x1: KT.fridge.x1, top: KT.fridge.top, floor: KT.fridge.floor, cx: (KT.fridge.x0 + KT.fridge.x1) / 2, inside: { x: (KT.fridge.x0 + KT.fridge.x1) / 2, y: KT.fridge.top + 420 }, handle: { x: KT.fridge.x1 - 32, y: KT.fridge.top + 300 } },
  rex: { x: 1330, y: 990, s: 0.5 },                                       // the fridge-rex standing next to the fridge (floor line)
  counter: { x0: KT.counter.x0, x1: KT.counter.x1, top: KT.counter.top, stand: { x: 700, y: 800, s: 0.46 } },   // someone at the sink (view 'back') / counter
  kettle: { x: KT.stove.x0 + 60, y: KT.counter.top - 6 }, toaster: { x: KT.counter.x0 + 80, y: KT.counter.top - 6 },
  arch: { x0: KT.arch.x0, x1: KT.arch.x1, top: KT.arch.top, enter: { x: (KT.arch.x0 + KT.arch.x1) / 2, y: 800, s: 0.46 } },
  window: { ...KT.win }, lamp: { ...KT.lamp }, clock: { ...KT.clock }, backDoor: { ...KT.backDoor },
};
FLOOR.kitchen = 990;
SPOTS.hallway = {
  ceiling: HW.ceil, wallBase: HW.base, stand: { y: 990, s: 0.5 },
  heroDoor: { x0: HW.heroDoor.x0, x1: HW.heroDoor.x1, top: HW.heroDoor.top, base: HW.base, cx: (HW.heroDoor.x0 + HW.heroDoor.x1) / 2,
    mouth: { x: (HW.heroDoor.x0 + HW.heroDoor.x1) / 2, y: 690 },          // the avalanche bursts out here (heroDoor 1 / doorCoins 1), spreading over the floor to the right + left
    stand: { x: (HW.heroDoor.x0 + HW.heroDoor.x1) / 2, y: 790, s: 0.46 }, front: { x: (HW.heroDoor.x0 + HW.heroDoor.x1) / 2 + 60, y: 990, s: 0.5 } },
  bathDoor: { x0: HW.bathDoor.x0, x1: HW.bathDoor.x1, top: HW.bathDoor.top, cx: (HW.bathDoor.x0 + HW.bathDoor.x1) / 2, stand: { x: (HW.bathDoor.x0 + HW.bathDoor.x1) / 2, y: 790, s: 0.46 } },
  laserStuck: { x: 1370, y: 975, s: 0.5 },                                // Dad caught in the grid: draw him between mid and front (beams on both sides)
  lasers: { x0: HW.laser.x0, x1: HW.laser.x1, ys: [330, 470, 610], posts: HW.laser.post.map((x) => ({ x, y: 970 })) },
  stairs: { top: { x: HW.stairX + 60, y: 990, s: 0.5 }, x: HW.stairX, step: (i) => ({ x: HW.stairX - 35 - i * 70, y: HW.base + i * 46, s: 0.46 }) },   // step(0) = the landing edge … step(6) = off the bottom of the frame; railFront: true draws the rail again in fg
  luluDoor: { x0: HW.luluDoor.x0, x1: HW.luluDoor.x1, top: HW.luluDoor.top, stand: { x: (HW.luluDoor.x0 + HW.luluDoor.x1) / 2, y: 790, s: 0.46 } },
  window: { ...HW.win }, photos: { x: 990, y: 360 }, runner: { ...HW.runner },
};
FLOOR.hallway = 990;
SPOTS.frontDoor = {
  s: 0.5, k: 1, stand: 905, porch: { y0: FD.base, y1: FD.edge },
  door: { x0: FD.door.x0, x1: FD.door.x1, top: FD.door.top, base: FD.base, cx: (FD.door.x0 + FD.door.x1) / 2, knock: { x: FD.door.x0 + 60, y: FD.base - 40 }, k: 1 },
  lock: { x: FD.lock.x, y: FD.lock.y, w: 360, h: 170, s: 1, k: 1 },     // the game's base-lock timer floats on the clean wall above the door
  mat: { x: FD.mat.x, y: FD.mat.y, s: 0.5, k: 1, cam: { zoom: 2.6, x: -70, y: 260 } },   // wet Scatolino knocks here (bottom-centre on the mat); cam = the low close-up
  bell: { x: FD.door.x1 + 80, y: 610, k: 1 }, lantern: { x: FD.door.x1 + 100, y: 430, k: 1 }, number: { x: FD.door.x0 - 92, y: 250, k: 1 },
  windows: { left: { x: 400, y: 515 }, right: { x: 1380, y: 515 } }, bench: { x: 420, y: FD.base + 20, sit: { x: 420, hip: FD.base - 64, s: 0.5 } },
  steps: { x: 890, y: FD.edge + 40 }, posts: [FD.postL, FD.postR],
  trucks: [0, 1, 2].map((i) => ({ x: 2000 + i * 560, y: 900, s: 0.62, k: 0.78 })),   // the delivery trucks at the curb (pan cams.street); movers walk at k .78: s .4, y 880
  cams: { door: { zoom: 1 }, lock: { zoom: 1.6, x: -70, y: -250 }, mat: { zoom: 2.6, x: -70, y: 260 }, street: { x: 700 }, wide: { zoom: 0.75, x: 150, y: -60 } },
};
FLOOR.frontDoor = 905;
{
  const ex = (p, extra = {}) => ({ ...exAt(p), k: 1, ...extra });
  const hwin = exAt(HOUSE.heroWin);
  SPOTS.houseExterior = {
    s: 0.22, k: 1, stand: EXH.stand, walk: { ...EXH.walk }, lawn: { y0: EXH.base + 10, y1: EXH.walk.y0 - 20, s: 0.19 },
    house: { x: EXH.house, base: EXH.base, s: EXH.s, ridge: +f(EXH.base + HOUSE.ridge * EXH.s) },
    heroWindow: { x: +f(hwin.x), y: +f(hwin.y), k: 1, sill: { x: +f(hwin.x), y: +f(EXH.base - 340 * EXH.s) }, w: +f(180 * EXH.s), h: +f(170 * EXH.s) },
    luluWindow: ex(HOUSE.luluWin, { w: +f(140 * EXH.s), h: +f(150 * EXH.s) }),
    roof: ex(HOUSE.roof, { s: 0.18 }),                                        // YOU standing on the ridge (pyjamas), between the chimney and the antenna
    roofSit: ex({ x: 120, y: -650 }, { s: 0.18, rot: -14 }),                  // sitting on the slope (front view, rot); the window ledge is just below
    door: ex(HOUSE.door, { s: 0.17 }), porch: ex({ x: -280, y: -24 }, { s: 0.17 }), mailbox: { x: 600, y: EXH.walk.y0 - 4, k: 1 },
    beltPath: [{ x: +f(hwin.x), y: +f(EXH.base - 340 * EXH.s), w: 110 }, { x: 1236, y: 640, w: 116 }, { x: 1330, y: 800, w: 124 }, { x: 1470, y: 920, w: 132 }, { x: 1640, y: 1010, w: 140 }, { x: 2600, y: 1030, w: 140 }, { x: 3600, y: 1030, w: 140 }],
    coil: { cx: EXH.house, cy: 470, rx: 640, ry: 380, k: 1 },              // the dragon coils on this ellipse: the upper arc between L.bg and L.mid, the lower arc after L.mid
    trucks: [0, 1, 2].map((i) => ({ x: 1560 + i * 520, y: 1060, s: 0.62, k: 1 })),
    cams: { establish: { zoom: 1 }, wide: { zoom: 0.6 }, window: { zoom: 3, x: +f(hwin.x - 960), y: +f(hwin.y - 540) }, roof: { zoom: 3.2, x: +f(exAt(HOUSE.roof).x - 960), y: +f(exAt(HOUSE.roof).y - 540 - 106) }, lulu: { zoom: 3, x: +f(exAt(HOUSE.luluWin).x - 960), y: +f(exAt(HOUSE.luluWin).y - 540) }, street: { zoom: 0.8, x: 700, y: 60 } },
  };
}
FLOOR.houseExterior = EXH.stand;
const DEFS = '<defs>' + DEF.join('') + '</defs>';
module.exports = {
  DEFS, FLOOR, SPOTS,
  bedroom, luluRoom, kitchen, hallway, frontDoor, houseExterior, heroHouse, nbHouse, deliveryTruck, windowFrame, skyline, retroFridge, crayonSheet, shoeBoxBed, teaSet, nightLight,
  brainrotTitle, poster, figurine, gamingChair, throneChair, hotTub, giantTV, padlock, chain, siren, energyCan, piggyBank,
  shCloud, shBird, roundTree, streetLamp, coinFloor, coinWade, coinHeap, coinMountain, doorPanel,
  toScreen, camTf, vis, mix, tone, frameIn, glow, pool, darkRing, seatPose, makeSet, layersOf,
};
