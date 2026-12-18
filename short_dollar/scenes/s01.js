// SHORT · "$1 a Second vs $1,000,000 a Second… for 60 Seconds" (0 … 67.95), vertical 1080x1920, split screen.
// TOP half = YOU + tiny Scatolino, $1/s, a calm sunny Juniper Lane. BOTTOM half = Chase + the SECRET spaghetti dragon,
// $1,000,000/s, a town drowning in coins. On the seam: the game TIMER (0:00 → 1:00 between "I'll take the box." and "Time!")
// with each side's cash pill (top world above it, bottom world below it).
// Shots: COVER/hook (both cards, "$1" vs "$1,000,000", timer 0:00) → the picks (the hero scoops Scatolino up / Chase in front of
// the SECRET portal: "Bro took the BOX." "I'm taking the DRAGON. W.") → CHANT: the dragon bursts out of the portal → "Ten
// bucks! Candy money!" (coins in the palm, candy dream) / the dragon loops over the plaza, coins rain → "Ten MILLION!" (gold
// chain + shades drop on) → "I just bought a MANSION!" (SOLD!) → the dragon pours a river of gold on it → "Bro. I can't find my
// house." (Chase stuck in the coin mountain) → "Coins were raining on the whole town." (neighbours shovelling coins into sacks;
// "EVERYBODY got rich") / the hero + Scatolino walk to Mo's Mart → two Mo's Mart counters: "That's a dollar fifty, kid." / the
// tag spins $1.50 → $15 → $1,500 → $1,000,000 → "ONE MILLION?!" → Chase drags a giant sack in for ONE candy bar / the hero
// shares pizza with Scatolino on a bench → 0:57… 0:58… 0:59… "Time!" (the timer explodes) → the scoreboard → "...Can I have a
// slice?" (Chase climbs up through the seam) → "Sca-to-li-NO!" → "Which one would YOU pick?" → flash back to the cover (loop).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const ST = require('./sets_town');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const AC = require('./acting');
const E = require('./s01_env');
const V = K.V;
const { S, f, clamp, lerp, ease, seg, bump, ol, ln, actor } = K;
const { L } = V;
const { tf, pop, fade, mod, twinkle, boing, shakeOf, cam1920, panelWrap, camPath, whip, flashRect, zoomLines, raysAt } = E;

const FW = 1080, FH = 1920, SEAM = 840;
const LINE = '#151515';
const TOP = { x: 0, y: 0, w: FW, h: SEAM };
const BOT = { x: 0, y: SEAM, w: FW, h: FH - SEAM };
const RT = [0, 0, FW, SEAM], RB = [0, SEAM, FW, FH - SEAM], RALL = [0, 0, FW, FH];
const END = V.DURATION;

// ================================================================= the voice
const A = Array.from({ length: 18 }, (_, i) => L('01.' + i));
const w0 = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;
// the game timer: 0:00 on "I'll take the box.", 1:00 on "Time!"
const T_A = A[1].a, T_B = A[13].a;
const TT = (t) => clamp(((t - T_A) * 60) / (T_B - T_A), 0, 60);
const tAt = (T) => T_A + (T * (T_B - T_A)) / 60;
const PER = (T_B - T_A) / 60;                  // real seconds per timer second (= one coin pop)

// ================================================================= the cut list (all from the voice)
const C = {};
C.worlds = A[1].a - 0.15;                      // hook -> the two worlds
C.dragonLine = w0(2, 'im') - 0.1;              // "I'm taking the DRAGON."
C.chant = A[3].a - 0.1;
C.ten = A[4].a - 0.12;                          // "Ten bucks!"
C.million = A[5].a - 0.1;                       // "Ten MILLION!"
C.mansion = w0(5, 'I') - 0.12;                  // "I just bought a MANSION!"
C.bury = A[6].a - 0.3;                          // "Twenty seconds in..."
C.under = w0(6, 'somewhere') - 0.15;
C.stuck = A[7].a - 0.1;                         // "Bro. I can't find my house."
C.town = A[8].a - 0.1;                          // "Coins were raining on the whole town."
C.walk2 = w0(8, 'so') - 0.2;
C.drag = A[8].b + 0.15;
C.shop = A[9].a - 0.3;                          // "That's a dollar fifty, kid."
C.shock = A[11].a - 0.1;                        // "ONE MILLION?!"
C.runOut = A[11].b + 0.15;
C.leave = A[11].a - 0.1;                        // top: the hero leaves the shop with candy + pizza
C.sack = A[12].a - 0.25;                        // "When everybody has a million..."
C.time = A[13].a - 0.08;                        // "Time!"
C.score = A[14].a - 0.1;
C.slice = A[15].a - 0.12;                       // "...Can I have a slice?"
C.no = A[16].a - 0.12;                          // "Sca-to-li-NO!"
C.pick = A[17].a - 0.12;                        // "Which one would YOU pick?"
C.loop = END - 0.5;                             // flash back to the cover
// beats
const tScoop = A[1].a + 0.2, tHeld = A[1].a + 0.75;
const tBox = w0(2, 'box'), tW = w0(2, 'w');
const tSpag = w0(3, 'spaghettone'), tDrag = w0(3, 'dragone');
const tCandy = w0(4, 'candy');
const tMil = w0(5, 'million'), tMansion = w0(5, 'mansion');
const tPour = A[6].a + 0.2, tUnder = w0(6, 'under'), tCoins6 = w0(6, 'coins');
const tEvery = w0(8, 'everybody'), tFind = w0(7, 'find');
const tFifty = w0(9, 'fifty'), tKid = w0(9, 'kid');
const tFlip1 = w1(10, 'bar') + 0.08, tFlip2 = w0(10, 'thatll'), tFlip3 = w0(10, 'million');
const tBuys = w0(12, 'buys'), tCandyBar = w0(12, 'candy');
const tSixty = w0(14, 'sixty'), tDollars = w0(14, 'dollars'), tPizzaW = w0(14, 'pizza'), tFriend = w0(14, 'friend');
const tSixtyM = w0(14, 'sixty', 1), tOne = w0(14, 'one'), tBar = w0(14, 'candy');
const tNo = A[16].a + (A[16].b - A[16].a) * 0.68;    // the shouted "NO" syllable (BR.speaking opens it ≈ 63.15)
const tYou = w0(17, 'you');

// ================================================================= small helpers
const NV = { volume: false };
const HS = 0.5;                                   // actor scale in every world
const SCA_S = 0.75;                               // Scatolino next to the hero (a touch over true size: phone-readable)
const RICH = { name: 'rich', eyes: { type: 'coin' } };
function hero(t, pose, act = {}) { return actor('you', t, { s: HS, ...pose }, act); }
function chase(t, pose, act = {}) { return actor('chase', t, { s: HS, ...pose }, act); }
function sca(t, o) { return BR.scatolino({ s: SCA_S, t, ...o }); }
const HOLD = { armL: 22, armR: 22, bendL: -128, bendR: -128 };
const SIT = { view: 'side', flip: true, legL: 90, legR: 90, kneeL: 90, kneeR: 90, bodyY: 150 };   // on a bench (seat top = feet - 112)
const hand = (key, pose, side) => CAST.handPos(key, { s: HS, ...pose }, side);
function handsMid(key, pose) { const a = hand(key, pose, 1), b = hand(key, pose, -1); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; }
const coinCount = (t) => (t < T_A ? -1 : Math.floor((Math.min(t, T_B) - T_A) / PER + 1e-6));
// the shared money rhythm: a coin pops every timer second while the timer runs
function popsAt(t, x, y, o = {}) {
  if (t < T_A || t > T_B + 1.2) return '';
  return B.popRhythm({ x, y, t: Math.min(t, T_B + 0.01), t0: T_A, period: PER, n: 2, s: o.s || 1, r: o.r || 24, text: o.text, seed: o.seed || 0, land: o.land });
}
const pulseAt = (t) => (t < T_A || t > T_B ? 0 : B.rhythmBump(t, T_A, PER));
const scaCoin = (sp) => ({ x: sp.x, y: sp.y - 114 * (sp.s || SCA_S) - 10 });
const withChain = (t, extra = []) => [{ svg: E.goldChain(1, t), layer: 'mid' }, ...extra];

// ---------------------------------------------------------------- noodle spines for the dragon (local units)
// a smooth path through control points (tail/root first → head last); the visible noodle runs vTail → vHead with a travelling wave
function pathFrom(ctrl) {
  const pts = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < 10; k++) {
      const u = k / 10, u2 = u * u, u3 = u2 * u;
      pts.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3)));
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] };
}
function pathAt(P, v) {
  v = clamp(v, 0, P.len);
  let j = 0;
  while (j < P.cum.length - 2 && P.cum[j + 1] < v) j++;
  const u = (v - P.cum[j]) / Math.max(1e-6, P.cum[j + 1] - P.cum[j]);
  const a = P.pts[j], b = P.pts[j + 1];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), b[0] - a[0], b[1] - a[1]];
}
// head first (what BR.spaghettone expects)
function noodle(P, vTail, vHead, t, o = {}) {
  const n = 46, amp = o.amp ?? 110, lam = o.lam ?? 1500, spd = o.speed ?? 2.6, out = [];
  for (let i = 0; i < n; i++) {
    const v = lerp(vHead, vTail, i / (n - 1));
    const p = pathAt(P, v), l = Math.hypot(p[2], p[3]) || 1, nx = -p[3] / l, ny = p[2] / l;
    const taper = clamp((v - vTail) / 500, 0, 1) * clamp(0.35 + i / 12, 0, 1);
    const wv = amp * taper * Math.sin((v / lam) * Math.PI * 2 - t * spd);
    out.push([p[0] + nx * wv, p[1] + ny * wv]);
  }
  return out;
}
const dragonAt = (spine, x, y, s, t, o = {}) => BR.spaghettone({ x, y, s, t, pose: 'fly', spine, wingScale: 1.6, ...o });
// the jaws (world) of a spine drawn at (x, y, s)
function mouthOf(spine, x, y, s, k = 330) {
  const a = spine[0], b = spine[2], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
  return { x: x + (a[0] + ((a[0] - b[0]) / l) * k) * s, y: y + (a[1] + ((a[1] - b[1]) / l) * k) * s };
}

// ================================================================= the HUD on the seam
function hud(t) {
  let o = '';
  const T = TT(t);
  const loopEnd = t >= C.loop;
  let tk = 1, tsc = 1;
  // the hook: "For sixty seconds." pulses it
  if (t < C.worlds || loopEnd) tsc = 1 + 0.16 * (loopEnd ? 0 : bump(t, w0(0, 'sixty') - 0.05, w1(0, 'seconds') + 0.1)) + 0.06 * bump(loopEnd ? t - C.loop : t, 0, 0.3);
  if (t > T_A && t < T_A + 0.6) tsc *= 1 + 0.18 * Math.sin(seg(t, T_A, T_A + 0.6) * Math.PI);
  // the end: it explodes on "Time!", sits small in gold over the scoreboard, hides for the slice gag and the pick
  if (t >= T_B - 0.02 && !loopEnd) {
    const u = seg(t, T_B, T_B + 0.35);
    tsc *= lerp(1, 1.7, ease.out(u));
    tk = 1 - seg(t, T_B + 0.2, T_B + 0.35);
    if (t > C.score - 0.2) { tk = pop(t, C.score - 0.2, 0.3) * (1 - seg(t, C.slice - 0.25, C.slice - 0.05)); tsc = 0.8; }
    if (t > C.pick - 0.1) tk = 0;
  }
  if (tk > 0) o += E.gameTimer({ x: 540, y: SEAM, s: tsc, T: loopEnd ? 0 : T, t, k: tk });
  // cash pills: above (top world) / below (bottom world)
  const pillK = loopEnd || t < C.worlds ? 0 : t >= T_B ? 1 - seg(t, C.score - 0.4, C.score - 0.1) : pop(t, C.worlds, 0.3);
  if (pillK > 0) {
    const bT = pulseAt(t);
    o += E.cashPill({ x: 540, y: SEAM - 112, value: Math.floor(T + 1e-6), t, k: pillK, size: 58, rate: '+$1/s', bump: bT });
    o += E.cashPill({ x: 540, y: SEAM + 116, value: Math.floor(T * 1e6 + 1e-3), t, k: pillK, size: 56, rate: '+$1M/s', gold: true, bump: bT });
  }
  // "GO!" when it starts
  if (t > T_A - 0.05 && t < T_A + 0.9) {
    const u = seg(t, T_A - 0.05, T_A + 0.9);
    o += S.g(B.chunky('GO!', 0, 0, 110, 'url(#bkTxtGreen)'), tf(880, SEAM + 34, ease.outBack(seg(u, 0, 0.3)) * (1 + 0.2 * u), -8), { opacity: f(1 - seg(u, 0.7, 1)) });
  }
  // "60 SECONDS" in the hook
  if (t < C.worlds + 0.1) {
    const k = pop(t, w0(0, 'sixty') - 0.1, 0.3) * (1 - seg(t, C.worlds - 0.1, C.worlds + 0.1));
    if (k > 0) o += S.g(B.jelly(-170, -30, 340, 60, 30, '#FF5FA8', { lip: 6, line: 6, glossH: 12 }) + K.T('60 SECONDS', 0, 17, 44, '#FFFFFF', E.stroked(8)), tf(540, SEAM + 104, k));
  }
  return o;
}

// ================================================================= the COVER (hook 0 … C.worlds, and the loop end)
function coverTop(t, tl, hook) {
  const settle = 1 + 0.08 * (1 - ease.out(seg(tl, 0, 0.28)));
  let g = E.heroBackdrop(FW, SEAM, t, true);
  for (let i = 0; i < 3; i++) g += B.cloud(mod(i * 420 + t * 20, FW + 400) - 200, 110 + i * 70, 0.5 + 0.15 * i);
  const dP = hook ? bump(t, w0(0, 'dollar') - 0.05, w1(0, 'second') + 0.1) : 0;
  g += S.g(B.chunky('$1', 0, 0, 230, 'url(#bkTxtGreen)'), tf(560, 205, settle * (1 + 0.14 * dP), -4));
  g += S.g(B.chunky('PER SECOND', 0, 0, 58, '#FFFFFF'), tf(560, 285, settle, -4));
  g += B.card({ key: 'scatolino', x: 280, y: 480, s: 0.76 * settle, t, rot: -7 });
  const sp = { x: 790, y: 680, s: 2.9, t, pose: 'wave', face: dP > 0.2 ? 'excited' : 'happy', look: [-0.3, 0.2] };
  g += BR.scatolino(sp);
  const ca = BR.anchor('scatolino', sp, 'coin');
  if (hook) g += B.coinPop({ x: ca.x, y: ca.y, age: t - w0(0, 'dollar'), value: 1, s: 1.5, r: 26 });
  return g;
}
function coverBot(t, tl, hook) {
  const settle = 1 + 0.08 * (1 - ease.out(seg(tl, 0, 0.28)));
  let g = E.heroBackdrop(FW, FH - SEAM, t, false);
  const tM = w0(0, 'million'), dM = hook ? bump(t, tM - 0.1, w1(0, 'dollars') + 0.2) : 0;
  const sh = hook ? shakeOf(t, [[tM, 0.5, 16]]) : { sx: 0, sy: 0 };
  g += B.coinRain({ t, density: 0.35 + (hook ? 0.35 * seg(t, tM - 0.1, tM + 0.2) : 0), rect: [-40, -60, FW + 80, FH - SEAM + 80], r: 26, seed: 5 });
  g += BR.spaghettone({ x: 780, y: 840, s: 0.17, t, pose: 'sit', face: dM > 0.2 ? 'roar' : 'grin', jaw: dM > 0.2 ? 0.9 : undefined, wingScale: 1.5 });
  g += B.card({ key: 'spaghettone', x: 280, y: 590, s: 0.76 * settle, t, rot: 6 });
  g += S.g(B.chunky('$1,000,000', 0, 0, 150, 'url(#bkTxtGold)'), tf(540 + sh.sx, 250 + sh.sy, settle * (1 + 0.16 * dM), -4));
  g += S.g(B.chunky('PER SECOND', 0, 0, 58, '#FFFFFF'), tf(540, 322, settle, -4));
  if (hook && t > tM) g += B.coinBurst({ x: 540, y: 250, age: t - tM, n: 40, r: 26, floorY: 1100, seed: 9 });
  return S.g(g, `translate(0 ${SEAM})`);
}

// ================================================================= TOP WORLD (Juniper Lane, day)
const STREET_TOP = { time: 'day', lamps: 0, crowd: 0, van: true };
const HOUSE = { x: 470, y: 980 };
function streetTop(t, c, after, o = {}) {
  const cam = cam1920(c);
  return panelWrap(TOP, c, ST.street.compose(t, cam, { ...STREET_TOP, ...o }, { after }));
}
// 1. the pick: "I'll take the box." — he scoops Scatolino up; then both stare down at the bottom world
function topPick(t) {
  const c = camPath(t, [[C.worlds, { cx: 540, cy: 770, z: 1.0 }], [C.dragonLine, { cx: 520, cy: 750, z: 1.12 }], [C.chant, { cx: 510, cy: 745, z: 1.2 }]], ease.inOut);
  const sh = shakeOf(t, [[tDrag, 0.6, 14]]);
  c.sx = sh.sx; c.sy = sh.sy;
  const reacting = t > tSpag - 0.1;
  const scoop = seg(t, tScoop, tHeld);
  const reach = bump(t, tScoop - 0.35, tHeld);
  const pose = { x: HOUSE.x, y: HOUSE.y, turn: 0.15, ...HOLD, face: reacting ? { name: t > tDrag ? 'shocked' : 'amazed', eyes: { look: [0.3, 1] } } : undefined };
  if (t < tHeld) Object.assign(pose, { armL: lerp(22, 45, reach), armR: lerp(22, 45, reach), bendL: lerp(0, -128, scoop), bendR: lerp(0, -128, scoop), bodyY: 24 * reach });
  let w = hero(t, pose, { arms: false, energy: 0.6 });
  const hm = handsMid('you', pose);
  const sx0 = HOUSE.x + 170, sy0 = HOUSE.y + 6, hop = ease.inOut(scoop);
  const sp = { x: lerp(sx0, hm.x, hop), y: lerp(sy0, hm.y + 40, hop) - Math.sin(hop * Math.PI) * 140 };
  const face = reacting ? { name: 'shocked', eye: { look: [0, 1] } } : t > tHeld ? (t > tBox && t < tBox + 1.3 ? 'grumpy' : 'love') : 'excited';
  w += sca(t, { ...sp, pose: t < tScoop ? 'wave' : t < tHeld ? 'hop' : 'sit', hop: scoop, face, look: t > tHeld ? [0.4, 0.3] : [-0.6, -0.6] });
  if (t > tHeld) w += popsAt(t, sp.x + 150, sp.y - 60, { s: 0.85, r: 20 });
  if (t > tHeld && t < tHeld + 1.3) w += E.heart(hm.x + 70, hm.y - 150 - 70 * seg(t, tHeld, tHeld + 1.3), 28 * ease.outBack(seg(t, tHeld, tHeld + 0.3)));
  let o = streetTop(t, c, w);
  o += flashRect(t, tDrag, RT, 0.45, 0.35, '#B04BFF');
  return o;
}
// 2. "Ten bucks! Candy money!" — Scatolino sits on his head and pops coins into his palm; the candy dream
const PALM = { x: HOUSE.x, y: HOUSE.y, turn: 0.4, lean: 4, armR: 118, bendR: 40, armL: 14 };
function topTen(t) {
  const c = camPath(t, [[C.ten, { cx: 580, cy: 605, z: 1.25 }], [C.million, { cx: 600, cy: 600, z: 1.34 }]], ease.out);
  const n = Math.max(1, Math.min(14, coinCount(t)));
  const face = t > tCandy ? { name: 'love', eyes: { type: 'heart' } } : { name: 'joy', eyes: { look: [0.7, -0.2] } };
  let w = hero(t, { ...PALM, face, ...NV }, { arms: false, energy: 0.8 });
  const p = hand('you', PALM, 1);
  w += B.coinStack({ x: p[0] + 4, y: p[1] - 6, n, r: 26 });
  const sp = { x: HOUSE.x - 10, y: HOUSE.y - 470, pose: 'sit', face: 'proud', look: [0.8, 0.3], s: 0.8 };
  w += sca(t, sp);
  w += B.popRhythm({ x: sp.x + 30, y: sp.y - 90, t, t0: T_A, period: PER, n: 2, s: 0.8, r: 18, land: [p[0] + 4, p[1] - 14 - n * 6] });
  const kc = seg(t, tCandy - 0.1, tCandy + 0.3);
  if (kc > 0) w += E.thought(HOUSE.x + 340, HOUSE.y - 480, 118, E.candyBar({ s: 0.8, rot: -10 }) + twinkle([[80, -50, 14 * (0.5 + 0.5 * Math.sin(t * 8))]]), HOUSE.x + 150, HOUSE.y - 380, kc);
  return streetTop(t, c, w);
}
// 3. calm: on a bench in front of the house; coin stacks grow; he tosses a coin, Scatolino hops to catch it
const BENCH1 = { x: 640, y: 1000 };
function benchPair(t, B0, o = {}) {
  let w = E.bench(B0.x, B0.y);
  const hp = { x: B0.x - 130, y: B0.y, ...SIT, ...(o.hero || {}) };
  w += o.behind || '';
  w += hero(t, hp, { arms: false, ...(o.act || {}) });
  const sp = { x: B0.x + 110, y: B0.y - 112, ...(o.sca || {}) };
  w += E.jar(B0.x + 215, B0.y - 112, o.jar ?? 0, t);
  w += sca(t, sp);
  return { svg: w + (o.front || ''), hp, sp };
}
function topCalm(t) {
  const wide = t < C.bury, close = t > C.stuck - 0.1;
  const c = close ? camPath(t, [[C.stuck - 0.1, { cx: 560, cy: 700, z: 2.1 }], [C.town, { cx: 570, cy: 700, z: 2.25 }]], ease.out) : wide ? camPath(t, [[C.million, { cx: 650, cy: 745, z: 1.12 }], [C.bury, { cx: 660, cy: 750, z: 1.2 }]]) : camPath(t, [[C.bury, { cx: 690, cy: 790, z: 1.42 }], [C.town, { cx: 700, cy: 795, z: 1.5 }]]);
  const toss = (i) => C.million + 1.2 + i * 2.4;
  const tNow = [0, 1, 2, 3, 4].map(toss).filter((x) => x <= t).pop();
  const age = tNow !== undefined ? t - tNow : 99;
  const laugh = t > tFind - 0.2 && t < C.town;
  const heroP = { armL: age < 0.5 ? lerp(40, 120, seg(age, 0, 0.18)) : 30, bendL: age < 0.5 ? 0 : 70, face: close ? (laugh ? { name: 'joy', fx: ['sweat'] } : { name: 'smug', eyes: { look: [0.4, 1] } }) : age < 1.2 ? { name: 'happy', eyes: { look: [1, -0.5] } } : 'happy', ...(close ? NV : {}), ...(laugh ? boing(t, tFind, 0.06, 1.2) : {}) };
  const hopK = age < 1.1 ? seg(age, 0.35, 0.95) : 0;
  const scaP = { pose: hopK > 0 && hopK < 1 ? 'hop' : 'sit', hop: hopK, face: age < 1.4 ? (age > 0.8 ? 'joy' : 'excited') : 'happy', look: age < 0.8 ? [-0.2, -1] : [-0.7, -0.1] };
  const P = benchPair(t, BENCH1, { hero: heroP, sca: scaP, jar: clamp(coinCount(t) / 60, 0.06, 1) });
  let w = P.svg;
  if (age < 1.6) {
    const hp = hand('you', P.hp, -1);
    const top_ = BR.anchor('scatolino', { ...P.sp, s: SCA_S, t }, 'head');
    const u = seg(age, 0.12, 0.8), e = ease.inOut(u);
    const cx = lerp(hp[0], top_.x, e), cy = lerp(hp[1], top_.y - 10, e) - Math.sin(u * Math.PI) * 220;
    if (age < 0.8) w += B.coin(cx, cy, 18, age * 18);
    else w += B.coin(top_.x, top_.y - 12 - 8 * Math.abs(Math.sin((age - 0.8) * 14)) * Math.exp(-(age - 0.8) * 5), 18, 0.2);
    if (age > 0.8 && age < 1.2) w += twinkle([[top_.x - 30, top_.y - 30, 16 * Math.sin(((age - 0.8) / 0.4) * Math.PI)], [top_.x + 34, top_.y - 20, 12 * Math.sin(((age - 0.8) / 0.4) * Math.PI)]]);
  }
  w += popsAt(t, P.sp.x, P.sp.y - 100, { s: 0.85, r: 20, land: [BENCH1.x + 215, BENCH1.y - 230] });
  // a bird hops along the sidewalk (calm world)
  const bx = mod(t * 70, 1500) - 100;
  w += S.g(S.ellipse(0, 0, 22, 16, ol('#5BB8FF', 5)) + S.circle(16, -10, 9, ol('#5BB8FF', 4)) + S.path('M24 -10 l12 3 l-12 3', ol('#FFC93C', 3)) + S.circle(18, -12, 2.5, { fill: LINE }), tf(bx + 100, 1050 - Math.abs(Math.sin(t * 7)) * 12, 1));
  let o = streetTop(t, c, w);
  if (!wide) o += flashRect(t, C.bury, RT, 0.1, 0.4);
  if (close) o += flashRect(t, C.stuck - 0.1, RT, 0.1, 0.4);
  return o;
}
// 4. the walk to Mo's Mart (two pans)
function topWalk(t) {
  const first = t < C.walk2;
  const t0 = first ? C.town : C.walk2, x0 = first ? 640 : 3060;
  const hx = x0 + (t - t0) * 230;
  const c = { cx: hx + 150, cy: 735, z: 1.0 };
  const ph = (t - t0) * 7.2;
  let w = hero(t, { x: hx, y: 990, view: 'side', flip: true, ...AC.walk(ph), face: 'happy' }, { arms: false });
  const scx = hx + 140;
  w += sca(t, { x: scx, y: 996, pose: 'walk', flip: true, face: 'happy' });
  w += popsAt(t, scx, 996 - 100, { s: 0.85, r: 20 });
  let o = streetTop(t, c, w, { fg: false });
  if (!first) o += whip(t, C.walk2, RT, 1);
  return o;
}
// 5. Mo's Mart (top): "That's a dollar fifty, kid." — coins on the counter → candy; then a pizza
const SHOP = E.SHOP;
function keeper(t, o = {}) {
  const talking = o.talk;
  const base = talking ? V.perform('SHOPKEEPER', t, { seed: 4, arms: false }) : { bodyY: 3 + 3 * Math.sin(t * 4.2), face: { name: o.face || 'happy' } };
  const pose = { x: SHOP.keeper.x, y: SHOP.keeper.y, s: HS, ...base, ...(o.pose || {}), props: [{ svg: E.apron(o.rich ? '#FFC93C' : '#2EC4B6'), layer: 'mid' }] };
  if (talking) pose.face = { ...(typeof base.face === 'object' ? base.face : {}), name: o.face || 'happy' };
  if (o.faceObj) pose.face = { ...(pose.face || {}), ...o.faceObj };
  return CAST.draw.adult(12, pose);
}
const CUST = { x: 660, y: 1040 };
function topShop(t) {
  const leaving = t > C.leave;
  const c = leaving ? camPath(t, [[C.leave, { cx: 900, cy: 650, z: 0.95 }], [C.sack, { cx: 850, cy: 660, z: 0.92 }]])
    : camPath(t, [[C.shop, { cx: 960, cy: 600, z: 0.98 }], [A[10].a, { cx: 950, cy: 610, z: 1.06 }], [C.leave, { cx: 940, cy: 620, z: 1.1 }]]);
  let w = E.shopBack(t);
  const kTalk = t >= A[9].a - 0.05 && t <= A[9].b + 0.1;
  const give = seg(t, tKid + 0.1, tKid + 0.55);
  const givePizza = seg(t, A[10].a + 1.0, A[10].a + 1.6);
  w += keeper(t, { talk: kTalk, face: 'happy', pose: { armL: give > 0 && give < 1 ? 75 : givePizza > 0 && givePizza < 1 ? 80 : 14, armR: 14, turn: -0.3 } });
  w += E.shopCounter(t, { regText: '$1.50' });
  w += E.priceTag({ x: SHOP.tag.x, y: SHOP.tag.y, s: 0.9, t, text: '$1.50' });
  const hx = leaving ? lerp(CUST.x, 330, seg(t, C.leave, C.leave + 1.8)) : CUST.x, hy = CUST.y;
  const walking = leaving && t < C.leave + 1.8;
  const pay = seg(t, tFifty - 0.4, tFifty);
  let pose;
  if (walking) pose = { x: hx, y: hy, view: 'side', ...AC.walk((t - C.leave) * 7.2), armL: 30, bendL: 80, face: 'joy' };
  else if (leaving) pose = { x: hx, y: hy, turn: -0.3, armL: 140, armR: 24, bendR: -110, face: 'joy' };
  else pose = { x: hx, y: hy, turn: 0.55, armR: t < tKid + 0.55 ? lerp(10, 78, pay) : 40, bendR: t < tKid + 0.55 ? 0 : -105, armL: 14, face: t > tKid + 0.5 ? 'joy' : 'happy' };
  w += hero(t, pose, { arms: false });
  const hp = hand('you', pose, 1), hl = hand('you', pose, -1);
  if (t < tKid + 0.55) for (let i = 0; i < 2; i++) w += B.coinFlat(870 + i * 36, SHOP.counterTop - 30, 20);
  if (t < tKid + 0.55) w += E.candyBar({ x: lerp(SHOP.keeper.x - 60, 900, ease.inOut(give)), y: SHOP.counterTop - 60, s: 0.5 });
  else w += E.candyBar({ x: (leaving && !walking ? hl : hp)[0], y: (leaving && !walking ? hl : hp)[1] - 24, s: 0.5, rot: -20 });
  // the pizza box slides across
  if (!leaving && t > A[10].a + 0.6) w += X.pizzaBox({ x: lerp(SHOP.warmer.x - 160, 900, ease.inOut(givePizza)), y: SHOP.counterTop - 46, s: 0.55 });
  if (leaving) w += X.pizzaBox({ x: (walking ? hl : hp)[0] + 20, y: (walking ? hl : hp)[1] - 14, s: 0.45, rot: -6 });
  // Scatolino shops too (on the counter), then trots out
  const sp = leaving ? { x: hx + 100, y: hy - 4, pose: 'walk', flip: false, face: 'happy' } : { x: 880, y: SHOP.counterTop - 26, pose: t > tKid ? 'hop' : 'stand', hop: seg(t, tKid + 0.15, tKid + 0.65), face: t > tKid ? 'joy' : 'curious', look: [0.7, -0.4] };
  w += sca(t, sp);
  w += popsAt(t, sp.x, sp.y - 100, { s: 0.85, r: 20 });
  w += S.g(B.jelly(-70, -32, 140, 64, 20, '#FFE14D', { lip: 6, line: 6, shadow: false }) + K.T('$10', 0, 20, 52, '#E8453C', E.stroked(6)), tf(SHOP.warmer.x, SHOP.counterTop - 236, 1, 6));
  return panelWrap(TOP, c, S.g(w, K.E.camTf(cam1920(c), 1)));
}
// 6. pizza on a bench outside Mo's Mart (+ the scoreboard, the slice gag, NO!)
const BENCH2 = { x: 3560, y: 1000 };
function topPizza(t) {
  const score = t > C.score;
  const guard = t > C.no - 0.12 && t < C.pick;
  const tq = t > C.time && t < C.score ? C.time + 0.1 : t;   // freeze-frame under TIME!
  const c = guard ? camPath(t, [[C.no - 0.12, { cx: BENCH2.x + 150, cy: 820, z: 2.6, fy: 0.5 }], [C.pick, { cx: BENCH2.x + 150, cy: 825, z: 2.85, fy: 0.5 }]], ease.out)
    : score ? { cx: BENCH2.x + 40, cy: 740, z: 1.1, fy: 0.62 } : camPath(t, [[C.sack, { cx: BENCH2.x + 30, cy: 765, z: 1.2 }], [C.time, { cx: BENCH2.x + 30, cy: 780, z: 1.32 }]]);
  const eat = Math.sin(tq * 3.2);
  const worried = t > C.slice && t < C.pick;
  const heroP = { armL: 34 + 10 * eat, bendL: 95, face: worried ? { name: 'confused', eyes: { look: [0.6, 1] } } : { name: 'joy' } };
  // the pizza box between them on the bench, the candy bar on the bench end
  const box = X.pizzaBox({ x: BENCH2.x + 10, y: BENCH2.y - 130, s: 0.45, open: 1 });
  const scaP = guard ? { x: BENCH2.x + 125, y: BENCH2.y - 112, pose: 'stand', s: 1.0, turn: 0.05, face: { name: 'grumpy', brows: 'firm' }, look: [0, 0.4] }
    : { pose: 'sit', face: Math.sin(tq * 2) > 0 ? 'joy' : 'happy', look: [-0.6, 0], x: BENCH2.x + 115 };
  const P = benchPair(tq, BENCH2, { hero: heroP, sca: scaP, behind: box, jar: clamp(coinCount(tq) / 60, 0, 1) * (1 - 0.2 * seg(t, C.leave, C.sack)), front: E.candyBar({ x: BENCH2.x - 300, y: BENCH2.y - 135, s: 0.45, open: 1, rot: -4, bg: '#D99A5E' }) });
  let w = P.svg;
  const hp = hand('you', P.hp, -1);
  w += X.pizzaSlice({ x: hp[0] + 18, y: hp[1] - 30, s: 0.3, rot: -120, bite: 0.5 });
  if (!guard) w += X.pizzaSlice({ x: P.sp.x + 6, y: P.sp.y - 60, s: 0.26, rot: 150 + 6 * Math.sin(tq * 3) });
  if (!score) w += popsAt(tq, P.sp.x, P.sp.y - 100, { s: 0.85, r: 20 });
  if (!guard) for (let i = 0; i < 3; i++) { const u = mod(tq * 0.5 + i / 3, 1); w += fade(E.heart(BENCH2.x + 40 + Math.sin(u * 6 + i) * 30, BENCH2.y - 420 - u * 180, 16 + 8 * (1 - u)), 1 - u); }
  let o = streetTop(tq, c, w, { van: false, fg: false });
  if (guard) o += E.noStamp(540, 250, seg(t, tNo - 0.08, tNo + 0.5), 1, -10);
  if (guard) o += flashRect(t, C.no - 0.12, RT, 0.12, 0.6);
  return o;
}

// ================================================================= BOTTOM WORLD
const PLAZA = { chase: { x: 760, y: 960 }, portal: { x: 1240, y: 968 } };
const PORT_PATH = pathFrom([[0, 0], [-60, -500], [-420, -1300], [-1100, -1800], [-1900, -1900], [-2500, -1500]]);
// 1. the plaza: Chase + the SECRET portal; the CHANT — the dragon bursts out
function botPlaza(t) {
  const c = camPath(t, [[C.worlds, { cx: 1000, cy: 760, z: 0.9, fy: 0.46 }], [C.dragonLine, { cx: 1060, cy: 740, z: 1.0, fy: 0.48 }], [C.chant, { cx: 980, cy: 640, z: 0.8, fy: 0.5 }], [C.ten, { cx: 970, cy: 620, z: 0.76, fy: 0.5 }]]);
  const sh = shakeOf(t, [[tSpag, 0.3, 8], [tDrag, 0.7, 22], [tW, 0.25, 8]]);
  c.sx = sh.sx; c.sy = sh.sy;
  const cam = cam1920(c);
  const P0 = PLAZA.portal;
  const pk = seg(t, C.worlds, C.worlds + 0.6) * 0.75 + 0.25 * seg(t, C.dragonLine, C.dragonLine + 0.8);
  let w = E.portal({ x: P0.x, y: P0.y, s: 0.6, t, k: pk, flash: bump(t, tSpag - 0.1, tSpag + 0.3) + bump(t, tDrag - 0.05, tDrag + 0.4) });
  const e = ease.out(seg(t, tSpag - 0.1, tDrag + 0.15));
  if (e > 0) {
    const pc = { x: P0.x, y: P0.y - 190 }, ds = 0.2;
    const rear = bump(t, tDrag, tDrag + 1.4);
    const spine = noodle(PORT_PATH, 0, lerp(300, PORT_PATH.len, e), t, { amp: 120 });
    spine[0] = [spine[0][0] + 140 * rear, spine[0][1] - 160 * rear];
    w += dragonAt(spine, pc.x, pc.y, ds, t, { face: t > tDrag - 0.1 ? 'roar' : 'grin', wings: e > 0.35, wingScale: 1.6 * ease.outBack(seg(e, 0.35, 0.9)) + 0.01 });
    if (t > tDrag) {
      const m = mouthOf(spine, pc.x, pc.y, ds);
      w += B.coinBurst({ x: m.x, y: m.y, age: t - tDrag, n: 36, r: 24, floorY: 1000, seed: 3, power: 1300 });
      w += B.earner({ x: m.x + 60, y: m.y - 150, t, perSec: 1e6, t0: T_A, period: PER, s: 1.3, rarity: 'secret', k: pop(t, tDrag + 0.2, 0.35), popText: '+$1M' });
    }
  }
  const pointUp = t > tBox - 0.5 && t < C.dragonLine;
  const wSign = t > tW - 0.15 && t < C.chant + 0.2;
  const awed = t > tSpag;
  const pose = { x: PLAZA.chase.x, y: PLAZA.chase.y, turn: t > C.dragonLine ? 0.5 : 0.1, face: awed ? (t > tDrag ? RICH : { name: 'amazed', eyes: { look: [0.8, -0.8] } }) : undefined };
  if (pointUp) Object.assign(pose, { armR: 165, bendR: 0, face: { name: 'smug', eyes: { look: [0, -1] } } });
  if (wSign) Object.assign(pose, { armR: 120, bendR: 60, armL: 20 });
  if (awed) Object.assign(pose, { armL: 120 + 20 * Math.sin(t * 9), armR: 120 - 20 * Math.sin(t * 9), bendL: 0, bendR: 0, lean: -4 });
  w += chase(t, pose, { arms: !(pointUp || wSign || awed), energy: 1.2 });
  if (t > tDrag) w += B.coinRain({ t, density: 0.4 * seg(t, tDrag, tDrag + 0.6), rect: [200, -200, 1600, 1300], r: 22, seed: 11 });
  let o = panelWrap(BOT, c, ST.townSquare(t, cam, { time: 'day', crowd: 0.5, look: awed ? 'up' : undefined, coins: t > tDrag ? 0.2 : 0 }) + S.g(w, K.E.camTf(cam, 1)));
  if (wSign) o += S.g(B.wlStamp('W', seg(t, tW - 0.05, tW + 0.35), t, 230), tf(810, SEAM + 330, 1, 10));
  // the CHANT banner low across the bottom half (it is the CHANT line's caption)
  o += B.chant({ line: A[3], rarity: 'secret', t, x: 540, y: SEAM + 640, s: 0.54, rot: -5, rays: false });
  return o;
}
// 2. the dragon loops over the plaza, coins rain, Chase flosses with money eyes ("Ten bucks!" on top)
function botRich(t) {
  const c = camPath(t, [[C.ten, { cx: 960, cy: 600, z: 0.72, fy: 0.5 }], [C.million, { cx: 980, cy: 620, z: 0.8, fy: 0.5 }]]);
  const cam = cam1920(c);
  const u = (t - C.ten) / 2.2;
  const dx = lerp(1700, 300, u), dy = 330 + 60 * Math.sin(u * 4);
  let w = BR.spaghettone({ x: dx, y: dy, s: 0.12, t, pose: 'fly', amp: 1.2, face: 'happy', wingScale: 2 });
  w += B.earner({ x: dx - 160, y: dy - 140, t, perSec: 1e6, t0: T_A, period: PER, s: 1.1, rarity: 'secret', popText: '+$1M' });
  w += B.coinRain({ t, density: 0.45, rect: [200, -300, 1500, 1400], r: 24, seed: 4 });
  w += B.coinPile({ x: 1300, y: 1000, w: 520, h: 160 * seg(t, C.ten - 1, C.million), t, seed: 2 });
  w += chase(t, { x: 820, y: 980, ...AC.floss(t), face: RICH }, { arms: false });
  let o = panelWrap(BOT, c, ST.townSquare(t, cam, { time: 'day', crowd: 0.6, look: 'up', coins: 0.5 }) + S.g(w, K.E.camTf(cam, 1)));
  return o;
}
// 3. "Ten MILLION!" close: the gold chain + shades drop on
function botMillion(t) {
  const c = camPath(t, [[C.million, { cx: 820, cy: 640, z: 1.55, fy: 0.42 }], [C.mansion, { cx: 820, cy: 620, z: 1.75, fy: 0.42 }]], ease.out);
  const cam = cam1920(c);
  const kc = seg(t, tMil - 0.05, tMil + 0.35), ks = seg(t, tMil + 0.3, tMil + 0.65);
  const pose = { x: 820, y: 980, turn: 0.1, ...NV, face: RICH, props: [{ svg: E.goldChain(kc, t), layer: 'mid' }, { svg: E.shades(ks), layer: 'top' }], ...boing(t, tMil, 0.12) };
  let w = chase(t, pose, { energy: 1.4 });
  w += B.coinRain({ t, density: 0.5, rect: [300, -200, 1300, 1300], r: 26, seed: 8 });
  let o = panelWrap(BOT, c, ST.townSquare(t, cam, { time: 'day', crowd: 0.6, look: 'up', coins: 0.5 }) + S.g(w, K.E.camTf(cam, 1)));
  o += flashRect(t, tMil, RB, 0.14, 0.6);
  return o;
}
// 4. the MANSION (SOLD!) → a river of gold from the dragon's jaws → only the flag is left
const MAN = { x: 960, y: 1000, s: 0.55 };
const POUR_PATH = pathFrom([[2600, -1100], [2000, -1000], [1300, -900], [700, -700], [250, -300], [0, 0]]);
function mansionSet(t) {
  let g = S.rect(-1200, -800, 4400, 1200, 0, { fill: '#7FD2FF' }) + S.rect(-1200, 200, 4400, 300, 0, { fill: '#A9E4FF' });
  g += S.ellipse(400, 700, 900, 260, ol('#7ACB5A', 6)) + S.ellipse(1600, 720, 1000, 280, ol('#62B84A', 6));
  g += S.rect(-1200, 760, 4400, 1200, 0, { fill: '#6CC24A' }) + S.path('M-1200 760 H3200', ln(6));
  g += S.path('M800 1000 L720 1600 L1200 1600 L1120 1000 Z', { fill: '#E8D9B8' });
  for (let x = -600; x < 2600; x += 60) if (x < 560 || x > 1360) g += S.rect(x, 860, 14, 120, 4, ol('#FFC93C', 4));
  g += S.rect(-600, 890, 1160, 14, 4, ol('#FFC93C', 4)) + S.rect(1360, 890, 1240, 14, 4, ol('#FFC93C', 4));
  g += E.mansion({ x: MAN.x, y: MAN.y, s: MAN.s, t });
  return g;
}
function botMansion(t) {
  const burying = t > C.bury;
  const c = burying ? camPath(t, [[C.bury, { cx: 1000, cy: 640, z: 0.78, fy: 0.44 }], [C.under, { cx: 1000, cy: 560, z: 0.74, fy: 0.44 }], [C.stuck, { cx: 990, cy: 520, z: 0.8, fy: 0.44 }]])
    : camPath(t, [[C.mansion, { cx: 980, cy: 690, z: 0.86, fy: 0.42 }], [tMansion, { cx: 1000, cy: 690, z: 0.95, fy: 0.42 }], [C.bury, { cx: 1000, cy: 680, z: 0.9, fy: 0.42 }]]);
  const sh = shakeOf(t, [[tMansion, 0.35, 12], [tPour, 0.5, 10], [tCoins6, 0.6, 14]]);
  c.sx = sh.sx; c.sy = sh.sy;
  const cam = cam1920(c);
  const lv = burying ? lerp(1070, 475, ease.inOut(seg(t, tPour + 0.3, tCoins6 + 0.2))) : 1200;
  let w = mansionSet(t);
  const sold = E.soldSign({ x: 1300, y: 1060, s: 0.9, t, k: seg(t, tMansion - 0.05, tMansion + 0.3) });
  if (!burying) {
    const u = (t - C.mansion) / 3.3;
    const dxy = { x: lerp(1900, 100, u), y: 380 + 40 * Math.sin(u * 5) };
    w += BR.spaghettone({ x: dxy.x, y: dxy.y, s: 0.11, t, pose: 'fly', face: 'happy', wingScale: 2 });
    w += B.coinFountain({ x: dxy.x - 120, y: dxy.y + 40, t, n: 18, power: 200, spread: 0.6, r: 20, floorY: 1000, seed: 6 });
  } else {
    // it swoops in from the right and hangs over the roof, jaws wide, pouring
    const e = ease.out(seg(t, C.bury, C.bury + 0.9));
    const ds = 0.17, dx = 1150 + lerp(700, 0, e), dy = 470 - lerp(200, 0, e);
    const spine = noodle(POUR_PATH, 0, POUR_PATH.len, t, { amp: 90, lam: 1300 });
    w += dragonAt(spine, dx, dy, ds, t, { face: 'roar', jaw: 1, wingScale: 1.8 });
    const m = mouthOf(spine, dx, dy, ds, 240);
    if (t > tPour) {
      const fall = seg(t, tPour, tPour + 0.35);
      const yEnd = lerp(m.y, Math.max(lv - 20, m.y + 60), fall);
      w += B.coinRiver({ path: [{ x: m.x, y: m.y }, { x: m.x - 40, y: lerp(m.y, yEnd, 0.5) }, { x: m.x - 50, y: yEnd }], width: 110, t, flow: 700, s: 0.8, seed: 3 });
      w += B.coinFountain({ x: m.x - 50, y: yEnd, t, n: 26, power: 700, spread: 0.9, r: 20, floorY: yEnd + 220, seed: 12 });
    }
  }
  // Chase: SOLD! pose → swept up by the coins
  const sweep = burying ? seg(t, tPour + 0.6, tUnder) : 0;
  const pose = { x: lerp(560, 740, sweep), y: burying ? Math.min(1040, lv + 330) : 1040, turn: 0.3, face: burying ? (t > tUnder ? { name: 'scared', fx: ['sweat'] } : { name: 'shocked', eyes: { look: [0.6, -1] } }) : RICH, props: withChain(t, [{ svg: E.shades(1), layer: 'top' }]) };
  if (!burying && t > tMansion - 0.2) Object.assign(pose, { armR: 100, bendR: 0, armL: 160, bendL: -40 });
  if (burying) Object.assign(pose, { armL: 150 + 25 * Math.sin(t * 11), armR: 150 - 25 * Math.sin(t * 11), bendL: 0, bendR: 0, rot: 8 * Math.sin(t * 5) });
  if (!burying) w += sold;
  w += chase(t, pose, { arms: !burying && t < tMansion - 0.2, energy: 1.3 });
  if (burying) w += sold + B.coinFlood({ level: lv, t, rect: [-800, 0, 3500, 2200], flow: 60, seed: 2 });
  else w += B.coinPile({ x: 1700, y: 1070, w: 420, h: 90 + 50 * seg(t, C.mansion, C.bury), t, seed: 4 }) + B.coinPile({ x: 250, y: 1080, w: 360, h: 70, t, seed: 5 });
  w += B.coinRain({ t, density: burying ? 0.3 : 0.25, rect: [200, -300, 1600, 1500], r: 24, seed: 21 });
  let o = panelWrap(BOT, c, S.g(w, K.E.camTf(cam, 1)));
  if (!burying) o += whip(t, C.mansion, RB, -1);
  else o += flashRect(t, C.bury, RB, 0.12, 0.7);
  return o;
}
// 5. "Bro. I can't find my house." — chest-deep in the coin mountain, the mansion's flag beside him
const flagTip = (t, x, y, s = 1) => S.g(S.path('M0 0 V-180', ln(8)) + S.path(`M0 -180 L${f(90 + 8 * Math.sin(t * 6))} -158 L0 -134 Z`, ol('#2FBF4F', 5)) + K.T('$', 34, -146, 32, '#FFFFFF') + S.path('M-50 0 Q0 -70 50 0 Z', ol('#FFC93C', 6)), tf(x, y, s));
function botStuck(t) {
  const c = camPath(t, [[C.stuck, { cx: 960, cy: 620, z: 1.45, fy: 0.44 }], [C.town, { cx: 960, cy: 640, z: 1.6, fy: 0.44 }]], ease.out);
  const cam = cam1920(c);
  let w = S.rect(-1200, -800, 4400, 1300, 0, { fill: '#7FD2FF' }) + S.rect(-1200, 300, 4400, 300, 0, { fill: '#A9E4FF' });
  w += B.coinPile({ x: 960, y: 1400, w: 2600, h: 820, t, seed: 3, back: true });
  w += flagTip(t, 1250, 650, 0.9);
  const look = Math.sin(t * 2.2);
  const pose = { x: 900, y: 1000, turn: look * 0.5, ...NV, armL: 120 + 10 * Math.sin(t * 3), armR: 60, bendR: 80, face: { name: 'confused', eyes: { look: [look, -0.2] }, fx: ['question'] }, props: withChain(t) };
  w += chase(t, pose, { arms: false });
  w += B.coinPile({ x: 900, y: 1170, w: 1500, h: 420, t, seed: 9, slide: 0.6 });
  w += B.coinRain({ t, density: 0.3, rect: [400, -300, 1100, 1400], r: 26, seed: 31 });
  return panelWrap(BOT, c, S.g(w, K.E.camTf(cam, 1)));
}
// 6. the whole town rich: the street a river of gold, coin rain, neighbours shovelling coins into sacks — "So EVERYBODY got rich."
const NB = [{ i: 3, x: 1200, dig: true }, { i: 7, x: 1560, dig: false }, { i: 15, x: 2120, dig: true }, { i: 10, x: 2420, dig: false }];
function neighbour(t, n) {
  const cheer = t > tEvery - 0.1;
  const jump = cheer ? Math.abs(Math.sin((t - tEvery) * 6 + n.i)) * 60 * seg(t, tEvery - 0.1, tEvery + 0.1) : 0;
  const y = 1000;
  let g = '';
  if (cheer) {
    g += CAST.draw.adult(n.i, { x: n.x, y, s: HS, lift: jump, armL: 165, armR: 165, face: RICH });
    g += E.sack({ x: n.x, y: y - 470 - jump, s: 0.5, rot: Math.sin(t * 6 + n.i) * 10, open: 1 });
  } else if (n.dig) {
    const ph = Math.sin(t * 5 + n.i);
    g += E.sack({ x: n.x + 170, y: y + 6, s: 0.55, fill: 0.5 + 0.5 * seg(t, C.town, tEvery), open: 1 });
    g += CAST.draw.adult(n.i, { x: n.x, y, s: HS, turn: 0.5, armL: 40 + 20 * ph, armR: 60 + 30 * ph, bendL: -30, bendR: -60, lean: 6 + 6 * ph, face: 'joy' });
    g += X.shovel({ x: n.x + 70 + 30 * ph, y: y + 10 - 40 * Math.max(0, ph), s: 0.5, rot: -30 + 25 * ph, coins: ph > 0 ? 1 : 0.2 });
    if (ph > 0.6) g += B.coin(n.x + 160, y - 120 - 40 * ph, 14, t * 10);
  } else {
    g += CAST.draw.adult(n.i, { x: n.x, y, s: HS, turn: -0.3, armR: 140 + 20 * Math.sin(t * 7 + n.i), armL: 20, face: RICH });
    g += E.sack({ x: n.x - 150, y: y + 6, s: 0.55, open: 1 });
  }
  return g;
}
function botTown(t) {
  const c = camPath(t, [[C.town, { cx: 1620, cy: 640, z: 0.72, fy: 0.46 }], [tEvery - 0.3, { cx: 1760, cy: 680, z: 0.82, fy: 0.46 }], [C.drag, { cx: 1800, cy: 700, z: 0.86, fy: 0.46 }]]);
  const sh = shakeOf(t, [[tEvery, 0.4, 10]]);
  c.sx = sh.sx; c.sy = sh.sy;
  const cam = cam1920(c);
  let after = '';
  for (const n of NB) after += neighbour(t, n);
  const jumpC = t > tEvery - 0.1 ? Math.abs(Math.sin((t - tEvery) * 6)) * 70 : 0;
  after += chase(t, { x: 1840, y: 1010, lift: jumpC, armL: 160, armR: 160, face: RICH, props: withChain(t) }, { arms: false });
  after += E.sack({ x: 1840, y: 1010 - 480 - jumpC, s: 0.55, open: 1, rot: Math.sin(t * 7) * 8 });
  after += B.coinRain({ t, density: 0.35, rect: [c.cx - 900, c.cy - 900, 1800, 1600], r: 24, seed: 17 });
  const u = (t - C.town) / 5;
  after += BR.spaghettone({ x: lerp(2800, 800, u), y: 420 + 40 * Math.sin(u * 6), s: 0.09, t, pose: 'fly', face: 'happy', wingScale: 2 });
  let o = panelWrap(BOT, c, ST.street.compose(t, cam, { time: 'day', coins: 1, flow: 200, chaos: 0, van: false, fg: false }, { after }));
  o += flashRect(t, C.town, RB, 0.12, 0.6);
  const kb = pop(t, tEvery - 0.05, 0.3);
  if (kb > 0) o += S.g(B.chunky('EVERYBODY', 0, 0, 96, 'url(#bkTxtGold)') + B.chunky('GOT RICH!', 0, 90, 84, '#FFFFFF'), tf(540, SEAM + 260, kb * (1 + 0.04 * Math.sin(t * 10)), -5));
  return o;
}
// 7. Chase drags his sack to Mo's Mart (wading through coins)
function botDrag(t) {
  const hx = 3300 + (t - C.drag) * 200;
  const c = { cx: hx + 60, cy: 700, z: 1.0, fy: 0.46 };
  const cam = cam1920(c);
  const ph = (t - C.drag) * 7;
  const pose = { x: hx, y: 1000, view: 'side', flip: true, ...AC.walk(ph), armL: -40, bendL: 10, face: RICH, lean: 10 };
  let after = E.sack({ x: hx - 190, y: 1010, s: 0.6, rot: -10 + 4 * Math.sin(ph), open: 1 });
  const hp = hand('chase', pose, -1);
  after += S.path(`M${f(hp[0])} ${f(hp[1])} Q${f(hx - 120)} ${f(hp[1] + 40)} ${f(hx - 190)} ${f(1010 - 135)}`, ln(6, '#7A3E1A'));
  after += chase(t, pose, { arms: false });
  after += B.coinRain({ t, density: 0.5, rect: [hx - 900, -100, 1800, 1300], r: 24, seed: 41 });
  let o = panelWrap(BOT, c, ST.street.compose(t, cam, { time: 'day', coins: 0.66, chaos: 0.3, van: false, fg: false }, { after }));
  o += whip(t, C.drag, RB, 1);
  return o;
}
// 8. Mo's Mart (bottom): the tag spins to $1,000,000; "ONE MILLION?!"; the giant sack; ONE candy bar
function botShop(t) {
  const shock = t > C.shock && t < C.runOut;
  const sackPhase = t > C.sack;
  const tq = t > C.time && t < C.score ? C.time + 0.1 : t;
  let c;
  if (shock) c = camPath(t, [[C.shock, { cx: CUST.x + 20, cy: 640, z: 2.0, fy: 0.42 }], [C.runOut, { cx: CUST.x + 20, cy: 620, z: 2.25, fy: 0.42 }]], ease.out);
  else if (sackPhase) c = camPath(t, [[C.sack, { cx: 560, cy: 640, z: 0.86, fy: 0.44 }], [tBuys, { cx: 960, cy: 620, z: 0.92, fy: 0.44 }], [tCandyBar + 0.4, { cx: 880, cy: 640, z: 1.2, fy: 0.44 }], [C.time, { cx: 880, cy: 650, z: 1.3, fy: 0.44 }]]);
  else if (t < C.runOut) c = camPath(t, [[C.shop, { cx: 940, cy: 640, z: 0.88, fy: 0.44 }], [A[10].a, { cx: 960, cy: 560, z: 0.95, fy: 0.44 }], [tFlip3, { cx: 960, cy: 470, z: 1.15, fy: 0.44 }], [C.shock, { cx: 960, cy: 460, z: 1.2, fy: 0.44 }]]);
  else c = { cx: 900, cy: 640, z: 0.86, fy: 0.44 };
  const sh = shakeOf(t, [[tFlip3, 0.4, 12], [C.shock, 0.5, 18], [tBuys, 0.5, 16]]);
  c.sx = sh.sx; c.sy = sh.sy;
  const cam = cam1920(c);
  let w = E.shopBack(tq, { rich: 1 });
  const kTalk = t >= A[10].a - 0.05 && t <= A[10].b + 0.1;
  const slide = seg(t, tCandyBar - 0.2, tCandyBar + 0.3);
  w += keeper(tq, { talk: kTalk, rich: true, face: 'deadpan', pose: { armL: slide > 0 && slide < 1 ? 75 : 14, armR: 14, turn: -0.2 } });
  // coins heaped on the counter
  w += E.shopCounter(tq, { regText: t > tFlip3 ? '$1M' : '$1.50' });
  w += B.coinPile({ x: 1500, y: SHOP.counterTop - 24, w: 320, h: 80, t: tq, seed: 13 });
  // the tag: $1.50 → $15 → $1,500 → $1,000,000
  const seq = [[0, '$1.50'], [tFlip1, '$15'], [tFlip2, '$1,500'], [tFlip3, '$1,000,000']];
  let cur = 0;
  for (let i = 1; i < seq.length; i++) if (t >= seq[i][0]) cur = i;
  const fl = cur > 0 ? seg(t, seq[cur][0], seq[cur][0] + 0.3) : 1;
  w += E.priceTag({ x: SHOP.tag.x, y: SHOP.tag.y, s: 0.9 * (1 + (cur === 3 ? 0.15 * bump(t, tFlip3, tFlip3 + 0.5) : 0)), t: tq, text: seq[cur][1], from: cur > 0 ? seq[cur - 1][1] : null, flip: fl, swing: cur > 0 ? 12 * Math.exp(-(t - seq[cur][0]) * 4) * Math.sin((t - seq[cur][0]) * 14) : 0 });
  let after = '';
  let pose;
  if (!sackPhase && t < C.runOut) {
    const sk = shock || t > tFlip3 + 0.2;
    pose = { x: CUST.x, y: CUST.y, turn: 0.5, ...(shock ? NV : {}), face: sk ? { name: 'shocked', fx: shock ? ['exclaim', 'sweat'] : ['sweat'] } : RICH, props: withChain(tq), ...(shock ? boing(t, C.shock + 0.08, 0.2) : {}) };
    if (shock) Object.assign(pose, { armL: 150, armR: 150, bendL: -60, bendR: -60 });
    after += E.sack({ x: 900, y: SHOP.counterTop - 20, s: 0.42, open: 1 });
  } else if (!sackPhase) {
    // runs out (whip)
    pose = { x: lerp(CUST.x, -300, seg(t, C.runOut, C.runOut + 0.7)), y: CUST.y, view: 'side', ...AC.run((t - C.runOut) * 14), face: 'determined', props: withChain(tq) };
  } else {
    // drags a GIANT sack in, heaves it onto the counter, gets ONE candy bar
    const inK = seg(t, C.sack, tBuys - 0.45);
    const hx = lerp(330, 600, inK);
    const heave = seg(t, tBuys - 0.45, tBuys);
    const done = t > tBuys;
    pose = done ? { x: 600, y: CUST.y, turn: 0.45, face: t > tCandyBar + 0.3 ? { name: 'sad', eyes: { look: [0.5, 0.6] } } : { name: 'amazed' }, armR: t > tCandyBar + 0.3 ? 70 : 30, bendR: t > tCandyBar + 0.3 ? -60 : 0, props: withChain(tq) }
      : { x: hx, y: CUST.y, view: 'side', flip: true, ...AC.walk((t - C.sack) * 5), armL: -50 - 60 * heave, bendL: 0, lean: -12 + 30 * heave, face: { name: 'determined', fx: ['sweat'] }, props: withChain(tq) };
    if (!done) {
      const sx = hx - 250 + 510 * ease.inOut(heave), sy = lerp(1050, SHOP.counterTop - 10, ease.inOut(heave));
      after += E.sack({ x: sx, y: sy, s: 1.35, rot: -8 + 14 * heave, label: '$1M', open: 1 });
    } else {
      const ag = t - tBuys;
      w += B.coinPile({ x: 1150, y: SHOP.counterTop - 20, w: 720, h: 300 * ease.out(seg(ag, 0, 0.6)), t: tq, seed: 15, slide: 1 });
      after += B.coinBurst({ x: 1100, y: SHOP.counterTop - 120, age: ag, n: 50, r: 24, floorY: 1080, seed: 6 });
      after += E.sack({ x: 980, y: SHOP.counterTop - 10, s: 1.1, fill: 0.3, label: '', rot: 10 });
    }
  }
  after = chase(tq, pose, { arms: !shock && !sackPhase && t < C.runOut && !(t > tFlip3 + 0.2), energy: 1.3 }) + after;
  if (sackPhase && t > tCandyBar - 0.2) {
    const hp = hand('chase', pose, 1);
    const sl = ease.inOut(slide);
    after += E.candyBar({ x: lerp(1150, hp[0] + 10, sl), y: lerp(SHOP.counterTop - 330, hp[1] - 20, sl) - Math.sin(sl * Math.PI) * 60, s: 0.42, rot: lerp(0, -20, sl) });
    if (t > tCandyBar + 0.4) after += S.g(B.jelly(-70, -28, 140, 56, 22, '#FFFFFF', { lip: 5, line: 5, shadow: false }) + K.T('x1', 0, 18, 46, '#FF3B4E', E.stroked(5)), tf(hp[0] + 50, hp[1] - 130, pop(t, tCandyBar + 0.4, 0.3), -8));
  }
  w += after;
  w += B.coinRain({ t: tq, density: 0.15, rect: [0, -300, 1920, 1400], r: 20, seed: 51 });
  let o = panelWrap(BOT, c, S.g(w, K.E.camTf(cam, 1)));
  if (shock) o += zoomLines(540, SEAM + 360, 1 - seg(t, C.shock + 0.6, C.runOut), t, '#FFFFFF', 22, 330, 900);
  o += flashRect(t, C.shock, RB, 0.12, 0.7);
  o += whip(t, C.runOut, RB, -1);
  if (sackPhase) o += whip(t, C.sack, RB, 1);
  return o;
}
// 9. the scoreboard: Chase sitting deep in the coins on top of his buried mansion, with ONE candy bar
function botScore(t) {
  const c = { cx: 960, cy: 620, z: 1.0, fy: 0.5 };
  const cam = cam1920(c);
  let w = S.rect(-1200, -800, 4400, 1300, 0, { fill: '#FFB86B' }) + S.rect(-1200, 200, 4400, 400, 0, { fill: '#FFD49A' });
  // the dragon still loops lazily overhead
  const u = mod((t - C.score) / 7, 1);
  w += BR.spaghettone({ x: lerp(2000, -200, u), y: 300 + 30 * Math.sin(t * 1.5), s: 0.09, t, pose: 'fly', face: 'sleepy', wingScale: 2 });
  w += B.coinRain({ t, density: 0.12, rect: [300, -300, 1300, 1300], r: 22, seed: 61 });
  w += B.coinPile({ x: 960, y: 1500, w: 2800, h: 900, t, seed: 3, back: true });
  w += flagTip(t, 1380, 720, 1.1);
  w += S.g(S.rect(-170, -40, 340, 80, 10, ol('#FF3B4E', 7)) + K.T('SOLD!', 0, 26, 70, '#FFFFFF', E.stroked(10)), tf(540, 740, 0.8, -18));
  const climbing = t > C.slice - 0.15 && t < tNo + 0.5;
  if (!climbing) {
    const back = t > tNo ? seg(t, tNo + 0.5, tNo + 0.9) : 1;
    const pose = { x: 960, y: 1017 + 260 * (1 - back), turn: 0.1, armR: 60, bendR: -80, armL: 14, face: t > tNo ? { name: 'sad', fx: ['tears'] } : { name: 'sad', eyes: { look: [0.3, 0.5] } }, props: withChain(t) };
    w += chase(t, pose, { arms: false, energy: 0.4 });
    const hp = hand('chase', pose, 1);
    w += E.candyBar({ x: hp[0], y: hp[1] - 20, s: 0.42, rot: -20 });
  }
  w += B.coinPile({ x: 960, y: 1250, w: 1900, h: 420, t, seed: 19 });
  return panelWrap(BOT, c, S.g(w, K.E.camTf(cam, 1)));
}
// Chase climbs up out of his half and hangs on the seam like a ledge, chin on it, peeking at the pizza (frame space)
function slicerPose(t) {
  const up = ease.outBack(seg(t, C.slice - 0.15, C.slice + 0.35));
  const down = ease.in(seg(t, tNo - 0.02, tNo + 0.4));
  const hang = t > C.slice + 0.2 && t < tNo;
  const kick = hang ? Math.sin(t * 9) : 0;
  const grip = up > 0.85 && down < 0.05;
  return {
    x: 790, y: SEAM + lerp(820, 345, up) + down * 640, s: 0.6, turn: -0.2,
    armL: grip ? 90 : 165, bendL: grip ? 40 : 0, armR: grip ? 90 : 165, bendR: grip ? 40 : 0,
    legL: 14 * kick, legR: -14 * kick, kneeL: 10 + 10 * Math.max(0, kick), kneeR: 10 + 10 * Math.max(0, -kick),
    face: t > tNo - 0.05 ? { name: 'shocked', fx: ['sweat'] } : { name: 'cute', eyes: { look: [-0.6, -1] } }, props: withChain(t), ...NV,
  };
}
function slicer(t, part) {
  if (!(t > C.slice - 0.15 && t < tNo + 0.45)) return '';
  const pose = slicerPose(t);
  if (part === 'body') return chase(t, pose, { arms: false, energy: 0.5 });
  // the hands gripping the ledge, over the seam band
  if (pose.armL !== 90) return '';
  const hl = CAST.handPos('chase', pose, -1), hr = CAST.handPos('chase', pose, 1);
  return S.rect(hl[0] - 26, SEAM - 22, 52, 40, 14, ol('#F2C29A', 6)) + S.rect(hr[0] - 26, SEAM - 22, 52, 40, 14, ol('#F2C29A', 6));
}

// ================================================================= TIME! (the timer explodes over the seam)
function timeBoom(t) {
  if (t < T_B - 0.05 || t > C.score + 0.3) return '';
  const age = t - T_B;
  let o = S.rect(0, 0, FW, FH, 0, { fill: '#0B0618', opacity: f(0.45 * seg(t, T_B, T_B + 0.2) * (1 - seg(t, C.score - 0.2, C.score + 0.2))) });
  o += raysAt(540, SEAM, 1500, 20, t * 30, '#FFE14D', 0.3 * (1 - seg(t, C.score - 0.3, C.score + 0.1)));
  if (age > 0 && age < 0.7) {
    const v = age / 0.7;
    o += S.circle(540, SEAM, 80 + 700 * ease.out(v), { fill: 'none', stroke: '#FFE14D', 'stroke-width': f(40 * (1 - v)), opacity: f(1 - v) });
    o += S.circle(540, SEAM, 60 + 500 * ease.out(v), { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(24 * (1 - v)), opacity: f(1 - v) });
    let d = '';
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.3, r = 120 + 620 * ease.out(v), x = 540 + Math.cos(a) * r, y = SEAM + Math.sin(a) * r * 0.9, s = 26 * (1 - v); d += `M${f(x)} ${f(y - s)}L${f(x + s * 0.7)} ${f(y)}L${f(x)} ${f(y + s)}L${f(x - s * 0.7)} ${f(y)}Z`; }
    o += S.path(d, { fill: '#B04BFF', stroke: LINE, 'stroke-width': 4 });
    o += B.coinBurst({ x: 540, y: SEAM, age, n: 40, r: 26, floorY: 1900, seed: 2, power: 1500, spread: 1.4 });
  }
  const k = pop(t, T_B - 0.02, 0.32) * (1 - seg(t, C.score - 0.15, C.score + 0.1));
  if (k > 0) o += S.g(B.chunky('TIME!', 0, 0, 250, 'url(#bkTxtGold)'), tf(540, SEAM + 80, k * (1 + 0.03 * Math.sin(t * 20)), -6));
  o += flashRect(t, T_B, RALL, 0.18, 0.85);
  return o;
}

// ================================================================= the scoreboard rows
const tile = (svg, x, y, label, kk, w = 170) => (kk > 0 ? S.g(B.jelly(-w / 2, -70, w, 140, 30, '#FFFFFF', { lip: 7, line: 6, glossOp: 0.25 }) + svg + K.TF(label, 0, 108, 30, '#FFFFFF', E.stroked(7)), tf(x, y, ease.outBack(clamp(kk, 0, 1)))) : '');
function scoreTop(t) {
  if (t < C.score || t > C.pick) return '';
  const out = seg(t, C.slice - 0.3, C.slice + 0.05);
  if (out >= 1) return '';
  let g = S.rect(-450, -130, 900, 290, 46, { fill: '#160C2A', opacity: 0.78 }) + S.rect(-450, -130, 900, 290, 46, { fill: 'none', stroke: '#8CFF4A', 'stroke-width': 6 });
  g += S.g(B.chunky('$60', 0, 0, 130, 'url(#bkTxtGreen)'), tf(-310, 48, pop(t, tSixty - 0.05, 0.35)));
  g += S.g(K.T('→', 0, 0, 84, '#FFFFFF', E.stroked(12)), tf(-172, 30, pop(t, tDollars, 0.3)));
  g += tile(E.candyBar({ s: 0.52, rot: -10 }), -50, -10, 'CANDY', seg(t, tDollars, tDollars + 0.3), 140);
  g += tile(X.pizzaSlice({ x: 0, y: 4, s: 0.48, rot: 180 }), 110, -10, 'PIZZA', seg(t, tPizzaW - 0.05, tPizzaW + 0.25), 140);
  g += tile(E.heart(-32, -20, 26) + BR.scatolino({ x: 20, y: 46, s: 0.78, t, pose: 'stand', face: 'love', shadow: false }), 290, -10, 'BEST FRIEND', seg(t, tFriend - 0.1, tFriend + 0.25), 160);
  return S.g(g, tf(540, 190, 1 - 0.2 * out), { opacity: f(1 - out) });
}
function scoreBot(t) {
  if (t < tSixtyM - 0.15 || t > C.pick) return '';
  const out = seg(t, C.slice - 0.3, C.slice + 0.05);
  if (out >= 1) return '';
  const kb = pop(t, tSixtyM - 0.15, 0.3);
  let g = S.rect(-430, -110, 860, 340, 46, { fill: '#160C2A', opacity: 0.78 }) + S.rect(-430, -110, 860, 340, 46, { fill: 'none', stroke: '#FFC93C', 'stroke-width': 6 });
  g += S.g(B.chunky('$60,000,000', 0, 0, 112, 'url(#bkTxtGold)'), tf(0, 30, pop(t, tSixtyM - 0.05, 0.35)));
  g += S.g(K.T('→', 0, 0, 80, '#FFFFFF', E.stroked(11)), tf(-300, 145, pop(t, tOne - 0.2, 0.3)));
  g += tile(E.candyBar({ s: 0.45, rot: -8 }), -110, 110, '1 CANDY BAR', seg(t, tBar - 0.05, tBar + 0.25), 170);
  g += tile(S.g(E.mansion({ s: 0.075, t }) + B.coinPile({ x: 0, y: 10, w: 150, h: 52, t, seed: 4, sparkle: false, top: false }), 'translate(0 26)'), 160, 110, 'HOUSE UNDER COINS', seg(t, tBar + 0.35, tBar + 0.65), 170);
  return S.g(g, tf(540, SEAM + 170, kb * (1 - 0.2 * out)), { opacity: f(1 - out) });
}

// ================================================================= "Which one would YOU pick?" (then the loop)
function pickTop(t, tl) {
  let g = E.heroBackdrop(FW, SEAM, t, true);
  for (let i = 0; i < 3; i++) g += B.cloud(mod(i * 420 + t * 20, FW + 400) - 200, 110 + i * 70, 0.5 + 0.15 * i);
  const k = pop(tl, 0.05, 0.35);
  g += S.g(B.chunky('$1', 0, 0, 200, 'url(#bkTxtGreen)'), tf(540, 200, k, -4)) + S.g(B.chunky('PER SECOND', 0, 0, 52, '#FFFFFF'), tf(540, 272, k, -4));
  g += hero(t, { x: 250, y: 790, s: 0.56, armR: 150 + 20 * Math.sin(t * 8), armL: 14, face: 'joy', ...NV }, { arms: false });
  const sp = { x: 760, y: 680, s: 2.4, t, pose: 'wave', face: 'happy', look: [-0.3, 0] };
  g += BR.scatolino(sp) + B.coinPop({ x: sp.x, y: sp.y - 290, age: mod(tl, PER * 1.2), value: 1, s: 1.4, r: 24 });
  return g;
}
function pickBot(t, tl) {
  let g = E.heroBackdrop(FW, FH - SEAM, t, false);
  g += B.coinRain({ t, density: 0.5, rect: [-40, -60, FW + 80, FH - SEAM + 80], r: 26, seed: 5 });
  const k = pop(tl, 0.05, 0.35);
  g += BR.spaghettone({ x: 770, y: 840, s: 0.16, t, pose: 'sit', face: 'grin', wingScale: 1.5 });
  g += chase(t, { x: 250, y: 840, s: 0.56, armR: 150, armL: 20, face: RICH, props: withChain(t), ...NV }, { arms: false });
  g += S.g(B.chunky('$1,000,000', 0, 0, 140, 'url(#bkTxtGold)'), tf(540, 250, k, -4)) + S.g(B.chunky('PER SECOND', 0, 0, 52, '#FFFFFF'), tf(540, 318, k, -4));
  return S.g(g, `translate(0 ${SEAM})`);
}
function pickOverlay(t) {
  if (t < C.pick || t > C.loop) return '';
  const k = pop(t, C.pick + 0.1, 0.35);
  const kq = bump(t, tYou - 0.05, tYou + 0.4);
  let o = S.g(B.jelly(-280, -80, 560, 160, 70, '#FF5FA8', { lip: 12, line: 8, stripe: true }) + K.T('YOU PICK?', 0, 36, 96, '#FFFFFF', E.stroked(14)), tf(540, SEAM, k * (1 + 0.12 * kq), -3));
  const bob = Math.sin(t * 6) * 10;
  o += S.g(S.path('M0 -40 L46 20 L18 20 L18 60 L-18 60 L-18 20 L-46 20 Z', ol('#8CFF4A', 7)), tf(160, SEAM - 10 - bob, k));
  o += S.g(S.path('M0 40 L46 -20 L18 -20 L18 -60 L-18 -60 L-18 -20 L-46 -20 Z', ol('#FFC93C', 7)), tf(920, SEAM + 10 + bob, k));
  return o;
}

// ================================================================= compose
const clipPanel = (P_, inner) => `<svg x="${P_.x}" y="${P_.y}" width="${P_.w}" height="${P_.h}" overflow="hidden">${S.g(inner, P_.y ? `translate(0 ${-P_.y})` : null)}</svg>`;
function scene(t) {
  t = clamp(t, 0, END - 1e-4);
  let o = '';
  let top, bot;
  const coverT = t < C.worlds || t >= C.loop;
  if (coverT) {
    const hook = t < C.worlds, tl = hook ? t : t - C.loop;
    top = clipPanel(TOP, coverTop(t, tl, hook));
    bot = clipPanel(BOT, coverBot(t, tl, hook));
  } else if (t >= C.pick) {
    const tl = t - C.pick;
    top = clipPanel(TOP, pickTop(t, tl));
    bot = clipPanel(BOT, pickBot(t, tl));
  } else {
    top = t < C.ten ? topPick(t) : t < C.million ? topTen(t) : t < C.town ? topCalm(t) : t < C.shop ? topWalk(t) : t < C.sack ? topShop(t) : topPizza(t);
    bot = t < C.ten ? botPlaza(t) : t < C.million ? botRich(t) : t < C.mansion ? botMillion(t) : t < C.stuck ? botMansion(t) : t < C.town ? botStuck(t) : t < C.drag ? botTown(t) : t < C.shop ? botDrag(t) : t < C.score ? botShop(t) : botScore(t);
  }
  o += top + bot;
  if (!coverT) {
    o += whip(t, C.worlds, RALL, 1, 0.14);
    o += flashRect(t, C.ten, RT, 0.12, 0.6) + flashRect(t, C.ten, RB, 0.12, 0.5);
    o += flashRect(t, C.million, RT, 0.1, 0.4) + flashRect(t, C.stuck, RB, 0.12, 0.6);
    o += flashRect(t, C.shop, RALL, 0.12, 0.6) + flashRect(t, C.score, RALL, 0.16, 0.7);
    o += whip(t, C.pick, RALL, -1, 0.14);
  }
  // the last three seconds: a red pulse round the whole frame on every tick
  if (t > tAt(57) && t < T_B) { const ph = mod(TT(t), 1); o += S.rect(0, 0, FW, FH, 0, { fill: 'none', stroke: '#FF3B4E', 'stroke-width': 40, opacity: f(0.5 * Math.exp(-ph * 4)) }); }
  o += slicer(t, 'body');
  o += E.seamBand(SEAM, t);
  o += slicer(t, 'hands');
  o += scoreTop(t) + scoreBot(t);
  o += hud(t);
  o += timeBoom(t);
  o += pickOverlay(t);
  if (t >= C.loop) o += flashRect(t, C.loop, RALL, 0.22, 0.9);
  return o;
}

// captions sit in the half that talks: top lines just above the HUD, bottom lines low in the bottom half
const SIDE = { '01.0': 'hook', '01.1': 'top', '01.2': 'bot', '01.4': 'top', '01.5': 'bot', '01.6': 'bot', '01.7': 'bot', '01.8': 'bot', '01.9': 'top', '01.10': 'bot', '01.11': 'bot', '01.12': 'bot', '01.14': 'score', '01.15': 'bot', '01.16': 'bot', '01.17': 'bot' };
function captionY(t) {
  const l = V.TL.lines.find((x) => t >= x.speechStart - 0.05 && t <= x.speechEnd) || V.TL.lines.find((x) => t > x.speechEnd && t <= x.speechEnd + 0.3);
  const side = l ? SIDE[l.id] || 'bot' : 'bot';
  if (side === 'hook') return 752;
  if (side === 'top') return 640;
  if (side === 'score') return t < tSixtyM - 0.1 ? 640 : 1540;
  return 1540;
}
const noCaptions = (t) => (t >= A[3].a - 0.1 && t <= A[3].b + 0.3) || (t >= A[13].a - 0.1 && t <= A[13].b + 0.3);
const look = () => ({ grade: null, vignette: 0 });

// the cut list + beats (the sound sheet audio/cues/gen_sc01.js re-uses them)
const BEATS = { T_A, T_B, PER, tScoop, tHeld, tBox, tW, tSpag, tDrag, tCandy, tMil, tMansion, tPour, tUnder, tCoins6, tFind, tEvery, tFifty, tKid,
  tFlip1, tFlip2, tFlip3, tBuys, tCandyBar, tSixty, tDollars, tPizzaW, tFriend, tSixtyM, tOne, tBar, tNo, tYou,
  tosses: [0, 1, 2, 3, 4].map((i) => C.million + 1.2 + i * 2.4), tAt };

module.exports = { scene, look, captionY, noCaptions, DEFS: E.DEFS, CUT: C, BEATS };
