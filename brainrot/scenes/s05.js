// SC 05 · RICH (346.60 … 404.56). School, the morning after. A low tracking shot down the BRIGHTVALE MIDDLE hallway: the hero's
// sneakers, coins tumbling out of his backpack into a gold trail, five brainrots waddling behind him like ducklings (each with
// its $/s counter) — "You came to school…" — he struts toward us through the staring kids: "…rich." (coin eyes, the RICH
// METER overflows: TOO RICH!). The cafeteria: standing on table C, "Pizza for EVERYBODY! On me!" — the three ceiling hatches
// open, pizzas rain; the hype kid catches a slice: "You're the GOAT!"; the whole room stands and chants (GOAT! bubbles, coins
// thrown into the crowd). The stall in the hallway (BRAINROTS 4 SALE · COMMONS ONLY), a queue waving dollar bills: "How much
// for the toaster tiger?!" — "For you? Fifty bucks." ($50 tag, the bill, SOLD!) — "Next!" (whip) — "Can it do my homework?" —
// "No." (deadpan) — "But it can EAT your homework." (the toaster snaps the sheet into its slots and pops out two slices of
// homework toast; SOLD!). "By second period…" (bell chip) the split screen: HALF with brainrots (coins popping) | the OTHER
// HALF without (grey, then reaching and drooling) → the queue down the whole hall, the CASH counter rolling.
// Mia at table C with her open notebook: the pancake penguin earns $25/s onto her pages ("Okay. That's... actually
// incredible." — the coin stack grows, her eyes go wide), "where do they come from? And when does it stop?" (suspicious,
// glasses up), "It doesn't stop! That's the best part!" (arms wide, coin fountain), "Did you check where the belt goes?",
// cutaways: "Out the window." (the belt leaving the hero's window) / "Then... kind of everywhere." (pull back: the belt up the
// power poles, into Mo's Mart, a loop-the-loop over the roofs, brainrots everywhere), "That's not a business plan." (the
// notebook snaps shut) "That's a disaster with a timer." (a red DISASTER IN 0:59 countdown slams over the hero; his grin
// melts). A coin rolls off the table, across the cafeteria, to Chase's sneaker: he lowers his phone, picks it up, bites it
// ("Real brainrots... that make real money?"), "Bro. You have a base now." (a BASE: OPEN! lock sign pops beside him) "And
// bases... can be stolen." (red, letterbox) — he flips the coin; it spins into the lens → gold-out into SC 06.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const ST = require('./sets_town');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const AC = require('./acting');
const E = require('./s04_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, view, actor } = K;
const { L } = K.V;
const { tf, pop, sc, fade, boing, shakeAll, camAt, toScr, camLerp, whip, smash, flashCol, zoomLines, streaks, letterbox, tint, stamp, chip, earn } = E;

const A = Array.from({ length: 16 }, (_, i) => L('05.' + i));
const T0 = K.V.scene('SC 05').start, END = K.V.scene('SC 06').start;     // == main.js RANGES for SC 05
const w = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;

// ================================================================= the cut list (all from the voice)
const CUT = {};
CUT.walk = T0;
CUT.rich = w(0, 'rich') - 0.42;
CUT.pizza = A[1].a - 0.22;
CUT.goat = A[2].a - 0.1;
CUT.chant = A[2].b + 0.12;
CUT.stall = A[3].a - 0.45;
CUT.fifty = A[4].a - 0.08;
CUT.hw = A[5].a - 0.16;
CUT.no = A[6].a - 0.1;
CUT.eat = w(6, 'EAT') - 0.36;
CUT.half = A[7].a - 0.04;
CUT.queue = A[7].b - 0.15;
CUT.mia = A[8].a - 0.36;
CUT.where = A[9].a - 0.15;
CUT.stop = A[10].a - 0.1;
CUT.check = A[11].a - 0.08;
CUT.window = A[12].a - 0.06;
CUT.everywhere = w(12, 'Then') - 0.1;
CUT.plan = A[13].a - 0.08;
CUT.timer = w(13, "That's", 1) - 0.12;
CUT.chase = A[14].a - 0.5;
CUT.bro = A[15].a - 0.12;
CUT.stolen = w(15, 'And') - 0.1;
CUT.flip = A[15].b + 0.3;
{
  const ks = Object.keys(CUT);
  for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.2) CUT[ks[i]] = CUT[ks[i - 1]] + 0.2;
}
// beats
const tRich = w(0, 'rich');
const tEvery = w(1, 'EVERYBODY'), tOnMe = w(1, 'On');
const tGoat = w(2, 'GOAT');
const tToaster = w(3, 'toaster');
const tFifty = w(4, 'Fifty'), tBill = w(4, 'bucks') + 0.35, tSold = tBill + 0.45, tNext = w(4, 'Next');
const tHw = w(5, 'homework');
const tNo = A[6].a, tBut = w(6, 'But'), tEat = w(6, 'EAT'), tToast = w(6, 'homework') + 0.25;
const tPeriod = w(7, 'second'), tHalf = w(7, 'half'), tHad = w(7, 'had'), tOther = w(7, 'other'), tWanted = w(7, 'wanted');
const tOkay = A[8].a, tThats = w(8, "That's"), tIncredible = w(8, 'incredible');
const tStopQ = w(9, 'stop');
const tBest = w(10, 'best');
const tWin = w(12, 'window'), tEverywhere = w(12, 'everywhere');
const tPlan = w(13, 'plan'), tDisaster = w(13, 'disaster'), tTimer = w(13, 'timer');
const tRoll = tTimer + 0.15;                 // a coin rolls off the table …
const tBump = A[14].a + 0.15;                // … and bumps Chase's sneaker
const tPick = w(14, 'brainrots') + 0.05, tBite = w(14, 'money');
const tBase = w(15, 'base'), tBases = w(15, 'bases'), tStolenW = w(15, 'stolen');
const tToss = CUT.flip + 0.2;

// ================================================================= places
const SH = ST.SPOTS.schoolHall, CF = ST.SPOTS.cafeteria;
const DUCKS = ['pancakini', 'tostapane', 'gommarello', 'pizzapollo', 'cactusko'];
const duckPose = (key, x, y, s, t, i) => ({ x, y, s, t, pose: key === 'pancakini' ? 'waddle' : 'walk', seed: i + 1 });

// ================================================================= SHOTS
// ---- 1. "You came to school…" — low tracking side shot: sneakers, the coin trail, the brainrot ducklings
const WALK_V = 190, WALK_X0 = 1900;
const heroX = (t) => WALK_X0 - (t - T0) * WALK_V;
function shWalk(t) {
  const hx = heroX(t);
  const cam = camAt(hx + 240, 720, 1.3);
  const ph = (t - T0) * 9;
  const hero = { x: hx, y: SH.lines.main.y, s: 0.5, view: 'side', backpack: true, coins: 1, ...AC.walk(ph, 1.1), face: { name: 'smug' } };
  let after = '';
  // the trail of coins left on the floor
  let trail = '';
  for (let i = 0; i < 40; i++) {
    const ti = T0 - 1.5 + i * 0.12;
    if (ti > t - 0.25) break;
    const x = heroX(ti) + 60 + 30 * hash(i * 3.1), y = SH.lines.main.y + 6 + 18 * hash(i * 1.7);
    trail += B.coinFlat(x, y, 13);
  }
  // the ducklings: one every 160 px behind him, bobbing, each earning
  let ducks = '';
  DUCKS.forEach((key, i) => {
    const p = duckPose(key, hx + 230 + i * 165, SH.lines.main.y + 4, 0.5, t, i);
    ducks += BR.draw(key, p) + earn(key, p, t, { s: 0.42, t0: T0 + i * 0.21 });
  });
  // kids at the lockers stare (heads turn as he passes)
  let kids = '';
  [[1050, 0.45, 3], [1300, 0.45, 6], [1720, 0.45, 9], [2200, 0.45, 12], [2500, 0.45, 15]].forEach(([x, s, i]) => {
    const look = clamp((x - hx) / 500, -1, 1);
    kids += K.draw.kid(i, { x, y: SH.lines.back.y, s, turn: -0.5 * look, face: { name: Math.abs(x - hx) < 400 ? 'amazed' : 'happy', eyes: { look: [-look, 0] } } });
  });
  after = trail + actor('you', t, hero) + ducks;
  return ST.schoolHall.compose(t, cam, { crowd: 0, coins: 0.25 }, { back: kids, after }) + smash(t, T0, 0.12, 0.6);
}
// ---- 2. "…rich." — he struts toward us, coin eyes, the kids gasp, the RICH METER overflows
function shRich(t) {
  const u = seg(t, CUT.rich, CUT.pizza);
  const cam = camLerp(t, CUT.rich, CUT.pizza, camAt(960, 640, 1.45), camAt(960, 670, 1.6));
  const ph = (t - CUT.rich) * 5;
  const rich = t > tRich - 0.05;
  const hero = { x: 960, y: lerp(900, 975, u), s: lerp(0.47, 0.53, u), backpack: true, ...AC.walkFront(ph, 1.2), armL: 18 + 14 * Math.sin(ph), armR: 18 - 14 * Math.sin(ph), face: rich ? { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' } : { name: 'smug' } };
  let back = '';
  [[560, 3, 0.45], [700, 18, 0.45], [1240, 6, 0.45], [1390, 21, 0.45]].forEach(([x, i, s]) => {
    back += K.draw.kid(i, { x, y: SH.lines.back.y, s, turn: x < 960 ? 0.5 : -0.5, face: { name: rich ? 'shocked' : 'amazed', eyes: { look: [x < 960 ? 0.7 : -0.7, 0.2] } }, armL: rich ? 60 : 10, armR: rich ? 60 : 10 });
  });
  // the ducklings fanning in behind him
  DUCKS.forEach((key, i) => {
    const p = { x: 960 + (i - 2) * 140, y: 880, s: 0.42, t, pose: key === 'pancakini' ? 'waddle' : 'walk', flip: i > 2, seed: i };
    back += BR.draw(key, p);
  });
  let after = actor('you', t, hero, { arms: false });
  const ht = CAST.headTop('you', hero);
  if (rich) after += K.sparkles([[ht.x - 160, ht.y + 120, 34], [ht.x + 170, ht.y + 90, 28], [ht.x + 120, ht.y + 250, 22]], t);
  after += B.coinFountain({ x: hero.x - 120, y: hero.y - 300 * hero.s, t, k: rich ? 0.5 : 0.15, power: 700, spread: 0.6, floorY: hero.y + 20, seed: 4, n: 30, r: 16 });
  let o = ST.schoolHall.compose(t, cam, { crowd: 0, coins: 0.6 }, { back, after });
  o += B.richMeter({ x: 1680, y: 520, value: lerp(0.6, 1.25, seg(t, tRich - 0.1, tRich + 0.6)), t, s: 0.7, k: pop(t, CUT.rich + 0.1, 0.3) });
  if (rich) o += stamp('RICH.', 520, 300, seg(t, tRich, tRich + 0.25), 120, -8, '#FFD84A', { out: seg(t, CUT.pizza - 0.3, CUT.pizza) });
  return o + smash(t, tRich, 0.1, 0.4);
}
// ---- cafeteria pieces
const HERO_TOP = { x: 820, y: 905, s: 0.5 };        // standing ON table C
const HATCH = CF.ceiling.hatches;
// pizzas raining from the three hatches from tEvery on (boxes + slices, spinning), landing on the tables
function pizzaRain(t, t0, n = 18) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const h = HATCH[i % 3], ti = t0 + 0.12 + i * 0.16, u = t - ti;
    if (u < 0) continue;
    const landY = [640, 770, 905][Math.floor(hash(i * 2.3) * 3)] - 6;
    const fall = Math.min(1, u / 0.75);
    const x = h.x + (hash(i * 5.1) - 0.5) * 520 * fall, y = lerp(h.y + 20, landY, ease.in(fall));
    const rot = fall < 1 ? u * 500 * (i % 2 ? 1 : -1) : (hash(i) - 0.5) * 30;
    o += i % 3 === 1 ? X.pizzaBox({ x, y: y - 20, s: 0.32, rot, open: fall < 1 ? 0.6 : 1 }) : X.pizzaSlice({ x, y: y - 40, s: 0.36, rot });
  }
  return o;
}
function cafWide(t, cam, o, sl) {
  return ST.cafeteria.compose(t, o, sl.between || ['', '', '', ''], sl.after || '', cam);
}
// ---- 3. "Pizza for EVERYBODY! On me!" — on the table; the hatches open, pizza rains
function shPizza(t) {
  let cam = camKeys(t, [[CUT.pizza, camAt(900, 560, 1.25)], [tEvery - 0.1, camAt(900, 520, 1.05)], [CUT.goat, camAt(920, 540, 1.0)]]);
  cam = shakeAll(cam, t, [[tEvery, 0.35, 10]]);
  const arms = t > tEvery - 0.1 ? (t > tOnMe ? { armL: 20, bendL: -120, armR: 150, bendR: 0 } : { armL: 165, armR: 165, bendL: 0, bendR: 0 }) : { armL: 120, armR: 40, bendL: 10, bendR: -30 };
  const hero = { ...HERO_TOP, backpack: true, ...arms, face: { name: 'excited' }, ...boing(t, tEvery, 0.2, 0.6) };
  const hatch = seg(t, tEvery - 0.1, tEvery + 0.25);
  const after = actor('you', t, hero, { arms: false }) + pizzaRain(t, tEvery);
  let o = cafWide(t, cam, { hatches: hatch, pizza: seg(t, tEvery + 0.3, tEvery + 2.5), stand: seg(t, tOnMe, tOnMe + 0.5) }, { after });
  if (t > tEvery) o += stamp('PIZZA PARTY!', 1360, 220, seg(t, tEvery, tEvery + 0.3), 70, -6, '#FFFFFF', { plate: '#FF3B4E' });
  return o + smash(t, CUT.pizza, 0.12, 0.5);
}
const camKeys = (t, keys) => K.camKeys(t, keys, ease.inOut);
// ---- 4. "You're the GOAT!" — the hype kid catches a slice, star eyes
function shGoat(t) {
  const kx = 1190, ky = CF.tables.B.standY;
  let cam = camLerp(t, CUT.goat, CUT.chant, camAt(kx + 30, 690, 2.5), camAt(kx + 30, 690, 2.75));
  cam = shakeAll(cam, t, [[tGoat, 0.35, 10]]);
  const kid = { i: 0, x: kx, y: ky, s: CF.tables.B.s, armL: 150, armR: 150, bendL: -40, bendR: -40, face: { name: 'excited', eyes: { type: 'star' } }, ...boing(t, tGoat, 0.25, 0.6) };
  const h = CAST.handPos('kid', kid, 1);
  const kt = CAST.headTop('kid', kid), drop = ease.in(seg(t, CUT.goat, CUT.goat + 0.35));
  let between = ['', actor('kid', t, kid, { arms: false }), '', ''];
  let o = cafWide(t, cam, { pizza: 1, hatches: 1, stand: 1 }, { between, after: X.pizzaSlice({ x: kt.x + 4, y: lerp(kt.y - 300, kt.y - 30, drop), s: 0.28, rot: lerp(200, 170, drop) }) });
  if (t > tGoat - 0.05) o += stamp('GOAT!', 1350, 300, seg(t, tGoat - 0.05, tGoat + 0.2), 120, 8, '#FFD84A', { plate: '#2FBF4F' });
  return o;
}
// ---- 5. (beat) the whole cafeteria chants; the hero throws coins into the crowd; GOAT bubbles
function shChant(t) {
  const beat = Math.abs(Math.sin((t - CUT.chant) * 6));
  const cam = shakeAll(camLerp(t, CUT.chant, CUT.stall, camAt(900, 520, 1.18), camAt(880, 540, 0.98)), t, [[CUT.chant, 0.3, 8]]);
  const pump = Math.sin((t - CUT.chant) * 9);
  const hero = { ...HERO_TOP, backpack: true, armL: 150 + 20 * pump, armR: 150 - 20 * pump, bendL: 10, bendR: 10, face: { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' }, lift: 12 * beat };
  let after = actor('you', t, hero, { arms: false }) + pizzaRain(t, CUT.chant - 1.2, 12);
  const hL = CAST.handPos('you', hero, -1), hR = CAST.handPos('you', hero, 1);
  after += B.coinFountain({ x: hL[0], y: hL[1], t, k: 1, power: 900, spread: 0.9, floorY: 900, seed: 3, n: 18, r: 18 }) + B.coinFountain({ x: hR[0], y: hR[1], t, k: 1, power: 900, spread: 0.9, floorY: 900, seed: 8, n: 18, r: 18 });
  let o = cafWide(t, cam, { pizza: 1, hatches: 1, stand: 1, chant: 1 }, { after });
  o += B.wOrL({ x: 960, y: 640, t, t0: CUT.chant - 0.4, rate: 7, spread: 1500, votes: ['GOAT!', 'GOAT!!', 'LEGEND', 'W', 'PIZZA!!', 'W W W', 'GOAT'], seed: 5 });
  return o;
}

// ---- the stall in the hallway
const STALL = { x: 1100, y: 980, w: 560 };
const SELLER = { x: STALL.x - 20, y: SH.lines.main.y, s: 0.5 };
const QUEUE_X = 1480, QUEUE_DX = 150;
const stallParts = (t) => E.stall(STALL.x, STALL.y, STALL.w, { front: '$$$' });
// a queue kid (side view facing left toward the stall), waving a bill
function queueKid(t, i, x, o = {}) {
  const p = { i, x, y: SH.lines.main.y, s: 0.48, view: 'side', armL: 60 + 25 * Math.sin(t * 9 + i), bendL: 30, face: o.face || 'excited', ...(o.pose || {}) };
  const draw = o.speak ? actor('kid', t, p, { arms: false }) : K.draw.kid(i, p);
  const h = CAST.handPos('kid', p, -1);
  return draw + (o.bill === false ? '' : E.bill(h[0] - 10, h[1] - 20, 0.42, -20 + 15 * Math.sin(t * 9 + i)));
}
// table goods: two toaster tigers + a gum blob with price tags
function goods(t, o = {}) {
  const top = STALL.y - 210;
  let g = '';
  if (o.tiger1 !== false) g += BR.tostapane({ x: STALL.x + 140, y: top + 4, s: 0.5, t, flip: true, seed: 1 }) + E.priceTag(STALL.x + 180, top - 150, o.tag1 || '$?', 1, t, 0.7);
  if (o.tiger2 !== false) g += BR.tostapane({ x: o.t2x ?? STALL.x - 150, y: top + 4, s: 0.5, t, seed: 3, ...(o.t2 || {}) });
  g += BR.gommarello({ x: STALL.x - 10, y: top + 4, s: 0.45, t, seed: 2 });
  return g;
}
let SELLER_FLAT = false;
function hallStall(t, cam, o = {}) {
  const sp = stallParts(t);
  let back = sp.back + (o.sellerBehind || '');
  let after = sp.front + (o.goods ?? goods(t)) + (o.queue || '') + (o.after || '');
  // the seller stands behind the table: drawn before the table front
  back += o.seller || '';
  return ST.schoolHall.compose(t, cam, { crowd: 0, coins: 0.5 }, { back, after });
}
function seller(t, o = {}) {
  return actor('you', t, { ...SELLER, backpack: false, turn: o.turn ?? 0.35, face: o.face, ...(o.flat ? { volume: false } : {}), ...(o.pose || {}) }, o.act || {});
}
// ---- 6. "How much for the toaster tiger?!" — the stall, the queue waving bills, kid 1 at the front
function shStall(t) {
  const cam = camLerp(t, CUT.stall, CUT.fifty, camAt(1290, 650, 1.28), camAt(1280, 640, 1.42));
  let q = '';
  for (let k = 5; k >= 1; k--) q += queueKid(t, 20 + k * 3, QUEUE_X + k * QUEUE_DX);
  q += queueKid(t, 1, QUEUE_X, { speak: true, face: { name: 'excited', fx: ['sweat'] }, pose: { lean: -8, armR: 90 + 10 * Math.sin(t * 14) } });
  const s = seller(t, { face: { name: 'smug' } });
  return hallStall(t, cam, { seller: s, queue: q, goods: goods(t) }) + smash(t, CUT.stall, 0.12, 0.5);
}
// ---- 7. "For you? Fifty bucks. Next!" — $50 tag, the bill, SOLD!, the queue moves (whip)
function shFifty(t) {
  let cam = camLerp(t, CUT.fifty, CUT.hw, camAt(1230, 620, 1.95), camAt(1260, 615, 2.1));
  cam = shakeAll(cam, t, [[tFifty + 0.25, 0.3, 8], [tSold, 0.3, 8]]);
  const lean = bump(t, A[4].a, tFifty + 0.2);
  const point = t > tNext - 0.1;
  const s = seller(t, { flat: true, face: point ? { name: 'happy' } : { name: 'smug', eyes: { look: [0.8, 0] } }, pose: { lean: 8 * lean, ...(point ? { armR: 100, bendR: 0 } : {}) }, act: point ? { arms: false } : {} });
  const top = STALL.y - 210;
  // the sold toaster tiger slides off the table to kid 1
  const give = ease.inOut(seg(t, tSold, tSold + 0.4));
  const leave = ease.in(seg(t, tNext, tNext + 0.4));
  let q = '';
  for (let k = 4; k >= 1; k--) q += queueKid(t, 20 + k * 3, QUEUE_X + k * QUEUE_DX);
  const k1x = QUEUE_X + 700 * leave;
  q += queueKid(t, 1, k1x, { speak: true, bill: t < tBill, face: t > tSold ? { name: 'excited', eyes: { type: 'star' } } : { name: 'excited' }, pose: { armR: t > tSold ? 150 : 90, bendR: 20 } });
  let g = goods(t, { tiger1: give <= 0, tag1: t > tFifty ? '$50' : '$?' });
  if (give > 0) g += BR.tostapane({ x: lerp(STALL.x + 140, k1x - 30, give), y: lerp(top + 4, SH.lines.main.y - 330, give) - 90 * Math.sin(give * Math.PI), s: 0.5, t, flip: true, seed: 1 });
  // the bill flies from kid 1 to the table
  if (t > tBill - 0.05 && t < tBill + 0.5) { const u = seg(t, tBill - 0.05, tBill + 0.35); g += E.bill(lerp(QUEUE_X - 60, STALL.x + 60, u), lerp(700, top - 20, u) - 60 * Math.sin(u * Math.PI), 0.5, u * 360); }
  if (t > tBill + 0.3) g += E.bill(STALL.x + 60, top - 14, 0.5, -8) + E.bill(STALL.x + 80, top - 22, 0.5, 6);
  let after = '';
  if (t > tFifty) after += stamp('$50', STALL.x + 330, top - 200, seg(t, tFifty, tFifty + 0.25), 70, 10, '#FFFFFF', { plate: '#2FBF4F', out: seg(t, tSold - 0.1, tSold) });
  if (t > tSold) after += stamp('SOLD!', STALL.x + 340, top - 190, seg(t, tSold, tSold + 0.25), 90, -10, '#FFFFFF', { plate: '#FF3B4E' });
  if (t > tSold) after += B.cashPop({ x: STALL.x - 230, y: top - 120, age: t - tSold, text: '+$50', size: 54 });
  return hallStall(t, cam, { seller: s, queue: q, goods: g, after }) + whip(t, CUT.hw, 1, 0.12);
}
// ---- 8. "Can it do my homework?" — kid 2 at the front, holding up her homework; the second tiger sniffs it
function shHomework(t) {
  const cam = camLerp(t, CUT.hw, CUT.no, camAt(1380, 640, 1.9), camAt(1390, 640, 2.05));
  let q = '';
  for (let k = 4; k >= 1; k--) q += queueKid(t, 20 + k * 3 + 1, QUEUE_X + k * QUEUE_DX);
  const kp = { armL: 125 + 6 * Math.sin(t * 7), bendL: -60, armR: 20 };
  q += queueKid(t, 2, QUEUE_X, { speak: true, bill: false, face: { name: 'happy', eyes: { look: [-0.6, -0.2] } }, pose: kp });
  q += E.homeworkSheet(QUEUE_X - 100, SH.lines.main.y - 335 + 6 * Math.sin(t * 7), 0.42, -8 + 4 * Math.sin(t * 6));
  const g = goods(t, { tiger1: false, t2x: STALL.x + 150, t2: { flip: true } });
  const s = seller(t, { flat: true, face: { name: 'neutral', eyes: { look: [0.9, 0] } } });
  return hallStall(t, cam, { seller: s, queue: q, goods: g });
}
// ---- 9. "No." — deadpan close-up; "But it can…" one eyebrow up
function shNo(t) {
  const cam = camLerp(t, CUT.no, CUT.eat, camAt(SELLER.x + 10, 560, 3.0), camAt(SELLER.x + 10, 565, 3.25));
  const smirk = t > tBut;
  const s = seller(t, { flat: true, face: smirk ? { name: 'smug', eyes: { look: [0.6, 0] } } : { name: 'deadpan', eyes: { upper: 0.5 } } });
  return hallStall(t, cam, { seller: s, goods: goods(t, { tiger1: false, t2x: STALL.x + 150, t2: { flip: true } }) });
}
// ---- 10. "…EAT your homework." — the tiger snaps the sheet into its slots and pops out homework toast. SOLD!
function shEat(t) {
  let cam = camLerp(t, CUT.eat, CUT.half, camAt(1290, 660, 2.0), camAt(1290, 655, 2.2));
  cam = shakeAll(cam, t, [[tEat, 0.3, 10], [tToast, 0.3, 8]]);
  const top = STALL.y - 210;
  const tg = { x: STALL.x + 150, y: top + 4, s: 0.5, t, flip: true, seed: 3 };
  const lunge = bump(t, tEat - 0.1, tEat + 0.35);
  const ate = t > tEat + 0.1;
  let g = goods(t, { tiger1: false, tiger2: false }) + BR.tostapane({ ...tg, x: tg.x + 50 * lunge });
  const kp = ate ? { armL: 160, bendL: 20, armR: 150, bendR: 20 } : { armL: 125, bendL: -60, armR: 20 };
  let q = '';
  for (let k = 4; k >= 1; k--) q += queueKid(t, 20 + k * 3 + 1, QUEUE_X + k * QUEUE_DX);
  q += queueKid(t, 2, QUEUE_X, { speak: true, bill: false, face: t > tToast ? { name: 'excited', eyes: { type: 'star' } } : ate ? { name: 'shocked' } : { name: 'happy' }, pose: kp });
  // the sheet: snatched from her hand into the toaster's top
  if (!ate) {
    const u = seg(t, tEat - 0.15, tEat + 0.1);
    q += E.homeworkSheet(lerp(QUEUE_X - 100, tg.x + 40, u), lerp(SH.lines.main.y - 335, top - 60, u), lerp(0.42, 0.15, u), -8 + 200 * u);
  }
  // homework toast pops out of the slots
  let after = '';
  if (t > tToast) {
    for (let i = 0; i < 2; i++) {
      const u = t - tToast - i * 0.08, y = top - 70 - 600 * u + 900 * u * u;
      if (u > 0) after += E.homeworkSheet(tg.x + 20 + (i ? 40 : -20) + 80 * u * (i ? 1 : -0.4), Math.min(y, top - 40), 0.2, (i ? 30 : -20) * u * 4, 1);
    }
    after += K.C.burst(tg.x + 20, top - 60, seg(t, tToast, tToast + 0.4), '#FFB84A');
    after += stamp('SOLD!', STALL.x + 260, top - 260, seg(t, tToast + 0.35, tToast + 0.6), 90, -10, '#FFFFFF', { plate: '#FF3B4E' });
  }
  if (t > tEat && t < tEat + 0.6) after += K.bang('CHOMP!', tg.x - 40, top - 160, pop(t, tEat, 0.12), 46, -8, '#FFD84A');
  const s = seller(t, { flat: true, face: t > tToast ? { name: 'smug' } : { name: 'smug', eyes: { look: [0.8, 0] } } });
  return hallStall(t, cam, { seller: s, queue: q, goods: g, after });
}

// ---- 11. "By second period, half the school had a brainrot. And the other half wanted one." — the split screen
const HAVE = [[150, 3, 'gommarello'], [420, 9, 'pizzapollo'], [690, 14, 'tostapane']];
const WANT = [[1230, 6], [1500, 11], [1770, 17]];
function shHalf(t) {
  const cam = camAt(960, 600, 1.0);
  const split = ease.outBack(seg(t, tHalf - 0.05, tHalf + 0.25));
  const otherOn = seg(t, tOther - 0.1, tOther + 0.3), wantK = seg(t, tWanted - 0.1, tWanted + 0.4);
  let after = '';
  HAVE.forEach(([x, i, key], j) => {
    const p = { x, y: SH.lines.main.y, s: 0.48, turn: 0.3, armR: 40, face: { name: 'joy' } };
    after += K.draw.kid(i, p);
    const bp = { x: x + 110, y: SH.lines.main.y + 6, s: 0.45, t, seed: j };
    after += BR.draw(key, bp) + earn(key, bp, t, { s: 0.38, t0: CUT.half + j * 0.3 });
  });
  WANT.forEach(([x, i], j) => {
    const reach = wantK * (0.6 + 0.4 * Math.sin(t * 8 + j));
    const p = { x, y: SH.lines.main.y, s: 0.48, turn: -0.5 * wantK, armL: 20 + 100 * reach, bendL: 10, armR: 10, face: wantK > 0.3 ? { name: 'love', fx: ['sweat'] } : { name: 'sad' } };
    after += K.draw.kid(i, p);
    if (wantK > 0.3) after += E.bill(x - 120, SH.lines.main.y - 330 + 10 * Math.sin(t * 9 + j), 0.45, -20);
  });
  let o = ST.schoolHall.compose(t, cam, { crowd: 0, coins: 0.5 }, { after });
  // the right half greys out until "the other half"
  o += S.rect(960, 0, 960, 1080, 0, { fill: '#5A6478', opacity: f(0.5 * (1 - otherOn) * split) });
  // the divider slams down the middle
  if (split > 0) o += S.rect(960 - 12, -20, 24, 1120 * Math.min(1, split), 0, ol('#FFFFFF', 6));
  o += chip('2ND PERIOD', 960, 90, pop(t, tPeriod - 0.1, 0.3), { size: 46, col: '#FF9A2E', icon: E.clockIcon(9, 40) });
  o += chip('HALF: HAS ONE ✓', 480, 210, pop(t, tHad - 0.05, 0.3), { size: 40, col: '#2FBF4F' });
  o += chip('OTHER HALF: WANTS ONE', 1440, 210, pop(t, tWanted - 0.05, 0.3), { size: 40, col: '#FF3B4E' });
  return o + smash(t, CUT.half, 0.1, 0.4);
}
// ---- 12. (beat) the queue down the whole hall to the stall; the CASH counter rolls
function shQueue(t) {
  const cam = camLerp(t, CUT.queue, CUT.mia, camAt(1500, 620, 0.66), camAt(1300, 620, 0.7));
  let q = '';
  for (let k = 24; k >= 0; k--) q += queueKid(t, k * 2 + 1, QUEUE_X + k * 120, { bill: k % 2 === 0 });
  const s = seller(t, { face: { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' }, pose: { armL: 150, armR: 150 }, act: { arms: false } });
  let o = hallStall(t, cam, { seller: s, queue: q });
  const roll = seg(t, CUT.queue + 0.1, CUT.mia);
  o += B.cashCounter({ x: 40, y: 80, value: Math.round(lerp(5904660, 6120350, roll)), t, perSec: 2953, s: 0.72, k: pop(t, CUT.queue, 0.3) });
  return o;
}

// ---- Mia's table (cafeteria, table C)
const PG = { x: 1090, y: 908, s: 0.44 };
function miaPose(t, o = {}) {
  const closed = t > tPlan + 0.05;
  return { ...CF.mia, ...CF.seatPose, book: closed ? true : 'open', turn: o.turn ?? -0.35, lean: o.lean || 0, face: o.face, ...(o.pose || {}) };
}
function heroSeated(t, o = {}) { return { ...CF.hero, ...CF.seatPose, turn: o.turn ?? 0.35, face: o.face, ...(o.pose || {}) }; }
// the penguin on the table earning onto Mia's notebook: coins pop and land on the open pages, a stack grows there
function miaTable(t, cam, o = {}) {
  const flat = (cam.zoom || 1) > 1.7 ? { volume: false } : {};
  const mp = { ...miaPose(t, o.mia || {}), ...flat };
  const hp = { ...heroSeated(t, o.hero || {}), ...flat };
  const pg = { ...PG, t, face: o.pgFace || 'happy', pose: o.pgPose || 'stand' };
  const bookAt = CAST.handPos('mia', mp, 1);
  const bk = [bookAt[0] - 40, bookAt[1] - 30];
  let between3 = BR.pancakini(pg);
  const t0 = CUT.mia + 0.2;
  const n = Math.max(0, Math.floor((t - t0) / 1.0));
  if (t > tPlan + 0.05) between3 += ''; else if (n > 0) between3 += B.coinStack({ x: bk[0], y: bk[1] + 6, n: Math.min(9, n), r: 16 });
  const ca = BR.anchor('pancakini', pg, 'coin');
  if (t < tPlan) for (let k = 0; k < 2; k++) between3 += B.coinPop({ x: ca.x, y: ca.y, age: t - (t0 + (n - k) * 1.0), value: 25, s: 0.6, land: [bk[0], bk[1] - 6 - Math.min(9, n) * 4], seed: n - k });
  between3 += B.perSec({ x: ca.x + 20, y: ca.y - 30, value: 25, t, s: 0.5, bump: B.rhythmBump(t, t0, 1) });
  const sl = ['', '', actor('you', t, hp, o.heroAct || {}) + actor('mia', t, mp, t > tPlan + 0.05 ? { arms: false } : o.miaAct || {}), between3 + (o.table || '')];
  return { svg: cafWide(t, cam, { crowd: 0.7 }, { between: sl, after: o.after || '' }), mp, hp, pg };
}
// ---- 13. "Okay. That's... actually incredible." — the coins land on her notebook; her eyes go wide
function shMia(t) {
  const cam = camLerp(t, CUT.mia, CUT.where, camAt(830, 740, 1.75), camAt(860, 735, 2.0));
  const wow = t > tIncredible - 0.1;
  const r = miaTable(t, cam, { mia: { face: wow ? { name: 'amazed', fx: ['sparkles'] } : { name: 'deadpan', eyes: { look: [-0.5, 0.4] } } }, hero: { face: { name: 'smug', eyes: { look: [0.7, 0] } } } });
  let o = r.svg;
  if (wow) { const ht = CAST.headTop('mia', r.mp); const p = toScr(cam, ht.x, ht.y + 190); o += K.sparkles([[p.x - 90, p.y, 22], [p.x + 90, p.y - 10, 18]], t); }
  return o + smash(t, CUT.mia, 0.12, 0.4);
}
// ---- 14. "But where do they come from? And when does it stop?" — suspicious close-up, glasses pushed up
function shWhere(t) {
  const cam = camLerp(t, CUT.where, CUT.stop, camAt(960, 730, 2.5), camAt(960, 735, 2.75));
  const push = bump(t, A[9].a, A[9].a + 0.6);
  const r = miaTable(t, cam, { mia: { turn: -0.2, face: { name: 'sneaky', eyes: { look: [-0.7, 0] } }, lean: t > w(9, 'And') ? -6 : 0, pose: push > 0.05 ? { armL: 40 + 60 * push, bendL: -140 } : {} }, miaAct: push > 0.05 ? { arms: false } : {} });
  return r.svg;
}
// ---- 15. "It doesn't stop! That's the best part!" — arms wide, coin eyes, a coin fountain
function shStop(t) {
  const cam = camLerp(t, CUT.stop, CUT.check, camAt(720, 735, 2.2), camAt(730, 725, 2.4));
  const wide = ease.outBack(seg(t, A[10].a, A[10].a + 0.3));
  const r = miaTable(t, cam, { hero: { turn: 0.1, face: { name: 'rich', eyes: { type: 'coin' } }, pose: { armL: 20 + 110 * wide, armR: 20 + 110 * wide, bendL: 20, bendR: 20 } }, heroAct: { arms: false }, pgFace: 'joy',
    after: B.coinFountain({ x: PG.x, y: PG.y - 150, t, k: seg(t, tBest - 0.3, tBest), power: 1000, spread: 0.8, floorY: 980, seed: 6, n: 40, r: 18 }) });
  let o = r.svg;
  const ht = CAST.headTop('you', r.hp); const p = toScr(cam, ht.x, ht.y + 160);
  o += K.sparkles([[p.x - 220, p.y - 40, 30], [p.x + 230, p.y, 26], [p.x + 160, p.y - 160, 20]], t);
  return o;
}
// ---- 16. "Did you check where the belt goes?" — she leans in, serious; his grin freezes
function shCheck(t) {
  const cam = camLerp(t, CUT.check, CUT.window, camAt(830, 745, 1.85), camAt(820, 740, 2.1));
  const r = miaTable(t, cam, { mia: { turn: -0.6, lean: -10, face: { name: 'determined', eyes: { look: [-0.9, 0] } } }, hero: { face: { name: 'happy', mouth: 'smallSmile', eyes: { look: [0.7, 0] }, fx: ['sweat'] } } });
  return r.svg;
}
// ---- street cutaways (the belt)
const SPS = ST.SPOTS.street;
const ST_PATH = SPS.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.s / 0.34 }));
const ST_GEO = B.beltGeom(ST_PATH, 90);
const riders = (t, list, geo = ST_GEO, sp = 140) => list.map(([key, t0, s]) => ({ key, u: B.beltU(geo, t, t0, sp), s })).filter((r) => r.u > 0 && r.u < 1);
// ---- 17. "Out the window." — the belt leaving the hero's window, a rider coming out
function shWindow(t) {
  const cam = camLerp(t, CUT.window, CUT.everywhere, camAt(800, 450, 2.3), camAt(790, 440, 2.5));
  const items = riders(t, [['pancakini', tWin - 0.3], ['gommarello', CUT.window - 5], ['ombrellino', CUT.window - 2.5]]);
  return ST.street.compose(t, cam, { time: 'day', belt: true, crowd: 0 }, { road: B.belt({ path: ST_PATH, t, width: 100, items, speed: 140 }) }) + whip(t, CUT.window, -1, 0.12);
}
// ---- 18. "Then... kind of everywhere." — pull back: belts up the poles, into Mo's Mart, loop-the-loops over the roofs
const TANGLE = [
  [{ x: 2400, y: 772 }, { x: 2560, y: 700 }, { x: 2650, y: 420 }, { x: 2650, y: 230 }, { x: 2900, y: 180 }, { x: 3300, y: 200 }, { x: 3600, y: 120 }, { x: 4300, y: -200 }],
  [{ x: 3100, y: 772 }, { x: 3180, y: 640 }, { x: 3300, y: 520 }, { x: 3420, y: 470 }],
  [{ x: 1500, y: 772 }, { x: 1600, y: 600 }, { x: 1700, y: 340 }, { x: 1900, y: 220 }, { x: 2100, y: 340 }, { x: 2000, y: 470 }, { x: 1800, y: 380 }, { x: 1900, y: 160 }, { x: 2200, y: 60 }, { x: 2500, y: -260 }],
  [{ x: -200, y: 772 }, { x: -300, y: 600 }, { x: -200, y: 380 }, { x: 100, y: 260 }, { x: 500, y: 150 }, { x: 700, y: -200 }],
];
const TGEO = TANGLE.map((p) => B.beltGeom(p, 70));
function shEverywhere(t) {
  const cam = camLerp(t, CUT.everywhere, CUT.plan, camAt(1500, 470, 0.78), camAt(1600, 420, 0.5), ease.inOut);
  let road = B.belt({ path: ST_PATH, t, width: 100, speed: 140, items: riders(t, [['tostapane', CUT.everywhere - 8], ['cactusko', CUT.everywhere - 6], ['pizzapollo', CUT.everywhere - 4], ['pancakini', CUT.everywhere - 2]]) });
  TANGLE.forEach((p, i) => {
    const keys = ['gommarello', 'ombrellino', 'tostapane', 'pizzapollo', 'cactusko'];
    const items = [0, 1, 2].map((j) => ({ key: keys[(i + j) % 5], u: ((t - CUT.everywhere) * 0.12 + j / 3 + i * 0.17) % 1, s: 0.3 }));
    road += B.belt({ path: p, t, width: 60, speed: 160, items, legs: 0 });
  });
  // brainrots walking the sidewalks
  let after = '';
  for (let i = 0; i < 16; i++) {
    const x = -400 + ((i * 337 + (t - CUT.everywhere) * (60 + 20 * (i % 3))) % 4200), y = i % 2 ? 712 : 990;
    after += BR.crowd(i, { x, y, s: i % 2 ? 0.26 : 0.38, t, pose: 'walk', flip: true });
  }
  return ST.street.compose(t, cam, { time: 'day', belt: true, crowd: 0 }, { road, after }) + whip(t, CUT.everywhere, 1, 0.1);
}
// ---- 19. "That's not a business plan." — Mia, deadpan; the notebook snaps shut on "plan"
function shPlan(t) {
  const cam = camLerp(t, CUT.plan, CUT.timer, camAt(960, 730, 2.5), camAt(960, 735, 2.65));
  const r = miaTable(t, cam, { mia: { turn: -0.25, face: { name: 'deadpan', eyes: { look: [-0.6, 0] } } } });
  let o = r.svg;
  if (t > tPlan && t < tPlan + 0.5) { const p = toScr(cam, CF.mia.x - 40, 800); o += K.bang('SNAP!', p.x - 120, p.y + 40, pop(t, tPlan, 0.12), 54, -8, '#FFFFFF'); }
  return o + smash(t, CUT.plan, 0.1, 0.35);
}
// ---- 20. "That's a disaster with a timer." — a red countdown slams over the hero; his grin melts; a coin rolls away
function shTimer(t) {
  let cam = camLerp(t, CUT.timer, CUT.chase, camAt(810, 735, 1.9), camAt(800, 730, 2.05));
  cam = shakeAll(cam, t, [[tTimer, 0.4, 12]]);
  const melt = seg(t, tDisaster, tTimer + 0.3);
  const r = miaTable(t, cam, { mia: { turn: -0.5, face: { name: 'deadpan', eyes: { look: [-0.8, 0] } } }, hero: { face: melt > 0.5 ? { name: 'nervous', fx: ['sweat2'] } : { name: 'happy', mouth: 'smallSmile' } },
    table: t > tRoll ? B.coin(PG.x + 60 + (t - tRoll) * 500, 918 - Math.max(0, 40 - (t - tRoll) * 200), 14, (t - tRoll) * 20, 0) : '' });
  let o = r.svg;
  const ht = CAST.headTop('you', r.hp); const p = toScr(cam, ht.x, ht.y);
  const sec = 59 - Math.floor(Math.max(0, t - tTimer));
  o += E.dangerTimer(p.x + 60, p.y - 90, sec, seg(t, tTimer - 0.05, tTimer + 0.25), t, 0.75);
  o += tint(0.15 * seg(t, tDisaster, tTimer), '#FF3B4E');
  return o;
}
// ---- Chase across the cafeteria
const CH = CF.chaseFar;
function chasePose(t, o = {}) {
  return { ...CH, turn: o.turn ?? -0.3, volume: o.volume ?? true, face: o.face, ...(o.pose || {}) };
}
function chaseShot(t, cam, o = {}) {
  const p = chasePose(t, o);
  let s = actor('chase', t, p, o.act || {});
  if (o.phone) { const h = CAST.handPos('chase', p, 1); s += X.phone({ x: h[0] - 4, y: h[1] - 20 * CH.s, s: 0.26 * CH.s / 0.5, rot: o.phoneRot || 0 }); }
  if (o.coinAt) s += o.coinAt(p);
  o = { ...o };
  return cafWide(t, cam, { crowd: 0.7 }, { between: ['', o.floor ? o.floor(p) : '', '', ''], after: s + (o.after || '') });
}
// ---- 21. "Real brainrots... that make real money?" — the coin rolls to his sneaker; he picks it up and bites it
function shChase(t) {
  let cam = camLerp(t, CUT.chase, CUT.bro, camAt(1270, 620, 2.45), camAt(1330, 600, 3.3));
  cam = shakeAll(cam, t, [[tBite, 0.25, 6]]);
  const lower = ease.inOut(seg(t, CUT.chase, CUT.chase + 0.5));
  const bend = bump(t, tPick - 0.35, tPick + 0.3);
  const holding = t > tPick;
  const bite = clamp(seg(t, tBite - 0.25, tBite - 0.02) * (1 - seg(t, tBite + 0.6, tBite + 0.9)), 0, 1);
  const pose = holding ? { armR: lerp(20, 30, bite), bendR: lerp(-120, 150, Math.max(bite, 0.15)), lean: 0 } : { armR: lerp(140, 20, lower) + 40 * bend, bendR: lerp(-140, 0, lower), lean: 26 * bend };
  const face = bite > 0.3 ? { name: 'smug', mouth: 'teeth' } : holding ? { name: 'confused', eyes: { look: [0, 0] } } : t > tBump ? { name: 'confused', eyes: { look: [-0.4, 0.8] } } : 'smug';
  const coinAt = (p) => {
    if (holding) {
      const h = CAST.handPos('chase', p, 1), ht = CAST.headTop('chase', p), mo = [ht.x + 6, ht.y + 100];
      const c = [lerp(h[0] - 4, mo[0], 0.75 * bite), lerp(h[1] - 6, mo[1], 0.75 * bite)];
      return B.coin(c[0], c[1], 11, Math.sin(t * 3) * 0.6 * (1 - bite), 0) + (t > tBite && t < tBite + 0.5 ? K.sparkles([[c[0] + 12, c[1] - 10, 9 * (1 - seg(t, tBite, tBite + 0.5))]], t) : '');
    }
    return '';
  };
  const floor = () => {
    if (t > tPick) return '';
    const u = seg(t, CUT.chase - 0.1, tBump);
    const x = lerp(CH.x - 560, CH.x - 30, u), y = CH.y - 14 - (u >= 1 ? 0 : 8 * Math.abs(Math.sin(u * 12)));
    return u >= 1 ? B.coinFlat(CH.x - 40, CH.y - 4, 13) : B.coin(x, y, 13, u * 40, 0);
  };
  let o = chaseShot(t, cam, { volume: false, pose, face, phone: !holding && lower < 0.9, act: { arms: false }, coinAt, floor });
  if (t > tBite && t < tBite + 0.5) { const p = toScr(cam, CH.x + 40, CH.y - 150); o += K.bang('ting!', p.x + 90, p.y - 40, pop(t, tBite, 0.12), 44, -8, '#FFFFFF'); }
  return o + smash(t, CUT.chase, 0.12, 0.4);
}
// ---- 22. "Bro. You have a base now." — close; a BASE: OPEN! lock sign pops up beside him
function shBro(t) {
  const cam = camLerp(t, CUT.bro, CUT.stolen, camAt(CH.x, CH.y - 175, 3.9), camAt(CH.x, CH.y - 180, 4.3));
  const coinAt = (p) => { const h = CAST.handPos('chase', p, 1); return B.coin(h[0] - 4, h[1] - 6 - 30 * bump(t, tBase + 0.4, tBase + 1.0), 11, (t - CUT.bro) * 6, 0); };
  let o = chaseShot(t, cam, { volume: false, pose: { armR: 60, bendR: -110 }, face: { name: 'smug', eyes: { look: [0.6, -0.2] } }, act: { arms: false }, coinAt });
  o += B.lockTimer({ x: 1440, y: 430, value: 0, state: 'open', t, s: 1.05, k: seg(t, tBase - 0.15, tBase + 0.25), change: seg(t, tBase, tBase + 0.5), label: 'YOUR BASE' });
  return o;
}
// ---- 23. "And bases... can be stolen." — extreme close-up, red creeping in, letterbox, a red slam on "stolen"
function shStolen(t) {
  const cam = shakeAll(camLerp(t, CUT.stolen, CUT.flip, camAt(CH.x + 5, CH.y - 178, 6.0), camAt(CH.x + 5, CH.y - 176, 7.0)), t, [[tStolenW, 0.4, 14]]);
  let o = chaseShot(t, cam, { volume: false, pose: { armR: 60, bendR: -110 }, face: { name: 'smug', eyes: { look: [1, 0], upper: 0.35 } }, act: { arms: false } });
  o += tint(0.12 + 0.25 * seg(t, tBases, tStolenW), '#B5162C') + flashCol(t, tStolenW, 0.25, '#FF3B4E', 0.6);
  o += letterbox(ease.out(seg(t, CUT.stolen, CUT.stolen + 0.5)), 110);
  return o;
}
// ---- 24. (beat) he flips the coin; it spins up into the lens → gold-out into SC 06
function shFlip(t) {
  const cam = camLerp(t, CUT.flip, END, camAt(CH.x, CH.y - 170, 3.4), camAt(CH.x, CH.y - 200, 3.9));
  const flick = bump(t, tToss - 0.15, tToss + 0.2);
  let o = chaseShot(t, cam, { volume: false, pose: { armR: 60 + 60 * flick, bendR: -110 + 40 * flick }, face: { name: 'smug' }, act: { arms: false } });
  o += tint(0.12, '#B5162C') + letterbox(1, 110);
  // the coin: screen space, rising from his hand, spinning, growing into the lens
  const u = seg(t, tToss, END - 0.08);
  if (u > 0) {
    const p = toScr(cam, CH.x + 40, CH.y - 140);
    const x = lerp(p.x, 960, ease.in(u)), y = lerp(p.y, 540, ease.in(u)) - 360 * Math.sin(u * Math.PI);
    const r = lerp(30, 1500, Math.pow(u, 3));
    o += B.coin(x, y, r, (t - tToss) * 14, 0);
  }
  return o + smash(t, END - 0.12, 0.12, 0.9);
}

// ================================================================= dispatch
const D = E.dispatcher([
  [CUT.walk, shWalk], [CUT.rich, shRich], [CUT.pizza, shPizza], [CUT.goat, shGoat], [CUT.chant, shChant], [CUT.stall, shStall], [CUT.fifty, shFifty],
  [CUT.hw, shHomework], [CUT.no, shNo], [CUT.eat, shEat], [CUT.half, shHalf], [CUT.queue, shQueue], [CUT.mia, shMia], [CUT.where, shWhere],
  [CUT.stop, shStop], [CUT.check, shCheck], [CUT.window, shWindow], [CUT.everywhere, shEverywhere], [CUT.plan, shPlan], [CUT.timer, shTimer],
  [CUT.chase, shChase], [CUT.bro, shBro], [CUT.stolen, shStolen], [CUT.flip, shFlip],
]);
function scene(t) { return D.scene(t); }
function look(t) {
  if (t >= CUT.stolen) return { grade: null, vignette: 0.9 };
  if (t >= CUT.chase) return { grade: 'warm', vignette: 0.6 };
  return { grade: 'warm', vignette: 0.3 };
}
const BEATS = {
  T0, END, tRich, tEvery, tOnMe, tGoat, tToaster, tFifty, tBill, tSold, tNext, tHw, tNo, tBut, tEat, tToast, tPeriod, tHalf, tHad, tOther, tWanted,
  tOkay, tThats, tIncredible, tStopQ, tBest, tWin, tEverywhere, tPlan, tDisaster, tTimer, tRoll, tBump, tPick, tBite, tBase, tBases, tStolenW, tToss,
  walkSteps: Math.PI / 9,
};
module.exports = { scene, look, CUT, BEATS, SHOTS: D.shots };
