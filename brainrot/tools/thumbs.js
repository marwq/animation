// YouTube thumbnails (4 variants) for "What If Your BRAINROTS Came to Life?", built from the video's rig, sets and kits.
// Usage: node tools/thumbs.js [all|1|2|3|4]   -> thumbs/thumb_N.png (1920x1080) + thumb_N.jpg (1280x720)
'use strict';

const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const S = require('../rig/svg');
const STY = require('../rig/style');
const C = require('../rig/cast');
const BR = require('../rig/brainrots');
const B = require('../scenes/brkit');
const H = require('../scenes/sets_house');
const ST = require('../scenes/sets_town');
const { openRenderer } = require('./render');

const { draw } = C;
const OUT = path.join(__dirname, '..', 'thumbs');
const W = 1920, H_ = 1080;
const { f } = S;
const INK = '#141833';

// every static <defs> the kits need (same list as scenes/main.js, without loading the scene modules)
const optDefs = (m) => { try { return require(m).DEFS || ''; } catch (e) { if (e.code === 'MODULE_NOT_FOUND') return ''; throw e; } };
const STATIC_DEFS = STY.DEFS + STY.FRAME_DEFS + optDefs('../scenes/env') +
  ['../scenes/sets_house', '../scenes/sets_town', '../scenes/brkit', '../scenes/respawn', '../scenes/gameui', '../rig/extras', '../rig/brainrots'].map(optDefs).join('');

// ---------------------------------------------------------------- thumbnail defs
const DEFS = `<defs>
<linearGradient id="tW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#F7F2FF"/><stop offset="1" stop-color="#D9C8FF"/></linearGradient>
<linearGradient id="tY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7A1"/><stop offset="0.45" stop-color="#FFD21F"/><stop offset="1" stop-color="#FF9A12"/></linearGradient>
<linearGradient id="tG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4FFB0"/><stop offset="0.45" stop-color="#7BEA4F"/><stop offset="1" stop-color="#22B34A"/></linearGradient>
<linearGradient id="tR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD0D0"/><stop offset="0.45" stop-color="#FF4D5E"/><stop offset="1" stop-color="#C8102E"/></linearGradient>
<linearGradient id="tRb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF4D5E"/><stop offset="0.2" stop-color="#FFB020"/><stop offset="0.4" stop-color="#FFE14D"/><stop offset="0.6" stop-color="#4DE36B"/><stop offset="0.8" stop-color="#3DA9FF"/><stop offset="1" stop-color="#B05CFF"/></linearGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.85"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
<radialGradient id="haloWhite" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="0.4" stop-color="#FFF6C8" stop-opacity="0.55"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient>
<radialGradient id="haloGold" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF8D0" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FFC93C" stop-opacity="0.6"/><stop offset="1" stop-color="#FF9A12" stop-opacity="0"/></radialGradient>
<radialGradient id="haloPink" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE6F4" stop-opacity="0.9"/><stop offset="0.35" stop-color="#FF5FA8" stop-opacity="0.55"/><stop offset="1" stop-color="#A24BFF" stop-opacity="0"/></radialGradient>
<radialGradient id="haloSecret" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#2A0E4A" stop-opacity="0.95"/><stop offset="0.55" stop-color="#3A1260" stop-opacity="0.75"/><stop offset="1" stop-color="#3A1260" stop-opacity="0"/></radialGradient>
<radialGradient id="haloMoon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF6D0" stop-opacity="0.85"/><stop offset="0.4" stop-color="#FFE7A0" stop-opacity="0.35"/><stop offset="1" stop-color="#8C7BFF" stop-opacity="0"/></radialGradient>
<filter id="bgBlur" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${W + 80}" height="${H_ + 80}"><feGaussianBlur stdDeviation="2.6"/></filter>
<filter id="bgBlur2" filterUnits="userSpaceOnUse" x="-40" y="-40" width="${W + 80}" height="${H_ + 80}"><feGaussianBlur stdDeviation="4.5"/></filter>
<radialGradient id="vigT" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0A0620" stop-opacity="0.55"/></radialGradient>
<radialGradient id="vigP" cx="0.55" cy="0.45" r="0.8"><stop offset="0.5" stop-color="#1A0630" stop-opacity="0"/><stop offset="1" stop-color="#1A0630" stop-opacity="0.62"/></radialGradient>
<radialGradient id="vigG" cx="0.5" cy="0.5" r="0.8"><stop offset="0.55" stop-color="#3A1A00" stop-opacity="0"/><stop offset="1" stop-color="#3A1A00" stop-opacity="0.55"/></radialGradient>
<filter id="rim" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H_}">
  <feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d"/>
  <feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>
  <feGaussianBlur in="w" stdDeviation="1.2" result="ws"/>
  <feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="rimS" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H_}">
  <feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/>
  <feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>
  <feGaussianBlur in="w" stdDeviation="1" result="ws"/>
  <feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>`;

// big 3D outlined title text
function bigText(lines, x, y, { rot = -3, gap = 0.96, depth = 12 } = {}) {
  let o = '';
  let yy = 0;
  for (const L of lines) {
    const size = L.size;
    const attrs = { x: 0, y: 0, 'font-family': 'Lilita One, sans-serif', 'font-size': size, 'text-anchor': L.anchor || 'middle', 'letter-spacing': L.ls ?? 2 };
    const at = `translate(${f(L.dx || 0)} ${f(yy)}) rotate(${f(L.rot || 0)})`;
    const txt = L.parts ? L.parts.map((p) => `<tspan>${p.t}</tspan>`).join('') : L.t;
    const main = L.parts ? L.parts.map((p) => `<tspan fill="${p.fill}">${p.t}</tspan>`).join('') : L.t;
    let g = '';
    g += S.el('text', { ...attrs, fill: '#05061A', stroke: '#05061A', 'stroke-width': size * 0.2, 'stroke-linejoin': 'round', opacity: 0.45, transform: `translate(0 ${f(depth + 16)})` }, txt);
    for (let k = depth; k >= 1; k -= 1.5) g += S.el('text', { ...attrs, fill: INK, stroke: INK, 'stroke-width': size * 0.17, 'stroke-linejoin': 'round', transform: `translate(0 ${f(k)})` }, txt);
    g += S.el('text', { ...attrs, fill: L.fill || '#FFFFFF', stroke: INK, 'stroke-width': size * 0.17, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, main);
    g += S.el('text', { ...attrs, fill: 'none', stroke: '#FFFFFF', 'stroke-width': size * 0.025, opacity: 0.55, transform: 'translate(0 -3)' }, txt);
    g += S.el('text', { ...attrs, fill: 'url(#gloss)', opacity: 0.55 }, txt);
    o += S.g(g, at);
    yy += size * (L.gap ?? gap);
  }
  return S.g(o, `translate(${f(x)} ${f(y)}) rotate(${f(rot)})`);
}
const rim = (inner, id = 'rim') => S.g(inner, null, { filter: `url(#${id})` });
const halo = (x, y, rx, ry, id, op = 1) => S.ellipse(x, y, rx, ry, { fill: `url(#${id})`, opacity: op });
const vig = (id = 'vigT') => S.rect(0, 0, W, H_, 0, { fill: `url(#${id})` });
const blur = (inner, id = 'bgBlur') => S.g(inner, null, { filter: `url(#${id})` });
const tf = (inner, x, y, s, rot = 0) => S.g(inner, `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`);
function rays(cx, cy, n, r, col, op, rot = 0) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a0 = ((i / n) * 360 + rot) * Math.PI / 180, a1 = (((i + 0.5) / n) * 360 + rot) * Math.PI / 180;
    o += S.path(`M${f(cx)} ${f(cy)}L${f(cx + r * Math.cos(a0))} ${f(cy + r * Math.sin(a0))}L${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))}Z`, { fill: col, opacity: op });
  }
  return o;
}
const RB = ['#FF4D5E', '#FFB020', '#FFE14D', '#4DE36B', '#3DA9FF', '#B05CFF'];
function rainbowRays(cx, cy, n, r, op, rot = 0) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a0 = ((i / n) * 360 + rot) * Math.PI / 180, a1 = (((i + 0.45) / n) * 360 + rot) * Math.PI / 180;
    o += S.path(`M${f(cx)} ${f(cy)}L${f(cx + r * Math.cos(a0))} ${f(cy + r * Math.sin(a0))}L${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))}Z`, { fill: RB[i % RB.length], opacity: op });
  }
  return o;
}
// a set drawn in its own world, pushed in: world point (wx, wy) lands on screen (sx, sy) at zoom z
const push = (inner, wx, wy, z, sx, sy) => S.g(inner, `translate(${f(sx - wx * z)} ${f(sy - wy * z)}) scale(${f(z)})`);
const pushPt = (wx, wy, z, sx, sy, px, py) => ({ x: sx + (px - wx) * z, y: sy + (py - wy) * z });
// loose coins placed by hand: [x, y, r, spin, rot]
const coins = (list) => list.map(([x, y, r, spin, rot]) => B.coin(x, y, r, spin || 0, rot || 0)).join('');

// a stream of coins pouring out of (x, y) with velocity (vx, vy), gravity g, n coins over `dur` seconds of flight
function coinStream(x, y, vx, vy, g, n, dur, seed = 1) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const u = (i + B.hash(seed + i * 1.7) * 0.6) / n * dur;
    const jx = (B.hash(seed + i * 3.1) - 0.5) * 120 * (0.3 + u), jy = (B.hash(seed + i * 5.3) - 0.5) * 80 * (0.3 + u);
    const px = x + vx * u + jx, py = y + vy * u + 0.5 * g * u * u + jy;
    const r = 22 + 16 * B.hash(seed + i * 7.7) + 10 * u;
    o += B.coin(px, py, r, B.hash(seed + i * 2.2) * 3, (B.hash(seed + i * 4.4) - 0.5) * 70);
  }
  return o;
}

// ---------------------------------------------------------------- 1: MY BRAINROTS ARE REAL?! — the belt bursts out of the monitor
function thumb1() {
  const t = 3.3;
  let o = DEFS;
  const M = H.SPOTS.bedroom.monitor;
  const z = 1.42, sx = 1290, sy = 330;   // the monitor centre lands at (sx, sy)
  const room = H.bedroom(t, { time: 'night', screen: (w, h) => B.gameScreen({ t, w, h, center: true, detail: 'lo', event: 'lucky' }), glow: 1, glowCol: 'rainbow', chair: 'aside', coins: 0.12, win: 1 });
  const roomP = push(room, M.cx, M.cy, z, sx, sy);
  o += blur(roomP, 'bgBlur2');
  o += S.rect(0, 0, W, H_, 0, { fill: '#1A0A3A', opacity: 0.22 });
  // the monitor itself stays sharp (it is where they come from)
  const sr = { x: sx - M.w * z / 2, y: sy - M.h * z / 2, w: M.w * z, h: M.h * z };
  const ex = pushPt(M.cx, M.cy, z, sx, sy, M.mouth.x, M.mouth.y);
  o += rays(ex.x, ex.y - 60, 28, 2000, '#FFF1FF', 0.1, 3);
  o += halo(sx, sy, 820, 560, 'haloPink', 0.85);
  const cid = S.uid('tMon');
  o += S.clipDef(cid, S.rect(sr.x - 30, sr.y - 30, sr.w + 60, sr.h + 70, 18)) + S.g(roomP, null, { 'clip-path': `url(#${cid})` });
  o += halo(ex.x, ex.y - 20, 300, 170, 'haloWhite', 0.75);
  // the fridge-rex looms at the right edge, jaw open, coins spilling out
  const rex = { x: 1770, y: 1150, s: 0.5, t: 1, pose: 'stand', open: 0.95, face: 'happy', look: [-0.6, 0.2], turn: -0.1, shadow: false };
  o += BR.frigorifero(rex);
  const rm = BR.anchor('frigorifero', rex, 'mouth');
  o += B.coinFountain({ x: rm.x - 30, y: rm.y + 90, t: 2.2, n: 14, power: 620, spread: 0.5, r: 26, floorY: 1150, seed: 9 });
  const rexTag = B.perSec({ x: rm.x - 10, y: rm.y - 250, value: 2500, t: 0, s: 1.05, bob: false, rarity: 'legendary' });
  // the belt: out of the glass, over the desk, straight at the camera
  const pth = [{ x: ex.x, y: ex.y, w: 1 }, { x: ex.x + 30, y: ex.y + 150, w: 1.2 }, { x: ex.x - 90, y: ex.y + 330, w: 1.7 }, { x: ex.x - 260, y: ex.y + 520, w: 2.4 }, { x: ex.x - 430, y: ex.y + 800, w: 3.4 }];
  const geo = B.beltGeom(pth, 120);
  // a rainbow glow under the belt (stacked translucent discs: no filter)
  for (let i = 0; i <= 40; i++) { const q = B.beltPoint(geo, i / 40); o += S.circle(q.x, q.y, 130 * q.w, { fill: i % 2 ? '#FF6FD0' : '#7FE8FF', opacity: 0.07 }); }
  o += B.beltFromScreen({ screenRect: sr, exit: ex, path: pth, t, k: 1, width: 150, mode: 'lucky', glass: 0.9, speed: 0, glow: 1,
    items: [{ key: 'pancakini', u: 0.27, s: 0.5, pose: 'wave' }] });
  // the sock flies out over the desk
  o += BR.calzino({ x: 1640, y: 300, s: 0.85, t, pose: 'fly', face: 'grin', stink: 0.5 });
  // coins spraying out of the breach (hand-placed: clear of every face and label)
  o += coins([[1190, 330, 30, 0.4, -14], [1120, 250, 34, 1.2, 10], [1250, 230, 28, 2.2, 0], [1405, 300, 30, 0.9, 16], [1500, 300, 26, 1.6, -8],
    [1010, 420, 38, 0.2, -20], [940, 300, 30, 2.6, 12], [1560, 380, 34, 0.7, 20], [1690, 470, 30, 1.9, -6], [1180, 470, 26, 1.3, 8], [1330, 150, 24, 0.5, 4]]);
  // Scatolino riding out first, big, on the front of the belt
  const P = B.beltPoint(geo, 0.62);
  o += halo(P.x, P.y - 150, 280, 210, 'haloWhite', 0.85);
  o += rim(BR.scatolino({ x: P.x, y: P.y + 10, s: 2.7, t, pose: 'stand', face: 'joy', turn: -0.25, shadow: false }), 'rimS');
  o += rexTag + B.perSec({ x: P.x + 20, y: P.y - 372, value: 1, t: 0, s: 1.3, bob: false });
  // the hero, huge, amazed
  const yp = { x: 400, y: 1660, s: 1.22, armL: 150, armR: 150, headRot: -4, shade: true, shadow: false,
    face: { name: 'amazed', mouth: 'O', eyes: { look: [0.6, 0.1] }, fx: ['sparkles'] } };
  o += rim(draw.you(yp));
  o += vig();
  o += bigText([{ t: 'MY BRAINROTS', size: 112, fill: 'url(#tW)', gap: 1.14 }, { t: 'ARE REAL?!', size: 178, fill: 'url(#tY)' }], 480, 140, { rot: -4 });
  return o;
}

// ---------------------------------------------------------------- 2: $1,000,000 A SECOND! — the room flooded with gold, the SECRET looms
function thumb2() {
  const t = 2.0;
  let o = DEFS;
  const room = H.bedroom(t, { time: 'night', roofHole: 1, storm: true, coins: 1, coinsDepth: 150, buried: 0.7, glow: 1, glowCol: 'gold', chair: false });
  o += blur(push(room, 960, 420, 1.15, 960, 470), 'bgBlur2');
  o += S.rect(0, 0, W, H_, 0, { fill: '#3A1600', opacity: 0.18 });
  // a SECRET-dark sky behind the dragon, rainbow rays, gold everywhere else
  o += halo(1500, 300, 1100, 820, 'haloSecret', 1);
  o += rainbowRays(1380, 330, 30, 2300, 0.22, 4);
  o += halo(700, 760, 900, 520, 'haloGold', 0.7);
  o += B.coinRain({ t, density: 0.5, r: 30, seed: 11 });
  // the SECRET dragon looms over the gold, jaw wide, coins pouring out of it
  const d = { x: 1957, y: 1315, s: 0.54, t: 1, pose: 'sit', face: 'roar', jaw: 1 };
  o += BR.spaghettone(d);
  o += coinStream(1330, 560, -520, 260, 1500, 34, 0.9, 7);
  // the coin avalanche: a heap rising in the front
  o += B.coinPile({ x: 1500, y: 1120, w: 1100, h: 420, t, slide: 0.6, seed: 5 });
  // the hero, waist-deep, coin eyes
  const yp = { x: 500, y: 1580, s: 1.2, armL: 150, armR: 150, headRot: 4, shade: true, shadow: false,
    face: { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin', fx: ['sparkles'] } };
  o += rim(draw.you(yp));
  o += B.coinFlood({ t, rect: [-100, 0, 2120, 1180], level: 1040, layers: 2, seed: 3 });
  o += coins([[150, 980, 56, 0.4, -10], [880, 1010, 48, 1.1, 14], [1100, 960, 40, 0.2, 6]]);
  // the giant counters
  o += B.perSec({ x: 1560, y: 905, value: 1000000, t: 0, s: 1.7, bob: false, rarity: 'secret' });
  o += B.rarityBadge({ rarity: 'secret', x: 1560, y: 812, s: 1.6, t });
  o += vig('vigG');
  o += bigText([{ t: '$1,000,000', size: 178, fill: 'url(#tY)', gap: 0.96 }, { t: 'A SECOND!', size: 128, fill: 'url(#tW)' }], 560, 190, { rot: -4 });
  return o;
}

// a chat bubble like brkit's wOrL crowd bubbles, placed by hand (bottom tip at x, y)
function bubble(x, y, txt, s = 1, rot = 0, red = false) {
  const size = 46, bw = B.textW(txt, size, 'L') + 44, bh = 66;
  const olA = { fill: '#FFFFFF', stroke: '#151515', 'stroke-width': 6, 'stroke-linejoin': 'round' };
  const c = S.rect(-bw / 2, -bh, bw, bh, 24, olA) + S.path('M-12 -4 L0 16 L14 -4', olA) + S.rect(-14, -10, 28, 10, 0, { fill: '#FFFFFF' }) +
    B.T(txt, 0, -bh / 2 + size * 0.36, size, red ? '#FF3B4E' : '#2FBF4F', B.stroked(6));
  return S.g(c, `translate(${f(x)} ${f(y - 16 * s)}) rotate(${f(rot)}) scale(${f(s)})`);
}

// the trade UI rebuilt from brkit pieces (same look as B.tradeWindow) but with phone-size values and no buttons:
// grape striped panel, TRADE tab, the W/L meter, YOUR OFFER vs CHASE'S OFFER cards, the swap button. Centre (x, y), 1180 × 640 at s 1.
const ol = (fill, w = 6) => ({ fill, stroke: '#151515', 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const ln = (w, c = '#151515', op) => ({ fill: 'none', stroke: c, 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
function tradePanel({ x, y, s = 1, t = 0, meter = 0.86 }) {
  const P = B.P, w = 1180, h = 640, x0 = -w / 2, y0 = -h / 2;
  let g = B.jelly(x0, y0, w, h, 50, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 16, line: 8 });
  g += S.rect(x0 + 14, y0 + 14, w - 28, h - 28, 40, { fill: 'none', stroke: P.grapeL, 'stroke-width': 4 });
  g += B.jelly(-200, y0 - 44, 400, 88, 34, P.pink, { lip: 10, line: 7 }) + B.chunky('TRADE', 34, y0 + 20, 64, '#FFFFFF');
  g += S.g(S.path('M-26 -10 H18 M8 -22 L22 -10 L8 2 M26 12 H-18 M-8 0 L-22 12 L-8 24', ln(7, '#FFFFFF')), `translate(-118 ${y0})`);
  // the W/L meter: the needle deep in the W
  const mw = 600, my = y0 + 92;
  g += S.rect(-mw / 2, my - 18, mw, 36, 18, ol('#1B1030', 5));
  g += S.rect(-mw / 2 + 5, my - 12, mw / 2 - 5, 24, 12, { fill: P.red }) + S.rect(0, my - 12, mw / 2 - 5, 24, 12, { fill: '#3BD16F' });
  g += B.T('L', -mw / 2 - 38, my + 20, 60, P.red, B.stroked(9)) + B.T('W', mw / 2 + 42, my + 20, 60, '#5BE36B', B.stroked(9));
  const nx = -mw / 2 + mw * meter;
  g += S.path(`M${f(nx)} ${my + 20} L${f(nx - 15)} ${my - 28} L${f(nx + 15)} ${my - 28} Z`, ol('#FFFFFF', 5));
  const card = (sd, key, head, tab, slotCol, val) => {
    const R_ = B.rar(B.info(key).rarity), pw = 470, ph = 400, px = sd * 300, py = 70;
    let c = B.jelly(px - pw / 2, py - ph / 2, pw, ph, 36, '#2A1650', { lip: 10, line: 7, glossOp: 0.12 });
    c += S.rect(px - pw / 2 + 12, py - ph / 2 + 12, pw - 24, 52, 22, { fill: tab, stroke: '#151515', 'stroke-width': 5 });
    c += B.TF(head, px, py - ph / 2 + 50, 30, '#FFFFFF', B.stroked(6, { 'letter-spacing': 1 }));
    const cid = S.uid('tTw'), sx0 = px - pw / 2 + 22, sy0 = py - ph / 2 + 76, sw = pw - 44, shh = 236;
    let sl = S.rect(sx0, sy0, sw, shh, 0, { fill: slotCol });
    sl += S.path(B.raysD(14, 340, 8 * sd, 0.45), { fill: B.rarCol(R_, t), opacity: 0.45, transform: `translate(${px} ${py + 70})` });
    sl += S.ellipse(px, py + 86, 160, 28, ol(sd < 0 ? '#D9DDE4' : '#FF7FA0', 5));
    sl += B.creatureFit(key, { x: px, y: py + 96, w: 360, h: 210, t: 1, pose: 'card' });
    c += S.clipDef(cid, S.rect(sx0, sy0, sw, shh, 24)) + S.g(sl, null, { 'clip-path': `url(#${cid})` }) + S.rect(sx0, sy0, sw, shh, 24, { fill: 'none', stroke: '#151515', 'stroke-width': 6 });
    c += B.rarityBadge({ rarity: R_, x: px - pw / 2 + 108, y: sy0 + 12, t, size: 28 });
    c += S.g(B.moneyChip(0, 0, val, { size: 66, t: 0 }), `translate(${f(px)} ${f(py + ph / 2 + 4)}) rotate(${sd * 2})`);
    return c;
  };
  g += card(-1, 'scatolino', 'YOUR OFFER', P.pink, '#5E626B', 1) + card(1, 'lampadina', "CHASE'S OFFER", P.orange, '#7A1534', 40000);
  g += S.g(S.circle(0, 0, 66, ol(P.lemon, 7)) + S.path('M-30 -14 H22 M8 -30 L26 -14 L8 2 M30 14 H-22 M-8 -2 L-26 14 L-8 30', ln(9, '#151515')), 'translate(0 70)');
  return S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(s)})`);
}

// ---------------------------------------------------------------- 3: W OR L?! — the trade: Scatolino ($1/s) vs the Mythic snail ($40,000/s)
function thumb3() {
  const t = 1.2;
  let o = DEFS;
  o += blur(push(ST.cafeteria(t, { crowd: 1, stand: 1, chant: 1, pizza: 0.6 }), 1000, 560, 1.12, 900, 560), 'bgBlur2');
  o += S.rect(0, 0, W, H_, 0, { fill: '#1A0830', opacity: 0.14 });
  // the trade window, lit like a stage
  const tw = { x: 1390, y: 500, s: 0.78 };
  o += rays(tw.x, tw.y, 26, 1800, '#FFF4C8', 0.12, 2);
  o += halo(tw.x, tw.y, 820, 560, 'haloGold', 0.55);
  o += tradePanel({ ...tw, t });
  // the cafeteria chants W
  [[1040, 200, 'W!!', 1.25, -8], [1800, 170, 'W', 1.5, 6], [1520, 120, 'HUGE W', 1.05, -3], [1840, 1050, 'W', 1.25, 10], [1700, 920, 'W TRADE', 1.0, 5]]
    .forEach(([x, y, tx, sc, r]) => { o += bubble(x, y, tx, sc, r); });
  o += bubble(1420, 1040, 'L?', 1.3, -6, true);
  // Scatolino, offered up, looks back at you with tears in his eyes
  const sp = { x: 990, y: 1060, s: 3.4, t: 1, pose: 'stand', face: { name: 'sad', eye: { look: [-0.7, -0.4] }, fx: ['tears'] }, turn: -0.35, ears: 0.7, shadow: false };
  o += halo(sp.x, sp.y - 180, 300, 230, 'haloWhite', 0.75);
  o += rim(BR.scatolino(sp), 'rimS');
  // the hero, torn
  const yp = { x: 400, y: 1660, s: 1.2, armL: 100, armR: 100, bendL: 100, bendR: 100, headRot: 5, shade: true, shadow: false,
    face: { name: 'nervous', mouth: 'teeth', eyes: { look: [0.8, 0.35], pupil: 0.8 }, fx: ['sweat', 'sweat2'] } };
  o += rim(draw.you(yp));
  o += vig('vigP');
  o += bigText([{ parts: [{ t: 'W', fill: 'url(#tG)' }, { t: ' OR ', fill: 'url(#tW)' }, { t: 'L?!', fill: 'url(#tR)' }], size: 215 }], 540, 255, { rot: -4 });
  return o;
}

// ---------------------------------------------------------------- 4: SECRET BRAINROT?! — the spaghetti dragon on City Hall, the town drowning in coins
// the dragon's 'perch' loops (rig/brainrots.js) with the neck arched over so the head looms forward-left, roaring
function resampleZ(raw, zz, N) {
  const cum = [0];
  for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const tot = cum[cum.length - 1], pts = [], z = [];
  for (let k = 0; k < N; k++) {
    const v = (k / (N - 1)) * tot;
    let j = 0;
    while (j < cum.length - 2 && cum[j + 1] < v) j++;
    const u = (v - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * u, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * u]);
    z.push(zz[j]);
  }
  return { pts, z };
}
function catmull(pts, n = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function loomSpine(neck, hang = 900) {
  const a0 = -Math.PI * 0.55, raw = [], zz = [];
  for (const p of catmull([...neck, [-80, -760], [640 * Math.cos(a0), -470 + 190 * Math.sin(a0)]])) { raw.push(p); zz.push(1); }
  for (const [cy, rx, ry, b0, fr] of [[-470, 640, 190, a0, 1], [-200, 860, 230, Math.PI * 0.45, 0.9]]) {
    for (let i = 1; i <= 36; i++) { const a = b0 + (i / 36) * Math.PI * 2 * fr; raw.push([Math.cos(a) * rx, cy + Math.sin(a) * ry]); zz.push(Math.sin(a) > -0.1 ? 1 : -1); }
  }
  raw.push([900, -40]); zz.push(1); raw.push([940, hang * 0.5]); zz.push(1); raw.push([880, hang]); zz.push(1);
  return resampleZ(raw, zz, 110);
}

function thumb4() {
  const t = 1.6;
  let o = DEFS;
  const TS = ST.SPOTS.townSquare;
  const DX = 1530, DY = 560;   // where the dome's perch lands on screen
  const cam = ST.camAt(TS.dome.perch.x, TS.dome.perch.y, 1.0, DX, DY);
  const town = ST.townSquare(t, cam, { time: 'night', coins: 1, parmesan: 0.35, crowd: 0.9, look: 'up' });
  o += blur(town, 'bgBlur');
  o += S.rect(0, 0, W, H_, 0, { fill: '#0A0A30', opacity: 0.2 });
  // moonlight + a rainbow SECRET aura behind the dragon
  o += halo(DX - 150, 300, 760, 560, 'haloMoon', 0.9);
  o += rainbowRays(DX - 150, 330, 32, 2200, 0.12, 2);
  // City Hall's dome + clock stay sharp under the dragon
  const [ox, oy] = ST.toScreen(cam, 0, 0, 1);
  const hid = S.uid('tHall');
  const hallD = 'M794 200 Q794 36 960 24 Q1126 36 1126 200 Z M924 -12 H996 V40 H924 Z M806 186 H1114 V310 H806 Z';
  o += S.clipDef(hid, S.path(hallD, { transform: `translate(${f(ox)} ${f(oy)})` })) + S.g(town, null, { 'clip-path': `url(#${hid})` });
  // the dragon on the dome, neck arched over the town, roaring at you
  const sp = loomSpine([[-1660, -1250], [-1200, -1620], [-560, -1900], [0, -1600]]);
  const d = { x: DX, y: DY + 40, s: 0.28, t: 1, spine: sp.pts, z: sp.z, face: 'roar', headScale: 1.95 };
  o += BR.spaghettone(d);
  // the streets: a sea of gold rising between the buildings
  o += B.coinFlood({ t, rect: [-100, 0, 2120, 1180], level: 880, layers: 3, seed: 7, flow: 60 });
  o += B.coinRain({ t, density: 0.3, r: 24, seed: 8, rect: [1180, -80, 760, 1000] });
  // the hero's roof, behind him
  o += ST.skyline.layers(t, { x: -300, y: 163, zoom: 2.6 }, { time: 'night', coins: 0.6, smoke: false }).mid;
  // the hero in pajamas, panicking; Scatolino next to him on the roof, shaking
  const yp = { x: 400, y: 1640, s: 1.2, pajamas: true, armL: 100, armR: 100, bendL: 100, bendR: 100, headRot: -5, shade: true, shadow: false,
    face: { name: 'scream', mouth: 'scream', eyes: { pupil: 0.4, look: [0.7, -0.3] }, fx: ['sweat', 'sweat2'] } };
  o += rim(draw.you(yp));
  o += rim(BR.scatolino({ x: 820, y: 1060, s: 2.2, t: 1, pose: 'stand', face: { name: 'scared', eye: { look: [0.6, -0.8] }, fx: ['sweat'] }, turn: 0.35, ears: 0.6, shadow: false }), 'rimS');
  o += vig();
  o += bigText([{ t: 'SECRET', size: 190, fill: 'url(#tRb)', gap: 0.92 }, { t: 'BRAINROT?!', size: 136, fill: 'url(#tW)' }], 430, 200, { rot: -4 });
  return o;
}

const ALL = { 1: thumb1, 2: thumb2, 3: thumb3, 4: thumb4 };

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const which = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : Object.keys(ALL);
  const r = await openRenderer(W, H_, { staticDefs: STATIC_DEFS });
  for (const k of which) {
    S.resetIds();
    const png = path.join(OUT, `thumb_${k}.png`);
    // lossless recompression (Chromium's PNG is ~2.4 MB; this keeps the 1920 master under 2 MB too)
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'png_pipe', '-i', '-', '-compression_level', '100', '-pred', 'mixed', png], { input: await r.render(ALL[k]()) });
    const jpg = path.join(OUT, `thumb_${k}.jpg`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', jpg]);
    console.log('wrote', png, `${(fs.statSync(png).size / 1024).toFixed(0)} KB`, jpg, `${(fs.statSync(jpg).size / 1024).toFixed(0)} KB`);
  }
  await r.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { ALL, STATIC_DEFS };
