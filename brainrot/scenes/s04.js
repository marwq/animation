// SC 04 · THE MORNING (291.96 … 346.60). The coin-drunk bedroom at sunrise: knee-deep gold, everyone asleep (the hero sitting
// up in bed with Scatolino asleep on his head, the pancake penguin on a coin heap, the fridge-rex snoring on its feet, the sock
// hanging from the curtain rod like a bat) — and every one of them still earning. Dad opens the door ("Kiddo, breakfast is—"):
// the room empties itself through the door, the hallway avalanche sweeps him down the hall and buries him to the chest; the
// penguin belly-slides out on a syrup trail and pops up in his face ("WHY IS THERE A PENGUIN…"), a +$25 coin bonks his
// forehead; the hero in the doorway ("Technically, he's a brainrot." + nameplate), "Is it… dangerous?" (the penguin opens its
// beak, Dad flinches) → "Only to food." = the KITCHEN: the fridge-rex empties the real fridge, then swallows the fridge itself
// (GULP); "Well." (BURP) — "It does keep the milk cold." (the milk goes into the rex, frost puff, Dad shrugs + sips).
// Lulu: Scatolino toddles in, "SCATOLINO!" (smash zoom, hearts), the spinning hug, his squeaky reply, the shoe-box bed ("I'm
// gonna love you forever."), the tea party in the tiny hat (his coin plinks into his teacup), "Sca-to-li-no." sip.
// "By lunchtime…": ZOOM BOX trucks + movers → the THRONE, the GIANT TV, the HOT TUB (cannonball), "In your bedroom." wide.
// The belt down Juniper Lane, NEXT SPAWN 0:00 → a new brainrot out of the window on "One new brainrot", then EVERY. SINGLE.
// MINUTE. (three smash cuts, three more brainrots); Mr. Grubb at his gate with the eaten petunias, the light-bulb snail
// behind him switching on at "light bulb", the last petunia slurped; "It's fine." (the hero in the throne) — "I'll turn it
// off…" (the STOP THE BELT? dialog, the cursor trembling over TURN OFF) — "…after one more." (click ONE MORE: a Cactusko rides
// out) — coin eyes, whip into SC 05.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const AC = require('./acting');
const E = require('./s04_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, view, actor } = K;
const { L } = K.V;
const { tf, pop, sc, fade, boing, shakeAll, camAt, toScr, camLerp, whip, smash, flashCol, zoomLines, streaks, letterbox, tint, softFrame, hearts, heartBurst, stamp, chip, clockIcon, room, earn } = E;

const A = Array.from({ length: 14 }, (_, i) => L('04.' + i));
const T0 = K.V.scene('SC 04').start, END = K.V.scene('SC 05').start;     // == main.js RANGES for SC 04
const w = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;

// ================================================================= the cut list (all from the voice)
const CUT = {};
CUT.morning = T0;
CUT.out = w(0, 'is') + 0.42;            // the hallway: Dad swept down the hall by the avalanche
CUT.why = w(0, 'WHY') - 0.06;           // Dad buried to the chest; the penguin slides out
CUT.tech = A[1].a + 0.06;               // the hero in his doorway
CUT.danger = A[2].a - 0.1;
CUT.food = A[3].a - 0.18;               // "Only to food." = the kitchen
CUT.well = A[4].a - 0.1;
CUT.milk = w(4, 'It') - 0.1;
CUT.lulu = A[4].b + 1.0;                // Scatolino toddles into Lulu's room
CUT.squeal = A[5].a - 0.05;
CUT.real = w(5, "He's") - 0.12;
CUT.sca = A[6].a - 0.12;
CUT.love = A[7].a - 0.3;
CUT.tea = A[8].a - 0.5;
CUT.sca2 = A[9].a - 0.15;
CUT.lunch = A[10].a - 0.12;
CUT.chair = w(10, 'gaming') - 0.22;
CUT.tv = w(10, 'giant') - 0.28;
CUT.tub = w(10, 'hot') - 0.4;
CUT.bedroom = w(10, 'In') - 0.12;
CUT.belt = A[11].a - 0.12;
CUT.one = w(11, 'One') - 0.14;
CUT.every = w(11, 'Every') - 0.05;
CUT.single = w(11, 'Single') - 0.05;
CUT.minute = w(11, 'Minute') - 0.05;
CUT.young = A[12].a - 0.22;
CUT.bulb = w(12, 'Something') - 0.12;
CUT.ate = w(12, 'just') - 0.14;
CUT.fine = A[13].a - 0.28;
CUT.off = w(13, "I'll") - 0.14;
CUT.more = w(13, 'after') - 0.16;
CUT.face = A[13].b + 0.05;
{
  const ks = Object.keys(CUT);
  for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.2) CUT[ks[i]] = CUT[ks[i - 1]] + 0.2;
}
// beats inside shots
const tDoor = w(0, 'is');                       // Dad opens the bedroom door
const tFlood = tDoor + 0.16;                    // the coins rush out
const tLand = CUT.why - 0.04;                   // Dad slams into the heap
const tSlideStop = w(0, 'PENGUIN') - 0.1;       // the penguin stops in Dad's face
const tPenguin = w(0, 'PENGUIN'), tPancakes = w(0, 'PANCAKES'), tHallway = w(0, 'HALLWAY');
const tBonkPop = A[0].b - 0.1;                  // the +$25 coin pops out of the penguin …
const tBonk = tBonkPop + 0.86;                  // … and bonks Dad's forehead
const tBrainrot = w(1, 'brainrot');
const tDangerous = w(2, 'dangerous');
const tFood = w(3, 'food');
const tFoodEnd = tFood + 0.15;                  // the shelves are empty
const tSuck = tFoodEnd + 0.05;                  // the rex looks at the fridge …
const tSuck1 = tSuck + 0.14, tGulp = Math.min(CUT.well - 0.06, tSuck1 + 0.45);   // … opens wide, swallows it, GULP
const tBurp = A[4].a + 0.18;
const tReach = w(4, 'keep'), tPlace = w(4, 'milk') + 0.05, tCold = w(4, 'cold');
const tShrug = A[4].b + 0.05, tSip = A[4].b + 0.6;
const tLuluTurn = CUT.squeal - 0.45;
const tReal1 = w(5, 'real'), tReal2 = w(5, 'real', 1);
const tHop = CUT.love + 0.05, tIn = tHop + 0.42, tForever = w(7, 'forever');
const tPour = w(8, 'More'), tTeaCoin = w(8, 'tea') - 0.75;
const tSip2 = A[9].b - 0.25;
const tThrone = w(10, 'gaming'), tChairW = w(10, 'chair');
const tTV = w(10, 'giant'), tTVw = w(10, 'TV');
const tTub = w(10, 'hot'), tTubW = w(10, 'tub');
const tJump = tTub + 0.2, tSplash = tTub + 0.62;
const tSpawn1 = w(11, 'brainrot');
const tEvery = w(11, 'Every'), tSingle = w(11, 'Single'), tMinute = w(11, 'Minute');
const tLight = w(12, 'light'), tBack = w(12, 'back');
const tPetunias = w(12, 'petunias'), tSlurp = tPetunias + 0.32;
const tFine = w(13, 'fine');
const tTurn = w(13, 'turn'), tAfter = w(13, 'after'), tClick = w(13, 'more');
const tRide = tClick + 0.25;

// ================================================================= places
const SPB = H.SPOTS.bedroom, SPH = H.SPOTS.hallway, SPK = H.SPOTS.kitchen, SPL = H.SPOTS.luluRoom, SPF = H.SPOTS.frontDoor;
const SPS = ST.SPOTS.street;
const TNK = H.tone({ morn: 1 });
const LULU_SIZE = 0.58;
const zzz = (t, x, y, s = 1) => S.g(K.C.zzz(t, 0, 0), tf(x, y, s));

// the bedroom belt: out of the monitor, across the desk, out of the open window
const BED_PATH = SPB.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
const BED_GEO = B.beltGeom(BED_PATH, 70);
function bedBelt(t, items = [], o = {}) {
  const M = SPB.monitor;
  return B.beltFromScreen({ screenRect: { x: M.x0, y: M.y0, w: M.w, h: M.h }, exit: M.mouth, path: BED_PATH, t, k: 1, width: 118, mode: 'normal', glass: o.glass ?? 0.35, items, speed: 120, ...o });
}
// riders: one brainrot every `gap` s riding the belt at `speed` px/s (u from its entry time)
function riders(t, keys, t0, gap, speed, geo = BED_GEO, s = 0.42) {
  const out = [];
  keys.forEach((key, i) => {
    const u = B.beltU(geo, t, t0 + i * gap, speed);
    if (u > 0 && u < 0.98) out.push({ key, u, s, pose: 'belt', flip: true });
  });
  return out;
}
// the street belt: out of the hero's window, down the lawn, along the far parking lane
const ST_PATH = SPS.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.s / 0.34 }));
const ST_GEO = B.beltGeom(ST_PATH, 90);
function streetBelt(t, items) { return B.belt({ path: ST_PATH, t, width: 100, items, speed: 140 }); }
const CROWD5 = ['tostapane', 'gommarello', 'pizzapollo', 'ombrellino', 'cactusko'];

// ================================================================= SHOTS
// ---- 1. the coin-drunk morning: pan from the window (sock, belt, rex) to the bed and the door; "Kiddo, breakfast is—" O.S.;
//         the door opens and the room empties itself through it, taking Dad with it
function bedroomMorning(t, cam, o = {}) {
  const doorK = ease.out(seg(t, tDoor, tDoor + 0.16));
  const flood = seg(t, tFlood, tFlood + 0.12) * (1 - seg(t, CUT.out - 0.05, CUT.out));
  // the hero asleep, sitting up in bed under the coin duvet; Scatolino asleep on his head
  const heroP = H.seatPose(SPB.bed.sit, 1, { pajamas: true, headRot: 10 + 3 * Math.sin(t * 1.3), face: { name: 'sleepy', eyes: { type: 'closed' }, mouth: 'o' }, armL: 8, armR: 8 });
  let seated = actor('you', t, heroP);
  const ht = CAST.headTop('you', heroP);
  seated += BR.scatolino({ x: ht.x + 6, y: ht.y + 14, s: 0.5, t, pose: 'sit', face: 'asleep', shadow: false, lean: 8 });
  // the penguin asleep on a coin heap, the rex snoring on its feet, the sock hanging from the curtain rod
  const pg = { x: 1110, y: 816, s: 0.5, t, face: 'sleepy', wobble: 0.4 };
  const sk = { x: 1745, y: 156, s: 0.5, t, pose: 'hang', bar: false, stink: 0.4 };
  const tg = { x: 1420, y: 905, s: 0.5, t, flip: true, seed: 2 }, gm = { x: 720, y: 912, s: 0.5, t, seed: 5 };
  let stand = B.coinPile({ x: 1110, y: 960, w: 400, h: 150, t, seed: 3 }) + BR.pancakini(pg) + BR.calzino(sk) + BR.tostapane(tg) + BR.gommarello(gm);
  stand += B.coinPile({ x: 170, y: 975, w: 360, h: 120, t, seed: 7 });
  // Dad in the doorway (the door is far left)
  if (doorK > 0.05) {
    const swept = seg(t, tFlood + 0.02, tFlood + 0.2);
    const dp = { x: SPB.door.stand.x - 420 * ease.in(swept), y: SPB.door.stand.y - 30 * swept, s: SPB.door.stand.s, mug: true, rot: -70 * ease.out(swept), lift: 160 * swept, turn: 0.3, volume: false,
      face: t < tFlood - 0.02 ? 'happy' : { name: 'scream' } };
    stand += actor('dad', t, dp);
  }
  let over = '';
  // asleep but still earning
  over += earn('pancakini', pg, t, { s: 0.55 }) + earn('calzino', { ...sk, pose: 'fly', y: 600 }, t, { s: 0.55, dy: -80 }) + earn('tostapane', tg, t, { s: 0.5 }) + earn('gommarello', gm, t, { s: 0.5 });
  over += zzz(t, ht.x + 40, ht.y - 10, 0.8) + zzz(t + 0.4, 1150, 690, 0.7) + zzz(t + 0.8, 1800, 330, 0.8) + zzz(t + 0.2, 1450, 800, 0.6) + zzz(t + 0.6, 740, 820, 0.6);
  // the coins rush out of the door
  if (flood > 0) {
    over += B.coinPile({ x: SPB.door.x0 + 120, y: 990, w: 420, h: 260 * flood, t, seed: 6, slide: 1 });
    over += B.coinFountain({ x: SPB.door.x0 + 150, y: 860, t, k: flood, power: 1400, spread: 0.6, floorY: 1000, seed: 5, n: 45 });
    over += S.g(K.C.speedLines(-500, 900, 880, 16, 7, '#FFF3B0', 220), null, { opacity: f(0.9 * flood) });
  }
  const beltItems = riders(t, ['gommarello', 'tostapane'], T0 - 3.2, 2.6, 120);
  return room('bedroom', t, { time: 'morning', coins: 1, win: 1, door: doorK, clock: '7:15' }, cam, { mid: bedBelt(t, beltItems), seated, stand, over });
}
function shMorning(t) {
  let cam = camKeys(t, [[T0, camAt(1450, 470, 1.32)], [tDoor - 0.15, camAt(640, 560, 0.94)]]);
  cam = shakeAll(cam, t, [[tFlood, 0.4, 12]]);
  return bedroomMorning(t, cam) + smash(t, T0, 0.12, 0.45) + whip(t, CUT.out, 1, 0.1);
}
const camKeys = (t, keys) => K.camKeys(t, keys, ease.inOut);

// ---- hallway pieces
const DAD_X = 1300, DAD_Y = 990;
const PG_REST = { x: 1172, y: 786 };
const PG_FOOT = { x: 1010, y: 912 };
function dadBuried(t, o = {}) {
  const fl = o.flail ?? 1;
  const p = { x: DAD_X, y: DAD_Y, s: 0.5, volume: o.volume ?? true, turn: o.turn ?? -0.25, armL: 140 + 20 * Math.sin(t * 13) * fl, armR: 140 - 20 * Math.sin(t * 13 + 1) * fl, bendL: 20, bendR: 20, lean: o.lean || 0, face: o.face || 'scream', ...(o.pose || {}) };
  let s = actor('dad', t, p, { arms: false });
  // his mug landed on his head, upside down, coffee dripping
  if (o.mug !== false) {
    const ht = CAST.headTop('dad', p);
    s += X.mug({ x: ht.x + 8, y: ht.y + 14, s: 0.5, rot: 172, t, steam: 0 });
    const dr = (t * 1.6) % 1;
    s += S.ellipse(ht.x - 26, ht.y + 40 + dr * 90, 6, 9, { fill: '#7A4A22', opacity: f(1 - dr) });
  }
  return { svg: s, pose: p };
}
const PILE_H = 270;
const dadPile = (t) => B.coinPile({ x: DAD_X, y: 1004, w: 600, h: PILE_H, t, seed: 9, slide: 0.2 });
function hallSet(t, cam, sl, o = {}) {
  return room('hallway', t, { time: 'morning', heroDoor: 1, coins: o.coins ?? 0.85, ...o.set }, cam, sl);
}
// ---- 2. Dad surfs the avalanche down the hall, the mug flies
function shSwept(t) {
  const u = seg(t, CUT.out, tLand);
  const cam = shakeAll(camLerp(t, CUT.out, tLand, camAt(860, 600, 1.18), camAt(1180, 640, 1.22), ease.out), t, [[tLand, 0.45, 18]]);
  const coins = lerp(0.4, 0.85, ease.out(u));
  const fx = B.coinFountain({ x: SPH.heroDoor.mouth.x, y: SPH.heroDoor.mouth.y, t, k: 1, power: 1300, spread: 0.5, floorY: 990, seed: 3, n: 45 });
  const dp = { x: lerp(700, DAD_X, ease.out(u)), y: lerp(940, DAD_Y, u), s: 0.5, rot: lerp(-70, -20, u) + 30 * Math.sin(u * 7), lift: 160 * Math.sin(u * Math.PI), armL: 160, armR: 120, bendL: 30, volume: false, face: 'scream' };
  let stand = actor('dad', t, dp, { arms: false });
  // the mug tumbling through the air
  const mx = lerp(760, DAD_X + 20, u), my = lerp(700, 380, u) + 900 * (u - 0.5) * (u - 0.5) - 220;
  stand += X.mug({ x: mx, y: my, s: 0.5, rot: u * 720, t, steam: 0 });
  const over = B.coinPile({ x: DAD_X, y: 1004, w: 600, h: PILE_H, t, seed: 9, fill: seg(t, tLand - 0.2, tLand + 0.1), slide: 1 }) + fx;
  return hallSet(t, cam, { stand, over }, { coins }) + streaks(t, 300, 900, 14, 3, '#FFF6C8', 0.45, 3200, 1);
}
// ---- 3. buried; the penguin belly-slides out of the bedroom on a syrup trail and pops up in his face
function penguinAt(t) {
  const tHop0 = tSlideStop - 0.26;
  if (t < tHop0) {
    const u = seg(t, CUT.why, tHop0);
    return { x: lerp(640, PG_FOOT.x, ease.out(u)), y: PG_FOOT.y, s: 0.5, t, pose: 'slide', flip: true, face: 'joy' };
  }
  if (t < tSlideStop) {
    const u = seg(t, tHop0, tSlideStop);
    return { x: lerp(PG_FOOT.x, PG_REST.x, u), y: lerp(PG_FOOT.y, PG_REST.y, u) - 110 * Math.sin(u * Math.PI), s: 0.5, t, flip: true, face: 'excited', sy: 1.1 };
  }
  const b = boing(t, tSlideStop + 0.04, 0.3, 0.8);
  return { x: PG_REST.x, y: PG_REST.y, s: 0.5, t, flip: true, face: t > tPancakes - 0.1 && t < tPancakes + 0.6 ? 'excited' : 'happy', wobble: 1 + 2.5 * bump(t, tPancakes, tPancakes + 0.6), sy: b.sy };
}
function syrup(t) {
  const k = seg(t, CUT.why, tSlideStop - 0.26);
  if (k <= 0) return '';
  return BR.syrupTrail([[660, PG_FOOT.y + 4], [840, PG_FOOT.y + 6], [PG_FOOT.x - 30, PG_FOOT.y + 4]], { w: 40, s: 0.5, k });
}
function shPenguin(t) {
  const smashZ = t >= tHallway - 0.04 && t < tBonkPop - 0.15;
  let cam = smashZ ? camAt(DAD_X - 20, 540, 2.45) : camKeys(t, [[CUT.why, camAt(1150, 690, 1.3)], [tHallway - 0.1, camAt(1230, 640, 1.6)], [tBonkPop - 0.15, camAt(1240, 640, 1.65)], [CUT.tech, camAt(1250, 630, 1.78)]]);
  cam = shakeAll(cam, t, [[CUT.why, 0.25, 8], [tHallway, 0.4, 14], [tBonk, 0.25, 8]]);
  const bonked = t > tBonk;
  const yell = K.V.talking('DAD', t) ? (Math.floor(t * 9) % 3 ? 'scream' : 'O') : 'O';
  const d = dadBuried(t, { volume: !smashZ && t < tHallway - 0.5, face: bonked ? { name: 'dizzy' } : t < w(0, 'WHY') - 0.05 ? 'shocked' : { name: 'scared', mouth: yell, fx: ['sweat2'] }, flail: t < A[0].b ? 1 : 0.2 });
  const pg = penguinAt(t);
  let stand = syrup(t) + d.svg;
  let over = dadPile(t) + BR.pancakini(pg);
  if (t > tSlideStop) over += earn('pancakini', pg, t, { s: 0.45, dy: -40, t0: tSlideStop + 0.3, pops: false });
  // the +$25 coin pops out of the penguin and bonks Dad's forehead
  const ca = BR.anchor('pancakini', pg, 'coin'), dh = CAST.headTop('dad', d.pose);
  over += B.coinPop({ x: ca.x, y: ca.y, age: t - tBonkPop, value: 25, s: 0.9, land: [dh.x - 6, dh.y + 70], seed: 4 });
  if (t > tBonk && t < tBonk + 0.6) over += K.bang('BONK!', dh.x - 120, dh.y + 20, pop(t, tBonk, 0.15), 54, -10, '#FFFFFF');
  if (t > tSlideStop && t < tSlideStop + 0.5) over += K.C.burst(pg.x, pg.y - 80, seg(t, tSlideStop, tSlideStop + 0.5), '#FFE14D');
  // the coins still trickling out of the bedroom door
  over += B.coinFountain({ x: SPH.heroDoor.mouth.x, y: SPH.heroDoor.mouth.y, t, k: 1 - seg(t, CUT.why, CUT.why + 0.8), power: 1000, spread: 0.4, floorY: 990, seed: 8, n: 30 });
  let o = hallSet(t, cam, { stand, over });
  if (smashZ) { const p = toScr(cam, DAD_X, 540); o += zoomLines(p.x, p.y, 1 - seg(t, tHallway + 0.3, tBonkPop - 0.15), t, '#FFFFFF', 24, 360); }
  return o + smash(t, tHallway - 0.04, 0.12, 0.7) + smash(t, CUT.why, 0.1, 0.4);
}
// ---- 4. "Technically, he's a brainrot." — the hero in his doorway, waist-deep, Scatolino still asleep on his head
function heroDoorway(t, o = {}) {
  const p = { x: SPH.heroDoor.stand.x, y: SPH.heroDoor.stand.y, s: SPH.heroDoor.stand.s, pajamas: true, turn: 0.35, face: o.face, ...(o.pose || {}) };
  let s = actor('you', t, p, o.act || {});
  const ht = CAST.headTop('you', p);
  s += BR.scatolino({ x: ht.x + 4, y: ht.y + 14, s: 0.46, t, pose: 'sit', face: o.scaFace || 'asleep', shadow: false, lean: 6 });
  s += B.coinPile({ x: p.x + 10, y: p.y + 60, w: 380, h: 250, t, seed: 21 });
  if (!o.scaFace) s += zzz(t, ht.x + 40, ht.y - 20, 0.6);
  return s;
}
function shTech(t) {
  const cam = camLerp(t, CUT.tech, CUT.danger, camAt(990, 600, 1.3), camAt(1000, 600, 1.4));
  const yawn = t < A[1].a + 0.35;
  const hero = heroDoorway(t, { face: yawn ? { name: 'sleepy', mouth: 'yawn' } : { name: 'deadpan', eyes: { upper: 0.45 } } });
  const d = dadBuried(t, { face: { name: 'confused', eyes: { look: [-0.9, 0] } }, flail: 0, turn: -0.55, pose: { armL: 40, armR: 30, bendL: 0, bendR: 0 } });
  const pg = { x: PG_REST.x, y: PG_REST.y, s: 0.5, t, pose: t > tBrainrot + 0.3 ? 'wave' : 'stand', face: 'happy' };
  let over = dadPile(t) + BR.pancakini(pg);
  const a = BR.anchor('pancakini', pg, 'card');
  over += B.nameplate({ key: 'pancakini', x: a.x - 20, y: a.y - 6, s: 0.62, t, k: seg(t, tBrainrot - 0.05, tBrainrot + 0.4) });
  if (t > tBrainrot + 0.4) over += earn('pancakini', pg, t, { s: 0.5, dy: -150, t0: tBrainrot + 0.5 });
  return hallSet(t, cam, { stand: hero + d.svg, over }) + smash(t, tBrainrot, 0.1, 0.35);
}
// ---- 5. "Is it... dangerous?" — the penguin waddles closer, opens its beak, Dad flinches; then it just waves
function shDanger(t) {
  let cam = camLerp(t, CUT.danger, CUT.food, camAt(1240, 620, 1.95), camAt(1250, 610, 2.2));
  cam = shakeAll(cam, t, [[tDangerous + 0.05, 0.3, 8]]);
  const flinch = ease.out(seg(t, tDangerous, tDangerous + 0.2));
  const d = dadBuried(t, { volume: false, face: { name: 'scared', fx: ['sweat'] }, flail: 0, turn: -0.5, lean: lerp(-4, -16, flinch), pose: { armL: lerp(30, 70, flinch), armR: lerp(30, 80, flinch), bendL: -40, bendR: -40, bodyY: 10 * flinch } });
  const walkU = seg(t, CUT.danger + 0.1, tDangerous - 0.05);
  const px = lerp(PG_REST.x, PG_REST.x + 34, ease.inOut(walkU));
  const pg = { x: px, y: PG_REST.y - 10 * ease.inOut(walkU), s: 0.5, t, flip: true, pose: walkU > 0 && walkU < 1 ? 'waddle' : t > tDangerous + 0.45 ? 'wave' : 'stand', beak: bump(t, tDangerous, tDangerous + 0.5), face: t > tDangerous + 0.45 ? 'joy' : 'happy' };
  let over = dadPile(t) + BR.pancakini(pg);
  if (t > tDangerous && t < tDangerous + 0.6) over += K.bang('!', d.pose.x + 100, 420, pop(t, tDangerous, 0.15), 70, 8, '#FF5A5A');
  return hallSet(t, cam, { stand: d.svg, over });
}

// ---- kitchen pieces
const REX = { x: SPK.rex.x, y: SPK.rex.y, s: 0.5, flip: true };
const DADK = { x: 1665, y: 990, s: 0.5 };
const FRIDGE_C = { x: (SPK.fridge.x0 + SPK.fridge.x1) / 2, y: (SPK.fridge.top + SPK.fridge.floor) / 2 };
const kitchenSet = (t, cam, o, sl) => room('kitchen', t, { time: 'morning', meal: 'breakfast', ...o }, cam, sl);
// ---- 6. "Only to food." — the rex empties the real fridge, then swallows the fridge itself
function shFood(t) {
  const sucking = t >= tSuck1, gone = t >= tSuck1;
  let cam = camKeys(t, [[CUT.food, camAt(1460, 560, 1.5)], [tSuck, camAt(1470, 560, 1.58)], [tGulp, camAt(1440, 560, 1.78)]]);
  cam = shakeAll(cam, t, [[tGulp, 0.45, 22], [tFood, 0.2, 6]]);
  const foodK = 1 - seg(t, CUT.food + 0.05, tFoodEnd);
  const look = t > tFoodEnd && t < tSuck1;
  const rex = { ...REX, t, chomp: t < tFoodEnd, open: t >= tSuck1 && t < tGulp ? 1 : 0, brow: look ? 1 : 0, face: t >= tGulp ? 'satisfied' : look ? 'hungry' : undefined, look: look ? [1, 0] : undefined };
  let stand = BR.frigorifero(rex);
  const m = BR.anchor('frigorifero', rex, 'mouth');
  const mouth = { x: m.x + 30, y: m.y + 120 };
  // the food stream: shelf → jaw, one item every 0.1 s
  let over = '';
  for (let i = 0; i < 8; i++) {
    const t0 = CUT.food + 0.04 + i * 0.09, u = seg(t, t0, t0 + 0.26);
    if (u <= 0 || u >= 1) continue;
    const sx = FRIDGE_C.x - 60 + 60 * hash(i * 2.1), sy = 420 + 240 * hash(i * 3.3);
    const x = lerp(sx, mouth.x, u), y = lerp(sy, mouth.y, u) - 260 * Math.sin(u * Math.PI);
    const x0 = lerp(sx, mouth.x, u - 0.12), y0 = lerp(sy, mouth.y, u - 0.12) - 260 * Math.sin((u - 0.12) * Math.PI);
    if (u > 0.12) over += S.path(`M${f(x0)} ${f(y0)} L${f(x)} ${f(y)}`, ln(26, '#FFFFFF', 0.55));
    over += E.food(E.FOODS[i], x, y, lerp(1.5, 0.8, u), u * 540 * (i % 2 ? 1 : -1));
  }
  if (t > tFood - 0.05 && t < tFood + 0.55) over += K.bang('CHOMP!', 1240, 300, pop(t, tFood - 0.05, 0.15), 64, -8, '#FFD84A');
  // the fridge itself: sucked into the open jaw, squashing, spinning
  if (sucking && t < tGulp) {
    const u = ease.in(seg(t, tSuck1, tGulp));
    const fr = H.retroFridge(SPK.fridge, TNK, { open: 0.7, food: 0 });
    const x = lerp(FRIDGE_C.x, mouth.x + 10, u), y = lerp(FRIDGE_C.y, mouth.y, u);
    over += S.g(S.g(fr, `translate(${f(-FRIDGE_C.x)} ${f(-FRIDGE_C.y)})`), `translate(${f(x)} ${f(y)}) rotate(${f(-25 * u)}) scale(${f(lerp(1, 0.08, u) * lerp(1, 0.6, u))} ${f(lerp(1, 0.08, u))})`);
    over += S.g(K.C.speedLines(mouth.x + 60, FRIDGE_C.x + 300, 520, 10, 4, '#FFFFFF', 400), null, { opacity: f(0.7) });
  }
  if (t >= tGulp && t < tGulp + 0.7) over += stamp('GULP!', 1180, 330, seg(t, tGulp, tGulp + 0.3), 96, -8, '#FFFFFF', { plate: '#2FBF4F' });
  const set = kitchenSet(t, cam, { fridgeOpen: gone ? 0 : 1, food: foodK, fridge: gone ? 'eaten' : 'normal' }, { stand, over });
  return set + smash(t, CUT.food, 0.12, 0.6) + flashCol(t, tGulp, 0.15, '#FFFFFF', 0.5);
}
// Dad with his mug and the milk (screen-left hand)
function dadKitchen(t, o = {}) {
  const reach = o.reach || 0;
  const p = { x: DADK.x, y: DADK.y, s: DADK.s, volume: o.volume ?? true, mug: o.sip ? 'sip' : true, turn: -0.5, armL: lerp(18, 84, reach), bendL: lerp(-70, -10, reach), face: o.face || 'deadpan', ...(o.pose || {}) };
  let s = actor('dad', t, p, { arms: false });
  if (o.milk !== false) {
    const h = CAST.handPos('dad', p, -1);
    s += E.milk(h[0] - 10, h[1] + 40, 0.42, lerp(0, -10, reach));
  }
  return { svg: s, pose: p };
}
// ---- 7. "Well." — the empty spot (dashed outline), Dad standing in it with the milk; the rex burps
function shWell(t) {
  const cam = camLerp(t, CUT.well, CUT.milk, camAt(1210, 560, 1.12), camAt(1240, 560, 1.18));
  const rex = { ...REX, t, burp: seg(t, tBurp, tBurp + 0.8), face: 'satisfied' };
  const d = dadKitchen(t, { face: { name: 'deadpan', eyes: { look: [-0.8, 0] } } });
  const stand = BR.frigorifero(rex) + d.svg;
  return kitchenSet(t, cam, { fridge: 'eaten' }, { stand });
}
// ---- 8. "It does keep the milk cold." — the rex opens up like a fridge door, the milk goes in, frost; Dad shrugs + sips
function shMilk(t) {
  const cam = camLerp(t, CUT.milk, CUT.lulu, camAt(1470, 600, 1.55), camAt(1480, 610, 1.68));
  const open = ease.out(seg(t, tReach - 0.15, tReach + 0.2)) * (1 - ease.in(seg(t, tCold - 0.1, tCold + 0.12)));
  const reach = ease.inOut(seg(t, tReach, tPlace)) * (1 - ease.inOut(seg(t, tPlace + 0.1, tPlace + 0.45)));
  const placed = t > tPlace;
  const shrug = bump(t, tShrug, tShrug + 0.55);
  const rex = { ...REX, t, open: open * 0.62, face: open > 0.3 ? 'happy' : t > tCold ? 'satisfied' : 'happy' };
  const d = dadKitchen(t, { volume: false, reach, milk: !placed, sip: t > tSip && t < tSip + 0.6, pose: { bodyY: -8 * shrug, headRot: 6 * shrug }, face: shrug > 0.2 ? { name: 'deadpan', mouth: 'smallSmile' } : 'deadpan' });
  let stand = BR.frigorifero(rex);
  const m = BR.anchor('frigorifero', rex, 'mouth');
  if (placed && open > 0.15) stand += E.milk(m.x + 20, m.y + 230, 0.42, 0);
  stand += d.svg;
  let over = E.frost(m.x + 40, m.y + 60, t - tCold, 1.1);
  if (t > tCold) over += stamp('COLD ✓', m.x + 60, m.y - 60, seg(t, tCold, tCold + 0.3), 52, -6, '#BFF0FF', { plate: '#2486D6', out: seg(t, tCold + 1.2, tCold + 1.4) });
  over += earn('frigorifero', rex, t, { s: 0.6, dy: 40, t0: CUT.milk + 0.3 });
  return kitchenSet(t, cam, { fridge: 'eaten' }, { stand, over });
}

// ---- Lulu's room pieces
const luluSet = (t, cam, o, sl) => room('luluRoom', t, { time: 'morning', tea: true, ...o }, cam, sl);
const luluSeat = (extra = {}) => H.seatPose(SPL.tea.lulu, LULU_SIZE, extra);
// ---- 9. Scatolino toddles in through the door; Lulu looks up from her tea table
function shLuluIn(t) {
  const cam = camLerp(t, CUT.lulu, CUT.squeal, camAt(330, 840, 2.1), camAt(500, 745, 1.6));
  const u = seg(t, CUT.lulu, CUT.squeal - 0.1);
  const sca = { x: lerp(160, 430, u), y: 990, s: 0.62, t, pose: 'walk', flip: true, face: 'curious', look: [0.6, -0.4] };
  const turned = ease.out(seg(t, tLuluTurn, tLuluTurn + 0.2));
  const lp = luluSeat({ turn: lerp(0.4, -0.7, turned), teaset: false, face: turned > 0.5 ? { name: 'shocked', eyes: { look: [-0.8, 0.3] } } : 'happy', headRot: -6 * turned });
  const seated = actor('lulu', t, lp);
  let stand = BR.scatolino(sca);
  if (turned > 0.5) stand += K.bang('!', lp.x - 40, 560, pop(t, tLuluTurn + 0.1, 0.15), 60, 8, '#FF5FA8');
  return luluSet(t, cam, { door: 1 }, { seated, stand }) + smash(t, CUT.lulu, 0.12, 0.4);
}
// ---- 10. "SCATOLINO!" — smash zoom on Lulu: she springs up, heart eyes, hearts everywhere
const LULU_STAND = { x: 640, y: 990, s: 0.5 };
function shSqueal(t) {
  const jump = bump(t, CUT.squeal, CUT.squeal + 0.45);
  let cam = camLerp(t, CUT.squeal, CUT.real, camAt(650, 760, 2.7), camAt(650, 765, 2.9));
  cam = shakeAll(cam, t, [[A[5].a, 0.5, 14]]);
  const lp = { ...LULU_STAND, lift: 60 * jump, armL: 150, armR: 150, bendL: 30, bendR: 30, face: { name: 'love' }, volume: false, ...boing(t, CUT.squeal + 0.45, 0.2, 0.6) };
  const stand = actor('lulu', t, lp, { arms: false });
  const ht = CAST.headTop('lulu', lp);
  let o = luluSet(t, cam, {}, { stand, over: heartBurst(ht.x, ht.y + 130, t - A[5].a, 12, 0.7, 2, 150) + hearts(t, ht.x, ht.y + 260, 1, 6, 420, 3, 0.8) });
  const p = toScr(cam, ht.x, ht.y + 150);
  o = zoomLines(p.x, p.y, 1 - seg(t, A[5].a + 0.3, CUT.real), t, '#FF9ACB', 26, 420) + o;
  return o + smash(t, CUT.squeal, 0.12, 0.8) + softFrame(0.8);
}
// Lulu hugging Scatolino: arms crossed over him at her chest
function luluHug(t, x, spin = 0, o = {}) {
  const p = { x, y: 990, s: 0.5, armL: 22, armR: 22, bendL: -118, bendR: -118, turn: 0.75 * Math.sin(spin), rot: 5 * Math.sin(spin * 2), lift: o.lift || 0, face: o.face || { name: 'love' }, volume: o.volume ?? false };
  const c = CAST.toScreen('lulu', p, [0, -430]);
  const sca = { x: c[0] + 4, y: c[1] + 32, s: 0.5, t, face: o.scaFace || 'joy', shadow: false, turn: -0.2 * Math.sin(spin), lean: -4 * Math.sin(spin) };
  return { svg: actor('lulu', t, p, { arms: false }) + BR.scatolino(sca), pose: p, sca };
}
// ---- 11. "He's real! He's REAL!" — the spinning hug
function shHug(t) {
  let cam = camLerp(t, CUT.real, CUT.sca, camAt(640, 840, 2.55), camAt(650, 835, 2.8));
  cam = shakeAll(cam, t, [[tReal2, 0.4, 12]]);
  const spin = (t - CUT.real) * 5.2;
  const h = luluHug(t, 640, spin, { lift: 26 * Math.abs(Math.sin((t - CUT.real) * 7)) });
  let over = hearts(t, 640, 700, 1, 8, 460, 5, 0.8) + heartBurst(640, 700, t - tReal2, 12, 0.6, 7, 130);
  if (t > tReal2 - 0.05 && t < tReal2 + 0.7) over += stamp('REAL!', 800, 740, seg(t, tReal2 - 0.05, tReal2 + 0.25), 64, 8, '#FF5FA8');
  return luluSet(t, cam, {}, { stand: h.svg, over }) + softFrame(0.6);
}
// ---- 12. "Sca-to-li-NO!" — his squeaky reply, squished in the hug
function shScaClose(t) {
  const h0 = luluHug(t, 640, 0.25, { volume: false, scaFace: undefined });
  const cam = camLerp(t, CUT.sca, CUT.love, camAt(h0.sca.x + 10, h0.sca.y - 40, 4.3), camAt(h0.sca.x + 10, h0.sca.y - 36, 4.7));
  const h = luluHug(t, 640, 0.25 + 0.08 * Math.sin((t - CUT.sca) * 3), { volume: false, scaFace: undefined, face: { name: 'love', mouth: 'smallSmile' } });
  let over = hearts(t, h.sca.x, h.sca.y - 40, 1, 6, 160, 9, 0.5);
  over += earn('scatolino', { x: h.sca.x, y: h.sca.y, s: 0.5, t }, t, { s: 0.28, dx: 85, dy: 40, t0: CUT.sca + 0.2 });
  return luluSet(t, cam, {}, { stand: h.svg, over }) + softFrame(0.7);
}
// ---- 13. "I'm gonna love you forever." — he hops into the shoe-box bed; she tucks him in and whispers
function shBed(t) {
  const cam = camLerp(t, CUT.love, CUT.tea, camAt(1090, 780, 2.15), camAt(1110, 790, 2.45));
  const B_ = SPL.shoebox;
  let seated = '', stand = '';
  const hopU = seg(t, tHop, tIn);
  if (t < tIn) {
    const x = lerp(1010, B_.sleep.x, hopU), y = lerp(990, B_.sleep.y, hopU) - 50 * Math.sin(hopU * Math.PI);
    stand += BR.scatolino({ x, y, s: 0.62, t, pose: 'hop', hop: hopU, flip: true, face: 'joy' });
  } else {
    const peek = 1 - 0.4 * seg(t, tForever + 0.5, tForever + 1.2);
    seated += BR.scatolino({ x: B_.sleep.x, y: B_.sleep.y, s: B_.sleep.s, t, pose: 'sleep', bed: false, blanket: false, peek, face: t > tForever + 0.3 ? 'love' : 'happy' });
  }
  const tuck = bump(t, tIn + 0.05, tIn + 0.7);
  const lp = { x: 960, y: 990, s: 0.5, volume: false, turn: 0.55, lean: 10 + 6 * tuck, armR: 40 + 40 * tuck, bendR: -20, armL: 20, bendL: -100, face: t > tForever ? { name: 'cute' } : { name: 'love' } };
  stand = actor('lulu', t, lp, { arms: false }) + stand;
  const over = hearts(t, 1160, 820, seg(t, tForever - 0.2, tForever + 0.3), 7, 220, 11, 0.6);
  return luluSet(t, cam, {}, { seated, stand, over }) + softFrame(0.9) + tint(0.06, '#FF8FC8');
}
// ---- 14. the tea party: "More tea, Mister Scatolino?" — his coin plinks into his teacup
const SCA_TEA = { x: SPL.tea.scatolino.x, y: SPL.tea.scatolino.y, s: 0.62 };
const CUP = { x: 965, y: 800 };
function teaParty(t, o = {}) {
  const pour = t > tPour - 0.1 && t < A[8].b + 0.3;
  const pk = ease.inOut(seg(t, tPour - 0.3, tPour + 0.1)) * (1 - ease.inOut(seg(t, A[8].b + 0.2, A[8].b + 0.5)));
  const lp = luluSeat({ volume: !o.flat, teaset: true, pour, freeArms: true, armR: lerp(155, 120, pk), bendR: lerp(-100, 40, pk), armL: 125, bendL: -95, turn: 0.45, face: o.luluFace || 'happy' });
  const sca = { ...SCA_TEA, t, pose: 'sit', hat: 'tea', face: o.scaFace || 'polite', turn: -0.25, look: [-0.6, 0] };
  let seated = actor('lulu', t, lp, { arms: false }) + BR.scatolino(sca);
  let over = X.teacup({ x: CUP.x, y: CUP.y, s: 0.42 });
  const ca = BR.anchor('scatolino', sca, 'coin');
  over += B.coinPop({ x: ca.x, y: ca.y, age: t - tTeaCoin, value: 1, s: 0.7, land: [CUP.x, CUP.y - 26], seed: 6 });
  if (t > tTeaCoin + 0.9) over += B.coin(CUP.x + 4, CUP.y - 28, 13, 1.2, 0);
  if (t > tTeaCoin + 0.88 && t < tTeaCoin + 1.4) over += K.bang('plink!', CUP.x + 70, CUP.y - 70, pop(t, tTeaCoin + 0.88, 0.12), 34, -8, '#FFFFFF');
  return { seated, over, sca, lp };
}
function shTea(t) {
  const cam = camLerp(t, CUT.tea, CUT.sca2, camAt(845, 700, 2.25), camAt(860, 705, 2.45));
  const tp = teaParty(t);
  return luluSet(t, cam, {}, { seated: tp.seated, over: tp.over }) + whip(t, CUT.tea, 1, 0.1);
}
// ---- 15. "Sca-to-li-no." — polite close-up in the tiny hat, the teacup raised (pinky out)
function shSca2(t) {
  const cam = camLerp(t, CUT.sca2, CUT.lunch, camAt(1005, 735, 4.0), camAt(1010, 738, 4.4));
  const tp = teaParty(t, { flat: true, scaFace: t > tSip2 ? { name: 'polite', eye: { type: 'happy' } } : undefined });
  const a = BR.anchor('scatolino', tp.sca, 'mouth');
  const raise = ease.out(seg(t, CUT.sca2 + 0.1, CUT.sca2 + 0.5));
  let over = X.teacup({ x: lerp(CUP.x, a.x - 30, raise), y: lerp(CUP.y, a.y + 24, raise), s: 0.32, rot: 18 * seg(t, tSip2, tSip2 + 0.3) * (1 - seg(t, tSip2 + 0.7, tSip2 + 1)) });
  if (raise > 0.5) over += B.coin(a.x - 30, a.y - 6, 7, 1.2, 0);
  over += earn('scatolino', tp.sca, t, { s: 0.22, dx: 60, dy: 20, t0: CUT.sca2 + 0.4, pops: false });
  return luluSet(t, cam, {}, { seated: tp.seated, over }) + softFrame(0.5);
}

// ---- 16. "By lunchtime…" — ZOOM BOX trucks at the curb, three movers march to the door with CHAIR / TV / HOT TUB
function shTrucks(t) {
  const cam = camLerp(t, CUT.lunch, CUT.chair, { zoom: 0.72, x: 240, y: -70 }, { zoom: 0.8, x: 160, y: -60 });
  let wk = '';
  const boxes = ['chair', 'tv', 'tub'];
  boxes.forEach((bx, i) => {
    const x = 1560 + i * 230 - (t - CUT.lunch) * 210, ph = (t - CUT.lunch) * 9 + i;
    wk += actor('deliveryGuy', t, { x, y: SPF.stand, s: 0.5, i: i % 2, box: bx, ...AC.walkFront(ph, 1.2), turn: -0.6, face: 'happy' });
  });
  const L_ = H.frontDoor.layers(t, cam, { time: 'day', trucks: 3, door: 0.9 });
  let o = L_.bg + L_.mid + view(cam, wk, 1) + L_.fg + L_.light;
  o += chip('12:00 PM', 250, 110, pop(t, CUT.lunch + 0.1, 0.3), { size: 46, icon: clockIcon(12, 0), col: '#FF9A2E' });
  return o + smash(t, CUT.lunch, 0.12, 0.5);
}
// ---- the luxury bedroom (day)
function luxSet(t, cam, lux, sl, o = {}) {
  return room('bedroom', t, { time: 'day', coins: 0.6, win: 1, luxury: lux, chair: o.chair || 'front', clock: '12:04', ...(o.set || {}) }, cam, sl);
}
const THRONE_SEAT = SPB.chairFront;
const TUB_SEAT = SPB.hotTub;
const TUB = H.SPOTS.bedroom.tub;
const tubFront = (t, k = 1) => (k > 0.01 ? H.hotTub(TUB.x, TUB.y, TUB.s * ease.outBack(clamp(k, 0, 1)), H.tone({}), { t }).front : '');
// ---- 17. "…a new gaming chair." — the gold THRONE lands; the hero hops in
function shChair(t) {
  let cam = camLerp(t, CUT.chair, CUT.tv, camAt(880, 600, 1.55), camAt(880, 590, 1.7));
  cam = shakeAll(cam, t, [[tThrone + 0.2, 0.35, 14]]);
  const th = seg(t, tThrone, tThrone + 0.4);
  const inThrone = t > tChairW + 0.15;
  let seated = '', stand = '';
  const items = riders(t, ['pizzapollo', 'gommarello'], CUT.chair - 3, 2.5, 120);
  if (inThrone) seated += actor('you', t, H.seatPose(THRONE_SEAT, 1, { face: { name: 'rich', eyes: { type: 'coin' } }, armL: 50, armR: 50, bendL: -30, bendR: -30, ...boing(t, tChairW + 0.15, 0.25, 0.6) }), { arms: false });
  else {
    const u = seg(t, tChairW - 0.25, tChairW + 0.15);
    stand += actor('you', t, { x: lerp(1120, 880, u), y: 990, s: 0.5, lift: 180 * Math.sin(u * Math.PI), face: { name: 'excited' }, armL: 150, armR: 150 }, { arms: false });
  }
  let over = '';
  if (th > 0.3 && th < 1) over += K.C.burst(880, 520, seg(t, tThrone + 0.12, tThrone + 0.6), '#FFE14D');
  over += stamp('DELIVERED!', 880, 400, seg(t, tThrone + 0.15, tThrone + 0.45), 70, -6, '#FFFFFF', { plate: '#2FBF4F', out: seg(t, CUT.tv - 0.25, CUT.tv) });
  return luxSet(t, cam, { tv: 0, throne: th, tub: 0 }, { mid: bedBelt(t, items), seated, stand, over }) + flashCol(t, tThrone + 0.18, 0.15, '#FFF4C0', 0.6);
}
// ---- 18. "A giant TV." — it slams onto the bed wall and switches on; a 999-INCH sticker
function shTV(t) {
  let cam = camLerp(t, CUT.tv, CUT.tub, camAt(420, 430, 1.4), camAt(420, 440, 1.5));
  cam = shakeAll(cam, t, [[tTV + 0.25, 0.35, 12]]);
  const k = seg(t, tTV, tTVw + 0.1);
  const on = t > tTVw;
  const stand = actor('you', t, { x: 860, y: 990, s: 0.5, turn: -0.6, face: { name: 'amazed', eyes: { look: [-0.6, -0.8] } } });
  let over = '';
  if (on) over += stamp('999 INCH', SPB.tv.cx + 190, SPB.tv.cy + 140, seg(t, tTVw + 0.1, tTVw + 0.4), 40, 10, '#FFFFFF', { plate: '#FF3B4E' });
  return luxSet(t, cam, { tv: k, throne: 1, tub: 0 }, { stand, over }, { set: { tvScreen: on ? undefined : '' } }) + flashCol(t, tTVw, 0.12, '#FFFFFF', 0.5);
}
// ---- 19. "And a hot tub." — it squeezes in; the hero cannonballs into it (SPLASH)
function shTub(t) {
  let cam = camLerp(t, CUT.tub, CUT.bedroom, camAt(480, 730, 1.4), camAt(450, 750, 1.5));
  cam = shakeAll(cam, t, [[tSplash, 0.4, 16]]);
  const k = seg(t, tTub, tTubW + 0.15);
  let seated = '', stand = '', over = '';
  if (t < tSplash) {
    const u = seg(t, tJump, tSplash);
    stand += actor('you', t, { x: lerp(860, TUB_SEAT.x, u), y: lerp(990, 1010, u), s: 0.5, lift: 300 * Math.sin(u * Math.PI), rot: -30 * u, armL: 170, armR: 170, legL: 40 * u, legR: -40 * u, kneeL: 60 * u, kneeR: 60 * u, face: 'excited' }, { arms: false });
  } else seated += actor('you', t, H.seatPose(TUB_SEAT, 1, { face: { name: 'joy' }, armL: 70, armR: 70, bendL: 20, bendR: 20 }), { arms: false });
  over += tubFront(t, k);
  if (t > tSplash) {
    const age = t - tSplash;
    for (let i = 0; i < 18; i++) {
      const sd = i % 2 ? 1 : -1, a = -Math.PI / 2 + sd * (0.35 + 0.7 * hash(i * 3.1)), v = 600 + 500 * hash(i * 1.7);
      const x = TUB.x + sd * (150 + 110 * hash(i * 5.3)) + Math.cos(a) * v * age, y = 920 + Math.sin(a) * v * age + 1500 * age * age;
      if (y < 1100) over += S.ellipse(x, y, 7 + 6 * hash(i), 10 + 8 * hash(i), { fill: '#BFEFFF', stroke: '#151515', 'stroke-width': 3, opacity: f(1 - seg(age, 0.6, 1)) });
    }
    over += stamp('SPLASH!', TUB_SEAT.x + 60, 560, seg(t, tSplash, tSplash + 0.3), 80, -8, '#BFEFFF', { plate: '#2486D6' });
  }
  return luxSet(t, cam, { tv: 1, throne: 1, tub: k }, { seated, stand, over });
}
// ---- 20. "In your bedroom." — pull back: the whole luxury bedroom, still knee-deep, the belt running, the CASH rolling
function shBedroomWide(t) {
  const cam = camLerp(t, CUT.bedroom, CUT.belt, camAt(960, 560, 0.97), camAt(900, 560, 1.07));
  const seated = actor('you', t, H.seatPose(TUB_SEAT, 1, { face: { name: 'rich', eyes: { type: 'coin' } }, armL: 80, armR: 80, bendL: 30, bendR: 30, headRot: -6 }), { arms: false });
  const pg = { x: 1480, y: 960, s: 0.5, t, face: 'happy', pose: 'wave' };
  const rx = { x: 1290, y: 975, s: 0.42, t, face: 'happy', turn: -0.3 };
  const sk = { x: 1745, y: 156, s: 0.5, t, pose: 'hang', bar: false, stink: 0.3, face: 'happy' };
  let stand = BR.frigorifero(rx) + BR.calzino(sk) + B.coinPile({ x: 1480, y: 990, w: 300, h: 70, t, seed: 4 }) + BR.pancakini(pg);
  let over = tubFront(t) + earn('pancakini', pg, t, { s: 0.5 }) + earn('frigorifero', rx, t, { s: 0.5, dy: 30 }) + B.coinRain({ t, density: 0.12, rect: [-200, -100, 2400, 1200] });
  const items = riders(t, ['cactusko', 'tostapane', 'pizzapollo'], CUT.bedroom - 4, 2.2, 120);
  let o = luxSet(t, cam, 1, { mid: bedBelt(t, items), seated, stand, over });
  const roll = seg(t, CUT.bedroom + 0.2, CUT.belt);
  o += B.cashCounter({ x: 40, y: 80, value: Math.round(lerp(4321980, 5904660, roll)), t, perSec: 2826, s: 0.72, k: pop(t, CUT.bedroom + 0.1, 0.3) });
  return o;
}

// ---- street pieces
function streetShot(t, cam, o = {}, slots = {}) {
  return ST.street.compose(t, cam, { time: 'day', belt: true, petunias: o.petunias || 'eaten', crowd: 0, ...o }, slots);
}
const SNAIL = { x: SPS.grubb.snail.x - 40, y: SPS.grubb.yard.y, s: 0.248 };
function snail(t, o = {}) { return BR.lampadina({ ...SNAIL, t, face: 'munch', flower: true, ...o }); }
const beltRiders = (t, list) => list.map(([key, t0]) => ({ key, u: B.beltU(ST_GEO, t, t0, 140) })).filter((r) => r.u > 0 && r.u < 1);
// ---- 21. "The belt was still running." — down Juniper Lane, riders on it, the snail at the petunias in the background
function shBelt(t) {
  const cam = camLerp(t, CUT.belt, CUT.one, camAt(1080, 560, 0.86), camAt(1500, 560, 0.86));
  const items = beltRiders(t, [['tostapane', CUT.belt - 9], ['gommarello', CUT.belt - 7], ['pizzapollo', CUT.belt - 5], ['cactusko', CUT.belt - 3], ['ombrellino', CUT.belt - 1.2], ['tostapane', CUT.belt + 0.8]]);
  return streetShot(t, cam, { petunias: 'full' }, { yard: snail(t, { glow: 0 }), road: streetBelt(t, items) }) + smash(t, CUT.belt, 0.12, 0.5);
}
// the hero's window close: NEXT SPAWN over it, a new brainrot popping out at tPop
const WIN = SPS.heroHouse.window;
function windowShot(t, cam, spawns, o = {}) {
  const last = spawns.filter(([, t0]) => t >= t0).pop();
  const nextT = (spawns.find(([, t0]) => t < t0) || [null, (last ? last[1] : t) + 60])[1];
  const sec = Math.max(0, Math.ceil(nextT - t - 1e-6));
  const items = beltRiders(t, spawns.map(([k, t0]) => [k, t0 - 0.05]).concat([['pizzapollo', CUT.belt - 9], ['gommarello', CUT.belt - 6]]));
  let after = B.nextSpawn({ x: WIN.x, y: WIN.y - 130, sec: Math.min(sec, 59), t, s: 0.42, k: 1 });
  for (const [key, t0] of spawns) {
    const age = t - t0;
    if (age < 0 || age > 1.2) continue;
    const P = B.beltPoint(ST_GEO, Math.max(0.002, B.beltU(ST_GEO, t, t0 - 0.05, 140)));
    after += K.C.burst(P.x, P.y - 30, seg(age, 0, 0.5), '#FFE14D');
    after += B.nameplate({ key, x: P.x + 10, y: P.y - 60, s: 0.32, t, k: seg(age, 0.05, 0.35), out: seg(age, 0.95, 1.2) });
  }
  let s = streetShot(t, cam, { petunias: 'full' }, { road: streetBelt(t, items), after });
  return s;
}
// ---- 22. "One new brainrot." — NEXT SPAWN 0:01 → 0:00, a Toaster Tiger pops out of the window
function shOne(t) {
  const cam = camLerp(t, CUT.one, CUT.every, camAt(790, 440, 2.25), camAt(800, 450, 2.45));
  return windowShot(t, cam, [['tostapane', tSpawn1]]) + smash(t, tSpawn1, 0.1, 0.35);
}
// ---- 23-25. EVERY. SINGLE. MINUTE. — three smash cuts, a new one each time, the clock chip ticking
function wordShot(t, word, tw, key, zoom, rot, clockM, cut1) {
  const cam = { ...camAt(800 + (rot * 6), 450, zoom), rot };
  let s = S.g(windowShot(t, cam, [['tostapane', tSpawn1], [key, tw - 0.02]]), `rotate(${f(rot)} 960 540)`);
  s += stamp(word, 1460, 640, seg(t, tw - 0.03, tw + 0.2), 130, rot * 1.5 - 6, '#FFD84A');
  s += chip('12:0' + clockM, 1700, 110, 1, { size: 40, icon: clockIcon(12, clockM), col: '#FF9A2E' });
  return s + smash(t, cut1, 0.1, 0.6);
}
const shEvery = (t) => wordShot(t, 'EVERY.', tEvery, 'gommarello', 2.6, -4, 1, CUT.every);
const shSingle = (t) => wordShot(t, 'SINGLE.', tSingle, 'pizzapollo', 2.1, 4, 2, CUT.single);
const shMinute = (t) => wordShot(t, 'MINUTE.', tMinute, 'cactusko', 3.0, -2, 3, CUT.minute);

// ---- Mr. Grubb
const GR = SPS.grubb.gate;
function grubb(t, o = {}) {
  const shake = Math.sin(t * 22) * (o.shake ?? 1);
  return actor('neighbor', t, { x: GR.x, y: GR.y, s: GR.s, volume: o.volume ?? false, petunias: true, eaten: 1, turn: o.turn ?? -0.35, rot: 2 * shake, bodyY: 4 * Math.abs(shake), face: o.face || { name: 'angry', fx: ['anger'], eyes: { look: [-0.6, -0.7] } }, ...(o.pose || {}) });
}
// ---- 26. "Young man!" — Grubb at his gate, shaking the pot of stems up at the hero's window
function shYoung(t) {
  let cam = camLerp(t, CUT.young, CUT.bulb, camAt(1430, 600, 2.15), camAt(1435, 595, 2.3));
  cam = shakeAll(cam, t, [[A[12].a, 0.3, 8]]);
  const items = beltRiders(t, [['cactusko', CUT.young - 2], ['gommarello', CUT.young - 0.5]]);
  return streetShot(t, cam, {}, { yard: snail(t, { glow: 0, face: 'munch' }), back: grubb(t), road: streetBelt(t, items) }) + smash(t, CUT.young, 0.1, 0.4);
}
// ---- 27. "Something with a light bulb on its back…" — pull back: the snail right behind him; the bulb switches ON
function shBulb(t) {
  const cam = camLerp(t, CUT.bulb, CUT.ate, camAt(1440, 560, 1.95), camAt(1360, 470, 1.22), ease.out);
  const on = t > tLight ? 1 : 0;
  const items = beltRiders(t, [['tostapane', CUT.bulb - 2.5], ['ombrellino', CUT.bulb - 0.6]]);
  const sn = { ...SNAIL, t, face: on ? 'happy' : 'munch', flower: true, glow: on * (0.9 + 0.1 * Math.sin(t * 30)), look: t > tBack ? [1, 0.4] : undefined };
  let yard = BR.lampadina(sn);
  const a = BR.anchor('lampadina', sn, 'card');
  let after = '';
  if (on) after += B.nameplate({ key: 'lampadina', x: a.x, y: a.y + 240, s: 0.5, t, k: seg(t, tLight + 0.1, tLight + 0.5) }) + earn('lampadina', sn, t, { s: 0.45, dy: -110, t0: tLight + 0.5 });
  const back = grubb(t, { shake: 0.4, turn: 0.2, pose: { armL: 120, bendL: 10 } });
  return streetShot(t, cam, {}, { yard, back, road: streetBelt(t, items), after }) + flashCol(t, tLight, 0.18, '#FFF6B0', 0.55);
}
// ---- 28. "…just ate my petunias!" — Grubb close, furious; behind him the snail slurps the last petunia
function shAte(t) {
  let cam = camLerp(t, CUT.ate, CUT.fine, camAt(1250, 540, 2.35), camAt(1265, 545, 2.55));
  cam = shakeAll(cam, t, [[tPetunias, 0.45, 14]]);
  const flick = t > A[12].b + 0.2 ? Math.floor((t - A[12].b) * 5) % 2 : 1;
  const sn = { ...SNAIL, t, face: t > tSlurp ? 'smug' : 'munch', flower: t < tSlurp, glow: flick * 0.95 };
  const red = bump(t, tPetunias, tPetunias + 0.7);
  let after = '';
  const mo = BR.anchor('lampadina', sn, 'mouth');
  if (t > tSlurp && t < tSlurp + 0.8) after += K.bang('SLURP!', mo.x + 60, mo.y - 70, pop(t, tSlurp, 0.15), 34, -8, '#FFFFFF');
  let o = streetShot(t, cam, {}, { yard: BR.lampadina(sn), back: grubb(t, { shake: 1 + red, face: { name: 'angry', fx: ['anger', 'steam'], eyes: { look: [-0.4, -0.3] } } }), after });
  return o + tint(0.18 * red, '#FF3B4E');
}

// ---- the hero in the throne (front), the monitor + belt behind him
function heroThrone(t, o = {}) {
  return actor('you', t, H.seatPose(THRONE_SEAT, 1, { volume: o.volume ?? true, face: o.face, armL: o.armL ?? 30, armR: o.armR ?? 30, bendL: o.bendL ?? -20, bendR: o.bendR ?? -20, headRot: o.headRot || 0 }), o.act || {});
}
// ---- 29. "It's fine." — lounging in the throne, he waves the shouting away
function shFine(t) {
  const cam = camLerp(t, CUT.fine, CUT.off, camAt(900, 570, 1.7), camAt(890, 560, 1.85));
  const wave = Math.sin((t - CUT.fine) * 9);
  const seated = heroThrone(t, { face: { name: 'smug', eyes: { look: [0.8, -0.2] } }, armR: 120 + 18 * wave, bendR: 40, armL: 40, bendL: -40, act: { arms: false } });
  const items = riders(t, ['ombrellino', 'tostapane'], CUT.fine - 3, 2.4, 120);
  return luxSet(t, cam, 1, { mid: bedBelt(t, items), seated });
}
// ---- 30/31. the monitor: STOP THE BELT? — the cursor trembles over TURN OFF … slides to ONE MORE … click
const MON = SPB.monitor;
const DLG = { x: MON.cx, y: MON.cy - 20, s: 0.52 };
const BTN_OFF = { x: DLG.x - 150 * DLG.s, y: DLG.y + 86 * DLG.s }, BTN_MORE = { x: DLG.x + 150 * DLG.s, y: DLG.y + 86 * DLG.s };
function monitorShot(t, cam) {
  const press = seg(t, tClick - 0.05, tClick + 0.25);
  const hi = t > tAfter + 0.2 ? 2 : t > tTurn - 0.05 ? 1 : 0;
  const dk = pop(t, CUT.off - 0.05, 0.3), dOut = seg(t, tClick + 0.3, tClick + 0.5);
  // cursor path: idle → TURN OFF (trembling) → ONE MORE
  const toOff = ease.inOut(seg(t, CUT.off + 0.1, tTurn + 0.15)), toMore = ease.inOut(seg(t, tAfter, tAfter + 0.35));
  let cx = lerp(MON.x1 - 60, BTN_OFF.x + 10, toOff), cy = lerp(MON.y1 - 40, BTN_OFF.y, toOff);
  cx = lerp(cx, BTN_MORE.x + 10, toMore); cy = lerp(cy, BTN_MORE.y, toMore);
  const tremble = t > tTurn + 0.15 && t < tAfter ? 1.5 * Math.sin(t * 60) : 0;
  let scr = '';
  if (dOut < 1) scr += fade(E.beltDialog(t, { x: DLG.x, y: DLG.y, s: DLG.s, k: dk, hi, press: hi === 2 ? press : 0 }), 1 - dOut);
  scr += E.cursor(cx + tremble, cy + tremble * 0.6, 0.45, press);
  const items = t > tRide ? [{ key: 'cactusko', u: Math.max(0.005, B.beltU(BED_GEO, t, tRide, 120)), s: 0.42, pose: 'belt', flip: true }] : [];
  const glass = 0.35 + 0.6 * bump(t, tRide - 0.15, tRide + 0.45);
  let over = '';
  if (t > tRide) {
    const P = B.beltPoint(BED_GEO, Math.max(0.005, B.beltU(BED_GEO, t, tRide, 120)));
    over += B.nameplate({ key: 'cactusko', x: P.x, y: P.y - 110, s: 0.4, t, k: seg(t, tRide + 0.1, tRide + 0.4) }) + K.C.burst(P.x, P.y - 40, seg(t, tRide, tRide + 0.5), '#FFE14D');
  }
  return luxSet(t, cam, 1, { mid: bedBelt(t, items, { glass }) + scr + over }, { chair: 'back' });
}
function shOff(t) {
  const cam = camLerp(t, CUT.off, CUT.more, camAt(MON.cx, MON.cy + 30, 3.2), camAt(MON.cx, MON.cy + 20, 3.5));
  return monitorShot(t, cam);
}
function shMore(t) {
  let cam = camLerp(t, CUT.more, CUT.face, camAt(MON.cx + 20, MON.cy + 40, 3.3), camAt(MON.cx + 30, MON.cy + 80, 2.6));
  cam = shakeAll(cam, t, [[tClick, 0.3, 8]]);
  let o = monitorShot(t, cam);
  if (t > tClick && t < tClick + 0.5) o += K.bang('CLICK!', 1300, 300, pop(t, tClick, 0.12), 60, -8, '#FFFFFF');
  return o + flashCol(t, tClick, 0.14, '#FFE14D', 0.35);
}
// ---- 32. coin eyes in the screen glow, a new Epic hopping past behind him — whip into school
function shFace(t) {
  const cam = camLerp(t, CUT.face, END, camAt(880, 520, 2.5), camAt(880, 515, 2.75));
  const seated = heroThrone(t, { volume: false, face: { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' }, armL: 30, armR: 30, bendL: -110, bendR: -110, act: { arms: false } });
  const items = [{ key: 'cactusko', u: Math.max(0.005, B.beltU(BED_GEO, t, tRide, 120)), s: 0.42, pose: 'belt', flip: true }];
  const ht = CAST.headTop('you', H.seatPose(THRONE_SEAT, 1, {}));
  const over = K.sparkles([[ht.x - 120, ht.y + 40, 26], [ht.x + 130, ht.y + 70, 22], [ht.x + 90, ht.y - 10, 18]], t);
  return luxSet(t, cam, 1, { mid: bedBelt(t, items), seated, over }) + whip(t, END, 1, 0.14);
}

// ================================================================= dispatch
const D = E.dispatcher([
  [CUT.morning, shMorning], [CUT.out, shSwept], [CUT.why, shPenguin], [CUT.tech, shTech], [CUT.danger, shDanger], [CUT.food, shFood],
  [CUT.well, shWell], [CUT.milk, shMilk], [CUT.lulu, shLuluIn], [CUT.squeal, shSqueal], [CUT.real, shHug], [CUT.sca, shScaClose],
  [CUT.love, shBed], [CUT.tea, shTea], [CUT.sca2, shSca2], [CUT.lunch, shTrucks], [CUT.chair, shChair], [CUT.tv, shTV], [CUT.tub, shTub],
  [CUT.bedroom, shBedroomWide], [CUT.belt, shBelt], [CUT.one, shOne], [CUT.every, shEvery], [CUT.single, shSingle], [CUT.minute, shMinute],
  [CUT.young, shYoung], [CUT.bulb, shBulb], [CUT.ate, shAte], [CUT.fine, shFine], [CUT.off, shOff], [CUT.more, shMore], [CUT.face, shFace],
]);
function scene(t) { return D.scene(t); }
function look(t) {
  if (t < CUT.lunch) return { grade: 'warm', vignette: t >= CUT.squeal && t < CUT.lunch ? 0.55 : 0.4 };
  return { grade: 'warm', vignette: 0.35 };
}
const BEATS = {
  T0, END, tDoor, tFlood, tLand, tSlideStop, tPenguin, tPancakes, tHallway, tBonkPop, tBonk, tBrainrot, tDangerous, tFood, tFoodEnd, tSuck, tSuck1, tGulp,
  tBurp, tReach, tPlace, tCold, tShrug, tSip, tLuluTurn, tReal1, tReal2, tHop, tIn, tForever, tPour, tTeaCoin, tSip2, tThrone, tChairW, tTV, tTVw, tTub, tTubW,
  tJump, tSplash, tSpawn1, tEvery, tSingle, tMinute, tLight, tBack, tPetunias, tSlurp, tFine, tTurn, tAfter, tClick, tRide,
};
module.exports = { scene, look, CUT, BEATS, SHOTS: D.shots };
