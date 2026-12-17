// Contact sheet of the HOUSE sets (scenes/sets_house.js) -> concept/sets_house.png
// Usage:
//   node tools/sheet_house.js                         all tiles -> concept/sets_house.png (3 columns, 640x360 tiles)
//   node tools/sheet_house.js --only bedroom,kitchen  just those tiles (by key prefix)
//   node tools/sheet_house.js --full DIR              also write every tile as a full 1920x1080 PNG into DIR
//   node tools/sheet_house.js --noref                 no stand-ins / anchor marks
//   node tools/sheet_house.js --out FILE --t 2.3      output file / time
// Prints per tile: elements, JS build ms and browser render ms of the SET ALONE (all layers, no characters, minus an
// empty-frame baseline; median of 5) — the budget is < 90 ms build + render.
// Stand-ins: YOU is the real hero (scenes/kit actor('you'), s .5 on each FLOOR line). Lulu / Dad / Mia / Chase come from
// rig/cast.js when it already has them (draw.lulu / dad / mia / chase), otherwise from simple r6 look-alikes; brainrots
// from rig/brainrots.js when it exists, otherwise labelled boxes.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const S = require('../rig/svg');
const { openRenderer } = require('./render');

const args = process.argv.slice(2);
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = arg('--only') ? arg('--only').split(',') : null;
const FULL = arg('--full');
const REF = !args.includes('--noref');
const OUT = arg('--out') || path.join(__dirname, '..', 'concept', 'sets_house.png');
const T0 = Number(arg('--t') || 2.3);
const X = require('../scenes/sets_house');
const K = require('../scenes/kit');

// ---------------------------------------------------------------- stand-ins
const R6 = require('../rig/r6');
const look = (size, hair, col) => R6.makeDraw(R6.makeDesign({ size, hair, eyeStyle: 'dot', col }));
const FAM = {
  lulu: { size: 0.62, draw: look(0.62, 'buns', { hair: '#3A2418', hairShade: '#2A180E', hairHi: '#5A3A28', jacket: '#FFD23A', jacketLine: '#E0B020', shirt: '#FF8FB8', shirtShade: '#E070A0', pants: '#7A9AD8', pantsShade: '#5A7AB8' }) },
  dad: { size: 1.1, draw: look(1.1, 'none', { hair: '#6A3E22', jacket: '#C8453C', jacketLine: '#A8352C', shirt: '#F2E6D0', shirtShade: '#D8CCB4', pants: '#4A5A7A', pantsShade: '#3A4860' }) },
  mia: { size: 0.98, draw: look(0.98, 'buns', { hair: '#2A1A12', hairShade: '#1A0E08', hairHi: '#4A3020', jacket: '#7A5AD8', jacketLine: '#5A3AB8', shirt: '#FFFFFF', shirtShade: '#E8E8F0', pants: '#3A3A5A', pantsShade: '#2A2A44' }) },
  chase: { size: 1.0, draw: look(1.0, 'spiky', { hair: '#C8A040', jacket: '#3A6AD8', jacketLine: '#2A50B0', shirt: '#2A2A2A', shirtShade: '#1A1A1A', pants: '#5A5A6A', pantsShade: '#44444F' }) },
};
try {
  const CAST = require('../rig/cast');
  for (const k of Object.keys(FAM)) if (CAST.draw[k]) FAM[k] = { size: (CAST.D && CAST.D[k] && CAST.D[k].dims && CAST.D[k].dims.size) || FAM[k].size, draw: CAST.draw[k] };
} catch (e) { /* cast not ready: keep the look-alikes */ }
let BRR = null;
try { BRR = require('../rig/brainrots'); } catch (e) { BRR = null; }
const boxRot = (x, y, h, label, col = '#C9965A') => `<g transform="translate(${x} ${y})"><rect x="${-h * 0.5}" y="${-h}" width="${h}" height="${h}" rx="${h * 0.16}" fill="${col}" stroke="#151515" stroke-width="5"/><circle cx="${-h * 0.18}" cy="${-h * 0.6}" r="${h * 0.07}" fill="#151515"/><circle cx="${h * 0.18}" cy="${-h * 0.6}" r="${h * 0.07}" fill="#151515"/><text x="0" y="${-h - 12}" font-family="Fredoka" font-weight="700" font-size="${Math.max(18, h * 0.22)}" fill="#FFF" stroke="#151515" stroke-width="5" paint-order="stroke" text-anchor="middle">${label}</text></g>`;
let refOn = true;
const line = (y, col = '#FF2E63') => `<path d="M-400 ${y} L2400 ${y}" stroke="${col}" stroke-width="3" stroke-dasharray="14 10" opacity="0.8"/>`;
const hero = (p) => K.actor('you', T0, { shade: true, shadow: true, ...p });
const ref = (x, y, s = 0.5, pose = {}) => (REF && refOn ? hero({ x, y, s, ...pose }) + line(y) : '');
const refOnly = (x, y, s = 0.5, pose = {}) => (REF && refOn ? hero({ x, y, s, ...pose }) : '');
const mark = (x, y, col = '#FF2E63') => (REF && refOn ? `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${col}" stroke-width="4"/><path d="M${x - 16} ${y} h32 M${x} ${y - 16} v32" stroke="${col}" stroke-width="3"/>` : '');
const tag = (a, txt, col = '#3DE8FF') => (REF && refOn ? mark(a.x, a.y, col) + `<g transform="translate(${a.x} ${a.y - 34})"><rect x="${-txt.length * 8 - 14}" y="-28" width="${txt.length * 16 + 28}" height="40" rx="12" fill="#0E1A2E" opacity="0.85" stroke="${col}" stroke-width="3"/><text x="0" y="0" font-family="Fredoka" font-weight="700" font-size="24" fill="#FFFFFF" text-anchor="middle">${txt}</text></g>` : '');
const box = (b, col = '#3DFF9A') => (REF && refOn ? `<rect x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" height="${b.y1 - b.y0}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="16 10"/>` : '');
const beltPath = (pts, col = '#FFE14D') => (REF && refOn && pts ? `<path d="M${pts.map((p) => `${p.x} ${p.y}`).join(' L')}" fill="none" stroke="${col}" stroke-width="10" stroke-dasharray="4 18" stroke-linecap="round" opacity="0.95"/>` + pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${(p.w || 60) / 8}" fill="none" stroke="${col}" stroke-width="4"/>`).join('') : '');
const sit = (who, spot, pose = {}) => {
  if (!(REF && refOn)) return '';
  const p = X.seatPose(spot, who === 'you' ? 1 : FAM[who].size, { shade: true, shadow: false, ...pose });
  return who === 'you' ? hero(p) : FAM[who].draw(p);
};
const stand = (who, x, y, s, pose = {}) => (REF && refOn ? (who === 'you' ? hero : FAM[who].draw)({ x, y, s, shade: true, shadow: true, ...pose }) : '');
const rot = (x, y, h, label, col) => (REF && refOn ? boxRot(x, y, h, label, col) : '');
// room set with things drawn between the layers: seated = behind the front furniture, after = standing on the floor
const L = (fn, t, o, seated = '', after = '') => { const l = fn.layers(t, o); return (l.bg || '') + (l.mid || '') + seated + (l.front || '') + after + (l.coins || '') + (l.fg || '') + (l.light || ''); };
const LC = (fn, t, cam, o, between = '', after = '') => { const l = fn.layers(t, cam, o); return l.bg + (l.back || '') + l.mid + between + l.fg + l.light + after; };
const quad4 = (svgs) => svgs.map((v, i) => `<svg x="${(i % 2) * 960}" y="${Math.floor(i / 2) * 540}" width="960" height="540" viewBox="0 0 1920 1080">${v}</svg>`).join('') + '<path d="M960 0 V1080 M0 540 H1920" stroke="#000" stroke-width="6"/>';
const camG = (cam, svg) => `<g transform="${X.camTf(cam, 1)}">${svg}</g>`;
const demoScreen = (label, bgc = '#2E6FD8') => (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${bgc}"/><rect x="${-w * 0.36}" y="${-h * 0.3}" width="${w * 0.72}" height="${h * 0.6}" rx="14" fill="#E9EDF3" stroke="#151515" stroke-width="5"/><text x="0" y="${h * 0.06}" font-family="Lilita One" font-size="${w * 0.08}" fill="#2A3140" text-anchor="middle">${label}</text><rect x="${-w * 0.16}" y="${h * 0.12}" width="${w * 0.32}" height="${h * 0.12}" rx="8" fill="#FF3D6E" stroke="#151515" stroke-width="4"/>`;
const SP = X.SPOTS, FL = X.FLOOR;

// ---------------------------------------------------------------- tiles
const BS = SP.bedroom || {};
const inChair = (p = {}) => (BS.chair ? sit('you', BS.chair, { headset: true, ...p }) : '');
const TILES = [];
const tile = (key, label, fn) => TILES.push([key, label, fn]);
if (X.bedroom) {
  tile('bedroom', 'bedroom · evening (default): YOU at FLOOR 990, the title screen, lamp + party lights', (t) => L(X.bedroom, t, {}, '', ref(1060, FL.bedroom, 0.5, { face: 'happy', armR: 40 })));
  tile('bedroom_night', 'bedroom · night: YOU in the chair (back), glow, Lucky Hour screen; belt path + window/monitor spots', (t) => L(X.bedroom, t, { time: 'night' }, inChair(), beltPath(BS.beltPath) + box(BS.monitorBox || { x0: 0, y0: 0, x1: 0, y1: 0 }) + box(BS.windowBox || { x0: 0, y0: 0, x1: 0, y1: 0 }, '#FFB13B')));
  tile('bedroom_midnight', 'bedroom · night, flicker 1, win 1, drawer 1, coins .12 (scattered) — the belt night', (t) => L(X.bedroom, t, { time: 'night', flicker: 1, win: 1, drawer: 1, coins: 0.12 }, '', ref(1040, FL.bedroom, 0.5, { pajamas: true, face: 'amazed' }) + rot(1180, 860, 70, 'scatolino') + mark(BS.sockDrawer && BS.sockDrawer.inside.x, BS.sockDrawer && BS.sockDrawer.inside.y)));
  tile('bedroom_morning', 'bedroom · morning, coins 1 (knee-deep): YOU + a brainrot stand IN the coins', (t) => L(X.bedroom, t, { time: 'morning', coins: 1, win: 1 }, '', ref(960, FL.bedroom, 0.5, { pajamas: true, face: 'shocked', armL: 60, armR: 60 }) + rot(1400, 990, 150, 'pancake', '#F2B45A')));
  tile('bedroom_luxury', 'bedroom · day, luxury 1: the giant TV, the throne, the HOT TUB (YOU in it)', (t) => L(X.bedroom, t, { time: 'day', luxury: 1, chair: 'front' }, (BS.hotTub ? sit('you', BS.hotTub, { face: 'joy', armL: 100, armR: 100 }) : '') + (BS.chairFront ? sit('chase', BS.chairFront, { face: 'smug' }) : ''), ''));
  tile('bedroom_defense', 'bedroom · night, defense 1 + alarm: cans, padlock, siren, window lasers, camera', (t) => L(X.bedroom, t, { time: 'night', defense: 1, alarm: 1 }, inChair({ face: 'nervous' }), ref(1300, FL.bedroom, 0.5, { pajamas: true, face: 'determined' })));
  tile('bedroom_buried', 'bedroom · night (storm), buried 1, dig .8, roofHole 1: the keyboard spot + diggers', (t) => L(X.bedroom, t, { time: 'night', buried: 1, dig: 0.8, roofHole: 1, coins: 0.7, win: 1, alert: 0.4 }, '', mark(BS.keyboard && BS.keyboard.x, BS.keyboard && BS.keyboard.y, '#3DFF9A') + stand('dad', 1500, FL.bedroom, 0.5, { face: 'determined', armL: 120, armR: 60 }) + ref(500, FL.bedroom, 0.5, { pajamas: true, face: 'determined', armR: 120 })));
  tile('bedroom_quad', 'bedroom · empty (SC10 end, night) / door open: Lulu / SC12 Dad at the PC, unplugged / roofHole .5 evening', (t) => quad4([
    L(X.bedroom, t, { time: 'night', empty: true }),
    camG({ x: -320 }, L(X.bedroom, t, { time: 'night', door: 1, defense: 0.6 }, inChair(), BS.door ? stand('lulu', BS.door.stand.x, BS.door.stand.y, BS.door.stand.s, { face: 'sad' }) : '')),
    L(X.bedroom, t, { time: 'evening', plug: false, glow: 1 }, BS.chair ? sit('dad', BS.chairFront || BS.chair, { face: 'happy' }) : '', ref(400, FL.bedroom, 0.5, { face: 'scream', armL: 150, armR: 150 }) + mark(BS.plug && BS.plug.x, BS.plug && BS.plug.y)),
    L(X.bedroom, t, { time: 'evening', roofHole: 0.5 }, '', ref(1000, FL.bedroom))]));
}
const LS = SP.luluRoom || {};
if (X.luluRoom) {
  tile('lulu', 'luluRoom · day, tea: Lulu + YOU (guest) + Scatolino at the tea party; the shoe box', (t) => L(X.luluRoom, t, { tea: true }, sit('lulu', LS.tea.lulu, { face: 'happy', armR: 70 }) + sit('you', LS.tea.guest, { face: 'happy', armL: 60 }) + rot(LS.tea.scatolino.x, LS.tea.scatolino.y, 60, 'scato') + rot(LS.shoebox.sleep.x, LS.shoebox.sleep.y, 40, ''), ref(1500, FL.luluRoom, 0.5, { face: 'joy' })));
  tile('lulu_night', 'luluRoom · night, empty (sad): Lulu on the bed, the empty shoe box, the night light', (t) => L(X.luluRoom, t, { time: 'night', empty: true }, sit('lulu', LS.bed.sit, { face: 'crying' }), ''));
  tile('lulu_quad', 'luluRoom · morning wiggle / evening door 1: YOU in the doorway / day no tea / night', (t) => quad4([
    L(X.luluRoom, t, { time: 'morning', wiggle: 1 }, rot(LS.shoebox.sleep.x, LS.shoebox.sleep.y, 40, ''), stand('lulu', 1350, FL.luluRoom, 0.5, { face: 'joy', armL: 150, armR: 150 })),
    L(X.luluRoom, t, { time: 'evening', door: 1, tea: true }, sit('lulu', LS.tea.lulu, { face: 'happy' }), refOnly(LS.door.stand.x, LS.door.stand.y, LS.door.stand.s, { face: 'happy', armR: 30 })),
    L(X.luluRoom, t, {}, '', ref(900, FL.luluRoom)),
    L(X.luluRoom, t, { time: 'night' }, '', '')]));
}
const KS = SP.kitchen || {};
if (X.kitchen) {
  tile('kitchen', 'kitchen · evening (default dinner = spaghetti): Dad peeks over YOUR shoulder, Lulu on the booster', (t) => L(X.kitchen, t, { time: 'evening' }, sit('you', KS.seats.you, { face: 'happy', armL: 40, armR: 40 }) + sit('lulu', KS.seats.lulu, { face: 'happy' }) + stand('dad', KS.overShoulder.x, KS.overShoulder.y, KS.overShoulder.s, { face: 'confused', turn: -0.3 }), ''));
  tile('kitchen_open', 'kitchen · morning, fridgeOpen 1 (breakfast): YOU at FLOOR, the rex spot', (t) => L(X.kitchen, t, { fridgeOpen: 1 }, sit('dad', KS.seats.dad, { face: 'happy' }), ref(900, FL.kitchen, 0.5, { face: 'amazed' }) + rot(KS.rex.x, KS.rex.y, 200, 'fridge-rex', '#E8F2F4')));
  tile('kitchen_quad', 'kitchen · fridge eaten / teethMarks (SC11) / night, coins .6 / day, meal false, pan to the back door', (t) => quad4([
    L(X.kitchen, t, { fridge: 'eaten' }, '', stand('dad', 1450, FL.kitchen, 0.5, { face: 'deadpan', armR: 60 })),
    L(X.kitchen, t, { fridge: 'teethMarks' }, sit('dad', KS.seats.dad, { face: 'sad' }), ''),
    L(X.kitchen, t, { time: 'night', coins: 0.6 }, '', ref(900, FL.kitchen, 0.5, { pajamas: true })),
    camG({ x: 600 }, L(X.kitchen, t, { time: 'day', meal: false }, '', ref(1900, FL.kitchen)))]));
}
const HS = SP.hallway || {};
if (X.hallway) {
  tile('hallway', 'hallway · night, lasers 1 + alarm: Dad stuck in the grid (between mid and front), YOU at your door', (t) => L(X.hallway, t, { lasers: 1, alarm: 1 }, stand('dad', HS.laserStuck.x, HS.laserStuck.y, HS.laserStuck.s, { face: 'shocked', armL: 130, armR: 50, legL: 30 }), ref(800, FL.hallway, 0.5, { pajamas: true, face: 'nervous' })));
  tile('hallway_morning', 'hallway · morning, heroDoor 1 + doorCoins .85 + coins .7: the avalanche mouth', (t) => L(X.hallway, t, { time: 'morning', heroDoor: 1, doorCoins: 0.85, coins: 0.7 }, '', stand('dad', 1100, FL.hallway, 0.5, { face: 'scream', armL: 150, armR: 150 }) + mark(HS.heroDoor.mouth.x, HS.heroDoor.mouth.y, '#FFE14D')));
  tile('hallway_quad', 'hallway · day / evening bathDoor 1 / stairs (railFront) / night heroDoor .6', (t) => quad4([
    L(X.hallway, t, { time: 'day' }, '', ref(1000, FL.hallway)),
    L(X.hallway, t, { time: 'evening', bathDoor: 1 }, '', stand('lulu', HS.luluDoor.stand.x - 400, FL.hallway, 0.5, { face: 'sad' })),
    L(X.hallway, t, { time: 'day', railFront: true }, '', refOnly(HS.stairs.step(2).x, HS.stairs.step(2).y, HS.stairs.step(2).s, { face: 'happy' })),
    L(X.hallway, t, { time: 'night', heroDoor: 0.6 }, '', '')]));
}
const FS = SP.frontDoor || {}, ES = SP.houseExterior || {};
const at = (cam, a, svg) => K.view(cam, svg, a.k ?? 1);
if (X.frontDoor) {
  tile('front', 'frontDoor · day: Chase (pizza) at the door, YOU opening it (door .8), the lock spot + mat', (t) => LC(X.frontDoor, t, {}, { door: 0.8, lockGlow: 1 }, (REF && refOn ? '' : '') + stand('chase', 560, FL.frontDoor, 0.5, { face: 'smug', armR: 80 }) + ref(1110, FL.frontDoor, 0.5, { face: 'angry' }) + box({ x0: FS.lock.x - FS.lock.w / 2, y0: FS.lock.y - FS.lock.h / 2, x1: FS.lock.x + FS.lock.w / 2, y1: FS.lock.y + FS.lock.h / 2 }, '#3DFF9A') + mark(FS.mat.x, FS.mat.y)));
  tile('front_quad', 'frontDoor · night wet: the mat cam (Scatolino knocks) / evening / street cam, trucks 3 / coins 1', (t) => quad4([
    LC(X.frontDoor, t, FS.cams.mat, { time: 'night', wet: true }, at(FS.cams.mat, FS.mat, rot(FS.mat.x + 60, FS.mat.y, 64, 'scato'))),
    LC(X.frontDoor, t, {}, { time: 'evening' }, ref(890, FL.frontDoor)),
    LC(X.frontDoor, t, FS.cams.street, { trucks: 3, time: 'morning' }, ''),
    LC(X.frontDoor, t, FS.cams.wide, { coins: 1, time: 'night' }, at(FS.cams.wide, { k: 1 }, ref(890, FL.frontDoor, 0.5, { pajamas: true })))]));
}
if (X.houseExterior) {
  tile('exterior', 'houseExterior · night (default): the screen-blue window, YOU on the roof ridge, Mia on the sidewalk', (t) => LC(X.houseExterior, t, {}, {}, refOnly(ES.roof.x, ES.roof.y, ES.roof.s, { pajamas: true, face: 'nervous' }) + stand('mia', 1460, FL.houseExterior, ES.s, { face: 'determined' }) + beltPath(ES.beltPath)));
  tile('exterior_storm', 'houseExterior · storm, roofHole 1, dragonCoil 1, coins 1 (SC08): the coil ellipse', (t) => LC(X.houseExterior, t, {}, { time: 'storm', roofHole: 1, dragonCoil: 1, coins: 1 }, (REF && refOn ? `<ellipse cx="${ES.coil.cx}" cy="${ES.coil.cy}" rx="${ES.coil.rx}" ry="${ES.coil.ry}" fill="none" stroke="#FFE14D" stroke-width="40" opacity="0.6"/>` : '') + refOnly(ES.roof.x, ES.roof.y, ES.roof.s, { pajamas: true, face: 'scared' })));
  tile('exterior_quad', 'houseExterior · day, trucks 3 / evening wide .6 / morning coins .5 / roof cam 3.2 (night)', (t) => quad4([
    LC(X.houseExterior, t, {}, { time: 'day', trucks: 3 }, ref(1300, FL.houseExterior, ES.s)),
    LC(X.houseExterior, t, ES.cams.wide, { time: 'evening' }, ''),
    LC(X.houseExterior, t, {}, { time: 'morning', coins: 0.5 }, ''),
    LC(X.houseExterior, t, ES.cams.roof, {}, at(ES.cams.roof, ES.roof, refOnly(ES.roof.x, ES.roof.y, ES.roof.s, { pajamas: true, face: 'nervous' })))]));
  tile('cams', 'camera tips · monitor fill 4 / the window from outside (windowFrame over luluRoom) / hero window cam 3 / keyboard', (t) => quad4([
    camG({ zoom: 4, x: SP.bedroom.monitor.cx - 960, y: SP.bedroom.monitor.cy - 540 }, L(X.bedroom, t, { time: 'night', screen: demoScreen('REBIRTH?') })),
    L(X.luluRoom, t, { time: 'night', empty: true }, sit('lulu', LS.bed.sit, { face: 'sad' }), '') + X.windowFrame(t, { which: 'lulu', cx: 1450, cy: 560, w: 760, h: 620 }),
    LC(X.houseExterior, t, ES.cams.window, { heroWindow: 'rainbow' }, ''),
    camG({ zoom: 3, x: SP.bedroom.keyboard.x - 960, y: SP.bedroom.keyboard.y - 600 }, L(X.bedroom, t, { time: 'night', buried: 1, dig: 1 }, rot(SP.bedroom.keyboard.x, SP.bedroom.keyboard.y, 60, 'scato')))]));
}
for (const [key, label, fn] of (X.__extraTiles || [])) tile(key, label, fn);

(async () => {
  const tiles = TILES.filter(([k]) => !ONLY || ONLY.some((o) => k.startsWith(o)));
  let EXD = '';
  for (const m of ['../rig/extras', '../rig/brainrots', '../scenes/brkit']) { try { EXD += require(m).DEFS || ''; } catch (e) { /* not there yet */ } }
  const r = await openRenderer(1920, 1080, { staticDefs: X.DEFS + require('../rig/style').DEFS + EXD });
  fs.mkdirSync('/tmp/bhouse', { recursive: true });
  const tmp = fs.mkdtempSync('/tmp/bhouse/sheet-');
  if (FULL) fs.mkdirSync(FULL, { recursive: true });
  const timeIt = async (svg) => { const ts = []; for (let i = 0; i < 5; i++) { const b = Date.now(); await r.render(svg, 'jpeg'); ts.push(Date.now() - b); } return ts.sort((x, y) => x - y)[2]; };
  const base = await timeIt('<rect width="1920" height="1080" fill="#888"/>');
  const files = [];
  console.log('tile'.padEnd(20), 'elems'.padStart(6), 'js ms'.padStart(7), 'svg ms'.padStart(8), 'total'.padStart(7));
  for (const [key, label, fn] of tiles) {
    let svg;
    try {
      refOn = false;
      const js = [];
      for (let i = 0; i < 3; i++) { S.resetIds(); const a = process.hrtime.bigint(); svg = fn(T0); js.push(Number(process.hrtime.bigint() - a) / 1e6); }
      js.sort((a, b) => a - b);
      const n = (svg.match(/<[a-zA-Z]/g) || []).length;
      const rt = Math.max(0, Math.round((await timeIt(svg)) - base));
      console.log(key.padEnd(20), String(n).padStart(6), js[1].toFixed(1).padStart(7), String(rt).padStart(8), String(Math.round(js[1] + rt)).padStart(7));
      refOn = true;
      S.resetIds();
      svg = fn(T0);
    } catch (e) {
      console.log(key.padEnd(20), 'ERROR', e.stack.split('\n').slice(0, 3).join(' | '));
      svg = `<rect width="1920" height="1080" fill="#600"/><text x="960" y="540" font-size="60" fill="#fff" text-anchor="middle">${key}: ${String(e.message).slice(0, 60).replace(/[<&]/g, '')}</text>`;
    }
    if (FULL) fs.writeFileSync(path.join(FULL, key + '.png'), await r.render(svg));
    const lab = `<rect x="0" y="0" width="1920" height="80" fill="#000" opacity="0.62"/><text x="22" y="58" font-family="Fredoka" font-weight="700" font-size="44" fill="#FFE14D">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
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
