// SC 01 · COLD OPEN — the night town overrun by brainrots (music `tarantella` → `secret` → `brainrot`).
// The dark street: coins clink under invisible hops, a lamp flickers — a cactus in an ushanka caught in the light — and on
// "came to life?" every lamp blazes: the whole of Juniper Lane is packed with brainrots (pull-back reveal). The jogger + the
// bat-wing shadow, the sock dive-bombs him ("A flying sock."), the wings close-up, the stink cloud, the loop-de-loop under the
// CHANT "Calzino... VOLANTE!" + the EPIC card. The ice-cream van: a fridge rises behind it, the deadpan eyebrow, it stomps out
// and ROARS on "T-rex", swallows the van's stock, CHANT "Frigorifero... REX!" + card + BURP. The pancake penguin belly-slides
// down the road on syrup, pops up and waves ("Shaped like a penguin."), then slides straight into the lens on "this." (syrup
// splat). The bulb snail on the power lines bites the wire — the darkness sweeps the whole street; only the shop-window TV
// still glows: push into the news, the anchor ("we honestly don't know what these are" — a bubblegum blob hops onto his desk).
// "Every single one of them" = four rarity panels slam in, "makes money" = every creature bursts coins, "Every. Second." =
// coin rain → ankle-deep + the cash counter. Tilt up: the spaghetti dragon's silhouette crosses the moon. The hero in pyjamas
// on the roof, tiny Scatolino peeking out of his hood: "This is... technically... my fault." — FREEZE, "Let's go back." — the
// whole cold open rewinds (VHS) into a monitor → the title card → white into SC 02.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const ST = require('./sets_town');
const CAST = require('../rig/cast');
const ACT = require('./acting');
const E = require('./s01_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, view, actor, TF } = K;
const { L } = K.V;
const { tf, TS, TFS, camAt, toScr, shakeCam, keys, boing, whip, smash, tint, fadeIn, zoomLines, star4 } = E;

const A = (i) => L('01.' + i);
const w = (i, word, n = 0) => A(i).word(word, n).t0;
const w1 = (i, word, n = 0) => A(i).word(word, n).t1;
const T0 = 0, END = K.V.scene('SC 02').start;                 // == main.js RANGES for SC 01
const SP = ST.SPOTS.street, SK = ST.SPOTS.skyline, NS = ST.SPOTS.newsStudio;

// ---------------------------------------------------------------- cuts (all from the voice)
const CUT = {};
CUT.open = T0;                               // the dark street: invisible hops clink the coins
CUT.reveal = w(0, 'came') - 0.06;            // every lamp blazes: the street is packed with brainrots (pull-back)
CUT.jog = A(1).a - 0.15;                     // the jogger; the bat-wing shadow; the sock dives on "sock"
CUT.wings = w(1, 'wings') - 0.12;            // close-up: the wings
CUT.smell = w(1, 'And') - 0.1;               // the stink cloud engulfs the jogger
CUT.chant1 = A(2).a - 0.12;                  // the loop-de-loop under "Calzino... VOLANTE!" + card
CUT.van = A(3).a - 0.14;                     // the ice-cream van; the fridge rises behind it; snap-zoom on "fridge"
CUT.trex = w(3, 'That') - 0.1;               // it stomps out, ROARS on "T-rex", eats the van's stock
CUT.chant2 = A(4).a - 0.12;                  // low hero angle: "Frigorifero... REX!" + card + BURP
CUT.slide = A(5).a - 0.22;                   // the penguin belly-slides on syrup → pops up, waves
CUT.nobody = w(5, 'Nobody') - 0.18;          // ... and slides straight into the lens on "this."
CUT.wires = A(6).a - 0.2;                    // the bulb snail on the power lines → the whole street goes dark
CUT.tv = A(6).b + 0.55;                      // the shop-window TV glowing in the dark → push into the news
CUT.news = w(7, 'Our') - 0.12;               // full screen: the anchor
CUT.anchor = w(7, 'we') - 0.18;              // anchor close-up: "we honestly don't know what these are"
CUT.every = A(8).a - 0.1;                    // four rarity panels slam in on "every / single / one / of them"
CUT.money = w(8, 'makes') - 0.12;            // the street: every creature bursts coins on "money"
CUT.second = w(8, 'every', 1) - 0.08;        // "Every." coin rain, "Second." ankle-deep + the cash counter
CUT.sky = A(8).b + 0.7;                      // tilt up to the moon: the dragon's silhouette crosses it
CUT.roof = A(10).a - 0.62;                   // the hero on the roof from behind; Scatolino peeks out of the hood
CUT.close = w(10, 'This') - 0.18;            // front close-up: "This is... technically..." → pull back on "my fault."
CUT.freeze = A(11).a - 0.03;                 // FREEZE — "Let's go back."
CUT.rewind = w(11, 'back') + 0.12;           // VHS rewind of the whole cold open into a monitor
CUT.title = CUT.rewind + 1.15;               // the title card → white into SC 02
{ const ks = Object.keys(CUT); for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.3) CUT[ks[i]] = CUT[ks[i - 1]] + 0.3; }
if (CUT.title > END - 1.0) CUT.title = END - 1.0;

// ---------------------------------------------------------------- beats inside shots
const BT = {};
BT.hops = Array.from({ length: 7 }, (_, i) => 0.28 + i * 0.27);           // invisible hops (coin clinks) in the dark
BT.hopX = (i) => 2250 - i * 72;
BT.hopY = (i) => 988 + (i % 2 ? 7 : -5);
BT.flick0 = w(0, 'brainrots') + 0.03; BT.flick1 = BT.flick0 + 0.34;      // the lamp flickers on: a cactus in the light
BT.epic = w(1, 'Epic'); BT.shadow = w(1, 'Epic') - 0.05;
BT.dive0 = w(1, 'flying'); BT.dive1 = w1(1, 'sock');
BT.duck = w(1, 'sock') + 0.05;
BT.wingsW = w(1, 'wings'); BT.wingsW1 = w1(1, 'wings');
BT.smell = w(1, 'smell');
BT.volante = w(2, 'VOLANTE'); BT.calzino = w(2, 'Calzino');
BT.loop0 = A(2).a - 0.02; BT.loop1 = BT.volante - 0.06;
BT.legend = w(3, 'Legendary');
BT.rise0 = A(3).a; BT.rise1 = BT.legend + 0.45;
BT.fridge = w(3, 'fridge'); BT.snap = BT.fridge - 0.12;
BT.walk0 = CUT.trex + 0.05; BT.walk1 = w(3, 'T-rex') - 0.05;
BT.roar = w(3, 'T-rex');
BT.eat0 = w(3, "It's") + 0.05; BT.eatDur = 0.46;
BT.rex = w(4, 'REX'); BT.burp = A(4).b + 0.15;
BT.rare = w(5, 'Rare'); BT.cakes = w(5, 'Pancakes');
BT.stand = w(5, 'Shaped') - 0.12; BT.penguin = w(5, 'penguin');
BT.drop = CUT.nobody + 0.42; BT.splat = w(5, 'this');
BT.mythic = w(6, 'Mythic'); BT.bite = w(6, 'turned') - 0.1; BT.off = w(6, 'off'); BT.street = w(6, 'street');
BT.back = BT.street + 0.55;                                             // the snail's bulb comes back on: the only light
BT.breaking = w(7, 'Breaking'); BT.overrun = w(7, 'overrun'); BT.by = w(7, 'by'); BT.honestly = w(7, 'honestly');
BT.these = w(7, 'these'); BT.are = w(7, 'are');
BT.panels = [w(8, 'every'), w(8, 'single'), w(8, 'one'), w(8, 'them')];
BT.money = w(8, 'money'); BT.every2 = w(8, 'every', 1); BT.second = w(8, 'second');
BT.there = w(9, 'there'); BT.rarest = w(9, 'rarest'); BT.all = w1(9, 'all');
BT.okay = w(10, 'Okay'); BT.peek = CUT.roof + 0.3;
BT.techn = w(10, 'technically'); BT.my = w(10, 'my'); BT.fault = w(10, 'fault');
BT.backW = w(11, 'back');
BT.runSpeed = 15;                                                       // jogger run(t * 15): a step every π/15 s

// ---------------------------------------------------------------- shared helpers
const PH = Math.PI * 2;
const REXB = { x: 2990, y: SP.van.rexBehind.y, s: SP.van.rexBehind.s };   // behind the van, right of its giant cone
const NV = (zoom) => (zoom >= 2 ? { volume: false } : {});
const street = (t, cam, o = {}, slots = {}) => ST.street.compose(t, cam, { time: 'night', ...o }, slots);
const viewRect = (cam, pad = 300) => { const z = cam.zoom || 1, cx = 960 + (cam.x || 0), cy = 540 + (cam.y || 0); return [cx - 960 / z - pad, cx + 960 / z + pad, cy - 540 / z - pad, cy + 540 / z + pad]; };
const inView = (cam, x, pad = 300) => { const r = viewRect(cam, pad); return x > r[0] && x < r[1]; };
const badge = (rarity, t, t0, out, x = 960, y = 118, s = 1.5) => {
  const k = ease.outBack(seg(t, t0 - 0.05, t0 + 0.25)), o = seg(t, out - 0.25, out);
  if (k <= 0 || o >= 1) return '';
  return S.g(B.rarityBadge({ rarity, x: 0, y: 0, s: 1, t }), tf(x, y - 30 * o, s * k * (1 + 0.4 * (1 - seg(t, t0, t0 + 0.15)))), o > 0 ? { opacity: f(1 - o) } : {});
};
const ICE = S.g(S.path('M-34 -10 L34 -10 L0 90 Z', { fill: '#E8B060', stroke: '#151515', 'stroke-width': 7, 'stroke-linejoin': 'round' }) + S.path('M-22 6 L18 36 M-10 50 L22 6', { stroke: '#B97A2E', 'stroke-width': 4 }) +
  S.circle(0, -34, 40, { fill: '#FFB3D1', stroke: '#151515', 'stroke-width': 7 }) + S.circle(-12, -46, 10, { fill: '#FFFFFF', opacity: 0.6 }) + S.circle(4, -74, 9, { fill: '#E8344A', stroke: '#151515', 'stroke-width': 4 }));
const ICE2 = S.g(S.rect(-26, -70, 52, 100, 22, { fill: '#7CD3FF', stroke: '#151515', 'stroke-width': 7 }) + S.rect(-6, 28, 12, 50, 4, { fill: '#E8C9A0', stroke: '#151515', 'stroke-width': 5 }) + S.rect(-16, -58, 10, 60, 5, { fill: '#FFFFFF', opacity: 0.5 }));

// ---- the town's brainrot crowd (deterministic: slot, crowd index, x, y, s, speed)
const CROWD = (() => {
  const out = [];
  const add = (slot, y, s, xs, seed) => xs.forEach((x, j) => {
    const i = seed + j, dir = hash(i * 3.3) < 0.5 ? -1 : 1;
    out.push({ slot, i, x, y, s, v: dir * (55 + 60 * hash(i * 1.7)) * s * 2, walk: hash(i * 2.9) < 0.72 });
  });
  add('yard', 652, 0.246, [470, 760, 1150, 1330, 1520, 1720, 1880, 2230, 2560], 0);
  add('back', 712, 0.294, [380, 600, 900, 1240, 1420, 1590, 1800, 2010, 2240, 2440, 2700, 2980, 3330, 3720, 4000, 4380], 10);
  add('road', 792, 0.354, [700, 1050, 1480, 1760, 2060, 3260, 3520, 4080], 30);
  add('road', 884, 0.423, [640, 980, 1290, 1600, 3760, 4200], 40);
  add('after', 986, 0.5, [520, 900, 1150, 1420, 1900, 2150, 3150, 3560, 3900, 4320], 50);
  add('after', 1052, 0.554, [760, 1650, 2420, 3360], 70);
  return out;
})();
const CROWD_KEYS = BR.CROWD;
function crowdAt(c, t, t0) { return { x: c.x + c.v * (t - t0), y: c.y, s: c.s }; }
// the crowd split into the street's depth slots; o: { pops: t0 of the coin rhythm | null, burst: time of the big coin burst, eyes: svg list }
function crowdSlots(t, t0, cam, o = {}) {
  const r = viewRect(cam, 200), out = { yard: '', back: '', road: '', after: '' };
  for (const c of CROWD) {
    const p = crowdAt(c, t, t0);
    if (p.x < r[0] || p.x > r[1]) continue;
    if (o.clear && (c.slot === 'road' || c.slot === 'after') && p.x > o.clear[0] && p.x < o.clear[1]) continue;
    const key = CROWD_KEYS[c.i % 5], h = (BR.ALL[key] ? BR.ALL[key].h : 250) * p.s;
    if (o.eyes) { o.eyes.push(eyesAt(key, p, c, t)); continue; }
    let g = BR.crowd(c.i, { x: p.x, y: p.y, s: p.s, t: t + c.i * 0.37, pose: c.walk ? 'walk' : 'idle', flip: c.v > 0 });
    if (o.pops !== undefined && o.pops !== null && hash(c.i * 7.7) < 0.55) g += B.popRhythm({ x: p.x, y: p.y - h - 14 * p.s, t, t0: o.pops + hash(c.i * 1.3) * 0.9, period: 1, value: BR.ALL[key] ? BR.ALL[key].perSec : 5, s: p.s * 1.8, r: 20, label: false, seed: c.i });
    if (o.burst !== undefined && t >= o.burst) g += B.coinBurst({ x: p.x, y: p.y - h, age: t - o.burst - hash(c.i * 2.1) * 0.12, n: 7, power: 900 * p.s * 2, r: 22 * p.s * 2, floorY: p.y + 4, seed: c.i * 3 });
    out[c.slot] += g;
  }
  return out;
}
// glowing eyes in the dark (world): a pair per creature, blinking on their own
function eyesAt(key, p, c, t) {
  const hd = { tostapane: [-60, -150], gommarello: [0, -120], pizzapollo: [-40, -170], ombrellino: [-120, -400], cactusko: [0, -240] }[key] || [0, -150];
  const dir = c.v > 0 ? -1 : 1;
  const x = p.x + hd[0] * p.s * dir, y = p.y + hd[1] * p.s;
  const blink = (t * 0.9 + hash(c.i * 4.4) * 3) % 3 < 0.12 ? 0.15 : 1;
  const r = 12 * p.s * 2, gap = 17 * p.s * 2;
  return S.circle(x - gap, y, r * 2.2, { fill: '#FFF3A0', opacity: 0.18 }) + S.circle(x + gap, y, r * 2.2, { fill: '#FFF3A0', opacity: 0.18 }) +
    S.ellipse(x - gap, y, r, r * blink, { fill: '#FFF6C8' }) + S.ellipse(x + gap, y, r, r * blink, { fill: '#FFF6C8' }) +
    S.circle(x - gap - r * 0.2, y, r * 0.45 * blink, { fill: '#151515' }) + S.circle(x + gap - r * 0.2, y, r * 0.45 * blink, { fill: '#151515' });
}
const sockFlap = (t) => {                               // the sock's wing phase: 2.4 Hz, slow-mo through "wings."
  const a = BT.wingsW - 0.05, b = BT.wingsW1 + 0.15;
  if (t < a) return t * PH * 2.4;
  if (t < b) return a * PH * 2.4 + (t - a) * PH * 0.7;
  return a * PH * 2.4 + (b - a) * PH * 0.7 + (t - b) * PH * 2.4;
};

// ================================================================= 1. THE DARK STREET → THE REVEAL
// the hopping cactus on the near sidewalk (its hops clink the coins)
function cactusPos(t) {
  const n = BT.hops.length;
  if (t <= BT.hops[0]) return { x: BT.hopX(0) + 72, y: BT.hopY(0), hop: 0 };
  for (let i = 0; i < n - 1; i++) {
    if (t < BT.hops[i + 1]) { const u = seg(t, BT.hops[i], BT.hops[i + 1]); return { x: lerp(BT.hopX(i), BT.hopX(i + 1), u), y: lerp(BT.hopY(i), BT.hopY(i + 1), u) - 70 * Math.sin(u * Math.PI), hop: u }; }
  }
  return { x: BT.hopX(n - 1), y: BT.hopY(n - 1), hop: 0 };
}
const SNAIL0 = { x: 1180, wire: 1, s: 0.125 };
function shOpen(t) {
  const lit = t >= CUT.reveal;
  const flick = !lit && t >= BT.flick0 && t < BT.flick1 && Math.floor(t * 30) % 4 !== 0;
  const cDark = keys(t, [[CUT.open, camAt(2000, 650, 1.02)], [CUT.reveal, camAt(1990, 700, 1.16)]], ease.inOut);
  let cam = !lit ? cDark : keys(t, [[CUT.reveal, camAt(1990, 700, 1.16)], [CUT.reveal + 0.14, camAt(1990, 690, 1.1)], [CUT.reveal + 0.9, camAt(2080, 560, 0.84)], [CUT.jog, camAt(2090, 550, 0.82)]], ease.inOut);
  cam = shakeCam(cam, t, [[CUT.reveal, 0.5, 14]]);
  const o = lit ? { coins: 0.25 } : { coins: 0.25, lamps: flick ? 0.9 : 0, windows: flick ? 0.5 : 0.04, farLights: 0.15 };
  const cp = cactusPos(t);
  let after = '';
  BT.hops.forEach((th, i) => { if (t >= th) after += E.stepClink(BT.hopX(i), BT.hopY(i) + 6, t - th, 1.5, i * 5); });
  let slots = { yard: '', back: '', road: '', after: '' };
  const eyes = [];
  if (lit || flick) {
    const cs = crowdSlots(t, CUT.reveal, cam, lit ? { pops: CUT.reveal + 0.4 } : {});
    slots = { ...cs };
    const sn = { x: SNAIL0.x, y: SP.wireY(SNAIL0.wire, SNAIL0.x) + 4, s: SNAIL0.s, t, glow: lit ? 1 : 0, face: lit ? 'happy' : 'sleepy' };
    slots.back += BR.lampadina(sn);
    const rv = REXB;
    slots.road += BR.frigorifero({ x: rv.x, y: rv.y, s: rv.s, t, chomp: true, look: [-0.4, -0.3] });
    const px = 3500 - 520 * (t - CUT.reveal);
    slots.road += BR.syrupTrail([[px + 40, 888], [px + 700, 888]], { s: 0.423, k: 1 }) + BR.pancakini({ x: px, y: 884, s: 0.423, t, pose: 'slide', face: 'joy' });
    if (lit) {
      slots.road += B.popRhythm({ x: px - 80, y: 800, t, t0: CUT.reveal + 0.3, period: 0.8, value: 25, s: 1.0, seed: 2 });
      slots.back += B.popRhythm({ x: SNAIL0.x + 60, y: SP.wireY(SNAIL0.wire, SNAIL0.x) - 300, t, t0: CUT.reveal + 0.5, period: 0.7, value: 40000, s: 1.2, seed: 4 });
      slots.road += B.popRhythm({ x: rv.x, y: rv.y - 620, t, t0: CUT.reveal + 0.2, period: 0.7, value: 2500, s: 1.2, seed: 6 });
    }
    after += S.g(BR.cactusko({ x: 0, y: 0, s: 0.5, t, pose: 'idle' }), `translate(${f(cp.x)} ${f(cp.y)})`);
    const ek = lit ? bump(t, CUT.reveal, CUT.reveal + 0.7) : 1;
    if (ek > 0) after += S.g(TS('!', 0, 0, 110, '#FFE14D'), tf(cp.x + 50, cp.y - 210, ek, 8));
  } else {
    // in the dark: only their eyes
    crowdSlots(t, CUT.reveal, cam, { eyes });
    const hp = { x: cp.x, y: cp.y, s: 0.5 };
    eyes.push(eyesAt('cactusko', hp, { v: -1, i: 99 }, t));
    eyes.push(S.circle(REXB.x - 40, REXB.y - 470, 30, { fill: '#FFF3A0', opacity: 0.2 }) + S.circle(REXB.x + 60, REXB.y - 470, 30, { fill: '#FFF3A0', opacity: 0.2 }) + S.circle(REXB.x - 40, REXB.y - 470, 14, { fill: '#FFF6C8' }) + S.circle(REXB.x + 60, REXB.y - 470, 14, { fill: '#FFF6C8' }));
  }
  slots.after += after;
  let out = street(t, cam, o, slots);
  if (!lit) out += tint('#03040E', flick ? 0.12 : 0.56) + view(cam, eyes.join(''));
  // the sock whooshes past the lens during the pull-back
  if (lit) {
    const u = seg(t, CUT.reveal + 0.5, CUT.reveal + 1.1);
    if (u > 0 && u < 1) out += BR.calzino({ x: lerp(2400, -500, u), y: 900 - 220 * Math.sin(u * Math.PI), s: 1.6, t, pose: 'fly', face: 'grin', stink: 0.8, shadow: false, flap: sockFlap(t) });
  }
  out += fadeIn(t, T0, 0.4);
  if (lit) out += K.C.whiteFlash(0.85 * (1 - seg(t, CUT.reveal, CUT.reveal + 0.22))) + zoomLines(960, 600, 0.9 * (1 - seg(t, CUT.reveal + 0.1, CUT.reveal + 0.7)), t);
  return out;
}

// ================================================================= 2. THE JOGGER + THE DIVE
const jogX = (t) => { const tS = BT.smell + 0.3; let x = 1680 - 340 * (t - CUT.jog); if (t > tS) x -= 520 * Math.pow(t - tS, 1.4); return x; };
function jogger(t, o = {}) {
  const x = jogX(t), ph = (t - CUT.jog) * BT.runSpeed * (t > BT.smell + 0.3 ? 1.35 : 1);
  return actor('jogger', t, { x, y: 984, s: 0.5, view: 'side', ...ACT.run(ph), ...o });
}
// the sock's flight relative to the jogger (world)
function sockJog(t) {
  const jx = jogX(t);
  if (t < BT.dive0) return null;
  if (t < BT.dive1) { const u = ease.in(seg(t, BT.dive0, BT.dive1)); return { x: lerp(jx + 900, jx + 90, u), y: lerp(260, 720, u), pose: 'dive', s: 0.75 }; }
  const u = ease.out(seg(t, BT.dive1, BT.dive1 + 0.45));
  return { x: lerp(jx + 90, jx + 210, u), y: lerp(720, 640, u) + Math.sin(t * 7) * 12, pose: 'fly', s: 0.75 };
}
function shJog(t) {
  const jx = jogX(t);
  const pk = ease.inOut(seg(t, BT.dive1 - 0.5, BT.dive1));
  let cam = camAt(jx - lerp(120, 40, pk), lerp(640, 650, pk), lerp(1.04, 1.32, pk));
  cam = shakeCam(cam, t, [[BT.dive1 - 0.05, 0.35, 10]]);
  const duck = seg(t, BT.duck, BT.duck + 0.12) * (1 - seg(t, CUT.wings - 0.2, CUT.wings));
  const look = seg(t, BT.epic, BT.epic + 0.2);
  const face = t < BT.epic ? 'determined' : t < BT.duck ? 'confused' : 'scared';
  const jog = jogger(t, { face, headRot: -14 * look * (1 - duck), bodyY: 34 * duck, ...(duck > 0 ? { armL: 150 * duck + 20, armR: 140 * duck + 10, bendL: 40, bendR: 40 } : {}) });
  // the bat-wing shadow sweeps over the road
  const su = seg(t, BT.shadow, BT.shadow + 0.65);
  let after = '';
  if (su > 0 && su < 1) after += E.wingShadow(lerp(jx + 1300, jx - 1300, su), 1000, 1.6, 0.45 * Math.sin(su * Math.PI));
  after += jog;
  const sk = sockJog(t);
  if (sk) after += BR.calzino({ x: sk.x, y: sk.y, s: sk.s, t, pose: sk.pose, face: 'grin', stink: 0.7, flap: sockFlap(t), shadow: false });
  const cs = crowdSlots(t, CUT.reveal, cam);
  let o = street(t, cam, { coins: 0.2 }, { ...cs, after: cs.after + after });
  if (sk && sk.pose === 'dive') o += E.speedStreaks(t, 0.6 * seg(t, BT.dive0 + 0.2, BT.dive1), -1);
  o += badge('epic', t, BT.epic, CUT.wings + 0.4);
  o += zoomLines(960, 520, 0.8 * bump(t, BT.dive1 - 0.1, BT.dive1 + 0.3), t);
  return o + whip(t, CUT.jog, -1, 0.1);
}

// ================================================================= 3. "With wings." — close-up
function shWings(t) {
  const sx = jogX(t) + 190, sy = 640 + Math.sin(t * 7) * 14, ss = 0.75;
  const cy = sy - 150 * ss;
  const cam = camAt(sx + 10, cy + 10, 2.0);
  const sock = BR.calzino({ x: sx, y: sy, s: ss, t, pose: 'fly', face: t > BT.wingsW ? 'love' : 'grin', stink: 0.5, flap: sockFlap(t), shadow: false });
  let o = street(t, cam, { coins: 0.2 }, { after: sock });
  // twinkles on the wing tips on "wings."
  const [scx, scy] = toScr(cam, sx + 20, cy);
  const wk = bump(t, BT.wingsW, BT.wingsW1 + 0.3);
  if (wk > 0) o += star4(scx - 120, scy - 300, 50 * wk, t * 200, '#FFFFFF') + star4(scx + 330, scy - 280, 40 * wk, -t * 200, '#FFF3B0') + star4(scx + 120, scy - 380, 30 * wk, t * 160, '#FFFFFF');
  o += B.earner({ x: scx - 40, y: scy - 250, t, perSec: 300, t0: CUT.wings + 0.15, period: 0.5, s: 1.0, rarity: 'epic' });
  o += E.speedStreaks(t, 0.45, 1, '#FFFFFF', 12, 3);
  o += badge('epic', t, BT.epic, CUT.wings + 0.4);
  return o + smash(t, CUT.wings, 0.1, 0.6);
}

// ================================================================= 4. "And a smell." — the stink cloud
function shSmell(t) {
  const camX = jogX(Math.min(t, BT.smell + 0.4)) + 100;
  const cam = camAt(camX, 690, 1.32);
  const jx = jogX(t), sm = seg(t, BT.smell - 0.1, BT.smell + 0.15);
  const sock = { x: jx + 210 - 60 * sm, y: 690 + Math.sin(t * 7) * 10 - 20 * sm, s: 0.55 };
  if (t > BT.smell + 0.3) { sock.x = jogX(BT.smell + 0.3) + 150 + 120 * seg(t, BT.smell + 0.3, CUT.chant1); sock.y -= 160 * ease.inOut(seg(t, BT.smell + 0.5, CUT.chant1)); }
  const jface = sm > 0 ? { name: 'yuck', fx: ['sweat'] } : 'scared';
  const jog = jogger(t, { face: jface, ...(sm > 0 ? { armL: 130, bendL: 110, lean: -8 } : {}) });
  const cloudX = jogX(BT.smell + 0.05) + 20;
  let after = jog + BR.calzino({ x: sock.x, y: sock.y, s: sock.s, t, pose: 'fly', face: sm > 0 ? 'sneaky' : 'grin', stink: 0.6 + 0.4 * sm, flap: sockFlap(t), shadow: false });
  after += E.stinkCloud(cloudX, 560, seg(t, BT.smell - 0.05, BT.smell + 0.45), t, 1.1, 3, seg(t, CUT.chant1 - 0.4, CUT.chant1 + 0.2));
  let o = street(t, cam, { coins: 0.2 }, { after });
  o += tint('#7BD35A', 0.12 * bump(t, BT.smell, BT.smell + 0.9));
  return o + whip(t, CUT.smell, -1, 0.08);
}

// ================================================================= 5. CHANT "Calzino... VOLANTE!" — the loop-de-loop + the card
function shChant1(t) {
  const cam = keys(t, [[CUT.chant1, camAt(1150, 330, 1.05)], [CUT.van, camAt(1170, 300, 1.12)]], ease.inOut);
  let o = street(t, cam, { coins: 0.2 }, crowdSlots(t, CUT.reveal, cam));
  // the sock (screen space): a loop, then a proud hover
  const th = PH * ease.inOut(seg(t, BT.loop0, BT.loop1));
  const cx = 640, cy = 640, r = 210;
  let x = cx - r * Math.sin(th), y = cy + r * Math.cos(th);
  const settle = ease.out(seg(t, BT.loop1, BT.loop1 + 0.5));
  x = lerp(x, 600, settle); y = lerp(y, 800, settle) + Math.sin(t * 6) * 10 * settle;
  const rot = (th * 180) / Math.PI, s = 1.15;
  const sockSvg = BR.calzino({ x: 0, y: 140 * s, s, t, pose: 'fly', face: t > BT.volante ? 'grin' : 'happy', stink: 0.6, flap: sockFlap(t), shadow: false });
  o += S.g(sockSvg, `translate(${f(x)} ${f(y)}) rotate(${f(th < PH - 0.01 ? rot : 0)})`);
  // its loop trail
  const tk = seg(t, BT.loop0, BT.loop1 + 0.3);
  if (tk > 0 && tk < 1) o += S.circle(cx, cy, r + 30, { fill: 'none', stroke: '#C9FF9A', 'stroke-width': 18, opacity: f(0.35 * Math.sin(tk * Math.PI)), 'stroke-dasharray': '40 30' });
  o += B.earner({ x: x - 20, y: y - 270, t, perSec: 300, t0: BT.volante + 0.1, period: 0.5, s: 1.0, rarity: 'epic', k: seg(t, BT.volante, BT.volante + 0.3) });
  o += B.chant({ line: A(2), rarity: 'epic', t, y: 250 });
  o += B.card({ key: 'calzino', x: 1490, y: 650, s: 0.78, t, rot: 6, k: seg(t, BT.volante + 0.2, BT.volante + 0.7), out: seg(t, CUT.van - 0.2, CUT.van - 0.02) });
  const sh = K.shake(t, w1(2, 'VOLANTE') - 0.2, 0.45, 12);
  if (sh.sx || sh.sy) o = S.g(o, `translate(${f(sh.sx)} ${f(sh.sy)})`);
  return o + smash(t, CUT.chant1, 0.1, 0.5);
}

// ================================================================= 6. THE VAN → "A fridge." (snap-zoom)
const rexRise = (t) => 330 * (1 - ease.outBack(seg(t, BT.rise0, BT.rise1)));
function shVan(t) {
  const pose = { x: REXB.x, y: REXB.y + rexRise(t), s: REXB.s, t };
  const head = BR.anchor('frigorifero', { ...pose, y: REXB.y }, 'head');
  const snap = ease.inOut(seg(t, BT.snap, BT.snap + 0.22));
  const c0 = keys(t, [[CUT.van, camAt(2690, 640, 1.04)], [BT.snap, camAt(2730, 610, 1.16)]], ease.inOut);
  const c1 = camAt(head.x - 10, head.y + 120, 2.5);
  let cam = { zoom: lerp(c0.zoom, c1.zoom, snap), x: lerp(c0.x, c1.x, snap), y: lerp(c0.y, c1.y, snap) };
  cam = shakeCam(cam, t, [[BT.snap + 0.2, 0.3, 8]]);
  const brow = 0.9 * (bump(t, BT.fridge + 0.05, BT.fridge + 0.45) + bump(t, BT.fridge + 0.5, BT.fridge + 0.85));
  const look = t < BT.snap ? [-0.45, -0.5] : [0, 0];
  let rex = BR.frigorifero({ ...pose, face: t < BT.snap ? 'hungry' : 'happy', brow, look });
  if (rexRise(t) > 1) rex = E.clipRect(-6000, -3000, 14000, 3925, rex);           // rising from behind the van: nothing below its roofline
  const cs = crowdSlots(t, CUT.reveal, cam, { clear: [2250, 3500] });
  let o = street(t, cam, { coins: 0.25 }, { ...cs, road: cs.road + rex });
  if (t > BT.fridge) { const [hx, hy] = toScr(cam, head.x + 40, head.y - 30); o += star4(hx + 150, hy - 70, 40 * bump(t, BT.fridge + 0.1, BT.fridge + 0.5), t * 300, '#FFFFFF'); }
  o += badge('legendary', t, BT.legend, BT.snap + 0.1);
  o += zoomLines(960, 540, 0.7 * bump(t, BT.snap, BT.snap + 0.35), t);
  return o + whip(t, CUT.van, 1, 0.1);
}

// ================================================================= 7. "That is also a T-rex." — stomp out, ROAR, eat the van's stock
const REXF = { x: 3330, y: 990, s: 0.5 };
function rexPose(t) {
  const u = seg(t, BT.walk0, BT.walk1);
  const x = lerp(REXB.x, REXF.x, ease.out(u)), y = lerp(REXB.y, REXF.y, ease.in(u)), s = lerp(REXB.s, REXF.s, ease.in(u));
  return { x, y, s, front: u > 0.55, walking: u > 0 && u < 1 };
}
function shTrex(t) {
  const rp = rexPose(t);
  let cam = keys(t, [[CUT.trex, camAt(2990, 610, 0.9)], [BT.roar, camAt(3040, 600, 0.98)], [BT.eat0 - 0.2, camAt(3060, 610, 1.02)], [BT.eat0 + 0.45, camAt(3120, 650, 1.32)]], ease.inOut);
  const stomps = [BT.walk0 + 0.25, BT.walk0 + 0.62, BT.walk1 - 0.05];
  cam = shakeCam(cam, t, [...stomps.map((s) => [s, 0.25, 9]), [BT.roar, 0.8, 22]]);
  // the three gulps: ice creams fly out of the serving window into the jaw
  const j = clamp(Math.floor((t - BT.eat0) / BT.eatDur), 0, 2);
  const eatK = t < BT.eat0 ? 0 : seg(t, BT.eat0 + j * BT.eatDur, BT.eat0 + (j + 1) * BT.eatDur);
  const roar = t >= BT.roar && t < BT.roar + 0.9;
  const opts = { x: rp.x, y: rp.y, s: rp.s, t, pose: rp.walking ? 'stomp' : roar ? 'roar' : 'stand', face: roar ? 'angry' : t > BT.eat0 ? 'chomp' : 'hungry' };
  if (t >= BT.eat0) Object.assign(opts, { eat: eatK, food: j === 1 ? ICE2 : ICE, face: undefined });
  const rex = BR.frigorifero(opts);
  const vanEaten = ease.inOut(seg(t, BT.eat0 + 0.6, BT.eat0 + 3 * BT.eatDur));
  const cs = crowdSlots(t, CUT.reveal, cam);
  const slots = { ...cs };
  if (rp.front) slots.after += rex; else slots.road += rex;
  // the coins: +$2,500 after each gulp
  const ca = BR.anchor('frigorifero', { x: rp.x, y: rp.y, s: rp.s, t }, 'coin');
  for (let i = 0; i < 3; i++) slots.after += B.coinPop({ x: ca.x, y: ca.y, age: t - (BT.eat0 + (i + 0.95) * BT.eatDur), value: 2500, s: 1.4, seed: i });
  let o = street(t, cam, { coins: 0.25, vanEaten }, slots);
  if (roar) {
    const m = BR.anchor('frigorifero', { x: rp.x, y: rp.y, s: rp.s, t, pose: 'roar' }, 'mouth');
    const [mx, my] = toScr(cam, m.x, m.y);
    o += zoomLines(mx, my, 0.85 * bump(t, BT.roar, BT.roar + 0.9), t, '#FFFFFF', 20, 260);
    o += E.burstWord('ROAR!', mx - 380, my - 220, seg(t, BT.roar + 0.05, BT.roar + 0.3) * (1 - seg(t, BT.roar + 0.75, BT.roar + 0.9)), { size: 100, rot: -10 });
  }
  return o + smash(t, CUT.trex, 0.1, 0.5);
}

// ================================================================= 8. CHANT "Frigorifero... REX!" — low hero angle + card + BURP
function shChant2(t) {
  let cam = keys(t, [[CUT.chant2, camAt(3590, 520, 1.3)], [BT.rex, camAt(3580, 500, 1.38)], [CUT.slide, camAt(3590, 510, 1.42)]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.rex, 0.7, 20]]);
  const roar = t >= BT.rex && t < BT.rex + 0.85;
  const burp = seg(t, BT.burp, BT.burp + 0.95);
  const rex = BR.frigorifero({ ...REXF, t, pose: roar ? 'roar' : 'stand', face: roar ? 'angry' : burp > 0 ? 'satisfied' : 'satisfied', burp: burp > 0 && burp < 1 ? burp : undefined, brow: roar ? -0.6 : 0.3 });
  const cs = crowdSlots(t, CUT.reveal, cam);
  let o = street(t, cam, { coins: 0.25, vanEaten: 1 }, { ...cs, after: cs.after + rex });
  const ca = BR.anchor('frigorifero', { ...REXF, t }, 'card');
  const [cx, cy] = toScr(cam, ca.x, ca.y);
  o += B.earner({ x: cx, y: cy + 10, t, perSec: 2500, t0: BT.rex + 0.3, period: 0.6, s: 0.95, rarity: 'legendary', k: seg(t, BT.rex + 0.2, BT.rex + 0.5) });
  if (roar) { const m = BR.anchor('frigorifero', { ...REXF, t, pose: 'roar' }, 'mouth'); const [mx, my] = toScr(cam, m.x, m.y); o += zoomLines(mx, my, 0.8 * bump(t, BT.rex, BT.rex + 0.85), t, '#FFE7A0', 20, 300); }
  o += B.chant({ line: A(4), rarity: 'legendary', t, x: 1230, y: 250, s: 0.86 });
  o += B.card({ key: 'frigorifero', x: 1500, y: 700, s: 0.72, t, rot: 5, k: seg(t, BT.rex + 0.25, BT.rex + 0.75), out: seg(t, CUT.slide - 0.4, CUT.slide - 0.1) });
  if (burp > 0) o += B.cashPop({ x: cx + 120, y: cy + 140, age: t - BT.burp - 0.3, value: 2500, s: 1.2 });
  return o + whip(t, CUT.chant2, 1, 0.1);
}

// ================================================================= 9. THE PANCAKE PENGUIN — the syrup slide, pops up, waves
const PEN = { y: 884, s: 0.423 };
const PEN_X0 = 2180;
const penX = (t) => { const tStop = BT.stand; const u = Math.min(t, tStop) - CUT.slide; const v = 470; return PEN_X0 - v * u + (t > tStop ? -60 * ease.out(seg(t, tStop, tStop + 0.3)) : 0); };
function shSlide(t) {
  const px = penX(t), standing = t >= BT.stand;
  const kz = ease.inOut(seg(t, BT.cakes - 0.15, BT.cakes + 0.3)) * (1 - ease.inOut(seg(t, BT.stand - 0.2, BT.stand + 0.3)));
  const kp = ease.inOut(seg(t, BT.stand, BT.penguin + 0.2));
  let cam = camAt(px + lerp(100, 20, kz) - 20 * kp, lerp(810, 820, kz) - 10 * kp, lerp(2.3, 2.9, kz) + 0.3 * kp);
  cam = shakeCam(cam, t, [[BT.stand + 0.18, 0.25, 8]]);
  let pen;
  if (!standing) pen = BR.pancakini({ x: px, y: PEN.y, s: PEN.s, t, pose: 'slide', face: kz > 0.3 ? 'excited' : 'joy', wobble: 1 + 1.5 * kz });
  else {
    const hop = seg(t, BT.stand, BT.stand + 0.32), lift = 90 * Math.sin(hop * Math.PI);
    const wave = t >= BT.penguin - 0.1;
    const bo = boing(t, BT.stand + 0.32, 0.25);
    pen = S.g(BR.pancakini({ x: 0, y: 0, s: PEN.s, t, pose: wave ? 'wave' : 'stand', face: wave ? 'joy' : 'excited', wobble: 1.6 }), `translate(${f(px)} ${f(PEN.y - lift)}) scale(${f(bo.sx || 1)} ${f(bo.sy || 1)})`);
  }
  const trailEnd = PEN_X0 + 260;
  let road = BR.syrupTrail([[px + 30, PEN.y + 4], [lerp(px, trailEnd, 0.5), PEN.y + 6], [trailEnd, PEN.y + 4]], { s: PEN.s, k: 1 }) + pen;
  // syrup droplets flicked off the stack while sliding
  if (!standing) for (let i = 0; i < 6; i++) { const ph = (t * 2.2 + i / 6) % 1; road += S.circle(px + 60 + ph * 220, PEN.y - 60 - 120 * Math.sin(ph * Math.PI) + i * 4, 9 * (1 - ph) + 2, { fill: '#C9741E', stroke: '#151515', 'stroke-width': 3 }); }
  const cs = crowdSlots(t, CUT.reveal, cam, { clear: [px - 900, px + 900] });
  let o = street(t, cam, { coins: 0.2 }, { ...cs, road: cs.road + road });
  if (!standing) o += E.speedStreaks(t, 0.4 * (1 - kz), 1, '#FFFFFF', 10, 9);
  if (standing) {
    const pa = BR.anchor('pancakini', { x: px, y: PEN.y, s: PEN.s, t }, 'card');
    const [nx, ny] = toScr(cam, pa.x, pa.y);
    o += B.nameplate({ key: 'pancakini', x: nx, y: ny - 10, s: 0.8, t, k: seg(t, BT.penguin + 0.1, BT.penguin + 0.45) });
    o += B.popRhythm({ x: nx + 150, y: ny - 40, t, t0: BT.penguin + 0.3, period: 0.6, value: 25, s: 1.1 });
  }
  o += badge('rare', t, BT.rare, BT.cakes + 0.4);
  return o + whip(t, CUT.slide, -1, 0.1);
}

// ================================================================= 10. "Nobody asked for this." — SPLAT on the lens
function shNobody(t) {
  const cam = camAt(penX(CUT.nobody) + 170, 760, 1.75);
  const px = penX(t);
  let road = BR.syrupTrail([[px + 30, PEN.y + 4], [PEN_X0 + 260, PEN.y + 4]], { s: PEN.s, k: 1 });
  const flying = t >= BT.drop;
  if (!flying) road += BR.pancakini({ x: px, y: PEN.y, s: PEN.s, t, pose: 'wave', face: 'happy' });
  const cs = crowdSlots(t, CUT.reveal, cam, { clear: [px - 1200, px + 1200] });
  let o = street(t, cam, { coins: 0.2 }, { ...cs, road: cs.road + road });
  if (flying) {
    const [sx0, sy0] = toScr(cam, px, PEN.y);
    const u = seg(t, BT.drop, BT.splat);
    if (t < BT.splat) {
      const e = Math.pow(u, 2.6), sc = lerp(PEN.s * 1.3, 5.4, e);
      const x = lerp(sx0, 960, ease.inOut(u)), y = lerp(sy0, 1420, e);
      o += S.g(BR.pancakini({ x: 0, y: 0, s: 1, t, pose: 'stand', face: 'excited', wobble: 2 }), `translate(${f(x)} ${f(y)}) rotate(${f(-10 + 4 * Math.sin(t * 30))}) scale(${f(sc)})`);
      o += zoomLines(960, 540, 0.6 * u, t);
    } else {
      const a = t - BT.splat, dy = 520 * a * a + 60 * a;
      const sq = 1 - Math.exp(-a * 10) * 0.2;
      o += S.g(BR.pancakini({ x: 0, y: 0, s: 1, t, pose: 'stand', face: 'joy', wobble: 0.3 }), `translate(960 ${f(1420 + dy)}) scale(${f(5.6 * (1.34 - 0.1 * sq))} ${f(5.6 * (0.8 + 0.06 * sq))})`);
      o += E.syrupLens(seg(t, BT.splat, BT.splat + 0.12), a, 3);
      o += K.C.whiteFlash(0.6 * (1 - seg(a, 0, 0.12)));
    }
  }
  const sh = K.shake(t, BT.splat, 0.4, 18);
  return (sh.sx || sh.sy ? S.g(o, `translate(${f(sh.sx)} ${f(sh.sy)})`) : o);
}

// ================================================================= 11. THE MYTHIC on the wires → the whole street goes dark
const snailX = (t) => 960 - 30 * (t - CUT.wires);
function darkFn(t, xs) { if (t < BT.off) return 1; const r = (t - BT.off) * 3100; return (x) => (Math.abs(x - xs) < r ? 0 : 1); }
function shWires(t) {
  const xs = snailX(t), ys = SP.wireY(1, xs) + 4;
  let cam = keys(t, [[CUT.wires, camAt(900, 560, 0.85)], [CUT.wires + 0.55, camAt(xs + 60, 30, 1.22)], [BT.bite, camAt(xs + 50, 40, 1.3)], [BT.street + 0.25, camAt(1650, 380, 0.72)], [CUT.tv, camAt(1660, 380, 0.7)]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.off, 0.3, 10]]);
  const on = t < BT.off || t >= BT.back;
  const flare = bump(t, BT.mythic - 0.05, BT.mythic + 0.7);
  const munch = t >= BT.bite && t < BT.off + 0.2 ? 1 : 0;
  const glow = t < BT.off ? 1 : t >= BT.back ? (Math.floor((t - BT.back) * 14) % 3 === 0 && t < BT.back + 0.25 ? 0.3 : 1) : 0;
  const pose = { x: xs, y: ys, s: 0.17, t, glow, face: t >= BT.back ? 'smug' : munch ? 'munch' : flare > 0.2 ? 'surprised' : 'sleepy', munch };
  const dk = darkFn(t, xs);
  const snail = BR.lampadina(pose);
  const cs = crowdSlots(t, CUT.reveal, cam);
  const slots = { ...cs };
  if (!on) slots.back += snail;
  let o = street(t, cam, { coins: 0.2, lamps: dk, windows: dk, farLights: t > BT.off + 0.5 ? 0.1 : undefined }, slots);
  const dark = 0.45 * seg(t, BT.off, BT.off + 0.8);
  o += tint('#03040E', dark);
  if (on) o += view(cam, snail);
  // the flare on "Mythic", sparks on the bite, the nameplate
  const ca = BR.anchor('lampadina', pose, 'card'), hd = BR.anchor('lampadina', pose, 'head');
  const [hx, hy, z] = toScr(cam, hd.x, hd.y + 140);
  if (flare > 0) for (let i = 0; i < 3; i++) o += S.circle(hx, hy, (120 + 160 * i) * z * 0.7 * (0.6 + flare), { fill: '#FFE58A', opacity: f(0.16 * flare) });
  if (munch) { const m = BR.anchor('lampadina', pose, 'mouth'); const [mx, my] = toScr(cam, m.x, m.y + 6); for (let i = 0; i < 6; i++) o += star4(mx + (hash(i + Math.floor(t * 20)) - 0.5) * 110, my + (hash(i * 3 + Math.floor(t * 20)) - 0.5) * 70, 16 + 16 * hash(i * 7 + Math.floor(t * 20)), t * 500, '#FFF36B'); }
  const [nx, ny] = toScr(cam, ca.x, ca.y);
  o += B.nameplate({ key: 'lampadina', x: nx, y: ny + 70, s: 0.85, t, k: seg(t, BT.mythic + 0.05, BT.mythic + 0.4), out: seg(t, BT.bite - 0.1, BT.bite + 0.15) });
  o += badge('mythic', t, BT.mythic, BT.bite + 0.1, 960, 980, 1.4);
  if (t >= BT.off) o += K.C.whiteFlash(0.25 * (1 - seg(t, BT.off, BT.off + 0.1)));
  if (t >= BT.off && t < BT.off + 0.6) o += E.burstWord('CLICK.', 1500, 260, seg(t, BT.off, BT.off + 0.1) * (1 - seg(t, BT.off + 0.45, BT.off + 0.6)), { size: 84, bg: '#2A2638', col: '#FFFFFF', rot: 8 });
  return o + whip(t, CUT.wires, 1, 0.08);
}

// ================================================================= 12. THE SHOP TV in the dark → THE NEWS
const TV = SP.shopTV;
function footage(t) {
  // the BREAKING NEWS monitor in the studio shows the street: the fridge-rex at the van (studio coords)
  const M = NS.screen;
  let g = S.rect(M.x, M.y, M.w, M.h, 0, { fill: '#1B2550' });
  g += S.rect(M.x, M.y + M.h * 0.72, M.w, M.h * 0.28, 0, { fill: '#2A2F45' });
  g += S.circle(M.x + M.w * 0.8, M.y + 60, 34, { fill: '#FFF1B8' });
  g += BR.frigorifero({ x: M.x + M.w * 0.3, y: M.y + M.h * 0.95, s: 0.19, t, chomp: true });
  g += BR.calzino({ x: M.x + M.w * 0.72, y: M.y + M.h * 0.62, s: 0.32, t, pose: 'fly', shadow: false, lod: 0 });
  g += B.coinRain({ t, density: 0.12, rect: [M.x, M.y, M.w, M.h], r: 12, seed: 5 });
  g += S.rect(M.x + 16, M.y + 16, 96, 34, 8, { fill: '#E8344A' }) + TF('LIVE', M.x + 64, M.y + 43, 26, '#FFFFFF');
  return g;
}
function studio(t, cam, anchorPose = {}) {
  const shuffle = seg(t, BT.by, BT.by + 0.6) * (1 - seg(t, CUT.anchor - 0.1, CUT.anchor + 0.2));
  const losing = lerp(0, 0.6, seg(t, BT.honestly, A(7).b));
  const anc = actor('anchor', t, { ...NS.anchor, papers: true, shuffle, losingIt: losing, ...anchorPose });
  return ST.newsStudio.compose(t, { screen: footage(t), alert: seg(t, BT.overrun, BT.overrun + 0.4) }, anc, gommarello(t), cam);
}
function gommarello(t) {
  const u = seg(t, BT.these - 0.35, BT.these + 0.05);
  if (u <= 0) return '';
  const sh = CAST.toScreen('anchor', NS.anchor, [118, -540]);
  const x = lerp(1320, sh[0], u), y = lerp(1180, sh[1], ease.out(u)) - 220 * Math.sin(u * Math.PI);
  const bo = boing(t, BT.these + 0.05, 0.3);
  let g = S.g(BR.gommarello({ x: 0, y: 0, s: 0.8, t, pose: 'idle' }), `translate(${f(x)} ${f(y)}) scale(${f(bo.sx || 1)} ${f(bo.sy || 1)})`);
  return g;
}
const headline = (t) => (t < CUT.anchor ? 'TOWN OVERRUN BY...' : "WE HONESTLY DON'T KNOW WHAT THESE ARE");
function shTV(t) {
  if (t >= CUT.news) return shNews(t);
  const cam = keys(t, [[CUT.tv, camAt(3520, 560, 1.12)], [CUT.tv + 1.05, camAt(TV.x + TV.w / 2, TV.y + TV.h / 2, 3.6)], [CUT.news, camAt(TV.x + TV.w / 2, TV.y + TV.h / 2, 1920 / TV.w)]], ease.inOut);
  const dk = () => 0;
  let o = street(t, cam, { coins: 0.2, lamps: dk, windows: dk, farLights: 0.05 }, crowdSlots(t, CUT.reveal, cam));
  o += tint('#03040E', 0.42);
  // the TV glow on the window + the pavement
  const [gx, gy, z] = toScr(cam, TV.x + TV.w / 2, TV.y + TV.h / 2);
  o += S.ellipse(gx, gy, 260 * z, 170 * z, { fill: '#8FB8FF', opacity: 0.12 }) + S.ellipse(gx, gy, 160 * z, 100 * z, { fill: '#BFD6FF', opacity: 0.12 });
  o += view(cam, B.newsFrame({ t, x: TV.x, y: TV.y, w: TV.w, h: TV.h, inner: studio(t, { zoom: 1 }), headline: headline(t), sub: 'LIVE: JUNIPER LANE', k: seg(t, BT.breaking - 0.35, BT.breaking + 0.4) }));
  return o + whip(t, CUT.tv, 1, 0.08);
}
function shNews(t) {
  const cam = keys(t, [[CUT.news, { zoom: 1, x: 0, y: 0 }], [CUT.anchor, { zoom: 1.08, x: -60, y: 0 }]], ease.inOut);
  return B.newsFrame({ t, inner: studio(t, cam), headline: headline(t), sub: 'LIVE: JUNIPER LANE', k: 1 });
}
function shAnchor(t) {
  const cam = keys(t, [[CUT.anchor, ST.SPOTS.newsStudio.cams.anchor], [CUT.every, { ...ST.SPOTS.newsStudio.cams.anchor, zoom: 1.62, x: -170 }]], ease.inOut);
  const nerv = seg(t, BT.honestly, BT.honestly + 0.3);
  const face = t > BT.are + 0.3 ? { name: 'nervous', fx: ['sweat'] } : undefined;
  let o = B.newsFrame({ t, inner: studio(t, cam, face ? { face } : {}), headline: headline(t), sub: 'LIVE: JUNIPER LANE', k: 1 });
  // the bubble POP
  const pk = seg(t, BT.are + 0.25, BT.are + 0.55);
  if (pk > 0 && pk < 1) o += E.burstWord('POP!', 1450, 330, pk < 0.7 ? 1 : 1 - (pk - 0.7) / 0.3, { size: 90, bg: '#FF8FC8', rot: 10 });
  return o + smash(t, CUT.anchor, 0.08, 0.4) + (nerv > 0 ? '' : '');
}

// ================================================================= 13. "every single one of them" — four rarity panels
const PANELS = [
  { key: 'pancakini', rar: 'rare', bg: '#1D4FB0', bg2: '#3D8BFF', v: 25, pose: 'wave', h: 330 },
  { key: 'calzino', rar: 'epic', bg: '#5A1E9E', bg2: '#A24BFF', v: 300, pose: 'fly', h: 300 },
  { key: 'frigorifero', rar: 'legendary', bg: '#A8620A', bg2: '#FFB020', v: 2500, pose: 'stand', h: 430 },
  { key: 'lampadina', rar: 'mythic', bg: '#A3123E', bg2: '#FF3D6E', v: 40000, pose: 'glide', h: 360 },
];
function shEvery(t) {
  let o = E.raysBg(960, 540, '#1A0B33', '#2C1650', t, 0.6);
  const N = PANELS.length, pw = 1920 / N, sl = 70;
  PANELS.forEach((p, i) => {
    const t0 = BT.panels[i] - 0.06, k = seg(t, t0, t0 + 0.22);
    if (k <= 0) return;
    const x0 = i * pw, x1 = x0 + pw, cx = (x0 + x1) / 2;
    const dy = 1100 * (1 - ease.outBack(k));
    const d = `M${f(x0 + sl)} ${f(dy)}H${f(x1 + sl)}L${f(x1 - sl)} ${f(1080 + dy)}H${f(x0 - sl)}Z`;
    let inner = E.raysBg(cx, 520 + dy, p.bg, p.bg2, t + i, 0.45, 14, i % 2 ? -18 : 18);
    const bob = Math.sin(t * 4 + i) * 10;
    inner += BR.fit(p.key, { x: cx, y: 900 + dy + bob, w: pw * 0.92, h: p.h + 120, t, pose: p.pose, glow: 1, face: p.key === 'lampadina' ? 'happy' : undefined, shadow: false });
    const bmp = B.rhythmBump(t, t0 + 0.25, 0.5);
    inner += B.perSec({ x: cx, y: 230 + dy, value: p.v, t, s: 1.05, k: seg(t, t0 + 0.1, t0 + 0.35), bump: bmp, rarity: p.rar });
    inner += B.popRhythm({ x: cx + 40, y: 470 + dy, t, t0: t0 + 0.25, period: 0.5, value: p.v / 2, s: 1.3, seed: i });
    inner += B.rarityBadge({ rarity: p.rar, x: cx, y: 905 + dy, s: 1.3, t });
    o += E.clipPoly(d, inner);
    o += S.path(d, { fill: 'none', stroke: '#151515', 'stroke-width': 16, 'stroke-linejoin': 'round' }) + S.path(d, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 5, opacity: 0.8 });
    o += K.C.whiteFlash(0);
    if (k < 1) o += S.path(d, { fill: '#FFFFFF', opacity: f(0.5 * (1 - k)) });
  });
  return o + smash(t, CUT.every, 0.1, 0.5);
}

// ================================================================= 14. "makes money." — every creature bursts coins
function bigCast(t, t0, cam, o = {}) {
  // the fridge-rex by the van, the snail on the wires, the penguin on the road, the sock over the street
  const out = { back: '', road: '', after: '' };
  const sx = 760, sn = { x: sx, y: SP.wireY(0, sx) + 4, s: 0.13, t, glow: 1, face: 'happy' };
  out.back += BR.lampadina(sn);
  out.after += BR.frigorifero({ ...REXF, t, chomp: true, face: 'happy' });
  out.road += BR.pancakini({ x: 2050, y: PEN.y, s: PEN.s, t, pose: 'wave', face: 'joy' });
  const skx = 1500 + Math.sin(t * 1.3) * 160, sky = 640 + Math.sin(t * 2.1) * 40;
  out.after += BR.calzino({ x: skx, y: sky, s: 0.5, t, pose: 'fly', face: 'grin', stink: 0.5, flap: t * PH * 2.4, shadow: false });
  if (o.burst !== undefined && t >= o.burst) {
    const a = t - o.burst;
    const pts = [[sx + 80, SP.wireY(0, sx) - 260, 40000, 0], [3330, 260, 2500, 1], [2050, 740, 25, 2], [skx - 20, sky - 180, 300, 3]];
    for (const [x, y, v, i] of pts) {
      out.after += B.coinBurst({ x, y, age: a - i * 0.04, n: 14, power: 1300, r: 26, floorY: 990, seed: 20 + i * 7 });
      out.after += B.cashPop({ x, y: y - 40, age: a - 0.1 - i * 0.04, value: v, s: 1.6, life: 1.4 });
    }
  }
  return out;
}
function shMoney(t) {
  const cam = keys(t, [[CUT.money, camAt(2150, 600, 0.84)], [CUT.second, camAt(2150, 620, 0.92)]], ease.inOut);
  const cs = crowdSlots(t, CUT.reveal, cam, { burst: BT.money });
  const bc = bigCast(t, CUT.money, cam, { burst: BT.money });
  let o = street(t, cam, { coins: lerp(0.25, 0.33, seg(t, BT.money, BT.money + 0.6)) }, { yard: cs.yard, back: cs.back + bc.back, road: cs.road + bc.road, after: cs.after + bc.after });
  o += B.coinRain({ t, density: 0.22 * seg(t, BT.money + 0.2, BT.money + 0.8), seed: 11 });
  o += zoomLines(960, 540, 0.5 * bump(t, BT.money, BT.money + 0.5), t, '#FFE58A');
  return o + whip(t, CUT.money, 1, 0.1) + smash(t, BT.money, 0.08, 0.35);
}

// ================================================================= 15. "Every. Second." — the coin rain → ankle-deep + the cash counter
function shSecond(t) {
  let cam = keys(t, [[CUT.second, camAt(1180, 760, 1.25)], [BT.second, camAt(1200, 740, 1.12)], [CUT.sky, camAt(1260, 700, 1.0)]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.second, 0.35, 12]]);
  const deep = seg(t, BT.second - 0.05, BT.second + 0.35);
  const coins = deep > 0 ? lerp(0.33, 0.66, deep) : 0.33;
  // the jogger again — wading through the coins, delighted
  const jx = 880 + 240 * (t - CUT.second);
  const ph = (t - CUT.second) * 12;
  const jog = actor('jogger', t, { x: jx, y: 990, s: 0.5, view: 'side', flip: true, ...ACT.run(ph, 0.8), face: deep > 0.5 ? { name: 'rich', eyes: { type: 'coin' } } : 'shocked' });
  let after = jog + (deep > 0.2 ? ST.coinFeet(jx, 990, 0.5, 3, 0.15) : '');
  for (let i = 0; i < 6; i++) { const ts = CUT.second + i * Math.PI / 12; if (t > ts) after += B.coinBurst({ x: jx + (i % 2 ? 20 : -20), y: 990, age: t - ts, n: 5, power: 500, r: 14, floorY: 1000, seed: i * 9 }); }
  const cs = crowdSlots(t, CUT.reveal, cam, { pops: CUT.second });
  let o = street(t, cam, { coins }, { ...cs, after: cs.after + after });
  o += B.coinRain({ t, density: lerp(0.35, 0.75, seg(t, BT.every2 - 0.1, BT.every2 + 0.2)) * (1 - 0.4 * seg(t, CUT.sky - 0.8, CUT.sky)), seed: 13, speed: 700 });
  const ck = seg(t, BT.second - 0.05, BT.second + 0.25);
  if (ck > 0) o += B.cashCounter({ x: 960, y: 150, value: Math.round(42826 * 31 + 42826 * 7 * ease.out(seg(t, BT.second, CUT.sky))), roll: 0.4, from: 0, k: ck, t, perSec: 42826, s: 1.05, anchor: 'center', bump: bump(t, BT.second, BT.second + 0.4) });
  o += E.burstWord('EVERY.', 1440, 330, seg(t, BT.every2, BT.every2 + 0.12) * (1 - seg(t, BT.second - 0.1, BT.second)), { size: 120, bg: '#2FBF4F', col: '#FFFFFF', rot: -8 });
  o += E.burstWord('SECOND.', 1500, 470, seg(t, BT.second, BT.second + 0.12) * (1 - seg(t, CUT.sky - 0.5, CUT.sky - 0.2)), { size: 104, bg: '#FFB020', col: '#FFFFFF', rot: 7 });
  return o + smash(t, CUT.second, 0.12, 0.7) + smash(t, BT.second, 0.1, 0.4);
}

// ================================================================= 16. "somewhere up there... the rarest one of all." — the moon
const MOON = SK.moon;
function dragonOnMoon(t) {
  const u = seg(t, BT.there + 0.05, CUT.roof + 0.4);
  const x = u < 0.32 ? lerp(-500, 1150, ease.out(u / 0.32)) : lerp(1150, 2300, ease.in((u - 0.32) / 0.68)), y = MOON.y + 40 + Math.sin(u * PH) * 28;
  const eye = 0.6 + 0.4 * Math.sin(t * 6) + bump(t, BT.rarest, BT.rarest + 0.6);
  return BR.spaghettone({ x, y, s: 0.11, t, pose: 'fly', silhouette: '#120C26', eyeGlow: clamp(eye, 0, 1), flip: true, amp: 1 });
}
function shSky(t) {
  let cam = keys(t, [[CUT.sky, { zoom: 1.0, x: 0, y: 40 }], [BT.there + 0.35, SK.cams.moon], [CUT.roof, { ...SK.cams.moon, zoom: 1.2 }]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.all + 0.2, 0.9, 7]]);
  const Lr = ST.skyline.layers(t, cam, { time: 'night', coins: 0.6, lights: ST.blink(t, { mode: 'wave', period: 2.2 }) });
  let o = Lr.bg + view(cam, dragonOnMoon(t), 0.04) + Lr.mid + Lr.fg;
  // SECRET "???" on "rarest"
  const bk = seg(t, BT.rarest - 0.05, BT.rarest + 0.25);
  if (bk > 0) {
    const fl = t < BT.rarest + 0.6 && Math.floor(t * 12) % 4 === 0 ? 0.4 : 1;
    o += S.g(B.rarityBadge({ rarity: 'secret', x: 0, y: 0, s: 1, t, text: 'SECRET · ???' }), tf(960, 700, 2.3 * ease.outBack(bk)), { opacity: f(fl) });
  }
  // parmesan flakes drifting down after "of all"
  const pk = seg(t, BT.all, BT.all + 0.6);
  if (pk > 0) { let d = ''; for (let i = 0; i < 26; i++) { const ph = (t * 0.25 + hash(i * 3.3)) % 1; const x = 200 + hash(i * 1.7) * 1520 + Math.sin(t * 2 + i) * 30, y = -40 + ph * 1160; d += `M${f(x)} ${f(y)}h10v7h-10Z`; } o += S.path(d, { fill: '#FFF4D6', opacity: f(0.8 * pk) }); }
  return o + whip(t, CUT.sky, -1, 0.1);
}

// ================================================================= 17. THE ROOF — the hero + Scatolino in the hood
const ROOF = SK.roof;
function heroPose(o = {}) { return { x: ROOF.x, y: ROOF.y, s: ROOF.s, pajamas: true, hood: 'down', ...o }; }
function scatInHood(t, pose, rise, o = {}) {
  // back view: he climbs up out of the hood (clipped at the hood's rim)
  const [ax, ay] = CAST.anchor('you', pose, 'hoodPocket');
  const k = pose.s;
  const sc = BR.scatolino({ x: ax, y: ay + (115 - 95 * rise) * k, s: pose.s, t, pose: 'stand', turn: 0, shadow: false, ...o });
  const d = `M${f(ax - 220 * k)} ${f(ay - 320 * k)}H${f(ax + 220 * k)}V${f(ay + 16 * k)}Q${f(ax)} ${f(ay + 40 * k)} ${f(ax - 220 * k)} ${f(ay + 16 * k)}Z`;
  return E.clipPoly(d, sc);
}
function scatBeside(t, pose, o = {}) {
  // front view: he peeks out from behind the hero's head (screen-right side, standing in the hood on the shoulder)
  const p = CAST.toScreen('you', pose, [232, -556]);
  return BR.scatolino({ x: p[0], y: p[1], s: pose.s, t, pose: 'stand', shadow: false, turn: 0.25, ...o });
}
function townChaos(t, cam, o = {}) {
  // world extras for the roof shots: the snail glowing on the power plant (k .7), the sock flying over the roofs (k .5),
  // the dragon over the moon (k .04), coin fountains from the far streets (k .5)
  let g = '';
  const P = SK.power;
  g += view(cam, dragonOnMoon(Math.min(t, CUT.roof + 0.3)), 0.04);
  const fl = o.flash ? (Math.floor(t * 3) % 2 ? 1 : 0.25) : 1;
  g += view(cam, BR.lampadina({ x: P.chimneys[0].x + 40, y: P.y - 30, s: 0.075, t, glow: fl, face: 'smug', pool: false }), 0.7);
  for (let i = 0; i < 3; i++) g += view(cam, B.coinFountain({ x: 300 + i * 650, y: 840, t: t + i, n: 12, power: 600, r: 12, floorY: 900, seed: 30 + i * 5 }), 0.5);
  const u = ((t * 0.12) % 1);
  g += view(cam, BR.calzino({ x: lerp(1900, -200, u), y: 520 + Math.sin(t * 2) * 30, s: 0.16, t, pose: 'fly', shadow: false, stink: 0.3, lod: 0 }), 0.5);
  return g;
}
function roofLayers(t, cam, o = {}) {
  return ST.skyline.layers(t, cam, { time: 'night', coins: 0.6, lights: o.lights || ST.blink(t, { mode: 'wave', period: 2.4 }) });
}
function shRoof(t) {
  const cam = keys(t, [[CUT.roof, camAt(660, 560, 1.85)], [CUT.close, camAt(650, 560, 2.05)]], ease.inOut);
  const sag = bump(t, BT.okay - 0.1, BT.okay + 0.6);
  const pose = heroPose({ view: 'back', bodyY: 10 * sag, headRot: -6 * sag + 3 * Math.sin(t * 1.3), armL: 6 + 4 * sag, armR: 6 + 4 * sag, volume: false });
  const rise = ease.outBack(seg(t, BT.peek, BT.peek + 0.45));
  const hero = actor('you', t, pose, { arms: false }) + scatInHood(t, pose, rise, { face: 'curious', look: [0, 0.1] });
  const Lr = roofLayers(t, cam);
  let o = Lr.bg + townChaos(t, cam) + Lr.mid + view(cam, hero) + Lr.fg;
  return o + whip(t, CUT.roof, 1, 0.1);
}
function shClose(t) {
  const out = ease.inOut(seg(t, BT.my - 0.05, BT.my + 0.55));
  const cIn = keys(t, [[CUT.close, camAt(650, 520, 2.75)], [BT.my, camAt(650, 515, 2.95)]], ease.inOut);
  const cOut = camAt(860, 560, 0.98);
  let cam = { zoom: lerp(cIn.zoom, cOut.zoom, out), x: lerp(cIn.x, cOut.x, out), y: lerp(cIn.y, cOut.y, out) };
  const rub = seg(t, CUT.close + 0.1, CUT.close + 0.35) * (1 - seg(t, BT.techn - 0.2, BT.techn));
  const finger = seg(t, BT.techn - 0.1, BT.techn + 0.15) * (1 - seg(t, BT.my - 0.1, BT.my + 0.1));
  const shrug = ease.outBack(seg(t, BT.fault - 0.1, BT.fault + 0.25));
  let face = { name: 'nervous', fx: ['sweat'] };
  if (t >= BT.my - 0.05) face = { name: 'nervous', mouth: 'grin', fx: ['sweat'] };
  const pose = heroPose({
    armR: lerp(lerp(8, 168, rub), 70, shrug), bendR: lerp(70 * rub, 70, shrug),
    armL: lerp(lerp(8, 128, finger), 70, shrug), bendL: lerp(36 * finger, 70, shrug),
    headRot: 5 * Math.sin(t * 1.7) - 6 * rub, bodyY: -8 * shrug, face, ...NV(cam.zoom),
  });
  const look = t < BT.techn ? [-0.7, -0.3] : t < BT.my ? [0, 0] : [-0.5, -0.2];
  const scat = scatBeside(t, pose, { face: t < BT.techn ? 'curious' : t < BT.my ? 'happy' : 'joy', look });
  const hero = scat + actor('you', t, pose, { arms: false });
  const Lr = roofLayers(t, cam, { lights: t > BT.my ? ST.blink(t, { mode: 'flash', period: 0.6 }) : undefined });
  let o = Lr.bg + townChaos(t, cam, { flash: t > BT.my }) + Lr.mid + view(cam, hero) + Lr.fg;
  // on "my fault." the sock buzzes past the lens + coins burst from the streets
  const su = seg(t, BT.fault + 0.15, BT.fault + 0.7);
  if (su > 0 && su < 1) o += BR.calzino({ x: lerp(-300, 2300, su), y: 1220 - 200 * Math.sin(su * Math.PI), s: 1.2, t, pose: 'fly', flip: true, face: 'grin', stink: 0.8, shadow: false, flap: t * PH * 2.4 });
  if (t > BT.my) o += view(cam, B.coinBurst({ x: 1450, y: 820, age: t - BT.my - 0.1, n: 24, power: 1100, r: 18, floorY: 1000, seed: 40 }) + B.coinBurst({ x: 260, y: 830, age: t - BT.my - 0.25, n: 20, power: 1000, r: 18, floorY: 1000, seed: 41 }), 0.5);
  return o + smash(t, CUT.close, 0.08, 0.4);
}

// ================================================================= 18. FREEZE → REWIND → TITLE
function shFreeze(t) {
  const tf0 = CUT.freeze - 0.001;
  const kb = 1 + 0.04 * ease.inOut(seg(t, CUT.freeze, CUT.rewind));
  let o = S.g(shClose(tf0), `translate(960 540) scale(${f(kb)}) translate(-960 -540)`);
  o += E.freezeLook(t, seg(t, CUT.freeze, CUT.freeze + 0.06));
  o += K.C.whiteFlash(0.7 * (1 - seg(t, CUT.freeze, CUT.freeze + 0.12)));
  return o;
}
const SHOTS = [
  [CUT.open, shOpen], [CUT.jog, shJog], [CUT.wings, shWings], [CUT.smell, shSmell], [CUT.chant1, shChant1], [CUT.van, shVan], [CUT.trex, shTrex],
  [CUT.chant2, shChant2], [CUT.slide, shSlide], [CUT.nobody, shNobody], [CUT.wires, shWires], [CUT.tv, shTV], [CUT.anchor, shAnchor],
  [CUT.every, shEvery], [CUT.money, shMoney], [CUT.second, shSecond], [CUT.sky, shSky], [CUT.roof, shRoof], [CUT.close, shClose],
];
function live(t) {
  let fn = SHOTS[0][1];
  for (const [t0, g] of SHOTS) if (t >= t0) fn = g;
  return fn(t);
}
const tcode = (x) => { const s = Math.max(0, x); const ff = Math.floor((s % 1) * 30); return `00:00:${String(Math.floor(s)).padStart(2, '0')}:${String(ff).padStart(2, '0')}`; };
function shRewind(t) {
  const u = seg(t, CUT.rewind, CUT.title - 0.05);
  const tr = CUT.freeze - 0.05 - (CUT.freeze - 0.05 - (CUT.reveal + 0.9)) * Math.pow(u, 1.7);
  const shrink = ease.in(seg(t, CUT.title - 0.42, CUT.title));
  let pic = live(tr);
  let o = '';
  if (shrink > 0) {
    // the picture backs away into a monitor
    const sc = lerp(1, 0.36, shrink);
    o += E.raysBg(960, 540, '#120A26', '#24123F', t, 0.5);
    o += S.rect(960 - 990 * sc, 540 - 590 * sc, 1980 * sc, 1180 * sc, 40 * sc, { fill: '#1E1A2E', stroke: '#151515', 'stroke-width': f(16 * sc + 4) });
    o += S.g(E.clipRect(0, 0, 1920, 1080, pic), `translate(960 540) scale(${f(sc)}) translate(-960 -540)`);
    o += S.rect(960 - 990 * sc, 540 + 590 * sc - 10, 1980 * sc, 60 * sc + 10, 0, { fill: '#1E1A2E', opacity: 0 });
    o += S.rect(960 - 70 * sc - 40, 540 + 590 * sc, 140 * sc + 80, 120 * sc, 0, { fill: '#2A2638', stroke: '#151515', 'stroke-width': 6, opacity: f(shrink) });
  } else o += pic;
  o += E.vhsRewind(t, 1, tcode(tr));
  o += K.C.whiteFlash(0.5 * (1 - seg(t, CUT.rewind, CUT.rewind + 0.1)));
  return o;
}
function shTitle(t) {
  const age = t - CUT.title;
  let o = E.titleCard(t, age);
  o += K.C.whiteFlash(1 - seg(t, CUT.title, CUT.title + 0.18));
  const sh = K.shake(t, CUT.title + 0.42, 0.35, 12);
  if (sh.sx || sh.sy) o = S.g(o, `translate(${f(sh.sx)} ${f(sh.sy)})`);
  // hand-over: white whip into SC 02
  o += K.C.whiteFlash(ease.in(seg(t, END - 0.16, END)));
  return o;
}

function scene(t) {
  if (t >= CUT.title) return shTitle(t);
  if (t >= CUT.rewind) return shRewind(t);
  if (t >= CUT.freeze) return shFreeze(t);
  return live(t);
}
function look(t) {
  if (t >= CUT.title) return { grade: null, vignette: 0.5 };
  if (t >= CUT.every && t < CUT.money) return { grade: null, vignette: 0.6 };
  if (t >= CUT.news && t < CUT.every) return { grade: null, vignette: 0.45 };
  return { grade: 'cool', vignette: 0.85 };
}
function captionY(t) {
  if (t >= CUT.news - 0.2 && t < CUT.every) return 790;     // above the news lower third
  if (t >= CUT.second && t < CUT.sky) return 1010;
  return 1010;
}

module.exports = { scene, look, captionY, CUT, BEATS: BT, BT };
