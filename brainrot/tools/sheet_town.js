// Contact sheet of the TOWN + SCHOOL sets (scenes/sets_town.js) -> concept/sets_town.png
// Usage:
//   node tools/sheet_town.js                      all tiles -> concept/sets_town.png (3 columns, 640x360 tiles)
//   node tools/sheet_town.js --only street,caf    just those tiles (by key prefix)
//   node tools/sheet_town.js --full DIR           also write every tile as a full 1920x1080 PNG into DIR
//   node tools/sheet_town.js --noref              no hero on the stand lines (default: YOU at the recommended s on each)
//   node tools/sheet_town.js --out FILE --t 2.3   output file / time
// Prints per-tile element count, JS build ms and browser render ms (minus an empty-frame baseline), set only (no hero).
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const S = require('../rig/svg');
const { openRenderer } = require('./render');
const X = require('../scenes/sets_town');
const K = require('../scenes/kit');

const args = process.argv.slice(2);
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = arg('--only') ? arg('--only').split(',') : null;
const FULL = arg('--full');
let REF = !args.includes('--noref');
const OUT = arg('--out') || path.join(__dirname, '..', 'concept', 'sets_town.png');
const T0 = Number(arg('--t') || 2.3);

// the hero (YOU) for scale, via the kit's actor
const you = (p, pose = {}) => (REF && p ? K.actor('you', T0, { x: p.x, y: p.y, s: p.s ?? 0.5, ...pose }) : '');
const line = (y, col = '#FF2E63') => (REF ? `<path d="M-6000 ${y} L9000 ${y}" stroke="${col}" stroke-width="3" stroke-dasharray="14 10" opacity="0.8"/>` : '');
const box = (r, col = '#FF2E63') => (REF ? `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="12 8"/>` : '');
const mark = (p, txt = '', col = '#FF2E63') => (REF ? `<circle cx="${p.x}" cy="${p.y}" r="10" fill="${col}" stroke="#fff" stroke-width="3"/>` + (txt ? `<text x="${p.x}" y="${p.y - 18}" font-family="Fredoka" font-weight="700" font-size="26" fill="${col}" text-anchor="middle" stroke="#fff" stroke-width="5" paint-order="stroke">${txt}</text>` : '') : '');
const pathLine = (pts, col = '#FF2E63') => (REF ? `<path d="M${pts.map((p) => `${p.x} ${p.y}`).join(' L')}" fill="none" stroke="${col}" stroke-width="${8}" stroke-dasharray="20 12" opacity="0.85"/>` : '');
const quad4 = (svgs) => svgs.map((v, i) => `<svg x="${(i % 2) * 960}" y="${Math.floor(i / 2) * 540}" width="960" height="540" viewBox="0 0 1920 1080">${v}</svg>`).join('') + '<path d="M960 0 V1080 M0 540 H1920" stroke="#000" stroke-width="6"/>';
const SP = X.SPOTS;

const TILES = [];
const tile = (key, label, fn) => TILES.push([key, label, fn]);
// ---------------------------------------------------------------- street
{
  const St = SP.street, C = St.cams;
  tile('street_day', 'street · day · wide · lines back/main + Grubb gate', (t) => X.street.compose(t, C.wide, {}, { yard: '', back: you(St.grubb.gate, { face: 'angry' }) + line(St.lines.back.y), after: you({ x: 620, y: St.lines.main.y }) + line(St.lines.main.y) }));
  tile('street_night', 'street · night · lamps 1 · wide', (t) => X.street.compose(t, C.wide, { time: 'night' }, { after: you({ x: 760, y: 980 }, { pajamas: true, face: 'scared' }) }));
  tile('street_eve', 'street · evening · belt (beltPath) · cams.belt', (t) => X.street.compose(t, C.belt, { time: 'evening', belt: true }, { road: pathLine(St.beltPath), after: you({ x: 1400, y: 980 }) }));
  tile('street_dark', 'street · night · lamps 0 windows 0 (snail blackout)', (t) => X.street.compose(t, C.wide, { time: 'night', lamps: 0, windows: 0 }, { after: you({ x: 900, y: 980 }, { pajamas: true, face: 'shocked' }) }));
  tile('street_van', 'street · cams.van · vanEaten 0 / 1 · rex spots', (t) => quad4([X.street.compose(t, C.van, {}, { road: mark(St.van.rexBehind, 'rexBehind'), after: mark(St.van.rexFront, 'rexFront') + mark(St.van.window, 'window') }), X.street.compose(t, C.van, { time: 'night', vanEaten: 1 }, {}), X.street.compose(t, C.shopTV, { time: 'night' }, { after: box(St.shopTV) }), X.street.compose(t, C.shop, { time: 'day' }, { back: you(St.shop.door) })]));
  tile('street_pet', 'street · petunias full / eaten / parmesan / regrown', (t) => quad4(['full', 'eaten', 'parmesan', 'regrown'].map((p) => X.street.compose(t, C.petunias, { petunias: p, parmesan: p === 'parmesan' ? 1 : 0 }, { back: you(St.grubb.gate, { face: 'angry' }) }))));
  tile('street_coins', 'street · coins .25 / .55 / .85 / 1 (gutters → ankle → river)', (t) => quad4([0.25, 0.55, 0.85, 1].map((c) => X.street.compose(t, C.wide, { coins: c, time: c > 0.8 ? 'night' : 'day' }, { after: you({ x: 900, y: 980 }) + (c > 0.4 ? X.coinFeet(900, 980, 0.5) : '') }))));
  tile('street_river', 'street · night · coins 1 · chaos 1 · parmesan .6 · floatAt + cams.river', (t) => X.street.compose(t, C.river, { time: 'night', coins: 1, chaos: 1, parmesan: 0.6 }, { road: [0.1, 0.6].map((l, i) => { const p = X.street.floatAt(t, 1000 + i * 600, l, 0); return X.car(p.x, p.y + 50, p.s * 2.3, i ? '#4F86F7' : '#FFC93C', X.painter('night'), { rot: p.rot, night: true }) + X.riverLip(p.x, p.y, 520 * p.s * 2.3, t, 0.1); }).join(''), after: you({ x: 1500, y: 990 }, { pajamas: true, face: 'shocked' }) + X.coinFeet(1500, 990, 0.5, 2, 0.28) }));
  tile('street_long', 'street · cams.long (zoom .6) · crowd 1 · chaos .6', (t) => X.street.compose(t, C.long, { crowd: 1, chaos: 0.6 }, { after: you({ x: 1000, y: 980 }) }));
  tile('street_wires', 'street · night · cams.wires (wireY marks) · corner', (t) => quad4([X.street.compose(t, C.wires, { time: 'night' }, { back: [0, 1, 2].map((i) => [900, 1300, 1700].map((x) => mark({ x, y: St.wireY(i, x) })).join('')).join('') }), X.street(t, C.corner, { time: 'day', crowd: 0.8 }), X.street.compose(t, C.heroHouse, { time: 'night', belt: true }, { back: mark(St.heroHouse.window, 'window') }), X.street.compose(t, C.window, { time: 'night', belt: true }, {})]));
}

// ---------------------------------------------------------------- town square + skyline
{
  const Q = SP.townSquare, C = Q.cams;
  tile('town_night', 'townSquare · night · crowd .6 · back/main lines · dome perch', (t) => X.townSquare.compose(t, C.wide, {}, { back: you({ x: 1500, y: Q.lines.back.y, s: Q.lines.back.s }) + line(Q.lines.back.y), after: you({ x: 640, y: 960 }, { face: 'shocked' }) + line(960) + mark(Q.dome.perch, 'dome') + mark(Q.fountain.top, 'fountain') }));
  tile('town_day', 'townSquare · day · crowd 1 · look up · cams.establish', (t) => X.townSquare.compose(t, C.establish, { time: 'day', crowd: 1, look: 'up' }, { after: you({ x: 700, y: 960 }) }));
  tile('town_chaos', 'townSquare · night · coins 1 · parmesan 1 · look up · cams.dragon (zoom .55)', (t) => X.townSquare.compose(t, C.dragon, { coins: 1, parmesan: 1, crowd: 0.8, look: 'up' }, { after: you({ x: 1250, y: 980 }, { pajamas: true, face: 'scared' }) + X.coinFeet(1250, 980, 0.5, 3, 0.15) + mark(Q.dome.perch, 'perch') }));
  tile('town_quad', 'townSquare · evening coins .5 / dome / clock / power (k .35)', (t) => quad4([X.townSquare.compose(t, C.fountain, { time: 'evening', coins: 0.5 }, { after: you({ x: 1300, y: 990 }) }), X.townSquare(t, C.dome, { parmesan: 0.6 }), X.townSquare(t, C.clock, { time: 'day', clock: '11:59' }), X.townSquare.compose(t, C.power, { lights: X.blink(t) }, '') + `<g transform="${X.camTf(C.power, Q.power.k)}">${mark(Q.power, 'power')}</g>`]));
  const K_ = SP.skyline, KC = K_.cams;
  tile('sky_night', 'skyline · night · roof (hero s .5 on the ridge) · moon clip', (t) => X.skyline.compose(t, KC.wide, {}, { after: you(K_.roof, { pajamas: true, face: 'nervous' }) + line(K_.roof.y) }) + `<g transform="${X.camTf(KC.wide, K_.moon.k)}"><g clip-path="url(#${K_.moon.clip})"><path d="M900 380 q200 -160 420 -40 q160 -120 360 20 l-80 60 q-150 -60 -280 40 q-200 -100 -420 -80 Z" fill="#141A38" opacity="0.9"/></g></g>`);
  tile('sky_blink', 'skyline · lights: blink(t) wave · parmesan .7 · coins .6', (t) => X.skyline.compose(t, KC.wide, { lights: X.blink(t), parmesan: 0.7, coins: 0.6 }, { after: you(K_.roof, { pajamas: true }) }));
  tile('sky_quad', 'skyline · cams.moon / power (snail spot) / hero / evening city', (t) => quad4([X.skyline(t, KC.moon, {}), X.skyline(t, KC.power, { lights: X.blink(t, { mode: 'flash' }) }) + `<g transform="${X.camTf(KC.power, K_.power.k)}">${mark(K_.power, 'power')}</g>`, X.skyline.compose(t, KC.hero, {}, { after: you(K_.roof, { pajamas: true, face: 'nervous' }) }), X.skyline(t, KC.city, { time: 'evening' })]));
}

// ---------------------------------------------------------------- school hall + rooms
{
  const H = SP.schoolHall, C = H.cams;
  tile('hall_wide', 'schoolHall · crowd .8 · lines back/main · Mia at her locker', (t) => X.schoolHall.compose(t, C.wide, { crowd: 0.8 }, { back: you(H.miaLocker.mia, { face: 'deadpan' }) + line(H.lines.back.y), after: you({ x: 1200, y: 960 }) + line(960) }));
  tile('hall_locker', 'schoolHall · lockerOpen .4 / 1 · cams.locker / keychains', (t) => quad4([X.schoolHall.compose(t, C.mia, { lockerOpen: 0.4 }, { back: you(H.miaLocker.mia) }), X.schoolHall(t, C.locker, { lockerOpen: 1 }), X.schoolHall(t, C.keychains, { lockerOpen: 1 }), X.schoolHall.compose(t, C.mia, { lockerOpen: 1, crowd: 0.5 }, { back: you(H.miaLocker.mia, { face: 'nervous' }) })]));
  tile('hall_coins', 'schoolHall · coins 1 · crowd 1 · cams.long', (t) => X.schoolHall.compose(t, C.long, { coins: 1, crowd: 1 }, { after: you({ x: 900, y: 960 }) }));
  tile('hall_quad', 'schoolHall · club poster / trophy / cafeteria doors / window', (t) => quad4([X.schoolHall(t, C.club, {}), X.schoolHall(t, C.trophy, { crowd: 0.5 }), X.schoolHall.compose(t, C.cafDoors, { crowd: 0.6 }, { after: you({ x: 3700, y: 960 }) }), X.schoolHall.compose(t, C.window, {}, { back: H.bench.seats.map((p) => you(p, { bodyY: 150 })).join('') })]));
  const F = SP.cafeteria, FC = F.cams, sit = F.seatPose;
  tile('caf_wide', 'cafeteria · crowd .8 · hero + Mia (table C) · Chase opposite (back) · chaseFar', (t) => X.cafeteria.compose(t, {}, ['', '', you(F.hero, { ...sit, face: 'happy' }) + you(F.mia, { ...sit, face: 'deadpan' }), you(F.chaseOpp, { ...F.chaseOpp.pose, view: 'back' })], you(F.chaseFar, { face: 'smug' }), FC.wide));
  tile('caf_chant', 'cafeteria · stand 1 · chant 1 · pizza 1 (W! W! W!)', (t) => X.cafeteria.compose(t, { stand: 1, chant: 1, pizza: 1, hatches: 1 }, ['', '', you(F.heroStand, { face: 'excited', armL: 160, armR: 160 }) + you(F.mia, { ...sit, face: 'deadpan' })], F.ceiling.hatches.map((h) => mark(h, 'hatch')).join(''), FC.wide));
  tile('caf_spot', 'cafeteria · spotlight 1 · cams.table', (t) => X.cafeteria.compose(t, { spotlight: 1, crowd: 0.8 }, ['', '', you(F.hero, { ...sit, face: 'nervous' }) + you(F.mia, { ...sit, face: 'deadpan' }), you(F.chaseOpp, { ...F.chaseOpp.pose, view: 'back' })], '', FC.table));
  tile('caf_trade', 'cafeteria · view trade · chant 1 · spotlight .7 · card + window marks', (t) => X.cafeteria.compose(t, { view: 'trade', chant: 1, spotlight: 0.7 }, [you(F.trade.mia, { face: 'deadpan' }), you(F.trade.hero, { ...F.trade.hero.pose, view: 'side', flip: true, face: 'nervous' }) + you(F.trade.chase, { ...F.trade.chase.pose, view: 'side', face: 'smug' })], mark(F.trade.card, 'card') + mark(F.trade.window, 'trade window'), FC.trade));
  tile('caf_quad', 'cafeteria · lunch line / ceiling hatches open / trade calm / card', (t) => quad4([X.cafeteria.compose(t, { crowd: 0.5 }, '', F.lunchLine.map((p) => you(p, { view: 'side', flip: true })).join(''), FC.line), X.cafeteria(t, { hatches: 1, pizza: 1 }, FC.ceiling), X.cafeteria.compose(t, { view: 'trade', crowd: 0.6 }, ['', you(F.trade.hero, { ...F.trade.hero.pose, view: 'side', flip: true }) + you(F.trade.chase, { ...F.trade.chase.pose, view: 'side' })], '', FC.trade), X.cafeteria.compose(t, { view: 'trade' }, '', mark(F.trade.card, 'card'), FC.card)]));
  const G_ = SP.chaseHouse, GC = G_.cams;
  tile('chase_night', 'chaseHouse · night · cage (inside spot) · shelves · Chase', (t) => X.chaseHouse.compose(t, {}, [mark(G_.cage.inside, 'inside') + G_.shelf.map((p) => mark(p)).join('')], you(G_.chase, { face: 'smug' }) + line(1000), GC.wide));
  tile('chase_quad', 'chaseHouse · escaped / cams.cage / window night / day', (t) => quad4([X.chaseHouse.compose(t, { escaped: true }, [''], you(G_.chaseWindow, { view: 'side', flip: true, face: 'confused' }), GC.wide), X.chaseHouse(t, {}, GC.cage), X.chaseHouse(t, {}, GC.window), X.chaseHouse(t, { time: 'day' }, GC.window)]));
  const N = SP.newsStudio, NC = N.cams;
  tile('news', 'newsStudio · anchor spot behind the desk · screen rect', (t) => X.newsStudio.compose(t, {}, [you(N.anchor, { face: 'neutral' })], box(N.screen) + line(N.lowerThird.y0, '#FFE14D'), NC.wide));
  tile('news_alert', 'newsStudio · alert 1 · cams.anchor / screen', (t) => quad4([X.newsStudio.compose(t, { alert: 1 }, [you(N.anchor, { face: 'shocked' })], '', NC.wide), X.newsStudio.compose(t, { alert: 1 }, [you(N.anchor)], '', NC.anchor), X.newsStudio(t, { alert: 0.6 }, NC.screen), X.newsStudio(t, {}, NC.map)]));
}

(async () => {
  const tiles = TILES.filter(([k]) => !ONLY || ONLY.some((o) => k.startsWith(o)));
  const ST = require('../rig/style');
  const staticDefs = X.DEFS + ST.DEFS + (ST.FRAME_DEFS || '') + (require('../scenes/env').DEFS || '');
  const r = await openRenderer(1920, 1080, { staticDefs });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-town-'));
  if (FULL) fs.mkdirSync(FULL, { recursive: true });
  const timeIt = async (svg) => { const ts = []; for (let i = 0; i < 5; i++) { const b = Date.now(); await r.render(svg, 'jpeg'); ts.push(Date.now() - b); } return ts.sort((x, y) => x - y)[2]; };
  const base = await timeIt('<rect width="1920" height="1080" fill="#888"/>');
  const files = [];
  console.log('tile'.padEnd(16), 'elems'.padStart(6), 'js ms'.padStart(7), 'svg ms'.padStart(8), 'total'.padStart(7));
  for (const [key, label, fn] of tiles) {
    // timing: the set alone (no hero)
    const ref = REF; REF = false;
    S.resetIds();
    const a = Date.now();
    let bare = '';
    for (let i = 0; i < 3; i++) bare = fn(T0);
    const js = (Date.now() - a) / 3;
    const n = (bare.match(/<[a-zA-Z]/g) || []).length;
    const rt = Math.max(0, Math.round((await timeIt(bare)) - base));
    REF = ref;
    console.log(key.padEnd(16), String(n).padStart(6), js.toFixed(1).padStart(7), String(rt).padStart(8), (js + rt).toFixed(0).padStart(7));
    const svg = fn(T0);
    if (FULL) fs.writeFileSync(path.join(FULL, key + '.png'), await r.render(svg));
    const lab = `<rect x="0" y="0" width="1920" height="86" fill="#000" opacity="0.62"/><text x="24" y="62" font-family="Fredoka" font-weight="700" font-size="50" fill="#FFE14D">${label}</text>`;
    const p = path.join(tmp, `t${String(files.length).padStart(3, '0')}.png`);
    fs.writeFileSync(p, await r.render(svg + lab));
    files.push(p);
  }
  await r.close();
  const cols = Math.min(3, files.length), rows = Math.ceil(files.length / cols);
  const ff = ['-v', 'error', '-y'];
  for (const p of files) ff.push('-i', p);
  let fc = files.map((_, i) => `[${i}:v]scale=640:360[s${i}];`).join('');
  const pad = rows * cols - files.length;
  for (let i = 0; i < pad; i++) { ff.push('-f', 'lavfi', '-i', 'color=c=black:s=640x360'); fc += `[${files.length + i}:v]null[s${files.length + i}];`; }
  const n = rows * cols;
  if (n === 1) fc += '[s0]null';
  else fc += Array.from({ length: n }, (_, i) => `[s${i}]`).join('') + `xstack=inputs=${n}:layout=` + Array.from({ length: n }, (_, i) => `${(i % cols) * 640}_${Math.floor(i / cols) * 360}`).join('|');
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', [...ff, '-filter_complex', fc, '-frames:v', '1', OUT]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('wrote', OUT);
})().catch((e) => { console.error(e); process.exit(1); });
