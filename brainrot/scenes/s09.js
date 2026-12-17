// SC 09 · THE WAY HOME (598.96–655.44). Across the night town (blinking city, the sock, the snail-light) into Chase's garage
// "base": the stolen brainrots in the carrier cage; tiny Scatolino looks at the moon in the window, decides, folds FLAT like
// cardboard and slips between the bars, unfolds with a shake and zips past the gaming thief, pancakes himself under the window
// sash. "Wait. Where's the box?" — the empty spot, a cardboard scrap, tiny prints up to the open window. POV through the
// glass: a very small box walking into the chaos; Chase's soft change: "...He's going home."
// The odyssey ("journey"): riding the pancake penguin's back across the river of gold ($25/s vs his $1/s — "money"), the
// stomping fridge-rex (LEGENDARY vs COMMON — "rare"), ducking flat under the diving sock's wing ("strong"), the tiny brave
// silhouette in the rain looking up at his house wrapped in the spaghetti dragon ("he knew the way home"), a raindrop on the
// head, the porch. Meanwhile at home: "Operation: Dig To The Computer!" (the mission banner), the mountain sliding back,
// Chase climbing in through the window with his hook and flashlight ("...a professional." + PRO tag), "...Get in here."
// (a tossed shovel), Lulu in the doorway with her toy spade ("For the town."), five shovels — then a tiny knock-knock: the
// soaked, crumpled box on the WELCOME-ISH mat, "Sca-to-li-no.", the hero kneeling ("...traded you."), Lulu's hug (hearts),
// his card flips: ABILITY ??? -> FITS ANYWHERE. The dragon turns its head... a meatball eye fills the bedroom window (-> SC 10).
// Every cut and beat comes from the voice (times() below — shared with audio/cues/gen_sc09.js).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const CAST = require('../rig/cast');
const X = require('../rig/extras');
const AC = require('./acting');
const E = require('./s09_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ln, ol } = K;
const V = K.V;
const { camAt, camLerp, camMove, withShake, rumble, toScr, whip, flash } = E;

// ================================================================ times (from the voice only)
function times(V) {
  const { L } = V;
  const l = (i) => L('09.' + i);
  const START = V.scene('SC 09').start, END = V.scene('SC 10').start;
  const C = {}, B = {};
  // 09.0 NARRATOR "Across town, in Chase's base... somebody very small decided to go home."
  C.town = START;
  C.garage = l(0).word('in').t0 - 0.1;
  C.cage = l(0).word('somebody').t0 - 0.15;
  B.small = l(0).word('small').t0;
  B.decide = l(0).word('decided').t0;
  C.slip = l(0).word('decided').t0 - 0.08;
  B.fold = l(0).word('go').t0 - 0.2;                 // folds flat
  B.through = B.fold + 0.32;                         // slides between the bars
  B.out = l(0).word('home').t0 + 0.02;               // pops out in front of the cage, unfolds
  C.escape = l(0).b + 0.17;
  B.hop1 = C.escape + 0.32; B.hop2 = C.escape + 0.66; B.sash = C.escape + 0.92; B.gone = C.escape + 1.22;
  // 09.1 CHASE "Wait. Where's the box?"
  C.wait = l(1).a - 0.22;
  B.wait = l(1).a;
  B.turn = l(1).a + 0.12;
  C.empty = l(1).word("Where's").t0 - 0.12;
  B.box = l(1).word('box').t0;
  // 09.2 CHASE "...Huh. He's going home."
  C.pov = l(2).a - 0.1;
  C.soft = l(2).word("He's").t0 - 0.1;
  B.soft = l(2).word('home').t0;
  // 09.3 NARRATOR "He didn't make a lot of money. He wasn't rare. He wasn't strong. But he knew the way home." (+3 s)
  C.river = l(3).a - 0.05;
  B.money = l(3).word('money').t0;
  C.fridge = l(3).word('He', 1).t0 - 0.08;
  B.rare = l(3).word('rare').t0;
  C.sock = l(3).word('He', 2).t0 - 0.08;
  B.strong = l(3).word('strong').t0;
  C.brave = l(3).word('But').t0 - 0.1;
  B.home = l(3).word('home').t0;
  C.rain = l(3).b + 0.25;
  B.drop = C.rain + 0.62;
  C.arrive = l(3).b + 1.62;
  B.bolt = C.arrive + 0.25;
  // 09.4 DAD "Okay, team! Operation: Dig To The Computer!" (+1.5 s)
  C.team = l(4).a - 0.08;
  B.team = l(4).word('team').t0;
  C.op = l(4).word('Operation').t0 - 0.12;
  B.op = { op: l(4).word('Operation').t0, dig: l(4).word('Dig').t0, to: l(4).word('To').t0, comp: l(4).word('Computer').t0 };
  C.slide = l(4).b + 0.08;
  B.avalanche = l(4).b + 0.72;
  // 09.5 CHASE "Need help getting into a base? I'm kind of... a professional."
  C.chase = l(5).a - 0.35;
  B.win = C.chase + 0.05;
  B.rise = l(5).a + 0.15;
  C.pro = l(5).word("I'm").t0 - 0.1;
  B.hopDown = C.pro + 0.08;
  B.pro = l(5).word('professional').t0;
  // 09.6 YOU "...Get in here." (+1 s)
  C.getIn = l(6).a - 0.06;
  B.toss = l(6).word('here').t0 + 0.25;
  // 09.7 LULU "I'll help. Not for you. For the town." (+2.5 s)
  C.lulu = l(7).a - 0.3;
  C.luluClose = l(7).word('Not').t0 - 0.1;
  B.notYou = l(7).word('Not').t0;
  B.town = l(7).word('For', 1).t0;
  C.teamDig = l(7).b + 0.15;
  B.knock1 = l(8).a - 1.55;
  // 09.8 SCATOLINO "Sca-to-li-no." — the porch
  C.mat = l(8).a - 1.05;
  B.knock2 = C.mat + 0.2;
  B.door = l(8).a - 0.42;
  // 09.9 YOU "You came back. Even after I... traded you."
  C.cameBack = l(9).a - 0.1;
  B.kneel = C.cameBack + 0.05;
  B.traded = l(9).word('traded').t0;
  // 09.10 LULU "He always comes back. That's his ability."
  C.hug = l(10).a - 0.12;
  B.ability = l(10).word('ability').t0;
  // 09.11 NARRATOR "And his secret ability? He fits... anywhere." (+1.5 s)
  C.card = l(11).a - 0.1;
  B.cardIn = l(11).word('secret').t0 - 0.2;
  B.ask = l(11).word('ability').t0;
  B.flip = l(11).word('fits').t0;
  B.anywhere = l(11).word('anywhere').t0;
  C.house = l(11).b + 0.6;
  C.eye = l(11).b + 1.55;
  B.blink = C.eye + 0.5;
  return { START, END, C, B };
}
const TM = times(V);
const { START, END, C, B: BT } = TM;

// close-ups render rig characters without the body-volume filter (perf); the router sets VOL_OFF per shot
let VOL_OFF = false;
// the body-volume filter is off for every rig character here: its look is subtle and its cost is the biggest item of a
// frame with 4-5 characters (perf budget)
const actor = (name, t, pose = {}, act) => K.actor(name, t, pose.volume === undefined ? { ...pose, volume: false } : pose, act);
const io = (t, a, b) => ease.inOut(seg(t, a, b));

// ================================================================ shared bits
const CH = ST.SPOTS.chaseHouse;
const BEDO = { time: 'night', storm: true, buried: 1, roofHole: 1, clock: '00:49' };
const POS = { dad: 330, you: 610, lulu: 870, mia: 1335, chase: 1590 };
const sca = (o) => BR.scatolino(o);
// a brainrot earning on its rhythm (small)
const earn = (key, pose, s = 0.5, t0 = 0) => B.earner({ ...B.anchor(key, pose, 'card'), t: pose.t, perSec: B.info(key).perSec, t0, s, rarity: B.info(key).rarity });
// shovel dig cycle (alternating dig / lift), with coins thrown back over the shoulder
function digger(name, t, x, ph, o = {}) {
  const rate = o.rate ?? 2.6;
  const c = (t * rate + ph) % 1, lifting = c > 0.5;
  const pose = { x, y: 990, s: 0.5, t, shovel: lifting ? true : 'dig', shovelCoins: lifting ? 1 : 0, lean: lifting ? -4 : 6, bodyY: lifting ? -6 : 10, ...(o.pose || {}) };
  let g = actor(name, t, pose, { arms: false, ...(o.act || {}) });
  if (o.coins !== false) {
    const age = (c - 0.5) / rate;
    if (lifting && age < 0.55) g += B.coinFly({ from: [x + (o.dir || 1) * 70, 860], to: [x - (o.dir || 1) * 260, 700], age, dur: 0.5, n: 4, stagger: 0.04, arc: -220, r: 13, seed: Math.floor(t * rate + ph) + x });
  }
  return g;
}

// ================================================================ SHOTS
// 1 — "Across town," — the chaotic night town from above: blinking windows, the snail's bulb on the power plant, the sock
// flapping past the moon, gold in the streets; a quick pan right, whip into Chase's garage
function shotTown(t) {
  const u = seg(t, C.town, C.garage);
  const cam = camLerp({ x: -260, y: -250, zoom: 0.9 }, { x: 260, y: -210, zoom: 0.97 }, ease.inOut(u));
  const lights = ST.blink(t, { mode: 'random', period: 0.5 });
  const L = ST.skyline.layers(t, cam, { time: 'night', lights, parmesan: 0.5, coins: 0.7 });
  let w = '';
  // the snail glowing on the power plant (k .7), flickering
  const PW = ST.SPOTS.skyline.power;
  w += K.view(cam, BR.lampadina({ x: PW.x + 40, y: PW.y, s: 0.1, t, glow: Math.floor(t * 5) % 3 ? 1 : 0.2, pool: false, face: 'happy' }), 0.7);
  // the sock flapping across the sky (k .3)
  w += K.view(cam, BR.calzino({ x: lerp(300, 1500, u), y: 420 + 40 * Math.sin(t * 3), s: 0.16, t, pose: 'fly', flip: true, stink: 0.7 }), 0.3);
  // a coin shower over the city (screen), the dragon's silhouette coiled round a far house (k .5)
  w += K.view(cam, BR.spaghettone({ x: 260, y: 640, s: 0.05, t, pose: 'coil', ring: { rx: 1600, ry: 500, turns: 1.3, rise: 600 }, silhouette: '#1C1236', eyeGlow: 1 }), 0.5);
  const fg = B.coinRain({ t, density: 0.22, rect: [0, -100, 1920, 1200], r: 16, seed: 3 }) + BR.calzino({ x: lerp(-200, 2100, u), y: 760 - 120 * u + 30 * Math.sin(t * 4), s: 0.6, t, pose: 'fly', flip: true, stink: 0.8, face: 'grin' });
  return L.bg + w + (L.mid || '') + (L.front || '') + (L.fg || '') + (L.light || '') + E.fill('#0A0620', 0.12) + fg + whip(t, C.town, 1, 0.12);
}
// 2 — "...in Chase's base..." — the garage: CHASE'S BASE banner, the stolen-brainrot shelves, the carrier cage, Chase gaming
// at his desk with his back to the room; slow push toward the cage
function cageCrew(t, close = false, look = null) {
  const I = CH.cage.inside;
  let g = '';
  const crew = [['pizzapollo', 772, 0.24, false], ['tostapane', 862, 0.26, false], ['gommarello', 1052, 0.26, true]];
  for (const [i, [key, x, s, fl]] of crew.entries()) {
    const p = { x, y: I.y, s, t: t + i * 0.8, pose: 'idle', flip: look ? look[i] : fl, shadow: false, lod: 1 };
    g += BR.draw(key, p);
    const a = B.anchor(key, p, 'card');
    g += B.earner({ ...a, y: a.y - (close ? 4 : 0), t, perSec: B.info(key).perSec, t0: i * 0.33, s: close ? 0.16 : 0.34, counter: !close, rarity: B.info(key).rarity });
  }
  return g;
}
function chaseGaming(t, o = {}) {
  const bob = Math.sin(t * 9) * 4;
  return actor('chase', t, { x: 1560, y: 1000, s: 0.5, t, view: 'back', armL: 34 + 6 * Math.sin(t * 13), armR: 34 - 6 * Math.sin(t * 11), bendL: -60, bendR: -60, headRot: 3 * Math.sin(t * 5), bodyY: bob, ...o }, { arms: false });
}
function shotGarage(t) {
  const u = seg(t, C.garage, C.cage);
  const cam = camLerp(camAt(960, 560, 1.0), camAt(980, 640, 1.32), ease.inOut(u));
  const I = CH.cage.inside;
  const inside = cageCrew(t) + sca({ x: 960, y: I.y + 2, s: 0.26, t, face: 'sad', look: [0.8, -0.7], ears: 0.4, shadow: false });
  let o = E.garage(t, cam, {}, inside, chaseGaming(t));
  return o + whip(t, C.garage, 1, 0.14);
}
// 3 — "somebody very small" — close in the cage: the tiny box looking up at the moon in the window
function moonBeam(x0, x1, k = 1) {
  return S.path(`M1400 230 L1520 230 L${f(x1)} 830 L${f(x0)} 830 Z`, { fill: '#CFE0FF', opacity: f(0.09 * k) }) + S.path(`M1430 230 L1500 230 L${f(x1 - 70)} 830 L${f(x0 + 60)} 830 Z`, { fill: '#E4EEFF', opacity: f(0.08 * k) });
}
function shotCage(t) {
  const u = seg(t, C.cage, C.slip);
  const cam = camLerp(camAt(955, 738, 4.6), camAt(955, 742, 5.4), ease.out(u));
  const I = CH.cage.inside;
  const small = bump(t, BT.small - 0.05, BT.small + 0.6);
  const inside = cageCrew(t, true) + moonBeam(820, 1060, 1) + sca({ x: 955, y: I.y + 2, s: 0.26, t, face: 'sad', look: [0.7, -0.8], ears: 0.55 - 0.2 * small, lean: -3 * small, shadow: false });
  return E.garage(t, cam, {}, inside, chaseGaming(t)) + whip(t, C.cage, 1, 0.12);
}
// 4 — "decided to go home." — he nods, folds FLAT like cardboard, slips between the bars toward us and pops out, unfolding
function shotSlip(t) {
  const cam = camMove(t, C.slip, C.escape, camAt(955, 746, 5.0), camAt(958, 772, 3.7));
  const I = CH.cage.inside;
  const nod = bump(t, BT.decide, BT.decide + 0.35);
  const fold = ease.inOut(seg(t, BT.fold, BT.fold + 0.28)) * (1 - ease.outBack(seg(t, BT.out, BT.out + 0.26)));
  const through = ease.inOut(seg(t, BT.through, BT.out));
  const drop = seg(t, BT.out + 0.05, BT.out + 0.32);
  const y = lerp(I.y + 2, I.y + 6, through) + lerp(0, 58, ease.in(drop)) - Math.sin(drop * Math.PI) * 26, s = lerp(0.26, 0.31, through);
  const shake = t > BT.out + 0.26 ? Math.sin((t - BT.out) * 40) * 6 * (1 - seg(t, BT.out + 0.26, BT.out + 0.6)) : 0;
  const face = t < BT.decide ? 'sad' : fold > 0.4 ? 'squish' : t > BT.out + 0.2 ? 'determined' : 'determined';
  const sq = t >= BT.out ? 1 + 0.18 * bump(t, BT.out + 0.12, BT.out + 0.4) : 1;
  const me = sca({ x: 955, y, s, t, face, look: t < BT.decide ? [0.7, -0.8] : [0.2, 0.2], flat: fold, flatAxis: 'x', ears: t < BT.decide ? 0.4 : 0, lean: shake + 4 * nod, shadow: through > 0.8 });
  const meS = sq !== 1 ? S.g(me, `translate(955 ${f(y)}) scale(${f(1 / sq)} ${f(sq)}) translate(-955 ${f(-y)})`) : me;
  const behind = through < 0.5;
  const inside = cageCrew(t, true) + moonBeam(820, 1060, 1) + (behind ? meS : '');
  let after = (behind ? '' : meS) + chaseGaming(t);
  // a little "pop" ring as he unfolds
  const pk = seg(t, BT.out, BT.out + 0.35);
  if (pk > 0 && pk < 1) after += S.circle(955, y - 20, 20 + 50 * pk, { fill: 'none', stroke: '#FFF6C8', 'stroke-width': f(6 * (1 - pk)), opacity: f(1 - pk) });
  return E.garage(t, cam, {}, inside, after);
}
// 5 — the escape: zip across the floor, hop onto the desk right next to the oblivious thief, onto the sill, pancake under the sash
function scaEscapePos(t) {
  const P0 = [955, 832], P1 = [1230, 880], P2 = [1385, 622], P3 = [1420, 524], P4 = [1530, 520];
  const a = C.escape;
  if (t < BT.hop1) { const u = seg(t, a, BT.hop1); return { x: lerp(P0[0], P1[0], u), y: lerp(P0[1], P1[1], u), s: lerp(0.3, 0.34, u), pose: 'walk', air: 0 }; }
  if (t < BT.hop2) { const u = seg(t, BT.hop1, BT.hop2); return { x: lerp(P1[0], P2[0], u), y: lerp(P1[1], P2[1], u) - Math.sin(u * Math.PI) * 140, s: 0.34, pose: 'hop', hop: 0.3 + 0.4 * u, air: 1 }; }
  if (t < BT.sash) { const u = seg(t, BT.hop2, BT.sash); return { x: lerp(P2[0], P3[0], u), y: lerp(P2[1], P3[1], u) - Math.sin(u * Math.PI) * 90, s: 0.34, pose: 'hop', hop: 0.3 + 0.4 * u, air: 1 }; }
  const u = seg(t, BT.sash, BT.gone);
  return { x: lerp(P3[0], P4[0], ease.in(u)), y: P3[1], s: 0.34, pose: 'stand', flat: ease.out(seg(t, BT.sash, BT.sash + 0.12)), flatAxis: 'y', op: 1 - seg(t, BT.gone - 0.12, BT.gone), air: 0 };
}
function shotEscape(t) {
  const p = scaEscapePos(t);
  const pf = scaEscapePos(Math.min(t + 0.12, BT.sash));
  const cam = camAt(lerp(1100, pf.x, 0.75), lerp(700, pf.y - 60, 0.8), 2.5);
  let me = '';
  if (p.op === undefined || p.op > 0) {
    me = sca({ x: p.x, y: p.y, s: p.s, t, pose: p.pose, hop: p.hop, flip: true, face: p.flat > 0.3 ? 'squish' : 'determined', flat: p.flat || 0, flatAxis: p.flatAxis || 'x', shadow: !p.air });
    if (p.op !== undefined && p.op < 1) me = S.g(me, null, { opacity: f(p.op) });
    if (p.pose === 'walk') me += S.path(`M${f(p.x - 30)} ${f(p.y - 20)} h-60 M${f(p.x - 34)} ${f(p.y - 8)} h-80`, ln(4, '#FFFFFF', 0.5));
  }
  // Chase (oblivious) is drawn before him when he hops on the desk next to Chase's head
  const after = chaseGaming(t) + me;
  return E.garage(t, cam, { escaped: t > BT.gone }, cageCrew(t), after) + whip(t, C.escape, 1, 0.12);
}
// 6 — "Wait." — Chase pauses mid-game, turns round (back -> side -> front), confused
function shotWait(t) {
  const cam = camMove(t, C.wait, C.empty, camAt(1500, 620, 1.75), camAt(1490, 600, 1.95));
  const tr = seg(t, BT.turn, BT.turn + 0.3);
  const view = tr < 0.33 ? 'back' : tr < 0.7 ? 'side' : 'front';
  const pose = { x: 1560, y: 1000, s: 0.5, t, view, flip: false, turn: view === 'front' ? -0.45 : 0, armL: 30, armR: view === 'front' ? 120 : 30, bendR: view === 'front' ? 110 : -60, bendL: -60, face: view === 'front' ? { name: 'confused', fx: ['question'] } : undefined };
  const p2 = t < BT.wait ? { ...pose, headRot: 3 * Math.sin(t * 5), bodyY: Math.sin(t * 9) * 4 } : pose;
  return E.garage(t, cam, { escaped: true }, cageCrew(t), actor('chase', t, p2, { arms: false })) + E.edgeDark(0.4);
}
// 7 — "Where's the box?" — the empty spot in the cage: a cardboard scrap, the crew pointing at the window; pan along the
// tiny cardboard prints up the wall to the open window, the curtain blowing
function shotEmpty(t) {
  const cam = camMove(t, C.empty + 0.35, C.pov - 0.1, camAt(940, 720, 2.6), camAt(1420, 420, 2.05));
  const q = ease.outBack(seg(t, BT.box - 0.05, BT.box + 0.3));
  let inside = cageCrew(t);
  if (q > 0) inside += S.g(K.T('?', 0, 0, 90, '#FFE14D', { stroke: '#151515', 'stroke-width': 10, 'paint-order': 'stroke' }), `translate(958 ${f(700 - 10 * Math.sin(t * 6))}) scale(${f(q * 0.5)})`);
  return E.garage(t, cam, { escaped: true }, inside, '') + E.edgeDark(0.3);
}
// 8 — "...Huh." — POV through Chase's window: a very small box walking into the chaos of the night town
function windowFrame(t, cut = 1) {
  const x0 = 250, y0 = 70, x1 = 1670, y1 = 930, mx = (x0 + x1) / 2, my = y0 + (y1 - y0) * 0.46;
  let g = S.path(`M-20 -20 H1940 V1100 H-20 Z M${x0} ${y0} V${y1} H${x1} V${y0} Z`, { fill: '#2B2F4C', 'fill-rule': 'evenodd' });
  g += S.rect(x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 52, 10, { fill: 'none', stroke: '#E6E9F4', 'stroke-width': 30 }) + S.rect(x0 - 42, y0 - 42, x1 - x0 + 84, y1 - y0 + 84, 14, { fill: 'none', stroke: '#151515', 'stroke-width': 7 });
  g += S.rect(x0 - 11, y0 - 11, x1 - x0 + 22, y1 - y0 + 22, 6, { fill: 'none', stroke: '#151515', 'stroke-width': 6 });
  g += S.rect(mx - 14, y0, 28, y1 - y0, 0, ol('#E6E9F4', 6)) + S.rect(x0, my - 14, x1 - x0, 28, 0, ol('#E6E9F4', 6));
  // the sill + glass reflections
  g += S.rect(x0 - 70, y1 + 24, x1 - x0 + 140, 44, 10, ol('#D5D9E8', 6));
  g += S.path(`M${x0 + 90} ${y0 + 40} L${x0 + 260} ${y0 + 40} L${x0 + 120} ${my - 30} L${x0 + 40} ${my - 30} Z M${mx + 120} ${my + 40} L${mx + 220} ${my + 40} L${mx + 130} ${y1 - 30} L${mx + 70} ${y1 - 30} Z`, { fill: '#FFFFFF', opacity: 0.07 });
  // the purple curtain, blowing a little
  const sw = 30 * Math.sin(t * 2.2);
  g += S.path(`M${x0 - 60} -20 L${x0 + 150 + sw} -20 Q${x0 + 120 + sw * 1.4} 400 ${x0 + 190 + sw * 2} 1100 L${x0 - 60} 1100 Z`, ol('#5E2E9A', 7)) + S.path(`M${x0 + 40} 40 Q${x0 + 30 + sw} 500 ${x0 + 70 + sw * 1.6} 1080`, ln(5, '#3E1A70', 0.8));
  // Chase's shoulder + cap brim (over-the-shoulder, dark)
  g += S.path('M1980 1100 L1440 1100 Q1460 880 1640 840 Q1760 815 1990 830 Z', { fill: '#141225' }) + S.path('M1700 830 Q1730 660 1880 650 L1990 650 L1990 840 Z', { fill: '#1C1830' });
  void cut;
  return g;
}
function shotPOV(t) {
  const u = seg(t, C.pov, C.soft);
  const cam = camLerp(camAt(2480, 740, 1.4), camAt(2440, 790, 1.6), ease.inOut(u));
  const sx = 2230 + (t - C.pov) * 30;
  const me = sca({ x: sx, y: 980, s: 0.5, t, pose: 'walk', flip: true, face: 'determined', wet: 0.2, dusty: 0.2 });
  const V_ = ST.SPOTS.street.van;
  const rex = BR.frigorifero({ x: V_.rexBehind.x - (t - C.pov) * 60, y: V_.rexBehind.y, s: V_.rexBehind.s, t, pose: 'stomp' });
  const sock = BR.calzino({ x: 2750 - (t - C.pov) * 260, y: 700 + 40 * Math.sin(t * 2.4), s: 0.36, t, pose: 'fly', stink: 0.7 });
  const pool = S.ellipse(sx, 990, 150, 34, { fill: '#FFE8A8', opacity: 0.22 }) + S.path(`M${f(sx - 30)} 560 L${f(sx + 30)} 560 L${f(sx + 160)} 990 L${f(sx - 160)} 990 Z`, { fill: '#FFE8A8', opacity: 0.07 });
  let o = E.street(t, cam, { coins: 0.66, chaos: 1, parmesan: 0.3 }, { road: rex, after: pool + me + sock });
  o += E.rainFX(t, 0.5, { n: 60, op: 0.3 });
  return o + windowFrame(t) + E.edgeDark(0.6);
}
// 9 — "He's going home." — Chase at the window, moonlight on his face: the smirk softens
function shotSoft(t) {
  const u = seg(t, C.soft, C.river);
  const cam = camLerp(camAt(1300, 520, 2.15), camAt(1300, 525, 2.4), ease.out(u));
  const P = CH.chaseWindow;
  const soft = seg(t, BT.soft - 0.3, BT.soft + 0.4);
  const face = soft > 0.5 ? { name: 'happy', eyes: { upper: 0.35, look: [0.7, 0.25] }, mouth: 'smallSmile' } : { name: 'confused', eyes: { look: [0.8, 0.3] } };
  const pose = { x: P.x, y: P.y, s: P.s, t, view: 'side', flip: true, armL: 20, armR: 20, headRot: -4 * soft, face };
  let o = E.garage(t, cam, { escaped: true }, cageCrew(t), actor('chase', t, pose, { arms: false, energy: 0.4 }));
  // moonlight from the window on his face
  const [fx, fy] = toScr(cam, P.x + 60, P.y - 440);
  o += S.ellipse(fx, fy, 240, 300, { fill: '#DCE8FF', opacity: f(0.08 + 0.05 * soft) });
  return o + E.edgeDark(0.55) + whip(t, C.soft, 1, 0.1);
}

// ---------------------------------------------------------------- the journey (09.3)
// ground-level framing: the chaotic night street pushed back behind a foreground ground band, the creatures big in front —
// so tiny Scatolino reads, and the giants are GIANT around him
function streetBack(t, cx, z, horizon, o = {}, slots = {}) {
  const cam = camAt(cx, 980 - (horizon - 540) / z, z);
  return E.street(t, cam, { coins: 0.66, chaos: 1, parmesan: 0.3, ...o }, slots) + E.fill('#0C0824', 0.3);
}
const coinGround = (t, horizon, o = {}) => B.coinFlood({ rect: [-40, horizon - 30, 2000, 1110 - horizon + 30], level: horizon, flow: o.flow || 0, t, s: o.s || 1.25, layers: o.layers || 3, seed: o.seed || 6, coins: o.coins ?? 1 });
// 10 — "He didn't make a lot of money." — riding the pancake penguin's back across the river of gold; $25/s vs his $1/s
function shotRiver(t) {
  const u = seg(t, C.river, C.fridge);
  const lev = 770, flow = 300;
  let o = streetBack(t, 1300 + 260 * u, 1.05, 690, { coins: 1, chaos: 0.6 });
  o += coinGround(t, lev, { flow, seed: 3, s: 1.3 });
  const x = 620 + (t - C.river) * 300, bob = 7 * Math.sin(t * 5), roll = 3 * Math.sin(t * 3.3);
  const s = 1.55, y = lev + 80 + bob;
  const pk = { x, y, s, t, pose: 'slide', flip: true, face: 'joy' };
  o += S.g(BR.pancakini(pk), `rotate(${f(roll)} ${f(x)} ${f(y)})`);
  const sp = { x: x - 30 * s, y: y - 200 * s, s, t, pose: 'sit', flip: true, face: 'determined', wet: 0.3, lean: 4 + roll };
  o += sca(sp);
  o += coinGround(t, lev + 74, { flow, seed: 3, s: 1.3, layers: 1, coins: 0.5 });
  // money: the penguin's $25/s pops vs his tiny $1/s (one coin, on "money")
  o += B.earner({ x: x + 210, y: y - 390, t, perSec: 25, t0: C.river - 0.3, period: 0.8, s: 1.15, rarity: 'rare' });
  const cy = sp.y - 150;
  o += B.perSec({ x: sp.x - 70, y: cy - 40, value: 1, t, s: 0.72, k: seg(t, BT.money - 0.6, BT.money - 0.3), bump: bump(t, BT.money, BT.money + 0.45) });
  o += B.coinPop({ x: sp.x, y: cy + 10, age: t - BT.money, value: 1, s: 0.9, r: 20 });
  o += E.rainFX(t, 0.45, { n: 55, op: 0.3, splash: 0 });
  return o + E.edgeDark(0.35) + whip(t, C.river, -1, 0.12);
}
// 11 — "He wasn't rare." — the LEGENDARY fridge-rex stomps in; a giant foot slams down right next to the COMMON box; he
// scurries on under its belly
function shotFridge(t) {
  const u = seg(t, C.fridge, C.sock);
  const hz = 700;
  const cam0 = { sx: 0, sy: 0 };
  const sh = K.shake(t, BT.rare, 0.45, 18);
  let o = streetBack(t, 1600 - 150 * u, 1.1, hz);
  o += coinGround(t, hz, { seed: 6 });
  const fx = lerp(1720, 1380, u);
  const sxp = t < BT.rare ? lerp(380, 760, seg(t, C.fridge, BT.rare)) : t < BT.rare + 0.32 ? 760 : lerp(760, 1500, ease.in(seg(t, BT.rare + 0.32, C.sock)));
  const scared = t >= BT.rare - 0.05 && t < BT.rare + 0.34;
  const rex = BR.frigorifero({ x: fx, y: 845, s: 1.6, t, pose: 'stomp', face: 'hungry' });
  const me = sca({ x: sxp, y: 868, s: 1.3, t, pose: scared ? 'stand' : 'walk', flip: true, face: scared ? 'scared' : 'determined', flat: scared ? 0.25 : 0, flatAxis: 'y', look: scared ? [0.7, -0.9] : null, wet: 0.35 });
  let w = rex + me;
  const dk = seg(t, BT.rare, BT.rare + 0.5);
  if (dk > 0 && dk < 1) w += B.coinBurst({ x: 980, y: 845, age: dk * 0.5, n: 14, power: 650, spread: 1.0, r: 18, seed: 7, floorY: 900 });
  o += S.g(w, `translate(${f(sh.sx + cam0.sx)} ${f(sh.sy)})`);
  // LEGENDARY vs COMMON
  o += E.chip('LEGENDARY', 'legendary', 1500, 120, seg(t, C.fridge + 0.15, C.fridge + 0.45), 1.7, t);
  o += E.chip('COMMON', 'common', sxp, 868 - 190, seg(t, BT.rare - 0.05, BT.rare + 0.25), 1.2, t);
  o += E.rainFX(t, 0.45, { n: 50, op: 0.3, splash: 0 });
  return o + E.edgeDark(0.35) + whip(t, C.fridge, -1, 0.1);
}
// 12 — "He wasn't strong." — the sock swoops low; he ducks FLAT as the bat wing whooshes over him, pops back up, shakes it off
function shotSock(t) {
  const u = seg(t, C.sock, C.brave);
  const hz = 700;
  let o = streetBack(t, 1100 + 120 * u, 1.1, hz);
  o += coinGround(t, hz, { seed: 8 });
  const sxp = lerp(820, 1000, u);
  const dv = seg(t, BT.strong - 0.6, BT.strong + 0.45);
  const sockX = lerp(2150, -250, dv), sockY = lerp(470, 590, dv) + 230 * Math.sin(dv * Math.PI);
  const duck = bump(t, BT.strong - 0.25, BT.strong + 0.42);
  const pop = bump(t, BT.strong + 0.3, BT.strong + 0.58);
  const wob = t > BT.strong + 0.35 ? 10 * Math.sin((t - BT.strong) * 30) * (1 - seg(t, BT.strong + 0.35, BT.strong + 0.95)) : 0;
  const me = sca({ x: sxp, y: 868, s: 1.3, t, pose: duck > 0.2 ? 'stand' : 'walk', flip: true, face: duck > 0.2 ? 'squish' : 'determined', flat: 0.85 * duck, flatAxis: 'y', lean: wob - 12 * duck, wet: 0.4 });
  o += pop > 0 ? S.g(me, `translate(${f(sxp)} 868) scale(${f(1 - 0.12 * pop)} ${f(1 + 0.22 * pop)}) translate(${f(-sxp)} -868)`) : me;
  if (dv > 0 && dv < 1) {
    o += S.g(BR.calzino({ x: sockX, y: sockY + 160, s: 1.25, t, pose: dv < 0.5 ? 'dive' : 'fly', stink: 0.9, face: 'grin' }), `rotate(${f(lerp(-10, 8, dv))} ${f(sockX)} ${f(sockY)})`);
    o += S.path(`M${f(sockX + 300)} ${f(sockY - 40)} h260 M${f(sockX + 330)} ${f(sockY + 20)} h340 M${f(sockX + 310)} ${f(sockY + 80)} h220`, ln(7, '#FFFFFF', 0.6 * Math.sin(dv * Math.PI)));
  }
  o += E.rainFX(t, 0.5, { n: 55, op: 0.32, splash: 0 });
  return o + E.edgeDark(0.35) + whip(t, C.sock, -1, 0.1);
}
// 13 — "But he knew the way home." — the tiny brave silhouette on the wet pavement in the rain; far away his house, wrapped
// in the spaghetti dragon, the window glowing; he stops and looks up at it
function pavement(t, top = 820) {
  let g = S.path(`M-20 ${top} Q960 ${top - 24} 1940 ${top} L1940 1100 L-20 1100 Z`, { fill: '#1E1A36' }) + S.path(`M-20 ${top} Q960 ${top - 24} 1940 ${top}`, ln(6, '#151515'));
  g += S.path(`M-20 ${top + 80} Q960 ${top + 58} 1940 ${top + 80}`, ln(4, '#2E2A52', 0.9));
  g += S.ellipse(640, top + 120, 260, 26, { fill: '#3B3770' }) + S.ellipse(1380, top + 170, 300, 30, { fill: '#3B3770' });
  g += S.ellipse(1380, top + 170, 80, 10, { fill: '#FFD27A', opacity: 0.35 }) + S.ellipse(660, top + 120, 60, 8, { fill: '#B48CFF', opacity: 0.3 });
  void t;
  return g;
}
function shotBrave(t) {
  const u = seg(t, C.brave, C.rain);
  const cam = camLerp(camAt(1020, 470, 0.86), camAt(1040, 450, 0.95), ease.inOut(u));
  let o = E.exterior(t, cam, { time: 'storm', dragonCoil: 1, coins: 1, roofHole: 1, heroWindow: 'lit' }, { dragon: { eyeGlow: 0, face: 'sleepy' } });
  o += E.fill('#140C30', 0.2);
  o += pavement(t, 830);
  // a street lamp on the left
  o += S.path('M150 120 L190 120 L440 840 L-120 840 Z', { fill: '#FFE8A8', opacity: 0.07 }) + S.rect(160, 60, 22, 790, 4, ol('#24203C', 5)) + S.rect(128, 40, 86, 36, 12, ol('#2E2A48', 5)) + S.ellipse(171, 82, 26, 10, { fill: '#FFE8A8' });
  const stop = BT.home - 0.15;
  const x = t < stop ? lerp(300, 760, seg(t, C.brave - 0.5, stop)) : 760;
  const look = seg(t, stop, stop + 0.3);
  const me = sca({ x, y: 870, s: 1.6, t, pose: t < stop ? 'walk' : 'stand', flip: true, face: look > 0.5 ? 'determined' : 'determined', look: look > 0.5 ? [0.6, -1] : null, ears: look > 0.5 ? 0 : 0.2, wet: 0.5, dusty: 0.3 });
  o += S.g(me, `translate(0 ${f(870 * 2 + 6)}) scale(1 -1)`, { opacity: 0.16 }) + me;
  // the window glows warmer on "home"
  const [wx, wy] = toScr(cam, H.SPOTS.houseExterior.heroWindow.x, H.SPOTS.houseExterior.heroWindow.y);
  o += S.ellipse(wx, wy, 110, 90, { fill: '#FFD27A', opacity: f(0.18 * look) }) + S.ellipse(wx, wy, 60, 50, { fill: '#FFE6A8', opacity: f(0.2 * look) });
  o += E.rainFX(t, 0.75, { n: 80, op: 0.36, y0: 840, y1: 1070 });
  o += E.bokeh([[171, 84, 70, '#FFE8A8'], [1780, 300, 50, '#FFD27A']], t, 1);
  return o + E.edgeDark(0.5) + whip(t, C.brave, -1, 0.1);
}
// 14 — the rain: close tracking side shot, soaked and tired; a fat raindrop on the head — squish — he shakes it off
function shotRain(t) {
  const u = seg(t, C.rain, C.arrive);
  let o = streetBack(t, 2400 + 200 * u, 1.6, 620, { coins: 0.66, chaos: 0.8 }) + E.fill('#0C0824', 0.15);
  o += E.bokeh([[300, 260, 120, '#FFE8A8'], [1500, 200, 90, '#FFD27A'], [1750, 480, 70, '#9FD8FF'], [760, 140, 80, '#FF9FD0']], t, 1.2);
  o += pavement(t, 760);
  const x = 900 + 40 * u;
  const hit = bump(t, BT.drop, BT.drop + 0.28);
  const shake = t > BT.drop + 0.25 && t < BT.drop + 0.75 ? 12 * Math.sin((t - BT.drop) * 46) : 0;
  const wet = lerp(0.65, 0.95, u);
  const sY = 900, s = 2.3;
  const me = sca({ x, y: sY, s, t, pose: hit > 0.3 ? 'stand' : 'walk', flip: true, face: hit > 0.2 ? 'squish' : t > BT.drop + 0.6 ? 'determined' : 'tired', flat: 0.3 * hit, flatAxis: 'y', lean: shake, wet, dusty: 0.3, ears: 0.6 });
  o += S.g(me, `translate(0 ${f(sY * 2 + 6)}) scale(1 -1)`, { opacity: 0.14 }) + me;
  const dk = seg(t, BT.drop - 0.28, BT.drop);
  const headY = sY - 115 * s;
  if (dk > 0 && dk < 1) o += S.path(`M${f(x + 10)} ${f(lerp(-40, headY, dk))} q-22 36 0 50 q22 -14 0 -50 Z`, { fill: '#BFD4FF', stroke: '#151515', 'stroke-width': 4 });
  const sk = seg(t, BT.drop, BT.drop + 0.4);
  if (sk > 0 && sk < 1) for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 7); o += S.circle(x + 10 + Math.cos(a) * 130 * sk, headY + Math.sin(a) * 90 * sk + 120 * sk * sk, 9, { fill: '#BFD4FF', stroke: '#151515', 'stroke-width': 2, opacity: f(1 - sk) }); }
  o += E.rainFX(t, 1, { n: 110, op: 0.4, y0: 780, y1: 1075, len: 60 });
  return o + E.edgeDark(0.5) + whip(t, C.rain, -1, 0.1);
}
// 15 — the porch at last: the tiny box climbs the path to the door under the coiled dragon; lightning; he sits down on the mat
function shotArrive(t) {
  const cam = rumble(camMove(t, C.arrive, C.team, camAt(900, 640, 1.05), camAt(850, 810, 2.5)), t, 1.5);
  const pts = [[620, 935], [760, 905], [845, 830], [846, 776]];
  const u = seg(t, C.arrive - 0.3, C.team - 0.25);
  const seg_ = Math.min(2, Math.floor(u * 3)), w = u * 3 - seg_;
  const x = lerp(pts[seg_][0], pts[seg_ + 1][0], w), y = lerp(pts[seg_][1], pts[seg_ + 1][1], w);
  const sitting = u >= 1;
  const me = sca({ x, y, s: 0.3, t, pose: sitting ? 'sit' : 'walk', flip: true, face: 'tired', wet: 0.95, shadow: true });
  let o = E.exterior(t, cam, { time: 'storm', dragonCoil: 1, coins: 1, roofHole: 1, heroWindow: 'lit' }, { dragon: { eyeGlow: 0, face: 'sleepy' }, chars: me });
  o += E.rainFX(t, 0.9, { n: 100, op: 0.38 });
  o += flash(t, BT.bolt, 0.3, 0.55, '#E8E4FF') + flash(t, BT.bolt + 0.12, 0.2, 0.35, '#FFFFFF');
  return o + E.edgeDark(0.4);
}

// ---------------------------------------------------------------- home: Operation: Dig To The Computer!
const coinsAt = (t) => '';
function team(t, o = {}) {
  const st = (name, x, pose = {}, act = {}) => actor(name, t, { x, y: 990, s: 0.5, t, ...pose }, act);
  let g = '';
  if (o.dad !== false) g += st('dad', POS.dad, { pajamas: true, shovel: true, ...(o.dadPose || {}) }, o.dadAct || {});
  if (o.you !== false) g += st('you', POS.you, { pajamas: true, hood: 'down', shovel: 'dig', ...(o.youPose || {}) }, o.youAct || {});
  if (o.mia !== false) g += st('mia', POS.mia, { shovel: 'dig', view: 'side', ...(o.miaPose || {}) }, o.miaAct || {});
  return g;
}
// 16 — "Okay, team!" — the buried bedroom: the coin mountain, Dad in pyjamas raising his shovel like a flag
function shotTeam(t) {
  const cam = camMove(t, C.team, C.op, camAt(960, 560, 1.0), camAt(900, 580, 1.08));
  const up = ease.outBack(seg(t, BT.team - 0.25, BT.team + 0.1));
  const dad = { freeArms: true, armR: lerp(30, 165, up), bendR: 0, armL: 30, turn: 0.3, face: 'determined' };
  const chars = team(t, { dadPose: dad, youPose: { turn: -0.3, face: { name: 'determined', eyes: { look: [-0.6, 0] } } }, miaPose: { face: 'deadpan' } });
  return E.bedroom(t, cam, BEDO, { mid: E.sleepers(t), chars }) + whip(t, C.team, 1, 0.12);
}
// 17 — "Operation: Dig To The Computer!" — the mission banner slams word by word; Dad points the shovel at the mountain
function shotOp(t) {
  const cam = camMove(t, C.op, C.slide, camAt(820, 600, 1.22), camAt(800, 620, 1.36));
  const pt = seg(t, BT.op.op - 0.1, BT.op.op + 0.25);
  const dad = { freeArms: true, armR: lerp(165, 95, pt), bendR: 0, armL: 30, turn: 0.5, lean: 4 * pt, face: 'determined' };
  const charge = t > BT.op.comp + 0.25;
  let chars = '';
  if (!charge) chars = team(t, { dadPose: dad, youPose: { turn: -0.2, face: 'determined' }, miaPose: { face: 'deadpan' } });
  else chars = digger('dad', t, POS.dad, 0, { pose: { pajamas: true }, dir: -1 }) + digger('you', t, POS.you, 0.4, { pose: { pajamas: true, hood: 'down' }, dir: -1 }) + digger('mia', t, POS.mia, 0.75, { pose: { view: 'side' }, dir: 1 });
  let o = E.bedroom(t, cam, BEDO, { mid: E.sleepers(t), chars });
  o += E.opBanner(t, BT.op, 960, 190, 0.92, seg(t, C.slide - 0.25, C.slide));
  return o;
}
// 18 — the dig: shovels flying... and the mountain slides right back over their feet (Dad's deadpan)
function shotSlide(t) {
  const cam = withShake(camMove(t, C.slide, C.chase, camAt(900, 600, 1.12), camAt(900, 640, 1.05)), t, BT.avalanche, 0.5, 14);
  const dug = t < BT.avalanche;
  let chars = '';
  if (dug) chars = digger('dad', t, POS.dad, 0, { pose: { pajamas: true }, dir: -1 }) + digger('you', t, POS.you, 0.4, { pose: { pajamas: true, hood: 'down' }, dir: -1 }) + digger('mia', t, POS.mia, 0.75, { pose: { view: 'side' }, dir: 1 });
  else chars = team(t, { dadPose: { face: 'deadpan', shovel: true }, youPose: { face: 'oof', shovel: true }, miaPose: { face: 'deadpan', view: 'front', shovel: true } });
  const fk = ease.out(seg(t, BT.avalanche, BT.avalanche + 0.5));
  let near = '';
  if (fk > 0) {
    near += B.coinPile({ x: 940, y: 1000, w: 1500, h: 170, fill: fk, t, slide: 1, seed: 5 });
    near += B.coinFountain({ x: 960, y: 300, age: t - BT.avalanche, n: 40, power: 700, spread: 1.3, r: 18, floorY: 990, seed: 4 });
  }
  return E.bedroom(t, cam, BEDO, { mid: E.sleepers(t), chars, near }) + whip(t, C.slide, 1, 0.1);
}
// 19 — "Need help getting into a base?" — the window sash slides up, a flashlight beam sweeps the dark room, Chase crouches
// on the sill with his hook (rain + storm behind him)
function chaseSill(t, o = {}) {
  const W_ = H.SPOTS.bedroom.window;
  const rise = ease.out(seg(t, BT.rise - 0.35, BT.rise + 0.1));
  return { x: W_.climb.x - 20, y: W_.climb.y + lerp(160, 0, rise), s: 0.5, t, hook: true, legL: 44, legR: 50, kneeL: 92, kneeR: 96, bodyY: 130, lean: 6, turn: -0.35, ...o };
}
function shotChase(t) {
  const cam = camMove(t, C.chase, C.pro, camAt(1700, 400, 1.75), camAt(1690, 420, 1.9));
  const win = ease.inOut(seg(t, BT.win, BT.win + 0.5));
  const p = chaseSill(t);
  let chars = actor('chase', t, p, { arms: false });
  const hp = CAST.handPos('chase', p, -1);
  const sweep = lerp(150, 205, ease.inOut(seg(t, C.chase + 0.1, BT.rise + 0.6))) + 6 * Math.sin(t * 3);
  const bx = t < BT.rise - 0.2 ? 1790 : hp[0], by = t < BT.rise - 0.2 ? 470 : hp[1];
  let top = E.beam(bx, by, sweep, 1300, 16, seg(t, C.chase, C.chase + 0.25));
  if (t >= BT.rise - 0.2) chars += E.flashlight(hp[0], hp[1], sweep, 0.5);
  // diggers frozen in the beam, far left (Mia at the edge)
  const o = E.bedroom(t, cam, { ...BEDO, win }, { mid: E.sleepers(t), chars, top });
  return o + E.rainFX(t, 0.3, { n: 30, op: 0.25, splash: 0 }) + whip(t, C.chase, 1, 0.1);
}
// 20 — "I'm kind of... a professional." — he hops down (coins puff), the hook rope swings, a PRO tag pops
function shotPro(t) {
  const cam = camMove(t, C.pro, C.getIn, camAt(1480, 700, 1.45), camAt(1500, 680, 1.6));
  const W_ = H.SPOTS.bedroom.window;
  const hd = seg(t, BT.hopDown, BT.hopDown + 0.38);
  const landed = hd >= 1;
  const x = lerp(W_.climb.x - 20, POS.chase, hd), y = lerp(W_.climb.y, 990, ease.in(hd)) - Math.sin(hd * Math.PI) * 120;
  const pro = seg(t, BT.pro - 0.1, BT.pro + 0.3);
  const squash = bump(t, BT.hopDown + 0.38, BT.hopDown + 0.6);
  const p = landed ? { x: POS.chase, y: 990, s: 0.5, t, hook: true, turn: -0.4, kneeL: 30 * squash, kneeR: 30 * squash, bodyY: 60 * squash, face: pro > 0 ? { name: 'smug', fx: ['sparkles'] } : undefined }
    : { x, y, s: 0.5, t, hook: true, legL: 30, legR: -20, kneeL: 40, kneeR: 50, turn: -0.4 };
  let chars = actor('chase', t, p, { arms: false, energy: 0.7 });
  const hp = CAST.handPos('chase', p, -1);
  chars += E.flashlight(hp[0], hp[1], landed ? 200 + 10 * Math.sin(t * 2) : 160, 0.5);
  chars = team(t, { dad: false, you: false, miaPose: { turn: 0.5, view: 'front', shovel: true, face: { name: 'deadpan', eyes: { look: [1, 0] } } } }) + chars;
  let near = '';
  const lk = seg(t, BT.hopDown + 0.38, BT.hopDown + 0.9);
  if (lk > 0 && lk < 1) near += B.coinBurst({ x: POS.chase, y: 985, age: lk * 0.5, n: 10, power: 420, spread: 1.0, r: 12, seed: 9 });
  let o = E.bedroom(t, cam, { ...BEDO, win: 1 }, { mid: E.sleepers(t), chars, near });
  // the PRO tag over his head
  if (pro > 0) {
    const ht = CAST.headTop('chase', p);
    const [px, py] = toScr(cam, ht.x, ht.y - 40);
    let g = B.jelly(-200, -46, 400, 92, 30, '#5A2EA6', { fill: 'url(#bkPanel)', lip: 8 }) + B.chunky('PRO THIEF', 0, 18, 50, '#FFD23F') + K.F.sparkle(190, -50, 24) + K.F.sparkle(-200, 40, 16);
    o += S.g(g, `translate(${f(px)} ${f(py - 30)}) scale(${f(ease.outBack(pro) * 0.9)}) rotate(-4)`);
  }
  return o + whip(t, C.pro, -1, 0.1);
}
// 21 — "...Get in here." — the hero, a beat, a sideways nod — and he tosses Chase a spare shovel
function shotGetIn(t) {
  const cam = camMove(t, C.getIn, C.lulu, camAt(600, 610, 2.3), camAt(610, 600, 2.45));
  const nod = bump(t, BT.toss - 0.6, BT.toss - 0.15);
  const tk = seg(t, BT.toss, BT.toss + 0.55);
  const pose = { x: POS.you, y: 990, s: 0.5, t, pajamas: true, hood: 'down', shovel: true, turn: 0.35, headRot: 10 * nod, face: t > BT.toss - 0.7 ? { name: 'happy', mouth: 'smallSmile', eyes: { look: [0.8, 0] } } : { name: 'deadpan', eyes: { look: [0.8, 0] } } };
  let chars = actor('you', t, pose, { arms: false, energy: 0.4 });
  if (tk > 0 && tk < 1) chars += E.flyingShovel(lerp(700, 1300, tk), 760 - Math.sin(tk * Math.PI) * 200, 0.5, 40 + tk * 540);
  VOL_OFF = true;
  return E.bedroom(t, cam, BEDO, { mid: E.sleepers(t), chars }) + whip(t, C.getIn, 1, 0.1);
}
// 22 — "I'll help." — Lulu in the doorway, in her raincoat, the toy spade in her hand; she marches in
function luluPose(t, o = {}) {
  const D = H.SPOTS.bedroom.door;
  const w = seg(t, C.lulu + 0.15, C.lulu + 1.1);
  const walking = w > 0 && w < 1;
  return { x: lerp(D.stand.x, -110, w), y: lerp(D.stand.y, 930, w), s: lerp(0.46, 0.5, w), t, ...(walking ? AC.walkFront(t * 12, 1) : {}), armL: 12, armR: 24, ...o };
}
function spadeFor(p, t, raise = 0) {
  const hp = CAST.handPos('lulu', p, 1);
  return E.toySpade(hp[0], hp[1], 0.28 * p.s / 0.5, lerp(10, 160, raise));
}
function shotLulu(t) {
  const cam = camMove(t, C.lulu, C.luluClose, camAt(80, 610, 1.15), camAt(40, 640, 1.25));
  const p = luluPose(t, { face: 'determined' });
  let chars = actor('lulu', t, p, { arms: false }) + spadeFor(p, t, 0);
  chars += actor('you', t, { x: POS.you, y: 990, s: 0.5, t, pajamas: true, hood: 'down', shovel: true, turn: -0.5, face: { name: 'amazed', eyes: { look: [-1, 0] } } });
  chars = actor('dad', t, { x: POS.dad, y: 990, s: 0.5, t, pajamas: true, shovel: true, turn: -0.4, face: { name: 'happy', eyes: { look: [-1, 0] } } }) + chars;
  return E.bedroom(t, cam, { ...BEDO, door: 1 }, { mid: E.sleepers(t), chars }) + whip(t, C.lulu, -1, 0.12);
}
// 23 — "Not for you. For the town." — chin up, looking away from her brother; the toy spade raised high (sparkle)
function shotLuluClose(t) {
  const cam = camMove(t, C.luluClose, C.teamDig, camAt(-110, 640, 2.4), camAt(-110, 625, 2.65));
  const away = bump(t, BT.notYou - 0.1, BT.town - 0.1);
  const raise = ease.outBack(seg(t, BT.town - 0.1, BT.town + 0.3));
  const p = { ...luluPose(C.lulu + 2), t, turn: -0.5 * away + 0.2 * raise, headRot: -10 * away, armR: lerp(24, 165, raise), bendR: 0, face: away > 0.4 ? { name: 'smug', eyes: { type: 'closed' } } : 'determined' };
  let chars = actor('lulu', t, p, { arms: false });
  chars += spadeFor(p, t, raise);
  let top = '';
  if (raise > 0.3) { const hp = CAST.handPos('lulu', p, 1); top += E.twinkle(hp[0] + 20, hp[1] - 110, 30 * raise, t, 1) + E.twinkle(hp[0] - 40, hp[1] - 60, 18 * raise, t, 2); }
  VOL_OFF = true;
  return E.bedroom(t, cam, { ...BEDO, door: 1 }, { mid: E.sleepers(t), chars, top }) + whip(t, C.luluClose, 1, 0.1);
}
// 24 — five shovels (and a toy spade) in rhythm... then a tiny knock-knock from downstairs: everybody freezes
function shotTeamDig(t) {
  const cam = camMove(t, C.teamDig, C.mat, camAt(960, 590, 1.02), camAt(960, 580, 1.08));
  const frozen = t > BT.knock1 + 0.08;
  let chars = '';
  if (!frozen) {
    chars += digger('dad', t, POS.dad, 0, { pose: { pajamas: true }, dir: -1 }) + digger('you', t, POS.you, 0.35, { pose: { pajamas: true, hood: 'down' }, dir: -1 });
    chars += digger('mia', t, POS.mia, 0.7, { pose: { view: 'side' }, dir: 1 }) + digger('chase', t, POS.chase, 0.15, { pose: { view: 'side', backpack: true }, dir: 1 });
    const c = (t * 2.6 + 0.5) % 1;
    const lp = { x: POS.lulu, y: 990, s: 0.5, t, armR: c > 0.5 ? 120 : 30, armL: 14, bodyY: c > 0.5 ? -8 : 8, face: 'determined' };
    chars += actor('lulu', t, lp, { arms: false }) + spadeFor(lp, t, c > 0.5 ? 0.7 : 0);
  } else {
    const ex = { fx: ['exclaim'] };
    chars += actor('dad', t, { x: POS.dad, y: 990, s: 0.5, t, pajamas: true, shovel: true, turn: -0.5, face: { name: 'shocked', eyes: { look: [-1, 0] }, ...ex } });
    chars += actor('you', t, { x: POS.you, y: 990, s: 0.5, t, pajamas: true, hood: 'down', shovel: true, turn: -0.5, face: { name: 'shocked', eyes: { look: [-1, 0] }, ...ex } });
    const lp = { x: POS.lulu, y: 990, s: 0.5, t, turn: -0.5, armR: 30, face: { name: 'amazed', eyes: { look: [-1, 0] }, ...ex } };
    chars += actor('lulu', t, lp) + spadeFor(lp, t, 0);
    chars += actor('mia', t, { x: POS.mia, y: 990, s: 0.5, t, shovel: true, turn: -0.5, face: { name: 'shocked', eyes: { look: [-1, 0] } } });
    chars += actor('chase', t, { x: POS.chase, y: 990, s: 0.5, t, turn: -0.5, face: { name: 'shocked', eyes: { look: [-1, 0] } } });
  }
  return E.bedroom(t, cam, { ...BEDO, door: 1 }, { mid: E.sleepers(t), chars }) + whip(t, C.teamDig, -1, 0.12);
}

// ---------------------------------------------------------------- the knock
const MAT = H.SPOTS.frontDoor.mat;
const PORCH_O = (door) => ({ time: 'night', wet: true, door, porchLight: true });
function doorOpen(t) { return ease.inOut(seg(t, BT.door, BT.door + 0.55)); }
// warm hallway light spilling onto the porch when the door is open
function spill(door) {
  if (door <= 0.01) return '';
  return S.path(`M790 856 L990 856 L${f(1080 + 120 * door)} 1000 L${f(700 - 120 * door)} 1000 Z`, { fill: '#FFD98A', opacity: f(0.22 * door) }) + S.ellipse(890, 905, 170 * door, 40, { fill: '#FFE6A8', opacity: f(0.18 * door) });
}
// 25 — the porch at night, the rain dripping: the soaked crumpled box on the WELCOME-ISH mat knocks — tok, tok — the door opens
function shotMat(t) {
  const cam = camMove(t, C.mat, C.cameBack, camAt(890, 812, 3.0), camAt(890, 808, 3.3));
  const door = doorOpen(t);
  const knock = bump(t, BT.knock2, BT.knock2 + 0.22) + bump(t, BT.knock2 + 0.3, BT.knock2 + 0.52);
  const looking = t > BT.door + 0.2;
  const me = sca({ x: MAT.x, y: MAT.y, s: 0.6, t, pose: knock > 0.05 ? 'wave' : 'sit', face: looking ? { name: 'tired', eye: { look: [0, -1] } } : 'tired', look: looking ? [0, -1] : [0.6, -0.3], wet: 1, crumple: 0.85, ears: 0.8, lean: -6 * knock });
  let chars = spill(door) + me;
  // the hero's slippers + Lulu's light-up sneakers step into the doorway
  const st = seg(t, BT.door + 0.35, BT.door + 0.75);
  if (st > 0) chars = actor('you', t, { x: 845, y: lerp(840, 872, st), s: 0.5, t, pajamas: true, hood: 'down', ...AC.walkFront(t * 10, 1 - st) }) + actor('lulu', t, { x: 975, y: lerp(840, 874, st), s: 0.5, t }) + chars;
  return E.porch(t, cam, PORCH_O(door), chars) + E.rainFX(t, 0.5, { n: 50, op: 0.3, splash: 10, y0: 980, y1: 1070 }) + E.edgeDark(0.5) + whip(t, C.mat, -1, 0.12);
}
// 26 — "You came back. Even after I... traded you." — the hero kneels in the doorway, warm light behind him; push in
function kneel(k) { return { legL: 16 * k, legR: -12 * k, kneeL: 108 * k, kneeR: 100 * k, bodyY: 190 * k }; }
function shotCameBack(t) {
  const push = io(t, BT.traded - 0.6, BT.traded + 0.8);
  const cam = camLerp(camAt(895, 700, 1.75), camAt(870, 640, 2.3), push);
  const k = ease.out(seg(t, BT.kneel - 0.4, BT.kneel + 0.3));
  const tears = seg(t, BT.traded - 0.2, BT.traded + 0.4);
  const face = tears > 0.3 ? { name: 'sad', eyes: { look: [0.1, 0.7] }, fx: ['tears'] } : { name: 'sad', eyes: { look: [0.1, 0.7] } };
  let chars = spill(1);
  chars += actor('lulu', t, { x: 990, y: 862, s: 0.5, t, armL: 22, armR: 22, bendL: -120, bendR: -120, turn: -0.3, face: { name: 'amazed', eyes: { look: [-0.4, 0.6] } } }, { arms: false });
  chars += actor('you', t, { x: 860, y: 878, s: 0.5, t, pajamas: true, hood: 'down', ...kneel(k), armL: 20, armR: 30, bendR: -40, face }, { arms: false });
  chars += sca({ x: MAT.x + 30, y: MAT.y + 8, s: 0.6, t, pose: 'sit', turn: 0.55, face: { name: 'tired', eye: { look: [-0.3, -1] } }, look: [-0.3, -1], wet: 1, crumple: 0.85, ears: 0.6 });
  VOL_OFF = true;
  return E.porch(t, cam, PORCH_O(1), chars) + E.rainFX(t, 0.35, { n: 40, op: 0.25, splash: 0 }) + E.edgeDark(0.6) + whip(t, C.cameBack, 1, 0.1);
}
// 27 — "He always comes back. That's his ability." — Lulu lifts him to her cheek (happy tears, hearts); the gang behind
function luluHug(t, o = {}) {
  const p = { x: 930, y: 884, s: 0.5, t, ...kneel(0.8), armL: 64, armR: 64, bendL: 92, bendR: 92, crying: 0.75, face: { name: 'happy', eyes: { type: 'closed' } }, headRot: 6, turn: 0.15, ...o };
  const hl = CAST.handPos('lulu', p, -1), hr = CAST.handPos('lulu', p, 1);
  const sx = (hl[0] + hr[0]) / 2, sy = Math.min(hl[1], hr[1]) + 6;
  return { svg: actor('lulu', t, p, { arms: false, energy: 0.5 }) + sca({ x: sx, y: sy, s: 0.6, t, pose: 'held', face: 'love', wet: 0.8, crumple: 0.85, shadow: false, turn: -0.3 }), sx, sy, p };
}
function shotHug(t) {
  const cam = camMove(t, C.hug, C.card, camAt(930, 690, 2.3), camAt(935, 675, 2.6));
  let chars = spill(1);
  chars += actor('you', t, { x: 800, y: 876, s: 0.5, t, pajamas: true, hood: 'down', ...kneel(1), armL: 20, armR: 20, face: { name: 'happy', fx: ['tears'] } }, { arms: false });
  const h = luluHug(t);
  chars += h.svg;
  const top = E.hearts(h.sx, h.sy - 70, t, C.hug + 0.3, 5, 1);
  VOL_OFF = true;
  return E.porch(t, cam, PORCH_O(1), chars, top) + E.edgeDark(0.5) + whip(t, C.hug, -1, 0.1);
}
// 28 — "And his secret ability? He fits... anywhere." — his card flies up, the ABILITY row flips ??? -> FITS ANYWHERE (NEW!)
function shotCard(t) {
  const cam = camMove(t, C.card, C.house, camAt(1010, 680, 2.1), camAt(1020, 670, 2.25));
  let chars = spill(1) + actor('you', t, { x: 800, y: 876, s: 0.5, t, pajamas: true, hood: 'down', ...kneel(1), armL: 20, armR: 20, face: { name: 'amazed', eyes: { look: [0.8, -0.6] } } }, { arms: false });
  const h = luluHug(t, { face: { name: 'amazed', eyes: { look: [0.9, -0.5] } }, crying: 0.5 });
  chars += h.svg;
  let o = E.porch(t, cam, PORCH_O(1), chars);
  const dk = seg(t, BT.cardIn - 0.2, BT.cardIn + 0.3);
  o += E.fill('#120A28', 0.45 * dk);
  o += S.g(K.rays(0, 0, 16, 900, '#FFE7A8', 0.12 * dk, t * 12), 'translate(1380 500)');
  const ask = bump(t, BT.ask - 0.05, BT.ask + 0.5);
  o += B.card({ key: 'scatolino', x: 1380, y: 500, s: 1.1, t, k: seg(t, BT.cardIn, BT.cardIn + 0.5), flip: seg(t, BT.flip, BT.flip + 0.62), rot: -4 + 4 * Math.sin(t * 1.4) + 3 * ask * Math.sin(t * 30) });
  if (t > BT.anywhere) for (let i = 0; i < 6; i++) o += E.twinkle(1380 + Math.cos(i * 1.05 + t) * 300, 500 + Math.sin(i * 1.05 + t) * 360, 24, t, i);
  VOL_OFF = true;
  return o + E.edgeDark(0.4) + flash(t, BT.anywhere, 0.25, 0.35, '#FFF6D8');
}
// 29 — the house in the storm: the coiled dragon's meatball eyes light up; it turns toward YOUR window (rumble, push)
function shotHouse(t) {
  const cam = rumble(camMove(t, C.house, C.eye, camAt(960, 470, 0.95), camAt(1120, 470, 1.8)), t, 2.5);
  let o = E.exterior(t, cam, { time: 'storm', dragonCoil: 1, coins: 1, roofHole: 1, heroWindow: 'lit' }, { dragon: { eyeGlow: 0.6 + 0.4 * Math.sin(t * 6), face: 'hungry' } });
  o += E.rainFX(t, 0.8, { n: 80, op: 0.34 });
  return o + flash(t, C.house, 0.25, 0.6, '#E8E4FF') + E.edgeDark(0.4);
}
// 30 — the bedroom: a giant meatball eye fills the window and blinks; everyone freezes; the noodle tail slides in through the
// roof hole (-> SC 10: Dad's fork)
function shotEye(t) {
  const cam = withShake(camMove(t, C.eye, END, camAt(1000, 560, 1.0), camAt(1040, 560, 1.06)), t, C.eye, 0.4, 10);
  const blink = bump(t, BT.blink, BT.blink + 0.18);
  const outside = BR.spaghettone({ x: 1720, y: 330, s: 0.5, t, pose: 'peek', headAng: -8, face: 'hungry', jaw: 0.3 });
  const lidY = 230 + 200 * blink;
  const lid = blink > 0.05 ? S.rect(1600, 150, 300, lidY - 150, 0, { fill: '#E2B04A', stroke: '#151515', 'stroke-width': 5 }) : '';
  const sh = (n) => ({ name: 'shocked', eyes: { look: [1, -0.3] } });
  let chars = '';
  chars += actor('dad', t, { x: POS.dad, y: 990, s: 0.5, t, pajamas: true, turn: 0.5, armL: 40, armR: 40, face: sh() });
  const yp = { x: POS.you, y: 990, s: 0.5, t, pajamas: true, hood: 'down', turn: 0.5, armL: 25, armR: 25, bendL: -110, bendR: -110, face: sh() };
  chars += actor('you', t, yp, { arms: false });
  const hl = CAST.handPos('you', yp, -1), hr = CAST.handPos('you', yp, 1);
  chars += sca({ x: (hl[0] + hr[0]) / 2, y: (hl[1] + hr[1]) / 2 + 22, s: 0.5, t, face: 'scared', look: [1, -0.4], shadow: false });
  chars += actor('lulu', t, { x: POS.lulu, y: 990, s: 0.5, t, turn: 0.5, armL: 30, armR: 30, face: sh() });
  chars += actor('mia', t, { x: POS.mia, y: 990, s: 0.5, t, turn: 0.6, face: sh() });
  chars += actor('chase', t, { x: POS.chase, y: 990, s: 0.5, t, turn: 0.3, lean: -8, face: sh() });
  // the noodle tail starts sliding in through the roof hole
  const ex = ease.out(seg(t, C.eye + 0.3, END));
  const tail = ex > 0.02 ? E.dragonTail(t, E.wiggle([[980, -700], [900, -250], [840, 60], [lerp(830, 760, ex), lerp(80, 260, ex)], [lerp(830, 700, ex), lerp(90, 380, ex)]], t, 14, 4), 0.22) : '';
  return E.bedroom(t, cam, BEDO, { outside: outside + lid, mid: E.sleepers(t) + tail, chars }) + whip(t, C.eye, 1, 0.14);
}

// ---------------------------------------------------------------- router
const SHOTS = [
  [C.garage, shotTown], [C.cage, shotGarage], [C.slip, shotCage], [C.escape, shotSlip], [C.wait, shotEscape], [C.empty, shotWait],
  [C.pov, shotEmpty], [C.soft, shotPOV], [C.river, shotSoft], [C.fridge, shotRiver], [C.sock, shotFridge], [C.brave, shotSock],
  [C.rain, shotBrave], [C.arrive, shotRain], [C.team, shotArrive], [C.op, shotTeam], [C.slide, shotOp], [C.chase, shotSlide],
  [C.pro, shotChase], [C.getIn, shotPro], [C.lulu, shotGetIn], [C.luluClose, shotLulu], [C.teamDig, shotLuluClose], [C.mat, shotTeamDig],
  [C.cameBack, shotMat], [C.hug, shotCameBack], [C.card, shotHug], [C.house, shotCard], [C.eye, shotHouse], [Infinity, shotEye],
];
const shotAt = (t) => { for (const [end, g] of SHOTS) if (t < end) return g; return shotEye; };
const CLOSE = new Set([shotSoft, shotGetIn, shotLuluClose, shotCameBack, shotHug, shotCard, shotWait]);
function scene(t) {
  const fn = shotAt(t);
  VOL_OFF = CLOSE.has(fn);
  return fn(t);
}
function look(t) {
  const fn = shotAt(t);
  if (fn === shotHug || fn === shotCard || fn === shotCameBack) return { grade: 'warm', vignette: 0.7 };
  if (fn === shotTown || fn === shotBrave || fn === shotArrive || fn === shotHouse || fn === shotRain) return { grade: 'cool', vignette: 0.8 };
  return { grade: null, vignette: 0.65 };
}
function captionY(t) {
  return 1010;
}

module.exports = { scene, look, captionY, times, TIMES: TM, CUT: C, BEATS: BT };
