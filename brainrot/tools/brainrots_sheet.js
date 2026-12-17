// Concept sheets of the brainrot creatures (rig/brainrots.js).
// Usage:
//   node tools/brainrots_sheet.js                     every sheet -> concept/brainrots_{lineup,expressions,poses,dragon}.png
//   node tools/brainrots_sheet.js --sheet lineup,dragon   only those sheets
//   node tools/brainrots_sheet.js --out DIR           write the PNGs into DIR instead of concept/
//   node tools/brainrots_sheet.js --perf              per-creature JS build time + browser render time (minus an empty frame)
//   BR_DEV=/path/to/brainrots.js node tools/...       draw from a development copy of the rig
'use strict';
const fs = require('fs');
const path = require('path');
const S = require('../rig/svg');
const ST = require('../rig/style');
const BR = require(process.env.BR_DEV || '../rig/brainrots');
const { openRenderer } = require('./render');
const { f } = S;

const args = process.argv.slice(2);
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const SHEETS = arg('--sheet') ? arg('--sheet').split(',') : ['lineup', 'expressions', 'poses', 'dragon'];
const OUT = arg('--out') || path.join(__dirname, '..', 'concept');
const PERF = args.includes('--perf');

let K = null;
try { K = require('../scenes/kit'); } catch (e) { console.warn('kit not loadable (' + e.message.split('\n')[0] + ') — hero drawn as a stand-in'); }
function hero(x, y, s, t = 1, pose = {}) {
  if (K) { try { return K.actor('you', t, { x, y, s, ...pose }); } catch (e) { /* fall through */ } }
  return `<rect x="${f(x - 150 * s)}" y="${f(y - 950 * s)}" width="${f(300 * s)}" height="${f(950 * s)}" rx="${f(40 * s)}" fill="#D8262E" stroke="#151515" stroke-width="${f(7 * s)}"/>`;
}

// ---------------------------------------------------------------- sheet furniture
const LINE = '#151515';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const LBL = (txt, x, y, size = 30, col = '#2A1E3A', anchor = 'middle') => `<text x="${f(x)}" y="${f(y)}" font-family="Fredoka" font-weight="700" font-size="${size}" fill="${col}" text-anchor="${anchor}">${esc(txt)}</text>`;
const TITLE = (txt, x, y, size = 72) => `<text x="${f(x)}" y="${f(y)}" font-family="Lilita One" font-size="${size}" fill="#2A1640" text-anchor="middle">${esc(txt)}</text>`;
function bg(W, H) {
  return `<defs><pattern id="brsGrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 L0 0 0 40" fill="none" stroke="#E9DCC6" stroke-width="1.5"/></pattern></defs>` +
    `<rect width="${W}" height="${H}" fill="#FBF3E6"/><rect width="${W}" height="${H}" fill="url(#brsGrid)"/>`;
}
function panel(x, y, w, h, title, fill = '#FFFDF8') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${fill}" stroke="#E2D2B8" stroke-width="4"/>` + (title ? LBL(title, x + 26, y + 44, 30, '#2A1640', 'start') : '');
}
function rarityPill(r, x, y, s = 1) {
  const col = BR.RARITY[r];
  const w = (r.length * 15 + 34) * s;
  let fill = col;
  let extra = '';
  if (r === 'SECRET') { fill = '#151515'; extra = BR.RAINBOW.map((c, i) => `<rect x="${f(x - w / 2 + 6 * s + i * ((w - 12 * s) / 6))}" y="${f(y + 10 * s)}" width="${f((w - 12 * s) / 6)}" height="${f(5 * s)}" fill="${c}"/>`).join(''); }
  return `<rect x="${f(x - w / 2)}" y="${f(y - 20 * s)}" width="${f(w)}" height="${f(38 * s)}" rx="${f(19 * s)}" fill="${fill}" stroke="${LINE}" stroke-width="${f(4 * s)}"/>` + extra + `<text x="${f(x)}" y="${f(y + 8 * s)}" font-family="Lilita One" font-size="${f(24 * s)}" fill="#FFFFFF" text-anchor="middle" stroke="${LINE}" stroke-width="${f(4 * s)}" paint-order="stroke">${r.toUpperCase()}</text>`;
}
function tag(key, x, y, s = 1, extra = '') {
  const z = BR.ALL[key];
  return LBL(z.name, x, y, 30 * s) + rarityPill(z.rarity, x, y + 40 * s, s) + LBL(`$${z.perSec.toLocaleString('en-US')}/s · ${z.height.toFixed(2)}× hero${extra}`, x, y + 92 * s, 22 * s, '#6A5A7A');
}

// ---------------------------------------------------------------- sheets
const SHEET = {};
SHEET.lineup = () => {
  const W = 5900, H = 2050, G = 1720, s = 0.6;
  let o = bg(W, H) + TITLE('BRAINROTS — LINE-UP AT THE SAME SCALE AS YOU', W / 2, 96) + LBL('rig/brainrots.js · BR.<key>({ x, y, s, t, ... }) · (x, y) = feet · s = the same s as the actors (here 0.6) · heights in hero units', W / 2, 150, 32, '#6A5A7A');
  o += `<rect x="0" y="${G}" width="${W}" height="${H - G}" fill="#EADCC4"/><rect x="0" y="${G}" width="${W}" height="8" fill="${LINE}" opacity="0.25"/>`;
  // height ruler
  for (let k = 0; k <= 3; k += 0.5) { const yy = G - k * 950 * s; o += `<path d="M40 ${f(yy)} L${W - 40} ${f(yy)}" stroke="#C9B89A" stroke-width="2" stroke-dasharray="10 12"/>` + LBL(`${k}×`, 70, yy - 8, 26, '#9A8A70'); }
  const t = 1.15;
  let x = 230;
  o += hero(x, G, s, t) + LBL('YOU', x, G + 60, 34);
  x += 260;
  const put = (key, dx, opts = {}, lab = true) => { x += dx; o += BR.draw(key, { x, y: G, s, t, ...opts }); if (lab) o += tag(key, x + (opts.labDx || 0), G + 70, 0.95); };
  put('scatolino', 70);
  o += LBL('(fits in a hood)', x, G + 210, 24, '#9A8A70');
  put('spaghettino', 290);
  x += 140; ['tostapane', 'gommarello', 'pizzapollo', 'ombrellino', 'cactusko'].forEach((k, i) => { o += BR.draw(k, { x: x + i * 170, y: G, s, t }); o += LBL(BR.ALL[k].name.split(' ')[0], x + i * 170, G + 70 + (i % 2) * 40, 24); });
  o += LBL('crowd fodder (Common–Epic)', x + 340, G + 170, 26, '#6A5A7A');
  x += 4 * 170;
  put('pancakini', 250);
  put('calzino', 300, { pose: 'fly' });
  put('frigorifero', 520);
  x = W - 2240; o += BR.lampadina({ x, y: G, s, t, glow: 0.85, pool: false }); o += tag('lampadina', x - 150, G + 70, 0.95);
  x = W - 720;
  o += BR.spaghettone({ x, y: G, s, t, pose: 'sit' }); o += tag('spaghettone', x, G + 70, 0.95, ' (sitting)');
  return { W, H, svg: o };
};
SHEET.expressions = () => {
  const W = 3600, H = 3620;
  let o = bg(W, H) + TITLE('SCATOLINO GATTOLINO — FACES, POSES, STATES', W / 2, 96) + LBL('BR.scatolino({ x, y, s, t, pose, face, look, turn, flip, flat, wet, dusty, hat, squeak, ... }) — tiny: 115 tall at s 1 (0.12 × the hero). Shown at s 3.2.', W / 2, 150, 30, '#6A5A7A');
  const s = 3.2, t = 1.0;
  const faces = ['happy', 'neutral', 'joy', 'curious', 'sad', 'crying', 'tired', 'determined', 'proud', 'sleepy', 'asleep', 'shocked', 'scared', 'love', 'excited', 'polite', 'smug', 'confused'];
  o += panel(40, 190, W - 80, 1290, 'FACES  (face: name)  — while SCATOLINO speaks an unset face follows the line tag, the mouth squeaks by itself');
  faces.forEach((fc, i) => {
    const cx = 230 + (i % 9) * 380, cy = 690 + Math.floor(i / 9) * 600;
    o += BR.scatolino({ x: cx, y: cy, s, t, face: fc, blink: 0 }) + LBL(fc, cx, cy + 62, 32);
  });
  o += panel(40, 1510, W - 80, 1060, "POSES  (pose: stand · walk · hop · sit · wave · belt · card · held · sleep)");
  const row1 = [
    ['stand', { pose: 'stand' }], ['walk t+0', { pose: 'walk', t: 0.0 }], ['walk t+0.1', { pose: 'walk', t: 0.11 }], ['walk ×flip', { pose: 'walk', t: 0.2, flip: true }],
    ['hop 0.1', { pose: 'hop', hop: 0.1 }], ['hop 0.32', { pose: 'hop', hop: 0.32 }], ['hop 0.9', { pose: 'hop', hop: 0.9 }], ['sit', { pose: 'sit' }], ['wave', { pose: 'wave', face: 'joy' }],
  ];
  row1.forEach(([lab, op], i) => { const cx = 230 + i * 380, cy = 2040; o += BR.scatolino({ x: cx, y: cy, s, t, blink: 0, ...op }) + LBL(lab, cx, cy + 62, 30); });
  const row2 = [
    ['belt (looks around)', { pose: 'belt' }], ['card', { pose: 'card' }], ['turn 0', { turn: 0 }], ['turn +0.6', { turn: 0.6 }], ['look up-right', { look: [0.8, -0.6], face: 'curious' }],
    ['squeak 0.8 (speaking)', { squeak: 0.8, face: 'curious' }], ['held (dangling)', { pose: 'held' }], ['sleep (bed)', { pose: 'sleep' }], ['sleep peek 1', { pose: 'sleep', peek: 1 }],
  ];
  row2.forEach(([lab, op], i) => { const cx = 210 + i * 370 + (i > 6 ? 30 : 0), cy = 2490; o += BR.scatolino({ x: cx, y: cy, s: op.pose === 'sleep' ? s * 0.62 : s, t, blink: 0, ...op }) + LBL(lab, cx, cy + 50, 26); });
  o += panel(40, 2600, W - 80, 980, 'STATES  (flat · wet · dusty · hat) + next to the hero at the same s');
  const row3 = [
    ['flat 0.5', { flat: 0.5 }], ['flat 1 (bars)', { flat: 1 }], ["flat 1 'y' (door)", { flat: 1, flatAxis: 'y' }], ['wet 1 · tired', { wet: 1, face: 'tired' }], ['wet 0.6 walk', { wet: 0.6, pose: 'walk', face: 'determined' }],
    ['dusty 1 walk', { dusty: 1, pose: 'walk' }], ["hat 'tea' · polite", { hat: 'tea', face: 'polite' }], ["hat 'crown' · proud", { hat: 'crown', face: 'proud' }], ["hat 'party'", { hat: 'party', face: 'joy' }],
  ];
  row3.forEach(([lab, op], i) => { const cx = 230 + i * 350, cy = 3120; o += BR.scatolino({ x: cx, y: cy, s, t, blink: 0, ...op }) + LBL(lab, cx, cy + 62, 28); });
  // scale reference with the hero
  o += hero(3330, 3500, 0.32, t) + BR.scatolino({ x: 3450, y: 3500, s: 0.32, t }) + LBL('same s', 3420, 3550, 24, '#6A5A7A');
  return { W, H, svg: o };
};
SHEET.poses = () => {
  const W = 4200, H = 4300;
  let o = bg(W, H) + TITLE('BRAINROTS — POSES & STATES', W / 2, 96);
  const t = 1.0;
  // Pancakini
  o += panel(40, 150, W - 80, 760, 'PANCAKINI PINGUINO  (Rare · $25/s · 0.32× hero)  pose: stand · waddle · wave · slide (+ BR.syrupTrail) · faces');
  const pk = [['stand', {}], ['waddle', { pose: 'waddle', t: 0.1 }], ['waddle', { pose: 'waddle', t: 0.4 }], ['wave', { pose: 'wave', face: 'joy' }], ['joy', { face: 'joy' }], ['shocked', { face: 'shocked' }], ['sad', { face: 'sad' }], ['sleepy', { face: 'sleepy' }], ['excited', { face: 'excited' }]];
  pk.forEach(([lab, op], i) => { const cx = 210 + i * 300, cy = 640; o += BR.pancakini({ x: cx, y: cy, s: 1.15, t, ...op }) + LBL(lab, cx, cy + 50, 28); });
  o += BR.syrupTrail([[3200, 860], [3500, 852], [3800, 860], [4100, 850]], { w: 70 }) + BR.pancakini({ x: 3330, y: 860, s: 1.1, t, pose: 'slide' }) + LBL("slide + syrupTrail(points)", 3600, 760, 28);
  // Calzino
  o += panel(40, 940, W - 80, 760, 'CALZINO VOLANTE  (Epic · $300/s)  pose: fly · dive · hang · curl (+ BR.plainSock) · stink 0..1 · faces');
  const cz = [['fly (wings up)', { t: 0.06 }], ['fly (wings down)', { t: 0.26 }], ["face 'grin'", { face: 'grin', t: 0.1 }], ['dive', { pose: 'dive' }], ["'love' · stink 0", { face: 'love', stink: 0, t: 0.1 }]];
  cz.forEach(([lab, op], i) => { const cx = 300 + i * 560, cy = 1490; o += BR.calzino({ x: cx, y: cy, s: 1.2, t, ...op }) + LBL(lab, cx, cy + 60, 28); });
  o += BR.calzino({ x: 3180, y: 1090, s: 1, t, pose: 'hang' }) + LBL('hang (bar at x, y)', 3180, 1660, 28);
  o += BR.plainSock({ x: 3600, y: 1600, s: 1, rot: -8, stripe: '#3D8BFF' }) + BR.plainSock({ x: 3950, y: 1610, s: 1, rot: 12, stripe: '#FF5A5A', col: '#F2F2F2' }) + BR.calzino({ x: 3780, y: 1600, s: 0.9, t, pose: 'curl' }) + LBL('curl among plainSocks', 3780, 1660, 28);
  // Frigorifero
  o += panel(40, 1730, W - 80, 1100, 'FRIGORIFERO REX  (Legendary · $2,500/s · 1.6× hero)  stand · stomp · open 0..1 · chomp · eat + food · burp · roar · faces · BR.toothMarks');
  const ice = '<path d="M-60 -40 L60 -40 L50 70 L-50 70 Z" fill="#FF9EC4" stroke="#151515" stroke-width="10"/><ellipse cx="0" cy="-50" rx="70" ry="40" fill="#FFF4E0" stroke="#151515" stroke-width="10"/>';
  const fr = [['stand (hungry)', {}], ['stomp', { pose: 'stomp', t: 0.3 }], ['open 0.5', { open: 0.5 }], ['roar (open 1)', { pose: 'roar' }], ['eat 0.35 + food', { eat: 0.35, food: ice }], ['eat 0.95', { eat: 0.95, food: ice }], ['burp 0.45', { burp: 0.45 }], ["'sleepy'", { face: 'sleepy' }], ['flip · happy', { flip: true, face: 'happy' }]];
  fr.forEach(([lab, op], i) => { const cx = 260 + i * 440, cy = 2700; o += BR.frigorifero({ x: cx, y: cy, s: 0.52, t, ...op }) + LBL(lab, cx, cy + 60, 28); });
  // Lampadina
  o += panel(40, 2860, 2560, 800, 'LAMPADINA LUMACONA  (Mythic · $40,000/s · 2.2× hero)  glow 0..1 · glide · munch + flower · BR.slimeTrail');
  o += `<rect x="1330" y="2910" width="1250" height="730" rx="18" fill="#1C2350"/>`;
  o += BR.slimeTrail([[60, 3560], [400, 3556], [800, 3560]], { s: 0.32 }) + BR.lampadina({ x: 640, y: 3560, s: 0.32, t, glow: 0 }) + LBL('glow 0 · sleepy', 640, 3610, 28);
  o += BR.lampadina({ x: 1960, y: 3560, s: 0.32, t, glow: 1, pool: true, face: 'happy' }) + LBL('glow 1 · pool · happy', 1960, 3610, 28, '#FFFFFF');
  o += BR.lampadina({ x: 1080, y: 3200, s: 0.13, t, face: 'munch', flower: true }) + LBL("'munch' + flower", 1080, 3240, 24);
  // Spaghettino
  o += panel(2630, 2860, 1530, 800, "SPAGHETTINO  (baby · in dad's mug · sneeze 0..1)");
  const sp = [['sit', { t: 1.3 }], ['mug pop 0.35', { pose: 'mug', pop: 0.35, t: 1.3 }], ['mug pop 1', { pose: 'mug', pop: 1, t: 1.3 }], ['mug sneeze 0.5', { pose: 'mug', pop: 1, sneeze: 0.5, t: 1.3 }], ['fly', { pose: 'fly', t: 1.3 }]];
  sp.forEach(([lab, op], i) => { const cx = 2760 + i * 290, cy = 3560; o += BR.spaghettino({ x: cx, y: cy, s: 1.7, ...op }) + LBL(lab, cx, cy + 50, 24); });
  // crowd fodder
  o += panel(40, 3690, W - 80, 570, 'CROWD FODDER  idle / walk · colour variants via BR.crowd(i, opts) · lod 0 below s 0.35 (≤ 1.5 ms each)');
  ['tostapane', 'gommarello', 'pizzapollo', 'ombrellino', 'cactusko'].forEach((k, i) => {
    const cx = 200 + i * 470, cy = 4150;
    o += BR.draw(k, { x: cx - 70, y: cy, s: 0.85, t }) + BR.draw(k, { x: cx + 130, y: cy, s: 0.85, t: t + 0.2, pose: 'walk', col: BR.CROWD_COLS[k][1] }) + LBL(BR.ALL[k].name, cx + 30, cy + 50, 26);
  });
  for (let i = 0; i < 40; i++) o += BR.crowd(i, { x: 2560 + (i % 20) * 80 + (Math.floor(i / 20) % 2) * 40, y: 4000 + Math.floor(i / 20) * 150, s: 0.3, t: t + i * 0.1, pose: i % 3 ? 'walk' : 'idle', flip: i % 2 === 0 });
  o += LBL('BR.crowd(i, { s: 0.3 }) × 40 (lod 0)', 3330, 4240, 26);
  return { W, H, svg: o };
};
SHEET.dragon = () => {
  const W = 4200, H = 2900;
  let o = bg(W, H) + TITLE('SPAGHETTONE DRAGONE — THE BIG STATES', W / 2, 96) + LBL('SECRET · $1,000,000/s · body ≈ 340 thick at s 1 (a third of the hero) · layer: back/front for wrapping things · silhouette for the moon', W / 2, 150, 30, '#6A5A7A');
  const t = 1.0;
  // moon silhouette
  o += panel(40, 190, 1340, 900, '');
  o += `<rect x="52" y="202" width="1316" height="876" rx="16" fill="#141A3C"/>`;
  for (let i = 0; i < 40; i++) o += `<circle cx="${f(70 + ((i * 337) % 1290))}" cy="${f(220 + ((i * 191) % 600))}" r="${2 + (i % 3)}" fill="#FFFFFF" opacity="0.7"/>`;
  o += `<circle cx="760" cy="560" r="300" fill="#FFF3C4"/><circle cx="700" cy="500" r="40" fill="#F2E2A8"/><circle cx="860" cy="640" r="60" fill="#F2E2A8"/>`;
  o += BR.spaghettone({ x: 760, y: 620, s: 0.17, t: 0.62, pose: 'fly', silhouette: true });
  o += `<path d="M52 900 L300 850 L420 900 L700 830 L900 900 L1100 860 L1368 900 L1368 1078 L52 1078 Z" fill="#0A0E24"/>` + LBL("pose 'fly' · silhouette: true (glowing meatball eyes)", 710, 1050, 28, '#FFFFFF');
  // coil around a house
  o += panel(1410, 190, 1340, 900, "pose 'coil' — layer 'back' · house · layer 'front'");
  const house = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#F2D2A8" stroke="${LINE}" stroke-width="8"/><path d="M${x - w / 2 - 30} ${y - h} L${x} ${y - h - h * 0.62} L${x + w / 2 + 30} ${y - h} Z" fill="#C0504A" stroke="${LINE}" stroke-width="8"/><rect x="${x - 40}" y="${y - 150}" width="80" height="150" fill="#8A5A3A" stroke="${LINE}" stroke-width="6"/><rect x="${x - w / 2 + 40}" y="${y - h + 60}" width="90" height="80" fill="#FFE680" stroke="${LINE}" stroke-width="6"/><rect x="${x + w / 2 - 130}" y="${y - h + 60}" width="90" height="80" fill="#FFE680" stroke="${LINE}" stroke-width="6"/>`;
  o += BR.spaghettone({ x: 2080, y: 760, s: 0.24, t, pose: 'coil', layer: 'back' }) + house(2080, 1000, 480, 400) + BR.spaghettone({ x: 2080, y: 760, s: 0.24, t, pose: 'coil', layer: 'front' });
  // perch on City Hall
  o += panel(2780, 190, 1380, 900, "pose 'perch' — on City Hall (x, y = roof top)");
  const hall = `<rect x="3150" y="740" width="640" height="320" fill="#E8ECF2" stroke="${LINE}" stroke-width="8"/>` + [0, 1, 2, 3, 4].map((i) => `<rect x="${3190 + i * 120}" y="790" width="44" height="250" fill="#FFFFFF" stroke="${LINE}" stroke-width="6"/>`).join('') + `<path d="M3120 740 L3470 640 L3820 740 Z" fill="#C9D3E0" stroke="${LINE}" stroke-width="8"/>` + LBL('CITY HALL', 3470, 725, 34);
  o += hall + BR.spaghettone({ x: 3420, y: 680, s: 0.2, t, pose: 'perch', hang: 1500 });
  // squeeze out of a monitor
  o += panel(40, 1120, 1340, 860, "pose 'squeeze' 0.3 / 0.7 — x, y = screen centre, screen {w, h}");
  const mon = (x, y, w, h) => `<rect x="${x - w / 2 - 22}" y="${y - h / 2 - 22}" width="${w + 44}" height="${h + 44}" rx="20" fill="#2A2E3A" stroke="${LINE}" stroke-width="8"/><rect x="${x - 30}" y="${y + h / 2 + 22}" width="60" height="70" fill="#3A3F4A" stroke="${LINE}" stroke-width="6"/><rect x="${x - 120}" y="${y + h / 2 + 88}" width="240" height="22" rx="8" fill="#3A3F4A" stroke="${LINE}" stroke-width="6"/>`;
  o += mon(380, 1700, 420, 250) + BR.spaghettone({ x: 380, y: 1700, s: 0.17, t, pose: 'squeeze', squeeze: 0.3, screen: { w: 420 / 0.17, h: 250 / 0.17 } });
  o += mon(1020, 1700, 420, 250) + BR.spaghettone({ x: 1020, y: 1700, s: 0.17, t, pose: 'squeeze', squeeze: 0.75, screen: { w: 420 / 0.17, h: 250 / 0.17 } });
  // slurp
  o += panel(1410, 1120, 2750, 860, "pose 'slurp' 0.15 / 0.5 / 0.85 — sucked back into the screen like a noodle (tail first, head last)");
  [0.15, 0.5, 0.85].forEach((k, i) => { const x = 2050 + i * 820, y = 1820; o += mon(x, y, 300, 180) + BR.spaghettone({ x, y, s: 0.12, t, pose: 'slurp', slurp: k }) + LBL(`slurp ${k}`, x, y + 150, 28); });
  // fly + breath, peek, faces
  o += panel(40, 2010, 2200, 850, "pose 'fly' + breath 1 (parmesan snow) · face 'roar'");
  o += BR.spaghettone({ x: 1280, y: 2500, s: 0.2, t, pose: 'fly', breath: 1, flip: false });
  o += panel(2270, 2010, 1890, 850, "pose 'peek' (head at a window) · faces · Spaghettino");
  o += `<rect x="2320" y="2090" width="560" height="440" fill="#BFE6FF" stroke="${LINE}" stroke-width="10"/>`;
  o += `<g>${BR.spaghettone({ x: 2560, y: 2330, s: 0.3, t, pose: 'peek', face: 'hungry' })}</g>` + `<path d="M2320 2090 L2880 2090 L2880 2530 L2320 2530 Z M2600 2090 L2600 2530 M2320 2310 L2880 2310" fill="none" stroke="${LINE}" stroke-width="16"/>` + LBL("'peek' · face 'hungry'", 2600, 2600, 26);
  ['happy', 'surprised', 'sneeze'].forEach((fc, i) => { const x = 3050 + i * 300, y = 2380; o += BR.spaghettone({ x, y, s: 0.12, t, pose: 'peek', face: fc }) + LBL(fc, x - 30, 2600, 26); });
  o += BR.spaghettino({ x: 3700, y: 2800, s: 1.3, t: 1.3, pose: 'mug', pop: 1, sneeze: 0.5 }) + BR.spaghettino({ x: 4000, y: 2800, s: 1.3, t: 1.3 });
  return { W, H, svg: o };
};

// ---------------------------------------------------------------- perf
async function perf() {
  const r = await openRenderer(1920, 1080, { staticDefs: ST.DEFS + BR.DEFS });
  const timeRender = async (svg, n = 12) => { let tot = 0; for (let i = 0; i < n; i++) { S.resetIds(); const a = Date.now(); await r.render(svg); tot += Date.now() - a; } return tot / n; };
  const base = await timeRender('<rect width="1920" height="1080" fill="#FBF3E6"/>');
  const cases = [
    ['scatolino s 4 (close-up)', () => BR.scatolino({ x: 960, y: 900, s: 4, t: 1.3 })],
    ['scatolino walk s 1', () => BR.scatolino({ x: 960, y: 900, s: 1, t: 1.3, pose: 'walk', wet: 1 })],
    ['pancakini s 1.5', () => BR.pancakini({ x: 960, y: 900, s: 1.5, t: 1.3 })],
    ['calzino s 1.5', () => BR.calzino({ x: 960, y: 700, s: 1.5, t: 1.3 })],
    ['frigorifero s 0.6 open', () => BR.frigorifero({ x: 960, y: 1000, s: 0.6, t: 1.3, open: 0.7 })],
    ['lampadina s 0.45 glow', () => BR.lampadina({ x: 960, y: 1000, s: 0.45, t: 1.3, glow: 1, pool: true })],
    ['spaghettone sit s 0.4', () => BR.spaghettone({ x: 960, y: 1060, s: 0.4, t: 1.3 })],
    ['spaghettone fly s 0.35 + breath', () => BR.spaghettone({ x: 960, y: 540, s: 0.35, t: 1.3, pose: 'fly', breath: 1 })],
    ['spaghettone coil s 0.4 (both layers)', () => BR.spaghettone({ x: 960, y: 600, s: 0.4, t: 1.3, pose: 'coil', layer: 'back' }) + BR.spaghettone({ x: 960, y: 600, s: 0.4, t: 1.3, pose: 'coil', layer: 'front' })],
    ['spaghettone HUGE s 1.2 (head close-up)', () => BR.spaghettone({ x: 1400, y: 700, s: 1.2, t: 1.3, pose: 'fly', breath: 1 })],
    ['spaghettino mug s 3', () => BR.spaghettino({ x: 960, y: 1000, s: 3, t: 1.3, pose: 'mug', sneeze: 0.5 })],
    ['crowd × 100 at s 0.25 (per item)', () => { let o = ''; for (let i = 0; i < 100; i++) o += BR.crowd(i, { x: 60 + (i % 20) * 92, y: 300 + Math.floor(i / 20) * 170, s: 0.25, t: 1.3 + i * 0.1, pose: i % 2 ? 'walk' : 'idle' }); return o; }, 100],
    ['crowd × 20 at s 0.8 (per item, full detail)', () => { let o = ''; for (let i = 0; i < 20; i++) o += BR.crowd(i, { x: 100 + (i % 10) * 180, y: 450 + Math.floor(i / 10) * 400, s: 0.8, t: 1.3 }); return o; }, 20],
  ];
  console.log(`empty frame: ${base.toFixed(1)} ms`);
  for (const [name, fn, per = 1] of cases) {
    let js = 0; const N = 20;
    for (let i = 0; i < N; i++) { S.resetIds(); const a = process.hrtime.bigint(); fn(); js += Number(process.hrtime.bigint() - a) / 1e6; }
    S.resetIds();
    const svg = '<rect width="1920" height="1080" fill="#FBF3E6"/>' + fn();
    const rt = await timeRender(svg);
    console.log(`${name.padEnd(44)} js ${(js / N / per).toFixed(2).padStart(6)} ms   render ${((rt - base) / per).toFixed(2).padStart(6)} ms   (${(svg.length / 1024).toFixed(0)} KB)`);
  }
  await r.close();
}

(async () => {
  if (PERF) return perf();
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of SHEETS) {
    const { W, H, svg } = SHEET[name]();
    const r = await openRenderer(W, H, { staticDefs: ST.DEFS + BR.DEFS });
    S.resetIds();
    const p = path.join(OUT, `brainrots_${name}.png`);
    fs.writeFileSync(p, await r.render(svg));
    await r.close();
    console.log('wrote', p);
  }
})().catch((e) => { console.error(e); process.exit(1); });
