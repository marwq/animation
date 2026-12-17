// Contact sheets of the Brainrot Base kit (scenes/brkit.js).
// Usage:
//   node tools/brkit_sheet.js                         every sheet -> concept/brkit.png (overview) + concept/brkit_<sheet>.png
//   node tools/brkit_sheet.js --sheet belt,money      only those sheets
//   node tools/brkit_sheet.js --out DIR               write the PNGs into DIR instead of concept/
//   node tools/brkit_sheet.js --perf                  time every helper (JS build ms) and a few composed frames (browser ms)
// sheets: overview belt money cards chant game base deal
'use strict';
const fs = require('fs');
const path = require('path');
const S = require('../rig/svg');
const { openRenderer } = require('./render');
const B = require('../scenes/brkit');
const K = require('../scenes/kit');
const V = require('../scenes/vo');
const { f } = S;

const args = process.argv.slice(2);
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = arg('--sheet') ? arg('--sheet').split(',') : null;
const OUTDIR = arg('--out') || path.join(__dirname, '..', 'concept');
const PERF = args.includes('--perf');
const opt = (m) => { try { return require(m); } catch (e) { return null; } };
const H = opt('../scenes/sets_house');
const X = opt('../rig/extras');
const BR = opt('../rig/brainrots');
const optDefs = (m) => { const x = opt(m); return (x && x.DEFS) || ''; };
const STATIC_DEFS = (() => { const ST = require('../rig/style'); return ST.DEFS + ST.FRAME_DEFS + optDefs('../scenes/env') + optDefs('../scenes/respawn') + optDefs('../scenes/gameui') + optDefs('../rig/extras') + optDefs('../rig/brainrots') + optDefs('../scenes/sets_house') + optDefs('../scenes/sets_town') + B.DEFS; })();

// ---------------------------------------------------------------- layout helpers
const LBL = (txt, x, y, size = 26, col = '#FFE14D') => `<text x="${f(x)}" y="${f(y)}" font-family="Fredoka" font-weight="700" font-size="${size}" fill="${col}" text-anchor="middle" stroke="#151515" stroke-width="7" paint-order="stroke">${B.esc(txt)}</text>`;
// tiles: svg strings or { svg, vb: [x, y, w, h] } (a 16:9 crop of the 1920x1080 frame); cols x rows grid (3x3 / 2x2 = exact 16:9)
function grid(tiles, cols, labels = [], lblBottom = false) {
  const rows = Math.max(cols, Math.ceil(tiles.length / cols)), w = 1920 / cols, h = 1080 / rows;
  return '<rect width="1920" height="1080" fill="#000"/>' + tiles.map((v, i) => `<svg x="${f((i % cols) * w)}" y="${f(Math.floor(i / cols) * h)}" width="${f(w)}" height="${f(h)}" viewBox="${(v.vb || [0, 0, 1920, 1080]).join(' ')}" preserveAspectRatio="xMidYMid slice" overflow="hidden">${v.svg || v}</svg>` + (labels[i] ? LBL(labels[i], (i % cols) * w + w / 2, Math.floor(i / cols) * h + (lblBottom ? h - 12 : 28), cols >= 3 ? 19 : 24) : '')).join('') +
    Array.from({ length: cols - 1 }, (_, i) => `<path d="M${f((i + 1) * w)} 0 V1080" stroke="#000" stroke-width="5"/>`).join('') + Array.from({ length: rows - 1 }, (_, i) => `<path d="M0 ${f((i + 1) * h)} H1920" stroke="#000" stroke-width="5"/>`).join('');
}
const bgFlat = (c1 = '#3A2A6A', c2 = '#1E1638') => { const id = S.uid('bks'); return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#${id})"/>`; };
function bgRoom(time = 'night') {
  const wall = time === 'night' ? ['#3A2E70', '#2A2050'] : ['#B9A6F0', '#9A86E0'];
  let o = bgFlat(...wall) + `<rect y="800" width="1920" height="280" fill="${time === 'night' ? '#4A3048' : '#D8A070'}"/><rect y="800" width="1920" height="12" fill="#151515" opacity="0.3"/>`;
  return o;
}
function bgCafe() {
  let o = bgFlat('#FFE2B8', '#F2C690') + '<rect y="720" width="1920" height="360" fill="#9FD0C0"/>';
  for (let i = 0; i < 10; i++) o += `<rect x="${i * 200}" y="720" width="100" height="360" fill="#8AC0B0"/>`;
  o += '<rect x="260" y="760" width="1400" height="80" rx="20" fill="#E8A060" stroke="#151515" stroke-width="7"/>';
  return o;
}
function bgPorch() {
  let o = bgFlat('#20284A', '#141A33') + '<rect x="0" y="0" width="1920" height="1080" fill="#F2D36A" opacity="0.92"/>';
  for (let i = 0; i < 18; i++) o += `<rect x="0" y="${i * 60}" width="1920" height="8" fill="#D9B44A"/>`;
  o += '<rect x="700" y="260" width="520" height="740" rx="18" fill="#2EB8B0" stroke="#151515" stroke-width="10"/><rect x="760" y="330" width="400" height="260" rx="12" fill="#25A09A" stroke="#151515" stroke-width="6"/><rect x="760" y="640" width="400" height="300" rx="12" fill="#25A09A" stroke="#151515" stroke-width="6"/><circle cx="1150" cy="640" r="18" fill="#FFD23F" stroke="#151515" stroke-width="6"/>';
  o += '<rect y="1000" width="1920" height="80" fill="#8A6A5A"/><text x="960" y="310" font-family="Lilita One" font-size="44" fill="#FFFFFF" text-anchor="middle">27</text>';
  return o;
}
function bgStreet(t) {
  let o = bgFlat('#1A2050', '#3A2A6A');
  o += '<circle cx="1600" cy="180" r="80" fill="#FFF6CC" stroke="#151515" stroke-width="6"/>';
  for (let i = 0; i < 6; i++) o += `<rect x="${i * 340 - 40}" y="${300 + (i % 2) * 40}" width="300" height="${420 - (i % 2) * 40}" rx="10" fill="${['#5A4A8A', '#6A3A7A', '#4A5A8A'][i % 3]}" stroke="#151515" stroke-width="7"/><rect x="${i * 340 + 40}" y="${380 + (i % 2) * 40}" width="70" height="70" fill="#FFE14D" opacity="0.8" stroke="#151515" stroke-width="5"/>`;
  o += '<rect y="720" width="1920" height="360" fill="#3A3A4A"/><rect y="700" width="1920" height="30" fill="#6A6A7A" stroke="#151515" stroke-width="5"/>';
  return o;
}
const hero = (t, pose = {}, act = {}) => K.actor('you', t, { s: 0.5, ...pose }, act);
// a cast member if rig/cast.js has it already (being rewritten in parallel), else a kid stand-in
const person = (key, t, pose = {}) => (K.draw[key] ? K.actor(key, t, { s: 0.5, ...pose }) : K.draw.kid(3, { s: 0.5, ...pose }));

// ---------------------------------------------------------------- sheets
const SHEETS = {};

SHEETS.overview = () => {
  const t = 2.3;
  const sp = H && H.SPOTS && H.SPOTS.bedroom;
  const tileBelt = () => {   // SC03: the belt pushes out of the monitor, Scatolino's first coin, the chant
    let o;
    const lucky = (w, h) => B.gameScreen({ t, w, h, event: 'lucky', detail: 'lo', center: true, hud: true });
    let sr, ex, bp;
    if (sp && H.bedroom) {
      o = H.bedroom(t, { time: 'night', screen: lucky, glow: 1 });
      const M = sp.monitor; sr = { x: M.x0, y: M.y0, w: M.w, h: M.h }; ex = { x: M.mouth.x, y: M.mouth.y };
      bp = sp.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
    } else {
      o = bgRoom('night') + (X ? X.gamingPC({ x: 960, y: 700, s: 0.9, t, screen: (w, h) => B.gameScreen({ t, w, h, event: 'lucky', detail: 'lo' }) }) : '');
      sr = { x: 663, y: 214, w: 594, h: 335 }; ex = { x: 960, y: 460 }; bp = [{ x: 960, y: 460 }, { x: 960, y: 720 }, { x: 1500, y: 880 }, { x: 2000, y: 860 }];
    }
    o += B.beltFromScreen({ screenRect: sr, exit: ex, path: bp, t, k: 1, width: 120, mode: 'lucky', items: [{ key: 'scatolino', u: 0.34, s: 0.55 }] });
    const p = B.beltPoint(B.beltGeom(bp.slice(0), 70), 0.34);
    o += hero(t, { x: 430, y: 990, face: 'amazed' });
    o += B.coinPop({ x: p.x, y: p.y - 90, age: 0.5, land: [520, 640], value: 1 });
    o += B.chant({ line: V.L('03.3'), rarity: 'common', t: 223.1, y: 170, s: 0.62 });
    return o;
  };
  const tileMorning = () => {   // SC04: the coin-drunk bedroom
    let o = sp && H.bedroom ? H.bedroom(t, { time: 'morning', coins: 1 }) : bgRoom('day') + B.coinFlood({ t, rect: [0, 760, 1920, 320], level: 840 });
    o += B.coinPile({ x: 1500, y: 930, w: 560, h: 300, t, slide: 0.6 }) + B.coinPile({ x: 260, y: 960, w: 420, h: 170, t, seed: 4 });
    o += hero(t, { x: 820, y: 990, face: 'rich', armL: 150, armR: 150 });
    const cr = (key, x, y, s) => B.creature(key, { x, y, s, t }) + B.earner({ ...B.anchor(key, { x, y, s, t }, 'card'), t, perSec: B.info(key).perSec, s: 0.8, rarity: B.info(key).rarity });
    o += cr('pancakini', 1240, 900, 0.5) + cr('scatolino', 560, 930, 0.6);
    o += B.coinRain({ t, density: 0.25 });
    o += B.cashCounter({ x: 40, y: 90, value: 4321980, t, perSec: 2826, s: 0.8 }) + B.richMeter({ x: 1820, y: 420, value: 1.15, t, s: 0.55 });
    return o;
  };
  const tileHeist = () => {   // SC06: the house is a base now
    let o = bgPorch();
    o += B.lockTimer({ x: 960, y: 170, value: 2.4, t: 2.4, s: 1 });
    o += person('chase', t, { x: 1420, y: 1010, s: 0.5, face: 'smug' });
    o += B.laserGrid({ rect: [200, 380, 400, 560], t, move: 1, n: 4 });
    o += B.stolenBanner({ x: 960, y: 640, s: 0.62, t, what: 'pancakini' });
    o += B.nextSpawn({ x: 1600, y: 80, sec: 41, t, s: 0.6 });
    return o;
  };
  const tileTrade = () => {   // SC07: W or L?
    let o = bgCafe();
    o += B.tradeWindow({ t, x: 960, y: 360, s: 0.72, left: { key: 'scatolino' }, right: { key: 'lampadina' } });
    o += B.wOrL({ x: 960, y: 1010, t: 6, t0: 2, rate: 6, spread: 1750, rise: 200 });
    o += S.g(B.wlStamp('L', 1, t, 150), 'translate(1700 300) rotate(-8)');
    return o;
  };
  return grid([tileBelt(), tileMorning(), tileHeist(), tileTrade()], 2, ['SC03 the belt out of the monitor · Scatolino\'s first $1 · CHANT', 'SC04 coin-drunk morning: flood · piles · rain · earners · CASH', 'SC06 the house is a base: LOCK 0:03 · lasers · STOLEN!', 'SC07 the trade: W or L? (crowd bubbles, L stamp)']);
};

SHEETS.belt = () => {
  const t = 2.3;
  const row = (mode, label, items, extra = {}) => bgFlat('#2A2050', '#160E2A') + B.belt({ path: [{ x: -60, y: 600 }, { x: 700, y: 600 }, { x: 1000, y: 760 }, { x: 1980, y: 760 }], t, mode, width: 120, legs: 160, items, ...extra }) + LBL(label, 960, 200, 64);
  const items = [{ key: 'scatolino', u: 0.18, s: 0.9 }, { key: 'pancakini', u: 0.55, s: 0.4 }, { key: 'calzino', u: 0.85, s: 0.4 }];
  const street = () => {   // perspective: the belt runs down a street into the distance
    let o = bgStreet(t);
    const p = [{ x: 2020, y: 1000, w: 1.5 }, { x: 1300, y: 880, w: 1.1 }, { x: 900, y: 790, w: 0.75 }, { x: 300, y: 740, w: 0.45 }, { x: -100, y: 728, w: 0.32 }];
    o += B.coinFlood({ t, rect: [0, 900, 1920, 180], level: 960, flow: 120, layers: 2 });
    o += B.belt({ path: p, t, width: 130, mode: 'lucky', items: [0.15, 0.4, 0.66].map((u, i) => ({ key: ['frigorifero', 'pancakini', 'scatolino'][i], u: (u + t * 0.03) % 1, s: [0.17, 0.45, 0.9][i] })), radius: 200 });
    o += B.nextSpawn({ x: 1500, y: 600, sec: 59, t, s: 0.7 });
    return o;
  };
  const extrude = (k) => {
    let o = bgRoom('night');
    if (X) o += X.gamingPC({ x: 960, y: 700, s: 0.9, t, screen: (w, h) => B.gameScreen({ t, w, h, event: 'lucky', detail: 'lo' }) });
    o += B.beltFromScreen({ screenRect: { x: 663, y: 214, w: 594, h: 335 }, exit: { x: 960, y: 470 }, path: [{ x: 960, y: 470 }, { x: 960, y: 760 }, { x: 1500, y: 900 }, { x: 2000, y: 880 }], t: t + k, k, width: 110, mode: 'lucky', items: k > 0.5 ? [{ key: 'scatolino', u: 0.3, s: 0.8 }] : [] });
    return { svg: o, vb: [400, 100, 1440, 810] };
  };
  const reverse = () => {
    let o = bgRoom('night');
    o += B.belt({ path: [{ x: 1960, y: 760 }, { x: 1200, y: 760 }, { x: 800, y: 560 }, { x: -40, y: 560 }], t, mode: 'lucky', reverse: true, rush: 1, width: 120, items: [{ key: 'scatolino', u: 0.55, s: 0.9 }, { key: 'calzino', u: 0.2, s: 0.4 }] });
    o += B.rebirthWave({ age: 0.6, x: 40, y: 560 });
    return o;
  };
  const sizes = () => {
    let o = bgFlat('#F2E8FF', '#D8C8F2');
    [24, 44, 80].forEach((w, i) => { o += B.belt({ path: [{ x: 120, y: 260 + i * 300 }, { x: 900, y: 260 + i * 300 }, { x: 1100, y: 340 + i * 300 }, { x: 1800, y: 340 + i * 300 }], t, width: w, mode: i % 2 ? 'lucky' : 'normal' }) + LBL(`width ${w}`, 300, 200 + i * 300, 40, '#5A2EA6'); });
    return o;
  };
  return grid([row('normal', 'mode normal · legs', items), row('lucky', 'mode lucky', items), row('secret', 'mode secret (shudders)', [{ key: 'calzino', u: 0.5, s: 0.45 }]), street(), extrude(0.12), extrude(0.45), extrude(1), reverse(), sizes()], 3,
    ['normal (cyan chase lights)', 'lucky (rainbow lights + halo)', 'secret (red/black, shudder)', 'perspective: per-point w down a street', 'beltFromScreen k .12 (pushing through the glass)', 'k .45', 'k 1 (Scatolino rides out)', 'REBIRTH: reverse + rush', 'small sizes stay readable']);
};

SHEETS.money = () => {
  const t = 2.3;
  const popStrip = () => {
    let o = bgRoom('night');
    [0.05, 0.15, 0.3, 0.5, 0.75, 1.0].forEach((a, i) => { const x = 170 + i * 316; o += B.creature('scatolino', { x, y: 900, s: 1.3, t }) + B.coinPop({ x, y: 720, age: a, value: 1, s: 1.4, seed: 2 }) + LBL(`age ${a}`, x, 1040, 44); });
    return o;
  };
  const land = () => {
    let o = bgRoom('night') + hero(t, { x: 1300, y: 1060, s: 0.75, face: 'amazed', armL: 60 });
    o += B.creature('scatolino', { x: 600, y: 960, s: 1.6, t });
    o += B.coinPop({ x: 600, y: 760, age: 0.62, land: [1090, 640], value: 1, s: 1.5 }) + B.coinPop({ x: 600, y: 760, age: 0.2, value: 1, s: 1.5, seed: 4 });
    return o;
  };
  const earners = () => {
    let o = bgRoom('day');
    ['scatolino', 'pancakini', 'calzino', 'pizzapollo'].forEach((key, i) => {
      const x = 260 + i * 470, y = 940, s = key === 'scatolino' ? 1.4 : 0.8;
      o += B.creature(key, { x, y, s, t }) + B.earner({ ...B.anchor(key, { x, y, s, t }, 'card'), t: t + i * 0.3, perSec: B.info(key).perSec, s: 1.3, rarity: B.info(key).rarity });
    });
    return o;
  };
  const fountain = () => bgFlat('#2A1A50', '#140A2A') + B.coinFountain({ x: 560, y: 760, t, n: 50, floorY: 1080, power: 1300 }) + B.coinBurst({ x: 1400, y: 700, age: 0.35, n: 40, floorY: 1080 });
  const fly = () => { let o = bgRoom('day'); o += B.coinFly({ from: [400, 900], to: [1560, 150], age: 0.5, n: 12, stagger: 0.05 }) + B.cashCounter({ x: 1880, y: 150, value: 2500, anchor: 'right', s: 1, t, bump: 0.2 }) + B.creature('frigorifero', { x: 400, y: 1050, s: 0.3, t }); return o; };
  const piles = () => {
    let o = bgRoom('day') + B.coinRain({ t, density: 0.5 });
    o += B.coinPile({ x: 420, y: 1000, w: 640, h: 380, t, slide: 1 }) + B.coinPile({ x: 1250, y: 1000, w: 360, h: 150, t, seed: 5 }) + B.coinPile({ x: 1700, y: 1000, w: 300, h: 560, t, seed: 9, back: true });
    o += B.coinStack({ x: 980, y: 1000, n: 14 }) + B.coinStack({ x: 1060, y: 1004, n: 8 }) + B.coinStack({ x: 920, y: 1010, n: 5 });
    return o;
  };
  const flood = () => {
    let o = bgRoom('day') + B.coinFlood({ t, rect: [0, 700, 1920, 380], level: 800 });
    o += hero(t, { x: 960, y: 1060, s: 0.6, face: 'joy' });
    o += B.coinFlood({ t, rect: [0, 900, 1920, 180], level: 930, layers: 1, seed: 7 });
    return o;
  };
  const river = () => {
    let o = bgStreet(t);
    o += B.coinRiver({ path: [{ x: -100, y: 860 }, { x: 700, y: 840 }, { x: 1200, y: 960 }, { x: 2050, y: 940 }], width: 220, t, flow: 220 });
    o += B.coinFlood({ t, rect: [0, 990, 1920, 90], level: 1010, flow: 200, layers: 1 });
    o += B.perSec({ x: 500, y: 200, value: 1000000, t, s: 1.6, rarity: 'secret' }) + B.cashPop({ x: 1300, y: 300, age: 0.3, value: 1000000, s: 1.8 });
    return o;
  };
  const counter = () => bgFlat('#3A2A6A', '#1E1638') + B.cashCounter({ x: 80, y: 220, value: 847000000, t, perSec: 1045346, s: 1.3 }) + B.cashCounter({ x: 80, y: 560, value: 847000000, from: 4000000, roll: 0.7, t, s: 1.1, bump: 0.15 }) + B.richMeter({ x: 1640, y: 560, value: 1.15, t, s: 0.82 }) + B.cashCounter({ x: 80, y: 880, value: 0, t, s: 1.1, label: 'CASH' });
  return grid([popStrip(), land(), earners(), fountain(), fly(), piles(), flood(), river(), counter()], 3,
    ['coinPop time strip', 'coinPop land: [palm] (the first $1)', 'earner: $/s counter + coins on its rhythm', 'coinFountain (continuous) · coinBurst', 'coinFly into the CASH counter (bump)', 'coinRain · coinPile (slide, back) · coinStack', 'coinFlood knee-deep (bands around the hero)', 'coinRiver · $1M/s · cashPop', 'cashCounter (perSec, roll) · richMeter overflow · $0']);
};

SHEETS.cards = () => {
  const t = 2.3;
  const cards = () => {
    let o = bgFlat('#3A2A6A', '#1E1638');
    ['scatolino', 'pancakini', 'calzino', 'frigorifero', 'lampadina', 'spaghettone'].forEach((key, i) => { o += B.card({ key, x: 170 + i * 316, y: 540, s: 0.74, t: t + i * 0.4 }); });
    return o;
  };
  const flip = () => {
    let o = bgFlat('#3A2A6A', '#1E1638');
    [0, 0.3, 0.48, 0.56, 0.75, 1].forEach((fl, i) => { o += B.card({ key: 'scatolino', x: 170 + i * 316, y: 520, s: 0.74, t, flip: fl, seed: i }) + LBL(`flip ${fl}`, 170 + i * 316, 1020, 34); });
    return o;
  };
  const plates = () => {
    let o = bgStreet(t);
    const sp_ = [['calzino', 420, 760, 0.5], ['frigorifero', 1100, 900, 0.3], ['pancakini', 1650, 900, 0.5]];
    for (const [key, x, y, s] of sp_) { o += B.creature(key, { x, y, s, t }); o += B.nameplate({ key, ...B.anchor(key, { x, y, s, t }, 'card'), t }); }
    o += B.rarityBadge({ rarity: 'mythic', x: 300, y: 120, t, size: 40 }) + B.rarityBadge({ rarity: 'secret', x: 640, y: 120, t, size: 40 });
    o += B.card({ key: 'pancakini', x: 1500, y: 260, s: 0.4, t, k: 0.55 }) + B.card({ key: 'calzino', x: 1720, y: 260, s: 0.4, t, back: 0.8 });
    return o;
  };
  const ladder = () => bgFlat('#4FA8FF', '#2A6AC8') + B.rarityLadder({ t, k: 1, hi: 0, s: 1 });
  return grid([cards(), flip(), plates(), ladder()], 2, ['card: every rarity (aura from Legendary, SECRET black + rainbow)', 'ABILITY flip: ??? -> FITS ANYWHERE', 'nameplate over creatures · rarityBadge · card k / back', 'rarityLadder (hi: 0)']);
};

SHEETS.chant = () => {
  const l = V.L('03.3');
  const sc = [l.a + 0.05, l.a + 0.5, l.word('GATTOLINO').t0 + 0.1, l.word('GATTOLINO').t0 + 0.5, l.b + 0.05, l.b + 0.6];
  const tiles = sc.map((tt) => ({ svg: bgFlat('#2A1F4A', '#120C24') + B.chant({ line: l, rarity: 'common', t: tt, y: 470 }), vb: [80, 60, 1760, 990] }));
  const l2 = V.L('01.4'), l3 = V.L('08.1'), l4 = V.L('10.6'), l5 = V.L('12.2');
  tiles.push({ svg: bgFlat('#2A1F4A', '#120C24') + B.chant({ line: l2, rarity: 'legendary', t: l2.b + 0.1, y: 470 }), vb: [80, 60, 1760, 990] });
  tiles.push({ svg: bgFlat('#2A1F4A', '#120C24') + B.chant({ line: l3, rarity: 'secret', t: l3.b + 0.05, y: 470 }), vb: [80, 60, 1760, 990] });
  tiles.push({ svg: bgFlat('#101020', '#050510') + B.chant({ line: l4, rarity: 'secret', t: l4.b - 0.2, y: 470, style: 'echo', fade: 0.4 }) + B.chant({ line: l5, rarity: 'secret', t: l5.b, x: 960, y: 900, s: 1, style: 'tiny' }), vb: [80, 60, 1760, 990] });
  return grid(tiles, 3, sc.map((tt) => `"Scatolino... GATTOLINO!" t = a + ${(tt - l.a).toFixed(2)}`).concat(['Frigorifero... REX! (legendary)', 'Spaghettone... DRAGONEEEE! (secret)', 'style echo (fade .4) + style tiny']));
};

SHEETS.game = () => {
  const t = 2.3;
  const a = B.gameScreen({ t });
  const b = B.gameScreen({ t, event: 'lucky', lockTimer: 3, players: [{ who: 'chase', x: 1240, y: 700, run: t * 12, carry: 'pancakini', s: 0.9, face: 'smug' }] });
  const c = B.gameScreen({ t, stolen: { k: 1, what: 'frigorifero' }, lockTimer: { state: 'open' }, players: [{ who: 'chase', x: 1300, y: 640, run: t * 12, carry: 'frigorifero', s: 0.9, face: 'smug' }] });
  let d;
  const sp = H && H.SPOTS && H.SPOTS.bedroom;
  if (sp && H.bedroom) d = { svg: H.bedroom(t, { time: 'evening', screen: (w, h) => B.gameScreen({ t, w, h, detail: 'lo', center: true }) }) + hero(t, { x: 880, y: 990, view: 'back' }), vb: [480, 100, 1000, 562.5] };
  else d = bgRoom('night') + (X ? X.gamingPC({ x: 960, y: 900, s: 1.3, t, screen: (w, h) => B.gameScreen({ t, w, h, detail: 'lo' }) }) : '');
  const e = B.gameScreen({ t, event: 'secret', cam: { x: 760, y: 560, zoom: 1.7 } });
  const g2 = B.gameScreen({ t, event: 'luckySoon', eventSec: 10, base: [{ key: 'scatolino' }, null, null, null, null, null, null, null], cash: 0 });
  const reb = B.gameScreen({ t, event: 'secret', hud: true }) + B.rebirthDialog({ t, x: 960, y: 540, s: 0.75, dim: 1 });
  const avatars = () => { let o = bgFlat('#8FD6FF', '#FFD9F0') + '<rect y="820" width="1920" height="260" fill="#B887F2"/>'; [['you', {}], ['chase', { carry: 'pancakini', run: 1.2 }], ['mia', {}], ['dad', {}], ['lulu', {}], ['player', { i: 2, run: 2.2, flip: true }], ['player', { i: 5, wave: 1 }]].forEach(([who, x_], i) => { o += B.chibiAvatar({ x: 160 + i * 266, y: 900, s: 1.25, t, who, ...x_ }); }); return o; };
  const ped = () => { let o = bgFlat('#8FD6FF', '#FFD9F0') + '<rect y="760" width="1920" height="320" fill="url(#bkChecker)"/>'; ['scatolino', 'pancakini', 'calzino', 'frigorifero', 'lampadina'].forEach((key, i) => { const x = 230 + i * 365, y = 820; o += B.pedestal(x, y, 1.3, { n: i + 1, rarity: B.info(key).rarity, t }) + B.creatureFit(key, { x, y: y + 8, w: 270, h: 250, t }) + B.perSec({ x, y: y + 8 - B.fitHeight(key, 270, 250) - 40, value: B.info(key).perSec, t, s: 0.8, short: true }); }); return o; };
  return grid([a, b, c, d, e, g2, reb, avatars(), ped()], 3, ['gameScreen default (the hero\'s base)', 'event lucky · lockTimer 3 · Chase stealing', 'stolen (alarm + STOLEN!) · gate open', 'on the bedroom monitor (detail lo, center)', 'cam push-in · event secret', 'after REBIRTH: $0, Scatolino alone · luckySoon', 'SC10: the REBIRTH dialog over the game', 'chibiAvatar: you · chase (carry) · mia · dad · lulu · players', 'pedestal + creatureFit + fitHeight']);
};

SHEETS.base = () => {
  const t = 2.3;
  const locks = () => {
    let o = bgPorch();
    [[60, 'locked'], [2.6, 'locked'], [0, 'open']].forEach(([v, st], i) => { o += B.lockTimer({ x: 960, y: 180 + i * 300, value: v, state: st, t: 2.3 + (i === 1 ? 0.15 : 0), change: i === 2 ? 0.8 : 1, s: 1.3 }); });
    return o;
  };
  const lockStrip = () => { let o = bgPorch(); [3, 2, 1, 0].forEach((v, i) => { o += B.lockTimer({ x: 480 + (i % 2) * 960, y: 260 + Math.floor(i / 2) * 420, value: v - 0.05, state: v ? 'locked' : 'open', change: v ? 1 : 0.3, t: 5 - v, s: 1.2 }); }); return o; };
  const nv = () => bgFlat('#0A1A10', '#040A06') + B.laserGrid({ rect: [300, 150, 1320, 780], t, col: '#3DFF7A', move: 1, n: 5 });
  const red = () => bgRoom('night') + hero(t, { x: 960, y: 1000, s: 0.55, face: 'scared' }) + B.laserGrid({ rect: [300, 150, 1320, 780], t, trip: 0.45, n: 5 }) + B.baseAlarm({ t, k: 0.8, beams: false });
  const alarm = () => bgRoom('night') + hero(t, { x: 960, y: 1000, face: 'scream', armL: 160, armR: 160 }) + B.baseAlarm({ t, k: 1 }) + B.stolenBanner({ x: 960, y: 280, s: 0.9, t, what: 'pancakini' });
  const lucky = () => bgFlat('#1A0E45', '#4A1E8A') + B.luckyHour({ x: 960, y: 480, t, s: 1.4 });
  const soon = () => bgFlat('#1A0E45', '#4A1E8A') + B.luckyHour({ x: 960, y: 420, t, s: 1.3, countdown: 10 }) + B.nextSpawn({ x: 960, y: 880, sec: 59, t, s: 1.2 });
  const secret = () => bgRoom('night') + B.secretWarning({ t, y: 330 }) + B.belt({ path: [{ x: -40, y: 860 }, { x: 1960, y: 860 }], t, mode: 'secret', width: 120 });
  const sys = () => bgFlat('#3A2A6A', '#1E1638') + B.systemMsg({ t: 207.6, line: V.L('03.0'), kind: 'event', y: 230, s: 1.2 }) + B.systemMsg({ t: 532, line: V.L('08.0'), kind: 'warn', y: 560, s: 1.2 }) + B.systemMsg({ t, text: 'Rebirth complete.', y: 870, kind: 'info', s: 1.2 });
  return grid([locks(), lockStrip(), nv(), red(), alarm(), lucky(), soon(), secret(), sys()], 3, ['lockTimer: LOCKED 0:60 · 0:03 urgent · OPEN!', 'countdown 0:03 · 0:02 · 0:01 · OPEN! (change .3)', 'laserGrid night-vision green (move)', 'laserGrid red · trip .45 + alarm edges', 'baseAlarm (beams) + stolenBanner', 'luckyHour', 'luckyHour countdown · nextSpawn', 'secretWarning + secret belt', 'systemMsg: event (typed w/ 03.0) · warn · info']);
};

SHEETS.deal = () => {
  const t = 2.3;
  const trade = () => bgCafe() + B.tradeWindow({ t, x: 960, y: 500, s: 1.1 });
  const accept = () => bgCafe() + B.tradeWindow({ t, x: 960, y: 500, s: 1.1, accept: 0.9 });
  const crowd = () => bgCafe() + B.tradeWindow({ t, x: 960, y: 380, s: 0.62, verdict: 'W', vk: 1 }) + B.wOrL({ x: 960, y: 960, t: 4, t0: 1, spread: 1800, s: 1.2 });
  const rental = () => bgStreet(t) + B.creature('lampadina', { x: 1300, y: 1060, s: 0.32, t }) + B.rentalTag({ x: 560, y: 60, t, s: 1.4 }) + B.rentalTag({ x: 1460, y: 60, t, s: 1.4, expired: 1 });
  const reb = () => bgRoom('night') + B.rebirthDialog({ t, x: 960, y: 540, s: 0.95, dim: 1, list: 0.7 });
  const press = () => bgRoom('night') + B.rebirthDialog({ t, x: 960, y: 540, s: 0.95, dim: 1, press: 0.4 });
  const wave = () => bgRoom('night') + hero(t, { x: 600, y: 990, face: 'sad' }) + B.rebirthWave({ age: 1.4, x: 1300, y: 420 });
  const reward = () => bgRoom('day') + B.rebirthReward({ t, x: 960, y: 560, s: 1.15, open: 1 });
  const news = () => B.newsFrame({ t, headline: 'A GIANT SPAGHETTI DRAGON IS NOW SITTING ON CITY HALL', sub: 'EXPERTS: "IT SMELLS DELICIOUS"', inner: bgStreet(t) + B.coinRiver({ path: [{ x: -100, y: 900 }, { x: 2050, y: 900 }], width: 240, t }) }) + S.g(`<rect x="-24" y="-24" width="688" height="408" rx="26" fill="#1A1A22" stroke="#151515" stroke-width="8"/>` + B.newsFrame({ t, x: 0, y: 0, w: 640, h: 360, headline: 'TOWN OVERRUN BY... SOMETHING', inner: bgFlat('#2A3A6A', '#101A3A') }), 'translate(1180 120)');
  return grid([trade(), accept(), crowd(), rental(), reb(), press(), wave(), reward(), news()], 3, ['tradeWindow ($1/s vs $40,000/s, W/L meter)', 'accept .9: READY ticks + TRADE ACCEPTED!', 'verdict W stamp + wOrL crowd bubbles', 'rentalTag · EXPIRED stamp', 'rebirthDialog (dim, list .7)', 'rebirthDialog press .4', 'rebirthWave age 1.4 (pulled into the screen)', 'rebirthReward (open 1)', 'newsFrame full + inside a TV (w 640)']);
};

// ---------------------------------------------------------------- perf
function perf() {
  const t = 2.3, N = 40;
  const cases = {
    'coin ×100 (use clones)': () => { let o = ''; for (let i = 0; i < 100; i++) o += B.coin(i * 19, 500, 26, i); return o; },
    'perSec': () => B.perSec({ x: 500, y: 500, value: 2500, t, rarity: 'legendary' }),
    'earner (counter + 2 pops)': () => B.earner({ x: 500, y: 500, t, perSec: 25 }),
    'coinFountain 40': () => B.coinFountain({ x: 900, y: 700, t, n: 40 }),
    'coinRain density 1 (120)': () => B.coinRain({ t, density: 1 }),
    'coinPile w 600': () => B.coinPile({ x: 900, y: 1000, w: 600, h: 300, t, slide: 1 }),
    'coinFlood 3 layers full width': () => B.coinFlood({ t, rect: [0, 700, 1920, 380], level: 800, flow: 100 }),
    'coinRiver': () => B.coinRiver({ path: [{ x: -100, y: 860 }, { x: 2050, y: 940 }], width: 220, t }),
    'cashCounter rolling': () => B.cashCounter({ value: 847000000, from: 1000, roll: 0.5, t }),
    'card (mythic)': () => B.card({ key: 'lampadina', t }),
    'nameplate': () => B.nameplate({ key: 'calzino', x: 900, y: 500, t }),
    'rarityLadder': () => B.rarityLadder({ t }),
    'chant (slam, mid)': () => B.chant({ line: V.L('03.3'), t: V.L('03.3').b - 0.2 }),
    'belt straight + 2 items': () => B.belt({ path: [{ x: 0, y: 500 }, { x: 1920, y: 500 }], t, items: [{ key: 'scatolino', u: 0.3 }, { key: 'pancakini', u: 0.6, s: 0.4 }] }),
    'belt perspective (chunks)': () => B.belt({ path: [{ x: 2020, y: 1000, w: 1.5 }, { x: 900, y: 790, w: 0.75 }, { x: -100, y: 728, w: 0.32 }], t, width: 130, mode: 'lucky' }),
    'beltFromScreen k .5': () => B.beltFromScreen({ t, k: 0.5 }),
    'lockTimer': () => B.lockTimer({ value: 3, t }),
    'stolenBanner': () => B.stolenBanner({ t }),
    'baseAlarm': () => B.baseAlarm({ t }),
    'laserGrid': () => B.laserGrid({ t, move: 1 }),
    'luckyHour': () => B.luckyHour({ t }),
    'secretWarning': () => B.secretWarning({ t }),
    'tradeWindow': () => B.tradeWindow({ t }),
    'wOrL 28 bubbles': () => B.wOrL({ t: 6, t0: 1 }),
    'rentalTag expired': () => B.rentalTag({ t, expired: 1 }),
    'rebirthDialog': () => B.rebirthDialog({ t }),
    'rebirthWave': () => B.rebirthWave({ age: 1.2 }),
    'rebirthReward': () => B.rebirthReward({ t, open: 0.7 }),
    'newsFrame (flat inner)': () => B.newsFrame({ t }),
    'systemMsg typed': () => B.systemMsg({ t: 207, line: V.L('03.0') }),
    'chibiAvatar carry': () => B.chibiAvatar({ x: 900, y: 900, who: 'chase', carry: 'pancakini', run: 1, t }),
    'gameScreen full (hi)': () => B.gameScreen({ t }),
    'gameScreen lo (monitor)': () => B.gameScreen({ t, w: 660, h: 372, detail: 'lo' }),
  };
  const res = [];
  for (const [name, fn] of Object.entries(cases)) {
    S.resetIds(); fn();
    const t0 = process.hrtime.bigint();
    let svg = '';
    for (let i = 0; i < N; i++) { S.resetIds(); svg = fn(); }
    const ms = Number(process.hrtime.bigint() - t0) / 1e6 / N;
    res.push({ name, ms, elems: (svg.match(/<(path|rect|circle|ellipse|text|use|polygon)\b/g) || []).length, svg });
  }
  return res;
}

// ---------------------------------------------------------------- main
(async () => {
  const r = await openRenderer(1920, 1080, { staticDefs: STATIC_DEFS });
  fs.mkdirSync(OUTDIR, { recursive: true });
  if (PERF) {
    const res = perf();
    const empty = await (async () => { const ts = []; for (let i = 0; i < 6; i++) { const t0 = Date.now(); await r.render('<rect width="1920" height="1080" fill="#888"/>'); ts.push(Date.now() - t0); } return ts.sort((a, b) => a - b)[2]; })();
    console.log(`empty frame ≈ ${empty} ms\n| helper | elems | JS ms | svg ms |\n|---|---:|---:|---:|`);
    for (const x of res) {
      const ts = [];
      for (let i = 0; i < 5; i++) { const t0 = Date.now(); await r.render('<rect width="1920" height="1080" fill="#888"/>' + x.svg); ts.push(Date.now() - t0); }
      ts.sort((a, b) => a - b);
      console.log(`| ${x.name} | ${x.elems} | ${x.ms.toFixed(2)} | ${Math.max(0, ts[2] - empty)} |`);
    }
    // composed frames
    const t = 2.3;
    const comp = {
      'composed: SC03 bedroom + belt from screen + hero + chant + coin pop': () => SHEETS.overview && (() => { const sp = H && H.SPOTS && H.SPOTS.bedroom; let o = sp ? H.bedroom(t, { time: 'night', screen: (w, h) => B.gameScreen({ t, w, h, event: 'lucky', detail: 'lo', center: true }) }) : bgRoom('night'); const M = sp ? sp.monitor : null; o += B.beltFromScreen({ screenRect: M ? { x: M.x0, y: M.y0, w: M.w, h: M.h } : undefined, exit: M ? M.mouth : undefined, path: sp ? sp.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 })) : undefined, t, width: 150, items: [{ key: 'scatolino', u: 0.34, s: 0.55 }] }); o += hero(t, { x: 430, y: 990 }) + B.coinPop({ x: 1100, y: 560, age: 0.5 }) + B.chant({ line: V.L('03.3'), t: 223.1, y: 170, s: 0.62 }); return o; })(),
      'composed: coin-drunk morning (flood + 2 piles + rain .25 + 2 earners + counter)': () => { let o = H && H.bedroom ? H.bedroom(t, { time: 'morning', coins: 1 }) : bgRoom('day'); o += B.coinPile({ x: 1500, y: 930, w: 560, h: 300, t, slide: 0.6 }) + B.coinPile({ x: 260, y: 960, w: 420, h: 170, t }) + hero(t, { x: 820, y: 990 }) + B.creature('pancakini', { x: 1240, y: 900, s: 0.5, t }) + B.earner({ x: 1240, y: 640, t, perSec: 25 }) + B.earner({ x: 560, y: 820, t, perSec: 1 }) + B.coinRain({ t, density: 0.25 }) + B.cashCounter({ value: 4321980, t, perSec: 2826 }); return o; },
      'composed: full-screen gameScreen (lucky, 8 pedestals, pops)': () => B.gameScreen({ t, event: 'lucky' }),
      'composed: street river flood + perspective belt + 3 riders': () => { let o = bgStreet(t); o += B.coinFlood({ t, rect: [0, 880, 1920, 200], level: 940, flow: 150 }); o += B.belt({ path: [{ x: 2020, y: 1000, w: 1.5 }, { x: 900, y: 790, w: 0.75 }, { x: -100, y: 728, w: 0.32 }], t, width: 130, mode: 'lucky', items: [{ key: 'frigorifero', u: 0.7, s: 0.15 }, { key: 'pancakini', u: 0.4, s: 0.4 }, { key: 'scatolino', u: 0.15, s: 0.8 }] }); return o; },
    };
    console.log('\n| composed frame | JS ms | total render ms |\n|---|---:|---:|');
    for (const [name, fn] of Object.entries(comp)) {
      S.resetIds(); let t0 = Date.now(); const svg = fn(); const js = Date.now() - t0;
      const ts = []; for (let i = 0; i < 5; i++) { const a = Date.now(); await r.render(svg); ts.push(Date.now() - a); }
      ts.sort((a, b) => a - b);
      console.log(`| ${name} | ${js} | ${ts[2]} |`);
    }
    await r.close();
    return;
  }
  for (const [name, fn] of Object.entries(SHEETS)) {
    if (ONLY && !ONLY.includes(name)) continue;
    S.resetIds();
    const svg = fn();
    const file = path.join(OUTDIR, name === 'overview' ? 'brkit.png' : `brkit_${name}.png`);
    fs.writeFileSync(file, await r.render(svg));
    console.log('wrote', file);
  }
  await r.close();
})().catch((e) => { console.error(e); process.exit(1); });
