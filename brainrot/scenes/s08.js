// SC 08 · the SECRET (530.64 … 598.96). Midnight again: the desk clock flips to 00:00, the Lucky Hour game turns RED — "Warning.
// Secret brainrot spawning." (the SYSTEM pop-up types along) → the hero bolts up in bed, the belt shudders red, the room hums, the
// hazard band slams across → the monitor bulges and something HUGE squeezes out (meatball eyes, noodle coils) on "Spaghettone..." →
// outside: the roof bursts and the dragon ERUPTS out of the house on "DRAGONEEEE!" (rainbow chant, shingles flying, lightning) →
// it rears and roars parmesan at the moon → inside, the head peers down through the roof hole at the awed hero: "A Secret." →
// close-up, star eyes, the SECRET card slams in: "A REAL Secret." → the dragon over the house with its $1,000,000/s counter, the
// cash counter going insane, coins raining: "One million dollars a second." → the head at the bedroom window, licking its
// chops: "And it was hungry." … CHOMP → the hallway: Dad in plaid pajamas with his mug, sleepy: "Is the house supposed to be..."
// → close: "...making spaghetti noises?" while the noodle tail slides past the window behind him (SLUUURP) → the news: live
// sky footage of the dragon flying across the moon breathing parmesan snow over Brightvale ("Breaking news. A giant spaghetti
// dragon is now") → it lands on the City Hall dome ("sitting on City Hall"), the crowd looks up, every brainrot in the plaza
// runs wild → the studio: the anchor starts losing it ("Experts say it smells...") → close: "...delicious." (dreamy, napkin,
// fork + knife) → Mr. Grubb behind the coin river with his petunia pot: "MY PETUNIAS ARE COVERED IN PARMESAN!" → the roof (the
// cold-open moment, the hood EMPTY: Scatolino is gone), the dragon's shadow across the moon: "You had all the money in the
// world." → the street: a river of gold, cars and bins floating, the fridge-rex chomping, the sock diving, the penguin surfing:
// "And the whole town was drowning in it." — Mia bikes in → "You have to shut it down!" → the belt still pouring brainrots out
// of the window: "How do you stop the belt in the game?" → "...Rebirth." (dread, the rainbow rebirth icon behind him) →
// "Rebirth?" → he sits down: "You lose everything." → "The money." (the cash counter ✗) → "The base." (the lock sign ✗) → "Every
// single brainrot." (the card fan greys out one by one) → "Back to zero." (the counter rolls to $0) → "Every time I said 'one
// more'..." (the ghost of his old "JUST ONE MORE!") → "...there were ten more." (ten brainrots ride out of the window, ×10) →
// the house at night, pan to Lulu's window: "And in the room next door," → through the window: Lulu on her bed holding the
// empty shoe box → the dragon coiled around the house: "And the computer was buried" → the bedroom: the monitor buried under the
// coin mountain, brainrots asleep on it: "under a mountain of money." (hold; SC 09 cuts across town).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const CAST = require('../rig/cast');
const AC = require('./acting');
const E = require('./s08_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, view, actor } = K;
const { L } = K.V;
const { tf, TS, pop, sc, fade, shakeAll, hum, boing, camAt, toScr, whip, smash, flashCol, zoomLines, letterbox, dim, lightning, raysAt } = E;

const A = Array.from({ length: 15 }, (_, i) => L('08.' + i));
const T0 = K.V.scene('SC 08').start, END = K.V.scene('SC 09').start;     // == main.js RANGES for SC 08
const w = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;

// ================================================================= the cut list (all from the voice)
const CUT = {};
CUT.clock = T0;
CUT.warn = w(0, 'Secret') - 0.14;
CUT.squeeze = A[1].a - 0.12;
CUT.burst = w(1, 'DRAGONEEEE') - 0.06;
CUT.roar = A[1].b + 0.9;
CUT.awe = A[2].a - 0.12;
CUT.real = w(2, 'REAL') - 0.3;
CUT.million = A[3].a - 0.06;
CUT.hungry = w(3, 'And') - 0.2;
CUT.dad = A[4].a - 0.16;
CUT.noises = w(4, 'making') - 0.12;
CUT.sky = A[5].a - 0.22;
CUT.land = w(5, 'sitting') - 0.35;
CUT.experts = w(5, 'Experts') - 0.15;
CUT.delicious = w(5, 'delicious') - 0.14;
CUT.petunias = A[6].a - 0.18;
CUT.world = A[7].a - 0.08;
CUT.drown = w(7, 'And') - 0.1;
CUT.shut = A[8].a - 0.12;
CUT.how = w(8, 'How') - 0.1;
CUT.rebirth = A[9].a - 0.14;
CUT.rebirthQ = A[10].a - 0.1;
CUT.lose = A[11].a - 0.12;
CUT.money = w(11, 'The') - 0.08;
CUT.base = w(11, 'The', 1) - 0.06;
CUT.every = w(11, 'Every') - 0.08;
CUT.zero = w(11, 'Back') - 0.12;
CUT.oneMore = A[12].a - 0.1;
CUT.ten = w(12, 'there') - 0.08;
CUT.door = A[13].a - 0.12;
CUT.girl = w(13, 'a') - 0.2;
CUT.coil = A[14].a - 0.1;
CUT.buried = w(14, 'buried') - 0.2;
{
  const ks = Object.keys(CUT);
  for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.2) CUT[ks[i]] = CUT[ks[i - 1]] + 0.2;
}
// beats inside shots
const tFlip = T0 + 0.1;                                   // the desk clock flips 23:59 -> 00:00
const tRed = w(0, 'Warning') + 0.08;                      // the game turns red
const tWake = CUT.warn + 0.22;                            // the hero bolts up in bed
const tCrack = w(1, 'Spaghettone') + 0.7;                 // the ceiling cracks as the head reaches it
const tBurst = w(1, 'DRAGONEEEE') + 0.05;                 // the roof explodes
const tBolt = w(1, 'DRAGONEEEE') + 0.5, tBolt2 = CUT.roar + 0.55;
const tRoar = CUT.roar + 0.3;
const tPeek = CUT.awe + 0.1;
const tCard = w(2, 'REAL') + 0.02;
const tMil = w(3, 'million') - 0.05, tSec = w(3, 'second');
const tHungry = w(3, 'hungry'), tChomp = A[3].b + 0.55;
const tSlurp = w(4, 'spaghetti') + 0.1;
const tLand = w(5, 'sitting') + 0.2;
const tSmell = w(5, 'smells'), tDel = w(5, 'delicious');
const tNapkin = A[5].b + 0.15, tFork = A[5].b + 0.6;
const tParm = w(6, 'PARMESAN');
const tMiaStop = CUT.shut - 0.35;
const tMoneyX = w1(11, 'money') - 0.25, tBaseX = w1(11, 'base') - 0.45;
const tSingle = w(11, 'single'), tBrEnd = w1(11, 'brainrot');
const tZero = w(11, 'zero');
const tOne = w(12, 'one'), tTen = w(12, 'ten');
// coin-pop rhythms of the brainrots that keep earning (street river, the buried bedroom)
const EARN = { rex: CUT.drown + 0.3, sock: CUT.drown + 0.7, period: 0.8, pancake: CUT.buried + 0.4, toaster: CUT.buried + 1.0 };

// ================================================================= small helpers
const NV = { volume: false };
const PJ = { pajamas: true, hood: 'down' };                // the hood is EMPTY in SC 08: Scatolino was traded away
const rhythm = (t, t0, period = 1) => B.rhythmBump ? B.rhythmBump(t, t0, period) : 0;
function camPath(t, keys, easing = ease.inOut) { return K.camKeys(t, keys, easing); }

// ================================================================= BEDROOM
const BD = H.SPOTS.bedroom, MON = BD.monitor;
const BELT_PATH = BD.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
const BELT_GEO = B.beltGeom(BELT_PATH, 70);
const SCREEN_RECT = { x: MON.x0, y: MON.y0, w: MON.w, h: MON.h };
function gameScr(t, event, full = false) {
  if (!full) return cheapScr(t);
  return (wd, ht) => B.gameScreen({ t, w: wd, h: ht, center: true, detail: 'lo', event });
}
// a cheap stand-in for the game's red SECRET screen (wide shots: the monitor is small)
function cheapScr(t) {
  return (wd, ht) => {
    const on = (t * 2.6) % 1 < 0.6;
    let g = S.rect(-wd / 2, -ht / 2, wd, ht, 0, { fill: on ? '#7A0E22' : '#4A0614' });
    g += S.rect(-wd / 2, -ht * 0.18, wd, ht * 0.36, 0, { fill: '#151515' }) + S.rect(-wd / 2, -ht * 0.18, wd, 12, 0, { fill: '#FF2E4D' }) + S.rect(-wd / 2, ht * 0.18 - 12, wd, 12, 0, { fill: '#FF2E4D' });
    g += K.T('WARNING!', 0, 4, 54, on ? '#FF5A7A' : '#B0203C') + K.TF('SECRET BRAINROT SPAWNING', 0, 40, 20, '#FFFFFF');
    g += S.rect(-wd / 2 + 20, ht / 2 - 44, 110, 30, 10, { fill: B.rainbowAt(t * 0.3), stroke: '#151515', 'stroke-width': 4 }) + K.TF('REBIRTH', -wd / 2 + 75, ht / 2 - 23, 16, '#FFFFFF');
    return g;
  };
}
// the bedroom with layers + slots
function bedroom(t, cam, o, slots = {}) {
  const Ls = H.bedroom.layers(t, o);
  let w_ = view(cam, Ls.bg, 0.8);
  if (slots.sky) w_ += view(cam, slots.sky, slots.skyK ?? 0.8);
  w_ += view(cam, Ls.mid, 1);
  if (slots.belt) w_ += view(cam, slots.belt, 1);
  if (slots.seated) w_ += view(cam, slots.seated, 1);
  w_ += view(cam, Ls.front, 1);
  if (slots.standing) w_ += view(cam, slots.standing, 1);
  w_ += view(cam, Ls.coins + Ls.fg, 1) + view(cam, Ls.light, 1);
  if (slots.over) w_ += view(cam, slots.over, 1);
  return w_;
}
// the shaking red belt out of the monitor (secret mode)
function redBelt(t, o = {}) {
  return B.beltFromScreen({ screenRect: SCREEN_RECT, exit: MON.mouth, path: BELT_PATH, t, k: 1, width: 118, mode: o.mode || 'secret', glass: o.glass ?? 0.45, speed: o.speed ?? 60, items: o.items || [] });
}
// brainrots in the room, scared (they shiver)
function roomCritters(t, k = 1) {
  const sh = 4 * Math.sin(t * 47) * k;
  let o = BR.gommarello({ x: 1240 + sh, y: 996, s: 0.5, t, face: 'scared', pose: k > 0.5 ? 'scared' : 'idle' });
  o += BR.tostapane({ x: 1500 - sh, y: 1000, s: 0.5, t, pose: k > 0.5 ? 'scared' : 'idle', flip: true });
  return o;
}

// ---- 1. 00:00 — the desk clock flips, Lucky Hour on the screen turns RED: "Warning."
function shClock(t) {
  const red = t >= tRed;
  const cam = hum(camPath(t, [[CUT.clock, camAt(905, 395, 2.5)], [CUT.warn, camAt(915, 400, 2.75)]], ease.out), t, red ? 3 : 0);
  const clock = t < tFlip ? '23:59' : '00:00';
  const o = { time: 'night', alert: red ? 0.4 + 0.25 * Math.sin(t * 9) : 0, win: 1, clock, screen: gameScr(t, red ? 'secret' : 'lucky', true), glowCol: red ? 'red' : 'rainbow' };
  let w_ = bedroom(t, cam, o, { belt: redBelt(t, { mode: red ? 'secret' : 'lucky' }) });
  // the clock flip: a pop on the digits
  const cp = toScr(cam, BD.clock.x, BD.clock.y);
  if (t > tFlip && t < tFlip + 0.5) w_ += S.circle(cp.x, cp.y, 90 * (1 + 2 * seg(t, tFlip, tFlip + 0.5)), { fill: 'none', stroke: '#FF3B4E', 'stroke-width': 10, opacity: f(1 - seg(t, tFlip, tFlip + 0.5)) });
  if (red) w_ += zoomLines(toScr(cam, MON.cx, MON.cy).x, toScr(cam, MON.cx, MON.cy).y, 0.35 * (1 - seg(t, tRed, tRed + 0.6)), t, '#FF6B80', 20, 420);
  w_ += B.systemMsg({ line: A[0], kind: 'warn', t, y: 150, k: seg(t, A[0].a - 0.2, A[0].a + 0.05) });
  return w_ + flashCol(t, tRed, 0.25, '#FF2E4D', 0.55);
}
// ---- 2. "Secret brainrot spawning." — wide: the hero bolts up in bed, the belt shudders red, the room hums, the band slams
function shWarn(t) {
  const cam = hum(shakeAll(camPath(t, [[CUT.warn, { x: 0, y: 0, zoom: 1.0 }], [CUT.squeeze, { x: 20, y: -10, zoom: 1.1 }]], ease.out), t, [[tWake, 0.35, 10]]), t, 4);
  const o = { time: 'night', alert: 0.4 + 0.25 * Math.sin(t * 9), win: 1, clock: '00:00', screen: gameScr(t, 'secret'), glowCol: 'red', lamp: 0 };
  const up = ease.outBack(seg(t, tWake, tWake + 0.3));
  const bed = H.seatPose(BD.bed.sit, 1, {});
  const hero = actor('you', t, { ...bed, ...PJ, lift: 18 * up, bodyY: (bed.bodyY || 0) + lerp(60, 0, up), headRot: lerp(-14, 0, up), armL: lerp(10, 70, up), armR: lerp(10, 70, up),
    face: t < tWake ? { name: 'sleepy', eyes: { type: 'closed' }, fx: ['zzz'] } : { name: 'scared', mouth: 'O', eyes: { pupil: 0.55, look: [0.8, -0.1] }, fx: ['exclaim', 'sweat'] }, ...boing(t, tWake, 0.18, 0.6) }, { arms: false });
  let w_ = bedroom(t, cam, o, { belt: redBelt(t), seated: hero, standing: roomCritters(t, seg(t, tWake, tWake + 0.2)) });
  w_ += view(cam, E.humRings(MON.cx, MON.y0 - 20, t, 1, 80) + E.humRings(1745, 610, t + 0.3, 0.7, 50) + E.humRings(270, 640, t + 0.6, 0.6, 50), 1);
  let ov = B.baseAlarm({ t, k: seg(t, CUT.warn, CUT.warn + 0.3) });
  ov += B.secretWarning({ t, x: 960, y: 210, s: 0.92, k: seg(t, CUT.warn - 0.05, CUT.warn + 0.65), out: seg(t, CUT.squeeze - 0.2, CUT.squeeze) });
  return w_ + ov + smash(t, CUT.warn, 0.08, 0.4);
}
const CHANT_POS = { x: 960, y: 800, s: 0.86, rot: -3 };
// ---- 3. "Spaghettone..." — the monitor bulges, the dragon squeezes out (meatball eyes, noodle coils); the ceiling cracks
function shSqueeze(t) {
  const k = ease.inOut(seg(t, CUT.squeeze + 0.05, CUT.burst + 0.05));
  const cam = hum(shakeAll(camPath(t, [[CUT.squeeze, camAt(975, 330, 2.0)], [CUT.burst, camAt(880, 170, 1.3)]], ease.inOut), t, [[CUT.squeeze + 0.1, 0.5, 8], [tCrack, 0.4, 14]]), t, 5);
  const o = { time: 'night', alert: 0.4 + 0.25 * Math.sin(t * 11), win: 1, clock: '00:00', screen: gameScr(t, 'secret'), glowCol: 'red', lamp: 0, roofHole: 0.22 * ease.out(seg(t, tCrack, tCrack + 0.3)), storm: true };
  const ds = 0.25;
  const drag = BR.spaghettone({ x: MON.cx, y: MON.cy, s: ds, t, pose: 'squeeze', squeeze: k, screen: { w: MON.w / ds, h: MON.h / ds }, face: k > 0.6 ? 'roar' : 'grin' });
  // glass shards splash off the screen edges as it pushes
  let glass = '';
  for (let i = 0; i < 14; i++) {
    const age = t - (CUT.squeeze + 0.15 + i * 0.06);
    if (age < 0 || age > 0.9) continue;
    const a = -Math.PI / 2 + (hash(i * 2.7) - 0.5) * 2.8, v = 500 + 500 * hash(i * 1.3);
    const x = MON.cx + (hash(i) - 0.5) * MON.w * 0.8 + Math.cos(a) * v * age, y = MON.cy + Math.sin(a) * v * age + 900 * age * age;
    glass += S.rect(x - 8, y - 8, 16, 16, 3, { fill: i % 3 ? '#BFF5FF' : '#FF5A7A', stroke: '#151515', 'stroke-width': 3, transform: `rotate(${f(age * 500 + i * 30)} ${f(x)} ${f(y)})` });
  }
  let w_ = bedroom(t, cam, o, { belt: redBelt(t, { speed: 0, glass: 0.8 }) + drag + glass });
  if (t > tCrack) w_ += view(cam, E.specks(t, 640, 960, 60, 700, 14, '#E8DCC8', 4, 340, 5), 1);
  return w_ + B.chant({ line: A[1], rarity: 'secret', t, ...CHANT_POS, rays: false }) + smash(t, CUT.squeeze, 0.1, 0.5);
}

// ================================================================= THE HOUSE OUTSIDE (storm)
const HX = H.SPOTS.houseExterior;
const EXT_BELT = HX.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 140 }));
const EXT_GEO = B.beltGeom(EXT_BELT, 70);
function extBelt(t, o = {}) {
  return B.belt({ path: EXT_BELT, geo: EXT_GEO, t, width: 100, mode: o.mode || 'lucky', speed: o.speed ?? 160, items: o.items || [], glow: o.glow ?? 1 });
}
function exterior(t, cam, o, slots = {}) {
  const Ls = H.houseExterior.layers(t, cam, o);
  let w_ = Ls.bg;
  if (slots.back) w_ += view(cam, slots.back, 1);
  w_ += Ls.mid;
  if (slots.world) w_ += view(cam, slots.world, 1);
  w_ += Ls.fg + Ls.light;
  if (slots.over) w_ += view(cam, slots.over, 1);
  return w_;
}
// e: how far the dragon is out of the roof
const eruptK = (t) => ease.out(seg(t, tBurst - 0.05, tBurst + 1.25));
// ---- 4. "DRAGONEEEE!" — the roof explodes, the dragon erupts out of the house; shingles, lightning, the rainbow chant
function shBurst(t) {
  const e = eruptK(t);
  const cam = shakeAll(camPath(t, [[CUT.burst, camAt(940, 360, 1.0)], [tBurst + 0.1, camAt(940, 340, 0.98)], [CUT.roar, camAt(840, 80, 0.7)]], ease.inOut), t, [[tBurst, 0.7, 26], [tBolt, 0.3, 10]]);
  const o = { time: 'storm', roofHole: ease.out(seg(t, tBurst - 0.04, tBurst + 0.12)), alert: 1, belt: true, heroWindow: 'red', smoke: false };
  let world = extBelt(t, { mode: 'secret' }) + E.erupt(t, e, { face: e < 0.9 ? 'roar' : 'grin' }) + E.roofDebris(E.HOLE.x, E.HOLE.y, t - tBurst, 30, 1.1, 3);
  let w_ = exterior(t, cam, o, { world });
  w_ += lightning(t - tBolt, 1500, -40, 520, 4);
  return w_ + B.chant({ line: A[1], rarity: 'secret', t, ...CHANT_POS }) + smash(t, tBurst, 0.16, 0.8) + flashCol(t, tBurst + 0.05, 0.4, '#FF2E4D', 0.35);
}
// ---- 5. (beat) — it rears up and roars a cloud of parmesan at the moon; lightning
function shRoar(t) {
  const rear = ease.inOut(seg(t, CUT.roar, tRoar)) * (1 - ease.inOut(seg(t, tRoar + 0.15, tRoar + 0.6)));
  const hd = E.eruptHead(1, t, { rear });
  const cam = shakeAll(camPath(t, [[CUT.roar, camAt(hd.x + 60, hd.y + 230, 1.25)], [CUT.awe, camAt(hd.x + 10, hd.y + 180, 1.45)]], ease.inOut), t, [[tRoar + 0.2, 0.9, 14]]);
  const breath = ease.out(seg(t, tRoar + 0.15, tRoar + 0.45)) * (1 - seg(t, CUT.awe - 0.4, CUT.awe));
  const o = { time: 'storm', roofHole: 1, alert: 1, belt: true, heroWindow: 'red', smoke: false };
  const world = E.erupt(t, 1, { face: 'roar', breath, rear });
  let w_ = exterior(t, cam, o, { world });
  w_ += lightning(t - tBolt2, 420, -60, 600, 7);
  w_ += view(cam, E.specks(t, hd.x - 900, hd.x + 300, hd.y - 400, hd.y + 800, 26, '#FFF7D6', 9, 220, 6), 1) ;
  return w_ + K.bang('ROOOAR!', 1340, 300, pop(t, tRoar + 0.2, 0.25) * (1 - seg(t, CUT.awe - 0.35, CUT.awe)), 130, 8, '#FFE14D');
}

// ================================================================= BEDROOM with the roof hole
// ---- 6. "A Secret." — the hero under the hole, awed; the dragon's head lowers through the roof hole, grinning down at him
function shAwe(t) {
  const cam = camPath(t, [[CUT.awe, camAt(830, 420, 1.0)], [CUT.real, camAt(820, 440, 1.12)]], ease.inOut);
  const o = { time: 'night', alert: 0.25, win: 1, clock: '00:01', screen: gameScr(t, 'secret'), glowCol: 'rainbow', lamp: 0, roofHole: 1, storm: true };
  const dip = ease.out(seg(t, tPeek, tPeek + 1.1));
  const head = BR.spaghettone({ x: 800 + 20 * Math.sin(t * 1.3), y: lerp(-80, 250, dip) + 12 * Math.sin(t * 2.1), s: 0.3, t, pose: 'peek', headAng: 86, face: 'grin' });
  const hero = actor('you', t, { x: 860, y: 990, s: 0.5, ...PJ, turn: -0.15, headRot: -10, armL: 24, armR: 24, face: { name: 'amazed', eyes: { look: [-0.35, -1], pupil: 1.2 }, fx: ['sparkles'] } }, { arms: false, energy: 0.4 });
  const light = raysAt(800, 160, 900, 14, t * 8, '#FFF0B8', 0.12);
  let w_ = bedroom(t, cam, o, { belt: redBelt(t, { mode: 'lucky', glass: 0.3 }) + light + head, standing: hero });
  w_ += view(cam, E.specks(t, 640, 980, -100, 980, 16, '#E8DCC8', 6, 120, 5), 1);
  return w_;
}
// ---- 7. "A REAL Secret." — close-up, star eyes; the SECRET card slams in beside him (smash-zoom on REAL)
function shReal(t) {
  const cam = shakeAll(camPath(t, [[CUT.real, camAt(860, 600, 2.3)], [tCard - 0.02, camAt(860, 600, 2.35)], [tCard + 0.14, camAt(830, 610, 2.75)], [CUT.million, camAt(830, 605, 2.85)]], ease.out), t, [[tCard, 0.3, 9]]);
  const o = { time: 'night', alert: 0.2, win: 1, clock: '00:01', screen: gameScr(t, 'secret'), glowCol: 'rainbow', lamp: 0, roofHole: 1, storm: true };
  const star = t > tCard;
  const hero = actor('you', t, { x: 860, y: 990, s: 0.5, ...PJ, ...NV, turn: -0.1, headRot: -6, armL: 20, armR: 20, face: { name: 'amazed', eyes: star ? { type: 'star' } : { look: [-0.3, -0.9], pupil: 1.25 }, fx: ['sparkles'] } }, { arms: false, energy: 0.3 });
  let w_ = bedroom(t, cam, o, { standing: hero });
  // rainbow light from above
  w_ += S.rect(0, 0, 1920, 1080, 0, { fill: B.rainbowAt(t * 0.25), opacity: f(0.1 + 0.05 * Math.sin(t * 4)) });
  let ov = raysAt(1420, 470, 1200, 18, t * 14, '#FFFFFF', 0.12 * seg(t, tCard, tCard + 0.3));
  ov += B.card({ key: 'spaghettone', x: 1450, y: 470, s: 0.95, t, rot: 6, k: seg(t, tCard - 0.05, tCard + 0.45) });
  return w_ + ov + smash(t, tCard + 0.02, 0.12, 0.6);
}
// ---- 8. "One million dollars a second." — the dragon over the house, $1,000,000/s, the cash counter goes insane, coin rain
function shMillion(t) {
  const cam = camPath(t, [[CUT.million, camAt(820, 110, 0.72)], [CUT.hungry, camAt(800, 90, 0.8)]], ease.inOut);
  const o = { time: 'storm', roofHole: 1, alert: 0.4, belt: true, heroWindow: 'red', smoke: false, coins: 0.3 * seg(t, tMil, CUT.hungry) };
  const hd = E.eruptHead(1, t, {});
  let world = extBelt(t, { mode: 'lucky' }) + E.erupt(t, 1, { face: 'happy' });
  world += B.coinFountain({ x: hd.x - 40, y: hd.y - 60, t, n: 40, power: 1050, spread: 1.0, r: 22, floorY: 900, k: seg(t, tMil, tMil + 0.3), seed: 5 });
  world += B.earner({ x: hd.x + 360, y: hd.y - 30, t, perSec: 1000000, t0: tSec - 0.05, period: 1, s: 1.5, rarity: 'secret', short: false, k: seg(t, tMil - 0.15, tMil + 0.25) });
  let w_ = exterior(t, cam, o, { world });
  w_ += B.coinRain({ t, density: 0.55 * seg(t, tMil, tMil + 0.6), r: 24, seed: 8 });
  const v = 1284730 + Math.max(0, t - tMil) * 1000000;
  w_ += B.cashCounter({ x: 1880, y: 70, anchor: 'right', value: Math.round(v), t, perSec: 1000000, s: 0.85, k: seg(t, CUT.million + 0.1, CUT.million + 0.45), bump: rhythm(t, tSec - 0.05, 1) });
  return w_ + smash(t, CUT.million, 0.1, 0.4);
}
// ---- 9. "And it was hungry." — the head at the bedroom window, licking its chops; (beat) CHOMP!
function shHungry(t) {
  const cam = shakeAll(camPath(t, [[CUT.hungry, camAt(1440, 520, 1.45)], [tChomp, camAt(1480, 500, 1.65)], [CUT.dad, camAt(1490, 500, 1.7)]], ease.inOut), t, [[tChomp, 0.5, 18]]);
  const o = { time: 'night', alert: 0.3, win: 1, clock: '00:02', screen: gameScr(t, 'secret'), glowCol: 'red', lamp: 0, storm: true, roofHole: 1 };
  const O = BD.outside;
  const slide = ease.out(seg(t, CUT.hungry, CUT.hungry + 0.7));
  const chompJaw = t < tChomp - 0.25 ? null : t < tChomp ? lerp(0.45, 1, seg(t, tChomp - 0.25, tChomp - 0.05)) : t < tChomp + 0.08 ? lerp(1, 0, seg(t, tChomp, tChomp + 0.08)) : lerp(0, 0.35, seg(t, tChomp + 0.5, tChomp + 1));
  const face = t < tHungry - 0.1 ? 'grin' : 'hungry';
  const head = BR.spaghettone({ x: O.x - 60 + 700 * (1 - slide), y: O.y + 10 + 10 * Math.sin(t * 2), s: 0.36, t, pose: 'peek', headAng: -6, face, jaw: chompJaw ?? undefined });
  const scared = t > tHungry;
  const hero = actor('you', t, { x: 1150, y: 990, s: 0.5, ...PJ, turn: 0.6, lean: scared ? -6 : 0, armL: scared ? 40 : 14, armR: scared ? 120 : 14, bendR: scared ? -110 : 0,
    face: { name: 'scared', eyes: { look: [1, -0.3], pupil: 0.6 }, mouth: scared ? 'wavy' : 'o', fx: ['sweat'] }, ...boing(t, tChomp, 0.16, 0.5), headRot: 3 * Math.sin(t * 40) * (scared ? 1 : 0) }, { arms: false });
  let w_ = bedroom(t, cam, o, { sky: head, skyK: O.k, standing: hero });
  // drool + lick
  if (t > tHungry) { const p = toScr(cam, O.x - 220, O.y + 120, O.k); w_ += S.path(`M${f(p.x)} ${f(p.y)} q6 ${f(40 + 20 * Math.sin(t * 3))} -2 ${f(70 + 30 * Math.sin(t * 3))}`, ln(10, '#BFF5FF', 0.8)); }
  w_ += K.bang('CHOMP!', 1360, 330, pop(t, tChomp, 0.2) * (1 - seg(t, tChomp + 0.7, tChomp + 1.0)), 120, -10, '#FF5A7A');
  w_ += K.bang('GRRRMBL...', 760, 260, pop(t, tHungry + 0.25, 0.3) * (1 - seg(t, tChomp - 0.4, tChomp - 0.2)), 70, -4, '#FFE14D');
  return w_;
}

// ================================================================= HALLWAY — Dad
const HW = H.SPOTS.hallway;
const DAD_X = 1360;
function dadPose(t, o = {}) {
  const scratch = bump(t, CUT.dad + 0.2, CUT.dad + 1.6);
  return { x: DAD_X, y: 990, s: 0.5, pajamas: true, mug: true, turn: o.turn ?? 0.25, armR: 150 * scratch + 10, bendR: 70 * scratch, headRot: o.headRot ?? 0, face: o.face };
}
function hallway(t, cam, o = {}, slots = {}) {
  const Ls = H.hallway.layers(t, { time: 'night', ...o });
  let w_ = view(cam, Ls.bg, 1);
  if (slots.sky) w_ += view(cam, slots.sky, 1);
  w_ += view(cam, Ls.mid, 1);
  // the red light under YOUR door, pulsing
  w_ += view(cam, S.rect(HW.heroDoor.x0 + 8, HW.heroDoor.base - 8, HW.heroDoor.x1 - HW.heroDoor.x0 - 16, 10, 2, { fill: '#FF2E4D', opacity: f(0.6 + 0.4 * Math.sin(t * 8)) }) + S.ellipse(HW.heroDoor.cx, HW.heroDoor.base + 30, 200, 40, { fill: '#FF2E4D', opacity: f(0.12 + 0.08 * Math.sin(t * 8)) }), 1);
  if (slots.standing) w_ += view(cam, slots.standing, 1);
  w_ += view(cam, Ls.front + Ls.fg, 1) + view(cam, Ls.light, 1);
  w_ += S.rect(0, 0, 1920, 1080, 0, { fill: '#FF2E4D', opacity: f(0.05 + 0.04 * Math.sin(t * 8)) });
  return w_;
}
// the noodle tail sliding past the hallway's end window (outside), right → left
function windowTail(t, t0) {
  // the head is far off to the left (hidden behind the wall); the twirled fork-tail leads into the window from the left at t0
  const tailX = HW.window.x0 + (t - t0) * 640;
  const sp = [];
  for (let i = 0; i < 24; i++) { const u = i / 23; sp.push([u * 16000, 150 * Math.sin(u * 14 + t * 4)]); }
  return BR.spaghettone({ x: tailX - 3200, y: 440, s: 0.2, t, pose: 'fly', spine: sp, wings: false });
}
// ---- 10. "Is the house supposed to be..." — Dad in his plaid pajamas with the mug, sleepy; the hallway hums, plaster dust
function shDad(t) {
  const cam = hum(camPath(t, [[CUT.dad, camAt(1180, 610, 1.45)], [CUT.noises, camAt(1230, 590, 1.6)]], ease.inOut), t, 2.5);
  const dad = actor('dad', t, dadPose(t), { arms: false, energy: 0.5 });
  let w_ = hallway(t, cam, {}, { standing: dad });
  w_ += view(cam, E.humRings(HW.heroDoor.cx, HW.heroDoor.top - 30, t, 1, 70) + E.specks(t, 700, 1700, 0, 900, 12, '#D8D0C0', 11, 90, 4), 1);
  return w_;
}
// ---- 11. "...making spaghetti noises?" — close: he turns to the window; the noodle tail slides past outside — SLUUURP
function shNoises(t) {
  const cam = hum(camPath(t, [[CUT.noises, camAt(1520, 600, 1.85)], [CUT.sky, camAt(1540, 590, 2.0)]], ease.inOut), t, 2);
  const look = ease.inOut(seg(t, tSlurp - 0.1, tSlurp + 0.4));
  const dad = actor('dad', t, { ...dadPose(t, { turn: lerp(0.25, 0.75, look), face: look > 0.5 ? { name: 'shocked', eyes: { look: [1, -0.3] }, fx: ['sweat'] } : undefined }), ...NV }, { arms: false, energy: 0.5 });
  let w_ = hallway(t, cam, {}, { sky: windowTail(t, tSlurp - 0.25), standing: dad });
  const p = toScr(cam, 1700, 430);
  w_ += K.bang('SLUUURP!', p.x - 40, p.y, pop(t, tSlurp, 0.25) * (1 - seg(t, CUT.sky - 0.25, CUT.sky)), 96, -8, '#FFE14D');
  return w_;
}

// ================================================================= THE NEWS
const NEWS_TICK = ['SPAGHETTI DRAGON SPOTTED OVER BRIGHTVALE', 'COIN LEVELS RISING ON JUNIPER LANE', 'LOCAL FRIDGE EATS ICE-CREAM VAN', 'PARMESAN SNOW: BRING A BOWL', 'EXPERTS: "SMELLS DELICIOUS"'];
function news(t, inner, o = {}) {
  return B.newsFrame({ t, inner, headline: o.headline, sub: o.sub, k: o.k ?? 1, clock: '12:03 AM', ticker: NEWS_TICK });
}
// ---- 12. "Breaking news. A giant spaghetti dragon is now" — live sky footage: it flies across the moon, parmesan snow over town
function shSky(t) {
  const u = seg(t, CUT.sky, CUT.land);
  const cam = camPath(t, [[CUT.sky, { x: -120, y: -300, zoom: 1.05 }], [CUT.land, { x: 360, y: -330, zoom: 1.0 }]], ease.inOut);
  const dx = lerp(-300, 1900, u);
  const drag = BR.spaghettone({ x: dx, y: 250 + 40 * Math.sin(t * 1.3), s: 0.19, t, pose: 'fly', flip: true, breath: 0.75 + 0.25 * Math.sin(t * 3), face: 'roar' });
  const inner = ST.skyline.compose(t, cam, { parmesan: 1, coins: 1, lights: ST.blink(t, { mode: 'random' }) }, { back: drag });
  return news(t, inner + E.specks(t, 0, 1920, 0, 1080, 30, '#FFF7D6', 21, 160, 5), { headline: 'BREAKING: GIANT SPAGHETTI DRAGON OVER BRIGHTVALE', sub: 'LIVE: THE SKY ABOVE JUNIPER LANE', k: seg(t, CUT.sky - 0.1, CUT.sky + 0.7) });
}
// ---- 13. "sitting on City Hall." — it lands on the dome (THUMP), the plaza crowd looks up, the brainrots run wild
const TS_ = ST.SPOTS.townSquare;
function shLand(t) {
  const land = ease.in(seg(t, CUT.land, tLand));
  const cam = shakeAll(camPath(t, [[CUT.land, camAt(960, 290, 0.64)], [CUT.experts, camAt(960, 265, 0.68)]], ease.out), t, [[tLand, 0.6, 22]]);
  const d = TS_.dome;
  const sq = boing(t, tLand, 0.25, 0.8);
  const drag = S.g(BR.spaghettone({ x: d.perch.x, y: d.perch.y, s: 0.214, t, pose: 'perch', hang: 900, face: t > tLand + 0.4 ? 'happy' : 'roar', breath: 0.6 * bump(t, tLand + 0.2, tLand + 1.6) }),
    `translate(0 ${f(-900 * (1 - land))}) translate(${d.perch.x} ${d.perch.y}) scale(${f(sq.sx)} ${f(sq.sy)}) translate(${-d.perch.x} ${-d.perch.y})`);
  // brainrots running wild across the plaza
  let back = '';
  for (let i = 0; i < 11; i++) {
    const row = i % 3, y = 690 + row * 22, s = 0.27 + row * 0.03;
    const dir = i % 2 ? 1 : -1, x = ((300 + i * 233 + dir * (t - CUT.land) * (260 + 60 * row)) % 2700 + 2700) % 2700 - 380;
    back += BR.crowd(i, { x, y, s, t: t + i * 0.37, pose: 'walk', flip: dir > 0 });
  }
  let world = '';
  if (t > tLand) world += K.C.burst(d.perch.x, d.perch.y + 60, seg(t, tLand, tLand + 0.5), '#FFF7D6');
  const inner = ST.townSquare.compose(t, cam, { coins: 1, parmesan: 1, look: t > tLand - 0.3 ? 'up' : undefined, crowd: 0.8 }, { back }) + view(cam, drag + world, 1);
  return news(t, inner, { headline: 'A GIANT SPAGHETTI DRAGON IS NOW SITTING ON CITY HALL', sub: 'LIVE: CITY HALL PLAZA' }) + smash(t, tLand, 0.08, 0.35);
}
// the studio with the anchor
const NS = ST.SPOTS.newsStudio;
function studio(t, cam, pose, act = {}) {
  const screen = S.g(E.hallPicture(t), `translate(${NS.screen.x} ${NS.screen.y})`);
  return ST.newsStudio.compose(t, { alert: 0.6, screen }, [actor('anchor', t, { x: NS.anchor.x, y: NS.anchor.y, s: NS.anchor.s, ...pose }, act)], '', cam);
}
// ---- 14. "Experts say it smells..." — the studio; he starts losing it, closes his eyes and SNIFFS
function shExperts(t) {
  const cam = camPath(t, [[CUT.experts, camAt(1000, 455, 1.22)], [CUT.delicious, camAt(900, 455, 1.38)]], ease.inOut);
  const sniff = ease.inOut(seg(t, tSmell - 0.1, tSmell + 0.4));
  const pose = { losingIt: lerp(0.3, 0.7, seg(t, CUT.experts, CUT.delicious)), papers: true, headRot: -8 * sniff, face: sniff > 0.3 ? { name: 'happy', eyes: { type: 'closed' } } : undefined };
  return news(t, studio(t, cam, pose), { headline: 'EXPERTS: IT SMELLS...', sub: 'DRAGON ON CITY HALL: DAY 1, HOUR 1' });
}
// ---- 15. "...delicious." — close: dreamy; (beat) he tucks a napkin in and raises a fork + knife
function shDelicious(t) {
  const cam = shakeAll(camPath(t, [[CUT.delicious, camAt(790, 480, 1.55)], [CUT.petunias, camAt(790, 470, 1.72)]], ease.inOut), t, [[tDel, 0.2, 5]]);
  const nk = seg(t, tNapkin, tNapkin + 0.3), fk = ease.outBack(seg(t, tFork, tFork + 0.35));
  const props = [{ svg: E.napkin(nk), layer: 'front' }];
  const pose = { losingIt: 1, volume: false, props, armL: lerp(14, 128, fk), bendL: lerp(0, 22, fk), armR: lerp(14, 128, fk), bendR: lerp(0, 22, fk), headRot: 6 * Math.sin(t * 2),
    face: { name: 'love', mouth: t > A[5].b ? 'tongue' : undefined, eyes: { type: 'heart' }, fx: t > A[5].b ? ['hearts', 'sweat'] : ['hearts'] } };
  let inner = studio(t, cam, pose, { arms: false, energy: 0.6 });
  if (fk > 0.01) {
    const P = { x: NS.anchor.x, y: NS.anchor.y, s: NS.anchor.s, ...pose };
    const hl = CAST.handPos('anchor', P, -1), hr = CAST.handPos('anchor', P, 1);
    inner += view(cam, S.g(E.forkProp(-10), `translate(${f(hl[0])} ${f(hl[1])}) scale(${f(NS.anchor.s * fk)})`) + S.g(E.knifeProp(10), `translate(${f(hr[0])} ${f(hr[1])}) scale(${f(NS.anchor.s * fk)})`), 1);
  }
  return news(t, inner, { headline: 'EXPERTS: IT SMELLS... DELICIOUS', sub: 'ANCHOR REQUESTS A BOWL' });
}

// ================================================================= THE STREET
const SS = ST.SPOTS.street;
const STREET_BELT = SS.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.s / 0.34 }));
const STREET_GEO = B.beltGeom(STREET_BELT, 70);
function floaters(t, list) {
  let o = '';
  for (const fl of list) {
    const p = ST.street.floatAt(t, fl.x0, fl.lane, fl.t0 ?? CUT.petunias, fl.flow ?? 230);
    if (fl.kind === 'car') o += ST.car(p.x, p.y + 52 * p.s * 2.3, p.s * 2.3 * (fl.sk || 1), fl.col || '#3E7BD8', (c) => c, { rot: p.rot, night: true, flip: fl.flip }) + ST.riverLip(p.x, p.y, 560 * p.s * 2.3 * (fl.sk || 1) * 1.05, t, 0.12);
    else if (fl.kind === 'bin') o += ST.bin(p.x, p.y + 30 * p.s, p.s * 1.7, fl.col || '#3E9A5A', (c) => c, 0, 3) + ST.riverLip(p.x, p.y, 150 * p.s * 1.7, t, 0.12, 40);
    else if (fl.kind === 'penguin') o += BR.pancakini({ x: p.x, y: p.y + 6, s: p.s * 0.9, t, pose: 'slide', face: 'joy', flip: true }) + ST.riverLip(p.x, p.y + 20, 120, t, 0.12, 30);
  }
  return o;
}
function street(t, cam, o, slots) {
  return ST.street.compose(t, cam, { time: 'night', coins: 1, chaos: 1, parmesan: 0.8, petunias: 'parmesan', ...o }, slots);
}
// ---- 16. "MY PETUNIAS ARE COVERED IN PARMESAN!" — Mr. Grubb behind the coin river, petunia pot in his hands
function shPetunias(t) {
  const g = SS.grubb.gate;
  const cam = shakeAll(camPath(t, [[CUT.petunias, camAt(1440, 600, 2.3)], [tParm - 0.05, camAt(1440, 595, 2.45)], [tParm + 0.15, camAt(1440, 575, 3.1)], [CUT.world, camAt(1440, 570, 3.2)]], ease.out), t, [[tParm, 0.45, 12]]);
  const grubb = actor('neighbor', t, { x: g.x, y: g.y, s: g.s, ...NV, parmesan: 1, petunias: true, face: { name: 'scream' }, lift: 10 * bump(t, tParm - 0.05, tParm + 0.3) }, { energy: 1.4 });
  const road = floaters(t, [{ kind: 'car', x0: 560, lane: 0.15, col: '#E8505B', t0: CUT.petunias }, { kind: 'bin', x0: 1100, lane: 0.55, t0: CUT.petunias, flow: 300 }]);
  let w_ = street(t, cam, {}, { back: grubb, road });
  // the parmesan blast on PARMESAN!
  const pk = seg(t, tParm - 0.1, tParm + 0.9);
  w_ += E.specks(t, 0, 1920, -200, 1080, 24, '#FFF7D6', 31, 260, 8);
  if (pk > 0 && pk < 1) w_ += S.rect(0, 0, 1920, 1080, 0, { fill: '#FFF7D6', opacity: f(0.45 * bump(t, tParm - 0.1, tParm + 0.5)) });
  return w_ + K.bang('PARMESAN!', 1380, 250, pop(t, tParm + 0.05, 0.2) * (1 - seg(t, CUT.world - 0.3, CUT.world)), 110, -6, '#FFE9A0');
}

// ================================================================= THE ROOF (skyline) — the cold-open moment, Scatolino GONE
const SK = ST.SPOTS.skyline;
function roof(t, cam, o, hero, extra = {}) {
  // the dragon's shadow across the moon (inside the moon layer, clipped to the disc)
  let back = '';
  if (extra.shadow !== undefined) {
    const sx = lerp(900, 1650, extra.shadow);
    const sh = BR.spaghettone({ x: sx, y: 250 + 20 * Math.sin(t), s: 0.09, t, pose: 'fly', flip: true, silhouette: true, eyeGlow: 1 });
    back = view(cam, S.g(sh, null, { 'clip-path': 'url(#stnMoonClip)' }), SK.moon.k);
  }
  const L_ = ST.skyline.layers(t, cam, { parmesan: 0.7, coins: 0.8, lights: ST.blink(t, { mode: 'random' }), ...o });
  let w_ = L_.bg + back + L_.mid + view(cam, hero, 1) + L_.fg;
  w_ += B.coinRain({ t, density: extra.rain ?? 0.18, r: 18, seed: 12, speed: 420 });
  return w_;
}
const heroRoof = (t, pose, act = {}) => actor('you', t, { x: SK.roof.x, y: SK.roof.y, s: SK.roof.s, ...PJ, ...pose }, act);
const SIT = { x: 700, y: 910, s: 0.5, bodyY: 150, legL: 82, legR: 82, kneeL: 92, kneeR: 92 };
const heroSit = (t, pose, act = {}) => actor('you', t, { ...SIT, ...PJ, ...pose }, act);
// ---- 17. "You had all the money in the world." — the hero on the ridge (pajamas, the hood EMPTY), the shadow across the moon
function shWorld(t) {
  const cam = camPath(t, [[CUT.world, camAt(800, 560, 1.32)], [CUT.drown, camAt(760, 600, 1.62)]], ease.inOut);
  const hero = heroRoof(t, { turn: 0.1, armL: 14, armR: 14, face: { name: 'sad', eyes: { look: [0.2, -0.3] } } }, { arms: false });
  return roof(t, cam, {}, hero, { shadow: seg(t, CUT.world, CUT.drown + 0.4), rain: 0.25 });
}
// ---- 18. "And the whole town was drowning in it." — the coin river: cars + bins floating, the fridge-rex chomping, the sock
//          diving, the penguin surfing; (beat) Mia bikes in along the sidewalk and brakes under the house
const MIA_STOP = 1400;
function miaX(t) { return lerp(2900, MIA_STOP, ease.out(seg(t, CUT.drown + 0.4, tMiaStop))); }
function miaPose(t, o = {}) {
  const moving = t < tMiaStop - 0.05;
  return { x: miaX(t), y: SS.lines.main.y, s: SS.lines.main.s, bike: true, t: moving ? t : tMiaStop, cadence: moving ? 2.2 : 0, ...o };
}
function streetWild(t, o = {}) {
  let road = floaters(t, [{ kind: 'car', x0: -400, lane: 0.2, col: '#3E7BD8', t0: CUT.drown }, { kind: 'bin', x0: 500, lane: 0.6, t0: CUT.drown, flow: 320 }, { kind: 'car', x0: 1500, lane: 0.75, col: '#FFB020', t0: CUT.drown, flip: true, sk: 0.9 },
    { kind: 'penguin', x0: 1100, lane: 0.45, t0: CUT.drown, flow: 420 }]);
  if (o.rex !== false) {
    const rx = { x: 2050, y: 870, s: 0.34, t, pose: 'roar', open: 0.6 + 0.3 * Math.sin(t * 6), face: 'chomp', flip: true };
    road += BR.frigorifero(rx) + ST.riverLip(2050, 860, 300, t, 0.12, 40);
    if (o.earn) { const a = BR.anchor('frigorifero', rx, 'card'); road += B.earner({ x: a.x, y: a.y - 20, t, perSec: 2500, t0: EARN.rex, period: EARN.period, s: 0.9, rarity: 'legendary' }); }
  }
  let back = BR.ombrellino({ x: 3600 - (t - CUT.drown) * 160, y: 712, s: 0.3, t, pose: 'walk' }) + BR.cactusko({ x: 1700 + (t - CUT.drown) * 140, y: 712, s: 0.3, t, pose: 'walk', flip: true });
  back += BR.tostapane({ x: 2600 - (t - CUT.drown) * 200, y: 714, s: 0.3, t, pose: 'walk' });
  const so = { x: 1500 + 300 * Math.sin(t * 1.4), y: 640, s: 0.42, t, pose: Math.sin(t * 1.4) < 0 ? 'dive' : 'fly', flip: Math.cos(t * 1.4) > 0, stink: 0.8 };
  let sock = BR.calzino(so);
  if (o.earn) { const a = BR.anchor('calzino', so, 'card'); sock += B.earner({ x: a.x, y: a.y - 10, t, perSec: 300, t0: EARN.sock, period: EARN.period, s: 0.75, rarity: 'epic' }); }
  return { road, back, sock };
}
function shDrown(t) {
  const cam = camPath(t, [[CUT.drown, camAt(2500, 540, 0.66)], [tMiaStop + 0.2, camAt(1250, 560, 0.7)], [CUT.shut, camAt(1220, 565, 0.72)]], ease.inOut);
  const W_ = streetWild(t, { earn: true });
  const roofHero = actor('you', t, { x: 430, y: 206, s: 0.208, ...PJ, armL: 10, armR: 10, face: 'sad' }, { arms: false });
  const mia = actor('mia', t, miaPose(t, { ...NV, face: t > tMiaStop - 0.3 ? 'determined' : 'scared' }));
  const yard = E.streetRoofHole() + roofHero;
  let w_ = street(t, cam, { belt: true }, { yard, back: W_.back, road: B.belt({ path: STREET_BELT, geo: STREET_GEO, t, width: 100, mode: 'lucky', speed: 160, items: beltRiders(t, 6) }) + W_.road, after: mia + ST.coinFeet(miaX(t), SS.lines.main.y, 0.5, 2, 0.15) + W_.sock });
  return w_;
}
// brainrots riding the belt down the street
function beltRiders(t, n) {
  const its = [];
  for (let i = 0; i < n; i++) its.push({ key: BR.CROWD[i % BR.CROWD.length], u: ((t * 0.035 + i / n) % 1), s: 0.17 });
  return its;
}
// ---- 19. "You have to shut it down!" — Mia stopped on her bike, shouting up at the roof
function shShut(t) {
  const cam = camPath(t, [[CUT.shut, camAt(1380, 700, 1.55)], [CUT.how, camAt(1395, 690, 1.68)]], ease.inOut);
  const W_ = streetWild(t, { rex: false });
  const mia = actor('mia', t, miaPose(t, { headRot: -12, ...NV }), { energy: 1.3 });
  let w_ = street(t, cam, { belt: true }, { yard: E.streetRoofHole(), back: W_.back, road: B.belt({ path: STREET_BELT, geo: STREET_GEO, t, width: 100, mode: 'lucky', speed: 160, items: beltRiders(t, 6) }) + W_.road, after: mia + ST.coinFeet(MIA_STOP, SS.lines.main.y, 0.5, 2, 0.15) });
  return w_ + E.specks(t, 0, 1920, -100, 1080, 18, '#FFF7D6', 41, 150, 6);
}
// ---- 20. "How do you stop the belt in the game?" — the house: the belt pouring brainrots out of YOUR window, the hero on the
//          roof looking down, Mia in front
function shHow(t) {
  const cam = camPath(t, [[CUT.how, camAt(820, 500, 0.95)], [CUT.rebirth, camAt(790, 480, 1.02)]], ease.inOut);
  const roofHero = actor('you', t, { x: 430, y: 206, s: 0.208, ...PJ, turn: 0.45, armL: 10, armR: 10, headRot: 8, face: { name: 'sad', eyes: { look: [0.7, 0.6] } } }, { arms: false });
  const mia = actor('mia', t, miaPose(t, { headRot: -10, ...NV }), { energy: 1.3 });
  const riders = beltRiders(t, 7);
  let w_ = street(t, cam, { belt: true }, { yard: E.streetRoofHole() + roofHero, road: B.belt({ path: STREET_BELT, geo: STREET_GEO, t, width: 100, mode: 'lucky', speed: 160, items: riders }), after: mia + ST.coinFeet(MIA_STOP, SS.lines.main.y, 0.5, 2, 0.15) });
  // a highlight ring on the belt as she says "belt"
  const bk = bump(t, w(8, 'belt') - 0.1, w(8, 'belt') + 0.9);
  if (bk > 0) { const p = toScr(cam, 860, 470); w_ += S.ellipse(p.x, p.y, 130, 90, { fill: 'none', stroke: '#FFE14D', 'stroke-width': 9, opacity: f(bk), 'stroke-dasharray': '30 16' }); }
  return w_ + E.specks(t, 0, 1920, -100, 1080, 18, '#FFF7D6', 43, 150, 6);
}
// ---- 21. "...Rebirth." — the hero, close: the realization lands; the rainbow rebirth icon turns slowly behind him
function shRebirth(t) {
  const cam = camPath(t, [[CUT.rebirth, camAt(650, 600, 2.05)], [CUT.rebirthQ, camAt(650, 590, 2.4)]], ease.inOut);
  const dread = seg(t, A[9].a, A[9].a + 0.6);
  const hero = heroRoof(t, { ...NV, turn: 0.05, armL: 10, armR: 10, face: { name: 'shocked', eyes: { pupil: lerp(1, 0.55, dread), look: [0, 0.1] }, mouth: 'line', fx: ['sweat'] } }, { arms: false, energy: 0.2 });
  let w_ = roof(t, cam, {}, hero, { rain: 0.1 });
  const ik = seg(t, A[9].a - 0.1, A[9].a + 0.7);
  const icon = ik > 0 ? S.g(B.rebirthIcon(0, 0, 3.2, t), `translate(1350 380) rotate(${f(-t * 30)})`, { opacity: f(0.55 * ik) }) : '';
  return dim(0.25 * dread, '#0A0620') + w_ + icon + dim(0.18 * dread, '#0A0620');
}
// ---- 22. "Rebirth?" — Mia, close, confused
function shRebirthQ(t) {
  const cam = camPath(t, [[CUT.rebirthQ, camAt(1390, 620, 2.1)], [CUT.lose, camAt(1395, 615, 2.25)]], ease.inOut);
  const mia = actor('mia', t, miaPose(t, { headRot: 8 * ease.out(seg(t, A[10].a, A[10].a + 0.3)), ...NV, face: { name: 'confused', fx: ['question'] } }), { energy: 1 });
  const W_ = streetWild(t, { rex: false });
  return street(t, cam, { belt: true }, { back: W_.back, road: W_.road, after: mia + ST.coinFeet(MIA_STOP, SS.lines.main.y, 0.5, 2, 0.15) }) + E.specks(t, 0, 1920, -100, 1080, 14, '#FFF7D6', 47, 150, 6);
}
// ---- 23. "You lose everything." — he sits down on the ridge, quiet
function shLose(t) {
  const cam = camPath(t, [[CUT.lose, camAt(720, 660, 1.6)], [CUT.money, camAt(715, 670, 1.75)]], ease.inOut);
  const hero = heroSit(t, { turn: 0.05, armL: 22, armR: 22, bendL: -20, bendR: -20, headRot: 4, face: { name: 'sad', eyes: { look: [0, 0.5] } } }, { arms: false, energy: 0.3 });
  return roof(t, cam, {}, hero, { rain: 0.12 });
}
// ---- 24. "The money." — the river of gold + the $847,000,000 plaque — ✗
function shMoney(t) {
  const cam = camPath(t, [[CUT.money, camAt(1500, 820, 1.15)], [CUT.base, camAt(1520, 815, 1.3)]], ease.out);
  const road = floaters(t, [{ kind: 'car', x0: 700, lane: 0.3, col: '#3E7BD8', t0: CUT.money - 3 }, { kind: 'bin', x0: 1200, lane: 0.7, t0: CUT.money - 3, flow: 320 }]);
  let w_ = street(t, cam, {}, { road });
  w_ += dim(0.25, '#0A0620');
  w_ += B.cashCounter({ x: 960, y: 420, value: 847000000, anchor: 'center', s: 1.25, t, k: seg(t, CUT.money, CUT.money + 0.3) });
  return w_ + E.xStamp(960, 470, seg(t, tMoneyX, tMoneyX + 0.25), 1.6) + whip(t, CUT.money + 0.02, 1, 0.1);
}
// ---- 25. "The base." — the house = your base: the lock sign over it — ✗
function shBase(t) {
  const cam = camPath(t, [[CUT.base, camAt(960, 520, 0.98)], [CUT.every, camAt(960, 500, 1.08)]], ease.out);
  const o = { time: 'storm', roofHole: 1, alert: 0.2, coins: 1, heroWindow: 'red', smoke: false };
  let w_ = exterior(t, cam, o, {});
  w_ += dim(0.25, '#0A0620');
  w_ += B.lockTimer({ x: 960, y: 230, value: 42, t, s: 1.05, k: seg(t, CUT.base, CUT.base + 0.3), label: 'YOUR BASE' });
  return w_ + E.xStamp(960, 610, seg(t, tBaseX, tBaseX + 0.25), 1.5) + whip(t, CUT.base + 0.02, 1, 0.1);
}
// ---- 26. "Every single brainrot." — the card fan; they grey out one by one — ✗ ✗ ✗
const FAN = ['pancakini', 'calzino', 'frigorifero', 'spaghettone', 'tostapane', 'cactusko'];
function shEvery(t) {
  let w_ = S.rect(-10, -10, 1940, 1100, 0, { fill: '#1A1030' }) + raysAt(960, 560, 1400, 20, t * 10, '#5A2EA6', 0.4);
  const n = FAN.length;
  for (let i = 0; i < n; i++) {
    const ki = seg(t, CUT.every + i * 0.07, CUT.every + 0.35 + i * 0.07);
    const x = 960 + (i - (n - 1) / 2) * 290, y = 520 + Math.abs(i - (n - 1) / 2) * 34, rot = (i - (n - 1) / 2) * 6;
    const tg = lerp(tSingle, tBrEnd - 0.2, i / (n - 1));
    const gk = seg(t, tg, tg + 0.2);
    let c = B.card({ key: FAN[i], x, y, s: 0.62, t, rot, k: ki });
    if (gk > 0) c += S.g(S.rect(-124, -174, 248, 348, 26, { fill: '#2A2A34', opacity: f(0.62 * gk) }), `translate(${f(x)} ${f(y)}) rotate(${f(rot)})`) + E.xStamp(x, y, gk, 0.75, rot - 8);
    w_ += c;
  }
  return w_ + whip(t, CUT.every + 0.02, -1, 0.1);
}
// ---- 27. "Back to zero." — the plaque rolls down to $0 over the quiet roof
function shZero(t) {
  const cam = camPath(t, [[CUT.zero, camAt(700, 640, 1.15)], [CUT.oneMore, camAt(700, 660, 1.25)]], ease.inOut);
  const hero = heroSit(t, { turn: 0, armL: 22, armR: 22, bendL: -20, bendR: -20, headRot: 6, face: { name: 'sad', eyes: { look: [0, 0.6] } } }, { arms: false, energy: 0.2 });
  let w_ = roof(t, cam, {}, hero, { rain: 0.06 }) + dim(0.45, '#0A0620');
  const roll = seg(t, CUT.zero + 0.1, tZero + 0.25);
  w_ += B.cashCounter({ x: 960, y: 330, value: 0, from: 847000000, roll, anchor: 'center', s: 1.3, t, k: seg(t, CUT.zero, CUT.zero + 0.25), bump: bump(t, tZero + 0.2, tZero + 0.6) });
  return w_ + flashCol(t, tZero + 0.22, 0.3, '#FF2E4D', 0.35);
}
// ---- 28. "Every time I said 'one more'..." — close, ashamed; the ghost of his old "JUST ONE MORE!"
function shOneMore(t) {
  const cam = camPath(t, [[CUT.oneMore, camAt(700, 640, 2.0)], [CUT.ten, camAt(700, 650, 2.25)]], ease.inOut);
  const hero = heroSit(t, { ...NV, turn: 0, armL: 22, armR: 22, bendL: -20, bendR: -20, headRot: 10, headY: 6, face: { name: 'sad', eyes: { look: [0, 0.8], upper: 0.35 } } }, { arms: false, energy: 0.25 });
  let w_ = roof(t, cam, {}, hero, { rain: 0.05 });
  w_ += E.memoryBubble(1340, 330, 'JUST ONE MORE!', seg(t, tOne - 0.1, tOne + 0.25), { op: 0.78, rot: -5, s: 1.1 });
  return w_;
}
const TEN0 = CUT.ten - 0.25;
// ---- 29. "...there were ten more." — the belt spits ten brainrots out of the window, ×10
function shTen(t) {
  const cam = shakeAll(camPath(t, [[CUT.ten, camAt(1260, 640, 1.75)], [CUT.door, camAt(1250, 630, 1.9)]], ease.out), t, [[tTen, 0.3, 8]]);
  const o = { time: 'storm', roofHole: 1, belt: true, heroWindow: 'rainbow', smoke: false, coins: 1 };
  const its = [];
  for (let i = 0; i < 10; i++) {
    const t0 = TEN0 + i * 0.11;
    const u = Math.max(0, (t - t0) * 0.3);
    if (t > t0 && u < 1) its.push({ key: BR.CROWD[(i + 2) % BR.CROWD.length], u, s: 0.28 });
  }
  let world = extBelt(t, { mode: 'lucky', speed: 420, items: its });
  let w_ = exterior(t, cam, o, { world });
  for (let i = 0; i < 10; i++) { const t0 = TEN0 + i * 0.11 + 0.18; const P = B.beltPoint(EXT_GEO, 0.054); const p = toScr(cam, P.x, P.y - 90); w_ += E.plusOne(p.x + ((i * 37) % 5 - 2) * 46, p.y - (i % 2) * 40, t - t0, '+1', '#FFE14D', 60); }
  return w_ + K.bang('×10', 1500, 300, pop(t, tTen, 0.22), 160, -8, '#FFE14D');
}

// ================================================================= LULU
// ---- 30. "And in the room next door," — the house at night: the camera glides from YOUR window to Lulu's
function shDoor(t) {
  const cam = camPath(t, [[CUT.door, camAt(HX.heroWindow.x, HX.heroWindow.y, 2.4)], [CUT.girl, camAt(HX.luluWindow.x, HX.luluWindow.y + 10, 2.9)]], ease.inOut);
  const o = { time: 'storm', roofHole: 1, belt: true, heroWindow: 'rainbow', luluWindow: 'night', smoke: false, coins: 1 };
  return exterior(t, cam, o, { world: extBelt(t, { mode: 'lucky', items: beltRiders(t, 3) }) }) + E.specks(t, 0, 1920, -100, 1080, 20, '#FFF7D6', 51, 120, 6);
}
// ---- 31. "a little girl was holding an empty box." — through her window: Lulu on her bed with the empty shoe box
function shGirl(t) {
  const cam = camPath(t, [[CUT.girl, camAt(1450, 650, 1.85, 1255, 705)], [CUT.coil, camAt(1450, 645, 2.0, 1255, 705)]], ease.inOut);
  const Ls = H.luluRoom.layers(t, { time: 'night', empty: true, shoebox: false, rain: true });
  const lu = H.seatPose(H.SPOTS.luluRoom.bed.sit, 0.58, {});
  const lulu = actor('lulu', t, { ...lu, ...NV, shoebox: true, crying: 0.75, headRot: 6 + 2 * Math.sin(t * 1.3), turn: -0.1, face: { name: 'sad', eyes: { look: [0, 0.7] } } }, { arms: false });
  let w_ = view(cam, Ls.bg, 0.6) + view(cam, Ls.mid, 1) + view(cam, lulu, 1) + view(cam, Ls.front + Ls.fg, 1) + view(cam, Ls.light, 1);
  const wz = 1 + 0.06 * seg(t, CUT.girl, CUT.coil);
  w_ += sc(H.windowFrame(t, { which: 'lulu', time: 'night', rain: true, cx: 960, cy: 470, w: 1180, h: 800 }), 1255, 650, wz);
  return w_;
}

// ================================================================= THE COIL + THE BURIED COMPUTER
const COIL_S = 0.24;
const coilOpts = (t) => ({ x: HX.coil.cx, y: HX.coil.cy, s: COIL_S, t, pose: 'coil', ring: { rx: 640 / COIL_S, ry: 300 / COIL_S, turns: 1.3, rise: 500 }, face: 'sleepy' });
// ---- 32. "And the computer was buried" — the dragon coiled around the house, snoozing; push toward YOUR window
function shCoil(t) {
  const cam = camPath(t, [[CUT.coil, camAt(960, 400, 0.78)], [CUT.buried, camAt(1060, 450, 1.0)]], ease.inOut);
  const o = { time: 'storm', roofHole: 1, dragonCoil: 1, coins: 1, heroWindow: 'red', smoke: false };
  const co = coilOpts(t);
  return exterior(t, cam, o, { back: BR.spaghettone({ ...co, layer: 'back' }), world: BR.spaghettone({ ...co, layer: 'front' }) }) + E.specks(t, 0, 1920, -100, 1080, 22, '#FFF7D6', 53, 110, 6);
}
// ---- 33. "under a mountain of money." — the bedroom: the coin mountain over the desk, brainrots asleep on it; hold
function shBuried(t) {
  const cam = camPath(t, [[CUT.buried, camAt(940, 520, 1.02)], [END, camAt(1000, 440, 1.3)]], ease.inOut);
  const o = { time: 'night', buried: 1, roofHole: 1, storm: true, screen: gameScr(t, 'secret'), clock: '00:47' };
  // the dragon's coil body passing the window outside
  const sp = [];
  for (let i = 0; i < 16; i++) { const u = i / 15; sp.push([-2600 + u * 5200, 160 * Math.sin(u * 4 + t * 0.8)]); }
  const coilBody = BR.spaghettone({ x: 1760, y: 420, s: 0.22, t, pose: 'fly', spine: sp, wings: false, face: 'sleepy' });
  const pk = { x: 905, y: 420, s: 0.3, t, face: 'sleepy' }, tp = { x: 760, y: 760, s: 0.33, t, flip: true };
  let critters = BR.pancakini(pk) + BR.gommarello({ x: 1110, y: 690, s: 0.32, t, seed: 2 }) + BR.tostapane(tp);
  const a1 = BR.anchor('pancakini', pk, 'coin'), a2 = BR.anchor('tostapane', tp, 'coin');
  const pops = B.earner({ x: a1.x, y: a1.y, t, perSec: 25, t0: EARN.pancake, period: 1, s: 0.7, counter: false }) + B.earner({ x: a2.x, y: a2.y, t, perSec: 5, t0: EARN.toaster, period: 1, s: 0.7, counter: false, seed: 3 });
  critters += BR.calzino({ x: 1010, y: 300, s: 0.28, t, pose: 'curl', stink: 0.3 }) + BR.cactusko({ x: 1230, y: 860, s: 0.3, t });
  let w_ = bedroom(t, cam, o, { sky: coilBody, skyK: 0.8, standing: critters + pops });
  w_ += view(cam, E.specks(t, 600, 980, -200, 900, 16, '#FFF7D6', 57, 90, 6), 1);
  return w_;
}

// ================================================================= router
const SHOTS = [
  [CUT.clock, shClock], [CUT.warn, shWarn], [CUT.squeeze, shSqueeze], [CUT.burst, shBurst], [CUT.roar, shRoar], [CUT.awe, shAwe], [CUT.real, shReal],
  [CUT.million, shMillion], [CUT.hungry, shHungry], [CUT.dad, shDad], [CUT.noises, shNoises], [CUT.sky, shSky], [CUT.land, shLand], [CUT.experts, shExperts],
  [CUT.delicious, shDelicious], [CUT.petunias, shPetunias], [CUT.world, shWorld], [CUT.drown, shDrown], [CUT.shut, shShut], [CUT.how, shHow],
  [CUT.rebirth, shRebirth], [CUT.rebirthQ, shRebirthQ], [CUT.lose, shLose], [CUT.money, shMoney], [CUT.base, shBase], [CUT.every, shEvery], [CUT.zero, shZero],
  [CUT.oneMore, shOneMore], [CUT.ten, shTen], [CUT.door, shDoor], [CUT.girl, shGirl], [CUT.coil, shCoil], [CUT.buried, shBuried],
];
function shotAt(t) {
  let s = SHOTS[0];
  for (const x of SHOTS) if (t >= x[0]) s = x;
  return s;
}
const NEWS_SHOTS = new Set([shSky, shLand, shExperts, shDelicious]);
function scene(t) {
  const [, fn] = shotAt(t);
  return S.rect(-10, -10, 1940, 1100, 0, { fill: '#0A0620' }) + fn(t);
}
function look(t) {
  const fn = shotAt(t)[1];
  if (NEWS_SHOTS.has(fn) || fn === shEvery) return { grade: null, vignette: 0.5 };
  if (fn === shGirl || fn === shBuried) return { grade: 'cool', vignette: 0.95 };
  return { grade: 'cool', vignette: 0.85 };
}
function noCaptions(t) { return t > A[1].a - 0.15 && t < A[1].b + 0.4; }
function captionY(t) {
  const fn = shotAt(t)[1];
  return NEWS_SHOTS.has(fn) ? 790 : 1010;
}

// the beats the sound sheet (audio/cues/gen_sc08.js) times its hits on — all derived from the voice
const BEATS = { tFlip, tRed, tWake, tCrack, tBurst, tBolt, tBolt2, tRoar, tPeek, tCard, tMil, tSec, tHungry, tChomp, tSlurp, tLand, tSmell, tDel, tNapkin, tFork, tParm,
  tMiaStop, tMoneyX, tBaseX, tSingle, tBrEnd, tZero, tOne, tTen, TEN0, FAN_N: FAN.length, MIA_STOP, EARN };
module.exports = { scene, look, captionY, noCaptions, CUT, BEATS, SHOTS: SHOTS.map(([t0, fn]) => [t0, fn.name]) };
