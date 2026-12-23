// Contact sheet for the two thieves of the Scatolino short: SNEAK + BRUTE (rig/looks_thieves.js, draw.sneak / draw.brute in rig/cast.js).
// Usage: node tools/thieves_sheet.js            -> concept/thieves.png (lineup, expressions + lip-sync, turnarounds, every option)
//        node tools/thieves_sheet.js measure    prints the HEAD_TOP values (rendered bounding boxes) for rig/cast.js
//        node tools/thieves_sheet.js perf       times each thief at s 0.5 / a close-up in headless Chromium
// RIG_DIR=/path/to/rig ... renders a development copy of the rig; OUT_DIR=/tmp/x ... writes the sheet somewhere else
'use strict';
const path = require('path');
const fs = require('fs');
const RIG = process.env.RIG_DIR || path.join(__dirname, '..', 'rig');
const S = require(path.join(RIG, 'svg'));
const ST = require(path.join(RIG, 'style'));
const CAST = require(path.join(RIG, 'cast'));
const BR = require(path.join(RIG, 'brainrots'));
const X = require(path.join(RIG, 'extras'));
const A = require(path.join(__dirname, '..', 'scenes', 'acting'));
const { D, draw } = CAST;
const { openRenderer } = require('./render');
const OUT = process.env.OUT_DIR || path.join(__dirname, '..', 'concept');

const INK = '#2A1640';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (s, x, y, size, fill = INK, extra = {}) => S.el('text', { x, y, 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, esc(s));
const TF = (s, x, y, size, fill = '#7A5A8A', extra = {}) => T(s, x, y, size, fill, { 'font-family': 'Fredoka, sans-serif', 'font-weight': 600, ...extra });
let clipN = 0;
const crop = (inner, x, y, w, h) => { const id = `tcrop${++clipN}`; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18"/></clipPath>` + S.g(inner, null, { 'clip-path': `url(#${id})` }); };
const card = (x, y, w, h, fill = '#FFFFFF', op = 0.6, stroke = '#EBC9A8') => S.rect(x, y, w, h, 18, { fill, opacity: op, stroke, 'stroke-width': 3 });
const pill = (s, x, y, w = 210) => S.rect(x - w / 2, y - 28, w, 40, 20, { fill: INK, opacity: 0.85 }) + TF(s, x, y + 2, 24, '#FFFFFF');
const section = (s, x, y) => T(s, x, y, 54, INK, { 'text-anchor': 'start' });
const sizeOf = (k) => ((D[k] || {}).dims || {}).size || 1;
const headK = (k) => ((D[k] || {}).style || {}).headK || 1;
// head-and-shoulders, head normalised to the same size whatever the character's height
function bust(k, pose, cx, cy, sc = 0.5) {
  const z = 1 / (sizeOf(k) * headK(k));
  return S.g(draw[k]({ x: 0, y: 0, s: z, shadow: false, t: 1.3, ...pose }), `translate(${cx} ${cy}) scale(${sc}) translate(0 ${560 / headK(k) + 552})`);
}
// a floating tag at headTop() (what scenes hang over a character)
function tagMark(key, pose, txt, col = '#3BD16F') {
  const h = CAST.headTop(key, pose);
  const w = Math.max(90, txt.length * 13 + 30);
  return S.path(`M${h.x} ${h.y} L${h.x} ${h.y - 26}`, { stroke: col, 'stroke-width': 3, 'stroke-dasharray': '5 4' }) + S.circle(h.x, h.y, 6, { fill: col }) +
    S.rect(h.x - w / 2, h.y - 66, w, 40, 10, { fill: '#14182A', opacity: 0.9, stroke: col, 'stroke-width': 3 }) + TF(txt, h.x, h.y - 38, 22, '#FFFFFF');
}
const dot = (p, col = '#FF3D6E') => S.circle(p[0], p[1], 9, { fill: col, stroke: '#FFFFFF', 'stroke-width': 3 });
// the stand-in creatures (no floor shadow when held)
const lamp = (k = 0.085) => (x, y, s) => BR.lampadina({ x, y, s: s * k, t: 1.1, shadow: false });
const scato = (dy = 36, face) => (x, y, s) => BR.scatolino({ x, y: y + dy * s, s, t: 1.1, shadow: false, ...(face ? { face } : {}) });

const W = 4800, H = 5640;
function sheet() {
  let o = `<defs><linearGradient id="thbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E8"/><stop offset="1" stop-color="#FCE6CF"/></linearGradient>
<linearGradient id="thnight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1A4A"/><stop offset="1" stop-color="#3A2A6A"/></linearGradient></defs>`;
  o += S.rect(0, 0, W, H, 0, { fill: 'url(#thbg)' });
  let grid = '';
  for (let x = 0; x < W; x += 80) grid += `M${x} 0 L${x} ${H} `;
  for (let y = 0; y < H; y += 80) grid += `M0 ${y} L${W} ${y} `;
  o += S.path(grid, { stroke: '#F4DCC0', 'stroke-width': 2 });
  o += T('THE THIEVES — SNEAK + BRUTE', W / 2, 96, 80) + TF('the Scatolino short · R6 cut-out rig · same line weight, flat colours + vinyl volume · actor(\'sneak\' | \'brute\', t, pose) lip-syncs SNEAK / BRUTE', W / 2, 150, 32, '#8A5A6A');

  // ---------------------------------------------------------------- (a) lineup at the same scale
  const G = 1450, s = 0.86;
  o += section('A · LINEUP (same s 0.86 · green tags = headTop())', 80, 250);
  o += S.rect(0, G, W, 140, 0, { fill: '#F2D2AE' }) + S.path(`M0 ${G} L${W} ${G}`, { stroke: '#E0B88C', 'stroke-width': 5 });
  const row = [
    ['you', 520, { face: 'happy' }, 'YOU (hero)', '951 @ s 1 · size 1'],
    ['chase', 1100, { face: 'smug' }, 'Chase', '1035 · size 1.02'],
    ['sneak', 1700, { face: 'neutral' }, 'Sneak', `${CAST.HEAD_TOP.sneak} · size ${sizeOf('sneak')} (0.94 × hero)`],
    ['sneak', 2240, { face: 'happy', hood: false }, "Sneak { hood: false }", `${CAST.HEAD_TOP.sneakNoHood} · messy mop`],
    ['brute', 3020, { face: 'neutral', sack: false }, 'Brute', `${CAST.HEAD_TOP.brute} · size ${sizeOf('brute')} (1.39 × hero)`],
    ['brute', 4060, { face: 'happy' }, "Brute (sack: 'shoulder')", 'the default'],
  ];
  for (const [k, x, pose, name, sub] of row) {
    const p = { x, y: G, s, t: 0.8, ...pose };
    o += draw[k](p) + tagMark(k, p, `${Math.round(CAST.HEAD_TOP[k === 'sneak' && pose.hood === false ? 'sneakNoHood' : k] * s)} px`);
    o += T(name, x, G + 64, 40) + TF(sub, x, G + 104, 24, '#7A5A6A');
  }

  // ---------------------------------------------------------------- (b) expressions + lip-sync
  const Y1 = 1640;
  o += section('B · EXPRESSIONS (10 each) + LIP-SYNC MOUTHS (visemes X A B C D E F G H, auto from the voice)', 80, Y1);
  const faces = ['neutral', 'happy', 'talkHappy', 'smug', 'sneaky', 'shocked', 'scared', 'sad', 'joy', 'deadpan'];
  const vis = ['X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const CW = 246, RH = 330;
  [['sneak', 'Sneak'], ['brute', 'Brute']].forEach(([k, nm], r) => {
    const y = Y1 + 40 + r * (RH + 20);
    o += T(nm, 90, y + RH / 2, 40);
    faces.forEach((fc, i) => {
      const x = 170 + i * CW;
      o += card(x + 6, y, CW - 12, RH) + crop(bust(k, { face: fc, sack: false, turn: i % 3 === 1 ? 0.15 : 0 }, x + CW / 2, y + 26, 0.4), x + 6, y, CW - 12, RH) + pill(fc, x + CW / 2, y + RH - 20, 200);
    });
    const x0 = 170 + 10 * CW + 30;
    o += S.rect(x0 - 10, y - 6, vis.length * 168 + 20, RH + 12, 22, { fill: '#2A1640', opacity: 0.08 });
    vis.forEach((v, i) => {
      const x = x0 + i * 168;
      o += card(x + 4, y, 160, RH, '#FFFFFF', 0.75, '#C9A8E8') + crop(bust(k, { face: { name: 'talkHappy', mouth: v }, sack: false }, x + 84, y + 40, 0.3), x + 4, y, 160, RH) + pill(v, x + 84, y + RH - 20, 60);
    });
  });

  // ---------------------------------------------------------------- (c) turnarounds
  const Y2 = 2420, G2 = 3200;
  o += section('C · TURNAROUND (front · turn 0.6 · turn −0.6 · side · side flip · back)', 80, Y2);
  o += S.rect(0, G2, W, 90, 0, { fill: '#F2D2AE' });
  const views = [{}, { turn: 0.6 }, { turn: -0.6 }, { view: 'side' }, { view: 'side', flip: true }, { view: 'back' }];
  const lbl = ['front', 'turn 0.6', 'turn −0.6', 'side', 'side flip', 'back'];
  views.forEach((v, i) => { o += draw.sneak({ x: 200 + i * 300, y: G2, s: 0.66, t: 1, face: i === 3 || i === 4 ? 'talkHappy' : 'neutral', ...v }) + TF(lbl[i], 200 + i * 300, G2 + 60, 24, '#7A5A6A'); });
  views.forEach((v, i) => { o += draw.brute({ x: 2130 + i * 440, y: G2, s: 0.5, t: 1, sack: false, face: 'neutral', ...v }) + TF(lbl[i], 2130 + i * 440, G2 + 60, 24, '#7A5A6A'); });

  // ---------------------------------------------------------------- (d) options: Sneak
  const Y3 = 3350, G3 = 4320;
  o += section('D · OPTIONS — SNEAK   (red dots = anchor(\'sneak\', pose, \'carry\' | \'torch\' | \'handL\' | \'handR\'))', 80, Y3);
  o += S.rect(40, Y3 + 30, W - 80, G3 - Y3 + 80, 30, { fill: 'url(#thnight)' });
  const sn = [
    [{ flashlight: 1, face: 'sneaky' }, 'flashlight: 1', ['torch']],
    [{ flashlight: 0.4, view: 'side', face: 'smug' }, 'flashlight: 0.4 · side', ['torch']],
    [{ carry: lamp(), face: 'smug' }, 'carry: lampadina (hug)', ['carry']],
    [{ carry: lamp(), carryHold: 'arm', flashlight: 1, face: 'talkHappy' }, "carryHold: 'arm' + torch", ['carry', 'torch']],
    [{ carry: lamp(), view: 'side', face: 'joy' }, 'carry · side', ['carry']],
    [{ sack: true, face: 'neutral', turn: 0.3 }, 'sack: true', ['handL', 'handR']],
    [{ sack: 'full', view: 'side', face: 'smug' }, "sack: 'full' · side", []],
    [{ sack: 'full', view: 'back' }, "sack: 'full' · back", []],
    [{ hood: false, face: 'joy', sack: true }, 'hood: false', []],
    [{ hood: false, view: 'side', face: 'talkHappy' }, 'hood: false · side', []],
    [{ tiptoe: true, face: 'sneaky' }, 'tiptoe: true', []],
    [{ ...CAST.sneakWalk(0.6), face: 'sneaky' }, 'sneakWalk(0.6)', []],
    [{ ...CAST.sneakWalk(2.2), flashlight: 1, face: 'sneaky' }, 'sneakWalk(2.2) + torch', ['torch']],
    [{ view: 'side', ...A.run(1.2), face: 'joy', sack: 'full' }, 'acting.run · sack', []],
  ];
  let row3 = '';
  sn.forEach(([pose, name, anchors], i) => {
    const x = 210 + i * 315;
    const p = { x, y: G3, s: 0.6, t: 1.2, ...pose };
    row3 += draw.sneak(p);
    for (const a of anchors) row3 += dot(CAST.anchor('sneak', p, a), a === 'carry' ? '#3BD16F' : '#FF3D6E');
    row3 += TF(name, x, G3 + 52, 21, '#FFE0C8');
  });
  o += crop(row3, 40, Y3 + 30, W - 80, G3 - Y3 + 80);

  // ---------------------------------------------------------------- (d) options: Brute
  const Y4 = 4500, G4 = 5470;
  o += section("D · OPTIONS — BRUTE   (green dot = anchor('brute', pose, 'sackMouth') · red = 'handL' / 'handR')", 80, Y4);
  o += S.rect(40, Y4 + 30, W - 80, G4 - Y4 + 80, 30, { fill: '#FFFFFF', opacity: 0.45 });
  // the pedestal crate Scatolino sits on for the pat
  const crate = (x, y, w = 130, h = 120) => S.rect(x - w / 2, y - h, w, h, 10, { fill: '#C98A4E', stroke: '#151515', 'stroke-width': 6 }) + S.path(`M${x - w / 2 + 10} ${y - h + 34} L${x + w / 2 - 10} ${y - h + 34} M${x - w / 2 + 10} ${y - 34} L${x + w / 2 - 10} ${y - 34}`, { stroke: '#8E5A2A', 'stroke-width': 5 });
  const br = [
    [{ face: 'neutral' }, "sack: 'shoulder' (default)", ['sackMouth', 'handL']],
    [{ view: 'side', face: 'happy' }, "'shoulder' · side", []],
    [{ view: 'back' }, "'shoulder' · back", []],
    [{ sack: 'open', occupant: scato(40), wiggle: 1, face: 'shocked' }, "'open' + occupant + wiggle", ['sackMouth']],
    [{ sack: 'open', occupant: scato(40), view: 'side', face: { name: 'confused', fx: [] } }, "'open' · side", ['sackMouth']],
    [{ sack: 'held', face: 'deadpan' }, "sack: 'held'", ['handR']],
    [{ sack: 'held', view: 'side', flip: true, occupant: scato(10), wiggle: 0.6, face: 'confused' }, "'held' + occupant · flip", ['sackMouth']],
    [{ sack: false, view: 'side', lean: -26, bodyY: 40, armL: 64, bendL: 34, face: { name: 'happy', eyes: { look: [-0.4, 0.6] } } }, 'pat: sack false, lean −26, armL 64', ['handL'], true],
    [{ wiggle: 1, occupant: scato(0, 'happy'), face: 'confused', turn: -0.4 }, "'shoulder' + occupant + wiggle", ['sackMouth']],
  ];
  br.forEach(([pose, name, anchors, pat], i) => {
    const x = 290 + i * 520;
    const p = { x, y: G4, s: 0.5, t: 1.6, ...pose };
    if (pat) {
      const h = CAST.anchor('brute', p, 'handL');
      o += crate(h[0] - 10, G4) + BR.scatolino({ x: h[0] - 10, y: G4 - 120, s: 0.5, t: 1.1, face: 'joy' });
    }
    o += draw.brute(p);
    for (const a of anchors) o += dot(CAST.anchor('brute', p, a), a === 'sackMouth' ? '#3BD16F' : '#FF3D6E');
    o += TF(name, x, G4 + 52, 22, '#7A5A6A');
  });
  return o;
}

// HEAD_TOP: render each key alone and read its bounding box (feet at 0, s 1, no shadow / props)
async function measure() {
  const r = await openRenderer(2400, 2400, { staticDefs: X.DEFS });
  const out = {};
  for (const [name, k, pose] of [['sneak', 'sneak', {}], ['sneakNoHood', 'sneak', { hood: false }], ['brute', 'brute', { sack: false }]]) {
    S.resetIds();
    const svg = draw[k]({ x: 1200, y: 2300, s: 1, shadow: false, face: 'neutral', ...pose });
    await r.page.evaluate((s) => { document.getElementById('root').innerHTML = `<g id="m">${s}</g>`; }, ST.DEFS + svg);
    const bb = await r.page.evaluate(() => { const b = document.getElementById('m').getBBox(); return { y: b.y }; });
    out[name] = Math.round(2300 - bb.y);
  }
  await r.close();
  console.log(JSON.stringify(out));
}
// perf: 6 copies per 1920×1080 JPEG frame, median of 4 runs
async function perf() {
  const r = await openRenderer(1920, 1080, { staticDefs: X.DEFS });
  const bgr = S.rect(0, 0, 1920, 1080, 0, { fill: '#DDE' });
  const time = async (svg) => { const ts = []; for (let i = 0; i < 4; i++) { const t0 = Date.now(); await r.render(svg, 'jpeg'); ts.push(Date.now() - t0); } ts.sort((a, b) => a - b); return ts[1]; };
  const base = await time(ST.DEFS + bgr);
  const rows = [];
  const cases = [['sneak', {}], ['sneak', { flashlight: 1, sack: 'full' }], ['sneak', { carry: lamp() }], ['brute', { sack: false }], ['brute', {}], ['brute', { sack: 'open', wiggle: 1, occupant: scato(40) }]];
  for (const [k, extra] of cases) {
    let six = ST.DEFS + bgr;
    for (let i = 0; i < 6; i++) six += draw[k]({ x: 200 + i * 300, y: 1000, s: 0.5, face: 'talkHappy', t: 0.4, ...extra });
    const a = (await time(six) - base) / 6;
    const j0 = Date.now(); for (let i = 0; i < 20; i++) { S.resetIds(); draw[k]({ s: 0.5, face: 'talkHappy', t: 0.4, ...extra }); } const js = (Date.now() - j0) / 20;
    const cy = 300 + 1.8 * sizeOf(k) * 900;
    const big = await time(ST.DEFS + bgr + draw[k]({ x: 960, y: cy, s: 1.8, face: 'talkHappy', ...extra })) - base;
    const bigNV = await time(ST.DEFS + bgr + draw[k]({ x: 960, y: cy, s: 1.8, face: 'talkHappy', volume: false, ...extra })) - base;
    rows.push(`${(k + ' ' + JSON.stringify(Object.keys(extra))).padEnd(36)} s0.5: ${a.toFixed(1)} ms (js ${js.toFixed(1)})   close-up s1.8: ${big} ms, volume:false ${bigNV} ms`);
  }
  await r.close();
  console.log(rows.join('\n'));
}

async function main() {
  if (process.argv[2] === 'measure') return measure();
  if (process.argv[2] === 'perf') return perf();
  fs.mkdirSync(OUT, { recursive: true });
  const r = await openRenderer(W, H, { staticDefs: X.DEFS });
  S.resetIds();
  const t0 = Date.now();
  const file = path.join(OUT, 'thieves.png');
  fs.writeFileSync(file, await r.render(ST.DEFS + sheet()));
  await r.close();
  console.log('wrote', file, `${Date.now() - t0} ms`);
}
main().catch((e) => { console.error(e); process.exit(1); });
