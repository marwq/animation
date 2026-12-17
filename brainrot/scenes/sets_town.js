// TOWN + SCHOOL background sets for "What If Your BRAINROTS Came to Life?" — the town of BRIGHTVALE.   Reference: docs/SETS_TOWN.md
//
// Look: a cosy pastel suburb (clapboard houses, puffy round trees, white picket fences, teal shepherd's-crook street lamps,
// wooden power poles), a warm-brick downtown with a mint-copper-domed CITY HALL, and BRIGHTVALE MIDDLE SCHOOL (the Comets:
// teal + tangerine lockers, coral stripe, terrazzo floor). Cut-out style: bold #151515 outlines, flat colours, one light +
// one shade per part. Night versions are deep indigo with amber windows, lamp pools and a big moon — never muddy.
// Static patterns/clips live in DEFS (ids `stn*`; scenes/main.js loads them automatically).
//
// Every set is drawn in WORLD SPACE for the full 1920x1080 frame (camera at rest = the frame) and padded far past the
// edges (pans + zoom-outs to ~.5 never show a gap). `t` (absolute seconds) only drives idle motion: pass a constant t to freeze.
//
// CAMERA sets — set(t, cam, o) -> svg;  set.layers(t, cam, o) -> layers ALREADY transformed by cam (parallax inside);
//   set.compose(t, cam, o, slots) slots world-space (k 1) svg into the depth order (see each set; `slots` = { yard, back,
//   road, after } for the street, { back, after } elsewhere; a plain string = `after`).
// ROOM sets — set(t, o) -> svg at k 1; set.layers(t, o) -> { bg, mid, front, fg, light, frontRows };
//   set.compose(t, o, between, after, cam): between = svg | [svg per front row] (back -> front), after = FLOOR-line people.
// FLOOR[set] = feet y of the main stand line (hero s .5 there); SPOTS[set] = anchors {x, y, s} (world, k 1 unless k given);
// SPOTS[set].cams = framings {x, y, zoom} for K.camKeys / K.view. Helpers: camAt, toScreen, viewRect, coinFeet, blink, wave.
//
// Index:
//   street(t, cam, o)       Juniper Lane: the hero's house (far facade #27), Mr. Grubb's garden (petunias), ice-cream van,
//                           MO'S MART corner shop (TV in the window), lamps, power lines, parked cars, side street.
//                           o: time, lamps, windows, coins 0..1 (gutters -> ankle-deep -> golden river), chaos, belt, petunias,
//                           van, vanEaten, crowd, parmesan, fg
//   townSquare(t, cam, o)   CITY HALL (mint dome + clock: the dragon's perch), fountain (spouts coins), shops, power plant far
//                           away. o: time, lights, coins, parmesan, crowd, look, fountain
//   skyline(t, cam, o)      night town silhouette under a big moon (moon clip for the dragon's shadow), power plant, blinking
//                           windows, the hero's roof in the foreground. o: lights (number | fn), moon, roof, power, clouds
//   schoolHall(t, cam, o)   BRIGHTVALE MIDDLE hallway: lockers, trophy case, BRAINROT BASE posters, Mia's locker (lockerOpen:
//                           11 keychains), classroom doors, courtyard window. o: crowd, coins, lockerOpen, clock
//   cafeteria(t, o)         COMET CAFÉ: long tables, lunch line, pizza hatch ceiling. view 'wide' | 'trade' (end-on table, hero
//                           vs Chase). o: crowd, stand, chant, spotlight, pizza
//   chaseHouse(t, o)        Chase's garage "base": carrier cage, STOLEN W shelves, window to the chaotic town. o: time, escaped
//   newsStudio(t, o)        CHANNEL 7 news desk: town map backdrop, BREAKING NEWS screen, desk front. o: alert, screen
'use strict';

const S = require('../rig/svg');
const { f, clamp, lerp } = S;

const LINE = '#151515';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const R = (x, y, w, h, r = 0, a = {}) => S.rect(f(x), f(y), f(Math.max(0, w)), f(Math.max(0, h)), r ? f(r) : 0, a);
const P = (d, a = {}) => (d ? S.path(d, a) : '');
const E = (cx, cy, rx, ry, a = {}) => S.ellipse(f(cx), f(cy), f(Math.max(0, rx)), f(Math.max(0, ry)), a);
const CI = (cx, cy, r, a = {}) => S.circle(f(cx), f(cy), f(Math.max(0, r)), a);
const G = (inner, tf, extra) => (inner ? S.g(inner, tf, extra) : '');
const T = (s, x, y, size, fill, extra = {}) => S.el('text', { x: f(x), y: f(y), 'font-family': 'Lilita One, sans-serif', 'font-size': f(size), fill, 'text-anchor': 'middle', ...extra }, esc(s));
const TF = (s, x, y, size, fill, extra = {}) => S.el('text', { x: f(x), y: f(y), 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': f(size), fill, 'text-anchor': 'middle', ...extra }, esc(s));
const OUTL = (w = 8, c = LINE) => ({ stroke: c, 'stroke-width': f(w), 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
const ol = (fill, w = 6, extra = {}) => ({ fill, stroke: LINE, 'stroke-width': f(w), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...extra });
const ln = (w, c = LINE, op) => ({ fill: 'none', stroke: c, 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const md = (a, n) => ((a % n) + n) % n;
const b01 = (v, d = 0) => (v === true ? 1 : v === false || v === undefined || v === null ? d : clamp(+v, 0, 1));
const tr = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const op = (v) => f(clamp(v, 0, 1));
const r3 = (v) => Math.round(v * 1000) / 1000;
const TAU = Math.PI * 2;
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

// ---------------------------------------------------------------- colour helpers
const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
function mix(a, b, k) {
  if (k <= 0 || !a || a[0] !== '#' || a.length !== 7) return a;
  if (k >= 1) return b;
  const A = hx(a), B = hx(b);
  return toHex(A.map((v, i) => lerp(v, B[i], k)));
}
// time-of-day painter: pc(colour) tints every flat colour of an outdoor set (outlines stay #151515)
const TONES = { day: ['#FFFFFF', 0], evening: ['#D9736A', 0.2], night: ['#22336E', 0.52] };
function painter(time = 'day') {
  const [tint, k] = TONES[time] || TONES.day, cache = new Map();
  const pc = (c) => {
    if (!k || !c || c[0] !== '#' || c.length !== 7) return c;
    let v = cache.get(c);
    if (!v) { v = mix(c, tint, k); cache.set(c, v); }
    return v;
  };
  pc.time = TONES[time] ? time : 'day'; pc.night = time === 'night'; pc.eve = time === 'evening'; pc.k = k;
  return pc;
}
// cheap soft glow: stacked translucent ellipses (no radial gradients)
function glow(x, y, rx, ry, col, o_ = 1) {
  if (o_ <= 0.003) return '';
  return E(x, y, rx, ry, { fill: col, opacity: op(0.09 * o_) }) + E(x, y, rx * 0.68, ry * 0.68, { fill: col, opacity: op(0.12 * o_) }) + E(x, y, rx * 0.4, ry * 0.4, { fill: col, opacity: op(0.16 * o_) });
}
// lighting value: number | fn(x, y, i) -> 0..1
const lightAt = (v, x, y, i, d) => clamp(typeof v === 'function' ? +v(x, y, i) || 0 : v === undefined || v === null ? d : +v, 0, 1);

// ---------------------------------------------------------------- camera helpers (same math as K.E.camTf)
function camTf(cam = {}, k = 1) {
  const z = 1 + ((cam.zoom ?? 1) - 1) * k;
  const fx = cam.fx ?? 960, fy = cam.fy ?? 540;
  const x = (cam.x || 0) * k, y = (cam.y || 0) * k;
  return `translate(${f(fx + (cam.sx || 0))} ${f(fy + (cam.sy || 0))}) scale(${f(z)}) translate(${f(-fx - x)} ${f(-fy - y)})`;
}
const layer = (svg, cam, k) => (svg ? G(svg, camTf(cam || {}, k)) : '');
// world point (layer k) -> screen [x, y, zoom]
function toScreen(cam = {}, x, y, k = 1) {
  const z = 1 + ((cam.zoom ?? 1) - 1) * k;
  const fx = cam.fx ?? 960, fy = cam.fy ?? 540;
  return [fx + (cam.sx || 0) + (x - fx - (cam.x || 0) * k) * z, fy + (cam.sy || 0) + (y - fy - (cam.y || 0) * k) * z, z];
}
// cam that puts world point (x, y) at screen (sx, sy) with zoom z
const camAt = (x, y, z = 1, sx = 960, sy = 540) => ({ x: Math.round(x - 960 - (sx - 960) / z), y: Math.round(y - 540 - (sy - 540) / z), zoom: z });
// world rect [x0, x1, y0, y1] visible through cam at layer k (+ pad)
function viewRect(cam = {}, k = 1, pad = 0) {
  cam = cam || {};
  const z = 1 + ((cam.zoom ?? 1) - 1) * k;
  const fx = cam.fx ?? 960, fy = cam.fy ?? 540, sx = cam.sx || 0, sy = cam.sy || 0;
  const ox = fx + (cam.x || 0) * k, oy = fy + (cam.y || 0) * k;
  return [ox + (-fx - sx) / z - pad, ox + (1920 - fx - sx) / z + pad, oy + (-fy - sy) / z - pad, oy + (1080 - fy - sy) / z + pad];
}
// layers object whose String() is the whole picture
function layersOf(o) {
  Object.defineProperty(o, 'toString', { value() { return (o.order || ['bg', 'mid', 'front', 'fg', 'light']).map((k) => this[k] || '').join(''); }, enumerable: false });
  return o;
}
// ROOM set: layersFn(t, o) -> { bg, mid, frontRows, fg, light }
function makeSet(layersFn, bgK = 0.6) {
  const L = (t = 0, o = {}) => { const r = layersFn(t, o || {}); r.front = r.front ?? (r.frontRows || []).join(''); return r; };
  const fn = (t = 0, o = {}) => { const r = L(t, o); return (r.bg || '') + (r.mid || '') + (r.front || '') + (r.fg || '') + (r.light || ''); };
  fn.layers = L;
  fn.compose = (t = 0, o = {}, between = '', after = '', cam = null) => {
    const r = L(t, o);
    const rows = r.frontRows && r.frontRows.length ? r.frontRows : [r.front || ''];
    const B = Array.isArray(between) ? between : [between];
    const w = (r.mid || '') + rows.map((row, i) => (B[i] || '') + row).join('') + B.slice(rows.length).join('') + (after || '') + (r.fg || '') + (r.light || '');
    return cam ? layer(r.bg || '', cam, bgK) + layer(w, cam, 1) + (r.screen || '') : (r.bg || '') + w + (r.screen || '');
  };
  return fn;
}
// CAMERA set: layersFn(t, cam, o) -> layers (already transformed) with .order; compose slots world-space svg
function makeCamSet(layersFn, slotOrder) {
  const fn = (t = 0, cam = {}, o = {}) => String(layersFn(t, cam || {}, o || {}));
  fn.layers = (t = 0, cam = {}, o = {}) => layersFn(t, cam || {}, o || {});
  fn.compose = (t = 0, cam = {}, o = {}, slots = '', after = '') => {
    cam = cam || {};
    const L = layersFn(t, cam, o || {});
    const sl = typeof slots === 'string' ? { back: slots, after } : { ...slots, after: slots.after ?? after };
    let out = '';
    for (const k of slotOrder) {
      if (k[0] === '@') { const s = sl[k.slice(1)]; if (s) out += layer(s, cam, 1); } else out += L[k] || '';
    }
    return out;
  };
  return fn;
}

// ================================================================= STATIC DEFS (ids stn*)
const DEF = [];
const def = (s) => { DEF.push(s); };
// overlays (semi-transparent, so they work over any tinted fill)
def('<pattern id="stnSiding" width="60" height="22" patternUnits="userSpaceOnUse"><rect y="17" width="60" height="5" fill="#000" opacity="0.13"/><rect y="0" width="60" height="3" fill="#fff" opacity="0.18"/></pattern>');
def('<pattern id="stnShingle" width="44" height="26" patternUnits="userSpaceOnUse"><path d="M0 13 H44 M0 25.5 H44 M11 0 V13 M33 13 V26" stroke="#000" stroke-width="2.5" opacity="0.2"/><path d="M2 3 H20 M24 16 H42" stroke="#fff" stroke-width="2" opacity="0.13"/></pattern>');
def('<pattern id="stnBrick" width="64" height="30" patternUnits="userSpaceOnUse"><path d="M0 1 H64 M0 16 H64 M1 1 V16 M33 16 V30" stroke="#fff" stroke-width="2.5" opacity="0.28"/><path d="M4 5 H26 M38 20 H58" stroke="#fff" stroke-width="2" opacity="0.12"/><rect x="36" y="3" width="26" height="11" fill="#000" opacity="0.07"/><rect x="4" y="18" width="26" height="11" fill="#000" opacity="0.05"/></pattern>');
def('<pattern id="stnStone" width="90" height="46" patternUnits="userSpaceOnUse"><path d="M0 1 H90 M0 24 H90 M1 1 V24 M46 24 V46" stroke="#000" stroke-width="2.5" opacity="0.12"/><path d="M6 6 H34 M52 29 H82" stroke="#fff" stroke-width="2.5" opacity="0.2"/></pattern>');
def('<pattern id="stnGrass" width="70" height="30" patternUnits="userSpaceOnUse"><path d="M8 22 l4 -8 l3 8 M38 10 l3 -7 l3 7 M58 26 l4 -8 l3 8" stroke="#000" stroke-width="2.5" fill="none" opacity="0.12"/><path d="M24 18 l3 -6 l3 6" stroke="#fff" stroke-width="2.5" fill="none" opacity="0.15"/></pattern>');
def('<pattern id="stnAsphalt" width="80" height="40" patternUnits="userSpaceOnUse"><circle cx="10" cy="8" r="2" fill="#fff" opacity="0.1"/><circle cx="52" cy="22" r="2.4" fill="#000" opacity="0.12"/><circle cx="30" cy="33" r="1.8" fill="#fff" opacity="0.1"/><circle cx="70" cy="6" r="1.6" fill="#000" opacity="0.1"/></pattern>');
def('<pattern id="stnPave" width="96" height="48" patternUnits="userSpaceOnUse"><path d="M0 1 H96 M0 25 H96 M1 1 V25 M49 25 V48" stroke="#000" stroke-width="2.5" opacity="0.13"/><path d="M8 6 H38 M58 30 H88" stroke="#fff" stroke-width="2.5" opacity="0.18"/></pattern>');
// coins: flat coin ground (ankle-deep) + river surface; gold = the kit's coin #FFC93C / rim #E0A21A
const coinTile = (id, w, h, base, coins) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${base}"/>` +
  coins.map(([x, y, r, c]) => `<ellipse cx="${x}" cy="${y + 2}" rx="${r}" ry="${r * 0.55}" fill="#9A5E08"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="${c}" stroke="#7A4A06" stroke-width="1.6"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.62}" ry="${r * 0.3}" fill="none" stroke="#E0A21A" stroke-width="1.6"/><path d="M${x - r * 0.5} ${y - r * 0.18} q${r * 0.3} ${-r * 0.22} ${r * 0.62} ${-r * 0.2}" stroke="#FFF4C4" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('') + '</pattern>';
const COIN_PTS = [[8, 8, 13, '#FFC93C'], [40, 6, 12, '#FFD45A'], [70, 10, 13, '#FFC93C'], [24, 22, 12, '#FFCF4A'], [56, 24, 13, '#FFC93C'], [86, 24, 12, '#FFD45A'], [6, 38, 12, '#FFD45A'], [38, 38, 13, '#FFC93C'], [70, 40, 12, '#FFCF4A'], [22, 52, 13, '#FFC93C'], [54, 54, 12, '#FFD45A'], [86, 54, 13, '#FFC93C']];
const wrapPts = (pts, w, h) => pts.flatMap(([x, y, r, c]) => [[x, y, r, c], ...(x - r < 0 ? [[x + w, y, r, c]] : []), ...(x + r > w ? [[x - w, y, r, c]] : []), ...(y - r < 0 ? [[x, y + h, r, c]] : []), ...(y + r > h ? [[x, y - h, r, c]] : [])]);
def(coinTile('stnCoin', 96, 64, '#D9921A', wrapPts(COIN_PTS, 96, 64)));
def(coinTile('stnCoinSm', 48, 32, '#D9921A', wrapPts(COIN_PTS.map(([x, y, r, c]) => [x / 2, y / 2, r / 2, c]), 48, 32)));
// school + rooms
def('<pattern id="stnTerrazzo" width="150" height="90" patternUnits="userSpaceOnUse"><rect width="150" height="90" fill="#F4EEE2"/><g opacity="0.85"><circle cx="12" cy="14" r="3" fill="#FF8C5A"/><circle cx="48" cy="40" r="2.5" fill="#2FB3B0"/><circle cx="90" cy="12" r="3.2" fill="#9AA3B5"/><circle cx="120" cy="58" r="2.6" fill="#FF8C5A"/><circle cx="30" cy="72" r="2.8" fill="#9AA3B5"/><circle cx="70" cy="70" r="2.2" fill="#FFC93C"/><circle cx="140" cy="26" r="2.4" fill="#2FB3B0"/><circle cx="104" cy="82" r="2" fill="#2FB3B0"/><rect x="60" y="20" width="5" height="4" fill="#FF8C5A" transform="rotate(30 62 22)"/><rect x="132" y="80" width="5" height="4" fill="#9AA3B5"/></g></pattern>');
def('<pattern id="stnLocker" width="110" height="340" patternUnits="userSpaceOnUse"><rect x="0" y="0" width="4" height="340" fill="#000" opacity="0.32"/><rect x="104" y="0" width="6" height="340" fill="#000" opacity="0.18"/><rect x="10" y="8" width="8" height="324" rx="4" fill="#fff" opacity="0.26"/>' +
  '<path d="M34 24 H76 M34 36 H76 M34 48 H76 M34 60 H76 M34 284 H76 M34 296 H76 M34 308 H76" stroke="#000" stroke-width="5" stroke-linecap="round" opacity="0.28"/><rect x="38" y="84" width="34" height="16" rx="3" fill="#FFF7E0" stroke="#151515" stroke-width="2"/>' +
  '<rect x="80" y="150" width="12" height="44" rx="5" fill="#E9EEF3" stroke="#151515" stroke-width="2.5"/><circle cx="86" cy="208" r="7" fill="#C9D1DC" stroke="#151515" stroke-width="2.5"/></pattern>');
def('<pattern id="stnCeil" width="160" height="70" patternUnits="userSpaceOnUse"><rect width="160" height="70" fill="#F7F4EE"/><path d="M0 1 H160 M1 0 V70" stroke="#DED7CB" stroke-width="3"/><circle cx="40" cy="24" r="1.8" fill="#E2DBCF"/><circle cx="118" cy="48" r="1.8" fill="#E2DBCF"/></pattern>');
def('<pattern id="stnCafFloor" width="200" height="100" patternUnits="userSpaceOnUse"><rect width="200" height="100" fill="#FFF1DC"/><rect width="100" height="50" fill="#FFC9A8"/><rect x="100" y="50" width="100" height="50" fill="#FFC9A8"/><path d="M0 1 H200 M0 50 H200 M1 0 V100 M100 0 V100" stroke="#E8CFB0" stroke-width="2"/></pattern>');
def('<pattern id="stnTileW" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#CFE9E4"/><rect x="2.5" y="2.5" width="51" height="51" rx="4" fill="#E9F7F3"/></pattern>');
def('<pattern id="stnPeg" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#D9A66A"/><circle cx="20" cy="20" r="3.5" fill="#8A5A2A"/></pattern>');
def('<pattern id="stnConcrete" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#9AA0AE"/><circle cx="20" cy="14" r="3" fill="#8A909E"/><circle cx="80" cy="40" r="4" fill="#A9AFBC"/><circle cx="104" cy="10" r="2.4" fill="#8A909E"/><path d="M0 59 H120" stroke="#7E8492" stroke-width="2"/></pattern>');
def('<pattern id="stnMapGrid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 0.5 H60 M0.5 0 V60" stroke="#7FE3FF" stroke-width="1.5" opacity="0.25"/></pattern>');
def('<pattern id="stnCarpet" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#3B3F6E"/><path d="M0 15 H60" stroke="#2E3260" stroke-width="3"/><circle cx="15" cy="8" r="2" fill="#4A4F84"/><circle cx="45" cy="23" r="2" fill="#4A4F84"/></pattern>');
def('<pattern id="stnWoodWall" width="70" height="400" patternUnits="userSpaceOnUse"><rect width="70" height="400" fill="#C98A52"/><rect x="66" width="4" height="400" fill="#A86E3C"/><path d="M20 40 q6 30 0 60 M44 220 q-6 30 0 60" stroke="#B97A44" stroke-width="3" fill="none"/></pattern>');

// ================================================================= CHEAP PEOPLE (background crowds)
// R6 block people drawn per depth row as ONE dark silhouette path (parts grown by half a line width) under unstroked colour
// buckets: the dark shows as outlines. LOD by on-screen scale (o.zoom): < .12 no outlines/faces; < .2 no mouths.
// person: { x, y (feet), s, i (look seed), kid (default true), back, walk (true -> walk cycle), ph, arms 'down'|'up'|'pump'
//   |'point', look -1..1, mouth 'smile'|'o'|'line', top/pants/hair/skin colour overrides }
// o: { t, zoom, pc (painter), cheer 0..1 (arms up + O mouths for everyone), dim 0..1, dimCol, faces (default true) }
const SKIN = ['#FFFFFF', '#F7D6BC', '#E9B48A', '#C98A5E', '#8E5A3A', '#F2C7A2'];
const HAIR = ['#3B2416', '#6E3F1E', '#1F1A24', '#E6B04C', '#B5542A', '#4A3A30', '#2E2440', '#9A6A3A', '#D8D2C8'];
const TOPS = ['#4F86F7', '#3FBF8F', '#F7A43B', '#A86BF2', '#F26F8F', '#2FB7C9', '#FFFFFF', '#F6D14A', '#5CC659', '#7A8BA6', '#FF8A5C', '#69A7FF', '#E8505B'];
const PANTS = ['#2E3E66', '#3A4A5A', '#5A4636', '#2A2A38', '#4A6EA8', '#6A5A8A', '#3E5E4A'];
const PD = {
  kid: { hip: 330, legX: [8, 96], torso: [-112, -604, 224, 284, 26], arm: [116, 168, -596, -392], hand: 52, head: [250, 272, -606, 56], eye: [54, -748, 13, 19], mouth: -680 },
  adult: { hip: 430, legX: [10, 104], torso: [-124, -742, 248, 322, 28], arm: [128, 184, -734, -470], hand: 54, head: [238, 258, -740, 52], eye: [50, -876, 12, 18], mouth: -810 },
};
function crowd(list, o = {}) {
  if (!list || !list.length) return '';
  const t = o.t || 0, zs = o.zoom ?? 1, pc = o.pc || ((c) => c), cheerAll = b01(o.cheer), dim = b01(o.dim), dimCol = o.dimCol || '#6A6A88';
  const col = (c) => { const v = pc(c); return dim > 0 ? mix(v, dimCol, dim) : v; };
  const sorted = list.slice().sort((a, b) => a.y - b.y);
  const rows = [];
  for (const p of sorted) { const g = rows[rows.length - 1]; if (g && p.y - g[0].y < 24) g.push(p); else rows.push([p]); }
  let out = '';
  for (const row of rows) {
    const ss = row[0].s * zs, lod = ss < 0.12 ? 0 : ss < 0.2 ? 1 : 2;
    const B = new Map();
    const add = (kind, c, d) => { const key = kind + c; let b = B.get(key); if (!b) { b = { kind, c, d: '' }; B.set(key, b); } b.d += d; };
    let sil = '', eyes = '', mouthL = '', mouthO = '', hair = '';
    const faces = o.faces !== false && lod > 0;
    for (const p of row) {
      const s = p.s, D = p.kid === false ? PD.adult : PD.kid, i = p.i || 0, e = lod ? Math.max(1.4, 10 * s) : 0;
      const h = (k) => hash(i * k + 0.37);
      const top = p.top || TOPS[Math.floor(h(3.1) * TOPS.length)], pants = p.pants || PANTS[Math.floor(h(5.7) * PANTS.length)];
      const skin = p.skin || SKIN[Math.floor(h(7.3) * SKIN.length)], hc = p.hair || HAIR[Math.floor(h(9.9) * HAIR.length)], hk = Math.floor(h(11.7) * 5);
      const walk = !!p.walk, ph = (p.ph ?? h(2.2) * TAU) + (walk ? t * (p.speed || 7) : 0);
      const up = Math.max(cheerAll * (h(13.1) < 0.88 ? 1 : 0), p.arms === 'up' || p.arms === 'pump' ? 1 : 0);
      const bob = walk ? -Math.abs(Math.cos(ph)) * 18 : up > 0.05 ? -Math.abs(Math.sin(t * 7 + ph)) * 26 * up : Math.sin(t * 2.4 + ph) * 4;
      const x = p.x, y0 = p.y, y = y0 + bob * s;
      const X = (u) => x + u * s, Y = (v) => y + v * s;
      const part = (kind, c, x0, yy0, w, hh, rr = 0) => { add(kind, c, rr ? dRR(X(x0), Y(yy0), w * s, hh * s, rr * s) : dR(X(x0), Y(yy0), w * s, hh * s)); if (e) sil += rr ? dRR(X(x0) - e, Y(yy0) - e, w * s + 2 * e, hh * s + 2 * e, rr * s + e) : dR(X(x0) - e, Y(yy0) - e, w * s + 2 * e, hh * s + 2 * e); };
      // legs (+ shoes)
      const [l0, l1] = D.legX, st = walk ? Math.sin(ph) * 70 : 0;
      const legD = (a, b, dx) => dP([[X(a), Y(-D.hip)], [X(b), Y(-D.hip)], [x + (b + dx) * s, y0 - 30 * s], [x + (a + dx) * s, y0 - 30 * s]]);
      add('leg', pants, legD(-l1, -l0, st) + legD(l0, l1, -st));
      add('shoe', '#2B2733', dR(x + (-l1 - 6 + st) * s, y0 - 40 * s, (l1 - l0 + 14) * s, 40 * s) + dR(x + (l0 - 8 - st) * s, y0 - 40 * s, (l1 - l0 + 14) * s, 40 * s));
      if (e) sil += dP([[X(-l1) - e, Y(-D.hip)], [X(l1) + e, Y(-D.hip)], [x + (l1 + Math.abs(st) + 8) * s + e, y0 + e], [x + (-l1 - Math.abs(st) - 8) * s - e, y0 + e]]);
      // torso + arms
      const [tx, ty, tw, th, trr] = D.torso;
      part('body', top, tx, ty, tw, th, trr);
      const [a0, a1, ay0, ay1] = D.arm, aw = a1 - a0;
      if (up > 0.05 || p.arms === 'point') {
        for (const sd of [-1, 1]) {
          if (p.arms === 'point' && sd < 0 && !up) { part('body', top, -a1, ay0, aw, ay1 - ay0); part('hand', skin, -a1, ay1 - 6, aw, D.hand); continue; }
          const pump = p.arms === 'pump' || cheerAll > 0 ? Math.sin(t * 8 + ph + sd) * 40 : 0;
          const L = (ay1 - ay0) + 30, top_ = ay0 - L + 40 + pump;
          if (p.arms === 'point') { part('body', top, a0, ay0 - 10, (ay1 - ay0) * 0.95, aw); part('hand', skin, a0 + (ay1 - ay0) * 0.95 - 6, ay0 - 12, D.hand, aw + 4); continue; }
          part('body', top, sd < 0 ? -a1 - 14 : a0 + 14, top_, aw, ay0 + 40 - top_);
          part('hand', skin, sd < 0 ? -a1 - 14 : a0 + 14, top_ - D.hand + 4, aw, D.hand);
        }
      } else {
        const sw = walk ? Math.sin(ph) * 40 : 0;
        for (const sd of [-1, 1]) {
          const dx = sd * sw;
          add('body', top, dP([[X(sd < 0 ? -a1 : a0), Y(ay0)], [X(sd < 0 ? -a0 : a1), Y(ay0)], [X((sd < 0 ? -a0 : a1) + dx), Y(ay1)], [X((sd < 0 ? -a1 : a0) + dx), Y(ay1)]]));
          if (e) sil += dP([[X(sd < 0 ? -a1 : a0) - e, Y(ay0) - e], [X(sd < 0 ? -a0 : a1) + e, Y(ay0) - e], [X((sd < 0 ? -a0 : a1) + dx) + e, Y(ay1 + D.hand) + e], [X((sd < 0 ? -a1 : a0) + dx) - e, Y(ay1 + D.hand) + e]]);
          add('hand', skin, dR(X((sd < 0 ? -a1 : a0) + dx), Y(ay1 - 4), aw * s, D.hand * s));
        }
      }
      // head + hair
      const [hw, hh, hb, hr] = D.head, hxx = x + Math.sin(t * 1.3 + ph) * 3 * s, ht = Y(hb - hh);
      add(p.back ? 'hair' : 'head', p.back ? hc : skin, lod ? dRR(hxx - hw * s / 2, ht, hw * s, hh * s, hr * s) : dR(hxx - hw * s / 2, ht, hw * s, hh * s));
      if (e) sil += dRR(hxx - hw * s / 2 - e, ht - e, hw * s + 2 * e, hh * s + 2 * e, hr * s + e);
      const hl = hxx - hw * s / 2, hrx = hxx + hw * s / 2;
      if (!p.back) {
        if (hk === 0) hair += dP([[hl - 6 * s, ht + 90 * s], [hl - 6 * s, ht - 16 * s], [hrx + 6 * s, ht - 16 * s], [hrx + 6 * s, ht + 60 * s], [hxx + 30 * s, ht + 40 * s], [hxx - 50 * s, ht + 58 * s]]) + '|' + hc;
        else if (hk === 1) hair += dP([[hl - 8 * s, ht + hh * s * 0.85], [hl - 8 * s, ht - 20 * s], [hrx + 8 * s, ht - 20 * s], [hrx + 8 * s, ht + hh * s * 0.85], [hrx - 26 * s, ht + hh * s * 0.85], [hrx - 26 * s, ht + 44 * s], [hl + 26 * s, ht + 44 * s], [hl + 26 * s, ht + hh * s * 0.85]]) + '|' + hc;
        else if (hk === 2) hair += dP([[hl - 4 * s, ht + 46 * s], [hl - 4 * s, ht - 12 * s], [hrx + 4 * s, ht - 12 * s], [hrx + 4 * s, ht + 46 * s]]) + dC(hxx, ht - 30 * s, 44 * s) + '|' + hc;
        else if (hk === 3) hair += dP([[hl - 10 * s, ht + 34 * s], [hl - 10 * s, ht - 8 * s], [hrx + 10 * s, ht - 8 * s], [hrx + 70 * s, ht + 34 * s]]) + dR(hl - 10 * s, ht - 34 * s, hw * s + 20 * s, 30 * s) + '|' + TOPS[(i * 7) % TOPS.length];
        else hair += dP([[hl - 6 * s, ht + 70 * s], [hl - 2 * s, ht - 22 * s], [hxx, ht - 34 * s], [hrx + 2 * s, ht - 22 * s], [hrx + 6 * s, ht + 70 * s], [hxx + 40 * s, ht + 34 * s], [hxx - 40 * s, ht + 30 * s]]) + '|' + hc;
        hair += '\n';
        if (faces) {
          const [ex, ey, erx, ery] = D.eye, lk = (p.look ?? (h(13.3) - 0.5) * 0.6) * 10 * s, eyY = y + ey * s;
          eyes += dE(hxx - ex * s + lk, eyY, erx * s, ery * s) + dE(hxx + ex * s + lk, eyY, erx * s, ery * s);
          if (lod === 2) {
            const my = y + D.mouth * s;
            if (up > 0.3 || p.mouth === 'o') mouthO += dE(hxx + lk * 0.5, my + 6 * s, 20 * s, 24 * s);
            else if (p.mouth === 'line') mouthL += `M${f(hxx - 20 * s)} ${f(my)}H${f(hxx + 20 * s)}`;
            else mouthL += `M${f(hxx - 24 * s)} ${f(my - 4 * s)}Q${f(hxx)} ${f(my + 18 * s)} ${f(hxx + 24 * s)} ${f(my - 4 * s)}`;
          }
        }
      }
    }
    if (sil) out += P(sil, { fill: LINE });
    for (const k of ['leg', 'shoe', 'body', 'hand', 'head', 'hair']) for (const b of B.values()) if (b.kind === k) out += P(b.d, { fill: col(b.c) });
    if (hair) {
      const hb = new Map();
      for (const line of hair.split('\n')) { if (!line) continue; const [d, c] = line.split('|'); hb.set(c, (hb.get(c) || '') + d); }
      const sw = lod ? Math.max(1.2, 10 * row[0].s) : 0;
      for (const [c, d] of hb) out += P(d, sw ? { fill: col(c), stroke: LINE, 'stroke-width': f(sw), 'stroke-linejoin': 'round' } : { fill: col(c) });
    }
    if (eyes) out += P(eyes, { fill: LINE });
    if (mouthO) out += P(mouthO, { fill: '#7A2A3A', stroke: LINE, 'stroke-width': f(Math.max(1, 5 * row[0].s)) });
    if (mouthL) out += P(mouthL, ln(Math.max(1.2, 8 * row[0].s), LINE));
  }
  return out;
}
// a deterministic row of people from x0 to x1 (every ~dx*s/.5 px), skipping gaps
function crowdRow(x0, x1, y, s, opts = {}) {
  const out = [], step = (opts.dx || 300) * s / 0.5, seed = opts.seed || 1;
  let i = 0;
  for (let x = x0 + hash(seed) * step * 0.4; x < x1; x += step * (0.8 + 0.4 * hash(i * 2.1 + seed)), i++) {
    if (opts.gaps && opts.gaps.some(([a, b]) => x > a && x < b)) continue;
    if (opts.density !== undefined && hash(i * 4.3 + seed * 1.9) > opts.density) continue;
    const yy = y + (hash(i * 3.3 + seed) - 0.5) * (opts.jit ?? 14);
    out.push({ x: Math.round(x), y: Math.round(yy), s: opts.scaleAt ? opts.scaleAt(yy) : s, i: Math.floor(seed * 31 + i * 7), kid: opts.kid ?? hash(i * 6.1 + seed) > (opts.adults ?? 0), back: opts.back !== undefined ? opts.back : hash(i * 8.8 + seed) < (opts.backs ?? 0.15), walk: opts.walk, arms: opts.arms, look: opts.look });
  }
  return out;
}

// ================================================================= COINS
// batch of lying coins [[x, y, r], ...] -> 3 paths (dark silhouette, gold, glints). tint 0..1 darkens for night.
function coinBatch(list, tint = 0) {
  if (!list.length) return '';
  let sil = '', gold = '', gold2 = '', gl = '';
  list.forEach(([x, y, r, stand], i) => {
    const ry = stand ? r : r * 0.5;
    sil += dE(x, y + 1, r + 2.2, ry + 2.2);
    if (i % 3) gold += dE(x, y, r, ry); else gold2 += dE(x, y, r, ry);
    if (r > 5) gl += `M${f(x - r * 0.45)} ${f(y - ry * 0.25)}q${f(r * 0.3)} ${f(-ry * 0.4)} ${f(r * 0.65)} ${f(-ry * 0.35)}`;
  });
  return P(sil, { fill: '#5A3404' }) + P(gold, { fill: mix('#FFC93C', '#8A6A3A', tint) }) + P(gold2, { fill: mix('#F2B12A', '#7A5A30', tint) }) + P(gl, ln(2.2, mix('#FFF4C4', '#C8B88A', tint)));
}
// a little mound of coins to bury a character's feet (draw AFTER the character): feet at (x, y), scale s
function coinFeet(x, y, s = 0.5, seed = 1, tint = 0) {
  const w = 230 * s / 0.5, h = 46 * s / 0.5;
  let o = P(`M${f(x - w)} ${f(y + h * 0.35)}Q${f(x - w * 0.6)} ${f(y - h * 0.7)} ${f(x)} ${f(y - h * 0.8)}Q${f(x + w * 0.6)} ${f(y - h * 0.7)} ${f(x + w)} ${f(y + h * 0.35)}Z`, ol(mix('#E6A526', '#7A5A30', tint), 4 * s / 0.5));
  const L = [];
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 - 0.5, hh = 1 - (2 * u) ** 2; L.push([x + u * w * 1.7 + (hash(i + seed) - 0.5) * 18 * s, y - h * 0.55 * hh + (hash(i * 3 + seed) - 0.3) * 14 * s, (14 + 6 * hash(i * 7 + seed)) * s / 0.5]); }
  return o + coinBatch(L, tint);
}
// a coin pile (mound) with its base on y from x0 to x1, height h
function coinPile(x0, x1, y, h, seed = 1, tint = 0, n = 0) {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  let o = P(`M${f(x0)} ${f(y)}Q${f(x0 + w * 0.2)} ${f(y - h * 0.9)} ${f(cx)} ${f(y - h)}Q${f(x1 - w * 0.2)} ${f(y - h * 0.9)} ${f(x1)} ${f(y)}Z`, ol(mix('#E6A526', '#7A5A30', tint), 4));
  o += P(`M${f(x0 + w * 0.12)} ${f(y - h * 0.3)}Q${f(x0 + w * 0.3)} ${f(y - h * 0.8)} ${f(cx - w * 0.05)} ${f(y - h * 0.9)}`, ln(Math.max(3, h * 0.08), mix('#FFD45A', '#9A7A40', tint)));
  const L = [], N = n || Math.round(clamp(w / 22, 4, 40));
  for (let i = 0; i < N; i++) { const u = hash(i * 1.7 + seed), v = hash(i * 2.9 + seed); const xx = x0 + w * (0.08 + 0.84 * u), hh = 1 - (2 * (xx - cx) / w) ** 2; L.push([xx, y - h * hh * (0.15 + 0.8 * v), clamp(h * 0.16, 6, 20), hash(i * 5.1 + seed) < 0.15]); }
  return o + coinBatch(L, tint);
}

// ================================================================= SHARED OUTDOOR PROPS (all take pc = painter)
// puffy round tree: trunk + canopy of circles (outline-under-fill trick). base = ground y, s ~ 1 => ~360 px tall
function tree(x, base, s = 1, pc = (c) => c, o = {}) {
  const sway = o.sway || 0, c1 = o.col || '#5DBB63', c2 = o.hi || '#8FDB7E', c3 = o.shade || '#3F9A55';
  const lw = 6, cs = o.kind === 'tall' ? [[0, -300, 90], [-50, -220, 80], [50, -210, 82], [0, -160, 78], [0, -380, 70]] : o.kind === 'small' ? [[0, -150, 70], [-50, -110, 56], [50, -108, 58]] : [[0, -260, 110], [-90, -200, 92], [90, -196, 96], [-40, -150, 90], [50, -140, 86], [0, -330, 84]];
  const trunkH = o.kind === 'small' ? 90 : 160;
  let t_ = P(`M-22 0 L-14 ${-trunkH} L14 ${-trunkH} L22 0 Z`, ol(pc('#8A5A3A'), lw)) + P(`M-30 0 Q-22 -14 -18 -26 M30 0 Q22 -14 18 -26`, ln(lw, LINE));
  let sil = '', fil = '', hi = '', sh = '';
  for (const [cx, cy, r] of cs) { sil += dC(cx, cy, r + lw / 2); fil += dC(cx, cy, r - lw / 2); sh += dC(cx + r * 0.18, cy + r * 0.22, r * 0.72); }
  for (const [cx, cy, r] of cs.slice(0, 3)) hi += dC(cx - r * 0.3, cy - r * 0.32, r * 0.42);
  const canopy = P(sil, { fill: LINE }) + P(fil, { fill: pc(c3) }) + P(sh, { fill: pc(c1) }) + P(hi, { fill: pc(c2), opacity: 0.9 });
  return G(t_ + G(canopy, sway ? `rotate(${f(sway)} 0 ${-trunkH})` : null), tr(x, base, s));
}
function bush(x, base, s = 1, pc = (c) => c, col = '#4FAF5E', hi = '#86D97F') {
  const cs = [[-60, -40, 52], [0, -62, 62], [60, -40, 54]];
  let sil = '', fil = '', h_ = '';
  for (const [cx, cy, r] of cs) { sil += dC(cx, cy, r + 3); fil += dC(cx, cy, r - 3); h_ += dC(cx - r * 0.25, cy - r * 0.3, r * 0.4); }
  return G(P(sil + dR(-110, -40, 220, 40), { fill: LINE }) + P(fil + dR(-107, -42, 214, 39), { fill: pc(col) }) + P(h_, { fill: pc(hi), opacity: 0.9 }), tr(x, base, s));
}
function cloud(x, y, s = 1, col = '#FFFFFF', shade = '#DCEBFA') {
  return G(P('M-140 30 Q-150 -10 -100 -16 Q-90 -60 -40 -56 Q-10 -96 44 -70 Q90 -80 104 -34 Q150 -30 146 12 Q144 34 110 34 L-110 34 Q-138 34 -140 30 Z', { fill: col, stroke: LINE, 'stroke-width': 5, 'stroke-linejoin': 'round' }) + P('M-120 26 Q40 40 132 20 L130 30 Q60 40 -120 32 Z', { fill: shade }), tr(x, y, s));
}
// teal shepherd's-crook street lamp; base on the ground, head ~ y base - 500 s. on 0..1
function lampPost(x, base, s = 1, on = 0, pc = (c) => c) {
  const H = 500;
  let o = R(-16, -26, 32, 26, 4, ol(pc('#1E7A78'), 5)) + R(-9, -H + 40, 18, H - 60, 6, ol(pc('#2BA59E'), 5));
  o += P(`M0 ${-H + 44} Q0 ${-H - 20} 56 ${-H - 18} Q100 ${-H - 16} 100 ${-H + 24}`, ln(18, LINE)) + P(`M0 ${-H + 44} Q0 ${-H - 20} 56 ${-H - 18} Q100 ${-H - 16} 100 ${-H + 24}`, ln(9, pc('#2BA59E')));
  o += P(`M-14 ${-H + 120} q-22 -10 -26 -32 q10 4 26 12 Z`, ol(pc('#2BA59E'), 4));
  const lit = mix(pc('#6F7FA8'), '#FFF3B0', on);
  o += P(`M78 ${-H + 24} L122 ${-H + 24} L114 ${-H + 70} L86 ${-H + 70} Z`, ol(lit, 5)) + P(`M72 ${-H + 26} L128 ${-H + 26} L118 ${-H + 10} L82 ${-H + 10} Z`, ol(pc('#1E7A78'), 5)) + R(84, -H + 66, 32, 10, 3, ol(pc('#1E7A78'), 4));
  return G(o, tr(x, base, s));
}
// lamp light (world): halo at the head + a soft cone + ground pool. head = (x + 100 s, base - 476 s)
function lampLight(x, base, s, on, poolY, col = '#FFE08A') {
  if (on <= 0.01) return '';
  const hx_ = x + 100 * s, hy = base - 470 * s;
  return glow(hx_, hy, 110 * s, 90 * s, col, on * 1.3) + P(dP([[hx_ - 22 * s, hy + 8 * s], [hx_ + 22 * s, hy + 8 * s], [hx_ + 260 * s, poolY], [hx_ - 260 * s, poolY]]), { fill: col, opacity: op(0.12 * on) });
}
const lampPool = (x, y, rx, ry, on, col = '#FFE08A') => (on > 0.01 ? E(x, y, rx, ry, { fill: col, opacity: op(0.22 * on) }) + E(x, y, rx * 0.6, ry * 0.6, { fill: col, opacity: op(0.18 * on) }) : '');
// cute bubble car (side view, facing left; flip -> right). base = ground y; s 1 ~ 560 px long
function car(x, base, s = 1, col = '#E8505B', pc = (c) => c, o = {}) {
  const c = pc(col), dk = pc(mix(col, '#000000', 0.25)), lw = 6;
  let b = E(0, 0, 300, 20, { fill: '#000', opacity: 0.2 });
  b += P('M-270 -60 Q-282 -120 -230 -130 L-170 -140 Q-120 -230 -20 -236 L80 -236 Q170 -232 210 -150 L250 -140 Q286 -130 284 -80 L280 -52 Q276 -36 250 -36 L-250 -36 Q-272 -36 -270 -60 Z', ol(c, lw));
  b += P('M-250 -80 H270', ln(5, dk)) + P('M-150 -144 Q-112 -214 -30 -218 L-30 -144 Z M-10 -144 L-10 -218 L74 -218 Q150 -214 184 -144 Z', ol(o.night ? '#33447E' : pc('#BFE6FF'), 5));
  b += P('M-120 -150 L-80 -205 M40 -150 L70 -205', ln(7, '#FFFFFF', o.night ? 0.25 : 0.6));
  b += R(-30, -120, 40, 10, 5, ol(pc('#D8DDE6'), 3)) + R(120, -120, 40, 10, 5, ol(pc('#D8DDE6'), 3));
  const hz = o.hazard ? (Math.sin((o.t || 0) * 9) > 0 ? 1 : 0.15) : 0;
  b += E(-268, -92, 16, 20, ol(hz > 0.5 ? '#FFB020' : pc('#FFF3B0'), 4)) + R(262, -110, 22, 30, 6, ol(hz > 0.5 ? '#FF6A3C' : pc('#E8333C'), 4));
  for (const wx of [-170, 170]) b += CI(wx, -40, 56, ol(pc('#2A2633'), lw)) + CI(wx, -40, 26, ol(pc('#C9CED8'), 4)) + CI(wx, -40, 8, { fill: LINE });
  if (o.roof) b += o.roof;
  let g = G(b, tr(x, base, s) + (o.flip ? ' scale(-1 1)' : '') + (o.rot ? ` rotate(${f(o.rot)})` : ''));
  if (hz > 0.5) g += glow(x - (o.flip ? -268 : 268) * s, base - 92 * s, 80 * s, 60 * s, '#FFB020', 1);
  return g;
}
// wheelie bin; tipped 0..1 (falls left), lid open; spill = trash on the ground
function bin(x, base, s = 1, col = '#3E9A5A', pc = (c) => c, tip = 0, seed = 1) {
  const c = pc(col), dk = pc(mix(col, '#000000', 0.3));
  let b = P('M-56 -6 L-66 -190 L66 -190 L56 -6 Z', ol(c, 6)) + P('M-40 -170 V-30 M0 -170 V-30 M40 -170 V-30', ln(5, dk, 0.6)) + R(-74, -214, 148, 28, 8, ol(dk, 6));
  b += CI(-40, -6, 20, ol(pc('#2A2633'), 5)) + R(-30, -150, 60, 34, 6, ol(pc('#FFFFFF'), 4)) + P('M-14 -134 l8 8 l14 -16', ln(5, c));
  if (tip <= 0.01) return G(b, tr(x, base, s));
  let spill = '';
  if (tip > 0.5) {
    const k = (tip - 0.5) * 2;
    spill += E(-230, -4, 130 * k, 22 * k, { fill: pc('#6A5A4A'), opacity: 0.25 });
    spill += P('M-300 -8 q16 -22 34 -4 q-10 10 -34 4 Z', ol(pc('#FFE14D'), 4)) + R(-250, -30, 40, 26, 4, ol(pc('#E8505B'), 4)) + P('M-200 -6 l30 -26 l30 18 l-10 10 Z', ol(pc('#FFFFFF'), 4)) + CI(-160, -14, 14, ol(pc('#B8BEC8'), 4));
  }
  return G(spill + G(b, `rotate(${f(-84 * ease3(tip))} -56 -6)`), tr(x, base, s));
}
const ease3 = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
function hydrant(x, base, s = 1, pc = (c) => c) {
  return G(R(-40, -20, 80, 20, 5, ol(pc('#C8323C'), 5)) + R(-30, -120, 60, 104, 10, ol(pc('#E8443C'), 5)) + R(-48, -96, 96, 26, 10, ol(pc('#E8443C'), 5)) + P('M-30 -120 Q0 -160 30 -120 Z', ol(pc('#E8443C'), 5)) + R(-8, -164, 16, 16, 4, ol(pc('#C8323C'), 4)) + R(-16, -100, 8, 80, 4, { fill: '#FFFFFF', opacity: 0.35 }), tr(x, base, s));
}
// white picket fence from x0 to x1 at ground y, height h (px), gate gap [a, b]
function picketFence(x0, x1, y, h, pc = (c) => c, gate = null, broken = []) {
  const w = 22, gap = 12;
  let pk = '', rails = '';
  for (let x = x0; x < x1 - w; x += w + gap) {
    if (gate && x + w > gate[0] && x < gate[1]) continue;
    if (broken.some(([a, b]) => x + w > a && x < b)) continue;
    pk += `M${f(x)} ${f(y)}V${f(y - h + 10)}L${f(x + w / 2)} ${f(y - h)}L${f(x + w)} ${f(y - h + 10)}V${f(y)}Z`;
  }
  const segs = gate ? [[x0, gate[0]], [gate[1], x1]] : [[x0, x1]];
  for (const [a, b] of segs) rails += dR(a, y - h * 0.78, b - a, 10) + dR(a, y - h * 0.32, b - a, 10);
  return P(rails, ol(pc('#F4F1EA'), 4)) + P(pk, ol(pc('#FFFFFF'), 4));
}


// ================================================================= SKY + FAR LAYERS (shared by the outdoor camera sets)
const SKY = {
  day: [[0, '#3C8CEE'], [0.55, '#7CC2FA'], [1, '#D4EFFF']],
  evening: [[0, '#2C3888'], [0.3, '#7650A6'], [0.58, '#E4759A'], [0.8, '#FFA77A'], [1, '#FFDBA2']],
  night: [[0, '#0E1742'], [0.45, '#1D2D6C'], [0.8, '#31498E'], [1, '#4462A2']],
};
function stopCol(stops, u) {
  if (u <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (u <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (u - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  return stops[stops.length - 1][1];
}
// flat stepped sky bands (≈1 ms vs ≈15 ms for a full-frame gradient); draw at k ≈ .03
function skyBands(time, y0 = -700, y1 = 620, n = 20) {
  const st = SKY[time] || SKY.day, h = (y1 - y0) / n;
  let o = '';
  for (let i = 0; i < n; i++) o += R(-900, y0 + i * h - 1, 3720, h + 2, 0, { fill: stopCol(st, i / (n - 1)) });
  return R(-900, -2200, 3720, 1520, 0, { fill: st[0][1] }) + o + R(-900, y1, 3720, 2400, 0, { fill: st[st.length - 1][1] });
}
function stars(t, n = 90, x0 = -500, x1 = 2400, y0 = -900, y1 = 420, seed = 3) {
  let a = '', b = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(i * 1.37 + seed)), y = lerp(y0, y1, hash(i * 2.71 + seed) ** 1.4), r = 1.6 + 2.2 * hash(i * 5.3 + seed);
    if (i % 7 === 0) b += `M${f(x)} ${f(y - r * 2.4)}L${f(x + r * 0.7)} ${f(y - r * 0.7)}L${f(x + r * 2.4)} ${f(y)}L${f(x + r * 0.7)} ${f(y + r * 0.7)}L${f(x)} ${f(y + r * 2.4)}L${f(x - r * 0.7)} ${f(y + r * 0.7)}L${f(x - r * 2.4)} ${f(y)}L${f(x - r * 0.7)} ${f(y - r * 0.7)}Z`;
    else a += dC(x, y, r);
  }
  return P(a, { fill: '#FFF6D8', opacity: 0.85 }) + P(b, { fill: '#FFF6D8', opacity: f(0.55 + 0.45 * Math.sin(t * 2.3)) });
}
function moon(x, y, r, o_ = {}) {
  let m = glow(x, y, r * 2.6, r * 2.6, '#FFF3C8', 1.1) + CI(x, y, r * 1.18, { fill: '#FFF3C8', opacity: 0.16 });
  m += CI(x, y, r, ol('#FFF4CF', Math.max(4, r * 0.05))) + P(`M${f(x - r * 0.62)} ${f(y + r * 0.55)}A${f(r)} ${f(r)} 0 0 0 ${f(x + r * 0.95)} ${f(y + r * 0.2)}A${f(r * 1.1)} ${f(r * 1.1)} 0 0 1 ${f(x - r * 0.62)} ${f(y + r * 0.55)}Z`, { fill: '#F2DE9E' });
  m += P(dC(x - r * 0.3, y - r * 0.25, r * 0.18) + dC(x + r * 0.32, y + r * 0.05, r * 0.13) + dC(x - r * 0.05, y + r * 0.42, r * 0.1) + dC(x + r * 0.1, y - r * 0.5, r * 0.08), { fill: '#EAD292' });
  if (o_.face) m += P(`M${f(x - r * 0.35)} ${f(y + r * 0.2)}q${f(r * 0.35)} ${f(r * 0.25)} ${f(r * 0.7)} 0`, ln(r * 0.05, '#C9B06A'));
  return m;
}
function sunDisc(x, y, r, t, col = '#FFE27A') {
  let o = glow(x, y, r * 2.4, r * 2.4, col, 1.2);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.15, a2 = a + 0.13; o += P(`M${f(x + Math.cos(a) * r * 1.2)} ${f(y + Math.sin(a) * r * 1.2)}L${f(x + Math.cos(a) * r * 1.6)} ${f(y + Math.sin(a) * r * 1.6)}L${f(x + Math.cos(a2) * r * 1.2)} ${f(y + Math.sin(a2) * r * 1.2)}Z`, { fill: col, opacity: 0.55 }); }
  return o + CI(x, y, r, ol(col, 5)) + P(`M${f(x - r * 0.55)} ${f(y - r * 0.3)}Q${f(x - r * 0.3)} ${f(y - r * 0.65)} ${f(x + r * 0.1)} ${f(y - r * 0.7)}`, ln(r * 0.12, '#FFFFFF', 0.6));
}
// far town silhouette (draw at k ≈ .25): hills, roofs, the CITY HALL dome at x 900, the power plant at x 2350.
// lights: number | fn(x, y, i) for the tiny windows (night/evening). Returns svg in that layer's coords.
const FAR_COL = { day: ['#A9C3E8', '#9FCB9C', '#8FB0DC'], evening: ['#A9729E', '#8E6A8E', '#8A5E8E'], night: ['#2C3C78', '#22346A', '#263670'] };
function farTown(time, t, x0, x1, lights, base = 560) {
  const [bc, hc, dc] = FAR_COL[time] || FAR_COL.day;
  let hills = `M${f(x0 - 200)} ${base + 400}L${f(x0 - 200)} ${base - 40}`;
  for (let x = Math.floor((x0 - 200) / 300) * 300; x <= x1 + 300; x += 300) hills += `Q${f(x + 150)} ${f(base - 70 - 50 * hash(x * 0.01))} ${f(x + 300)} ${f(base - 40 - 30 * hash(x * 0.013 + 2))}`;
  hills += `L${f(x1 + 300)} ${base + 400}Z`;
  let o = P(hills, { fill: hc });
  let bld = '', win = '', i = 0;
  const lit = time !== 'day';
  for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120, i++) {
    const hh = hash(x * 0.0173), w = 70 + 50 * hash(x * 0.031), dt = Math.abs(x - 900) < 700 ? 1 : 0.45;
    if (Math.abs(x - 900) < 140 || Math.abs(x - 2350) < 200) continue;
    const h = 40 + (dt * 120 + 40) * hh, bx = x + 20 * hash(x * 0.07);
    bld += hash(x * 0.091) < 0.45 && dt < 1 ? `M${f(bx)} ${base}V${f(base - h)}L${f(bx + w / 2)} ${f(base - h - 34)}L${f(bx + w)} ${f(base - h)}V${base}Z` : dR(bx, base - h, w, h);
    if (lit) for (let yy = base - h + 14; yy < base - 14; yy += 24) for (let xx = bx + 10; xx < bx + w - 12; xx += 20) { const k = lightAt(lights, xx, yy, i), on = k * (hash(xx * 0.37 + yy * 0.11) < 0.55 ? 1 : 0); if (on > 0.4) win += dR(xx, yy, 8, 10); }
  }
  // CITY HALL (dome + clock tower) at x 900
  if (x0 < 1100 && x1 > 700) {
    bld += dR(780, base - 150, 240, 150) + dR(850, base - 210, 100, 70) + `M840 ${base - 210}Q900 ${base - 320} 960 ${base - 210}Z` + dR(895, base - 344, 10, 40);
  }
  // power plant: block + 2 chimneys at 2350 (red lights blink)
  let red = '';
  if (x0 < 2600 && x1 > 2100) {
    bld += dR(2200, base - 110, 300, 110) + dP([[2250, base - 110], [2264, base - 330], [2296, base - 330], [2310, base - 110]]) + dP([[2390, base - 110], [2402, base - 290], [2430, base - 290], [2442, base - 110]]);
    if (Math.sin(t * 3) > 0) red = dC(2280, base - 336, 7) + dC(2416, base - 296, 7);
  }
  o += P(bld, { fill: bc });
  if (win) o += P(win, { fill: '#FFD36E', opacity: 0.9 });
  if (red) o += P(red, { fill: '#FF4A4A' });
  return o;
}
// a row of puffy tree tops (draw at k ≈ .55)
function treeRow(x0, x1, base, pc, seed = 1, hMin = 150, hMax = 260, step = 150, skip = null) {
  let sil = '', fil = '', hi = '';
  for (let x = Math.floor(x0 / step) * step; x < x1; x += step) {
    if (skip && x > skip[0] && x < skip[1]) continue;
    const h = lerp(hMin, hMax, hash(x * 0.013 + seed)), r = 70 + 40 * hash(x * 0.021 + seed), xx = x + (hash(x * 0.05 + seed) - 0.5) * 50;
    for (const [dx, dy, rr] of [[0, -h, r], [-r * 0.7, -h + r * 0.5, r * 0.8], [r * 0.7, -h + r * 0.55, r * 0.78]]) { sil += dC(xx + dx, base + dy, rr + 3); fil += dC(xx + dx, base + dy, rr - 2); }
    hi += dC(xx - r * 0.3, base - h - r * 0.3, r * 0.4);
  }
  return P(sil + dR(x0 - 100, base - 120, x1 - x0 + 200, 400), { fill: LINE }) + P(fil + dR(x0 - 100, base - 117, x1 - x0 + 200, 400), { fill: pc('#3F9A5A') }) + P(hi, { fill: pc('#6CC070'), opacity: 0.8 });
}

// ================================================================= HOUSES
// window with white frame; lv 0..1 = light inside (night/evening). pane colours follow the painter.
function winD(x, y, w, h) { return { frame: dRR(x - 7, y - 7, w + 14, h + 14, 4), glass: dR(x, y, w, h), mull: `M${f(x + w / 2)} ${f(y)}V${f(y + h)}M${f(x)} ${f(y + h * 0.45)}H${f(x + w)}`, sill: dRR(x - 12, y + h + 5, w + 24, 11, 3), shine: `M${f(x + 6)} ${f(y + h - 8)}L${f(x + w * 0.38)} ${f(y + 6)}L${f(x + w * 0.55)} ${f(y + 6)}L${f(x + 6 + w * 0.17)} ${f(y + h - 8)}Z` }; }
// draws a list of windows [{x, y, w, h, lv, curtain}] -> svg (batched)
function windows(list, pc, glowOut) {
  let fr = '', sill = '', mull = '', sh = '', dark = '', curt = '';
  const lit = new Map();
  for (const wd of list) {
    const d = winD(wd.x, wd.y, wd.w, wd.h);
    fr += d.frame; sill += d.sill; mull += d.mull;
    const lv = wd.lv || 0;
    if (lv > 0.05) {
      const c = mix(pc.night ? '#2E3E70' : pc('#A9D8F5'), '#FFD36E', lv);
      lit.set(c, (lit.get(c) || '') + d.glass);
      if (wd.curtain) curt += `M${f(wd.x)} ${f(wd.y)}h${f(wd.w * 0.26)}q${f(-wd.w * 0.06)} ${f(wd.h * 0.5)} ${f(-wd.w * 0.12)} ${f(wd.h)}h${f(-wd.w * 0.14)}ZM${f(wd.x + wd.w)} ${f(wd.y)}h${f(-wd.w * 0.26)}q${f(wd.w * 0.06)} ${f(wd.h * 0.5)} ${f(wd.w * 0.12)} ${f(wd.h)}h${f(wd.w * 0.14)}Z`;
      if (glowOut && lv > 0.3) glowOut.push([wd.x + wd.w / 2, wd.y + wd.h / 2, wd.w, wd.h, lv]);
    } else { dark += d.glass; if (!pc.night) sh += d.shine; }
  }
  let o = P(fr, ol(pc('#FFFFFF'), 4));
  if (dark) o += P(dark, { fill: pc.night ? '#2B3A6C' : pc.eve ? '#D9A8B8' : pc('#A9D8F5') });
  for (const [c, d] of lit) o += P(d, { fill: c });
  if (curt) o += P(curt, { fill: '#FF9E6E', opacity: 0.75 });
  if (sh) o += P(sh, { fill: '#FFFFFF', opacity: 0.45 });
  return o + P(mull, ln(5, pc('#FFFFFF'))) + P(sill, ol(pc('#FFFFFF'), 3.5));
}
// glow blobs for lit windows (light layer)
const winGlows = (arr) => arr.map(([x, y, w, h, lv]) => E(x, y, w * 0.95, h * 0.8, { fill: '#FFC860', opacity: op(0.16 * lv) })).join('');
// generic suburban house. o: { w, floors 1|2, roof 'gable'|'hip', wall, roofC, door, shutter, chimney 'L'|'R', garage, porch, seed }
function house(x0, base, o, pc, L, glowOut, parm = 0) {
  const w = o.w, fl = o.floors || 1, eave = base - fl * 150 - 18, x1 = x0 + w, cx = x0 + w / 2, seed = o.seed || x0;
  const wall = pc(o.wall), roofC = pc(o.roofC), lw = 6;
  let s = '';
  const gw = o.garage ? 210 : 0, hx1 = x1 - gw;
  // chimney (behind the roof)
  if (o.chimney) { const chx = o.chimney === 'L' ? x0 + w * 0.2 : x1 - w * 0.25; s += R(chx, eave - 170, 52, 150, 0, ol(pc('#C1583C'), lw)) + R(chx, eave - 170, 52, 150, 0, { fill: 'url(#stnBrick)' }) + R(chx - 8, eave - 182, 68, 18, 3, ol(pc('#8A3A2A'), 5)); }
  // walls
  s += R(x0, eave, hx1 - x0, base - eave, 0, { fill: wall }) + R(x0, eave, hx1 - x0, base - eave, 0, { fill: 'url(#stnSiding)' }) + R(x0, eave, hx1 - x0, base - eave, 0, ln(lw));
  s += R(x0, eave, 14, base - eave, 0, { fill: pc('#FFFFFF') }) + R(hx1 - 14, eave, 14, base - eave, 0, { fill: pc('#FFFFFF') }) + R(x0, eave, hx1 - x0, base - eave, 0, ln(lw));
  // roof
  const rk = o.roof || 'gable';
  let roofD;
  if (rk === 'gable') roofD = `M${f(x0 - 28)} ${f(eave + 6)}L${f((x0 + hx1) / 2)} ${f(eave - 150)}L${f(hx1 + 28)} ${f(eave + 6)}Z`;
  else roofD = `M${f(x0 - 28)} ${f(eave + 6)}L${f(x0 + 70)} ${f(eave - 108)}L${f(hx1 - 70)} ${f(eave - 108)}L${f(hx1 + 28)} ${f(eave + 6)}Z`;
  s += P(roofD, { fill: roofC }) + P(roofD, { fill: 'url(#stnShingle)' }) + P(roofD, ol('none', lw));
  s += P(rk === 'gable' ? `M${f(x0 - 28)} ${f(eave + 6)}L${f((x0 + hx1) / 2)} ${f(eave - 150)}L${f(hx1 + 28)} ${f(eave + 6)}` : `M${f(x0 + 70)} ${f(eave - 108)}L${f(hx1 - 70)} ${f(eave - 108)}`, ln(10, pc(mix(o.roofC, '#000000', 0.3))));
  if (rk === 'gable') s += CI((x0 + hx1) / 2, eave - 62, 24, ol(pc('#FFFFFF'), 5)) + CI((x0 + hx1) / 2, eave - 62, 15, { fill: pc.night ? mix('#2B3A6C', '#FFD36E', lightAt(L, cx, eave, seed, 0) * 0.8) : pc('#A9D8F5') });
  // garage
  if (gw) {
    s += R(hx1, eave + 40, gw, base - eave - 40, 0, ol(wall, lw)) + R(hx1, eave + 40, gw, base - eave - 40, 0, { fill: 'url(#stnSiding)' });
    s += P(`M${f(hx1 - 10)} ${f(eave + 46)}L${f(hx1 + gw / 2)} ${f(eave - 10)}L${f(x1 + 14)} ${f(eave + 46)}Z`, ol(roofC, lw));
    s += R(hx1 + 24, base - 128, gw - 48, 128, 3, ol(pc('#F4F1EA'), 5)) + P(`M${f(hx1 + 24)} ${f(base - 96)}H${f(x1 - 24)}M${f(hx1 + 24)} ${f(base - 64)}H${f(x1 - 24)}M${f(hx1 + 24)} ${f(base - 32)}H${f(x1 - 24)}`, ln(3, pc('#C9C2B4')));
  }
  // windows + door
  const W = [];
  const dx = o.doorX ?? (x0 + (hx1 - x0) * (o.doorAt ?? 0.5));
  const nw = Math.max(2, Math.round((hx1 - x0) / 170));
  for (let r = 0; r < fl; r++) {
    const wy = base - 150 * (r + 1) + 28 - (r ? 6 : 0);
    for (let k = 0; k < nw; k++) {
      const wx = x0 + (hx1 - x0) * ((k + 0.5) / nw) - 36;
      if (r === 0 && Math.abs(wx + 36 - dx) < 90) continue;
      const i = seed + r * 10 + k;
      W.push({ x: wx, y: wy, w: 72, h: 88, lv: lightAt(L, wx, wy, i, 0) * (hash(i * 3.7) < 0.22 ? 0 : 1), curtain: hash(i * 1.9) < 0.6 });
    }
  }
  if (o.shutter) for (const wd of W) s += R(wd.x - 34, wd.y - 4, 22, wd.h + 8, 3, ol(pc(o.shutter), 3.5)) + R(wd.x + wd.w + 12, wd.y - 4, 22, wd.h + 8, 3, ol(pc(o.shutter), 3.5));
  s += windows(W, pc, glowOut);
  // door + stoop
  const dc = pc(o.door || '#E8505B');
  s += R(dx - 46, base - 136, 92, 136, 4, ol(pc('#FFFFFF'), 5)) + R(dx - 36, base - 126, 72, 126, 3, ol(dc, 4)) + R(dx - 24, base - 112, 48, 30, 3, ol(pc.night ? mix('#2B3A6C', '#FFD36E', lightAt(L, dx, base, seed + 99, 0)) : pc('#BFE6FF'), 3)) + CI(dx + 22, base - 58, 6, ol(pc('#FFC93C'), 2.5));
  s += P(`M${f(dx - 70)} ${f(base - 136)}L${f(dx)} ${f(base - 186)}L${f(dx + 70)} ${f(base - 136)}Z`, ol(roofC, 5));
  s += R(dx - 64, base - 4, 128, 14, 3, ol(pc('#E2DCD0'), 4));
  s += R(x0 - 6, base - 12, hx1 - x0 + 12 + gw, 14, 2, ol(pc('#B8B0A4'), 4));
  if (parm > 0.01) s += parmCap(roofD, x0 - 28, x1 + 28, eave, parm, rk === 'gable' ? (x0 + hx1) / 2 : null, eave - (rk === 'gable' ? 150 : 108));
  return s;
}
// parmesan dusting on a roof: a lumpy cream cap along the roof's top edges
function parmCap(_d, x0, x1, eave, k, peakX, peakY) {
  const th = 10 + 22 * k;
  let d;
  if (peakX !== null && peakX !== undefined) d = `M${f(x0)} ${f(eave + 6)}L${f(peakX)} ${f(peakY)}L${f(x1)} ${f(eave + 6)}L${f(x1 - th * 1.6)} ${f(eave + 6)}L${f(peakX)} ${f(peakY + th * 1.3)}L${f(x0 + th * 1.6)} ${f(eave + 6)}Z`;
  else d = `M${f(x0)} ${f(eave + 6)}L${f(x0 + 98)} ${f(peakY)}L${f(x1 - 98)} ${f(peakY)}L${f(x1)} ${f(eave + 6)}L${f(x1 - th)} ${f(eave + 6)}L${f(x1 - 98 - th * 0.3)} ${f(peakY + th)}L${f(x0 + 98 + th * 0.3)} ${f(peakY + th)}L${f(x0 + th)} ${f(eave + 6)}Z`;
  return P(d, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: op(0.4 + 0.6 * k) });
}

// ================================================================= 1. STREET — Juniper Lane (camera set)
// Side view across the street. Depth via scaleAt(y) = .5 (y - 330) / 650: house row base 600 (s .208) · yards 600..690 ·
// far sidewalk 692..732 (stand line y 712, s .294) · far curb face 732..744 · road 744..930 (far parking lane y ~772,
// centre dashes 838, near lane ~880) · near curb top 930..946 · near sidewalk 946..1110 (MAIN stand line y 980, s .5) · verge.
// World x −4300 … 7600 (houses · side street at 4300..4900 · trees). Features (x): hero's house #27 150..910 · Mr. Grubb's
//   cottage + garden 1000..1960 (fence y 684, gate 1395..1475, petunia bed strip in front of the fence + by the house) ·
//   aqua house 2050 · ice-cream van MR. SWIRL at the NEAR curb 2280..3080 · MO'S MART 3200..4100 (TV in the window) ·
//   side street 4300..4880 (crosswalk, stop sign) · houses to both ends. Lamps x −3100 −1480 170 1830 3120 5050 6650;
//   power poles x −3900 −2300 −650 1080 2650 4220 5850 (3 wires: SPOTS.street.wireY(i, x)).
// Parallax: sky k .03 · stars/moon/sun .04 · clouds .08 · far town .25 · tree row .55 · street 1 · fg posts/bushes 1.25.
// Layers (in order): bg · mid (houses, yards, sidewalks, road) · [yard] · fence (fences, front beds, lamps, poles, wires,
//   far pedestrians) · [back] · street (far-curb cars, bins, gutter coins, ankle coins) · river (golden river surface) ·
//   [road] (floating cars/bins, road characters, the belt) · riverFront (wave crest) · front (near curb, the van, near
//   bins, coin dunes) · [after] (main line y 980) · fg · light (lamp halos/cones, window glows, TV glow).
// o: { time 'day'|'evening'|'night', lamps 0..1 | fn(x) (street lamps; default night 1, evening .8, day 0),
//      windows 0..1 | fn(x, y, i) (house windows; default night .9, evening .45), coins 0..1 (.0-.33 gutters, -.66 ankle-deep
//      coin ground, -1 golden river), chaos 0..1, belt (reserve the far parking lane, open the hero's window), petunias
//      'full'|'eaten'|'parmesan'|'regrown', van (default true), vanEaten 0..1, crowd 0..1 (pedestrians), parmesan 0..1,
//      fg (default true), flow (river speed px/s, default 260) }
const SL = { yh: 330, base: 600, sw0: 692, sw1: 732, curb: 744, mid: 838, near: 930, nsw: 946, main: 980, vg: 1110, x0: -4300, x1: 7600 };
const stScale = (y) => r3(0.5 * (y - SL.yh) / (SL.main - SL.yh));
const ST_LAMPS = [-3100, -1480, 170, 1830, 3120, 5050, 6650];
const ST_FG_LAMPS = [-2600, 5200];
const ST_POLES = [-3900, -2300, -650, 1080, 2650, 4220, 5850];
const WIRES = [{ y: 72, sag: 74 }, { y: 112, sag: 66 }, { y: 162, sag: 52 }];
function wireY(i, x) {
  const w = WIRES[i] || WIRES[0];
  let a = ST_POLES[0], b = ST_POLES[ST_POLES.length - 1];
  for (let k = 0; k < ST_POLES.length - 1; k++) if (x >= ST_POLES[k] && x <= ST_POLES[k + 1]) { a = ST_POLES[k]; b = ST_POLES[k + 1]; }
  const u = clamp((x - a) / (b - a), 0, 1);
  return Math.round(w.y + w.sag * 4 * u * (1 - u));
}
const ST_HOUSES = [
  { x0: -4150, w: 600, floors: 2, roof: 'hip', wall: '#A8E0C4', roofC: '#3F6E8C', door: '#E8505B', shutter: '#3F6E8C' },
  { x0: -3420, w: 640, floors: 1, roof: 'gable', wall: '#FFC3A0', roofC: '#8A4A5A', door: '#2E6FD8', garage: true },
  { x0: -2640, w: 620, floors: 2, roof: 'gable', wall: '#CDB8F0', roofC: '#4C4A7A', door: '#FFC93C', chimney: 'R' },
  { x0: -1880, w: 600, floors: 1, roof: 'hip', wall: '#A9D2F2', roofC: '#5A4A3A', door: '#E8505B', garage: true, shutter: '#5A4A3A' },
  { x0: -880, w: 620, floors: 2, roof: 'gable', wall: '#F7A8A0', roofC: '#3E5A7A', door: '#FFFFFF', chimney: 'L' },
  { x0: 2050, w: 640, floors: 2, roof: 'hip', wall: '#9ED9D2', roofC: '#7A3E5A', door: '#FFC93C', shutter: '#7A3E5A' },
  { x0: 5000, w: 640, floors: 2, roof: 'gable', wall: '#FFE0A8', roofC: '#5A6A3A', door: '#3FA06A', chimney: 'L' },
  { x0: 5780, w: 640, floors: 1, roof: 'hip', wall: '#D8C8F8', roofC: '#3A4A6A', door: '#E8505B', garage: true },
  { x0: 6560, w: 620, floors: 2, roof: 'gable', wall: '#B8E8F0', roofC: '#8A4A3A', door: '#FFC93C', shutter: '#8A4A3A' },
];
const ST_TREES = [[-3490, 660, 0.62, 'tall'], [-1080, 664, 0.95], [40, 660, 0.9], [2860, 650, 1], [3040, 690, 0.55, 'small'], [7300, 640, 1.05], [-4300, 650, 0.9]];
const ST_CARS = [[-3150, '#4F86F7'], [-1650, '#FFC93C'], [-200, '#7AC27A'], [2300, '#E8505B'], [5350, '#B06BFF'], [6300, '#FF8A5C']];
const VAN = { x: 2680, base: 940, s: r3(stScale(940) * 1.3) };
const HERO = { x0: 150, x1: 910, gx0: 600, eave: 318, ridge: 202, peak: 150, door: 410, win: [680, 330, 150, 100] };
// ---------------------------------------------------------------- the hero's house #27 (far facade; matches sets_house)
function heroHouse(pc, L, glowOut, o = {}) {
  const H = HERO, base = SL.base, lw = 6;
  const wall = pc('#F4D58A'), roof = pc('#5E4C92'), roofS = pc('#48397A'), cap = pc('#3A2E63'), teal = pc('#2BA59E'), wh = pc('#FFFFFF');
  let s = '';
  // chimney (left end of the ridge) + antenna (near the right gable)
  s += R(196, 118, 64, 150, 0, ol(pc('#C1583C'), lw)) + R(196, 118, 64, 150, 0, { fill: 'url(#stnBrick)' }) + R(188, 104, 80, 20, 3, ol(pc('#8A3A2A'), 5));
  s += P('M560 202 V96 M528 122 H592 M536 142 H584 M544 162 H576', ln(5, pc('#B8C0CC'))) + P('M560 202 V96', ln(2, '#FFFFFF', 0.5));
  // main block walls
  s += R(H.x0, H.eave, H.gx0 - H.x0, base - H.eave, 0, { fill: wall }) + R(H.x0, H.eave, H.gx0 - H.x0, base - H.eave, 0, { fill: 'url(#stnSiding)' });
  s += R(H.x0, H.eave, 14, base - H.eave, 0, { fill: wh }) + R(H.x0, H.eave, H.gx0 - H.x0, base - H.eave, 0, ln(lw));
  // main side-gable roof (band)
  const mr = `M${H.x0 - 30} ${H.eave + 6}L${H.x0 - 4} ${H.ridge}H${H.gx0 + 40}V${H.eave + 6}Z`;
  s += P(mr, { fill: roof }) + P(mr, { fill: 'url(#stnShingle)' }) + P(mr, ol('none', lw)) + R(H.x0 - 6, H.ridge - 8, H.gx0 - H.x0 + 50, 14, 4, ol(cap, 4));
  s += R(H.x0 - 30, H.eave, H.gx0 - H.x0 + 70, 12, 2, ol(wh, 4));
  // front gable section (right)
  s += R(H.gx0, H.eave, H.x1 - H.gx0, base - H.eave, 0, { fill: wall }) + R(H.gx0, H.eave, H.x1 - H.gx0, base - H.eave, 0, { fill: 'url(#stnSiding)' });
  s += R(H.gx0, H.eave, 14, base - H.eave, 0, { fill: wh }) + R(H.x1 - 14, H.eave, 14, base - H.eave, 0, { fill: wh }) + R(H.gx0, H.eave, H.x1 - H.gx0, base - H.eave, 0, ln(lw));
  const gc = (H.gx0 + H.x1) / 2;
  s += P(`M${H.gx0} ${H.eave}L${gc} ${H.peak + 22}L${H.x1} ${H.eave}Z`, { fill: wall }) + P(`M${H.gx0} ${H.eave}L${gc} ${H.peak + 22}L${H.x1} ${H.eave}Z`, { fill: 'url(#stnSiding)' });
  const gr = `M${H.gx0 - 34} ${H.eave + 8}L${gc} ${H.peak - 6}L${H.x1 + 34} ${H.eave + 8}L${H.x1 + 6} ${H.eave + 8}L${gc} ${H.peak + 24}L${H.gx0 - 6} ${H.eave + 8}Z`;
  s += P(gr, ol(roof, lw)) + P(`M${H.gx0 - 34} ${H.eave + 8}L${gc} ${H.peak - 6}L${H.x1 + 34} ${H.eave + 8}`, ln(9, cap)) + P(`M${H.gx0 - 4} ${H.eave + 6}L${gc} ${H.peak + 26}L${H.x1 + 4} ${H.eave + 6}`, ln(6, wh));
  s += P(`M${H.gx0} ${H.eave}L${gc} ${H.peak + 22}L${H.x1} ${H.eave}`, ln(3, LINE));
  // windows: Lulu (upstairs left, pink curtains + star), small upstairs window, hero (gable, double + flower box), ground floor
  const lv = (x, y, i, d = 0) => lightAt(L, x, y, i, d);
  const W = [
    { x: 226, y: 350, w: 84, h: 84, lv: lv(268, 390, 1), curtain: true },
    { x: 440, y: 356, w: 62, h: 74, lv: lv(470, 390, 2) * 0.6 },
    { x: 184, y: 470, w: 84, h: 92, lv: lv(226, 510, 3) },
    { x: 664, y: 462, w: 180, h: 100, lv: lv(754, 510, 4) },
  ];
  // shutters (ground floor)
  s += R(150 + 8, 466, 22, 100, 3, ol(teal, 3.5)) + R(282, 466, 22, 100, 3, ol(teal, 3.5)) + R(634, 458, 24, 108, 3, ol(teal, 3.5)) + R(850, 458, 24, 108, 3, ol(teal, 3.5));
  s += windows(W, pc, glowOut);
  // Lulu's pink curtains + star sticker
  s += P('M226 350 h20 q-6 40 -8 84 h-12 Z M310 350 h-20 q6 40 8 84 h12 Z', { fill: pc('#FF9EC4') }) + P('M300 362 l3 7 l8 0 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 l8 0 Z', ol(pc('#FFE14D'), 2));
  // the hero's double window in the gable (open when the belt runs) + teal flower box
  const [hx, hy, hw, hh] = H.win, hl = lv(hx + hw / 2, hy + hh / 2, 5, 0), beltOn = !!o.belt;
  s += R(hx - 9, hy - 9, hw + 18, hh + 18, 5, ol(wh, 5));
  const glass = beltOn ? '#FFF1C4' : hl > 0.05 ? mix(pc.night ? '#2E3E70' : pc('#A9D8F5'), '#FFD36E', hl) : pc.night ? '#2B3A6C' : pc.eve ? '#D9A8B8' : pc('#A9D8F5');
  s += R(hx, hy, hw, hh, 2, { fill: glass });
  if (beltOn) { s += ['#FF4D6D', '#FF9A3C', '#FFE14D', '#4CD964', '#3DA5FF', '#A24BFF'].map((c, i) => R(hx + 4, hy + hh - 40 + i * 6, hw - 8, 6, 0, { fill: c })).join('') + glow(hx + hw / 2, hy + hh - 20, hw * 0.7, 40, '#FFFFFF', 1.4); s += P(`M${hx} ${hy}L${hx - 26} ${hy + 8}V${hy + hh + 6}L${hx} ${hy + hh}Z M${hx + hw} ${hy}L${hx + hw + 26} ${hy + 8}V${hy + hh + 6}L${hx + hw} ${hy + hh}Z`, ol(pc('#CFE9F7'), 4)); if (glowOut) glowOut.push([hx + hw / 2, hy + hh / 2, hw * 1.4, hh * 1.4, 1]); }
  else s += P(`M${hx + hw / 2} ${hy}V${hy + hh}M${hx} ${hy + hh * 0.45}H${hx + hw}`, ln(6, wh)) + (pc.night || hl > 0.05 ? '' : P(`M${hx + 8} ${hy + hh - 8}L${hx + 40} ${hy + 6}L${hx + 56} ${hy + 6}L${hx + 24} ${hy + hh - 8}Z`, { fill: '#FFFFFF', opacity: 0.45 }));
  if (hl > 0.3 && glowOut && !beltOn) glowOut.push([hx + hw / 2, hy + hh / 2, hw, hh, hl]);
  s += R(hx - 14, hy + hh + 6, hw + 28, 24, 4, ol(teal, 4)) + P(dC(hx + 6, hy + hh + 2, 9) + dC(hx + 34, hy + hh, 8) + dC(hx + 64, hy + hh + 3, 9) + dC(hx + 96, hy + hh, 8) + dC(hx + 126, hy + hh + 2, 9) + dC(hx + 150, hy + hh, 8), ol(pc('#FF7AA8'), 3)) + P(dC(hx + 20, hy + hh + 4, 6) + dC(hx + 80, hy + hh + 5, 6) + dC(hx + 138, hy + hh + 4, 6), { fill: pc('#5DBB63') });
  // porch (left of centre): plum roof, 2 white posts, grey-blue boards, 3 steps, teal door #27, porch light
  const pl = lv(H.door, 470, 6, pc.night ? 1 : 0);
  s += R(300, 576, 230, 24, 0, ol(pc('#A9B4C8'), 5)) + P('M300 588 H530', ln(2.5, pc('#7E8AA2')));
  s += R(372, 452, 76, 128, 4, ol(wh, 5)) + R(380, 460, 60, 120, 3, ol(teal, 4)) + CI(410, 486, 13, ol(pc.night ? mix('#2B3A6C', '#FFD36E', pl) : pc('#BFE6FF'), 3)) + CI(432, 530, 5, ol(pc('#FFC93C'), 2.5));
  s += R(460, 478, 32, 26, 4, ol(wh, 3)) + TF('27', 476, 498, 19, pc('#2A2246'));
  s += R(352, 468, 14, 22, 4, ol(mix(pc('#FFF3B0'), '#FFF3B0', pl), 3));
  s += R(308, 446, 14, 132, 2, ol(wh, 4)) + R(508, 446, 14, 132, 2, ol(wh, 4));
  s += P('M286 450 L300 418 L530 418 L544 450 Z', ol(roof, 5)) + P('M286 450 L300 418 L530 418 L544 450 Z', { fill: 'url(#stnShingle)' }) + R(284, 446, 262, 10, 2, ol(wh, 3.5));
  s += R(360, 600, 104, 12, 2, ol(wh, 3.5)) + R(352, 612, 120, 12, 2, ol(wh, 3.5)) + R(344, 624, 136, 12, 2, ol(wh, 3.5));
  if (pl > 0.05 && glowOut) glowOut.push([359, 479, 60, 50, pl * 1.5]);
  s += R(H.x0 - 6, base - 12, H.x1 - H.x0 + 12, 14, 2, ol(pc('#B8B0A4'), 4));
  if (o.parm > 0.01) s += parmCap('', H.x0 - 30, H.gx0 + 40, H.eave, o.parm, null, H.ridge + 98) + parmCap('', H.gx0 - 34, H.x1 + 34, H.eave + 2, o.parm, gc, H.peak - 6);
  return s;
}
// ---------------------------------------------------------------- Mr. Grubb's cottage + petunias
const GRUBB = { x0: 1150, x1: 1800, fx0: 1000, fx1: 1960, fy: 684, gate: [1395, 1475], door: 1435 };
// petunia clusters along a strip: state 'full'|'eaten'|'parmesan'|'regrown'
function petunias(x0, x1, y, h, state, pc, seed = 1, t = 0) {
  const st = state || 'full', big = st === 'regrown' ? 1.3 : 1, eaten = st === 'eaten';
  let leaf = '', leafSil = '', fl = new Map(), ctr = '', stem = '', parm = '', slime = '';
  const cols = st === 'regrown' ? ['#FF5FA2', '#B06BFF', '#FFFFFF', '#FF8AD0', '#FF4A6E', '#FFB020'] : ['#FF6FB0', '#B07BFF', '#FFFFFF', '#FF9ED0'];
  const n = Math.max(2, Math.round((x1 - x0) / (34 * big)));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u + (hash(i + seed) - 0.5) * 10, r = (18 + 8 * hash(i * 3.1 + seed)) * big * h / 40;
    const lr = eaten ? r * 0.45 : r;
    leafSil += dE(x, y - lr * 0.55, lr + 4, lr * 0.7 + 4); leaf += dE(x, y - lr * 0.55, lr, lr * 0.7);
    if (eaten) {
      stem += `M${f(x - 4)} ${f(y - lr)}l-3 ${f(-h * 0.5)}M${f(x + 6)} ${f(y - lr)}l4 ${f(-h * 0.45)}`;
      if (hash(i * 5.3 + seed) < 0.3) { const c = cols[i % cols.length]; fl.set(c, (fl.get(c) || '') + dE(x + 14, y + 6, 6, 3)); }
      continue;
    }
    const nf = st === 'regrown' ? 3 : 2;
    for (let k = 0; k < nf; k++) {
      const fx = x + (k - (nf - 1) / 2) * r * 0.9 + (hash(i * 7 + k) - 0.5) * 6, fy = y - lr * (0.95 + 0.4 * hash(i * 11 + k)) + Math.sin(t * 1.5 + i) * 1.5, fr = r * 0.52 * (st === 'regrown' && hash(i * 13 + k) < 0.2 ? 1.6 : 1);
      const c = cols[Math.floor(hash(i * 2.3 + k * 1.7 + seed) * cols.length)];
      let d = '';
      for (let p = 0; p < 5; p++) { const a = (p / 5) * TAU - Math.PI / 2; d += dC(fx + Math.cos(a) * fr * 0.55, fy + Math.sin(a) * fr * 0.5, fr * 0.5); }
      fl.set(c, (fl.get(c) || '') + d);
      ctr += dC(fx, fy, fr * 0.22);
      if (st === 'parmesan') parm += `M${f(fx - fr * 0.75)} ${f(fy - fr * 0.25)}q${f(fr * 0.3)} ${f(-fr * 0.6)} ${f(fr * 0.75)} ${f(-fr * 0.45)}q${f(fr * 0.5)} ${f(-fr * 0.1)} ${f(fr * 0.75)} ${f(fr * 0.4)}Z`;
    }
    if (st === 'parmesan') parm += `M${f(x - lr * 0.8)} ${f(y - lr * 0.3)}q${f(lr * 0.4)} ${f(-lr * 0.5)} ${f(lr * 0.8)} ${f(-lr * 0.4)}q${f(lr * 0.5)} ${f(-lr * 0.1)} ${f(lr * 0.8)} ${f(lr * 0.35)}Z`;
  }
  if (eaten) slime = `M${f(x0)} ${f(y - 3)}Q${f((x0 + x1) / 2)} ${f(y - 12)} ${f(x1)} ${f(y - 4)}`;
  let o = P(dR(x0 - 8, y - 6, x1 - x0 + 16, 12), ol(pc('#8A5A3A'), 4)) + P(leafSil, { fill: LINE }) + P(leaf, { fill: pc(eaten ? '#6AA85A' : '#4FAF5E') });
  if (stem) o += P(stem, ln(3, pc('#4A8A4A')));
  for (const [c, d] of fl) o += P(d, { fill: pc(c), stroke: LINE, 'stroke-width': 2 });
  if (ctr) o += P(ctr, { fill: pc('#FFE14D') });
  if (slime) o += P(slime, ln(7, '#DFFAF0', 0.7)) + P(slime, ln(2.5, '#FFFFFF', 0.9));
  if (parm) o += P(parm, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }) + P(Array.from({ length: Math.round((x1 - x0) / 6) }, (_, i) => dC(x0 + hash(i * 1.7 + seed) * (x1 - x0), y - h * 1.3 * hash(i * 2.9), 1.8 + 1.2 * hash(i * 4.4))).join(''), { fill: '#F2DE9E' });
  if (st === 'regrown') o += Array.from({ length: Math.round((x1 - x0) / 90) }, (_, i) => { const sx = x0 + hash(i * 3.3 + seed) * (x1 - x0), sy = y - h * (1.3 + 0.6 * hash(i * 4.1)), r = 6 + 4 * Math.abs(Math.sin(t * 4 + i)); return P(`M${f(sx)} ${f(sy - r)}L${f(sx + r * 0.3)} ${f(sy - r * 0.3)}L${f(sx + r)} ${f(sy)}L${f(sx + r * 0.3)} ${f(sy + r * 0.3)}L${f(sx)} ${f(sy + r)}L${f(sx - r * 0.3)} ${f(sy + r * 0.3)}L${f(sx - r)} ${f(sy)}L${f(sx - r * 0.3)} ${f(sy - r * 0.3)}Z`, { fill: '#FFF6B0' }); }).join('');
  return o;
}
function grubbHouse(pc, L, glowOut, o = {}) {
  const g = GRUBB, base = SL.base, eave = 420, lw = 6, cx = (g.x0 + g.x1) / 2;
  const wall = pc('#BFE3A8'), roof = pc('#7A4A3A');
  let s = R(g.x0, eave, g.x1 - g.x0, base - eave, 0, { fill: wall }) + R(g.x0, eave, g.x1 - g.x0, base - eave, 0, { fill: 'url(#stnSiding)' }) + R(g.x0, eave, g.x1 - g.x0, base - eave, 0, ln(lw));
  const rd = `M${g.x0 - 34} ${eave + 8}L${cx} ${eave - 230}L${g.x1 + 34} ${eave + 8}Z`;
  s += R(g.x1 - 190, eave - 190, 46, 120, 0, ol(pc('#B8634A'), lw)) + R(g.x1 - 196, eave - 200, 58, 16, 3, ol(pc('#7A3A2A'), 5));
  s += P(rd, { fill: roof }) + P(rd, { fill: 'url(#stnShingle)' }) + P(rd, ol('none', lw)) + P(`M${g.x0 - 34} ${eave + 8}L${cx} ${eave - 230}L${g.x1 + 34} ${eave + 8}`, ln(10, pc('#5A3428')));
  // dormer
  s += R(cx - 70, eave - 110, 140, 96, 0, ol(wall, 5)) + P(`M${cx - 92} ${eave - 104}L${cx} ${eave - 168}L${cx + 92} ${eave - 104}Z`, ol(roof, 5));
  const W = [{ x: cx - 40, y: eave - 96, w: 80, h: 70, lv: lightAt(L, cx, eave - 60, 21, 0), curtain: true }, { x: g.x0 + 60, y: 456, w: 96, h: 96, lv: lightAt(L, g.x0 + 100, 500, 22, 0), curtain: true }, { x: g.x1 - 156, y: 456, w: 96, h: 96, lv: lightAt(L, g.x1 - 100, 500, 23, 0), curtain: true }];
  s += windows(W, pc, glowOut);
  for (const wd of W.slice(1)) s += R(wd.x - 30, wd.y - 4, 20, wd.h + 8, 3, ol(pc('#5A8A4A'), 3.5)) + R(wd.x + wd.w + 10, wd.y - 4, 20, wd.h + 8, 3, ol(pc('#5A8A4A'), 3.5));
  // window boxes with petunias
  for (const wd of W.slice(1)) s += R(wd.x - 10, wd.y + wd.h + 12, wd.w + 20, 22, 4, ol(pc('#8A5A3A'), 4)) + petunias(wd.x - 4, wd.x + wd.w + 4, wd.y + wd.h + 14, 26, o.petunias, pc, wd.x, o.t);
  // red door + round top
  s += P(`M${g.door - 44} ${base}V${base - 110}Q${g.door - 44} ${base - 150} ${g.door} ${base - 150}Q${g.door + 44} ${base - 150} ${g.door + 44} ${base - 110}V${base}Z`, ol(pc('#D8443C'), 5)) + CI(g.door, base - 112, 14, ol(pc('#BFE6FF'), 3)) + CI(g.door + 26, base - 66, 5, ol(pc('#FFC93C'), 2.5));
  s += R(g.door - 100, base - 60, 30, 34, 4, ol(pc('#FFFFFF'), 3)) + TF('29', g.door - 85, base - 37, 16, pc('#2A2246'));
  s += R(g.x0 - 6, base - 12, g.x1 - g.x0 + 12, 14, 2, ol(pc('#B8B0A4'), 4));
  if (o.parm > 0.01) s += parmCap('', g.x0 - 34, g.x1 + 34, eave + 2, o.parm, cx, eave - 230);
  return s;
}
// ---------------------------------------------------------------- MO'S MART (corner shop) — TV in the window
const SHOP = { x0: 3200, x1: 4100, top: 330, win: [3236, 418, 560, 168], tv: { x: 3270, y: 446, w: 206, h: 116 } };
function shop(pc, L, glowOut, t, o = {}) {
  const sp = SHOP, base = SL.base, lw = 6, lit = pc.time === 'day' ? 0 : lightAt(o.shopLight, sp.x0, 400, 77, 1);
  let s = R(sp.x0, sp.top, sp.x1 - sp.x0, base - sp.top, 0, { fill: pc('#D9714E') }) + R(sp.x0, sp.top, sp.x1 - sp.x0, base - sp.top, 0, { fill: 'url(#stnBrick)' }) + R(sp.x0, sp.top, sp.x1 - sp.x0, base - sp.top, 0, ln(lw));
  // parapet + sign
  s += R(sp.x0 - 14, sp.top - 22, sp.x1 - sp.x0 + 28, 30, 3, ol(pc('#F2E6D6'), 5)) + R(sp.x0 + 130, sp.top - 92, 640, 82, 12, ol(pc('#2BA59E'), 6)) + R(sp.x0 + 142, sp.top - 80, 616, 58, 8, { fill: 'none', stroke: pc('#FFFFFF'), 'stroke-width': 3, opacity: 0.6 });
  s += T("MO'S MART", sp.x0 + 450, sp.top - 32, 58, pc.night ? '#FFF1A8' : pc('#FFFFFF'), OUTL(8, LINE));
  if (pc.night && lit > 0.1) s += glow(sp.x0 + 450, sp.top - 50, 380, 80, '#7FFFF0', 0.6 * lit);
  s += R(sp.x0 + 40, sp.top + 18, 190, 40, 6, ol(pc('#FFE14D'), 4)) + TF('COLD DRINKS', sp.x0 + 135, sp.top + 46, 22, pc('#2A2246')) + R(sp.x1 - 230, sp.top + 18, 190, 40, 6, ol(pc('#FFFFFF'), 4)) + TF('OPEN 7–11', sp.x1 - 135, sp.top + 46, 22, pc('#E8333C'));
  // window: interior (warm), shelves, TV
  const [wx, wy, ww, wh] = sp.win;
  const inside = mix(pc('#FFF4DA'), '#FFE6A8', lit * 0.6);
  s += R(wx - 12, wy - 12, ww + 24, wh + 24, 6, ol(pc('#2BA59E'), 6)) + R(wx, wy, ww, wh, 0, { fill: pc.night && lit < 0.2 ? '#2B3A6C' : inside });
  // shelves with snacks (right part of the window)
  let snacks = '';
  for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const sx = wx + 300 + k * 36, sy = wy + 30 + r * 48; snacks += R(sx, sy, 28, 36 - (k % 2) * 8 + (k % 2) * 8, 4, ol(pc(['#E8505B', '#FFC93C', '#4F86F7', '#3FBF8F', '#B06BFF', '#FF8A5C', '#FFFFFF'][(k + r * 3) % 7]), 2.5)); }
  s += snacks + P(`M${wx + 290} ${wy + 68}H${wx + ww - 8}M${wx + 290} ${wy + 116}H${wx + ww - 8}M${wx + 290} ${wy + 164}H${wx + ww - 8}`, ln(5, pc('#8A6A4A')));
  // the TV on a stand (screen rect = SHOP.tv)
  const tv = sp.tv;
  s += R(tv.x - 14, tv.y - 14, tv.w + 28, tv.h + 28, 10, ol(pc('#24262E'), 5)) + R(tv.x + tv.w / 2 - 30, tv.y + tv.h + 14, 60, 10, 2, ol(pc('#24262E'), 3)) + R(tv.x + tv.w / 2 - 60, tv.y + tv.h + 22, 120, 10, 3, ol(pc('#3A3D48'), 3));
  if (o.tvOff) s += R(tv.x, tv.y, tv.w, tv.h, 2, { fill: '#1A1E2A' }) + P(`M${tv.x + 14} ${tv.y + tv.h - 14}L${tv.x + 70} ${tv.y + 12}L${tv.x + 90} ${tv.y + 12}L${tv.x + 34} ${tv.y + tv.h - 14}Z`, { fill: '#FFFFFF', opacity: 0.12 });
  else s += R(tv.x, tv.y, tv.w, tv.h, 2, { fill: '#3D6FD8' }) + R(tv.x, tv.y + tv.h - 30, tv.w, 30, 0, { fill: '#D7263D' }) + TF('NEWS', tv.x + 40, tv.y + tv.h - 9, 18, '#FFFFFF') + R(tv.x + 70, tv.y + 18, 80, 56, 6, { fill: '#8FB8FF', opacity: 0.7 });
  // window glare + posters
  s += P(`M${wx + 20} ${wy + wh - 6}L${wx + 120} ${wy + 6}L${wx + 160} ${wy + 6}L${wx + 60} ${wy + wh - 6}Z M${wx + 380} ${wy + wh - 6}L${wx + 450} ${wy + 6}L${wx + 470} ${wy + 6}L${wx + 400} ${wy + wh - 6}Z`, { fill: '#FFFFFF', opacity: pc.night ? 0.08 : 0.3 });
  s += G(R(-62, -50, 124, 100, 6, ol(pc('#FFFFFF'), 4)) + TF('BRAINROT', 0, -18, 17, pc('#A24BFF')) + TF('BASE', 0, 4, 20, pc('#A24BFF')) + R(-36, 14, 72, 26, 5, ol(pc('#FFB020'), 3)) + TF('GIFT CARDS', 0, 32, 11, pc('#2A2246')), tr(wx + 500, wy + 120, 0.75, -4));
  // door + OPEN sign
  s += R(3850, 402, 150, 198, 4, ol(pc('#2BA59E'), 6)) + R(3866, 418, 118, 150, 3, { fill: pc.night && lit < 0.2 ? '#2B3A6C' : inside }) + R(3966, 494, 10, 40, 4, ol(pc('#D8DDE6'), 3));
  const neon = lit > 0.1 && pc.time !== 'day';
  s += R(3878, 432, 92, 40, 10, { fill: 'none', stroke: neon ? '#FF5A7A' : pc('#B8505A'), 'stroke-width': 4 }) + TF('OPEN', 3924, 461, 26, neon ? '#FF7A94' : pc('#B8505A'));
  // striped awning over the window
  const ax0 = wx - 30, ax1 = 3830, ay = 360, ah = 46, n = 12, aw = (ax1 - ax0) / n;
  let a1 = '', a2 = '';
  for (let i = 0; i < n; i++) { const d = dP([[ax0 + i * aw, ay], [ax0 + (i + 1) * aw, ay], [ax0 + (i + 1) * aw, ay + ah], [ax0 + i * aw, ay + ah]]) + `M${f(ax0 + i * aw)} ${ay + ah}A${f(aw / 2)} ${f(aw * 0.4)} 0 0 0 ${f(ax0 + (i + 1) * aw)} ${ay + ah}Z`; if (i % 2) a2 += d; else a1 += d; }
  s += P(a1, { fill: pc('#2BA59E') }) + P(a2, { fill: pc('#FFFFFF') }) + P(`M${ax0} ${ay}H${ax1}V${ay + ah}` + Array.from({ length: n }, (_, i) => `A${f(aw / 2)} ${f(aw * 0.4)} 0 0 1 ${f(ax1 - (i + 1) * aw)} ${ay + ah}`).join('') + 'Z', ol('none', 5));
  s += R(sp.x0 - 6, base - 12, sp.x1 - sp.x0 + 12, 14, 2, ol(pc('#B8B0A4'), 4));
  // side wall receding toward the side street
  s += P(`M${sp.x1} ${sp.top - 8}L${sp.x1 + 70} ${sp.top + 40}L${sp.x1 + 70} ${base - 30}L${sp.x1} ${base}Z`, ol(pc('#B85A40'), 5));
  if (lit > 0.05 && glowOut) { glowOut.push([wx + ww / 2, wy + wh / 2, ww * 0.9, wh, lit * 1.1]); glowOut.push([3925, 500, 120, 150, lit]); }
  if (o.parm > 0.01) s += R(sp.x0 - 14, sp.top - 34, sp.x1 - sp.x0 + 28, 14 + 12 * o.parm, 6, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 4 }) + R(ax0 - 4, ay - 12 * o.parm - 4, ax1 - ax0 + 8, 10 + 10 * o.parm, 5, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 3.5 });
  return s;
}
// ---------------------------------------------------------------- MR. SWIRL ice-cream van (side view, facing left)
// origin = ground centre; s 1 ~ 1300 px long. eaten 0..1 (the fridge-rex swallowed the ice cream)
function iceVan(x, base, s, pc, t, eaten = 0, night = false) {
  const lw = 7, mint = pc('#A8E6D8'), pink = pc('#FF9EC4'), wh = pc('#FFFFFF'), e = clamp(eaten, 0, 1);
  let o = E(0, 6, 660, 30, { fill: '#000', opacity: 0.2 });
  // body
  o += P('M-640 -90 Q-650 -300 -560 -330 L-430 -360 Q-410 -470 -330 -480 L560 -480 Q640 -480 640 -400 L640 -90 Q640 -60 610 -60 L-610 -60 Q-640 -60 -640 -90 Z', ol(mint, lw));
  o += P('M-640 -170 H640 V-130 H-640 Z', { fill: pink }) + P('M-640 -170 H640 M-640 -130 H640', ln(4, LINE));
  o += P('M-600 -320 L-440 -348 Q-420 -440 -350 -448 L-300 -448 L-300 -320 Z', ol(night ? '#33447E' : pc('#BFE6FF'), 5)) + P('M-560 -330 L-470 -440', ln(8, '#FFFFFF', night ? 0.2 : 0.55));
  // serving window + awning + counter
  o += R(-220, -430, 640, 230, 10, ol(night ? mix('#2B3A6C', '#FFE6A8', 0.85) : pc('#FFF4DA'), 6));
  const sc = 'M-250 -440 H450 L470 -400' + Array.from({ length: 8 }, (_, i) => `A44 30 0 0 1 ${f(470 - (i + 1) * 90)} -400`).join('') + 'Z';
  let st = '';
  for (let i = 0; i < 8; i += 2) st += dP([[-250 + i * 87.5, -440], [-250 + (i + 1) * 87.5, -440], [-250 + (i + 1) * 87.5 + 2, -400], [-250 + i * 87.5 + 2, -400]]);
  o += P(sc, { fill: wh }) + P(st, { fill: pink }) + P(sc, ol('none', 5));
  o += R(-240, -210, 680, 26, 6, ol(pc('#FFFFFF'), 5));
  // menu board + cones on the counter (eaten -> gone)
  o += R(-180, -380, 200, 150, 10, ol(pc('#FFF8E6'), 4)) + TF('MENU', -80, -350, 26, pc('#E8508A'));
  for (let i = 0; i < 3; i++) o += CI(-140 + i * 60, -300, 18, ol(pc(['#FF9EC4', '#FFE9A8', '#8A5A3A'][i]), 3)) + P(`M${-152 + i * 60} -290 L${-140 + i * 60} -252 L${-128 + i * 60} -290 Z`, ol(pc('#E6A85A'), 3));
  if (e < 0.5) for (let i = 0; i < 4; i++) { const cx_ = 120 + i * 70; o += P(`M${cx_ - 18} -232 L${cx_} -186 L${cx_ + 18} -232 Z`, ol(pc('#E6A85A'), 4)) + CI(cx_, -248, 24, ol(pc(['#FF9EC4', '#FFFFFF', '#8A5A3A', '#A8E6D8'][i]), 4)); }
  else o += G(R(-90, -26, 180, 52, 8, ol(pc('#E8333C'), 4)) + T('SOLD OUT', 0, 12, 30, '#FFFFFF'), 'translate(230 -300) rotate(-6)');
  o += T('MR. SWIRL', 140, -96, 64, pc('#E8508A'), OUTL(9, LINE));
  // roof: speaker + the giant swirl cone (bitten / gone)
  o += R(-300, -500, 80, 26, 6, ol(pc('#D8DDE6'), 5)) + P('M-300 -500 L-340 -540 L-340 -470 Z', ol(pc('#D8DDE6'), 4));
  if (e < 0.98) {
    const k = 1 - e * 0.6;
    let cone = P('M-60 -470 L0 -660 L60 -470 Z', ol(pc('#E6A85A'), 6)) + P('M-40 -530 L30 -560 M-30 -500 L40 -530 M-10 -610 L20 -620', ln(4, pc('#C2843A')));
    let sw = P('M-110 -650 Q-130 -720 -60 -730 Q-80 -800 0 -810 Q-10 -870 50 -880 Q60 -820 100 -810 Q150 -760 100 -720 Q150 -690 110 -650 Z', ol(pc('#FFB8D8'), 6)) + P('M-90 -690 Q0 -660 90 -690 M-50 -760 Q20 -740 70 -770', ln(5, pc('#E888B8')));
    if (e > 0.05) sw = G(sw, null, { 'clip-path': 'url(#stnBite)' });
    o += G(cone + sw, `translate(0 -470) scale(${f(k)}) translate(0 470)`);
  } else o += P('M-40 -480 L-20 -510 L20 -505 L40 -480 Z', ol(pc('#E6A85A'), 5));
  // wheels + lights
  for (const wx of [-420, 400]) o += CI(wx, -60, 82, ol(pc('#2A2633'), lw)) + CI(wx, -60, 38, ol(pc('#C9CED8'), 5)) + CI(wx, -60, 10, { fill: LINE });
  o += E(-636, -140, 16, 26, ol(pc('#FFF3B0'), 4)) + R(626, -210, 22, 46, 6, ol(pc('#E8333C'), 4));
  return G(o, tr(x, base, s));
}
def('<clipPath id="stnBite"><path d="M-200 -900 H200 V-600 Q170 -640 140 -620 Q120 -660 90 -640 Q70 -690 40 -660 Q10 -700 -20 -670 Q-60 -700 -80 -660 Q-120 -680 -130 -640 Q-170 -660 -200 -620 Z"/></clipPath>');
// ---------------------------------------------------------------- power pole + wires
function powerPole(x, base, pc) {
  let o = P(`M${x - 12} ${base} L${x - 8} 40 L${x + 8} 40 L${x + 12} ${base} Z`, ol(pc('#8A5A3A'), 5)) + P(`M${x - 4} 60 V${base - 40}`, ln(3, pc('#A87A50')));
  o += R(x - 80, 62, 160, 14, 3, ol(pc('#7A4A2A'), 4)) + R(x - 56, 102, 112, 12, 3, ol(pc('#7A4A2A'), 4));
  o += P(dRR(x - 74, 50, 10, 14, 3) + dRR(x + 64, 50, 10, 14, 3) + dRR(x - 5, 46, 10, 18, 3) + dRR(x - 52, 92, 10, 12, 3) + dRR(x + 42, 92, 10, 12, 3), ol(pc('#7FD0E8'), 2.5));
  if (x === 1080 || x === 4220) o += R(x + 14, 150, 44, 66, 8, ol(pc('#8A93A6'), 4)) + P(`M${x + 14} 162 H${x + 58}`, ln(3, pc('#6A7386')));
  return o;
}
function wiresD(x0, x1) {
  let d = ['', '', ''];
  for (let k = 0; k < ST_POLES.length - 1; k++) {
    const a = ST_POLES[k], b = ST_POLES[k + 1];
    if (b < x0 || a > x1) continue;
    WIRES.forEach((w, i) => { d[i] += `M${a} ${w.y}Q${f((a + b) / 2)} ${f(w.y + w.sag * 2)} ${b} ${w.y}`; });
  }
  return d.join('');
}

// the river's waterline over a floating thing (draw AFTER it): wavy gold lip centred x, waterline y, width w
function riverLip(x, y, w, t = 0, tint = 0, depth = 64) {
  let d = `M${f(x - w / 2)} ${f(y + depth)}V${f(y + 4)}`;
  for (let i = 0; i < 6; i++) { const xa = x - w / 2 + (i * w) / 6; d += `Q${f(xa + w / 12)} ${f(y - 9 - 4 * Math.sin(t * 4 + i * 1.7 + x))} ${f(xa + w / 6)} ${f(y + 2)}`; }
  d += `V${f(y + depth)}Q${f(x)} ${f(y + depth + 10)} ${f(x - w / 2)} ${f(y + depth)}Z`;
  const L = [0, 1, 2, 3].map((i) => [x - w * 0.35 + i * w * 0.23, y + 6 + hash(i + x) * 6, 8 + 3 * hash(i * 3 + x), i % 2 === 0]);
  return P(d, { fill: mix('#FFBE2E', '#C88A2A', tint) }) + P(`M${f(x - w / 2)} ${f(y + 4)}` + Array.from({ length: 6 }, (_, i) => { const xa = x - w / 2 + (i * w) / 6; return `Q${f(xa + w / 12)} ${f(y - 9 - 4 * Math.sin(t * 4 + i * 1.7 + x))} ${f(xa + w / 6)} ${f(y + 2)}`; }).join(''), ln(4, LINE)) +
    P(`M${f(x - w * 0.4)} ${f(y + 14)}h${f(w * 0.25)}M${f(x + w * 0.05)} ${f(y + 30)}h${f(w * 0.2)}M${f(x - w * 0.2)} ${f(y + 46)}h${f(w * 0.3)}`, ln(5, '#FFF0A8', 0.85)) + coinBatch(L, tint);
}
// parmesan heaps along a line (batched lumps); k 0..1, seed, scale
function parmHeaps(x0, x1, y, k, seed = 1, sc = 1) {
  if (k <= 0.01) return '';
  let d = '', fl = '';
  for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) {
    const h = hash(x * 0.071 + seed); if (h > 0.35 + 0.65 * k) continue;
    const w = (16 + 22 * h) * sc * (0.5 + 0.5 * k), hh = w * 0.5, xx = x + hash(x * 0.13 + seed) * 20, yy = y + (hash(x * 0.41 + seed) - 0.5) * 26 * sc;
    d += `M${f(xx - w)} ${f(yy)}Q${f(xx - w * 0.6)} ${f(yy - hh)} ${f(xx)} ${f(yy - hh * 1.1)}Q${f(xx + w * 0.7)} ${f(yy - hh)} ${f(xx + w)} ${f(yy)}Z`;
    fl += dC(xx - w * 0.3, yy - hh * 0.5, 2.2 * sc) + dC(xx + w * 0.3, yy - hh * 0.3, 1.8 * sc);
  }
  return P(d, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': f(2.5 * sc), 'stroke-linejoin': 'round' }) + P(fl, { fill: '#E8D490' });
}
function streetLayers(t, cam, o) {
  const time = SKY[o.time] ? o.time : 'day', pc = painter(time), night = time === 'night', eve = time === 'evening';
  const [vx0, vx1, vy0, vy1] = viewRect(cam, 1, 360);
  const vis = (a, b) => b > vx0 && a < vx1;
  const lampsV = o.lamps ?? (night ? 1 : eve ? 0.8 : 0), winV = o.windows ?? (night ? 0.9 : eve ? 0.45 : 0);
  const coins = b01(o.coins), cg = clamp(coins / 0.33, 0, 1), ca = clamp((coins - 0.33) / 0.33, 0, 1), cr = clamp((coins - 0.66) / 0.34, 0, 1);
  const chaos = b01(o.chaos), parm = b01(o.parmesan), belt = !!o.belt, tint = night ? 0.15 : eve ? 0.06 : 0, tintC = tint;
  const pet = o.petunias || (parm > 0.5 ? 'parmesan' : 'full');
  const glows = [];
  // ---------- bg
  const bgK = (k) => viewRect(cam, k, 300);
  let sky = skyBands(time);
  let sm = night ? stars(t) : '';
  if (night) sm += moon(1540, 150, 78);
  else if (eve) sm += sunDisc(1660, 330, 92, t, '#FFC46A');
  else sm += sunDisc(300, 120, 64, t);
  let cl = '';
  if (!night) for (const [cx, cy, cs, sp] of [[-600, 120, 0.9, 9], [500, 60, 0.7, 6], [1300, 200, 0.8, 11], [2200, 90, 1, 8], [3100, 160, 0.7, 7]]) cl += cloud(md(cx + t * sp + 1400, 5200) - 1400, cy, cs, eve ? '#FFE0D8' : '#FFFFFF', eve ? '#F2A8B8' : '#DCEBFA');
  else for (const [cx, cy, cs, sp] of [[-300, 240, 0.8, 5], [1000, 320, 0.6, 4], [2400, 260, 0.9, 6]]) cl += G(cloud(md(cx + t * sp + 1400, 5200) - 1400, cy, cs, '#3A4E8E', '#2E3E78'), null, { opacity: 0.85 });
  const [fx0, fx1] = bgK(0.25);
  const far = farTown(time, t, fx0, fx1, night ? (o.farLights ?? winV) : eve ? 0.5 : 0, 560);
  const [tx0, tx1] = bgK(0.55);
  const trees = treeRow(tx0, tx1, 610, pc, 2);
  // ---------- mid: ground, houses, yards, sidewalks, road
  let m = '';
  const gx0 = Math.max(SL.x0 - 600, vx0 - 200), gx1 = Math.min(SL.x1 + 600, vx1 + 200), GW = gx1 - gx0;
  m += R(gx0, 520, GW, SL.sw0 - 520, 0, { fill: pc('#7CC86C') }) + R(gx0, 600, GW, SL.sw0 - 600, 0, { fill: 'url(#stnGrass)' });
  // side street (behind the corner) — drawn before the houses next to it
  if (vis(4100, 5000)) {
    const vx = 4590;
    const at = (y, x) => vx + (x - vx) * (y - 420) / (SL.curb - 420);
    m += P(dP([[at(SL.curb, 4140), SL.curb], [at(SL.curb, 5040), SL.curb], [at(470, 5040), 470], [at(470, 4140), 470]]), { fill: pc('#D9D4C8') });
    m += P(dP([[at(SL.curb, 4300), SL.curb], [at(SL.curb, 4880), SL.curb], [at(470, 4880), 470], [at(470, 4300), 470]]), { fill: pc('#6E7486') }) + P(dP([[at(SL.curb, 4300), SL.curb], [at(SL.curb, 4880), SL.curb], [at(470, 4880), 470], [at(470, 4300), 470]]), { fill: 'url(#stnAsphalt)' });
    let dash = '';
    for (let i = 0; i < 6; i++) { const ya = 480 + i * 44, yb = ya + 22; dash += dP([[at(ya, 4586), ya], [at(ya, 4594), ya], [at(yb, 4596), yb], [at(yb, 4584), yb]]); }
    m += P(dash, { fill: pc('#FFE066') }) + P(dP([[at(700, 4300), 700], [at(700, 4590), 700], [at(712, 4590), 712], [at(712, 4300), 712]]), { fill: pc('#FFFFFF') });
    m += R(4440, 430, 300, 46, 0, { fill: pc('#7CC86C') });
    for (const [hx_, hw_, c] of [[4410, 110, '#FFC3A0'], [4540, 120, '#A9D2F2'], [4680, 110, '#CDB8F0']]) m += R(hx_, 410, hw_, 60, 0, ol(pc(c), 3)) + P(`M${hx_ - 6} 412L${hx_ + hw_ / 2} 376L${hx_ + hw_ + 6} 412Z`, ol(pc('#6A4A5A'), 3));
    m += tree(4400, 470, 0.4, pc) + tree(4800, 470, 0.45, pc, { kind: 'tall' });
  }
  for (const h of ST_HOUSES) if (vis(h.x0 - 60, h.x0 + h.w + 60)) m += house(h.x0, SL.base, h, pc, winV, glows, parm);
  if (vis(100, 960)) m += heroHouse(pc, winV, glows, { belt, parm });
  if (vis(1100, 1850)) m += grubbHouse(pc, winV, glows, { petunias: pet, t, parm });
  if (vis(3150, 4200)) m += shop(pc, winV, glows, t, { parm, tvOff: o.tvOff, shopLight: o.shopLight ?? (lampsV > 0 || winV > 0 ? 1 : 0.35) });
  if (vis(4900, 5100) && !vis(4100, 4900)) {}
  // yards: walkways + driveways
  let walk = '';
  for (const h of ST_HOUSES) { if (!vis(h.x0 - 100, h.x0 + h.w + 100)) continue; const dx = h.x0 + (h.w - (h.garage ? 210 : 0)) * 0.5; walk += dP([[dx - 46, SL.base + 2], [dx + 46, SL.base + 2], [dx + 60, SL.sw0], [dx - 60, SL.sw0]]); if (h.garage) walk += dP([[h.x0 + h.w - 186, SL.base + 2], [h.x0 + h.w - 24, SL.base + 2], [h.x0 + h.w - 10, SL.sw0], [h.x0 + h.w - 200, SL.sw0]]); }
  walk += dP([[344, 636], [480, 636], [496, SL.sw0], [330, SL.sw0]]) + dP([[1400, 602], [1470, 602], [1480, SL.sw0], [1392, SL.sw0]]) + dP([[3850, 600], [4000, 600], [4010, SL.sw0], [3840, SL.sw0]]) + dP([[3200, 600], [3800, 600], [3800, SL.sw0], [3200, SL.sw0]]);
  m += P(walk, { fill: pc('#E4DED2'), stroke: LINE, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  // bushes along the house fronts
  for (const [bx, bs, c] of [[-4060, 0.45, '#4FAF5E'], [-2560, 0.4, '#5CB86A'], [-1800, 0.42, '#4FAF5E'], [-820, 0.4, '#5CB86A'], [190, 0.4, '#4FAF5E'], [590, 0.36, '#5CB86A'], [860, 0.4, '#4FAF5E'], [2130, 0.42, '#5CB86A'], [2620, 0.4, '#4FAF5E'], [5080, 0.42, '#4FAF5E'], [5560, 0.4, '#5CB86A'], [6620, 0.42, '#4FAF5E']]) if (vis(bx - 60, bx + 60)) m += bush(bx, 622, bs, pc, c);
  // Grubb's house-front petunia bed (visible above the fence)
  if (vis(1100, 1850)) m += petunias(1160, 1380, 612, 34, pet, pc, 3, t) + petunias(1500, 1790, 612, 34, pet, pc, 5, t);
  for (const [x, b, s, k] of ST_TREES) if (vis(x - 160 * s, x + 160 * s)) m += tree(x, b, s, pc, { kind: k, sway: Math.sin(t * 1.1 + x) * 1.2 });
  // far sidewalk + curb
  m += R(gx0, SL.sw0, GW, SL.sw1 - SL.sw0, 0, { fill: pc('#E9E4D8') }) + R(gx0, SL.sw0, GW, 4, 0, { fill: pc('#C9C2B2') });
  let jt = '';
  for (let x = Math.floor(gx0 / 140) * 140; x < gx1; x += 140) jt += `M${x} ${SL.sw0}L${x - 6} ${SL.sw1}`;
  m += P(jt, ln(2.5, pc('#CFC8B8'))) + R(gx0, SL.sw1, GW, SL.curb - SL.sw1, 0, { fill: pc('#C8C2B6') }) + P(`M${gx0} ${SL.sw1}H${gx1}M${gx0} ${SL.curb}H${gx1}`, ln(3, LINE, 0.55));
  // road
  m += R(gx0, SL.curb, GW, SL.near - SL.curb, 0, { fill: pc('#737A8E') }) + R(gx0, SL.curb, GW, SL.near - SL.curb, 0, { fill: 'url(#stnAsphalt)' }) + R(gx0, SL.curb, GW, 14, 0, { fill: '#000', opacity: 0.12 });
  let dsh = '';
  for (let x = Math.floor(gx0 / 220) * 220; x < gx1; x += 220) if (x < 4300 || x > 4880) dsh += dR(x, SL.mid - 4, 110, 9);
  m += P(dsh, { fill: pc('#FFE066') });
  // crosswalk at the side street
  if (vis(4200, 4980)) { let cw = ''; for (let y = SL.curb + 10; y < SL.near - 10; y += 26) { const k = (y - SL.yh) / (SL.near - SL.yh); cw += dR(4590 - 250 * k - 30, y, 2 * (250 * k + 30), 14); } m += P(cw, { fill: pc('#F4F2EC') }); }
  // near curb + near sidewalk + verge
  m += R(gx0, SL.near, GW, SL.nsw - SL.near, 0, { fill: pc('#D8D2C6') }) + P(`M${gx0} ${SL.near}H${gx1}`, ln(4, LINE, 0.6));
  m += R(gx0, SL.nsw, GW, SL.vg - SL.nsw, 0, { fill: pc('#EEE9DE') });
  jt = '';
  for (let x = Math.floor(gx0 / 220) * 220; x < gx1; x += 220) jt += `M${x} ${SL.nsw}L${x - 30} ${SL.vg}`;
  m += P(jt, ln(3, pc('#D6CFBF'))) + P(`M${gx0} ${SL.nsw}H${gx1}`, ln(2.5, pc('#C9C2B2'))) + R(gx0, SL.vg, GW, Math.max(600, vy1 - SL.vg + 100), 0, { fill: pc('#6CB85E') }) + R(gx0, SL.vg, GW, 8, 0, { fill: pc('#58A04E') });
  // lamp pools on the ground (night/evening)
  const lampOn = (x) => lightAt(lampsV, x, 0, 0, 0);
  for (const lx of ST_LAMPS) if (vis(lx - 400, lx + 500)) { const on = lampOn(lx); if (on > 0.01) m += lampPool(lx + 100 * stScale(700), 724, 230, 34, on) + lampPool(lx + 60, 830, 300, 60, on * 0.6); }
  if (night && vis(3200, 4100)) { const sl = o.shopLight ?? (lampsV > 0 || winV > 0 ? 1 : 0.35); m += lampPool(3500, 720, 380, 30, sl, '#FFE6A8') + lampPool(3445, 800, 200, 40, sl * 0.6, '#8FB8FF'); }
  // ---------- fence layer: fences, front beds, mailboxes, lamps, poles, wires
  let fe = '';
  if (vis(950, 2000)) {
    const broken = chaos > 0.3 ? [[1580, 1690]] : [];
    fe += picketFence(GRUBB.fx0, GRUBB.fx1, GRUBB.fy, 64, pc, GRUBB.gate, broken);
    if (chaos > 0.3) fe += P('M1590 684 L1640 690 L1636 700 L1586 694 Z M1650 690 l40 -12 l4 10 l-40 12 Z', ol(pc('#FFFFFF'), 3));
    fe += petunias(GRUBB.fx0 + 8, GRUBB.gate[0] - 6, GRUBB.fy + 10, 40, pet, pc, 7, t) + petunias(GRUBB.gate[1] + 6, GRUBB.fx1 - 8, GRUBB.fy + 10, 40, pet, pc, 11, t);
    // gnome + watering can + KEEP OFF sign
    const gk = chaos > 0.5 ? 70 : 0;
    fe += G(P('M-18 0 L-14 -44 L14 -44 L18 0 Z', ol(pc('#4F86F7'), 3)) + CI(0, -54, 13, ol(pc('#F7D6BC'), 3)) + P('M-14 -58 L0 -98 L14 -58 Z', ol(pc('#E8333C'), 3)) + P('M-10 -46 Q0 -30 10 -46 Z', { fill: pc('#FFFFFF') }), tr(1340, 676, 0.9, gk));
    fe += G(R(-6, -60, 12, 60, 2, ol(pc('#8A5A3A'), 3)) + R(-50, -96, 100, 40, 6, ol(pc('#FFFFFF'), 3)) + TF('KEEP OFF', 0, -79, 14, pc('#E8333C')) + TF('THE GRASS', 0, -63, 12, pc('#2A2246')), tr(1870, 676, 0.9, chaos > 0.5 ? -24 : 0));
  }
  // the hero's mailbox at the path
  if (vis(400, 600)) fe += G(R(-5, -70, 10, 70, 2, ol(pc('#F4F1EA'), 3)) + P('M-30 -70 V-100 Q-30 -116 0 -116 Q30 -116 30 -100 V-70 Z', ol(pc('#2BA59E'), 4)) + R(24, -110, 8, 26, 2, ol(pc('#E8333C'), 2.5)) + TF('27', 0, -82, 14, pc('#FFFFFF')), tr(520, 690, 1, chaos > 0.6 ? 70 : 0));
  // stop sign + street-name sign at the corner
  if (vis(4800, 5100)) fe += G(R(-6, -300, 12, 300, 2, ol(pc('#B8C0CC'), 4)) + P('M-38 -340 L-16 -362 L16 -362 L38 -340 L38 -308 L16 -286 L-16 -286 L-38 -308 Z', ol(pc('#E8333C'), 5)) + T('STOP', 0, -314, 26, '#FFFFFF') + R(-80, -400, 160, 30, 4, ol(pc('#2E9A5A'), 3)) + TF('JUNIPER LN', 0, -379, 18, '#FFFFFF'), tr(4950, 700));
  // poles + lamps + wires
  for (const px of ST_POLES) if (vis(px - 100, px + 100)) fe += powerPole(px, SL.sw0 + 6, pc);
  const ls = stScale(700);
  for (const lx of ST_LAMPS) if (vis(lx - 100, lx + 200)) fe += lampPost(lx, 698, ls * 3.4, lampOn(lx), pc);
  fe += P(wiresD(vx0 - 200, vx1 + 200), ln(3.2, pc.night ? '#0C1230' : LINE, 0.9));
  // far pedestrians
  const crowdK = b01(o.crowd);
  if (crowdK > 0) {
    const L = [];
    for (let i = 0; i < 14; i++) { if (hash(i * 3.7 + 1) > crowdK) continue; const dir = i % 2 ? 1 : -1, x = md(i * 830 + dir * t * 60 + 4300, 11900) - 4300; if (!vis(x - 100, x + 100)) continue; const y = 712 + (hash(i) - 0.5) * 14; L.push({ x, y, s: stScale(y), i: i * 7 + 3, kid: hash(i * 2.2) < 0.5, walk: true, ph: i, back: dir < 0 && hash(i * 9) < 0.5 }); }
    fe += crowd(L, { t, pc, zoom: cam.zoom ?? 1 });
  }
  // parmesan on fences/ground (far)
  if (parm > 0.01) fe += parmHeaps(vx0, vx1, SL.sw0 + 6, parm, 1) + parmHeaps(vx0, vx1, SL.sw1 + 2, parm * 0.7, 2);
  // ---------- street layer: far-curb cars, bins, hydrant, gutter coins, ankle-deep coins
  let sl = '';
  if (!belt) for (const [cx_, cc] of ST_CARS) if (vis(cx_ - 300, cx_ + 300)) sl += car(cx_, 784, stScale(784) * 2.3, cc, pc, { night, hazard: chaos > 0.2 && cx_ === 2300, t, roof: parm > 0.3 ? P('M-170 -236 Q-40 -270 120 -238 L80 -236 L-20 -236 Z', { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 4 }) : '' });
  const binS = stScale(726) * 2.6;
  for (const [bx, c] of [[-2860, '#3E9A5A'], [-2790, '#3F7AD8'], [980, '#3E9A5A'], [2040, '#3F7AD8'], [2730, '#3E9A5A'], [5700, '#3E9A5A'], [5770, '#3F7AD8']]) if (vis(bx - 120, bx + 120) && !(belt && bx === 980)) sl += bin(bx, 726, binS, c, pc, chaos * (hash(bx) < 0.6 ? 1 : 0.3), bx);
  if (vis(1900, 2100)) sl += hydrant(2010, 728, stScale(728) * 2.3, pc);
  if (cg > 0) {
    const L = [];
    for (let x = Math.floor(vx0 / 18) * 18; x < vx1; x += 18) {
      const hh = hash(x * 0.37);
      if (hh < cg * 0.95) L.push([x + hh * 10, SL.curb + 6 + hash(x * 0.71) * 8, 8 + 3 * hash(x * 1.3)]);
      if (hash(x * 0.53 + 3) < cg * 0.95) L.push([x + hash(x * 0.9) * 10, SL.near - 8 - hash(x * 0.61) * 8, 11 + 4 * hash(x * 1.7)]);
      if (hash(x * 0.29 + 9) < cg * 0.22) L.push([x, SL.sw0 + 10 + hash(x * 2.3) * 26, 7 + 2 * hash(x)]);
      if (hash(x * 0.19 + 5) < cg * 0.15) L.push([x, SL.curb + 30 + hash(x * 3.1) * 150, 9 + 4 * hash(x * 2.7)]);
    }
    if (ca < 0.6) sl += coinBatch(L, tint);
  }
  if (ca > 0) {
    // ankle-deep: coin ground over sidewalk + road with lumpy edges
    let edge = `M${f(vx0)} ${SL.sw0 + 4}`;
    for (let x = Math.floor(vx0 / 40) * 40; x <= vx1 + 40; x += 40) edge += `Q${f(x + 20)} ${f(SL.sw0 - 6 - 6 * hash(x * 0.11))} ${f(x + 40)} ${SL.sw0 + 2}`;
    edge += `V${SL.vg}H${f(vx0)}Z`;
    sl += G(P(edge, { fill: 'url(#stnCoinSm)' }) + R(vx0, SL.mid, vx1 - vx0, SL.vg - SL.mid, 0, { fill: 'url(#stnCoin)' }) + P(edge, { fill: 'none', stroke: LINE, 'stroke-width': 4 }) + (tint ? P(edge, { fill: '#1A2450', opacity: f(tint) }) : ''), null, { opacity: op(ca) });
    sl += R(vx0, SL.near - 4, vx1 - vx0, 14, 0, { fill: '#B87A12', opacity: op(ca * 0.5) });
  }
  // chaos debris on the road / far sidewalk
  if (chaos > 0.01) {
    let d = '';
    for (let i = 0; i < 14; i++) {
      if (hash(i * 2.7) > chaos) continue;
      const x = md(-3000 + i * 830 + hash(i) * 300, 10600) - 3500, y = SL.curb + 20 + hash(i * 4.1) * 150;
      if (!vis(x - 80, x + 80)) continue;
      const k = i % 4;
      if (k === 0) d += G(P('M-40 0 L-26 -60 L26 -60 L40 0 Z', ol(pc('#FF8A3C'), 4)) + R(-30, -40, 60, 12, 0, { fill: pc('#FFFFFF') }), tr(x, y, stScale(y) * 4, hash(i) < 0.5 ? 0 : 86));
      else if (k === 1) d += G(R(-36, -26, 72, 52, 3, ol(pc('#FFFFFF'), 3)) + P('M-26 -12 H26 M-26 0 H20 M-26 12 H14', ln(3, pc('#9AA0AE'))), tr(x, y - 10 - Math.abs(Math.sin(t * 2 + i)) * 20, stScale(y) * 2.5, Math.sin(t * 1.4 + i) * 30));
      else if (k === 2) d += E(x, y, 90 * stScale(y) * 2, 16 * stScale(y) * 2, { fill: pc('#C98A2A'), opacity: 0.8 }) + E(x - 20, y - 4, 40 * stScale(y) * 2, 6 * stScale(y) * 2, { fill: '#FFE6A0', opacity: 0.6 });
      else d += G(R(-30, -30, 60, 40, 6, ol(pc('#E8505B'), 3)) + CI(0, -40, 14, ol(pc('#FFFFFF'), 3)), tr(x, y, stScale(y) * 3, 40));
    }
    sl += d;
  }
  // ---------- river (golden river flowing down the road)
  let river = '', rfront = '';
  if (cr > 0) {
    const flow = o.flow ?? 260, top = SL.curb - 6 - 10 * cr, bot = SL.near + 6, rt = night ? 0.1 : eve ? 0.04 : 0;
    const rx0 = vx0 - 120, rx1 = vx1 + 120, x0r = Math.floor(rx0 / 60) * 60;
    let surf = `M${f(rx0)} ${f(top + 8)}`;
    for (let x = x0r; x <= rx1 + 60; x += 60) surf += `Q${f(x + 30)} ${f(top - 8 * Math.sin(x * 0.05 + t * 3))} ${f(x + 60)} ${f(top + 4)}`;
    surf += `V${f(bot)}H${f(rx0)}Z`;
    river += P(surf, { fill: mix('#FFBE2E', '#C88A2A', rt) });
    // flowing wave bands (phase moves with the flow) + a deeper band near the far bank
    river += R(rx0, top + 10, rx1 - rx0, 26, 0, { fill: mix('#F0A020', '#B07A2A', rt), opacity: 0.7 });
    let waves = '', hi = '';
    for (let k = 0; k < 6; k++) {
      const y = top + 34 + k * (bot - top - 50) / 5, amp = 5 + k * 1.2, ph = k * 1.7;
      let d = '';
      for (let x = x0r; x <= rx1; x += 70) {
        const w0 = Math.sin((x - t * flow) * 0.018 + ph), w1 = Math.sin((x + 35 - t * flow) * 0.018 + ph);
        if (w0 > -0.2) d += `M${f(x)} ${f(y + w0 * amp)}Q${f(x + 35)} ${f(y + w1 * amp - amp * 1.6)} ${f(x + 70)} ${f(y + Math.sin((x + 70 - t * flow) * 0.018 + ph) * amp)}`;
      }
      if (k % 2) hi += d; else waves += d;
    }
    river += P(waves, ln(7, mix('#E08A14', '#A0702A', rt), 0.75)) + P(hi, ln(6, '#FFF0A8', 0.8));
    // coins riding the river
    const L = [], span = 3600;
    for (let i = 0; i < 70; i++) {
      const lane = hash(i * 3.3), y = top + 24 + lane * (bot - top - 40), sc = stScale(y) / 0.42;
      const x = md(i * 157 + t * flow * (0.85 + 0.3 * lane), span) + Math.floor(rx0 / span) * span;
      for (const xx of [x, x + span]) if (xx > rx0 && xx < rx1) L.push([xx, y - Math.abs(Math.sin(t * 3 + i)) * 6, (9 + 5 * hash(i * 1.9)) * sc, hash(i * 5.5) < 0.35]);
    }
    river += coinBatch(L, rt) + P(surf, { fill: 'none', stroke: LINE, 'stroke-width': 4 });
    // far bank: a ridge of piled coins along the far curb
    river += coinBatch(Array.from({ length: Math.round((rx1 - rx0) / 22) }, (_, i) => [rx0 + i * 22 + hash(i * 1.3) * 10, top + 2 + hash(i * 2.1) * 8, 9 + 3 * hash(i)]), rt);
    river = G(river, null, { opacity: op(Math.min(1, cr * 1.6)) });
    // front crest at the near curb: rolling coins spilling over
    let crest = `M${f(rx0)} ${f(bot + 10)}`;
    for (let x = Math.floor(rx0 / 50) * 50; x <= rx1 + 50; x += 50) crest += `Q${f(x + 25)} ${f(bot - 22 - 8 * Math.sin(x * 0.07 - t * 5))} ${f(x + 50)} ${f(bot - 4)}`;
    crest += `V${f(bot + 18)}H${f(rx0)}Z`;
    const C2 = [];
    for (let i = 0; i < 44; i++) { const x = md(i * 97 + t * flow * 1.2, 3900) + Math.floor(rx0 / 3900) * 3900; for (const xx of [x, x + 3900]) if (xx > rx0 && xx < rx1) C2.push([xx, bot - 10 - 10 * hash(i * 2.1), 12 + 4 * hash(i), hash(i * 5.5) < 0.4]); }
    rfront = G(P(crest, ol(mix('#F7B22A', '#B07A2A', rt), 4)) + coinBatch(C2, rt), null, { opacity: op(Math.min(1, cr * 1.6)) });
  }
  // ---------- front layer: near curb props, the van, coin dunes
  let fr = '';
  for (const [bx, c] of [[-760, '#3E9A5A'], [-680, '#3F7AD8'], [3420, '#3E9A5A'], [6100, '#3E9A5A']]) {
    if (!vis(bx - 200, bx + 200)) continue;
    if (cr > 0.3) { const y = 905 + Math.sin(t * 2 + bx) * 5; fr += G(bin(0, 0, stScale(y) * 2.6, c, pc, 0, bx), tr(bx + Math.sin(t * 0.8 + bx) * 20, y, 1, (hash(bx) - 0.5) * 50 + Math.sin(t * 1.6 + bx) * 6)) + riverLip(bx, y - 4, 150, t, tintC); }
    else fr += bin(bx, 962, stScale(962) * 2.6, c, pc, chaos * (hash(bx * 1.3) < 0.7 ? 1 : 0.2), bx + 7);
  }
  if (vis(4200, 4500)) fr += hydrant(4330, 964, stScale(964) * 2.3, pc);
  if (o.van !== false && vis(2200, 3200)) fr += iceVan(VAN.x, VAN.base, VAN.s, pc, t, b01(o.vanEaten), night);
  if (chaos > 0.4 && vis(-400, 200)) fr += G(CI(-130, -40, 60, ln(9, pc('#2A2633'))) + CI(130, -40, 60, ln(9, pc('#2A2633'))) + P('M-130 -40 L-40 -120 L80 -120 L130 -40 M-40 -120 L-20 -40 L80 -120 M-60 -150 H-20 M80 -120 L70 -160 H100', ln(10, pc('#E8505B'))), tr(-140, 1010, 1.4, 78));
  if (ca > 0.3) {
    const k = clamp((ca - 0.3) / 0.7, 0, 1) * (1 - 0.3 * cr);
    for (const [px, pw, seed] of [[-2600, 520, 1], [-900, 420, 2], [600, 560, 3], [1700, 380, 4], [3600, 600, 5], [5300, 480, 6]]) if (vis(px - pw, px + pw)) fr += coinPile(px - pw / 2, px + pw / 2, 1000 + seed * 6, 40 + 70 * k, seed, tint, 18);
  }
  if (parm > 0.01) fr += parmHeaps(vx0, vx1, SL.nsw + 10, parm, 3, 1.6) + parmHeaps(vx0, vx1, 1060, parm * 0.8, 4, 2);
  if (crowdK > 0) {
    const L = [];
    for (let i = 0; i < 8; i++) { if (hash(i * 5.1 + 3) > crowdK) continue; const dir = i % 2 ? 1 : -1, x = md(i * 1500 + dir * t * 80 + 4300, 11900) - 4300; if (!vis(x - 150, x + 150)) continue; const y = 1040 + (hash(i * 2) - 0.5) * 20; L.push({ x, y, s: stScale(y), i: i * 11 + 50, kid: hash(i * 2.9) < 0.4, walk: true, ph: i * 2, back: dir > 0 && hash(i) < 0.4 }); }
    fr += crowd(L, { t, pc, zoom: cam.zoom ?? 1 });
  }
  // ---------- fg (k 1.25): a near lamp post + hedge clumps
  let fg = '';
  if (o.fg !== false) {
    const [gx0f, gx1f] = viewRect(cam, 1.25, 300);
    for (const fx of ST_FG_LAMPS) if (fx > gx0f - 200 && fx < gx1f + 200) fg += lampPost(fx, 1560, 2.3, lampOn(fx), pc);
    for (const bx of [-3200, -400, 1900, 4100, 7000]) if (bx > gx0f - 300 && bx < gx1f + 300) fg += bush(bx, 1400, 1.1, pc, '#3F9A55', '#6CC070');
  }
  // parmesan snowfall (world, k 1)
  let snow = '';
  if (parm > 0.01) {
    let d = '';
    const n = Math.round(90 * parm);
    for (let i = 0; i < n; i++) { const x = vx0 + hash(i * 1.3) * (vx1 - vx0) + Math.sin(t + i) * 20, y = vy0 + md(hash(i * 7.7) * 1400 + t * (90 + 60 * hash(i)), vy1 - vy0 + 200) - 100, r = 3 + 4 * hash(i * 3.1); d += `M${f(x - r)} ${f(y)}l${f(r)} ${f(-r * 0.8)}l${f(r * 0.9)} ${f(r * 0.6)}l${f(-r * 0.6)} ${f(r)}Z`; }
    snow = P(d, { fill: '#FFF6D6', stroke: '#D8C890', 'stroke-width': 1.2 });
  }
  // ---------- light
  let li = '';
  for (const lx of ST_LAMPS) if (vis(lx - 300, lx + 400)) li += lampLight(lx, 698, ls * 3.4, lampOn(lx), 734);
  if (night || eve) li += winGlows(glows);
  if (!o.tvOff && vis(3200, 3700) && (night || eve)) li += glow(SHOP.tv.x + SHOP.tv.w / 2, SHOP.tv.y + SHOP.tv.h / 2, 220, 150, '#8FB8FF', night ? 1 : 0.5);
  if (o.fg !== false && night) { const [gx0f, gx1f] = viewRect(cam, 1.25, 300); for (const fx of ST_FG_LAMPS) if (fx > gx0f - 200 && fx < gx1f + 200) fg += lampLight(fx, 1560, 2.3, lampOn(fx), 1400); }
  return layersOf({
    bg: layer(sky, cam, 0.03) + layer(sm, cam, 0.04) + layer(cl, cam, 0.08) + layer(far, cam, 0.25) + layer(trees, cam, 0.55),
    mid: layer(m, cam, 1), fence: layer(fe, cam, 1), street: layer(sl, cam, 1), river: layer(river, cam, 1), riverFront: layer(rfront, cam, 1),
    front: layer(fr, cam, 1), fg: layer(snow, cam, 1) + layer(fg, cam, 1.25), light: layer(li, cam, 1),
    order: ['bg', 'mid', 'fence', 'street', 'river', 'riverFront', 'front', 'fg', 'light'],
  });
}
const street = makeCamSet(streetLayers, ['bg', 'mid', '@yard', 'fence', '@back', 'street', 'river', '@road', 'riverFront', 'front', '@after', 'fg', 'light']);
// where things float in the river at time t: { x, y, s, rot } for a thing that entered at x0 at time t0 on lane 0..1 (far..near)
street.floatAt = (t, x0, lane = 0.5, t0 = 0, flow = 260) => { const y = Math.round(lerp(800, 900, lane)); const x = x0 + (t - t0) * flow * (0.85 + 0.3 * lane); return { x: Math.round(x), y: Math.round(y + Math.sin(t * 2.2 + x0) * 6), s: stScale(y), rot: r3(Math.sin(t * 1.7 + x0) * 6) }; };

// ================================================================= LIGHT PATTERNS (snail gag): pass as `lights` / `lamps` / `windows`
// blink(t, o) -> fn(x, y) 0..1. mode 'wave' (default: a dark band sweeps across, period s), 'flash' (all on/off),
//   'random' (windows flicker). o: { mode, period (s), speed (px/s), width (px of the dark band) }
function blink(t, o = {}) {
  const mode = o.mode || 'wave', period = o.period || 1.4, speed = o.speed || 2600, width = o.width ?? 900;
  if (mode === 'flash') { const on = Math.floor((t / period) * 2) % 2 === 0 ? 1 : 0; return () => on; }
  if (mode === 'random') return (x, y) => (hash(Math.floor(x / 37) * 7.1 + Math.floor(y / 29) * 3.3 + Math.floor(t * 5)) < 0.55 ? 1 : 0);
  return (x) => (md(x - t * speed, speed * period) < width ? 0 : 1);
}
// wave(t, t0, o) -> fn(x): ONE sweep starting at t0 from x0 moving right: lights behind the front = `to`, ahead = `from`
function wave(t, t0, o = {}) { const { x0 = -900, speed = 2600, from = 1, to = 0 } = o; const front = x0 + (t - t0) * speed; return (x) => (x < front ? to : from); }

// ---------------------------------------------------------------- shared storefront block (downtown)
// x0..x1, base y, floors (upper floors 120 px, ground floor 170), o: { wall, pat 'brick'|'stone'|'siding', trim, sign, signCol,
//   ink, awning [c1, c2] | null, door 'left'|'right'|'mid', display (svg in the window at its centre), frame, doorCol }
function shopBlock(x0, x1, base, floors, o, pc, L, glowOut, parm = 0) {
  const w = x1 - x0, gf = 170, top = base - gf - (floors - 1) * 120, lw = 6, seed = x0 * 0.01;
  let s = R(x0, top, w, base - top, 0, { fill: pc(o.wall) }) + R(x0, top, w, base - top, 0, { fill: `url(#${o.pat === 'stone' ? 'stnStone' : o.pat === 'siding' ? 'stnSiding' : 'stnBrick'})` }) + R(x0, top, w, base - top, 0, ln(lw));
  s += R(x0 - 12, top - 22, w + 24, 26, 3, ol(pc(o.trim || '#F2E6D6'), 5)) + R(x0 - 4, top + 4, w + 8, 10, 2, ol(pc(mix(o.trim || '#F2E6D6', '#000000', 0.1)), 3));
  const W = [], nw = Math.max(2, Math.round(w / 150));
  for (let r = 1; r < floors; r++) {
    const wy = base - gf - r * 120 + 26;
    for (let k = 0; k < nw; k++) { const wx = x0 + w * ((k + 0.5) / nw) - 34, i = Math.round(seed * 100) + r * 10 + k; W.push({ x: wx, y: wy, w: 68, h: 76, lv: lightAt(L, wx, wy, i, 0) * (hash(i * 2.3) < 0.2 ? 0.15 : 1), curtain: hash(i * 1.7) < 0.5 }); }
  }
  s += windows(W, pc, glowOut);
  const sy = base - gf + 46, dw = 96, dpos = o.door === 'left' ? x0 + 30 : o.door === 'mid' ? x0 + w / 2 - dw / 2 : x1 - 30 - dw;
  const wx0 = o.door === 'left' ? dpos + dw + 20 : x0 + 30, wx1 = o.door === 'left' ? x1 - 30 : dpos - 20;
  const lit = lightAt(L, x0 + w / 2, base - 80, Math.round(seed * 100) + 7, 0);
  const glass = pc.time === 'day' ? pc('#BFE6FF') : mix('#2B3A6C', '#FFE6A8', lit);
  s += R(wx0 - 10, sy - 10, wx1 - wx0 + 20, base - sy - 14, 4, ol(pc(o.frame || '#2A2A3A'), 5)) + R(wx0, sy, wx1 - wx0, base - sy - 34, 2, { fill: glass });
  if (o.door === 'mid') { const wx2 = dpos + dw + 20, wx3 = x1 - 30; s += R(wx2 - 10, sy - 10, wx3 - wx2 + 20, base - sy - 14, 4, ol(pc(o.frame || '#2A2A3A'), 5)) + R(wx2, sy, wx3 - wx2, base - sy - 34, 2, { fill: glass }); }
  if (o.display) s += G(o.display, tr((wx0 + wx1) / 2, base - 40));
  if (pc.time === 'day') s += P(`M${wx0 + 14} ${base - 40}L${wx0 + 70} ${sy + 4}L${wx0 + 100} ${sy + 4}L${wx0 + 44} ${base - 40}Z`, { fill: '#FFFFFF', opacity: 0.35 });
  s += R(dpos, sy - 14, dw, base - sy + 10, 3, ol(pc(o.doorCol || '#3A3D48'), 5)) + R(dpos + 12, sy, dw - 24, base - sy - 40, 2, { fill: glass }) + R(dpos + dw - 26, base - 80, 8, 30, 3, ol(pc('#D8DDE6'), 2.5));
  if (lit > 0.1 && glowOut) glowOut.push([(wx0 + wx1) / 2, (sy + base) / 2, wx1 - wx0, base - sy, lit * 1.2]);
  if (o.awning) {
    const ax0 = x0 + 14, ax1 = x1 - 14, ay = sy - 46, ah = 40, n = Math.max(6, Math.round((ax1 - ax0) / 52)), aw = (ax1 - ax0) / n;
    let a1 = '', a2 = '';
    for (let i = 0; i < n; i++) { const d = dR(ax0 + i * aw, ay, aw, ah) + `M${f(ax0 + i * aw)} ${ay + ah}A${f(aw / 2)} ${f(aw * 0.4)} 0 0 0 ${f(ax0 + (i + 1) * aw)} ${ay + ah}Z`; if (i % 2) a2 += d; else a1 += d; }
    s += P(a1, { fill: pc(o.awning[0]) }) + P(a2, { fill: pc(o.awning[1]) }) + P(`M${f(ax0)} ${ay}H${f(ax1)}V${ay + ah}` + Array.from({ length: n }, (_, i) => `A${f(aw / 2)} ${f(aw * 0.4)} 0 0 1 ${f(ax1 - (i + 1) * aw)} ${ay + ah}`).join('') + 'Z', ol('none', 5));
    if (parm > 0.01) s += R(ax0 - 4, ay - 10 * parm - 4, ax1 - ax0 + 8, 8 + 10 * parm, 5, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 3.5 });
  }
  if (o.sign) {
    const sw = Math.min(w - 60, o.sign.length * 30 + 80), sy2 = (o.awning ? sy - 96 : sy - 66);
    s += R(x0 + w / 2 - sw / 2, sy2 - 26, sw, 50, 10, ol(pc(o.signCol || '#2BA59E'), 5)) + T(o.sign, x0 + w / 2, sy2 + 13, 34, pc.night && lit > 0.2 ? '#FFF1A8' : pc(o.ink || '#FFFFFF'), OUTL(6, LINE));
  }
  s += R(x0 - 4, base - 12, w + 8, 14, 2, ol(pc('#B8B0A4'), 4));
  if (parm > 0.01) s += R(x0 - 16, top - 34, w + 32, 12 + 14 * parm, 7, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 4 });
  return s;
}
// plaza lamp: post with 3 globes; base on the ground, s 1 ~ 540 px tall
function plazaLamp(x, base, s, on, pc) {
  const lit = mix(pc('#DDE6F2'), '#FFF6C8', on);
  let o = R(-26, -30, 52, 30, 6, ol(pc('#2A3A5A'), 5)) + R(-10, -430, 20, 400, 6, ol(pc('#3A4A6A'), 5)) + P('M-80 -440 Q0 -400 80 -440', ln(12, pc('#3A4A6A'))) + P('M-80 -440 Q0 -400 80 -440', ln(4, LINE, 0.5));
  for (const [gx, gy] of [[-80, -470], [80, -470], [0, -510]]) o += CI(gx, gy, 34, ol(lit, 5)) + R(gx - 14, gy + 26, 28, 14, 3, ol(pc('#3A4A6A'), 4));
  return G(o, tr(x, base, s));
}
const plazaLampGlow = (x, base, s, on) => (on > 0.01 ? [[-80, -470], [80, -470], [0, -510]].map(([gx, gy]) => glow(x + gx * s, base + gy * s, 90 * s, 90 * s, '#FFE6A0', on)).join('') : '');

// ---------------------------------------------------------------- the POWER PLANT (brick hall, 2 striped chimneys,
// transformer yard + pylon). (x, base) = hall centre on the ground; s 1 ~ hall 700 wide, roof at base - 300 s.
function powerPlant(x, base, s, pc, t, L = 1, time = 'night') {
  const lw = 6 / Math.max(0.4, s), night = time === 'night', on = lightAt(L, x, base - 200, 5, night ? 1 : 0);
  let o = '';
  for (const [cx, h, w] of [[-200, 620, 90], [-60, 520, 80]]) {
    o += P(`M${cx - w / 2} -200 L${cx - w / 2 + 12} ${-200 - h} L${cx + w / 2 - 12} ${-200 - h} L${cx + w / 2} -200 Z`, ol(pc('#E9E2D2'), lw));
    o += P(`M${cx - w / 2 + 6} ${-200 - h * 0.62} L${cx + w / 2 - 6} ${-200 - h * 0.62} L${cx + w / 2 - 8} ${-200 - h * 0.52} L${cx - w / 2 + 8} ${-200 - h * 0.52} Z M${cx - w / 2 + 10} ${-200 - h * 0.92} L${cx + w / 2 - 10} ${-200 - h * 0.92} L${cx + w / 2 - 11} ${-200 - h * 0.84} L${cx - w / 2 + 11} ${-200 - h * 0.84} Z`, { fill: pc('#E8443C') });
    o += CI(cx, -200 - h - 8, 10, { fill: Math.sin(t * 3 + cx) > 0 ? '#FF4A4A' : pc('#8A3A3A'), stroke: LINE, 'stroke-width': 3 });
    for (let k = 0; k < 3; k++) { const u = md(t * 0.25 + k / 3 + cx * 0.001, 1); o += CI(cx + u * 120, -200 - h - 40 - u * 220, 30 + 40 * u, { fill: night ? '#5A6A9A' : pc('#E8ECF4'), opacity: f(0.55 * (1 - u)) }); }
  }
  o += R(-350, -260, 700, 260, 0, ol(pc('#C8644A'), lw)) + R(-350, -260, 700, 260, 0, { fill: 'url(#stnBrick)' }) + P('M-370 -260 L-350 -300 L350 -300 L370 -260 Z', ol(pc('#6A6E7E'), lw));
  let wd = '', wl = '';
  for (let i = 0; i < 6; i++) { const wx = -310 + i * 106; wd += dRR(wx, -220, 70, 120, 30); if (on > 0.3 && hash(i * 3.1) < 0.8) wl += dRR(wx + 6, -214, 58, 108, 26); }
  o += P(wd, ol(night ? '#24306A' : pc('#9ED0F2'), 4)) + (wl ? P(wl, { fill: '#FFD36E' }) : '');
  o += R(-130, -54, 260, 34, 4, ol(pc('#2BA59E'), 4)) + T('POWER PLANT', 0, -28, 24, '#FFFFFF');
  o += R(370, -150, 300, 150, 0, ol(pc('#B8C0CC'), lw)) + P(Array.from({ length: 12 }, (_, i) => `M${380 + i * 25} -150 V0`).join(''), ln(3, pc('#8A93A6')));
  for (const tx of [420, 520, 620]) o += R(tx - 30, -120, 60, 90, 6, ol(pc('#7A8296'), 4)) + P(`M${tx - 18} -120 V-150 M${tx} -120 V-160 M${tx + 18} -120 V-150`, ln(5, pc('#5A6276'))) + P(dC(tx - 18, -152, 6) + dC(tx, -162, 6) + dC(tx + 18, -152, 6), ol(pc('#7FD0E8'), 2.5));
  o += P('M520 -140 L500 -96 L520 -96 L506 -60 L540 -108 L520 -108 L536 -140 Z', ol('#FFE14D', 3));
  o += P('M760 0 L800 -420 L840 0 M772 -120 H828 M782 -240 H818 M766 -40 L834 -120 M776 -150 L824 -240 M760 -340 H880 M750 -380 H890', ln(7, pc('#8A93A6')));
  if (on > 0.05 && night) o += glow(-20, -160, 420, 120, '#FFD36E', 0.4 * on);
  return G(o, tr(x, base, s));
}

// ================================================================= 2. TOWN SQUARE — CITY HALL plaza (camera set)
// BRIGHTVALE CITY HALL (centre x 960): cream stone, 6 columns, pediment, a drum with the big CLOCK and a mint-copper DOME
// (top y 30, the spaghetti dragon's perch: SPOTS.townSquare.dome). The paved plaza runs to the camera with the round
// FOUNTAIN at (960, 880) (spouts coins when coins ≥ .4). Shops: HOTEL, PIZZA PALACE, BANK, BAKERY (left), CINEMA,
// TOYS & GAMES, DINER, OFFICES (right). Downtown skyline (k .3) + the POWER PLANT far right (k .35, SPOTS.townSquare.power).
// scaleAt(y) = .5 (y - 400) / 560: steps 660 s .232 · back crowd 712 .279 · 790 .348 · fountain 880 .429 · main 960 .5.
// Layers: bg · mid (buildings, plaza, back crowd) · [back] (y < 840) · front (fountain + front crowd row) · [after] · fg · light.
// o: { time 'day'|'evening'|'night' (default night), lights 0..1 | fn(x, y, i) (every window + lamp), lamps (default lights),
//      coins 0..1, parmesan 0..1, crowd 0..1 (default .6), look 'up' (crowd looks up, arms up, O mouths), fountain (default
//      true), clock '12:00', marquee text, flag (default true) }
const TS = { yh: 400, base: 640, ch: [560, 1360], fx: 960, fy: 880 };
const CLK = { y: 236 };
const tsScale = (y) => r3(0.5 * (y - TS.yh) / (960 - TS.yh));
const TS_SHOPS = [
  [-2400, -1540, 4, { wall: '#BFA6E0', pat: 'siding', sign: 'HOTEL', signCol: '#5A3E9A', awning: null, door: 'mid' }],
  [-1520, -900, 3, { wall: '#D9714E', sign: 'PIZZA PALACE', signCol: '#E8333C', awning: ['#E8333C', '#FFFFFF'], door: 'right' }],
  [-880, -260, 3, { wall: '#DCD8CE', pat: 'stone', sign: 'BANK', signCol: '#2E6A4A', ink: '#FFD45A', awning: null, door: 'mid', frame: '#5A5A6A' }],
  [-240, 470, 2, { wall: '#F4B8A8', pat: 'siding', sign: 'BAKERY', signCol: '#FF7AA8', awning: ['#FF9EC4', '#FFFFFF'], door: 'left' }],
  [1450, 2130, 3, { wall: '#8A5ACF', pat: 'stone', sign: 'CINEMA', signCol: '#FFC93C', ink: '#5A2E9A', awning: null, door: 'mid' }],
  [2150, 2760, 2, { wall: '#7FD0C4', pat: 'siding', sign: 'TOYS & GAMES', signCol: '#FF8A3C', awning: ['#2BA59E', '#FFFFFF'], door: 'right' }],
  [2780, 3420, 3, { wall: '#E9E2D2', pat: 'brick', sign: 'DINER', signCol: '#E8333C', awning: ['#E8333C', '#F4F4F4'], door: 'left' }],
  [3440, 4300, 4, { wall: '#A9C8E8', pat: 'stone', sign: 'OFFICES', signCol: '#3A4A7A', awning: null, door: 'mid' }],
];
function cityHall(pc, L, glowOut, t, o = {}) {
  const lw = 6, base = TS.base, [x0, x1] = TS.ch, cx = 960, stone = pc('#F4EEDF'), stoneD = pc('#DCD2BC'), mint = pc('#7FD6C2'), mintD = pc('#4FAF9E');
  let s = '';
  const night = pc.night, flood = night ? lightAt(o.flood, cx, 400, 0, 1) : 0;
  const domeD = `M${cx - 160} 196 Q${cx - 160} 40 ${cx} 30 Q${cx + 160} 40 ${cx + 160} 196 Z`;
  s += P(domeD, { fill: mint }) + P(`M${cx - 60} 190 Q${cx - 70} 60 ${cx} 34 M${cx + 60} 190 Q${cx + 70} 60 ${cx} 34 M${cx - 120} 192 Q${cx - 130} 90 ${cx - 40} 40 M${cx + 120} 192 Q${cx + 130} 90 ${cx + 40} 40`, ln(5, mintD)) + P(`M${cx - 130} 150 Q${cx - 120} 70 ${cx - 50} 46`, ln(10, '#FFFFFF', 0.35)) + P(domeD, ol('none', lw));
  s += R(cx - 30, -6, 60, 40, 4, ol(stone, 5)) + P(`M${cx - 40} -4 Q${cx} -46 ${cx + 40} -4 Z`, ol(mint, 5)) + P(`M${cx} -40 V-150`, ln(6, pc('#8A93A6')));
  if (o.flag !== false) { let fl = `M${cx + 3} -148`; for (let i = 1; i <= 6; i++) { const u = i / 6; fl += `L${f(cx + 3 + u * 110)} ${f(-148 + Math.sin(t * 5 - u * 4) * 7 * u)}`; } for (let i = 6; i >= 0; i--) { const u = i / 6; fl += `L${f(cx + 3 + u * 110)} ${f(-82 + Math.sin(t * 5 - u * 4) * 7 * u)}`; } s += P(fl + 'Z', ol(pc('#2BA59E'), 4)) + CI(cx + 56 + Math.sin(t * 5 - 2) * 2, -115, 16, ol(pc('#FFC93C'), 3)); }
  s += R(cx - 150, 190, 300, 130, 0, ol(stone, lw)) + R(cx - 150, 190, 300, 130, 0, { fill: 'url(#stnStone)' }) + R(cx - 166, 180, 332, 18, 4, ol(stoneD, 5));
  for (const dx of [-124, -88, 88, 124]) s += R(cx + dx - 8, 198, 16, 120, 3, ol(stone, 4));
  const [hh, mm] = String(o.clock || '12:00').split(':').map(Number);
  s += CI(cx, CLK.y, 54, ol(pc('#C9A24A'), 6)) + CI(cx, CLK.y, 44, { fill: night ? '#FFF4C8' : '#FFFDF4' });
  let tk = '';
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; tk += `M${f(cx + Math.sin(a) * 34)} ${f(CLK.y - Math.cos(a) * 34)}L${f(cx + Math.sin(a) * 41)} ${f(CLK.y - Math.cos(a) * 41)}`; }
  const ha = (((hh % 12) + (mm || 0) / 60) * 30 * Math.PI) / 180, ma = ((mm || 0) * 6 * Math.PI) / 180;
  s += P(tk, ln(4, '#5A5470')) + P(`M${cx} ${CLK.y}L${f(cx + Math.sin(ha) * 23)} ${f(CLK.y - Math.cos(ha) * 23)}`, ln(7, LINE)) + P(`M${cx} ${CLK.y}L${f(cx + Math.sin(ma) * 36)} ${f(CLK.y - Math.cos(ma) * 36)}`, ln(5, LINE)) + CI(cx, CLK.y, 6, { fill: pc('#C9A24A'), stroke: LINE, 'stroke-width': 2 });
  if (night && glowOut) glowOut.push([cx, CLK.y, 120, 120, 0.9]);
  s += R(x0, 380, x1 - x0, base - 380, 0, { fill: stone }) + R(x0, 380, x1 - x0, base - 380, 0, { fill: 'url(#stnStone)' }) + R(x0, 380, x1 - x0, base - 380, 0, ln(lw));
  s += R(x0 - 14, 364, x1 - x0 + 28, 22, 3, ol(stoneD, 5)) + R(x0 - 6, 350, x1 - x0 + 12, 16, 3, ol(stone, 4));
  const W = [];
  for (const wx of [x0 + 30, x0 + 100, x1 - 156, x1 - 86]) for (const wy of [406, 510]) W.push({ x: wx, y: wy, w: 56, h: wy === 406 ? 66 : 86, lv: lightAt(L, wx, wy, wx + wy, 0) * (hash(wx * 0.3 + wy) < 0.25 ? 0.2 : 1) });
  s += windows(W, pc, glowOut);
  const p0 = 720, p1 = 1200;
  s += P(`M${p0 - 20} 360 L${cx} 296 L${p1 + 20} 360 Z`, ol(stone, lw)) + P(`M${p0 + 20} 354 L${cx} 312 L${p1 - 20} 354 Z`, ol(stoneD, 4)) + CI(cx, 337, 15, ol(pc('#FFC93C'), 4)) + T('B', cx, 345, 20, pc('#2BA59E'));
  s += R(p0 - 20, 360, p1 - p0 + 40, 48, 3, ol(stone, 5)) + T('CITY HALL', cx, 395, 32, pc('#4A4A5A'), { 'letter-spacing': 6 });
  s += R(p0, 408, p1 - p0, base - 408, 0, { fill: mix(stoneD, '#000000', 0.06) });
  s += P(`M${cx - 70} ${base - 6} V470 Q${cx - 70} 410 ${cx} 410 Q${cx + 70} 410 ${cx + 70} 470 V${base - 6} Z`, ol(pc('#2E7A72'), 5)) + P(`M${cx} 418 V${base - 6}`, ln(4)) + CI(cx - 16, 540, 5, ol(pc('#FFC93C'), 2)) + CI(cx + 16, 540, 5, ol(pc('#FFC93C'), 2));
  if (night) s += P(`M${cx - 56} 470 Q${cx} 420 ${cx + 56} 470 Z`, { fill: '#FFE6A8', opacity: 0.8 });
  for (let i = 0; i < 6; i++) { const ccx = p0 + 30 + i * ((p1 - p0 - 60) / 5); if (Math.abs(ccx - cx) < 60) continue; s += R(ccx - 20, 420, 40, base - 432, 0, ol(stone, 4)) + P(`M${ccx - 6} 426 V${base - 16} M${ccx + 8} 426 V${base - 16}`, ln(2.5, stoneD)) + R(ccx - 28, 410, 56, 14, 3, ol(stone, 3.5)) + R(ccx - 28, base - 18, 56, 14, 3, ol(stone, 3.5)); }
  for (let i = 0; i < 3; i++) s += R(p0 - 40 - i * 30, base - 4 + i * 16, p1 - p0 + 80 + i * 60, 18, 3, ol(pc(['#ECE6DA', '#E4DED0', '#DCD5C6'][i]), 4));
  s += R(x0 - 10, base - 12, x1 - x0 + 20, 14, 2, ol(stoneD, 4));
  if (night && flood > 0.01) s += P(`M${x0} ${base}L${x0 + 200} 280L${x1 - 200} 280L${x1} ${base}Z`, { fill: '#FFE6A8', opacity: op(0.12 * flood) });
  if (o.parm > 0.01) {
    const k = o.parm;
    s += P(`M${cx - 160} 196 Q${cx - 160} 40 ${cx} 30 Q${cx + 160} 40 ${cx + 160} 196 L${cx + 130} 150 Q${cx + 100} ${f(80 + 30 * (1 - k))} ${cx} ${f(66 + 20 * (1 - k))} Q${cx - 100} ${f(80 + 30 * (1 - k))} ${cx - 130} 150 Z`, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 4, opacity: op(0.5 + 0.5 * k) });
    s += P(`M${p0 - 20} 360 L${cx} 296 L${p1 + 20} 360 L${p1 - 10} 360 L${cx} ${f(312 + 6 * (1 - k))} L${p0 + 10} 360 Z`, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 3.5 }) + R(x0 - 16, 356 - 10 * k, x1 - x0 + 32, 12 + 8 * k, 6, { fill: '#FFF6D6', stroke: LINE, 'stroke-width': 3.5 });
  }
  return s;
}
// the round fountain; coinsK 0..1 -> water turns to gold coins (≥ .4)
function fountain(cx, cy, t, pc, coinsK = 0, on = true) {
  const lw = 6, gold = coinsK > 0.4, wc = gold ? '#FFC93C' : pc('#8FD8F8'), wcD = gold ? '#E0A21A' : pc('#5BB8E8');
  let o = E(cx, cy + 30, 300, 66, { fill: '#000', opacity: 0.15 });
  o += P(`M${cx - 260} ${cy}V${cy + 30}A260 60 0 0 0 ${cx + 260} ${cy + 30}V${cy}Z`, ol(pc('#D8D0C0'), lw)) + E(cx, cy, 260, 58, ol(pc('#ECE6DA'), lw)) + E(cx, cy + 2, 228, 46, { fill: wc }) + E(cx, cy + 2, 228, 46, ln(4, LINE));
  if (!gold) o += P(`M${cx - 160} ${cy + 8}q40 -10 80 0 M${cx + 40} ${cy - 14}q40 -10 80 0 M${cx - 60} ${cy + 24}q30 -8 60 0`, ln(4, '#FFFFFF', 0.7));
  o += R(cx - 26, cy - 150, 52, 156, 6, ol(pc('#ECE6DA'), 5)) + P(`M${cx - 110} ${cy - 150} Q${cx} ${cy - 100} ${cx + 110} ${cy - 150} Z`, ol(pc('#ECE6DA'), 5)) + E(cx, cy - 152, 110, 20, ol(wc, 4)) + R(cx - 12, cy - 220, 24, 70, 5, ol(pc('#ECE6DA'), 4)) + CI(cx, cy - 226, 18, ol(pc('#ECE6DA'), 4));
  if (on) {
    let arcs = '';
    for (const sd of [-1, 1]) for (const k of [0.7, 1]) arcs += `M${cx + sd * 8} ${cy - 236}Q${cx + sd * 120 * k} ${cy - 330 * k} ${cx + sd * 150 * k} ${cy - 150}`;
    for (const sd of [-1, 1]) arcs += `M${cx + sd * 104} ${cy - 150}Q${cx + sd * 150} ${cy - 140} ${cx + sd * 170} ${cy - 10}`;
    if (!gold) o += P(arcs, ln(10, wcD, 0.6)) + P(arcs, ln(4, '#FFFFFF', 0.85));
    let dr = '';
    const L = [];
    for (let i = 0; i < 26; i++) {
      const u = md(t * 0.9 + i / 26, 1), sd = i % 2 ? 1 : -1, k = i % 4 < 2 ? 0.7 : 1;
      const x = cx + sd * (8 + 142 * k * u), y = cy - 236 - 300 * k * u * (1 - u) * 2.4 + u * 90;
      if (gold) L.push([x, y, 10 + 3 * hash(i), true]); else dr += dC(x, y, 5);
    }
    if (gold) o += coinPile(cx - 200, cx + 200, cy + 10, 40 + 40 * coinsK, 3, 0, 26) + coinBatch(L, 0);
    else o += P(dr, { fill: '#FFFFFF', opacity: 0.85 });
  }
  return o;
}
function tsCrowd(t, o) {
  const k = b01(o.crowd, 0.6);
  if (k <= 0) return { back: [], front: [] };
  const up = o.look === 'up';
  const back = [
    ...crowdRow(-2300, 4300, 712, tsScale(712), { seed: 3, density: k, dx: 330, adults: 0.45, gaps: [[640, 1280]], scaleAt: tsScale, arms: up ? 'up' : undefined }),
    ...crowdRow(-2200, 4200, 790, tsScale(790), { seed: 7, density: k, dx: 360, adults: 0.45, gaps: [[560, 1360]], scaleAt: tsScale, arms: up ? 'up' : undefined }),
  ];
  const front = crowdRow(-2000, 4000, 1040, tsScale(1040), { seed: 11, density: k * 0.6, dx: 520, adults: 0.4, gaps: [[300, 1620]], scaleAt: tsScale, arms: up ? 'up' : undefined });
  for (const p of [...back, ...front]) { if (up) { p.look = 0; p.mouth = 'o'; } else if (hash(p.i * 1.3) < 0.3) { p.walk = true; p.ph = p.i; } }
  return { back, front };
}
function townSquareLayers(t, cam, o) {
  const time = SKY[o.time] ? o.time : 'night', pc = painter(time), night = time === 'night', eve = time === 'evening';
  const [vx0, vx1, vy0, vy1] = viewRect(cam, 1, 360);
  const vis = (a, b) => b > vx0 && a < vx1;
  const L = o.lights ?? (night ? 0.95 : eve ? 0.5 : 0);
  const coins = b01(o.coins), cg = clamp(coins / 0.33, 0, 1), ca = clamp((coins - 0.3) / 0.35, 0, 1), cf = clamp((coins - 0.65) / 0.35, 0, 1);
  const parm = b01(o.parmesan), tint = night ? 0.15 : eve ? 0.06 : 0;
  const glows = [];
  // ---------- bg
  const sky = skyBands(time), sm = night ? stars(t, 110) + moon(1560, 110, 72) : eve ? sunDisc(300, 380, 90, t, '#FFC46A') : sunDisc(1600, 120, 64, t);
  let cl = '';
  for (const [cx, cy, cs, sp] of [[-400, 160, 0.9, 7], [700, 90, 0.7, 5], [1800, 200, 0.9, 9], [2900, 120, 0.8, 6]]) cl += night ? G(cloud(md(cx + t * sp + 1400, 5200) - 1400, cy, cs, '#3A4E8E', '#2E3E78'), null, { opacity: 0.8 }) : cloud(md(cx + t * sp + 1400, 5200) - 1400, cy, cs, eve ? '#FFE0D8' : '#FFFFFF', eve ? '#F2A8B8' : '#DCEBFA');
  const [sx0, sx1] = viewRect(cam, 0.3, 300);
  const bc = { day: '#9DB8E0', evening: '#9A6A9A', night: '#26346E' }[time];
  let sk = '', skw = '', i = 0;
  for (let x = Math.floor(sx0 / 170) * 170; x < sx1; x += 170, i++) {
    const h = 200 + 260 * hash(x * 0.011), w = 120 + 40 * hash(x * 0.023), y0 = 600 - h;
    sk += dR(x, y0, w, h + 200) + (hash(x * 0.05) < 0.3 ? dR(x + w / 2 - 4, y0 - 60, 8, 60) : '');
    if (time !== 'day') for (let yy = y0 + 16; yy < 560; yy += 26) for (let xx = x + 12; xx < x + w - 14; xx += 22) if (hash(xx * 0.31 + yy * 0.17) < 0.5 && lightAt(L, xx, yy, i) > 0.5) skw += dR(xx, yy, 9, 12);
  }
  const skyline_ = P(sk, { fill: bc }) + (skw ? P(skw, { fill: '#FFD36E', opacity: 0.85 }) : '');
  const pp = powerPlant(TS_POWER.x, TS_POWER.base, TS_POWER.s, pc, t, L, time);
  // ---------- mid
  let m = '';
  const gx0 = vx0 - 200, gx1 = vx1 + 200, gyB = Math.max(1300, vy1 + 100);
  m += R(gx0, 500, gx1 - gx0, 200, 0, { fill: pc('#7CC86C') });
  for (const [a, b, fl, so] of TS_SHOPS) if (vis(a - 40, b + 40)) m += shopBlock(a, b, TS.base, fl, so, pc, L, glows, parm);
  if (vis(1450, 2130)) {
    const mx = 1790, my = 430, bulbs = [];
    let mq = R(mx - 280, my - 50, 560, 100, 8, ol(pc('#FFF4DA'), 5)) + R(mx - 264, my - 36, 528, 72, 4, { fill: pc('#FFFFFF') }) + T(o.marquee || 'NOW: SPAGHETTI 2', mx, my + 14, 40, pc('#5A2E9A'));
    for (let k = 0; k < 22; k++) bulbs.push(dC(mx - 270 + k * (540 / 21), my - 50, 6), dC(mx - 270 + k * (540 / 21), my + 50, 6));
    mq += P(bulbs.filter((_, k) => (k + Math.floor(t * 6)) % 3).join(''), { fill: mix(pc('#E8D8A0'), '#FFF6B0', night || eve ? 1 : 0.4), stroke: LINE, 'stroke-width': 2 });
    m += mq;
    if (night) glows.push([mx, my, 600, 120, 0.8]);
  }
  if (vis(2150, 2760)) m += G(P(dR(-120, -60, 50, 44) + dR(-40, -72, 46, 56) + dR(30, -58, 60, 42), { fill: pc('#C8955A'), stroke: LINE, 'stroke-width': 3 }) + P(dP([[-118, -60], [-108, -76], [-98, -60]]) + dP([[-86, -60], [-76, -76], [-66, -60]]), { fill: pc('#C8955A'), stroke: LINE, 'stroke-width': 3 }) + CI(-104, -40, 4, { fill: LINE }) + CI(-84, -40, 4, { fill: LINE }) + R(-36, -96, 38, 26, 6, ol(pc('#FFE9A8'), 3)) + R(34, -86, 52, 26, 8, ol(pc('#E8505B'), 3)), tr(2390, 560));
  if (vis(TS.ch[0] - 200, TS.ch[1] + 200)) m += cityHall(pc, L, glows, t, { clock: o.clock, flag: o.flag, parm, flood: L });
  const py0 = TS.base + 8;
  m += R(gx0, py0, gx1 - gx0, gyB - py0, 0, { fill: pc('#E8DCC8') }) + R(gx0, py0, gx1 - gx0, gyB - py0, 0, { fill: 'url(#stnPave)' }) + R(gx0, py0, gx1 - gx0, 16, 0, { fill: '#000', opacity: 0.08 });
  let rings = '';
  for (const r of [380, 520, 680]) rings += dE(TS.fx, TS.fy + 30, r, r * 0.24);
  m += P(rings, ln(10, pc('#D2C4AA'))) + P(rings, ln(3, pc('#F4ECDC')));
  for (const [x, y] of [[150, 700], [1770, 700], [-1200, 700], [3100, 700]]) if (vis(x - 160, x + 160)) { const s_ = tsScale(y); m += P(`M${f(x - 120 * s_ / 0.3)} ${f(y - 50 * s_ / 0.3)}H${f(x + 120 * s_ / 0.3)}L${f(x + 100 * s_ / 0.3)} ${y}H${f(x - 100 * s_ / 0.3)}Z`, ol(pc('#C9B79A'), 5)) + tree(x, y - 48 * s_ / 0.3, s_ * 2.1, pc, { sway: Math.sin(t + x) }); }
  const lampsOn = night ? lightAt(o.lamps ?? L, 0, 0, 0, 1) : eve ? 0.8 : 0;
  for (const x of [420, 1500, -600, 2500]) if (vis(x - 120, x + 120)) m += (lampsOn > 0.01 ? lampPool(x, 706, 160, 22, lampsOn) : '') + plazaLamp(x, 700, tsScale(700) * 2.3, lampsOn, pc);
  for (const x of [-300, 2250]) if (vis(x - 140, x + 140)) m += G(R(-130, -70, 260, 18, 5, ol(pc('#2BA59E'), 5)) + R(-130, -40, 260, 16, 5, ol(pc('#2BA59E'), 5)) + P('M-110 -24 V0 M110 -24 V0', ln(10, pc('#3A4A6A'))), tr(x, 730, tsScale(730) / 0.3));
  if (cg > 0 && ca < 0.7) { const C_ = []; for (let x = Math.floor(vx0 / 26) * 26; x < vx1; x += 26) for (const [y0, y1] of [[660, 760], [800, 1100]]) if (hash(x * 0.37 + y0) < cg * 0.5) C_.push([x + hash(x) * 20, y0 + hash(x * 1.7 + y0) * (y1 - y0), 8 + 6 * hash(x * 2.3)]); m += coinBatch(C_, tint); }
  if (ca > 0) {
    let edge = `M${f(vx0 - 100)} ${py0 + 30}`;
    for (let x = Math.floor((vx0 - 100) / 40) * 40; x <= vx1 + 140; x += 40) edge += `Q${f(x + 20)} ${f(py0 + 18 - 8 * hash(x * 0.11))} ${f(x + 40)} ${py0 + 26}`;
    edge += `V${f(gyB)}H${f(vx0 - 100)}Z`;
    m += G(P(edge, { fill: 'url(#stnCoinSm)' }) + R(vx0 - 100, 860, vx1 - vx0 + 300, gyB - 860, 0, { fill: 'url(#stnCoin)' }) + P(edge, { fill: 'none', stroke: LINE, 'stroke-width': 4 }) + (tint ? P(edge, { fill: '#1A2450', opacity: f(tint) }) : ''), null, { opacity: op(ca) });
    if (cf > 0) {
      let st = '';
      for (let k = 0; k < 40; k++) { const y = 700 + hash(k * 3.3) * 500, x = md(k * 233 + t * (160 + 120 * hash(k)), 4600) + Math.floor(vx0 / 4600) * 4600; for (const xx of [x, x + 4600]) if (xx > vx0 && xx < vx1) st += `M${f(xx)} ${f(y)}q30 -10 60 0t60 0`; }
      m += P(st, ln(6, '#FFF0A8', op(0.8 * cf)));
      for (const [px, pw] of [[-1800, 600], [-700, 500], [300, 460], [1700, 520], [2600, 600], [3600, 560]]) if (vis(px - pw, px + pw)) m += coinPile(px - pw / 2, px + pw / 2, 700, 50 + 80 * cf, px, tint, 22);
    }
  }
  const cr = tsCrowd(t, o);
  m += crowd(cr.back, { t, pc, zoom: cam.zoom ?? 1 });
  if (parm > 0.01) m += parmHeaps(vx0, vx1, 700, parm, 5, 1) + parmHeaps(vx0, vx1, 800, parm, 6, 1.3);
  // ---------- front: fountain + front crowd + front coin dunes
  let fr = '';
  if (o.fountain !== false && vis(600, 1320)) fr += fountain(TS.fx, TS.fy, t, pc, coins, true) + (parm > 0.01 ? parmHeaps(TS.fx - 250, TS.fx + 250, TS.fy - 50, parm, 9, 1.4) : '');
  fr += crowd(cr.front, { t, pc, zoom: cam.zoom ?? 1 });
  if (cf > 0) for (const [px, pw] of [[-900, 700], [2800, 700]]) if (vis(px - pw, px + pw)) fr += coinPile(px - pw / 2, px + pw / 2, 1070, 60 + 100 * cf, px + 1, tint, 30);
  if (parm > 0.01) fr += parmHeaps(vx0, vx1, 1060, parm, 7, 2);
  // ---------- fg (k 1.25): lamp posts at the plaza corners; parmesan snowfall
  let fg = '';
  const [fx0, fx1] = viewRect(cam, 1.25, 300);
  for (const x of [-700, 2700]) if (x > fx0 - 200 && x < fx1 + 200) fg += plazaLamp(x, 1500, 2.2, lampsOn, pc) + plazaLampGlow(x, 1500, 2.2, lampsOn);
  let snow = '';
  if (parm > 0.01) { let d = ''; for (let k = 0; k < Math.round(100 * parm); k++) { const x = vx0 + hash(k * 1.3) * (vx1 - vx0) + Math.sin(t + k) * 20, y = vy0 + md(hash(k * 7.7) * 1400 + t * (90 + 60 * hash(k)), vy1 - vy0 + 200) - 100, r = 3 + 4 * hash(k * 3.1); d += `M${f(x - r)} ${f(y)}l${f(r)} ${f(-r * 0.8)}l${f(r * 0.9)} ${f(r * 0.6)}l${f(-r * 0.6)} ${f(r)}Z`; } snow = P(d, { fill: '#FFF6D6', stroke: '#D8C890', 'stroke-width': 1.2 }); }
  // ---------- light
  let li = '';
  if (night || eve) li += winGlows(glows);
  for (const x of [420, 1500, -600, 2500]) if (vis(x - 300, x + 300)) li += plazaLampGlow(x, 700, tsScale(700) * 2.3, lampsOn);
  return layersOf({
    bg: layer(sky, cam, 0.03) + layer(sm, cam, 0.04) + layer(cl, cam, 0.08) + layer(skyline_, cam, 0.3) + layer(pp, cam, TS_POWER.k),
    mid: layer(m, cam, 1), front: layer(fr, cam, 1), fg: layer(snow, cam, 1) + layer(fg, cam, 1.25), light: layer(li, cam, 1),
    order: ['bg', 'mid', 'front', 'fg', 'light'],
  });
}
const TS_POWER = { x: 1900, base: 700, s: 0.6, k: 0.35 };
const townSquare = makeCamSet(townSquareLayers, ['bg', 'mid', '@back', 'front', '@after', 'fg', 'light']);
townSquare.crowdAt = (t, o = {}) => { const c = tsCrowd(t, o); return [...c.back, ...c.front]; };

// ================================================================= 3. SKYLINE — the night town under a big moon (camera set)
// Layers back -> front: sky k .03 · stars .04 · MOON k .04 (centre 1330, 300, r 230; clip #stnMoonClip in that layer for
// the dragon's shadow) · clouds .08 · hills + far city .15 · downtown + CITY HALL dome (x 520) .3 · POWER PLANT (x 1500)
// + mid city .5 · suburb rooftops + trees .7 · THE HERO'S ROOF k 1 (plum shingles, ridge y 880, brick chimney x 120,
// TV antenna x 1240). Window lights: o.lights = number | fn(x, y, i) evaluated in each layer's coords — e.g. ST.blink(t).
// o: { time (default 'night'), lights (default 1), moon (default true), clouds (default true), roof (default true),
//      power (default true), smoke (default true), parmesan 0..1, coins 0..1 (gold in the streets + coins on the roof) }
const SKY_MOON = { x: 1250, y: 236, r: 200, k: 0.04 };
def(`<clipPath id="stnMoonClip"><circle cx="${SKY_MOON.x}" cy="${SKY_MOON.y}" r="${SKY_MOON.r}"/></clipPath>`);
const SKY_ROOF = { y: 880, x0: -900, x1: 2900, chimney: 120, antenna: 1240 };
const SKY_POWER = { x: 1650, base: 900, s: 0.75, k: 0.7 };
function cityLayer(x0, x1, base, o, L, seed) {
  let b = '', lit = '', dark = '', i = 0;
  for (let x = Math.floor(x0 / o.step) * o.step; x < x1; x += o.step, i++) {
    const hh = hash(x * 0.0137 + seed), w = lerp(o.wMin, o.wMax, hash(x * 0.029 + seed)), h = lerp(o.hMin, o.hMax, hh * hh), bx = x + (hash(x * 0.07 + seed) - 0.5) * o.step * 0.3, y0 = base - h;
    if (o.skip && o.skip.some(([a, c]) => bx + w > a && bx < c)) continue;
    const roof = o.roofs && hash(x * 0.091 + seed) < 0.35;
    b += roof ? `M${f(bx)} ${f(base + 400)}V${f(y0)}L${f(bx + w / 2)} ${f(y0 - w * 0.35)}L${f(bx + w)} ${f(y0)}V${f(base + 400)}Z` : dR(bx, y0, w, h + 400);
    if (!roof && hash(x * 0.17 + seed) < 0.25) b += dR(bx + w * 0.3, y0 - 40, 6, 40);
    for (let yy = y0 + o.gapY * 0.7; yy < base - o.winH; yy += o.gapY) for (let xx = bx + o.gapX * 0.5; xx < bx + w - o.winW - 4; xx += o.gapX) {
      const r = hash(xx * 0.313 + yy * 0.171 + seed);
      if (r > 0.62) continue;
      const v = lightAt(L, xx, yy, i);
      if (v * (r < 0.5 ? 1 : 0.4) > 0.45) lit += dR(xx, yy, o.winW, o.winH); else dark += dR(xx, yy, o.winW, o.winH);
    }
  }
  return P(b, { fill: o.col }) + (dark && o.dark ? P(dark, { fill: o.dark }) : '') + (lit ? P(lit, { fill: o.lit || '#FFD36E' }) : '');
}
function skylineLayers(t, cam, o) {
  const time = SKY[o.time] ? o.time : 'night', pc = painter(time), night = time === 'night';
  const L = o.lights ?? (night ? 1 : time === 'evening' ? 0.6 : 0);
  const parm = b01(o.parmesan), coins = b01(o.coins);
  const vr = (k) => viewRect(cam, k, 300);
  const sky = skyBands(time, -900, 760, 22);
  const st = night ? stars(t, 140, -600, 2500, -1000, 560, 5) : '';
  const mo = o.moon === false ? '' : night || time === 'evening' ? moon(SKY_MOON.x, SKY_MOON.y, SKY_MOON.r) : sunDisc(SKY_MOON.x, SKY_MOON.y, 120, t);
  let cl = '';
  if (o.clouds !== false) for (const [cx, cy, cs, sp] of [[-200, 140, 1.1, 8], [900, 60, 0.8, 6], [1900, 520, 1.2, 10], [2700, 90, 0.9, 7]]) cl += night ? G(cloud(md(cx + t * sp + 1200, 4800) - 1200, cy, cs, '#2E4282', '#24346E'), null, { opacity: 0.85 }) : cloud(md(cx + t * sp + 1200, 4800) - 1200, cy, cs);
  const C = night ? { hill: '#1A2860', far: '#2A3C7A', mid: '#22306A', dk: '#30427E' } : time === 'evening' ? { hill: '#7A5A8E', far: '#9A6A9A', mid: '#6A4E80', dk: '#5A4470' } : { hill: '#8FB89A', far: '#A9C3E8', mid: '#8AA6D4', dk: '#7C98C8' };
  const [a0, a1] = vr(0.15);
  let far = P(`M${f(a0 - 200)} 760 Q${f(a0 + 400)} 640 ${f(a0 + 1000)} 690 T${f(a0 + 2200)} 680 T${f(a0 + 3400)} 690 T${f(a0 + 4600)} 680 V1400 H${f(a0 - 200)} Z`, { fill: C.hill });
  far += cityLayer(a0, a1, 720, { step: 90, hMin: 40, hMax: 160, wMin: 60, wMax: 90, col: C.far, winW: 6, winH: 8, gapX: 14, gapY: 18 }, L, 1);
  const [b0, b1] = vr(0.3);
  let dt = cityLayer(b0, b1, 760, { step: 140, hMin: 80, hMax: 360, wMin: 90, wMax: 130, col: C.mid, dark: C.dk, winW: 10, winH: 13, gapX: 22, gapY: 28, skip: [[740, 1060]] }, L, 2);
  dt += G(P('M380 760 V600 H660 V760 Z M440 600 V540 H600 V600 Z M430 545 Q520 400 610 545 Z M514 405 V360 H526 V405 Z', { fill: C.mid }), 'translate(380 0)');
  let chw = '';
  for (const wx of [780, 820, 980, 1010]) for (const wy of [620, 680]) if (lightAt(L, wx, wy, wx) > 0.5) chw += dR(wx, wy, 12, 18);
  dt += (chw ? P(chw, { fill: '#FFD36E' }) : '') + CI(900, 568, 16, { fill: night ? '#FFF4C8' : '#FFFFFF', stroke: LINE, 'stroke-width': 3 });
  const [c0, c1] = vr(0.5);
  let mc = cityLayer(c0, c1, 800, { step: 170, hMin: 60, hMax: 220, wMin: 110, wMax: 150, col: night ? '#1C2A5E' : C.dk, dark: night ? '#2C3C78' : null, winW: 12, winH: 16, gapX: 26, gapY: 32, roofs: true }, L, 3);
  const [d0, d1] = vr(0.7);
  const pSkip = o.power !== false ? [SKY_POWER.x - 330, SKY_POWER.x + 720] : null;
  let sub = treeRow(d0, d1, 860, pc, 4, 120, 200, 260, pSkip);
  if (pSkip) sub += powerPlant(SKY_POWER.x, SKY_POWER.base, SKY_POWER.s, pc, t, L, time);
  let rw = '', rl = '';
  const cols = ['#A8E0C4', '#FFC3A0', '#CDB8F0', '#A9D2F2', '#F7A8A0', '#FFE0A8', '#9ED9D2'], roofs = ['#3F6E8C', '#8A4A5A', '#4C4A7A', '#5A4A3A', '#3E5A7A', '#5A6A3A', '#7A3E5A'];
  const walls = new Map(), rfs = new Map();
  for (let x = Math.floor(d0 / 330) * 330, i = 0; x < d1; x += 330, i++) {
    const k = Math.floor(hash(x * 0.019 + 5) * cols.length), w = 230 + 60 * hash(x * 0.03), h = 110 + 40 * hash(x * 0.07), bx = x + 40 * hash(x * 0.11), y0 = 900 - h;
    if (pSkip && bx + w > pSkip[0] && bx < pSkip[1]) continue;
    walls.set(cols[k], (walls.get(cols[k]) || '') + dR(bx, y0, w, h + 200));
    rfs.set(roofs[k], (rfs.get(roofs[k]) || '') + `M${f(bx - 18)} ${f(y0 + 4)}L${f(bx + w / 2)} ${f(y0 - 90)}L${f(bx + w + 18)} ${f(y0 + 4)}Z`);
    for (const wx of [bx + w * 0.22, bx + w * 0.62]) { if (lightAt(L, wx, y0 + 30, i) > 0.5 && hash(wx) < 0.75) rl += dR(wx, y0 + 26, 40, 46); else rw += dR(wx, y0 + 26, 40, 46); }
  }
  for (const [c, d] of walls) sub += P(d, ol(pc(c), 5));
  for (const [c, d] of rfs) sub += P(d, ol(pc(c), 5));
  sub += P(rw, ol(night ? '#2B3A6C' : pc('#A9D8F5'), 4)) + (rl ? P(rl, ol('#FFD36E', 4)) : '');
  if (coins > 0) { const Cn = []; for (let x = Math.floor(d0 / 40) * 40; x < d1; x += 40) if (hash(x * 0.3) < coins * 0.6) Cn.push([x, 912 + hash(x * 1.1) * 30, 7 + 4 * hash(x)]); sub += R(d0, 904, d1 - d0, 60, 0, { fill: '#E9A52A', opacity: op(coins * 0.8) }) + coinBatch(Cn, 0.1); }
  if (parm > 0.01) sub += parmHeaps(d0, d1, 812, parm, 8, 1.2);
  let roof = '';
  if (o.roof !== false) {
    const ry = SKY_ROOF.y, R0 = SKY_ROOF.x0, R1 = SKY_ROOF.x1;
    const rc = pc('#5E4C92'), rs = pc('#48397A'), cap = pc('#3A2E63');
    roof += R(SKY_ROOF.chimney - 70, ry - 250, 140, 300, 0, ol(pc('#C1583C'), 7)) + R(SKY_ROOF.chimney - 70, ry - 250, 140, 300, 0, { fill: 'url(#stnBrick)' }) + R(SKY_ROOF.chimney - 86, ry - 276, 172, 34, 4, ol(pc('#8A3A2A'), 6));
    if (o.smoke !== false) for (let k = 0; k < 3; k++) { const u = md(t * 0.3 + k / 3, 1); roof += CI(SKY_ROOF.chimney + u * 60, ry - 300 - u * 260, 26 + 36 * u, { fill: night ? '#6A7AAA' : '#E8ECF4', opacity: f(0.5 * (1 - u)) }); }
    const ax = SKY_ROOF.antenna, ant = `M${ax} ${ry} V${ry - 330} M${ax - 90} ${ry - 300} H${ax + 90} M${ax - 70} ${ry - 250} H${ax + 70} M${ax - 50} ${ry - 200} H${ax + 50} M${ax} ${ry - 330} L${ax + 40} ${ry - 370}`;
    roof += P(ant, ln(13, LINE)) + P(ant, ln(6, mix(pc('#E6ECF4'), '#FFFFFF', 0.3)));
    const plane = `M${R0} ${ry}H${R1}L${R1 + 300} ${ry + 900}H${R0 - 300}Z`;
    roof += P(plane, { fill: rc }) + G(R(R0 - 400, ry, R1 - R0 + 800, 900, 0, { fill: 'url(#stnShingle)' }), `translate(0 ${ry}) scale(1.6 1.6) translate(0 ${-ry})`) + P(`M${R0} ${ry + 160}H${R1} M${R0 - 40} ${ry + 320}H${R1 + 40}`, ln(4, rs, 0.6));
    roof += P(`M${R0} ${ry + 4}H${R1}`, ln(30, cap)) + P(`M${R0} ${ry - 11}H${R1}`, ln(5, LINE)) + P(`M${R0} ${ry + 19}H${R1}`, ln(4, LINE, 0.6));
    if (night) roof += P(`M${R0} ${ry - 4}H${R1}`, ln(4, '#B8B0FF', 0.5));
    if (parm > 0.01) roof += parmHeaps(R0, R1, ry + 10, parm, 11, 2.4) + parmHeaps(R0, R1, ry + 260, parm * 0.8, 12, 3);
    if (coins > 0.2) roof += coinBatch(Array.from({ length: Math.round(18 * coins) }, (_, i) => [200 + hash(i * 1.7) * 1500, ry + 60 + hash(i * 2.3) * 180, 14 + 6 * hash(i), hash(i * 3) < 0.3]), night ? 0.12 : 0);
  }
  let snow = '';
  if (parm > 0.01) { let d = ''; for (let k = 0; k < Math.round(110 * parm); k++) { const x = -100 + hash(k * 1.3) * 2120 + Math.sin(t + k) * 20, y = md(hash(k * 7.7) * 1300 + t * (80 + 60 * hash(k)), 1300) - 120, r = 3 + 5 * hash(k * 3.1); d += `M${f(x - r)} ${f(y)}l${f(r)} ${f(-r * 0.8)}l${f(r * 0.9)} ${f(r * 0.6)}l${f(-r * 0.6)} ${f(r)}Z`; } snow = P(d, { fill: '#FFF6D6', stroke: '#D8C890', 'stroke-width': 1.2 }); }
  return layersOf({
    bg: layer(sky, cam, 0.03) + layer(st, cam, 0.04) + layer(mo, cam, SKY_MOON.k) + layer(cl, cam, 0.08) + layer(far, cam, 0.15) + layer(dt, cam, 0.3) + layer(mc, cam, 0.5) + layer(sub, cam, 0.7),
    mid: layer(roof, cam, 1), front: '', fg: layer(snow, cam, 0.9), light: '',
    order: ['bg', 'mid', 'front', 'fg', 'light'],
  });
}
const skyline = makeCamSet(skylineLayers, ['bg', '@back', 'mid', 'front', '@after', 'fg', 'light']);
skyline.blink = blink;

// ================================================================= anchors + exports
const STREET_CAMS = {
  wide: { x: 0, y: 0, zoom: 1 },
  long: camAt(1000, 520, 0.6),
  establish: camAt(1300, 420, 0.78),
  heroHouse: camAt(560, 470, 1.25),
  window: camAt(755, 400, 2.2),
  belt: camAt(1250, 560, 0.85),
  grubb: camAt(1460, 560, 1.3),
  petunias: camAt(1200, 640, 2.4),
  van: camAt(2680, 640, 1.05),
  vanClose: camAt(2620, 700, 1.6),
  shop: camAt(3650, 480, 1.2),
  shopTV: camAt(SHOP.tv.x + SHOP.tv.w / 2, SHOP.tv.y + SHOP.tv.h / 2 + 10, 3.4),
  wires: camAt(1100, 240, 0.8),
  sky: camAt(1100, 0, 0.9),
  river: camAt(1500, 820, 1.15),
  low: camAt(960, 860, 1.3),
  corner: camAt(4600, 520, 1),
  pan: [{ x: -1200, y: 0, zoom: 1 }, { x: 2600, y: 0, zoom: 1 }],
};
const FLOOR = { street: SL.main, townSquare: 960, skyline: SKY_ROOF.y };
const SPOTS = {
  street: {
    scaleAt: stScale,
    lines: {
      yard: { y: 650, s: stScale(650) }, back: { y: 712, s: stScale(712) }, farLane: { y: 790, s: stScale(790) },
      nearLane: { y: 880, s: stScale(880) }, main: { y: SL.main, s: 0.5 }, front: { y: 1050, s: stScale(1050) },
    },
    walk: { x0: -4000, x1: 7300, y: SL.main, s: 0.5 },
    ground: { houseBase: SL.base, sidewalk: [SL.sw0, SL.sw1], curb: SL.curb, road: [SL.curb, SL.near], centre: SL.mid, nearSidewalk: [SL.nsw, SL.vg] },
    heroHouse: {
      x0: HERO.x0, x1: HERO.x1, door: { x: HERO.door, y: 600, s: stScale(600) }, porch: { x: 420, y: 598, s: stScale(598) },
      window: { x: HERO.win[0] + HERO.win[2] / 2, y: HERO.win[1] + HERO.win[3], x0: HERO.win[0], y0: HERO.win[1], w: HERO.win[2], h: HERO.win[3] },
      luluWindow: { x: 268, y: 392 }, roofRidge: { x0: 150, x1: 640, y: HERO.ridge }, mailbox: { x: 520, y: 690 }, path: { x: 412, y: 690 },
    },
    grubb: {
      gate: { x: 1435, y: 712, s: stScale(712) }, yard: { x: 1300, y: 652, s: stScale(652) }, door: { x: GRUBB.door, y: 602, s: stScale(602) },
      fence: { x0: GRUBB.fx0, x1: GRUBB.fx1, y: GRUBB.fy, top: GRUBB.fy - 64 },
      petunias: { x0: GRUBB.fx0 + 8, x1: GRUBB.fx1 - 8, y: GRUBB.fy + 10, cx: 1200, beds: [{ x0: 1008, x1: 1389 }, { x0: 1481, x1: 1952 }], house: [{ x0: 1160, x1: 1380, y: 612 }, { x0: 1500, x1: 1790, y: 612 }] },
      snail: { x: 1250, y: 712, s: stScale(712) },
    },
    van: {
      x: VAN.x, y: VAN.base, s: VAN.s, x0: Math.round(VAN.x - 640 * VAN.s), x1: Math.round(VAN.x + 640 * VAN.s),
      window: { x: Math.round(VAN.x + 100 * VAN.s), y: Math.round(VAN.base - 315 * VAN.s) }, roof: { x: VAN.x, y: Math.round(VAN.base - 480 * VAN.s) },
      cone: { x: VAN.x, y: Math.round(VAN.base - 760 * VAN.s) },
      rexBehind: { x: VAN.x + 120, y: 830, s: stScale(830) }, rexFront: { x: VAN.x - 60, y: 1010, s: stScale(1010) },
    },
    shopTV: { x: SHOP.tv.x, y: SHOP.tv.y, w: SHOP.tv.w, h: SHOP.tv.h, cx: SHOP.tv.x + SHOP.tv.w / 2, cy: SHOP.tv.y + SHOP.tv.h / 2 },
    shop: { x0: SHOP.x0, x1: SHOP.x1, door: { x: 3925, y: 712, s: stScale(712) }, window: { x0: SHOP.win[0], y0: SHOP.win[1], w: SHOP.win[2], h: SHOP.win[3] } },
    corner: { x: 4590, y: 712, stop: { x: 4950, y: 700 }, sideStreet: { x: 4590, y0: 470, y1: SL.curb } },
    lamps: ST_LAMPS.map((x) => ({ x, base: 698, head: { x: Math.round(x + 100 * stScale(700) * 3.4), y: Math.round(698 - 470 * stScale(700) * 3.4) } })),
    poles: ST_POLES.map((x) => ({ x, top: 40, crossarm: 62 })),
    wireY,                                   // wireY(i, x): y of wire i (0 top, 1, 2 lowest) at x
    river: { y0: SL.curb - 22, y1: SL.near + 6, lanes: [{ y: 800, s: stScale(800) }, { y: 850, s: stScale(850) }, { y: 900, s: stScale(900) }], flow: 260, floatAt: street.floatAt },
    beltPath: [
      { x: 755, y: 438, s: 0.21 }, { x: 860, y: 470, s: 0.22 }, { x: 948, y: 556, s: 0.235 }, { x: 975, y: 640, s: 0.25 },
      { x: 1000, y: 700, s: 0.28 }, { x: 1080, y: 768, s: 0.33 }, { x: 1400, y: 772, s: 0.34 }, { x: 4000, y: 772, s: 0.34 }, { x: 7600, y: 772, s: 0.34 },
    ],
    cams: STREET_CAMS,
  },
  townSquare: {
    scaleAt: tsScale,
    lines: { steps: { y: 664, s: tsScale(664) }, back: { y: 712, s: tsScale(712) }, mid: { y: 790, s: tsScale(790) }, main: { y: 960, s: 0.5 }, front: { y: 1040, s: tsScale(1040) } },
    cityHall: { x0: TS.ch[0], x1: TS.ch[1], door: { x: 960, y: 652, s: tsScale(652) }, steps: { x0: 650, x1: 1270, y: 680, s: tsScale(680) }, roof: { y: 350 }, pediment: { x: 960, y: 296 } },
    dome: { x: 960, y: 30, base: 196, rx: 160, perch: { x: 960, y: 40 }, s: tsScale(640), lantern: { x: 960, y: -6 }, flag: { x: 960, y: -150 } },
    clock: { x: 960, y: CLK.y, r: 44 },
    fountain: { x: TS.fx, y: TS.fy, rx: 260, ry: 58, top: { x: TS.fx, y: TS.fy - 236 }, rim: { y: TS.fy - 20, s: tsScale(TS.fy) }, behind: { y: 820, s: tsScale(820) } },
    power: { x: TS_POWER.x, y: Math.round(TS_POWER.base - 300 * TS_POWER.s), k: TS_POWER.k, s: r3(TS_POWER.s * 0.5), chimneys: [{ x: Math.round(TS_POWER.x - 200 * TS_POWER.s), y: Math.round(TS_POWER.base - 820 * TS_POWER.s) }, { x: Math.round(TS_POWER.x - 60 * TS_POWER.s), y: Math.round(TS_POWER.base - 720 * TS_POWER.s) }] },
    shops: Object.fromEntries(TS_SHOPS.map(([a, b, fl, so]) => [so.sign.toLowerCase().replace(/[^a-z]+/g, ''), { x0: a, x1: b, door: { y: 652 } }])),
    lamps: [420, 1500, -600, 2500].map((x) => ({ x, y: 700 })),
    cams: {
      wide: { x: 0, y: 0, zoom: 1 }, establish: camAt(960, 330, 0.72), dragon: camAt(960, 160, 0.55), dome: camAt(960, 140, 1.6),
      clock: camAt(960, 250, 2.6), hall: camAt(960, 440, 1.3), fountain: camAt(960, 760, 1.5), plaza: camAt(960, 760, 0.9),
      crowd: camAt(400, 640, 1.4), cinema: camAt(1790, 470, 1.4), bank: camAt(-570, 480, 1.3), power: { x: 700, y: -300, zoom: 1.2 },
      pan: [{ x: -1500, y: 0, zoom: 1 }, { x: 1700, y: 0, zoom: 1 }],
    },
  },
  skyline: {
    moon: { ...SKY_MOON, clip: 'stnMoonClip' },
    roof: { x: 640, y: SKY_ROOF.y, s: 0.5, x0: 260, x1: 1100, chimney: { x: SKY_ROOF.chimney, top: SKY_ROOF.y - 276 }, antenna: { x: SKY_ROOF.antenna, top: SKY_ROOF.y - 370 } },
    sit: { x: 700, y: SKY_ROOF.y + 30, s: 0.5 },
    power: { x: SKY_POWER.x, y: Math.round(SKY_POWER.base - 300 * SKY_POWER.s), k: SKY_POWER.k, s: r3(SKY_POWER.s * 0.5), chimneys: [{ x: Math.round(SKY_POWER.x - 200 * SKY_POWER.s), y: Math.round(SKY_POWER.base - 820 * SKY_POWER.s) }, { x: Math.round(SKY_POWER.x - 60 * SKY_POWER.s), y: Math.round(SKY_POWER.base - 720 * SKY_POWER.s) }] },
    cityHall: { x: 900, y: 400, k: 0.3 },
    cams: { wide: { x: 0, y: 0, zoom: 1 }, hero: camAt(660, 620, 1.6), heroLow: camAt(700, 760, 1.25), moon: { x: 380, y: -520, zoom: 1.15 }, power: { x: 986, y: 86, zoom: 1.6 }, city: { x: 0, y: -120, zoom: 0.8 }, pan: [{ x: -500, y: -80, zoom: 1 }, { x: 600, y: -80, zoom: 1 }] },
  },
};
const DEFS = `<defs>${DEF.join('')}</defs>`;

module.exports = {
  street, townSquare, skyline, blink, wave,
  FLOOR, SPOTS, DEFS,
  camTf, layer, toScreen, camAt, viewRect, makeSet, makeCamSet, mix, glow, painter,
  crowd, crowdRow, coinBatch, coinFeet, coinPile, riverLip, parmHeaps, tree, bush, cloud, lampPost, car, bin, hydrant, picketFence, petunias, iceVan, moon, stars, house, shopBlock, plazaLamp, powerPlant, fountain, cityHall,
};
