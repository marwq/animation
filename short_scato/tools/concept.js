// Concept sheets for the "What If Your BRAINROTS Came to Life?" human cast (docs/CAST.md).
// Usage: node tools/concept.js [lineup|expr|turn|props|crowd|all]   -> concept/cast_*.png
//        node tools/concept.js measure    prints the HEAD_TOP table (rendered bounding boxes) for rig/cast.js
//        node tools/concept.js perf       times every character at s 0.5 / a close-up in headless Chromium
// RIG_DIR=/path/to/rig node tools/concept.js ...  renders a development copy of the rig instead of ../rig
// OUT_DIR=/tmp/x node tools/concept.js ...        writes the sheets somewhere else
'use strict';
const path = require('path');
const fs = require('fs');
const RIG = process.env.RIG_DIR || path.join(__dirname, '..', 'rig');
const S = require(path.join(RIG, 'svg'));
const ST = require(path.join(RIG, 'style'));
const CAST = require(path.join(RIG, 'cast'));
const { D, draw, NAMES } = CAST;
const X = require(path.join(RIG, 'extras'));
const { openRenderer } = require('./render');
const OUT = process.env.OUT_DIR || path.join(__dirname, '..', 'concept');

const T = (s, x, y, size, fill = '#1d2433', extra = {}) => S.el('text', { x, y, 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, s);
const TF = (s, x, y, size, fill = '#7A5A8A', extra = {}) => T(s, x, y, size, fill, { 'font-family': 'Fredoka, sans-serif', 'font-weight': 600, ...extra });
const INK = '#2A1640';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// warm "home" paper, cool "school", or a candy "brainrot" night backdrop, with a faint grid
function bg(w, h, title, sub, mode = 'home') {
  const id = `cbg${w}x${h}${mode}`;
  const stops = mode === 'school' ? '<stop offset="0" stop-color="#E6F4FF"/><stop offset="1" stop-color="#D2E8F8"/>'
    : mode === 'night' ? '<stop offset="0" stop-color="#2A1A6A"/><stop offset="0.65" stop-color="#5A3AA8"/><stop offset="1" stop-color="#C860A0"/>'
      : '<stop offset="0" stop-color="#FFF6E8"/><stop offset="1" stop-color="#FCE6CF"/>';
  let o = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>`;
  o += S.rect(0, 0, w, h, 0, { fill: `url(#${id})` });
  let grid = '';
  for (let x = 0; x < w; x += 80) grid += `M${x} 0 L${x} ${h} `;
  for (let y = 0; y < h; y += 80) grid += `M0 ${y} L${w} ${y} `;
  o += S.path(grid, { stroke: mode === 'school' ? '#C8E0F2' : mode === 'night' ? '#FFFFFF' : '#F4DCC0', 'stroke-width': 2, opacity: mode === 'night' ? 0.06 : 1 });
  const dark = mode === 'night';
  o += T(esc(title), w / 2, 96, 76, dark ? '#FFFFFF' : INK) + TF(esc(sub), w / 2, 150, 32, dark ? '#FFE0C8' : '#8A5A6A');
  return o;
}
let clipN = 0;
const crop = (inner, x, y, w, h) => { const id = `ccrop${++clipN}`; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>` + S.g(inner, null, { 'clip-path': `url(#${id})` }); };
const card = (x, y, w, h, fill = '#FFFFFF', op = 0.6, stroke = '#EBC9A8') => S.rect(x, y, w, h, 18, { fill, opacity: op, stroke, 'stroke-width': 3 });
const isLite = (k) => k === 'kid' || k === 'adult';
const dsgOf = (k, i = 0) => (k === 'kid' ? CAST.kidDesign(i) : k === 'adult' ? CAST.adultDesign(i) : D[k]);
const sizeOf = (k, i = 0) => ((dsgOf(k, i) || {}).dims || {}).size || 1;
const KIND = (k, i, p) => (isLite(k) ? draw[k](i, p) : draw[k](p));
// head-and-shoulders of a rig character, head normalised to the same size whatever the character's height (and head scale)
function bust(k, pose, cx, cy, sc = 0.5) {
  const d = dsgOf(k, pose.i || 0);
  const size = sizeOf(k, pose.i || 0), hk = (d && d.style && d.style.headK) || 1;
  const z = 1 / (size * hk);
  return S.g(KIND(k, pose.i || 0, { x: 0, y: 0, s: z, shadow: false, t: 1.3, ...pose }), `translate(${cx} ${cy}) scale(${sc}) translate(0 ${560 / hk + 552})`);
}
const pill = (s, x, y, w = 184) => S.rect(x - w / 2, y - 28, w, 40, 20, { fill: INK, opacity: 0.85 }) + TF(esc(s), x, y + 2, 26, '#FFFFFF');
const label = (s, x, y, size = 40, col = INK) => T(esc(s), x, y, size, col, { 'text-anchor': 'start' });
const cap = (t, x, y, col = INK, size = 24) => TF(esc(t), x, y, size, col);
// a little floating tag at the head-top anchor (what a scene hangs over a character: a $/s counter, a name, a label)
function tagMark(key, pose, txt, col = '#3BD16F') {
  const h = CAST.headTop(key, pose);
  const w = Math.max(90, txt.length * 13 + 30);
  return S.path(`M${h.x} ${h.y} L${h.x} ${h.y - 26}`, { stroke: col, 'stroke-width': 3, 'stroke-dasharray': '5 4' }) + S.circle(h.x, h.y, 6, { fill: col }) +
    S.rect(h.x - w / 2, h.y - 66, w, 40, 10, { fill: '#14182A', opacity: 0.9, stroke: col, 'stroke-width': 3 }) + TF(esc(txt), h.x, h.y - 38, 22, '#FFFFFF');
}
const coinAt = (x, y, r = 22) => X.coin({ x, y, r, spin: 0.3 });
// a sample screen for devices
const scr = (w, h) => S.rect(0, 0, w, h, 0, { fill: '#6A4AE0' }) + S.rect(w * 0.1, h * 0.3, w * 0.8, h * 0.3, h * 0.04, { fill: '#121426', opacity: 0.8 }) + TF('LUCKY HOUR', w / 2, h * 0.44, h * 0.09, '#FFE14D') + TF('LUCK ×1000', w / 2, h * 0.55, h * 0.06, '#3DF2FF');

const SHEETS = {
  // ------------------------------------------------------------------ everyone at the same scale
  lineup: {
    file: 'cast_lineup.png', w: 6400, h: 2000,
    draw() {
      let o = bg(6400, 2000, 'WHAT IF YOUR BRAINROTS CAME TO LIFE? — THE HUMANS', 'R6 cut-out rig · vinyl volume · everyone at the same scale (s 0.7) · green dots = headTop() anchors (where $/s counters and labels hang)');
      const G = 1720, s = 0.7;
      o += S.rect(0, G, 6400, 280, 0, { fill: '#F2D2AE' }) + S.path(`M0 ${G} L6400 ${G}`, { stroke: '#E0B88C', 'stroke-width': 5 });
      o += S.rect(2380, 200, 1650, G - 200, 0, { fill: '#D8ECFA', opacity: 0.5 }) + S.rect(4030, 200, 2370, G - 200, 0, { fill: '#E2F4D8', opacity: 0.5 });
      for (const x of [2380, 4030]) o += S.path(`M${x} 200 L${x} ${G + 280}`, { stroke: '#FFFFFF', 'stroke-width': 8, 'stroke-dasharray': '24 16' });
      o += T('HOME', 1190, 270, 54, '#B0603A') + T('SCHOOL', 3205, 270, 54, '#2A6EB8') + T('TOWN', 5215, 270, 54, '#3A8A3A');
      const row = [
        ['you', 230, { face: 'happy', armR: 30, bendR: -110 }, 'YOU', 'the hero · on model · 951', '$1/s'],
        ['you', 590, { face: 'nervous', pajamas: true, hood: 'down' }, 'YOU', "pajamas · hood 'down'", 'MY FAULT'],
        ['lulu', 900, { face: 'happy', shoebox: true, occupied: true }, 'Lulu', 'size 0.58 · shoebox', '#1 FAN'],
        ['lulu', 1170, { face: 'joy', drawing: true }, 'Lulu', 'drawing', 'SCA-TO-LI-NO!'],
        ['dad', 1520, { face: 'happy', mug: true }, 'Dad', 'size 1.16 · mug', "WORLD'S OKAYEST"],
        ['dad', 1960, { face: 'determined', bbqFork: true, noodle: 1 }, 'Dad', 'bbqFork', 'I GOT THE NOODLE'],
        ['mia', 2600, { face: 'neutral', book: true }, 'Mia', 'size 0.98 · book', '11 KEYCHAINS'],
        ['chase', 2990, { face: 'smug', armL: 140, bendL: 30 }, 'Chase', 'size 1.02 · hook pack', 'W.'],
        ['kid', 3330, { i: 0, face: 'joy', armL: 160, armR: 150 }, 'kid 0', 'the KID voice', 'GOAT!'],
        ['kid', 3570, { i: 1, face: 'excited' }, 'kid 1', 'toaster tiger buyer', '$50'],
        ['kid', 3800, { i: 2, face: 'happy' }, 'kid 2', 'homework kid', '???'],
        ['neighbor', 4250, { face: 'angry', can: true }, 'Mr. Grubb', 'size 1.04 · can', 'PETUNIAS: 0'],
        ['anchor', 4660, { face: 'talkHappy', papers: true }, 'News anchor', 'size 1.1 · papers', 'BREAKING'],
        ['deliveryGuy', 5060, { face: 'happy', box: 'tv' }, 'Delivery guy', "i 0 · box 'tv'", 'ZOOM BOX'],
        ['deliveryGuy', 5420, { face: 'neutral', i: 1 }, 'Delivery guy', 'i 1', 'ZOOM BOX'],
        ['jogger', 5760, { face: 'scared' }, 'Jogger', 'size 1.06', 'AAAH'],
        ['mailman', 6110, { face: 'happy' }, 'Mail carrier', 'size 1.06 · bag', 'MAIL'],
      ];
      for (const [k, x, pose, name, sub, plate] of row) {
        const p = { x, y: G, s, t: 0.8, ...pose };
        o += KIND(k, pose.i || 0, p) + tagMark(k, p, plate);
        o += T(esc(name), x, G + 84, name.length > 11 ? 36 : 42, INK) + TF(esc(sub), x, G + 124, 24, '#7A5A6A');
      }
      return o;
    },
  },

  // ------------------------------------------------------------------ expressions + side/back
  expr: {
    file: 'cast_expressions.png', w: 3520, h: 3880,
    draw() {
      let o = bg(3520, 3880, 'THE HUMANS — EXPRESSIONS', 'eight faces each + side and back · every face lip-syncs through actor() · object faces mix: { name, mouth, eyes, brows, fx }');
      const CW = 316, X0 = 250, Y0 = 186, RH = 370;
      const rows = {
        you: ['neutral', 'happy', { name: 'amazed', label: 'amazed (REAL?)' }, { name: 'rich', eyes: { type: 'coin' }, label: 'rich (coin eyes)' }, 'shocked', { name: 'nervous', label: 'my fault...' }, 'sad', { name: 'determined', label: 'just one more' }],
        lulu: ['neutral', { name: 'cute', label: 'cute' }, 'joy', { name: 'love', label: 'love forever' }, { name: 'sad', label: 'crying: 0.5', crying: 0.5 }, { name: 'crying', label: "crying 'wail'", crying: 'wail' }, { name: 'determined', label: 'I\'ll help.' }, 'shocked'],
        dad: [{ name: 'happy', label: 'neutral (smile)' }, 'talkHappy', { name: 'deadpan', label: 'deadpan: oh.' }, 'confused', { name: 'determined', label: 'NOODLE!' }, 'scared', { name: 'joy', label: "glasses 'on'", glasses: 'on' }, { name: 'sleepy', label: 'sleepy' }],
        mia: [{ name: 'neutral', label: 'neutral (dry)' }, { name: 'deadpan', label: 'not a personality' }, { name: 'amazed', label: 'incredible' }, { name: 'sneaky', label: 'suspicious' }, 'happy', { name: 'nervous', label: 'busted' }, { name: 'sad', label: 'it\'s an L' }, 'joy'],
        chase: [{ name: 'neutral', label: 'neutral (smirk)' }, 'smug', 'talkHappy', { name: 'sneaky', label: 'heist mode' }, { name: 'rich', eyes: { type: 'coin' }, label: 'W.' }, 'confused', { name: 'shocked', label: 'a SECRET?' }, { name: 'sad', label: 'capInHands', capInHands: true }],
        neighbor: [{ name: 'neutral', label: 'neutral (grump)' }, 'angry', { name: 'scream', label: 'MY PETUNIAS!' }, 'talkHappy', 'shocked', { name: 'deadpan', label: 'young man.' }, { name: 'happy', label: 'grudging' }, { name: 'neutral', label: 'parmesan 1', parmesan: 1 }],
        anchor: [{ name: 'neutral', label: 'TV smile' }, 'talkHappy', { name: 'determined', label: 'serious' }, { name: 'happy', label: 'losingIt 0.4', losingIt: 0.4 }, { name: 'nervous', label: 'losingIt 0.8', losingIt: 0.8 }, { name: 'confused', label: 'losingIt 1', losingIt: 1 }, 'shocked', { name: 'love', label: 'delicious' }],
        kid: [{ name: 'joy', label: 'kid 0: GOAT', i: 0 }, { name: 'excited', label: 'kid 1: $50', i: 1 }, { name: 'happy', label: 'kid 2: homework', i: 2 }, { name: 'happy', label: 'kid 7', i: 7 }, { name: 'shocked', label: 'kid 12', i: 12 }, { name: 'happy', label: 'delivery 1', i: 1, kind: 'deliveryGuy' }, { name: 'scared', label: 'jogger', kind: 'jogger' }, { name: 'happy', label: 'mail carrier', kind: 'mailman' }],
      };
      Object.entries(rows).forEach(([k, faces], r) => {
        const y = Y0 + r * RH;
        o += T(esc(NAMES[k] || k), 125, y + RH / 2 - 10, (NAMES[k] || k).length > 9 ? 30 : 40, INK);
        const cols = [...faces, 'side', 'back'];
        cols.forEach((n, i) => {
          const x = X0 + i * CW;
          const lbl = typeof n === 'string' ? n : n.label;
          const { label: _l, name, mouth, eyes, fx, kind, ...opts } = typeof n === 'string' ? {} : n;
          const face = typeof n === 'string' ? n : { name, mouth, eyes, fx };
          const pose = n === 'side' ? { view: 'side', face: 'talkHappy' } : n === 'back' ? { view: 'back' } : { face, turn: i % 2 ? 0.16 : 0, ...opts };
          if (pose.crying === 'wail') delete pose.face;
          const kk = kind || k;
          o += card(x + 8, y + 8, CW - 16, RH - 16) + crop(bust(kk, { t: 0.4, ...pose }, x + CW / 2, y + 40, 0.44), x + 8, y + 8, CW - 16, RH - 16);
          o += pill(lbl, x + CW / 2, y + RH - 24, 240);
        });
      });
      // the extra row: disguises and the hood / hat options
      const y = Y0 + 8 * RH;
      o += T('Options', 125, y + RH / 2 - 10, 40, INK);
      [['chase', { disguise: 'pizza', face: 'talkHappy' }, "disguise 'pizza'"], ['chase', { disguise: 'window', face: 'happy' }, "'window'"], ['chase', { disguise: 'plumber', face: 'smug' }, "'plumber'"], ['chase', { disguise: 'plumber', view: 'side', face: 'talkHappy' }, "'plumber' side"],
        ['you', { hood: 'up', pajamas: true, face: 'nervous' }, "PJ hood 'up'"], ['you', { tinyHat: true, face: 'joy' }, 'tinyHat'], ['you', { headset: true, face: 'excited' }, 'headset'], ['dad', { headset: true, face: 'talkHappy' }, 'dad headset'], ['dad', { pajamas: true, face: 'sleepy', glasses: 'off' }, 'dad PJ'], ['mia', { face: 'shocked', view: 'side' }, 'mia side']]
        .forEach(([k, pose, lbl], i) => {
          const x = X0 + i * CW;
          o += card(x + 8, y + 8, CW - 16, RH - 16) + crop(bust(k, { t: 0.4, ...pose }, x + CW / 2, y + 40, 0.44), x + 8, y + 8, CW - 16, RH - 16) + pill(lbl, x + CW / 2, y + RH - 24, 240);
        });
      return o;
    },
  },

  // ------------------------------------------------------------------ turnaround
  turn: {
    file: 'cast_turnaround.png', w: 3600, h: 5340,
    draw() {
      let o = bg(3600, 5340, 'TURNAROUND — EVERY RIG CHARACTER', 'front · turn +0.6 · turn −0.6 · side · side flipped · back  (s 0.36)');
      const views = [{}, { turn: 0.6 }, { turn: -0.6 }, { view: 'side' }, { view: 'side', flip: true }, { view: 'back' }];
      const BW = 1780, VW = 280, BH = 640;
      const RIGS = [['you', {}], ['you', { pajamas: true, label: 'YOU · pajamas' }], ['lulu', {}], ['dad', {}], ['dad', { pajamas: true, label: 'Dad · pajamas' }], ['mia', {}],
        ['chase', {}], ['chase', { disguise: 'pizza', label: "Chase · disguise 'pizza'" }], ['chase', { disguise: 'window', fishingRod: false, label: "Chase · 'window'" }], ['chase', { disguise: 'plumber', label: "Chase · 'plumber'" }],
        ['neighbor', {}], ['anchor', {}], ['deliveryGuy', {}], ['jogger', {}], ['mailman', {}], ['chase', { capInHands: true, backpack: false, label: 'Chase · capInHands' }]];
      RIGS.forEach(([k, extra], i) => {
        const bx = 20 + (i % 2) * BW, by = 190 + Math.floor(i / 2) * BH;
        const { label: lb, ...ex } = extra;
        o += card(bx, by, BW - 20, BH - 20);
        o += T(esc(lb || NAMES[k] || k), bx + BW / 2 - 10, by + BH - 44, 38, INK);
        const s = k === 'lulu' ? 0.46 : 0.36;
        views.forEach((v, j) => { o += KIND(k, 0, { x: bx + 170 + j * VW, y: by + BH - 110, s, t: 0.6, face: v.view === 'back' ? 'neutral' : 'happy', ...ex, ...v }); });
      });
      return o;
    },
  },

  // ------------------------------------------------------------------ props + character options
  props: {
    file: 'cast_props.png', w: 4800, h: 5000,
    draw() {
      let o = bg(4800, 5000, 'PROPS AND CHARACTER OPTIONS', "rig/extras.js (positional (x, y, s, rot, opts) or one object) · props authored at the hero's body scale · bendL / bendR bend every character's elbows");
      const sec = (t, x, y, w, h) => card(x, y, w, h) + label(t, x + 24, y + 54, 36);
      // FAMILY
      let y = 190;
      o += sec('FAMILY: Lulu, Dad, the hero', 20, y, 4760, 700);
      o += X.shoeboxBed({ x: 200, y: y + 560 }) + cap('shoeboxBed', 200, y + 640);
      o += X.shoeboxBed({ x: 500, y: y + 560, occupied: 1, t: 0.3 }) + cap('occupied: true', 500, y + 640);
      o += X.shoeboxBed({ x: 800, y: y + 560, part: 'back' }) + cap("part 'back'", 800, y + 640);
      o += X.shoeboxBed({ x: 1100, y: y + 560, part: 'front', occupied: 1 }) + cap("part 'front'", 1100, y + 640);
      o += X.teaSet({ x: 1460, y: y + 560 }) + cap('teaSet', 1460, y + 640);
      o += X.teapot({ x: 1800, y: y + 480, tilt: 30 }) + cap('teapot tilt 30', 1760, y + 640) + X.teacup({ x: 1960, y: y + 560 }) + cap('teacup', 1960, y + 640);
      o += X.tinyHat({ x: 2120, y: y + 540, s: 1.4 }) + cap('tinyHat', 2120, y + 640);
      o += X.crayonDrawing({ x: 2370, y: y + 420, s: 0.9 }) + cap('crayonDrawing', 2370, y + 640);
      o += X.mug({ x: 2630, y: y + 470, t: 0.4 }) + cap('mug (OKAYEST)', 2630, y + 640);
      o += X.bbqFork({ x: 2820, y: y + 600, s: 0.8, rot: 20 }) + cap('bbqFork', 2880, y + 640);
      o += X.bbqFork({ x: 3060, y: y + 600, s: 0.8, rot: 10, noodle: 1, t: 0.4 }) + cap('noodle 1', 3110, y + 640);
      o += X.shovel({ x: 3420, y: y + 600, s: 0.75, rot: 0 }) + cap('shovel', 3420, y + 640) + X.shovel({ x: 3580, y: y + 600, s: 0.75, rot: 8, coins: 1 }) + cap('coins 1', 3600, y + 640);
      o += X.homework({ x: 3860, y: y + 420, s: 0.8 }) + cap('homework', 3860, y + 640) + X.homework({ x: 4120, y: y + 420, s: 0.8, chewed: 1 }) + cap('chewed 1', 4120, y + 640);
      o += X.coin({ x: 4400, y: y + 420, r: 50 }) + X.coin({ x: 4520, y: y + 420, r: 50, spin: 1.2 }) + cap('coin (= brkit)', 4460, y + 640);
      o += X.coinSpill({ x: 4660, y: y + 600, s: 0.5, k: 1, t: 0.3 }) + cap('coinSpill', 4660, y + 640);
      // CHASE + MIA
      y = 910;
      o += sec("CHASE'S HEIST KIT · MIA", 20, y, 4760, 760);
      o += X.pizzaBox({ x: 200, y: y + 520, s: 0.9 }) + cap('pizzaBox', 200, y + 700) + X.pizzaBox({ x: 500, y: y + 520, s: 0.9, open: 1 }) + cap('open 1', 500, y + 700);
      o += X.fishingRod({ x: 720, y: y + 640, s: 0.62, rot: 20, t: 0.3 }) + cap('fishingRod', 760, y + 700);
      o += X.plunger({ x: 1060, y: y + 330, s: 0.9 }) + cap('plunger', 1060, y + 700);
      o += X.fakeMustache({ x: 1260, y: y + 420, s: 1.3 }) + cap('fakeMustache', 1260, y + 700) + X.fakeMustache({ x: 1260, y: y + 560, s: 1.3, upsideDown: false }) + cap('(right way up)', 1260, y + 640, '#8A5A6A', 20);
      o += X.squeegee({ x: 1480, y: y + 620, s: 0.9 }) + cap('squeegee', 1480, y + 700);
      o += X.grapplingHook({ x: 1680, y: y + 330, s: 1, t: 0.3 }) + cap('grapplingHook', 1680, y + 700);
      o += S.g(X.hookPack('back'), `translate(1920 ${y + 640}) scale(0.6)`) + cap("hookPack('back')", 1920, y + 700);
      o += X.capProp({ x: 2140, y: y + 450 }) + cap('capProp', 2140, y + 700);
      o += X.skateboard({ x: 2380, y: y + 600 }) + X.skateboard({ x: 2380, y: y + 470, view: 'top', s: 0.8 }) + cap('skateboard side/top', 2380, y + 700) + X.skateboard({ x: 2620, y: y + 600, view: 'front', s: 0.8 }) + cap("'front'", 2620, y + 700);
      o += X.bicycle({ x: 3080, y: y + 650, s: 0.72, t: 0.2 }) + cap('bicycle (parked / ridden)', 3080, y + 700);
      o += X.keychain({ x: 3450, y: y + 380, s: 2.2 }) + cap('keychain', 3450, y + 700);
      o += X.book({ x: 3660, y: y + 440, s: 0.8 }) + X.book({ x: 3940, y: y + 440, s: 0.8, open: true }) + cap('book · open', 3800, y + 700);
      o += X.pizzaSlice({ x: 4240, y: y + 440 }) + cap('pizzaSlice', 4240, y + 700) + X.pizzaSlice({ x: 4520, y: y + 440, bite: 0.6 }) + cap('bite', 4520, y + 700);
      // DEVICES + TOWN
      y = 1690;
      o += sec('DEVICES · TOWN', 20, y, 4760, 760);
      o += X.gamingPC({ x: 420, y: y + 600, s: 0.5, t: 0.3 }) + cap('gamingPC (idle screen)', 420, y + 700);
      o += X.gamingPC({ x: 1060, y: y + 600, s: 0.5, t: 0.9, screen: scr, glow: 1 }) + cap('screen + glow', 1060, y + 700);
      { const pa = X.pcAnchors({ x: 1060, y: y + 600, s: 0.5 }); o += S.rect(pa.screen.x, pa.screen.y, pa.screen.w, pa.screen.h, 4, { fill: 'none', stroke: '#FF3B6B', 'stroke-width': 4, 'stroke-dasharray': '10 6' }) + S.circle(pa.monitorFace.x, pa.monitorFace.y, 9, { fill: '#FF3B6B' }) + S.path(`M${pa.beltExit.x - pa.beltExit.w / 2} ${pa.beltExit.y} L${pa.beltExit.x + pa.beltExit.w / 2} ${pa.beltExit.y}`, { stroke: '#3DF2FF', 'stroke-width': 8 }) + cap('pcAnchors: screen · monitorFace · beltExit', 1060, y + 646, '#C02050', 20); }
      o += X.headset({ x: 1560, y: y + 560, s: 0.9 }) + cap('headset', 1560, y + 700);
      o += X.phone({ x: 1800, y: y + 400, s: 0.9 }) + X.phone({ x: 2010, y: y + 400, s: 0.9, face: 'back' }) + cap('phone · back', 1900, y + 700);
      o += X.wateringCan({ x: 2320, y: y + 330, s: 0.9 }) + cap('wateringCan', 2280, y + 700) + X.wateringCan({ x: 2640, y: y + 330, s: 0.9, pour: 1, t: 0.3 }) + cap('pour 1', 2580, y + 700);
      o += X.petuniaPot({ x: 2900, y: y + 620 }) + cap('petuniaPot', 2900, y + 700) + X.petuniaPot({ x: 3180, y: y + 620, eaten: 0.8 }) + cap('eaten 0.8', 3180, y + 700) + X.petuniaPot({ x: 3460, y: y + 620, parmesan: 1 }) + cap('parmesan 1', 3460, y + 700);
      o += X.deliveryBox({ x: 3780, y: y + 620, label: 'TV' }) + cap("deliveryBox label 'TV'", 3780, y + 700) + X.deliveryBox({ x: 4140, y: y + 620, w: 260, h: 200, flaps: true, fragile: false }) + cap('flaps', 4140, y + 700);
      o += X.papers({ x: 4500, y: y + 420, s: 0.9 }) + X.papers({ x: 4660, y: y + 420, s: 0.7, shuffle: 1 }) + cap('papers · shuffle', 4560, y + 700);
      // CHARACTER OPTIONS
      y = 2470;
      o += sec('CHARACTER OPTIONS (pose fields) — s 0.4', 20, y, 4760, 2510);
      const opts = [
        ['you', { pajamas: true, face: 'sleepy' }, 'pajamas'], ['you', { pajamas: true, hood: 'up', face: 'nervous' }, "pajamas · hood 'up'"], ['you', { pajamas: true, hood: 'down', view: 'back' }, "hood 'down' (back)"], ['you', { headset: true, face: 'excited' }, 'headset'],
        ['you', { backpack: true, coins: 1, view: 'side', face: 'joy', t: 0.4 }, 'backpack + coins 1'], ['you', { backpack: true, coins: 0.6, face: 'happy', t: 0.2 }, 'coins 0.6 (front)'], ['you', { tinyHat: true, face: 'joy' }, 'tinyHat'], ['you', { shovel: true, face: 'determined' }, 'shovel'], ['you', { shovel: 'dig', view: 'side', face: 'determined', shovelCoins: 1 }, "shovel 'dig' side"], ['you', { hood: 'up', face: 'scared' }, "hood 'up'"],
        ['lulu', { shoebox: true, occupied: true, face: 'love', t: 0.4 }, 'shoebox · occupied'], ['lulu', { teaset: true, face: 'happy' }, 'teaset'], ['lulu', { teaset: true, pour: true, face: 'cute' }, 'teaset · pour'], ['lulu', { drawing: true, face: 'joy' }, 'drawing'], ['lulu', { crying: true }, 'crying'], ['lulu', { crying: 'wail' }, "crying 'wail'"], ['lulu', { shoebox: true, view: 'side', face: 'sad' }, 'shoebox side'],
        ['dad', { mug: true, face: 'happy', t: 0.5 }, 'mug'], ['dad', { mug: 'sip', face: 'happy', t: 0.5 }, "mug 'sip'"], ['dad', { glasses: 'on', face: 'confused' }, "glasses 'on'"], ['dad', { bbqFork: true, noodle: 1, face: 'determined', t: 0.3 }, 'bbqFork'], ['dad', { bbqFork: 'pull', noodle: 1, face: 'scream', t: 0.3 }, "bbqFork 'pull'"], ['dad', { pajamas: true, face: 'sleepy' }, 'pajamas'], ['dad', { headset: true, face: 'excited' }, 'headset'], ['dad', { shovel: true, face: 'determined' }, 'shovel'],
        ['mia', { bike: true, t: 0.1, face: 'determined' }, 'bike'], ['mia', { bike: true, t: 0.35, flip: true, face: 'shocked' }, 'bike flip'], ['mia', { book: true, face: 'deadpan' }, 'book'], ['mia', { book: 'open', face: 'neutral' }, "book 'open'"], ['mia', { keychain: true, face: 'happy', t: 0.3 }, 'keychain'], ['mia', { shovel: 'dig', face: 'neutral' }, "shovel 'dig'"],
        ['chase', { disguise: 'pizza', face: 'talkHappy' }, "disguise 'pizza'"], ['chase', { disguise: 'window', face: 'happy', t: 0.3 }, "'window'"], ['chase', { disguise: 'plumber', face: 'smug' }, "'plumber'"], ['chase', { fishingRod: true, face: 'sneaky', t: 0.2 }, 'fishingRod'], ['chase', { skateboard: true, view: 'side', face: 'smug' }, 'skateboard'], ['chase', { skateboard: 'hold', face: 'happy' }, "skateboard 'hold'"], ['chase', { hook: true, face: 'determined', t: 0.2 }, 'hook'], ['chase', { capInHands: true }, 'capInHands'],
        ['neighbor', { can: true, face: 'angry' }, 'can'], ['neighbor', { can: 'pour', face: 'happy', t: 0.3 }, "can 'pour'"], ['neighbor', { petunias: true, eaten: 0.8, face: 'scream' }, 'petunias · eaten'], ['neighbor', { parmesan: 1, face: 'shocked' }, 'parmesan 1'],
        ['anchor', { papers: true, face: 'talkHappy' }, 'papers'], ['anchor', { losingIt: 0.5, face: 'happy' }, 'losingIt 0.5'], ['anchor', { losingIt: 1 }, 'losingIt 1'], ['deliveryGuy', { box: 'tub', face: 'determined', i: 1 }, "box 'tub' · i 1"],
      ];
      const PER = 16;
      opts.forEach(([k, p, l], i) => {
        const c = i % PER, r = Math.floor(i / PER);
        const x = 170 + c * 293, yy = y + 750 + r * 820;
        const s = k === 'lulu' ? 0.5 : 0.4;
        o += KIND(k, 0, { t: 0.7, ...p, x: x + (p.bike ? 30 : 0), y: yy, s }) + cap(`${k} · ${l}`, x, yy + 46, INK, l.length > 16 ? 17 : 21);
      });
      return o;
    },
  },

  // ------------------------------------------------------------------ crowds
  crowd: {
    file: 'cast_crowd.png', w: 4000, h: 3300,
    draw() {
      let o = bg(4000, 3300, 'CROWDS — kid(i) / adult(i) flat lite humans', 'no clips, no filters · ≈ 0.6–1 ms each · fixed i = fixed look · kid 0–2 are story kids · below: a 40-kid cafeteria + the town square crowd (96 figures)', 'home');
      o += card(20, 190, 3960, 1250) + label('kid(i) — i 0..23 (s 0.36)', 50, 250, 36);
      for (let i = 0; i < 24; i++) { const x = 120 + i * 160, yy = 760; o += draw.kid(i, { x, y: yy, s: 0.36, face: ['happy', 'neutral', 'joy', 'smug'][i % 4], turn: ((i % 5) - 2) * 0.12, view: i === 13 ? 'side' : i === 19 ? 'back' : 'front' }) + cap(`kid ${i}`, x, yy + 40, INK, 20); }
      o += label('adult(i) — i 0..23 (s 0.36)', 50, 870, 36);
      for (let i = 0; i < 24; i++) { const x = 120 + i * 160, yy = 1370; o += draw.adult(i, { x, y: yy, s: 0.36, face: ['happy', 'neutral', 'joy', 'talkHappy'][i % 4], turn: ((i % 5) - 2) * 0.12, view: i === 6 ? 'side' : i === 17 ? 'back' : 'front' }) + cap(`adult ${i}`, x, yy + 40, INK, 20); }
      // cafeteria: 40 kids behind 4 long tables, cheering "W! W! W!"
      const y0 = 1470;
      o += crop(S.rect(20, y0, 1960, 1810, 0, { fill: '#BFE3F2' }) + S.rect(20, y0 + 1100, 1960, 710, 0, { fill: '#E8D8B8' }), 20, y0, 1960, 1810);
      o += cap('cafeteria: 40 kids at s 0.2–0.3 ("W! W! W!" — arms up)', 1000, y0 + 60, INK, 30);
      for (let r = 0; r < 4; r++) {
        const yy = y0 + 900 + r * 230, s = 0.2 + r * 0.035;
        for (let j = 0; j < 10; j++) {
          const i = 40 + r * 10 + j, x = 140 + j * 185 + (r % 2) * 40, up = (j + r) % 3 !== 0;
          o += draw.kid(i, { x, y: yy, s, face: up ? 'joy' : 'excited', armL: up ? 160 : 20, armR: up ? 150 : 30, t: 0.3 });
        }
        o += S.rect(70, yy - 240 * s, 1860, 250 * s + 10, 10, { fill: '#C9A06A', stroke: '#151515', 'stroke-width': 5 }) + S.rect(70, yy - 240 * s, 1860, 34 * s, 8, { fill: '#E0BC86', stroke: '#151515', 'stroke-width': 5 });
        for (let j = 0; j < 6; j++) o += S.ellipse(200 + j * 330 + (r % 2) * 90, yy - 240 * s + 4, 60 * s * 3, 12 * s * 3, { fill: '#FFFFFF', stroke: '#151515', 'stroke-width': 4 }) + S.path(`M${200 + j * 330 + (r % 2) * 90 - 40 * s * 3} ${yy - 240 * s - 4} L${200 + j * 330 + (r % 2) * 90 + 40 * s * 3} ${yy - 240 * s - 4} L${200 + j * 330 + (r % 2) * 90} ${yy - 240 * s - 60 * s * 3} Z`, { fill: '#FFC24A', stroke: '#151515', 'stroke-width': 4 });
      }
      o += draw.you({ x: 1000, y: y0 + 1780, s: 0.42, face: { name: 'rich', eyes: { type: 'coin' } }, armL: 150, armR: 160 }) + coinAt(900, y0 + 1350) + coinAt(1110, y0 + 1300) + coinAt(1060, y0 + 1400);
      // town square crowd at night
      const x0 = 2020;
      o += crop(S.rect(x0, y0, 1960, 1810, 0, { fill: '#2A2A6A' }) + S.rect(x0, y0 + 1000, 1960, 810, 0, { fill: '#5A5A8A' }) + S.circle(x0 + 1600, y0 + 260, 120, { fill: '#FFF2B0', opacity: 0.9 }), x0, y0, 1960, 1810);
      const figs = [];
      for (let i = 0; i < 96; i++) {
        const row = Math.floor(i / 16), u = (i % 16) / 15;
        const yy = y0 + 1080 + row * 120, s = 0.13 + row * 0.03;
        figs.push({ i, x: x0 + 80 + u * 1800 + (row % 2) * 60 + Math.sin(i * 3.1) * 30, y: yy, s, kid: i % 3 === 0 });
      }
      figs.sort((a, b) => a.y - b.y);
      for (const fg of figs) o += (fg.kid ? draw.kid : draw.adult)(fg.i + 30, { x: fg.x, y: fg.y, s: fg.s, face: ['scared', 'shocked', 'amazed', 'scream'][fg.i % 4], turn: Math.sin(fg.i) * 0.5, view: fg.i % 11 === 0 ? 'back' : fg.i % 7 === 0 ? 'side' : 'front', flip: fg.i % 2 === 0, armL: fg.i % 3 ? 150 : 20, armR: fg.i % 4 ? 160 : 20 });
      o += draw.mia({ x: x0 + 600, y: y0 + 1780, s: 0.32, bike: true, t: 0.3, face: 'determined' }) + draw.you({ x: x0 + 1000, y: y0 + 1780, s: 0.34, pajamas: true, face: 'scared' }) + draw.dad({ x: x0 + 1320, y: y0 + 1780, s: 0.34, pajamas: true, face: 'shocked' }) + draw.lulu({ x: x0 + 1500, y: y0 + 1780, s: 0.34, face: 'sad', shoebox: true });
      o += cap('the town square, night: 96 lite humans (rows s 0.13 → 0.28) + the family', x0 + 980, y0 + 60, '#FFFFFF', 30);
      return o;
    },
  },
};

// HEAD_TOP: render each key alone and read its bounding box (feet at 0, s 1, no shadow / props of options)
async function measure() {
  const r = await openRenderer(2400, 2400, { staticDefs: X.DEFS });
  const cases = [['you', {}], ['youHood', { k: 'you', hood: 'up' }], ['youHeadset', { k: 'you', headset: true }], ['youTinyHat', { k: 'you', tinyHat: true }],
    ['lulu', {}], ['dad', {}], ['dadHeadset', { k: 'dad', headset: true }], ['mia', {}], ['chase', { backpack: false }], ['chaseNoCap', { k: 'chase', capInHands: true }], ['chasePizza', { k: 'chase', disguise: 'pizza' }], ['chaseWindow', { k: 'chase', disguise: 'window', fishingRod: false }], ['chasePlumber', { k: 'chase', disguise: 'plumber' }],
    ['neighbor', {}], ['anchor', {}], ['deliveryGuy', {}], ['deliveryGuy2', { k: 'deliveryGuy', i: 1 }], ['jogger', {}], ['mailman', { bag: false }]];
  const out = {};
  for (const [name, o] of cases) {
    const { k = name, ...pose } = o;
    S.resetIds();
    let svg = draw[k]({ x: 1200, y: 2300, s: 1, shadow: false, face: 'neutral', ...pose });
    if (name === 'chaseNoCap') svg = draw.chase({ x: 1200, y: 2300, s: 1, shadow: false, face: 'neutral', capInHands: true, armL: 9, armR: 9, freeArms: true, backpack: false });
    await r.page.evaluate((s) => { document.getElementById('root').innerHTML = `<g id="m">${s}</g>`; }, ST.DEFS + svg);
    const bb = await r.page.evaluate(() => { const b = document.getElementById('m').getBBox(); return { y: b.y }; });
    out[name] = Math.round(2300 - bb.y);
  }
  await r.close();
  console.log(JSON.stringify(out));
}
// perf: render N copies of a character in a 1920×1080 JPEG, median of a few runs
async function perf() {
  const r = await openRenderer(1920, 1080, { staticDefs: X.DEFS });
  const fill = (k, s, extra = {}) => { let o = S.rect(0, 0, 1920, 1080, 0, { fill: '#DDE' }); for (let i = 0; i < 6; i++) o += KIND(k, 0, { x: 200 + i * 300, y: 1000, s, face: 'talkHappy', t: 0.4, ...extra }); return ST.DEFS + o; };
  const time = async (svg) => { const ts = []; for (let i = 0; i < 4; i++) { const t0 = Date.now(); await r.render(svg, 'jpeg'); ts.push(Date.now() - t0); } ts.sort((a, b) => a - b); return ts[1]; };
  const base = await time(ST.DEFS + S.rect(0, 0, 1920, 1080, 0, { fill: '#DDE' }));
  const rows = [];
  for (const k of ['you', 'lulu', 'dad', 'mia', 'chase', 'neighbor', 'anchor', 'deliveryGuy', 'jogger', 'mailman']) {
    const a = (await time(fill(k, 0.5)) - base) / 6;
    const jsT0 = Date.now(); for (let i = 0; i < 20; i++) { S.resetIds(); KIND(k, 0, { s: 0.5, face: 'talkHappy' }); } const js = (Date.now() - jsT0) / 20;
    S.resetIds();
    const cy = 300 + 1.8 * sizeOf(k) * 900;   // close-up framed on the head and chest
    const big = await time(ST.DEFS + S.rect(0, 0, 1920, 1080, 0, { fill: '#DDE' }) + KIND(k, 0, { x: 960, y: cy, s: 1.8, face: 'talkHappy' })) - base;
    const bigNV = await time(ST.DEFS + S.rect(0, 0, 1920, 1080, 0, { fill: '#DDE' }) + KIND(k, 0, { x: 960, y: cy, s: 1.8, face: 'talkHappy', volume: false })) - base;
    rows.push(`${k.padEnd(12)} s0.5: ${a.toFixed(1)} ms (js ${js.toFixed(1)})   close-up s1.8: ${big} ms, volume:false ${bigNV} ms`);
  }
  let crowd = S.rect(0, 0, 1920, 1080, 0, { fill: '#DDE' });
  for (let i = 0; i < 40; i++) crowd += draw.kid(i, { x: 60 + (i % 20) * 92, y: 500 + Math.floor(i / 20) * 300, s: 0.28, face: 'joy' });
  rows.push(`40 kids at s 0.28: ${await time(ST.DEFS + crowd) - base} ms`);
  await r.close();
  console.log(rows.join('\n'));
}

async function main() {
  if (process.argv[2] === 'measure') return measure();
  if (process.argv[2] === 'perf') return perf();
  const which = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : Object.keys(SHEETS);
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of which) {
    const sh = SHEETS[name];
    const r = await openRenderer(sh.w, sh.h, { staticDefs: X.DEFS });
    S.resetIds();
    const t0 = Date.now();
    fs.writeFileSync(path.join(OUT, sh.file), await r.render(ST.DEFS + sh.draw()));
    await r.close();
    console.log('wrote', path.join(OUT, sh.file), `${Date.now() - t0} ms`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
