// SC 06 · THE HEISTS (404.56 … 469.98). The rules of the game came with them: a pixel wipe out of the cafeteria onto the house
// (the GAME RULES card), the pink BASE force field slams over it ("Your house was a base now"), the lock sign over the front door:
// LOCKED 0:60 → time-lapse → 0:03 · 0:02 · 0:01 · OPEN! → DING-DONG. Heist #1: "Pizza delivery! For... your Legendary." — the
// smell drifts in, the fridge-rex's hungry eyes rise in the doorway; "Get back here!" — down the street: Chase runs with the
// pizza, the fridge-rex thunders past him and EATS the pizza box out of his hands (burp), the heist fails. Heist #2: the window
// cleaner on a ladder ("Window cleaning!"), the hook drops through the open sash and yanks the pancake penguin out ("And pancake
// fishing.", STOLEN!), Chase reels him in and runs, the hero shakes his fist at the window. Heist #3: the plumber with the
// UPSIDE-DOWN moustache — "Chase. Your mustache is upside down." — he slowly turns it the right way up, beams... SLAM. The
// defence montage bought with coins (cash counter rolling down, BOUGHT! tags): night-vision lasers in the hall, the siren, a
// padlock bigger than the door, the trampoline trap (Chase boinged into the sky); "You stopped sleeping." — red-veined eyes,
// energy cans, 3:59 → 4:00 AM. Night: Dad in pyjamas walks into the bathroom laser grid ("...in the BATHROOM?!"), the hero's
// door cracks open: "Security!". Lulu at the bedroom door with her tea set and Scatolino (tea hat) on her head — "Not now,
// Lulu. I have a base to protect." — she walks away down the hall, Scatolino looks back (hold). "One more thing to protect"
// (padlocks pop over every brainrot) "...and one more thing to lose" (the empty doorway, her little teacup on the floor). The
// news: the light-bulb snail on the power plant — the city's windows go OFF / ON / OFF on the words — and the studio goes dark.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const AC = require('./acting');
const E = require('./s06_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, T, TF, view, actor } = K;
const { L } = K.V;
const { tf, TS, TFS, pop, scl, fade, shakeAll, boing, camAt, toScr, camKeys, whip, smash, flashCol, zoomLines, letterbox, dim, tvSwitch, wash, clipRect } = E;

const A = Array.from({ length: 13 }, (_, i) => L('06.' + i));
const T0 = K.V.scene('SC 06').start, END = K.V.scene('SC 07').start;     // == main.js RANGES for SC 06
const w = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;

// ================================================================= beats (all from the voice)
const tRules = w(0, 'rules'), tGame = w(0, 'game'), tThem = w(0, 'them');
const tBase = w(0, 'base'), tNow = w(0, 'now');
const tLockPop = w(0, 'locked') - 0.05, tSixty = w(0, 'sixty');
const tRoll0 = tSixty + 0.12, tRoll1 = tRoll0 + 0.25, TICK = 0.25;
const tOpen = tRoll1 + 3 * TICK;                         // OPEN! (just before Chase speaks)
const tDing = tOpen + 0.1;
const tFor = w(1, 'For'), tLegend = w(1, 'Legendary');
const tRun0 = A[2].a - 0.1;                              // "Get back here!" chase starts
const tChomp = tRun0 + 1.25;                             // the fridge-rex passes Chase and eats the pizza
const tBurp = tChomp + 0.95;
const tWipe = w(3, 'cleaning'), tAnd3 = w(3, 'And'), tFishing = w(3, 'fishing');
const tSnag = tAnd3 + 0.42, tYank = tFishing - 0.02;
const tSlide = A[3].b + 0.95;                            // Chase slides down the ladder
const tPlumber = w(4, 'plumber'), tYour4 = w(4, 'your'), tLeg4 = w(4, 'Legendary');
const tStache = w(5, 'mustache'), tUpside = w(5, 'upside'), tDown = w(5, 'down');
const tTwist = tDown + 0.05, tTwisted = tTwist + 0.38, tSlam = A[5].b - 0.12;
const tLasers = w(6, 'lasers'), tAlarms = w(6, 'Alarms'), tBigger = w(6, 'bigger'), tLock = w(6, 'lock'), tSleep = w(6, 'sleeping');
const tTramp = w1(6, 'lock') - 0.12;                     // trampoline insert in the pause
const tBoing = tTramp + 0.2;
const tFour = A[6].b + 0.55;                             // 3:59 → 4:00
const tDad0 = A[6].b + 0.85, tTrip = tDad0 + 0.72;       // Dad shuffles in, trips the grid
const tBath = w(7, 'BATHROOM');
const tSec = A[8].a;
const tSca9 = w(9, 'Scatolino');
const tTurn = A[10].b + 1.1, tWalk = tTurn + 0.3;      // Lulu turns away, walks off down the hall
const tProt = [w(11, 'one'), w(11, 'more'), w(11, 'thing'), w(11, 'protect')];
const tLose = w(11, 'lose');
const tOff = w(12, 'off'), tOn = w(12, 'on'), tOff2 = w(12, 'off', 1);
const tDark = A[12].b + 0.55;                            // the studio lights die too

// ================================================================= the cut list
const CUT = {};
CUT.rules = T0;
CUT.house = w(0, 'Your') - 0.15;
CUT.lock = w(0, 'And') - 0.1;
CUT.pizza = tOpen + 0.28;
CUT.legend = tFor - 0.12;
CUT.chase = tRun0;
CUT.window = A[3].a - 0.15;
CUT.fish = tAnd3 - 0.15;
CUT.reel = A[3].b + 0.45;
CUT.plumber = A[4].a - 0.15;
CUT.fix = w(4, 'Here') - 0.12;
CUT.flat = A[5].a - 0.1;
CUT.stache = w(5, 'Your') - 0.1;
CUT.lasers = A[6].a - 0.02;
CUT.alarms = tAlarms - 0.12;
CUT.biglock = w(6, 'A') - 0.1;
CUT.tramp = tTramp;
CUT.sleep = w(6, 'You', 1) - 0.08;
CUT.dad = tDad0;
CUT.security = A[8].a - 0.1;
CUT.lulu = A[9].a - 0.15;
CUT.notnow = A[10].a - 0.1;
CUT.leave = A[10].b + 0.3;
CUT.protect = A[11].a - 0.1;
CUT.lose = w(11, 'And') - 0.1;
CUT.news = A[12].a - 0.25;
CUT.plant = w(12, 'snail') - 0.12;
CUT.city = w(12, 'every') - 0.1;
CUT.on = w(12, 'And') - 0.1;
CUT.off2 = w(12, 'And', 1) - 0.1;
CUT.studio = A[12].b + 0.25;
{
  const ks = Object.keys(CUT);
  for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.2) CUT[ks[i]] = CUT[ks[i - 1]] + 0.2;
}

// ================================================================= shared bits
const DAY = { time: 'day' };
const NV = { volume: false };
const HX = H.SPOTS.houseExterior, FD = H.SPOTS.frontDoor, HW = H.SPOTS.hallway, BD = H.SPOTS.bedroom;
const lockVal = (t) => (t < tRoll0 ? 60 : t < tRoll1 ? lerp(60, 3, ease.inOut(seg(t, tRoll0, tRoll1))) : Math.max(0, 3 - (t - tRoll1) / TICK));
// a brainrot + its money: the $/s counter popping coins on its rhythm
function earn(key, pose, t, o = {}) {
  const a = B.anchor(key, pose, 'card');
  return B.earner({ x: a.x + (o.dx || 0), y: a.y + (o.dy || 0), t, perSec: B.info(key).perSec, t0: o.t0 ?? hash(key.length) * 0.8, s: o.s ?? 0.55, rarity: B.info(key).rarity, short: true, k: o.k ?? 1 });
}
// world composer for the camera sets: set layers + world items (k 1) + screen overlays
function camSet(set, t, cam, o, world = '', over = '') {
  const Ls = set.layers(t, cam, o);
  return Ls.bg + Ls.mid + view(cam, world, 1) + Ls.fg + Ls.light + over;
}
// world composer for the room sets
function room(set, t, cam, o, parts = {}) {
  const Ls = set.layers(t, o);
  return view(cam, Ls.bg, 0.8) + view(cam, Ls.mid + (parts.mid || '') + Ls.front + (parts.front || '') + (Ls.coins || '') + (parts.after || '') + (Ls.fg || '') + Ls.light + (parts.light || ''), 1) + (parts.over || '');
}
// the money HUD during the defence montage: cash rolling DOWN on every purchase
const CASH0 = 4823117;
const BUYS = [[tLasers, 50000], [tAlarms, 80000], [tLock, 250000], [tBoing, 9999]];
function cashHud(t, k = 1) {
  let v = CASH0 + (t - T0) * 2826, bump_ = 0;
  for (const [tb, p] of BUYS) { if (t > tb) v -= p * ease.out(seg(t, tb, tb + 0.35)); bump_ = Math.max(bump_, bump(t, tb, tb + 0.45)); }
  let o = B.cashCounter({ x: 40, y: 92, value: v, t, s: 0.72, k, perSec: 2826, anchor: 'left', bump: bump_ });
  for (const [tb, p] of BUYS) o += B.cashPop({ x: 250, y: 215, age: t - tb, text: '−' + B.money(p), size: 46, rise: 60 }).replace(/#2FBF4F|url\(#bkTxtGreen\)/g, '#FF3B4E');
  return o;
}

// ================================================================= SHOTS
// ---- 1. "The rules of the game came with them." — pixel wipe onto the house; the GAME RULES card; brainrots earning in the yard
function shRules(t) {
  const cam = camKeys(t, [[CUT.rules, camAt(1000, 520, 1.0)], [CUT.house, camAt(1010, 505, 1.12)]], ease.out);
  const fr = { x: 1420, y: 846, s: 0.19, t, face: 'happy' };
  const pk = { x: lerp(560, 700, seg(t, T0, CUT.house)), y: 852, s: 0.19, t, pose: 'waddle', flip: true };
  const sk = { x: 1180 + 70 * Math.sin(t * 1.3), y: 360 + 20 * Math.sin(t * 2.1), s: 0.22, t, flip: Math.cos(t * 1.3) > 0 };
  let wld = BR.frigorifero(fr) + BR.pancakini(pk) + BR.calzino(sk);
  wld += earn('frigorifero', fr, t, { s: 0.42 }) + earn('pancakini', pk, t, { s: 0.36, t0: 0.3 }) + earn('calzino', sk, t, { s: 0.36, t0: 0.6 });
  const lines = [
    { text: 'YOUR HOUSE = A BASE', k: seg(t, tRules + 0.1, tRules + 0.45), col: B.P.pink },
    { text: 'LOCK LASTS 60 SECONDS', k: seg(t, tGame, tGame + 0.35), col: B.P.lime },
    { text: 'OPEN BASE = FREE LOOT', k: seg(t, tThem - 0.1, tThem + 0.25), col: B.P.lemon },
  ];
  const card = E.rulesCard({ x: 1440, y: 290, s: 0.95, t, k: seg(t, T0 + 0.25, T0 + 0.75), lines });
  return camSet(H.houseExterior, t, cam, { time: 'day' }, wld, card) + K.C.pixelWipe(seg(t, T0, T0 + 0.55), 'reveal');
}
// ---- 2. "Your house was a base now." — closer; the pink force field slams over the house + YOUR BASE plate
function baseLabel(x, y, k, t) {
  if (k <= 0) return '';
  const g = B.jelly(-240, -50, 480, 100, 44, B.P.pink, { lip: 12, stripe: true }) + B.chunky('YOUR BASE', 0, 22, 62, '#FFFFFF') + B.moneyChip(0, 92, B.perSecText(2826), { size: 34, t });
  return S.g(g, tf(x, y + 6 * Math.sin(t * 3), ease.outBack(clamp(k, 0, 1))));
}
function shHouse(t) {
  const cam = shakeAll(camKeys(t, [[CUT.house, camAt(990, 440, 1.3)], [CUT.lock, camAt(975, 425, 1.46)]], ease.inOut), t, [[tBase + 0.25, 0.4, 12]]);
  const dk = seg(t, tBase - 0.2, tBase + 0.35);
  const fr = { x: 1420, y: 846, s: 0.19, t, face: dk > 0.6 ? 'shocked' : 'happy' };
  let wld = BR.frigorifero(fr) + earn('frigorifero', fr, t, { s: 0.36 });
  wld += E.forceDome(960, 800, 640, 720, dk, t) + baseLabel(960, 128, seg(t, tNow - 0.1, tNow + 0.3), t);
  let o = camSet(H.houseExterior, t, cam, { time: 'day' }, wld);
  if (dk > 0 && dk < 1) o += S.rect(0, 0, 1920, 1080, 0, { fill: '#FF5FA8', opacity: f(0.22 * Math.sin(dk * Math.PI)) });
  return o + smash(t, tBase + 0.2, 0.12, 0.5);
}
// ---- 3. "And a base only stays locked... for sixty seconds." — the lock sign: 0:60 → time-lapse → 0:03 0:02 0:01 OPEN!
const WIN_L = [262, 360, 276, 312], WIN_R = [1242, 360, 276, 312];          // the porch windows' glass (world)
function shLock(t) {
  const cam = shakeAll(camKeys(t, [[CUT.lock, camAt(890, 600, 1.08)], [tLockPop - 0.15, camAt(890, 560, 1.12)], [tLockPop + 0.5, camAt(890, 300, 1.65)], [tRoll0, camAt(890, 290, 1.75)], [CUT.pizza, camAt(890, 280, 1.95)]], ease.inOut), t, [[tOpen, 0.35, 14]]);
  const v = lockVal(t), open = t >= tOpen;
  // the brainrots peek out of the porch windows (they know)
  const pk = { x: 400, y: 700 - 120 * ease.out(seg(t, CUT.lock + 0.2, CUT.lock + 0.6)), s: 0.5, t, face: 'excited', flip: true };
  const fr = { x: 1470, y: 1400 - 320 * ease.out(seg(t, CUT.lock + 0.5, CUT.lock + 0.9)), s: 0.42, t, face: 'happy', turn: -0.6, shadow: false };
  let wld = clipRect(BR.pancakini(pk), ...WIN_L) + clipRect(BR.frigorifero(fr), ...WIN_R);
  wld += B.lockTimer({ x: FD.lock.x, y: FD.lock.y, s: 0.84, t, value: v, state: open ? 'open' : 'locked', k: seg(t, tLockPop, tLockPop + 0.35), change: open ? seg(t, tOpen, tOpen + 0.5) : 1 });
  let over = '';
  // fast-forward chevrons during the time-lapse
  const ff = seg(t, tRoll0 - 0.05, tRoll0) * (1 - seg(t, tRoll1, tRoll1 + 0.1));
  if (ff > 0) over += S.g(S.path('M-70 -50 L0 0 L-70 50 Z M0 -50 L70 0 L0 50 Z', ol('#FFFFFF', 8)) + TS('×20', 0, 110, 56, '#FFE14D'), tf(1660, 170, ff)) + E.streaks(t, 100, 1000, 14, 3, '#FFFFFF', 0.35 * ff, 3400, -1);
  if (t > tDing) over += K.bang('DING-DONG!', 1450, 820, pop(t, tDing, 0.2), 96, 6, '#FFE14D');
  const lockLight = open ? { lockGlow: 1, lockCol: 'red' } : { lockGlow: seg(t, tLockPop, tLockPop + 0.4), lockCol: 'green' };
  return camSet(H.frontDoor, t, cam, { ...DAY, ...lockLight }, wld, over) + flashCol(t, tOpen, 0.25, '#FF3B4E', 0.35);
}
// ---- 4. "Pizza delivery!" — the door opens: Chase in the pizza disguise, the hero in the doorway; the lock still OPEN!
const DOOR = [770, 244, 240, 650];
const heroDoor = (t, o = {}) => ({ x: 890, y: 880, s: 0.48, t, ...o });
const chaseDoor = (t, o = {}) => ({ x: 1200, y: 905, s: 0.5, t, turn: -0.45, ...o });
function doorBase(t, cam, o) {
  return { lock: B.lockTimer({ x: FD.lock.x, y: FD.lock.y, s: 0.84, t, value: 0, state: 'open' }), set: { ...DAY, door: o.door ?? 0.85, lockGlow: 1, lockCol: 'red' } };
}
function shPizza(t) {
  const cam = camKeys(t, [[CUT.pizza, camAt(1045, 548, 1.2)], [CUT.legend, camAt(1045, 560, 1.32)]], ease.out);
  const door = 0.85 * ease.out(seg(t, CUT.pizza, CUT.pizza + 0.35));
  const db = doorBase(t, cam, { door });
  const hero = heroDoor(t, { face: { name: 'confused', eyes: { look: [0.8, 0] } }, ...boing(t, CUT.pizza + 0.3, 0.1, 0.5) });
  const ch = chaseDoor(t, { disguise: 'pizza', lift: 26 * bump(t, w(1, 'delivery') - 0.1, w(1, 'delivery') + 0.25), face: { name: 'happy', eyes: { type: 'happy' } } });
  const wld = db.lock + clipRect(actor('you', t, hero), ...DOOR) + actor('chase', t, ch, { energy: 1.3 });
  return camSet(H.frontDoor, t, cam, db.set, wld);
}
// ---- 5. "For... your Legendary." — the box opens, the smell drifts in, the fridge-rex's hungry eyes rise behind the hero
function shLegend(t) {
  const cam = camKeys(t, [[CUT.legend, camAt(1040, 560, 1.58)], [tLegend, camAt(1010, 520, 1.72)], [CUT.chase, camAt(1000, 500, 1.8)]], ease.inOut);
  const db = doorBase(t, cam, {});
  const open = ease.out(seg(t, tFor + 0.15, tFor + 0.5));
  const ch = chaseDoor(t, { disguise: 'pizza', open, face: { name: 'sneaky', eyes: { look: [-1, -0.1] } } });
  const up = ease.outBack(seg(t, tLegend - 0.2, tLegend + 0.3));
  const fr = { x: 890, y: lerp(1620, 965, up), s: 0.46, t, face: 'hungry', open: 0.25 + 0.2 * bump(t, tLegend + 0.3, CUT.chase), look: [1, 0.2], shadow: false };
  const hero = heroDoor(t, { face: t > tLegend + 0.15 ? { name: 'shocked', eyes: { look: [0.2, -1] } } : { name: 'deadpan', eyes: { look: [0.8, 0] } } });
  let wld = db.lock + clipRect(BR.frigorifero(fr), ...DOOR) + clipRect(actor('you', t, hero), ...DOOR);
  wld += E.smellLines(1130, 690, t, seg(t, tFor + 0.3, tFor + 0.7), -1, 1);
  // drool + heart eyes moment
  const ch_ = actor('chase', t, ch, { energy: 0.8 });
  const p = toScr(cam, 890, fr.y - 560);
  const over = t > tLegend + 0.2 ? zoomLines(p.x, p.y, 0.55 * (1 - seg(t, tLegend + 0.5, tLegend + 1.1)), t, '#FFFFFF', 18, 300) : '';
  return camSet(H.frontDoor, t, cam, db.set, wld + ch_, over);
}
// ---- 6. "Get back here!" — down the street: the fridge-rex thunders past Chase and EATS the pizza box; burp; heist failed
function streetChase(t) {
  const u = t - tRun0;
  const cX = t < tChomp ? 1000 + 600 * u : 1000 + 600 * (tChomp - tRun0) + 600 * 0.45 * ease.out(seg(t, tChomp, tChomp + 0.45));
  const fStop = tChomp + 0.55;
  const fX = t < tChomp ? 500 + 1000 * u : 500 + 1000 * (tChomp - tRun0) + 1000 * 0.55 * ease.out(seg(t, tChomp, fStop));
  const hX = 120 + 720 * Math.min(u, 1.7) + 200 * ease.out(seg(t, tRun0 + 1.7, tRun0 + 2.2));
  return { cX, fX, hX, fStop };
}
function shChase(t) {
  const { cX, fX, hX, fStop } = streetChase(t);
  const cam = shakeAll(camAt(lerp(900, 1720, ease.inOut(seg(t, CUT.chase, tChomp + 0.4))), 640, 0.8), t, [0, 1, 2, 3, 4, 5].map((i) => [tRun0 + 0.15 + i * 0.27, 0.16, 6]).concat([[tChomp, 0.35, 14]]));
  const running = t < tChomp + 0.35;
  const eat = seg(t, tChomp - 0.35, tChomp + 0.25);
  const ch = running ? { x: cX, y: 995, s: 0.5, t, view: 'side', flip: true, disguise: 'pizza', ...AC.run((t - tRun0) * 13, 1), face: { name: 'happy', eyes: { type: 'happy' } } }
    : { x: cX, y: 995, s: 0.5, t, turn: 0.2, disguise: 'pizza', face: { name: 'deadpan', eyes: { look: [0, 0.6], upper: 0.4 } }, headRot: -6 };
  const noBox = eat > 0.3;
  const chaseSvg = noBox ? E.chaseNoBox(() => actor('chase', t, ch, { arms: false })) : actor('chase', t, ch, { arms: false });
  const turned = t > fStop + 0.15;
  const fr = { x: fX, y: 950, s: 0.5, t, pose: t < fStop ? 'stomp' : 'stand', flip: !turned, eat: t < tChomp + 0.3 ? eat : 0, food: X.pizzaBox({ x: 0, y: 0, s: 1.1 }), face: t > tChomp + 0.3 ? 'satisfied' : 'hungry', burp: seg(t, tBurp, tBurp + 1.0), open: t < tChomp - 0.35 ? 0.35 + 0.2 * Math.sin(t * 9) : undefined };
  const heroRun = t < tRun0 + 1.75;
  const hero = heroRun ? { x: hX, y: 1000, s: 0.5, t, view: 'side', flip: true, ...AC.run((t - tRun0) * 13, 1), armR: 150, bendR: 20, face: 'angry' }
    : { x: hX, y: 1000, s: 0.5, t, turn: 0.4, armR: 150 * bump(t, tBurp + 0.15, tBurp + 0.9), bendR: 60, face: t > tBurp ? { name: 'joy', eyes: { type: 'happy' } } : { name: 'shocked', eyes: { look: [1, 0] } } };
  let after = BR.frigorifero(fr) + chaseSvg + actor('you', t, hero, { arms: false });
  if (t > tChomp - 0.05 && t < tChomp + 0.6) after += K.bang('CHOMP!', fX + 160, 560, pop(t, tChomp - 0.05, 0.18) * (1 - seg(t, tChomp + 0.4, tChomp + 0.6)), 80, -8, '#FFFFFF');
  for (let i = 0; i < 6; i++) { const ts = tRun0 + 0.15 + i * 0.27; if (t > ts && t < ts + 0.45 && ts < fStop) after += K.C.dust(500 + 1000 * (ts - tRun0) - 120, 960, ts, t); }
  let o = ST.street.compose(t, cam, { time: 'day', crowd: 0 }, { after });
  return o + E.streaks(t, 150, 950, 10, 7, '#FFFFFF', 0.25 * (1 - seg(t, tChomp, tChomp + 0.4)), 2600, -1);
}
// ---- 7. "Window cleaning!" — Chase on a ladder at YOUR window, squeegee squeaking, cheesy grin
const LAD = { x: 1240, top: 470, bot: 798 };
const chaseLadder = (t, o = {}) => ({ x: 1238, y: 652, s: 0.2, t, disguise: 'window', turn: -0.55, ...o });
function shWindow(t) {
  const cam = camKeys(t, [[CUT.window, camAt(1175, 520, 2.45)], [CUT.fish, camAt(1165, 510, 2.7)]], ease.inOut);
  const wipe = Math.sin((t - CUT.window) * 9);
  const ch = chaseLadder(t, { fishingRod: false, freeArms: true, armL: 112 + 26 * wipe, bendL: 40 + 12 * wipe, armR: 20, bendR: -30, face: { name: 'happy', eyes: { type: 'happy' } } });
  let wld = E.ladder(LAD.x, LAD.top, LAD.bot, 0.2) + actor('chase', t, ch, { arms: false });
  // shine streaks + sparkles on the glass
  const g = HX.heroWindow;
  const sh = seg(t, tWipe - 0.1, tWipe + 0.5);
  if (sh > 0) wld += S.path(`M${f(g.x - 50)} ${f(g.y + 30)} L${f(g.x - 10)} ${f(g.y - 40)} M${f(g.x - 20)} ${f(g.y + 44)} L${f(g.x + 20)} ${f(g.y - 26)}`, ln(6, '#FFFFFF', 0.8 * sh)) + B.twinkles([[g.x - 40, g.y - 30, 10 * sh, t * 90], [g.x + 30, g.y + 20, 7 * sh, -t * 70]]);
  let over = K.bang('SQUEAK!', 700, 300, pop(t, tWipe, 0.2) * (1 - seg(t, tWipe + 0.7, tWipe + 0.9)), 70, -10, '#BDE8FF');
  return camSet(H.houseExterior, t, cam, { time: 'day', heroWindow: 'lit' }, wld, over);
}
// ---- 8. "And pancake fishing." — inside: the hook drops through the open sash, snags the butter hat — YANK; STOLEN!
const PK_FISH = { x: 1490, y: 556, s: 0.5 };
const WIN_B = BD.window, SASH = { x: 1745, y: 470 };          // the open lower sash (the way out)
function penguinFlight(t) {
  const k = seg(t, tYank, tYank + 0.6);
  if (k < 0.45) { const u = ease.in(k / 0.45); return { x: lerp(PK_FISH.x, SASH.x, u), y: lerp(PK_FISH.y, SASH.y, u) - Math.sin(u * Math.PI) * 120, rot: lerp(0, -120, u), sc: 1, out: false, k }; }
  const u = ease.out((k - 0.45) / 0.55);
  return { x: lerp(SASH.x, 2060, u), y: lerp(SASH.y, 300, u), rot: lerp(-120, -300, u), sc: lerp(1, 0.55, u), out: true, k };
}
function shFish(t) {
  const cam = shakeAll(camKeys(t, [[CUT.fish, camAt(1600, 500, 1.55)], [tYank, camAt(1620, 480, 1.68)], [CUT.reel, camAt(1640, 470, 1.6)]], ease.inOut), t, [[tYank, 0.4, 16]]);
  // the hook: comes in through the open sash, drops, swings to the butter hat, snags it
  const drop = ease.out(seg(t, CUT.fish, CUT.fish + 0.3));
  const reach = ease.inOut(seg(t, CUT.fish + 0.3, tSnag));
  const hatX = PK_FISH.x + 4, hatY = PK_FISH.y - 293 * PK_FISH.s + 6;
  let hx = lerp(SASH.x + 30, hatX, reach) + 18 * Math.sin(t * 5) * (1 - reach), hy = lerp(lerp(400, 500, drop), hatY, reach);
  const fl = penguinFlight(t);
  let pen = '', penOut = '';
  if (t < tYank) {
    const snag = t > tSnag;
    pen = BR.pancakini({ ...PK_FISH, t, face: snag ? 'shocked' : 'happy', look: [0.6, -1] }) + earn('pancakini', { ...PK_FISH, t }, t, { s: 0.6 });
    if (snag) { hx = hatX; hy = hatY + 2 * Math.sin(t * 40); }
  } else {
    const ps = { x: 0, y: 293 * PK_FISH.s, s: PK_FISH.s * fl.sc, t, pose: 'held', face: 'scared' };
    const g = S.g(BR.pancakini(ps), tf(fl.x, fl.y, 1, fl.rot));
    if (fl.out) penOut = clipRect(g, WIN_B.x0 + 14, WIN_B.y0 + 10, WIN_B.x1 - WIN_B.x0 - 28, WIN_B.y1 - WIN_B.y0 - 10); else pen = g;
    hx = fl.x; hy = fl.y;
  }
  const line = fl.out ? '' : E.hookLine(SASH.x + 40, 392, hx, hy, 1.6, 0.05);
  // coins spilling out of him as he goes
  let coins = '';
  if (t > tYank) for (let i = 0; i < 7; i++) { const a = t - tYank - i * 0.05; if (a > 0 && a < 0.9) coins += B.coin(PK_FISH.x + 30 * i - 60 + 260 * a, PK_FISH.y - 60 + 1100 * a * a - 260 * a, 15, t * 8 + i); }
  const Ls = H.bedroom.layers(t, { time: 'day', win: 1, defense: { cans: 0.4, lock: 0, siren: 0, lasers: 0 } });
  let o = view(cam, Ls.bg, 0.8) + view(cam, Ls.mid + penOut + pen + line + coins + Ls.front + Ls.light, 1);
  const sk = seg(t, tYank + 0.05, tYank + 0.4);
  o += B.baseAlarm({ t, k: sk * 0.8 }) + B.stolenBanner({ what: 'pancakini', t, k: sk, x: 900, y: 230, s: 0.8 });
  if (t > tSnag - 0.02 && t < tSnag + 0.5) { const p = toScr(cam, hatX, hatY); o += K.bang('tink!', p.x - 110, p.y - 30, pop(t, tSnag, 0.15), 52, -8, '#FFFFFF'); }
  if (t > tYank) o += K.bang('YOINK!', 1500, 560, pop(t, tYank, 0.18) * (1 - seg(t, tYank + 0.7, tYank + 0.9)), 100, 8, '#FFE14D');
  return o;
}
// ---- 9. (beat) — outside: Chase reels him in on the ladder, slides down, runs off; the hero shakes his fist from the window
function shReel(t) {
  const cam = camKeys(t, [[CUT.reel, camAt(1200, 580, 2.1)], [CUT.plumber, camAt(1320, 620, 1.8)]], ease.inOut);
  const slide = ease.in(seg(t, tSlide, tSlide + 0.25));
  const runU = seg(t, tSlide + 0.25, CUT.plumber);
  const running = t > tSlide + 0.25;
  const ch = running ? { x: lerp(1262, 1700, runU), y: 798, s: 0.2, t, view: 'side', flip: true, disguise: 'window', fishingRod: true, ...AC.run((t - tSlide) * 13, 1), face: { name: 'joy', eyes: { type: 'happy' } } }
    : chaseLadder(t, { y: lerp(652, 798, slide), x: lerp(1238, 1262, slide), fishingRod: true, turn: -0.3, line: 200, face: { name: 'joy', eyes: { type: 'happy' } } });
  const hk = CAST.anchor('chase', ch, 'rodHook');
  const sw = 18 * Math.sin(t * 6);
  const ps = { x: 0, y: 293 * 0.2, s: 0.2, t, pose: 'held', face: 'scared' };
  let wld = E.ladder(LAD.x, LAD.top, LAD.bot, 0.2);
  const g = HX.heroWindow;
  const hero = { x: g.x, y: 650 - 30 * ease.out(seg(t, CUT.reel, CUT.reel + 0.3)), s: 0.2, t, turn: 0.4, armR: 150 + 14 * Math.sin(t * 16), bendR: 40, face: 'angry' };
  wld += clipRect(actor('you', t, hero, { arms: false }), g.x - 66, g.y - 62, 132, 120);
  wld += actor('chase', t, ch, { arms: false });
  wld += S.g(BR.pancakini(ps), tf(hk[0], hk[1], 1, sw)) + B.perSec({ x: hk[0], y: hk[1] - 26, value: 25, t, s: 0.32, rarity: 'rare' });
  let over = B.stolenBanner({ what: 'pancakini', t, k: 1, out: seg(t, CUT.reel + 0.2, CUT.reel + 0.5), x: 960, y: 250, s: 0.82 });
  if (t > tSlide && t < tSlide + 0.5) { const p = toScr(cam, 1262, 780); over += K.bang('ZIIIP!', p.x + 120, p.y - 200, pop(t, tSlide, 0.15), 56, -6, '#FFFFFF'); }
  return camSet(H.houseExterior, t, cam, { time: 'day', heroWindow: 'lit' }, wld, over);
}
// ---- 10. "I'm the plumber." — the door: Chase in overalls + plunger + the moustache; the hero, arms crossed
const CROSS = { armL: 10, armR: 10, bendL: -105, bendR: -105 };
function shPlumber(t) {
  const cam = camKeys(t, [[CUT.plumber, camAt(1040, 600, 1.28)], [CUT.fix, camAt(1050, 590, 1.36)]], ease.out);
  const db = doorBase(t, cam, {});
  const tap = bump(t, tPlumber - 0.05, tPlumber + 0.25);
  const ch = chaseDoor(t, { disguise: 'plumber', lift: 10 * tap, face: { name: 'smug', eyes: { upper: 0.3 } } });
  const hero = heroDoor(t, { ...CROSS, face: { name: 'deadpan', eyes: { upper: 0.5, look: [0.8, 0] } } });
  return camSet(H.frontDoor, t, cam, db.set, db.lock + clipRect(actor('you', t, hero, { arms: false }), ...DOOR) + actor('chase', t, ch, { energy: 0.7 }));
}
// ---- 11. "Here to fix your... Legendary." — push in on Chase: he leans in, eyebrows wiggling
function shFix(t) {
  const cam = camKeys(t, [[CUT.fix, camAt(1195, 470, 2.2)], [tYour4, camAt(1190, 460, 2.4)], [CUT.flat, camAt(1185, 450, 2.75)]], ease.inOut);
  const db = doorBase(t, cam, {});
  const lean = ease.inOut(seg(t, tYour4 - 0.1, tYour4 + 0.4));
  const wig = t > tLeg4 ? 6 * Math.sin((t - tLeg4) * 22) * (1 - seg(t, tLeg4 + 0.6, tLeg4 + 0.9)) : 0;
  const ch = chaseDoor(t, { ...NV, disguise: 'plumber', lean: -6 * lean, headRot: wig, face: { name: 'sneaky', eyes: { look: [-0.9, 0], upper: 0.35 } } });
  return camSet(H.frontDoor, t, cam, db.set, db.lock + clipRect(actor('you', t, heroDoor(t, { ...CROSS, ...NV, face: 'deadpan' }), { arms: false }), ...DOOR) + actor('chase', t, ch, { energy: 0.8 }));
}
// ---- 12. "Chase." — the hero, flat: half-lidded, arms crossed
function shFlat(t) {
  const cam = camKeys(t, [[CUT.flat, camAt(895, 560, 2.3)], [CUT.stache, camAt(895, 555, 2.45)]], ease.inOut);
  const db = doorBase(t, cam, {});
  const hero = heroDoor(t, { ...CROSS, ...NV, face: { name: 'deadpan', eyes: { upper: 0.55, look: [0.9, 0] } } });
  return camSet(H.frontDoor, t, cam, db.set, clipRect(actor('you', t, hero, { arms: false, energy: 0.3 }), ...DOOR) + actor('chase', t, chaseDoor(t, { disguise: 'plumber', ...NV })));
}
// ---- 13. "Your mustache is upside down." — ECU: he looks down at it... slowly turns it the right way up, beams... SLAM!
function shStache(t) {
  const cam = shakeAll(camKeys(t, [[CUT.stache, camAt(1186, 540, 2.9)], [tUpside, camAt(1188, 548, 3.2)], [CUT.lasers, camAt(1188, 548, 3.3)]], ease.inOut), t, [[tSlam, 0.3, 26]]);
  const db = doorBase(t, cam, { door: t > tSlam ? 0 : 0.85 });
  const twist = ease.inOut(seg(t, tTwist, tTwisted));
  const reach = bump(t, tTwist - 0.15, tTwisted + 0.2);
  const look = t > tUpside - 0.05 && t < tTwisted + 0.1 ? [0.05, 1] : [-0.85, 0];
  const happy = t > tTwisted + 0.08;
  const ch = { x: 1200, y: 905, s: 0.5, t, turn: -0.3, ...NV, disguise: 'plumber', freeArms: true, armR: 40, bendR: 70, armL: lerp(12, 155, reach), bendL: lerp(0, 115, reach),
    bodyY: 3 * Math.sin(t * 4), face: happy ? { name: 'joy', eyes: { type: 'happy' } } : t > tUpside ? { name: 'nervous', eyes: { look, pupil: 0.8 }, fx: ['sweat'] } : { name: 'smug', eyes: { look } } };
  if (t > tSlam) { ch.face = { name: 'shocked', eyes: { look: [-0.6, 0] } }; Object.assign(ch, boing(t, tSlam, 0.2, 0.5)); }
  const body = E.chaseNoStache(() => CAST.draw.chase(ch));
  const m = E.stachePos(ch);
  const st = X.fakeMustache({ x: m[0], y: m[1], s: 0.5 * 1.02, upsideDown: false, rot: lerp(180, 0, twist) - 7 });
  let wld = db.lock + body + st;
  // the "?" ring around the moustache on "mustache"
  const rk = seg(t, tStache - 0.05, tStache + 0.3) * (1 - seg(t, tTwist - 0.1, tTwist + 0.1));
  if (rk > 0) wld += S.circle(m[0], m[1], 46 * lerp(1.5, 1, ease.out(rk)), { fill: 'none', stroke: '#FFE14D', 'stroke-width': 4, 'stroke-dasharray': '10 7', opacity: f(rk) }) + S.g(TS('?', 0, 0, 34, '#FFE14D'), tf(m[0] + 52, m[1] - 34, rk));
  if (twist > 0 && twist < 1) wld += S.path(`M${f(m[0] - 60)} ${f(m[1] - 20)} A60 40 0 0 1 ${f(m[0] + 60)} ${f(m[1] - 20)}`, ln(3, '#FFFFFF', 0.8 * Math.sin(twist * Math.PI)));
  if (happy && t < tSlam) wld += B.twinkles([[m[0] - 64, m[1] - 10, 9, t * 100], [m[0] + 70, m[1] - 24, 7, -t * 90]]);
  let over = '';
  if (t > tSlam) over += K.bang('SLAM!', 700, 380, pop(t, tSlam, 0.14), 150, -8, '#FFFFFF') + flashCol(t, tSlam, 0.15, '#FFFFFF', 0.5);
  return camSet(H.frontDoor, t, cam, db.set, wld, over);
}
// ---- 14–17. the defence montage (cash counter rolling down, BOUGHT! tags)
function camLabel(txt, t) {
  return S.g(S.rect(0, 0, 330, 54, 10, { fill: '#000', opacity: 0.55 }) + (Math.floor(t * 2) % 2 ? S.circle(26, 27, 10, { fill: '#FF3B4E' }) : '') + TF(txt, 48, 38, 30, '#BFFFD0', { 'text-anchor': 'start', 'letter-spacing': 2 }), 'translate(1540 40)');
}
function shLasers(t) {
  const cam = camKeys(t, [[CUT.lasers, camAt(1340, 540, 1.3)], [CUT.alarms, camAt(1360, 545, 1.45)]], ease.out);
  const on = seg(t, tLasers - 0.2, tLasers + 0.3);
  const grid = B.laserGrid({ rect: [1210, 330, 330, 560], t, on, col: '#3DFF7A', move: 1, n: 6 });
  let o = room(H.hallway, t, cam, { time: 'night', bathDoor: 0 }, { front: grid });
  o += wash(1, '#1FFF6A', 0.16) + camLabel('CAM 3 · HALL', t);
  o += E.buyTag({ x: 760, y: 820, t, name: 'LASER GRID', price: 50000, k: seg(t, tLasers + 0.05, tLasers + 0.4) });
  return o + cashHud(t) + whip(t, CUT.lasers, 1, 0.1);
}
function shAlarms(t) {
  const cam = camKeys(t, [[CUT.alarms, camAt(1330, 600, 1.45)], [CUT.biglock, camAt(1345, 590, 1.6)]], ease.out);
  const sk = seg(t, tAlarms - 0.1, tAlarms + 0.25);
  const hero = { x: 1150, y: 990, s: 0.5, t, pajamas: true, turn: 0.5, armR: 150, bendR: 30, face: { name: 'excited', eyes: { look: [0.6, -0.6] } } };
  const o = room(H.bedroom, t, cam, { time: 'night', defense: { cans: 0.6, lock: 0, siren: sk, lasers: 1 }, alarm: seg(t, tAlarms + 0.1, tAlarms + 0.3), glow: 1 }, { after: actor('you', t, hero, { arms: false }) });
  return o + B.baseAlarm({ t, k: 0.6 * seg(t, tAlarms + 0.1, tAlarms + 0.3), beams: false }) + E.buyTag({ x: 1480, y: 860, t, name: 'ALARMS', price: 80000, col: B.P.orange, k: seg(t, tAlarms + 0.05, tAlarms + 0.4) }) + cashHud(t) + whip(t, CUT.alarms, -1, 0.1);
}
function shBigLock(t) {
  const cam = shakeAll(camKeys(t, [[CUT.biglock, camAt(890, 520, 1.0)], [tLock, camAt(890, 540, 1.08)], [CUT.tramp, camAt(890, 545, 1.12)]], ease.out), t, [[tLock, 0.4, 22]]);
  const drop = ease.in(seg(t, tBigger - 0.1, tLock));
  const py = lerp(-500, 640, drop);
  const chains = seg(t, tLock + 0.05, tLock + 0.3);
  let wld = B.lockTimer({ x: FD.lock.x, y: FD.lock.y, s: 0.84, t, value: 60, state: 'locked' });
  if (chains > 0) wld += H.chain(770, 300, lerp(770, 1010, chains), lerp(300, 820, chains), undefined, 20) + H.chain(1010, 300, lerp(1010, 770, chains), lerp(300, 820, chains), undefined, 20);
  wld += S.g(B.padlock(0, 0, 1, 0), tf(890, py, 6.2 * (t > tLock ? boing(t, tLock, 0.18, 0.6).sy : 1)));
  if (t > tLock && t < tLock + 0.5) wld += K.C.dust(760, 880, tLock, t) + K.C.dust(1020, 880, tLock + 0.03, t);
  let over = K.bang('CLUNK!', 1380, 300, pop(t, tLock, 0.16), 110, 8, '#FFE14D');
  over += E.buyTag({ x: 1420, y: 800, t, name: 'MEGA LOCK', price: 250000, col: B.P.grapeL, k: seg(t, tLock + 0.05, tLock + 0.4) });
  return camSet(H.frontDoor, t, cam, { time: 'evening', lockGlow: 1, lockCol: 'green' }, wld, over) + cashHud(t) + whip(t, CUT.biglock, 1, 0.1);
}
function shTramp(t) {
  const cam = camAt(1180, 690, 2.3);
  const sneak = { x: lerp(1060, 1150, seg(t, CUT.tramp, tBoing)), y: 820, s: 0.19, t, view: 'side', flip: true, ...AC.walk((t - CUT.tramp) * 10, 0.8), face: 'sneaky' };
  const fly = seg(t, tBoing, tBoing + 0.45);
  let wld = E.trampoline(1180, 828, 0.19, bump(t, tBoing - 0.08, tBoing + 0.1));
  if (t < tBoing) wld += actor('chase', t, sneak);
  else if (fly < 1) wld += S.g(actor('chase', t, { x: 0, y: 0, s: 0.19, t, face: 'scream', armL: 160, armR: 160, legL: 30, legR: -30 }), tf(1180 + 60 * fly, 790 - 700 * ease.out(fly), 1, 200 * fly));
  let over = K.bang('BOING!', 1300, 520, pop(t, tBoing, 0.14), 110, -10, '#FFE14D');
  if (fly > 0.6) over += B.twinkles([[1340, 120, 26 * bump(t, tBoing + 0.3, CUT.sleep), t * 200]]);
  over += E.buyTag({ x: 620, y: 830, t, name: 'TRAMPOLINE TRAP', price: 9999, col: '#2E6BE6', k: seg(t, CUT.tramp + 0.02, CUT.tramp + 0.3) });
  return camSet(H.houseExterior, t, cam, { time: 'night', heroWindow: 'screen' }, wld, over) + cashHud(t) + whip(t, CUT.tramp, -1, 0.08);
}
// ---- 18. "You stopped sleeping." — the hero facing his screens: red-veined eyes, eye bags, energy cans, 3:59 → 4:00 AM
function deskFront(t, o = {}) {
  const top = o.top ?? 860;
  let g = S.rect(-200, top, 2400, 400, 0, ol('#24212E', 8)) + S.rect(-200, top, 2400, 14, 0, { fill: '#2EE6E0', opacity: 0.85 });
  g += S.rect(560, top + 40, 800, 90, 16, ol('#1A1822', 6));
  for (let i = 0; i < 18; i++) g += S.rect(580 + i * 43, top + 54, 36, 26, 5, { fill: B.rainbowAt(i / 18 + t * 0.3), opacity: 0.8 });
  // can pyramids + crushed cans
  const can = (x, y, sc_, oo) => H.energyCan(x, y, sc_, undefined, oo);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) g += can(170 + c * 56 + r * 28, top + 4 - r * 92, 1.7, { col: ['#5DE04A', '#FF5FA8', '#4FC8FF'][(r + c) % 3] });
  for (let i = 0; i < 3; i++) g += can(1660 + i * 70, top + 6, 1.7, { crushed: true, rot: -20 + i * 22, col: '#5DE04A' });
  // clock
  const four = t > (o.tFour ?? Infinity);
  if (o.clock !== false) g += S.rect(1190, top - 120, 220, 110, 16, ol('#1A1822', 6)) + T(four ? '4:00' : '3:59', 1294, top - 40, 70, '#FF3B4E', { 'font-family': 'Fredoka, sans-serif', 'font-weight': 700 }) + TF('AM', 1382, top - 86, 22, '#FF3B4E');
  return g;
}
function shSleep(t) {
  const cam = camKeys(t, [[CUT.sleep, camAt(960, 640, 1.3)], [CUT.dad, camAt(960, 600, 1.85)]], ease.inOut);
  const sip = bump(t, CUT.sleep + 0.9, CUT.sleep + 1.6);
  const crush = seg(t, tFour - 0.05, tFour + 0.1);
  const twitch = Math.sin(t * 50) > 0.6 ? 1 : 0;
  const hero = { x: 960, y: 1060, s: 0.62, t, pajamas: true, ...NV, armR: lerp(20, 140, sip), bendR: lerp(-110, -150, sip), armL: 10, headRot: 2 * Math.sin(t * 30) * twitch,
    face: { name: 'deadpan', eyes: { upper: 0.42 + 0.12 * twitch, look: [0, 0.15], pupil: 0.55 }, mouth: crush > 0.5 ? 'teeth' : 'line', fx: ['eyebags', 'sweat'] } };
  const bg = H.bedroom.layers(t, { time: 'night', defense: 1, glow: 0 });
  const bgCam = camAt(360, 470, 1.25);
  let o = view(bgCam, bg.bg, 0.8) + view(bgCam, bg.mid + bg.front + bg.light, 1) + dim(0.35, '#0A0820');
  let wld = actor('you', t, hero, { arms: false });
  const eye = CAST.toScreen('you', hero, [0, -716]);
  wld += E.veins(eye[0], eye[1], hero.s, 1, t);
  // the can in his hand
  const hp = CAST.handPos('you', hero, 1);
  wld += H.energyCan(hp[0], hp[1] + 30, 2.2 * (1 - 0.3 * crush), undefined, { col: '#5DE04A', crushed: crush > 0.5, rot: lerp(0, -150, sip) });
  wld += S.ellipse(960, 700, 520, 360, { fill: '#2EFFB0', opacity: 0.1 + 0.03 * Math.sin(t * 13) });
  wld += deskFront(t, { tFour });
  o += view(cam, wld, 1);
  if (t > tFour) o += K.bang('crunch', 1250, 760, pop(t, tFour, 0.15) * (1 - seg(t, tFour + 0.5, tFour + 0.7)), 54, 10, '#FFFFFF');
  return o + whip(t, CUT.sleep, 1, 0.08);
}
// ---- 19. "Why is there a laser grid in the BATHROOM?!" — Dad shuffles to the bathroom in his pyjamas... ZAP: stuck in the grid
function dadPose(t) {
  if (t < tTrip) {
    const u = seg(t, tDad0, tTrip);
    return { x: lerp(1000, 1370, u), y: 975, s: 0.5, t, pajamas: true, view: 'side', flip: true, ...AC.walk((t - tDad0) * 7, 0.7), face: { name: 'sleepy', mouth: 'yawn' } };
  }
  const st = HW.laserStuck;
  return { x: st.x, y: st.y, s: st.s, t, pajamas: true, armL: 150, armR: 135, bendL: 30, bendR: -20, legL: 28, kneeL: 30, legR: -6, lean: -4, ...boing(t, tTrip, 0.15, 0.6) };
}
function shDad(t) {
  const cam = shakeAll(camKeys(t, [[CUT.dad, camAt(1120, 600, 1.15)], [tTrip, camAt(1250, 600, 1.25)], [A[7].a + 0.3, camAt(1370, 620, 1.7)], [tBath - 0.05, camAt(1370, 625, 1.85)], [tBath + 0.1, camAt(1370, 600, 2.35)], [CUT.security, camAt(1370, 600, 2.4)]], ease.inOut), t, [[tTrip, 0.35, 16], [tBath, 0.3, 12]]);
  const dad = dadPose(t);
  const stuck = t >= tTrip;
  const al = stuck ? 1 : 0;
  const Ls = H.hallway.layers(t, { time: 'night', lasers: 1, alarm: al });
  const dadSvg = actor('dad', t, stuck ? { ...dad, ...(t > A[7].a + 0.3 ? NV : {}) } : dad, { arms: false, face: stuck ? { name: 'scared', fx: ['sweat'] } : undefined });
  let o = view(cam, Ls.bg + Ls.mid + dadSvg + Ls.front + Ls.fg + Ls.light, 1);
  if (stuck && t < tTrip + 0.45) o += view(cam, B.laserGrid({ rect: [1196, 300, 348, 640], t, on: 1, trip: seg(t, tTrip, tTrip + 0.45), emitters: false, n: 4 }), 1);
  o += B.baseAlarm({ t, k: al * 0.75 });
  if (stuck && t < tTrip + 0.6) o += K.bang('ZAP!', 1500, 300, pop(t, tTrip, 0.14), 110, 8, '#FFFFFF');
  return o + smash(t, tTrip, 0.1, 0.6) + smash(t, tBath + 0.1, 0.08, 0.35);
}
// ---- 20. "Security!" — the hero's door cracks open: red eyes, a fist up; Dad, still stuck, sighs
function shSecurity(t) {
  const cam = camKeys(t, [[CUT.security, camAt(1030, 590, 1.05)], [CUT.lulu, camAt(1020, 590, 1.1)]], ease.out);
  const op = ease.out(seg(t, CUT.security, CUT.security + 0.2)) * (1 - ease.in(seg(t, A[8].b + 0.25, A[8].b + 0.45)));
  const Ls = H.hallway.layers(t, { time: 'night', lasers: 1, alarm: 0.7, heroDoor: 0.4 * op });
  const hd = HW.heroDoor;
  const hero = { x: hd.x0 + 70, y: 800, s: 0.46, t, pajamas: true, turn: 0.6, lean: 8, armR: 150, bendR: 40, armL: 10, face: { name: 'determined', eyes: { upper: 0.38, look: [0.7, 0] }, fx: ['eyebags'] } };
  const heroSvg = op > 0.05 ? clipRect(actor('you', t, hero, { arms: false }), hd.x0, hd.top, 240 * 0.62 * op + 4, 560) : '';
  const sigh = seg(t, A[8].b + 0.4, A[8].b + 0.9);
  const dad = { ...dadPose(t), armL: lerp(150, 120, sigh), armR: lerp(135, 110, sigh), headRot: 6 * sigh, face: { name: 'deadpan', eyes: { upper: 0.5, look: [-0.8, 0] } } };
  let o = view(cam, Ls.bg + Ls.mid + heroSvg + actor('dad', t, dad, { arms: false }) + Ls.front + Ls.fg + Ls.light, 1);
  o += B.baseAlarm({ t, k: 0.45, beams: false });
  if (op > 0.5) { const e = CAST.toScreen('you', hero, [0, -716]); const p = toScr(cam, e[0], e[1]); o += E.veins(p.x, p.y, 0.46 * p.z, 1, t); }
  return o;
}
// ---- 21. "Wanna play tea party with me and Scatolino?" — Lulu in YOUR doorway: tea set, Scatolino (tea hat) on her head
const LULU_D = { x: -225, y: 790, s: 0.46 };
const scaOnHead = (lp, t, o = {}) => BR.scatolino({ x: lp.x - 4 + (o.dx || 0), y: lp.y - 560 * lp.s * (lp.sy || 1) + 14 + (o.dy || 0) - (lp.bodyY || 0) * lp.s * 0.6, s: lp.s, t, pose: 'sit', hat: 'tea', ...o });
function heroChair(t, o = {}) { return actor('you', t, H.seatPose(BD.chair, 1, { t, pajamas: true, ...o })); }
function shLulu(t) {
  const cam = camKeys(t, [[CUT.lulu, camAt(330, 560, 1.3)], [A[9].a + 0.5, camAt(250, 565, 1.36)], [tSca9 - 0.25, camAt(-190, 560, 2.3)], [CUT.notnow, camAt(-200, 548, 2.5)]], ease.inOut);
  const lp = { ...LULU_D, t, teaset: true, ...NV, face: t < A[9].a ? 'cute' : undefined };
  const wave = t > tSca9 - 0.1 && t < tSca9 + 1.0;
  const sca = scaOnHead(lp, t, { pose: wave ? 'wave' : 'sit', face: wave ? 'joy' : 'happy', turn: 0.3, look: [0.6, 0] });
  return room(H.bedroom, t, cam, { time: 'evening', door: 1, defense: 1, chair: 'back', screen: E.cctvGrid(t) }, { mid: heroChair(t), front: actor('lulu', t, lp, { energy: 1.2 }) + sca });
}
// ---- 22. "Not now, Lulu. I have a base to protect." — reverse: the hero glued to the screens, a palm up without looking
function shNotNow(t) {
  const cam = camKeys(t, [[CUT.notnow, camAt(960, 640, 1.3)], [CUT.leave, camAt(960, 610, 1.6)]], ease.inOut);
  const palm = ease.outBack(seg(t, A[10].a - 0.05, A[10].a + 0.3)) * (1 - ease.in(seg(t, A[10].b - 0.1, A[10].b + 0.2)));
  const hero = { x: 960, y: 1060, s: 0.62, t, pajamas: true, ...NV, armL: lerp(10, 80, palm), bendL: lerp(0, 70, palm), armR: 18, bendR: -110,
    face: { name: 'deadpan', eyes: { upper: 0.4, look: [0.05 * Math.sin(t * 20), 0.15], pupil: 0.55 }, fx: ['eyebags'] } };
  const bg = H.bedroom.layers(t, { time: 'evening', defense: 1, glow: 0, lamp: 0 });
  const bgCam = camAt(360, 470, 1.25);
  let o = view(bgCam, bg.bg, 0.8) + view(bgCam, bg.mid + bg.front + bg.light, 1) + dim(0.3, '#0A0820');
  let wld = actor('you', t, hero, { arms: false, energy: 0.3 });
  const eye = CAST.toScreen('you', hero, [0, -716]);
  wld += E.veins(eye[0], eye[1], hero.s, 0.8, t);
  wld += S.ellipse(960, 700, 520, 360, { fill: '#2EFFB0', opacity: 0.09 + 0.03 * Math.sin(t * 13) });
  wld += deskFront(t, { clock: false });
  o += view(cam, wld, 1);
  return o;
}
// ---- 23. (beat) Lulu's face falls; she turns and walks away down the hall — Scatolino on her head looks back at you (hold)
function shLeave(t) {
  const cam = camKeys(t, [[CUT.leave, camAt(-225, 600, 2.1)], [tTurn, camAt(-225, 585, 2.25)], [CUT.protect - 0.1, camAt(-236, 545, 3.6)]], ease.inOut);
  const walkU = seg(t, tWalk, CUT.protect + 0.6);
  const turned = t > tTurn;
  const lp = turned
    ? { x: lerp(-225, -250, walkU), y: lerp(790, 742, walkU), s: lerp(0.46, 0.36, walkU), t, view: 'back', teaset: true, ...NV, ...AC.walkFront((t - tWalk) * 6, 0.6 * (t > tWalk ? 1 : 0)) }
    : { ...LULU_D, t, teaset: true, ...NV, crying: 0.35 * seg(t, CUT.leave, CUT.leave + 0.5), face: { name: 'sad', eyes: { look: [0.8, 0.3] } } };
  const scaFace = turned ? { name: 'sad', eye: { look: [0.25, 0] }, ears: 0.8 } : 'sad';
  const sca = scaOnHead(lp, t, { face: scaFace, turn: turned ? 0.15 : 0.3, talk: false, dy: turned ? -6 : 0 });
  const Ls = H.bedroom.layers(t, { time: 'evening', door: 1, defense: 1, chair: 'back' });
  const doorClip = (svg) => clipRect(svg, -350, 230, 250, 600);
  return view(cam, Ls.bg, 0.8) + view(cam, Ls.mid + Ls.front + doorClip(actor('lulu', t, lp, { arms: false }) + sca) + Ls.light, 1);
}
// ---- 24. "Every new brainrot was one more thing to protect." — wide night room: a new one spawns; padlocks slam on everything
function shProtect(t) {
  const cam = camKeys(t, [[CUT.protect, camAt(900, 560, 1.4)], [CUT.lose, camAt(960, 540, 1.0)]], ease.inOut);
  const sp = ease.outBack(seg(t, A[11].a + 0.15, A[11].a + 0.5));
  const fr = { x: 1660, y: 990, s: 0.5, t, face: 'sleepy', turn: -0.3 };
  const sock = { x: 1745, y: 168, s: 0.5, t, pose: 'hang', bar: false };
  const bedC = BD.bed.sleepers.map((p, i) => ({ x: p.x, y: p.y, s: 0.5, t: t + i * 0.7, seed: i }));
  const crowdK = ['tostapane', 'gommarello', 'cactusko'];
  let mid = '';
  crowdK.forEach((k, i) => { const p = bedC[i]; mid += i === 2 ? (sp > 0.02 ? scl(BR.draw(k, p), p.x, p.y, sp) : '') : BR.draw(k, p); });
  let wld = BR.frigorifero(fr) + H.chain(1500, 520, 1830, 760, undefined, 40) + H.chain(1820, 520, 1500, 800, undefined, 40);
  wld += BR.calzino(sock);
  if (sp > 0 && sp < 1) wld += K.C.burst(bedC[2].x, bedC[2].y - 60, sp, '#FFE14D');
  // padlocks pop on "one · more · thing · protect"
  const targets = [[bedC[0].x, bedC[0].y - 140], [bedC[1].x, bedC[1].y - 140], [bedC[2].x, bedC[2].y - 160], [1660, 380]];
  targets.forEach(([x, y], i) => { const k = seg(t, tProt[i] - 0.05, tProt[i] + 0.25); if (k > 0) wld += S.g(B.padlock(0, 0, 1.1, 0), tf(x, y + 4 * Math.sin(t * 3 + i), ease.outBack(k))); });
  // the money keeps coming
  wld += earn('frigorifero', fr, t, { s: 0.6 }) + earn('calzino', { ...sock, pose: 'fly', y: 420 }, t, { s: 0.5, t0: 0.4 });
  const over = B.nextSpawn({ x: 970, y: 96, sec: Math.max(0, 1 - (t - CUT.protect) * 3), t, s: 0.8, k: 1 - seg(t, A[11].a + 0.9, A[11].a + 1.2) });
  return room(H.bedroom, t, cam, { time: 'night', defense: 1, chair: 'back', screen: E.cctvGrid(t), glow: 1, door: 1 }, { mid: mid + heroChair(t), after: wld, over });
}
// ---- 25. "And one more thing to lose." — the empty doorway; her little teacup left on the floor
function shLose(t) {
  const cam = camKeys(t, [[CUT.lose, camAt(-140, 600, 1.6)], [CUT.news, camAt(-225, 700, 2.9)]], ease.inOut);
  const cup = X.teacup({ x: -225, y: 792, s: 0.46 });
  let o = room(H.bedroom, t, cam, { time: 'night', defense: 1, chair: 'back', door: 1, glow: 1 }, { after: cup });
  o += dim(0.25 * seg(t, CUT.lose, CUT.news), '#0A0820');
  return tvSwitch(o, seg(t, CUT.news - 0.28, CUT.news));
}
// ---- 26–31. the news: the snail on the power plant — OFF / ON / OFF — then the studio goes dark
const SKY = ST.SPOTS.skyline;
function lightsAt(t) {
  if (t < tOff) return 1;
  if (t < tOn) { const r = (t - tOff) * 2800; return (x) => (Math.abs(x - SKY.power.x) < r ? 0 : 1); }
  if (t < tOff2) return 1;
  return 0;
}
function snailOn(t) { return t >= tOff && t < tOn ? 1 : t >= tOff2 ? 1 : 0.06; }
function snail(t, x, y, s, o = {}) {
  const g = snailOn(t);
  const flick = g > 0.5 ? 0.88 + 0.12 * Math.sin(t * 40) : g;
  return BR.lampadina({ x, y, s, t, glow: flick, pool: g > 0.5, face: g > 0.5 ? (t > tOff2 ? 'smug' : 'happy') : 'sleepy', ...o });
}
function headline(t) {
  if (t < tOff) return 'UPDATE: GIANT SNAIL ON THE POWER PLANT';
  if (t < tOn) return 'ALL CITY LIGHTS: OFF';
  if (t < tOff2) return 'LIGHTS: ON';
  return 'LIGHTS: OFF AGAIN';
}
function news(t, inner, o = {}) {
  return B.newsFrame({ t, inner, headline: headline(t), sub: o.sub || 'LIVE: BRIGHTVALE POWER PLANT', k: o.k ?? 1, ...o });
}
function studio(t, o = {}) {
  const an = { x: 760, y: 1060, s: 0.75, t, papers: true, losingIt: o.losing ?? 0.25 };
  return ST.newsStudio.compose(t, { alert: o.alert || 0 }, [actor('anchor', t, an, { face: o.face })], '', null);
}
function shNews(t) {
  const inner = studio(t);
  const cam = camKeys(t, [[CUT.news, camAt(800, 540, 1.0)], [CUT.plant, camAt(780, 520, 1.12)]], ease.out);
  const o = news(t, S.g(inner, K.E.camTf(cam, 1)), { k: seg(t, CUT.news, CUT.news + 0.5), sub: 'CHANNEL 7 · UPDATE' });
  return tvSwitch(o, 1 - seg(t, CUT.news, CUT.news + 0.25));
}
function cityDark(t) { return t < tOff ? 0 : t < tOn ? seg(t, tOff, tOff + 0.5) : t < tOff2 ? 0 : seg(t, tOff2, tOff2 + 0.15); }
function plantShot(t, cam, extra = '') {
  const sp = SKY.power;
  const sn = view(cam, snail(t, sp.x - 10, sp.y + 4, 0.15) + extra, sp.k);
  return ST.skyline.compose(t, cam, { lights: lightsAt(t) }, { back: '' }) + dim(0.42 * cityDark(t), '#05071A') + sn;
}
function shPlant(t) {
  const cam = shakeAll(camKeys(t, [[CUT.plant, { x: 986, y: 60, zoom: 1.35 }], [tOff, { x: 986, y: 80, zoom: 1.5 }], [CUT.city, { x: 986, y: 86, zoom: 1.6 }]], ease.inOut), t, [[tOff, 0.3, 10]]);
  let o = news(t, plantShot(t, cam));
  return o + flashCol(t, tOff, 0.12, '#FFFFFF', 0.4);
}
function shCity(t) {
  const cam = camKeys(t, [[CUT.city, { x: 300, y: -100, zoom: 0.85 }], [CUT.on, { x: 200, y: -110, zoom: 0.9 }]], ease.inOut);
  return news(t, plantShot(t, cam), { sub: 'LIVE: THE WHOLE CITY' });
}
function shOn(t) {
  const cam = camKeys(t, [[CUT.on, ST.SPOTS.townSquare.cams.establish || camAt(960, 330, 0.72)], [CUT.off2, camAt(960, 360, 0.8)]], ease.inOut);
  const lit = t >= tOn ? 1 : 0;
  const inner = ST.townSquare(t, cam, { time: 'night', lights: lit, lamps: lit, crowd: 0.4 });
  return news(t, inner, { sub: 'LIVE: CITY HALL' }) + flashCol(t, tOn, 0.18, '#FFF6C8', 0.6);
}
function shOff2(t) {
  const cam = shakeAll(camKeys(t, [[CUT.off2, { x: 986, y: 86, zoom: 1.7 }], [CUT.studio, { x: 986, y: 96, zoom: 1.85 }]], ease.inOut), t, [[tOff2, 0.3, 10]]);
  return news(t, plantShot(t, cam)) + flashCol(t, tOff2, 0.12, '#FFFFFF', 0.4);
}
function shStudio(t) {
  const lightsOff = t > tDark && !(t > tDark + 0.55 && t < tDark + 0.95);
  const losing = lerp(0.3, 0.85, seg(t, tDark + 0.5, tDark + 0.6));
  let inner = studio(t, { losing, face: { name: 'deadpan', eyes: { look: [0, 0] } } });
  if (lightsOff) inner += S.rect(0, 0, 1920, 1080, 0, { fill: '#05060A', opacity: 0.94 }) + S.g(S.ellipse(-34, 0, 22, 14, { fill: '#FFFFFF' }) + S.ellipse(34, 0, 22, 14, { fill: '#FFFFFF' }) + S.circle(-30, 2, 7, { fill: '#151515' }) + S.circle(30, 2, 7, { fill: '#151515' }), tf(762, 486, 1.3));
  const o = news(t, inner, { sub: 'CHANNEL 7 · STILL LIVE' });
  // the whole picture dies at the very end → black for the next scene's spotlight
  return tvSwitch(o, seg(t, END - 0.45, END - 0.1));
}

// ================================================================= dispatch
const SHOTS = [
  [CUT.rules, shRules], [CUT.house, shHouse], [CUT.lock, shLock], [CUT.pizza, shPizza], [CUT.legend, shLegend], [CUT.chase, shChase],
  [CUT.window, shWindow], [CUT.fish, shFish], [CUT.reel, shReel], [CUT.plumber, shPlumber], [CUT.fix, shFix], [CUT.flat, shFlat], [CUT.stache, shStache],
  [CUT.lasers, shLasers], [CUT.alarms, shAlarms], [CUT.biglock, shBigLock], [CUT.tramp, shTramp], [CUT.sleep, shSleep], [CUT.dad, shDad],
  [CUT.security, shSecurity], [CUT.lulu, shLulu], [CUT.notnow, shNotNow], [CUT.leave, shLeave], [CUT.protect, shProtect], [CUT.lose, shLose],
  [CUT.news, shNews], [CUT.plant, shPlant], [CUT.city, shCity], [CUT.on, shOn], [CUT.off2, shOff2], [CUT.studio, shStudio],
].sort((a, b) => a[0] - b[0]);
function shotAt(t) {
  let i = SHOTS.length - 1;
  while (i > 0 && t < SHOTS[i][0]) i--;
  return i;
}
function scene(t) {
  return SHOTS[shotAt(t)][1](t);
}
function look(t) {
  if (t < CUT.lasers) return { grade: 'warm', vignette: 0.4 };
  if (t < CUT.lulu) return { grade: null, vignette: 0.75 };
  if (t < CUT.news) return { grade: t < CUT.protect ? 'warm' : null, vignette: 0.85 };
  return { grade: null, vignette: 0.5 };
}
// the news lower third sits where the captions go: lift them over it
function captionY(t) { return t >= CUT.news + 0.25 ? 788 : 1010; }
const BEATS = {
  T0, END, tRules, tGame, tThem, tBase, tNow, tLockPop, tSixty, tRoll0, tRoll1, TICK, tOpen, tDing, tFor, tLegend, tRun0, tChomp, tBurp, tWipe, tAnd3, tFishing,
  tSnag, tYank, tSlide, tPlumber, tYour4, tLeg4, tStache, tUpside, tDown, tTwist, tTwisted, tSlam, tLasers, tAlarms, tBigger, tLock, tSleep, tTramp, tBoing,
  tFour, tDad0, tTrip, tBath, tSec, tSca9, tTurn, tWalk, tProt, tLose, tOff, tOn, tOff2, tDark,
  runSteps: [0, 1, 2, 3, 4, 5].map((i) => tRun0 + 0.15 + i * 0.27),
};
module.exports = { scene, look, captionY, SHOTS, CUT, BEATS };
