// SC 02 · MEET EVERYONE (56.67 … 205.52). The evening bedroom: "This is you." — the hero spins round in his gaming chair →
// freeze-frame snapshot + his own Brainrot Base card (YOU · COMMON · JUST ONE MORE); push into the monitor, BRAINROT BASE logo,
// dive into the game: the SPAWN portal + the belt of weirdos (nameplates on "weirdest / creatures / ever made"), BUY → the
// creature flies onto a pedestal, the whole base popping coins on "Every. Second.", push into the CASH counter; the rarity
// ladder synced to the hero's rattled list (facecam in the corner) → smash on SECRET, "0 OWNERS" + GLOBAL STATS: SECRETS 0;
// "Three hundred days" time-lapse (day/night strobing, DAYS PLAYED 1 → 300, cans piling) → "Still no Secret." (rain cloud);
// the steal rule (a thief sneaks in, STOLEN!), LOCK BASE (force-field dome, the next thief bonks off), LOCKED 0:60 fast-forwards
// to OPEN!, three thieves peek; the base pan (arrows on 2 Legendaries + 1 Mythic) → "there's him." spotlight → the CHANT
// stage + his card (ABILITY ???); "Scatolino." close-up; the BOX/CAT theory blueprints (UNCONFIRMED); "+$1" (push in on the tiny
// coin); the DAY 1 polaroid; the SELL? menu → KEEP. Kitchen: Dad freeze card (DAD · RARE · DAD JOKES), "UNDERSTANDING 0%",
// the money→shark→fake money→more sharks thought bubble, the tablet with Frigorifero Rex roaring, deadpan sip, the sepia 1991
// stick flashback with the LEGENDARY STICK card; Lulu (MYTHIC · #1 FAN, AGE 6 badge, #1 FAN rosette), her sung syllables, the
// shoe-box bed (BOX → BOX arrows); school: Mia (EPIC · HATES BRAINROTS), the banana-with-legs, the locker of eleven (card flips
// to OWNS 11) → SLAM; Chase skates in → WANTED poster; the open gate → chibi Chase steals the Mythic (YOUR BASE IS BEING
// STOLEN!, gift bow, W stamp); the hero's silent scream; split-screen voice call (L … HUGE L); "He was my first one!"; "Sell
// him." → CALL ENDED; night: the house, the desk clock, LUCKY HOUR · LUCK ×1000, pajamas + headset "Tonight... I'm getting a
// Secret." → the back of his head at the glowing monitor (hand-off to SC 03 at midnight).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const H = require('./sets_house');
const ST = require('./sets_town');
const BR = require('../rig/brainrots');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const E = require('./s02_env');
const AC = require('./acting');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, camKeys, view, actor } = K;
const { L } = K.V;
const { tf, TS, TFS, pop, sc, fade, shakeAll, boing, camAt, toScr, whip, smash, flashCol, zoomLines, streaks, dim, spot, raysBg, g2s, gview, gcamKeys } = E;

// ================================================================= voice
const a = Array.from({ length: 12 }, (_, i) => L('02a.' + i));
const b = Array.from({ length: 15 }, (_, i) => L('02b.' + i));
const w = (l, word, n = 0) => l.word(word, n).t0;
const w1 = (l, word, n = 0) => l.word(word, n).t1;
const RANGE = [K.V.scene('SC 02').start, K.V.scene('SC 03').start];   // == main.js RANGES for SC 02 (56.67 … 205.52)

// ================================================================= the cut list (all from the voice)
const C = {};
C.you = RANGE[0];
C.youFreeze = w(a[0], 'you') + 0.17;
C.youThaw = w(a[0], 'this', 1) - 0.12;
C.monitor = C.youThaw + 0.24;
C.game = w(a[0], 'Base') + 0.36;
C.buy = w(a[1], 'You') - 0.12;
C.money = w(a[1], 'And') - 0.05;
C.ladder = a[2].a - 0.16;
C.secret = w(a[2], 'Nobody') - 0.12;
C.days = a[3].a - 0.06;
C.catch = a[4].a - 0.06;
C.lock = w(a[4], 'So') - 0.1;
C.base = a[5].a - 0.06;
C.chant = a[6].a - 0.45;
C.theory = a[7].a - 0.07;
C.board = w(a[7], 'A') - 0.12;
C.dollar = a[8].a - 0.06;
C.first = w(a[8], 'He', 1) - 0.08;
C.never = w(a[8], 'And') - 0.08;
C.dad = a[9].a - 0.05;
C.dadFreeze = w(a[9], 'Dad') + 0.2;
C.dadThaw = w(a[9], 'At') - 0.32;
C.shark = a[10].a - 0.05;
C.notShark = a[11].a - 0.06;
C.tablet = w(a[11], "It's", 1) - 0.08;
C.better = b[0].a - 0.08;
C.stick = b[1].a - 0.06;
C.back = b[1].b + 0.06;
C.lulu = b[2].a - 0.06;
C.luluFreeze = w(b[2], 'Lulu') + 0.22;
C.luluThaw = w(b[2], 'Six') - 0.22;
C.sing = b[3].a - 0.1;
C.bed = b[4].a - 0.08;
C.school = b[5].a - 0.06;
C.mia = w(b[5], "there's") - 0.05;
C.miaFreeze = w(b[5], 'Mia') + 0.22;
C.miaThaw = w(b[5], 'She') - 0.18;
C.banana = b[6].a - 0.08;
C.miaCU = w(b[6], 'is') - 0.06;
C.locker = b[7].a - 0.06;
C.slam = w(b[7], 'never') - 0.02;
C.chase = b[8].a - 0.06;
C.chaseFreeze = w(b[8], 'Chase') + 0.24;
C.chaseThaw = w(b[8], 'If') - 0.3;
C.open = w(b[8], 'If') - 0.06;
C.stolen = b[9].a - 0.06;
C.noo = b[9].b + 0.12;
C.call = b[10].a - 0.1;
C.firstOne = b[11].a - 0.06;
C.sell = b[12].a - 0.08;
C.night = b[13].a - 0.08;
C.clock = w(b[13], 'at') - 0.08;
C.event = w(b[13], "there's") - 0.08;
C.lucky = w(b[13], 'Lucky') - 0.1;
C.tonight = b[14].a - 0.12;
C.end = b[14].b + 0.42;
{
  const ks = Object.keys(C);
  for (let i = 1; i < ks.length; i++) if (C[ks[i]] < C[ks[i - 1]] + 0.15) C[ks[i]] = C[ks[i - 1]] + 0.15;
}

// ================================================================= shared set pieces
const BRM = H.SPOTS.bedroom, KIT = H.SPOTS.kitchen, LUR = H.SPOTS.luluRoom, SCH = ST.SPOTS.schoolHall;
const monitorGame = (t, o = {}) => (w_, h_) => B.gameScreen({ t, w: w_, h: h_, detail: 'lo', center: true, ...o });
// a lighter in-monitor game for wide shots (fewer creatures: Scatolino still on #1)
const LITE = { base: [{ key: 'scatolino' }, { key: 'frigorifero' }, { key: 'frigorifero' }, { key: 'lampadina' }, null, { key: 'pancakini' }, null, null], belt: [{ key: 'tostapane', x: 700 }], players: [] };
// after Chase stole one of the two Legendaries (SC 02 · 175 s): pedestal 3 stays empty in the night shots
const NIGHT_BASE = B.DEFAULT_BASE.map((x, i) => (i === 2 ? null : x));
const LITE_N = { ...LITE, base: LITE.base.map((x, i) => (i === 2 ? null : x)) };
// bedroom with layers: seated (before front), standing (after front)
function bedroom(t, cam, set, seated = '', standing = '', over = '', lightK = 1) {
  const Ly = H.bedroom.layers(t, set);
  return view(cam, Ly.bg, 0.8) + view(cam, Ly.mid, 1) + view(cam, seated, 1) + view(cam, Ly.front, 1) + view(cam, standing, 1) + view(cam, Ly.coins, 1) + view(cam, over, 1) + fade(view(cam, Ly.light, 1), lightK);
}
function kitchen(t, cam, set, seated = '', standing = '', over = '') {
  const Ly = H.kitchen.layers(t, set);
  return view(cam, Ly.bg, 0.8) + view(cam, Ly.mid, 1) + view(cam, standing, 1) + view(cam, seated, 1) + view(cam, Ly.front, 1) + view(cam, over, 1) + view(cam, Ly.light, 1);
}
function luluRoom(t, cam, set, inner = '', standing = '', over = '') {
  const Ly = H.luluRoom.layers(t, set);
  return view(cam, Ly.bg, 0.8) + view(cam, Ly.mid, 1) + view(cam, inner, 1) + view(cam, Ly.front, 1) + view(cam, standing, 1) + view(cam, over, 1) + view(cam, Ly.light, 1);
}

// ---- the hero at the PC, seen from the monitor (facecam): in front of the dresser + window
const CU = { x: 1470, y: 1000 };
function heroCU(t, o = {}) {
  const night = o.time === 'night';
  const cam = o.cam || camAt(1540, 640, 1.95);
  const set = { time: o.time || 'evening', clock: o.clock, glow: 0, ...(o.set || {}) };
  const pose = { x: CU.x, y: CU.y, s: 0.5, turn: -0.12, volume: false, headset: o.headset ?? false, pajamas: !!o.pajamas, armL: 24, armR: 24, bendL: -100 + 8 * Math.sin(t * 13), bendR: -100 + 8 * Math.sin(t * 11 + 1), ...(o.pose || {}) };
  let st = actor('you', t, pose, { arms: false, ...(o.act || {}) });
  st += o.extra || '';
  let g = bedroom(t, cam, set, '', st, o.over || '', o.lightK ?? (night ? 0.6 : 1));
  // screen light on the face
  const head = toScr(cam, CU.x - 10, CU.y - 375);
  g += E.faceGlow(head.x, head.y, 320, o.glowCol || (night ? '#7FD0FF' : '#9FD8FF'), o.glow ?? (night ? 1 : 0.55));
  g += E.deskFG(t, { night, y: 930, kx: 900, cans: o.cans || [] });
  return g;
}
const heroHead = (cam) => toScr(cam || camAt(1540, 640, 1.95), CU.x - 10, CU.y - 375);

// ---- the in-game showcase stage (pedestal + creature on a sunburst)
function stage(t, o = {}) {
  const col = o.col || '#B8BEC8', bg = o.bg || '#2A1E4A';
  let g = raysBg(o.rx ?? 960, o.ry ?? 640, t, col, bg, o.rayOp ?? 0.22, 18, 8);
  g += E.dots(-20, 700, 1940, 1100, 54, 6, '#FFFFFF', 0.05);
  // floor glow + checker strip
  g += S.ellipse(o.px ?? 960, (o.py ?? 820) + 80, 760, 120, { fill: col, opacity: 0.18 });
  return g;
}
function pedestalWith(t, x, y, ps, creature, rarity = 'common', n = 1) {
  return B.pedestal(x, y, ps, { n, rarity, t }) + creature;
}

// ---- freeze cards
const freezeCard = (who, o) => (t, k) => E.humanCard({ who, t, k, x: o.x ?? 1460, y: o.y ?? 560, s: o.s ?? 1.05, rot: o.rot ?? 5, name: o.name, rarity: o.rarity, ability: o.ability, abilityNew: o.abilityNew, flip: o.flip ? o.flip(t) : 0, no: o.no, pose: o.pose });

// ================================================================= SHOTS
// ---- 1. "This is you." — over-shoulder at the PC; he spins round to us, waves → FREEZE: snapshot + his card
const tSpin = w(a[0], 'you') - 0.2;
function drawYou(t) {
  const back = t < tSpin;
  const cam = back ? camKeys(t, [[C.you, camAt(930, 470, 1.6)], [tSpin, camAt(930, 470, 1.72)]], ease.out)
    : camKeys(t, [[tSpin, camAt(880, 640, 1.8)], [C.monitor, camAt(880, 635, 1.9)]], ease.out);
  const set = { time: 'evening', chair: back ? 'back' : 'front', screen: monitorGame(t, LITE) };
  let seated;
  if (back) seated = actor('you', t, H.seatPose(BRM.chair, 1, { headRot: 4 * Math.sin(t * 3) }));
  else {
    const bo = boing(t, tSpin, 0.3, 0.6);
    const wave = seg(t, tSpin + 0.05, tSpin + 0.25);
    seated = actor('you', t, H.seatPose(BRM.chairFront, 1, { armR: lerp(30, 150, wave) + 14 * Math.sin(t * 16) * wave, bendR: 30 * wave, armL: 18, sx: bo.sx, sy: bo.sy, face: { name: 'happy', mouth: 'bigGrin' } }), { arms: false });
  }
  let g = bedroom(t, cam, set, seated);
  if (!back && t < tSpin + 0.3) g += streaks(t, 300, 800, 10, 3, '#FFFFFF', 0.5 * (1 - seg(t, tSpin, tSpin + 0.3)), 5000, 1);
  g += whip(t, tSpin, 1, 0.09);
  // SC 01 ends on full white (the title card → white): fade in from white
  if (t < C.you + 0.3) g += K.C.whiteFlash(1 - ease.out(seg(t, C.you, C.you + 0.3)));
  return g;
}
function shYou(t) {
  return E.freezeIntro(t, C.youFreeze, C.youThaw, drawYou, {
    col: '#C8401E', col2: '#FF8A3D', banner: 'PLAYER 1', bannerCol: '#FF7A1F',
    card: freezeCard('you', { name: 'YOU', rarity: 'common', ability: 'JUST ONE MORE', no: 1 }),
  });
}

// ---- 2. "And this is your favorite game..." — push into the monitor; the BRAINROT BASE logo slams; dive into the screen
function shMonitor(t) {
  const tLogo = w(a[0], 'Brainrot') - 0.05;
  const cam = camKeys(t, [[C.monitor, camAt(960, 430, 1.55)], [tLogo - 0.1, camAt(968, 352, 3.7)], [C.game - 0.3, camAt(970, 350, 3.9)], [C.game, camAt(970, 350, 9)]], ease.inOut);
  const set = { time: 'evening', chair: 'back', screen: monitorGame(t) };
  const seated = actor('you', t, H.seatPose(BRM.chair, 1, { headRot: -3, volume: cam.zoom < 2.4 }));
  let g = bedroom(t, cam, set, seated);
  if (t < C.monitor + 0.12) g += whip(t, C.monitor, -1, 0.12);
  const kl = seg(t, tLogo, tLogo + 0.35);
  if (kl > 0) {
    g += S.path(B.raysD(16, 1400, t * 30, 0.45), { fill: '#FFE14D', opacity: f(0.25 * kl), transform: 'translate(960 470)' });
    g += B.logo({ x: 960, y: 470, s: 2.1 * (1 + 0.06 * bump(t, w(a[0], 'Base'), w(a[0], 'Base') + 0.25)), t, k: kl });
    g += zoomLines(960, 470, 0.6 * (1 - seg(t, tLogo + 0.2, tLogo + 0.8)), t, '#FFFFFF', 22, 520);
  }
  g += flashCol(t, C.game - 0.12, 0.12, '#FFFFFF', 0.0) + (t > C.game - 0.12 ? K.C.whiteFlash(seg(t, C.game - 0.12, C.game)) : '');
  return g;
}

// ---- 3. "A conveyor belt brings out the weirdest creatures ever made." — inside the game: the SPAWN portal, the belt
const BY = 400;
const RIDERS = [['tostapane', 230, 0], ['ombrellino', 100, w(a[1], 'brings') - 0.2], ['cactusko', 470, 0], ['gommarello', 700, 0], ['pizzapollo', 1000, 0], ['pancakini', 1300, 0]];
const riderX = (t, [, x0, te]) => (te ? 100 + (t - te) * 140 : x0 + (t - C.game) * 140);
function beltRiders(t, skip) { return RIDERS.filter((r) => r[0] !== skip).map((r) => ({ key: r[0], x: riderX(t, r) })); }
function shBelt(t) {
  const cam = gcamKeys(t, [[C.game, { x: 330, y: 330, zoom: 2.4 }], [w(a[1], 'out') + 0.2, { x: 430, y: 340, zoom: 2.2 }], [w(a[1], 'weirdest'), { x: 720, y: 330, zoom: 1.5 }], [C.buy, { x: 860, y: 340, zoom: 1.45 }]]);
  let g = B.gameScreen({ t, cam, belt: beltRiders(t) });
  // nameplates on the weirdos
  const tags = [['ombrellino', w(a[1], 'weirdest')], ['cactusko', w(a[1], 'creatures')], ['gommarello', w(a[1], 'ever')]];
  for (const [key, t0] of tags) {
    const r = RIDERS.find((q) => q[0] === key);
    const x = riderX(t, r), fh = B.fitHeight(key, 150, 130);
    const p = g2s(cam, x, BY - fh - 30);
    g += B.nameplate({ key, x: p.x, y: p.y, s: 0.58 * p.z, t, k: seg(t, t0 - 0.1, t0 + 0.3), out: seg(t, C.buy - 0.35, C.buy - 0.1) });
  }
  // the spawn flash when the umbrella-flamingo pops out
  const te = RIDERS[1][2];
  if (t > te && t < te + 0.5) { const p = g2s(cam, 180, 330); g += K.C.burst(p.x, p.y, seg(t, te, te + 0.5), '#FFFFFF'); }
  if (t < C.game + 0.25) g += K.C.whiteFlash(1 - seg(t, C.game, C.game + 0.25));
  return g;
}

// ---- 4. "You buy them." — BUY button over the pizza-chicken, click, it flies onto pedestal 7
const tBuy = w(a[1], 'buy');
const tFly0 = tBuy + 0.22, tFly1 = tBuy + 0.75;
const BUY_X = 880;
function shBuy(t) {
  const cam = gcamKeys(t, [[C.buy, { x: 900, y: 330, zoom: 2.05 }], [tFly0, { x: 905, y: 340, zoom: 2.0 }], [tFly1 + 0.1, { x: 1020, y: 620, zoom: 1.35 }], [C.money, { x: 1010, y: 610, zoom: 1.32 }]]);
  const flying = t >= tFly0;
  const base = B.DEFAULT_BASE.slice();
  if (t < tFly1) base[6] = null;
  const riders = beltRiders(t, 'pizzapollo');
  if (!flying) riders.push({ key: 'pizzapollo', x: BUY_X + (t - C.buy) * 40 });
  let g = B.gameScreen({ t, cam, belt: riders, base });
  // flight in game coords
  if (flying && t < tFly1 + 0.02) {
    const u = seg(t, tFly0, tFly1), e = ease.inOut(u);
    const x0 = BUY_X + (tFly0 - C.buy) * 40, y0 = BY - 6, x1 = 1160, y1 = 826;
    const x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(u * Math.PI) * 220;
    g += gview(cam, B.creatureFit('pizzapollo', { x, y, w: 150 * lerp(1, 1.3, e), h: 130 * lerp(1, 1.3, e), t, pose: 'held' }) + S.path(`M${f(x - 120)} ${f(y - 40)} h-120 M${f(x - 110)} ${f(y - 80)} h-90`, ln(8, '#FFFFFF', 0.7 * (1 - u))));
  }
  if (t > tFly1) { const p = g2s(cam, 1160, 760); g += B.coinBurst({ x: p.x, y: p.y, age: t - tFly1, n: 18, s: 0.8 }); g += E.chip(p.x, p.y - 170, '+1 BRAINROT!', '#2FBF4F', { k: seg(t, tFly1, tFly1 + 0.25), size: 30, rot: -4 }); }
  // the BUY button + cursor
  const bp = g2s(cam, BUY_X + (Math.min(t, tFly0) - C.buy) * 40, BY - 230);
  const kb = seg(t, C.buy - 0.05, C.buy + 0.2) * (1 - seg(t, tFly0 + 0.05, tFly0 + 0.25));
  if (kb > 0) g += S.g(B.button({ x: 0, y: 0, w: 260, h: 86, label: 'BUY $180', col: '#2FBF4F', press: seg(t, tBuy, tBuy + 0.25), size: 42, glow: 1 }), tf(bp.x, bp.y, ease.outBack(kb)));
  const cx = lerp(1500, bp.x + 40, ease.out(seg(t, C.buy, tBuy - 0.03))), cy = lerp(900, bp.y + 10, ease.out(seg(t, C.buy, tBuy - 0.03)));
  if (t < tFly0 + 0.3) g += E.cursor(cx, cy, 1.1, seg(t, tBuy, tBuy + 0.35));
  if (t > tBuy && t < tBuy + 0.5) g += E.chip(bp.x, bp.y - 90, 'SOLD!', '#FF5FA8', { k: seg(t, tBuy, tBuy + 0.2), size: 40, rot: 6 });
  return g;
}

// ---- 5. "And they make you money. Every second." — the whole base pops coins; EVERY. SECOND. slam; push into CASH
const CASH0 = 1284730, PS = 45346 + 15;
function cashAt(t) { const n = Math.max(0, Math.floor(t - C.money)); return { cash: CASH0 + n * PS, cashFrom: CASH0 + Math.max(0, n - 1) * PS, cashRoll: n > 0 ? seg(t - C.money - n, 0, 0.45) : 1 }; }
function shMoney(t) {
  const tEv = w(a[1], 'Every'), tSec = w(a[1], 'second'), tMon = w(a[1], 'money');
  const cam = gcamKeys(t, [[C.money, { x: 1000, y: 610, zoom: 1.32 }], [tMon, { x: 960, y: 590, zoom: 1.08 }], [a[1].b, { x: 960, y: 585, zoom: 1.12 }]]);
  let g = B.gameScreen({ t, cam, ...cashAt(t), belt: beltRiders(t) });
  // extra coin pops on the words, from every pedestal
  let w_ = '';
  B.BASE_SLOTS.forEach(([px, py, ps], i) => {
    for (const [tw, sd] of [[tMon, 1], [tEv, 2], [tSec, 3]]) w_ += B.coinPop({ x: px, y: py - 170 * ps, age: t - tw - i * 0.03, value: B.info(B.DEFAULT_BASE[i].key).perSec, s: ps * 1.1, seed: i + sd * 7 });
  });
  g += gview(cam, w_);
  const wo = 1 - seg(t, a[1].b - 0.1, a[1].b + 0.15);
  g += fade(S.g(B.chunky('EVERY.', 0, 0, 150, '#FFFFFF'), tf(640, 300, pop(t, tEv - 0.04, 0.22), -6)) + S.g(B.chunky('SECOND.', 0, 0, 150, 'url(#bkTxtGold)'), tf(1250, 330, pop(t, tSec - 0.02, 0.22), 4)), wo);
  g += smash(t, tEv, 0.08, 0.35) + smash(t, tSec, 0.08, 0.35);
  // the beat: push into the CASH counter
  const pk = ease.out(seg(t, a[1].b - 0.05, a[1].b + 0.5));
  if (pk > 0) {
    const z = 1 + 1.3 * pk;
    const fx = lerp(960, 280, pk), fy = lerp(540, 100, pk);
    g = S.g(g, `translate(${f(lerp(960, 820, pk))} ${f(lerp(540, 380, pk))}) scale(${f(z)}) translate(${f(-fx)} ${f(-fy)})`);
    g += B.cashPop({ x: 900, y: 560, age: t - a[1].b - 0.1, text: '+$45,361', s: 1.6, life: 1.2, rise: 60 });
  }
  if (t > C.ladder - 0.1) g += whip(t, C.ladder, 1, 0.1);
  return g;
}

// ---- 6. "Common, Rare, Epic, Legendary, Mythic... and SECRET." — the ladder synced to his words; facecam in the corner
const LAD_AT = [w(a[2], 'Common'), w(a[2], 'Rare'), w(a[2], 'Epic'), w(a[2], 'Legendary'), w(a[2], 'Mythic'), w(a[2], 'SECRET')];
const LAD_S = 0.98, LAD_Y = 600;
const LAD_CX = [-741.25, -453.25, -165.25, 122.75, 410.75, 720].map((x) => 960 + x * LAD_S);
const RAR_COLS = ['#B8BEC8', '#3D8BFF', '#A24BFF', '#FFB020', '#FF3D6E', '#FFFFFF'];
function ladIdx(t) { let i = -1; for (let j = 0; j < 6; j++) if (t >= LAD_AT[j] - 0.1) i = j; return i; }
function facecam(t, x, y, r, k, o = {}) {
  if (k <= 0) return '';
  const id = S.uid('s02fc');
  const hc = heroHead();
  const z = (r * 2) / 560;
  const inner = S.g(heroCU(t, o), `translate(${f(-hc.x * z)} ${f(-(hc.y + 60) * z)}) scale(${f(z)})`);
  let g = S.clipDef(id, S.circle(0, 0, r)) + S.circle(6, 10, r + 12, { fill: '#000', opacity: 0.3 }) + S.g(inner, null, { 'clip-path': `url(#${id})` });
  g += S.circle(0, 0, r, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 12 }) + S.circle(0, 0, r + 7, { fill: 'none', stroke: E.LINE, 'stroke-width': 5 });
  g += S.g(B.jelly(-70, -20, 140, 40, 20, '#FF3B4E', { lip: 5, line: 5, glossH: 10 }) + TFS('● LIVE', 0, 11, 24, '#FFFFFF'), tf(0, r - 6));
  return S.g(g, tf(x, y, ease.outBack(clamp(k, 0, 1))));
}
function ladderCam(t) {
  // camera follows the newest tile
  let fx = LAD_CX[0];
  for (let j = 1; j < 6; j++) fx = lerp(fx, LAD_CX[j], ease.inOut(seg(t, LAD_AT[j] - 0.18, LAD_AT[j] + 0.22)));
  const cx = clamp(fx - 250, 560, 1290);
  return { cx, z: 1.25 };
}
function shLadder(t) {
  const i = ladIdx(t);
  const col = i >= 0 ? (i === 5 ? B.rainbowAt(t * 0.4) : RAR_COLS[i]) : '#8A62E8';
  let g = raysBg(960, 600, t, col, i === 5 ? '#120C1E' : '#2A1650', 0.22, 18, 14);
  const { cx, z } = ladderCam(t);
  const tS = LAD_AT[5];
  let lad = B.rarityLadder({ t, x: 960, y: LAD_Y, s: LAD_S, at: LAD_AT, hi: i });
  const sh = K.shake(t, tS, 0.45, 22);
  g += S.g(lad, `translate(${f(960 + sh.sx)} ${f(560 + sh.sy)}) scale(${f(z * (1 + 0.08 * bump(t, tS, tS + 0.4)))}) translate(${f(-cx)} -560)`);
  if (t > tS - 0.05) g += zoomLines(1500, 560, 0.7 * (1 - seg(t, tS + 0.2, tS + 0.9)), t, '#FFFFFF', 24, 420);
  g += facecam(t, 210, 205, 150, seg(t, C.ladder, C.ladder + 0.35), { act: { energy: 1.6 } });
  if (t >= tS && t < tS + 0.2) g += S.rect(0, 0, 1920, 1080, 0, { fill: B.rainbowAt(t * 3), opacity: f(0.45 * (1 - seg(t, tS, tS + 0.2))) });
  if (t < C.ladder + 0.1) g += whip(t, C.ladder, 1, 0.1);
  return g;
}

// ---- 7. "Nobody has ever gotten a Secret." — push onto the SECRET tile; GLOBAL STATS: SECRETS FOUND 0
function shNobody(t) {
  const tN = w(a[2], 'Nobody'), tG = w(a[2], 'gotten'), tS2 = w(a[2], 'Secret', 1);
  const u = ease.inOut(seg(t, C.secret, C.secret + 0.5));
  const cx = lerp(ladderCam(C.secret).cx, LAD_CX[5], u), z = lerp(1.25, 1.75, u);
  const sx = lerp(960, 560, u);
  let g = raysBg(560, 600, t, B.rainbowAt(t * 0.4), '#120C1E', 0.18, 18, 14);
  g += S.g(B.rarityLadder({ t, x: 960, y: LAD_Y, s: LAD_S, at: LAD_AT, hi: 5 }), `translate(${f(sx)} 560) scale(${f(z)}) translate(${f(-cx)} -560)`);
  const pk = Math.max(bump(t, tG, tG + 0.35), bump(t, tS2, tS2 + 0.35));
  g += E.statsBoard(1350, 470, seg(t, C.secret + 0.45, C.secret + 0.75), t, [['PLAYERS', '48,302,119', '#FFFFFF'], ['SECRETS FOUND', '0', (t * 3) % 1 < 0.5 ? '#FF3D6E' : '#FF8AA0', pk]], 0.95, 'GLOBAL STATS');
  return g;
}

// ---- 8. "Three hundred days of playing. Still no Secret." — facecam time-lapse (day/night strobe), DAYS PLAYED 1 → 300
function shDays(t) {
  const tL0 = a[3].a + 0.05, tL1 = w(a[3], 'playing') + 0.35, tStill = w(a[3], 'Still'), tSec = w(a[3], 'Secret');
  const lapse = t >= tL0 && t < tL1;
  const ph = Math.floor((t - tL0) * 9) % 2;
  const time = lapse ? (ph ? 'night' : 'day') : 'evening';
  const u = ease.inOut(seg(t, tL0, tL1));
  const ncan = Math.floor(u * 7.99);
  const cans = []; for (let i = 0; i < ncan; i++) cans.push([1360 + i * 46 + (i % 2) * 8, 1.6, ['#5DE04A', '#FF5FA8', '#3D8BFF', '#FFB020'][i % 4], (hash(i) - 0.5) * 16]);
  const sad = seg(t, tStill - 0.1, tStill + 0.4);
  const cam = camKeys(t, [[C.days, camAt(1540, 640, 1.85)], [tL1, camAt(1530, 630, 2.05)], [C.catch, camAt(1520, 650, 2.25)]], ease.inOut);
  const pose = lapse ? { bendL: -100 + 26 * Math.sin(t * 40), bendR: -100 + 26 * Math.sin(t * 37 + 1), headRot: 4 * Math.sin(t * 20) }
    : { bendL: -96, bendR: -96, headRot: -10 * sad, headY: 14 * sad, lean: 4 * sad };
  const face = lapse ? { name: 'determined', eyes: { look: [0, -0.2] }, fx: ph ? ['eyebags'] : [] } : sad > 0 ? { name: 'sad', fx: ['eyebags'] } : 'determined';
  let g = heroCU(t, { time, cam, pose: { ...pose, face }, cans, glow: lapse && ph ? 1 : 0.55 });
  if (lapse) g += S.rect(0, 0, 1920, 1080, 0, { fill: ph ? '#0A0830' : '#FFF6C0', opacity: ph ? 0.22 : 0.08 });
  // the plaque
  const val = lerp(1, 300, u);
  g += E.dayPlaque(560, 250, val, seg(t, C.days, C.days + 0.3), t, 0.95, 'DAYS PLAYED', t > tL1 ? bump(t, tL1, tL1 + 0.3) : 0);
  if (lapse) g += E.chip(860, 140, '▶▶ x10000', '#3D8BFF', { size: 30, k: 1, rot: 6 });
  g += S.g(E.chip(0, 0, 'SECRETS: 0', '#8F8AA6', { size: 40, k: seg(t, tSec - 0.05, tSec + 0.25) }), tf(600, 480, 1, -4));
  const hh = heroHead(cam);
  g += E.rainCloud(hh.x, hh.y - 330, seg(t, tStill + 0.25, tStill + 0.6), t, 1.1);
  return g;
}

// ---- 9. "But there's a catch. Other players can steal your brainrots." — a thief sneaks in, grabs the penguin; STOLEN!
const THIEF = { who: 'player', i: 11, name: 'BaseHunter' };
function thiefAt(t) {
  const t0 = w(a[4], 'Other') - 0.1, tG = w(a[4], 'steal'), t2 = a[4].b - 0.35;
  if (t < t0) return null;
  if (t < tG) { const u = seg(t, t0, tG); return { ...THIEF, x: lerp(2050, 870, u), y: lerp(760, 830, u), run: t * 9, sneak: 1, face: 'sneaky', s: 0.95 }; }
  const u = ease.in(seg(t, tG + 0.15, t2));
  return { ...THIEF, x: lerp(870, 2150, u), y: lerp(830, 780, u), run: t > tG + 0.15 ? t * 15 : null, carry: 'pancakini', face: 'smug', flip: true, s: 0.95 };
}
function shCatch(t) {
  const tC = w(a[4], 'catch'), tG = w(a[4], 'steal'), tB = w(a[4], 'brainrots');
  const cam = gcamKeys(t, [[C.catch, { x: 960, y: 600, zoom: 1.12 }], [tC - 0.02, { x: 960, y: 600, zoom: 1.12 }], [tC + 0.15, { x: 900, y: 700, zoom: 1.7 }], [tG, { x: 880, y: 700, zoom: 1.75 }], [C.lock, { x: 1000, y: 660, zoom: 1.45 }]], ease.out);
  const base = B.DEFAULT_BASE.slice();
  if (t > tG) base[5] = null;
  const th = thiefAt(t);
  const players = [{ who: 'you', x: 1240, y: 960, s: 1.0, face: t > tG ? 'shock' : 'happy' }];
  if (th) players.push(th);
  const tt = t < tC || t > tC + 0.6 ? t : tC;   // the game freezes on "catch"
  let g = B.gameScreen({ t: tt, cam, base, players, lockTimer: { value: 0, state: 'open' }, stolen: t > tB - 0.1 ? { k: seg(t, tB - 0.1, tB + 0.3), what: 'pancakini', by: 'BaseHunter' } : 0 });
  if (t > tC && t < tC + 0.6) { g += dim(0.35, '#1B1030') + K.bang('A CATCH!', 960, 360, pop(t, tC, 0.2), 150, -6, '#FF3B4E'); }
  if (t > tG && t < tG + 0.5) { const p = g2s(cam, 790, 640); g += K.C.burst(p.x, p.y, seg(t, tG, tG + 0.5), '#FFFFFF') + K.bang('YOINK!', p.x + 160, p.y - 120, pop(t, tG, 0.2) * (1 - seg(t, tG + 0.35, tG + 0.5)), 90, -8, '#FFE14D'); }
  return g;
}

// ---- 10. "So you lock your base. For sixty seconds. Then it opens again." — LOCK BASE, the dome; 0:60 → OPEN!; thieves peek
function shLock(t) {
  const tL = w(a[4], 'lock'), tB0 = tL + 0.32, tSix = w(a[4], 'sixty'), tFF0 = w(a[4], 'Then') - 0.3, tOpen = w(a[4], 'opens');
  const locked = t >= tL && t < tOpen;
  const ff = seg(t, tFF0, tOpen - 0.02);
  const value = locked ? (t < tFF0 ? 60 : lerp(60, 0, ff)) : 0;
  const cam = gcamKeys(t, [[C.lock, { x: 1000, y: 640, zoom: 1.25 }], [tL, { x: 960, y: 620, zoom: 1.05 }], [tOpen, { x: 960, y: 600, zoom: 1.08 }], [a[4].b + 0.4, { x: 960, y: 690, zoom: 1.15 }], [C.base, { x: 990, y: 700, zoom: 1.25 }]]);
  // the second thief runs in from the left and bonks off the dome
  const players = [{ who: 'you', x: 1240, y: 960, s: 1.0, face: 'happy' }];
  const th2 = { who: 'player', i: 4, name: 'n00bSlayer', s: 0.95 };
  if (t > tL - 0.3 && t < tB0) players.push({ ...th2, x: lerp(-140, 230, seg(t, tL - 0.3, tB0)), y: 840, run: t * 15, flip: true, face: 'sneaky' });
  // peekers after it opens
  const peek = [[0.15, -150, 260, 900, 7, true], [0.5, 2100, 1660, 930, 9, false], [0.85, 2050, 1500, 560, 13, false]];
  for (const [dt, x0, x1, y, i, fl] of peek) { const k = seg(t, a[4].b + dt, a[4].b + dt + 0.9); if (k > 0) players.push({ who: 'player', i, x: lerp(x0, x1, ease.out(k)), y, s: 0.95, sneak: 1, run: k < 1 ? t * 10 : null, flip: fl, face: 'sneaky' }); }
  let g = B.gameScreen({ t, cam, players, lockTimer: locked ? { value, state: 'locked' } : { value: 0, state: 'open' } });
  // the force-field dome over the base (game coords)
  const dk = seg(t, tL, tL + 0.3) * (1 - seg(t, tOpen, tOpen + 0.35));
  if (dk > 0) {
    const shat = seg(t, tOpen, tOpen + 0.35);
    let d = S.path('M120 1080 Q120 300 960 260 Q1800 300 1800 1080 Z', { fill: '#FF5FA8', opacity: f(0.18 * dk) });
    let hex = '';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 14; c++) { const hx = 220 + c * 120 + (r % 2) * 60, hy = 360 + r * 104; if (Math.abs(hx - 960) / 840 + (hy - 1080) * (hy - 1080) / (820 * 820) > 1.05) continue; hex += `M${hx} ${hy - 40} l35 20 v40 l-35 20 l-35 -20 v-40 Z`; }
    d += S.path(hex, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3, opacity: f(0.35 * dk) });
    d += S.path('M120 1080 Q120 300 960 260 Q1800 300 1800 1080', { fill: 'none', stroke: '#FF8AC8', 'stroke-width': 14, opacity: f(0.8 * dk) });
    g += gview(cam, S.g(d, shat > 0 ? `translate(960 700) scale(${f(1 + 0.2 * shat)}) translate(-960 -700)` : `translate(960 1080) scale(1 ${f(ease.outBack(seg(t, tL, tL + 0.3)))}) translate(-960 -1080)`));
    if (t > tB0 && t < tB0 + 0.9) {
      const u = seg(t, tB0, tB0 + 0.9);
      const p = g2s(cam, lerp(230, -300, u), 840 - Math.sin(u * Math.PI) * 420);
      g += S.g(B.chibiAvatar({ ...th2, x: p.x, y: p.y, s: 0.95 * p.z, t, face: 'shock' }), `rotate(${f(-u * 540)} ${f(p.x)} ${f(p.y - 100)})`);
      g += K.bang('BONK!', g2s(cam, 330, 600).x, g2s(cam, 330, 600).y, pop(t, tB0, 0.18) * (1 - seg(t, tB0 + 0.5, tB0 + 0.7)), 100, -10, '#FFE14D');
    }
  }
  // the cursor clicks LOCK BASE (HUD, screen space)
  if (t < tL + 0.5) { const u = ease.out(seg(t, C.lock, tL - 0.03)); g += E.cursor(lerp(1400, 1795, u), lerp(760, 128, u), 1.1, seg(t, tL, tL + 0.4)); }
  // the big lock sign: 0:60 → fast-forward → OPEN!
  const kl = seg(t, tSix - 0.25, tSix + 0.1);
  if (kl > 0 && t < a[4].b + 0.6) {
    g += B.lockTimer({ x: 960, y: 250, s: 1.25, t, k: kl, value: Math.max(0, value), state: t >= tOpen ? 'open' : 'locked', change: t >= tOpen ? seg(t, tOpen, tOpen + 0.5) : 1 });
    if (ff > 0 && ff < 1) g += E.chip(1330, 170, '▶▶ FAST', '#3D8BFF', { size: 30, rot: 8 });
  }
  if (t >= tOpen && t < tOpen + 0.15) g += flashCol(t, tOpen, 0.15, '#FF3B4E', 0.4);
  return g;
}

// ---- 11. "Your base is pretty good. Two Legendaries. One Mythic. And then... there's him."
function shBase(t) {
  const tTwo = w(a[5], 'Two'), tOne = w(a[5], 'One'), tAnd = w(a[5], 'And'), tHim = w(a[5], "there's");
  const cam = gcamKeys(t, [[C.base, { x: 1330, y: 760, zoom: 1.6 }], [tTwo - 0.25, { x: 1250, y: 720, zoom: 1.55 }], [tTwo + 0.2, { x: 965, y: 520, zoom: 1.9 }], [tOne - 0.1, { x: 1000, y: 520, zoom: 1.95 }], [tOne + 0.25, { x: 1370, y: 520, zoom: 2.1 }], [tAnd, { x: 1330, y: 530, zoom: 2.05 }], [tHim, { x: 600, y: 560, zoom: 2.0 }], [C.chant, { x: 560, y: 545, zoom: 2.7 }]]);
  let g = B.gameScreen({ t, cam, lockTimer: { value: 42 - (t - C.base), state: 'locked' }, players: [], hero: false });
  const out = seg(t, tAnd, tAnd + 0.3);
  for (const [i, t0] of [[1, tTwo + 0.05], [2, tTwo + 0.25]]) { const [px, py] = B.BASE_SLOTS[i]; const p = g2s(cam, px, py - 210); g += E.downArrow(p.x, p.y, 0.8, t + i, '#FFB020', seg(t, t0, t0 + 0.25) * (1 - out)); }
  { const p = g2s(cam, 965, 330); g += E.chip(p.x, p.y, 'LEGENDARY ×2', '#FFB020', { k: seg(t, w(a[5], 'Legendaries'), w(a[5], 'Legendaries') + 0.3) * (1 - out), size: 40 }); }
  { const [px, py] = B.BASE_SLOTS[3]; const p = g2s(cam, px, py - 220); g += E.downArrow(p.x, p.y, 0.8, t, '#FF3D6E', seg(t, tOne + 0.1, tOne + 0.35) * (1 - out)); const q = g2s(cam, px, py - 330); g += E.chip(q.x, q.y, 'MYTHIC', '#FF3D6E', { k: seg(t, w(a[5], 'Mythic'), w(a[5], 'Mythic') + 0.3) * (1 - out), size: 40 }); }
  // "there's him" — the spotlight on pedestal 1
  const sk = seg(t, tHim - 0.1, tHim + 0.5);
  if (sk > 0) { const p = g2s(cam, 560, 530); g += spot(p.x, p.y, 260 * p.z / 2.4, sk); }
  return g;
}

// ---- 12. "Scatolino... GATTOLINO!" — the chant stage; he hops on the payoff; his card flies in
const STAGE = { x: 720, y: 870 };
function scatoStage(t, o = {}) {
  const ps = o.ps ?? 2.1, s = o.s ?? 3.5;
  let g = stage(t, { col: o.col || '#C9CED8', bg: o.bg || '#2A1E4A', rx: STAGE.x, ry: STAGE.y - 200, rayOp: o.rayOp });
  const x = o.x ?? STAGE.x, y = o.y ?? STAGE.y;
  g += B.pedestal(x, y, ps, { n: 1, rarity: 'common', t });
  g += BR.scatolino({ x, y: y + 6 * ps, s, t, pose: o.pose || 'stand', hop: o.hop, face: o.face, look: o.look, lean: o.lean, ears: o.ears, turn: o.turn });
  return g;
}
function shChant(t) {
  const l = a[6], tPay = w(l, 'GATTOLINO');
  const cam = camKeys(t, [[C.chant, { zoom: 1.0 }], [C.theory, { zoom: 1.12, y: -20 }]], ease.inOut);
  const hop = seg(t, tPay - 0.1, tPay + 0.6);
  let st = scatoStage(t, { pose: hop > 0 && hop < 1 ? 'hop' : 'stand', hop, face: t > tPay ? 'proud' : { name: 'neutral', eye: { look: [0.3, -0.3] } } });
  let g = view(shakeAll(cam, t, [[tPay + 0.05, 0.4, 16]]), st);
  g += B.chant({ line: l, rarity: 'common', t, y: 220, x: 960 });
  const kc = seg(t, tPay + 0.75, tPay + 1.25);
  g += B.card({ key: 'scatolino', x: 1470, y: 600, s: 0.95, t, k: kc, rot: 6 });
  if (t < C.chant + 0.12) g += K.C.whiteFlash(1 - seg(t, C.chant, C.chant + 0.12));
  return g;
}

// ---- 13. "Scatolino." — close-up, blink; then the theory blueprints: "A box with a cat in it. Or a cat... that is a box."
function shTheory(t) {
  if (t < C.board) {
    const cam = camKeys(t, [[C.theory, camAt(STAGE.x, STAGE.y - 230, 2.4)], [C.board, camAt(STAGE.x, STAGE.y - 225, 2.65)]], ease.out);
    const st = scatoStage(t, { face: { name: 'happy', eye: { look: [0.4, -0.1] } }, lean: 6 * Math.sin((t - C.theory) * 3), turn: -0.1 });
    return view(cam, st) + B.perSec({ x: 1500, y: 230, value: 1, t, s: 1.3, k: seg(t, C.theory + 0.2, C.theory + 0.5), rarity: 'common' }) + smash(t, C.theory, 0.1, 0.5);
  }
  const tA = w(a[7], 'box') - 0.2, tB = w(a[7], 'cat', 1) - 0.25, tN = w(a[7], 'Nobody'), tK = w(a[7], 'knows');
  let g = S.rect(-20, -20, 1960, 1120, 0, { fill: '#163A80' });
  let grid = ''; for (let x = 0; x <= 1920; x += 60) grid += `M${x} 0 V1080`; for (let y = 0; y <= 1080; y += 60) grid += `M0 ${y} H1920`;
  g += S.path(grid, ln(2, '#FFFFFF', 0.08));
  g += E.blueprint(490, 440, seg(t, tA, tA + 0.5), t, 'A', { s: 0.96, rot: -3, stamp: seg(t, tN + 0.05, tN + 0.3) });
  g += E.blueprint(1430, 440, seg(t, tB, tB + 0.5), t, 'B', { s: 0.96, rot: 3, stamp: seg(t, tK - 0.05, tK + 0.2) });
  // Scatolino between them, looking from one to the other
  const lx = t < tB ? -0.9 : t < tN ? 0.9 : Math.sin((t - tN) * 9) * 0.9;
  const conf = t > tN;
  g += B.pedestal(960, 800, 0.9, { n: 1, t });
  g += BR.scatolino({ x: 960, y: 806, s: 1.7, t, face: conf ? { name: 'confused', fx: ['question'] } : { name: 'curious', eye: { look: [lx, -0.2] } }, turn: lx * 0.4, lean: conf ? 8 * Math.sin(t * 6) : 0 });
  if (t < C.board + 0.12) g += whip(t, C.board, -1, 0.12);
  return g;
}

// ---- 14. "He makes one dollar a second." — the stage; "+$1" pops; push in on the tiny coin
function shDollar(t) {
  const tD = w(a[8], 'dollar'), tS = w(a[8], 'second');
  const cam = camKeys(t, [[C.dollar, { zoom: 1.0, x: 0, y: 0 }], [tD - 0.1, { zoom: 1.05, x: 0, y: -10 }], [tD + 0.35, camAt(STAGE.x + 10, STAGE.y - 290, 1.55)], [C.first, camAt(STAGE.x + 10, STAGE.y - 295, 1.62)]], ease.inOut);
  let st = scatoStage(t, { face: 'proud' });
  const an = BR.anchor('scatolino', { x: STAGE.x, y: STAGE.y + 12, s: 3.5, t }, 'coin');
  st += B.perSec({ x: STAGE.x, y: an.y - 150, value: 1, t, s: 1.0, bump: Math.max(B.rhythmBump(t, tD, 99), B.rhythmBump(t, tS, 99)) });
  st += B.coinPop({ x: an.x, y: an.y - 20, age: t - tD, value: 1, s: 0.75, r: 18, seed: 1 }) + B.coinPop({ x: an.x, y: an.y - 20, age: t - tS, value: 1, s: 0.75, r: 18, seed: 2, dir: 0.6 });
  let g = view(cam, st);
  g += E.chip(1500, 230, 'NEXT DOOR: $40,000/s', '#FF3D6E', { size: 46, k: seg(t, tS + 0.15, tS + 0.4), rot: 4 });
  if (t < C.dollar + 0.1) g += whip(t, C.dollar, 1, 0.1);
  return g;
}

// ---- 15. "He was your very first brainrot." — the DAY 1 polaroid (warm)
function shFirst(t) {
  const tV = w(a[8], 'first');
  let g = raysBg(960, 540, t, '#FFD27A', '#E8803A', 0.25, 16, 6);
  g += E.dots(-20, -20, 1940, 1100, 60, 9, '#FFFFFF', 0.08);
  const inner = B.gameScreen({ t, cam: { x: 640, y: 640, zoom: 1.6 }, base: [{ key: 'scatolino' }, null, null, null, null, null, null, null], cash: Math.min(9, Math.floor(t - C.first + 1)), players: [{ who: 'you', x: 760, y: 800 - 40 * Math.abs(Math.sin(t * 7)), s: 1.1, wave: 1, face: 'happy' }], lockTimer: 60, rebirthBtn: false, belt: [] });
  g += E.polaroid(960, 470, 1150, seg(t, C.first, C.first + 0.4), inner, { caption: 'DAY 1  ♥', rot: -3, warm: 0.12 });
  g += E.chip(1420, 170, 'FIRST BRAINROT!', '#FFB020', { size: 40, k: seg(t, tV - 0.05, tV + 0.3), rot: 6 });
  g += B.twinkles([[300, 300, 22 * (0.6 + 0.4 * Math.sin(t * 5)), t * 40], [1650, 700, 18 * (0.6 + 0.4 * Math.sin(t * 6)), 0], [280, 820, 16, t * 30]], '#FFF6CC', 4);
  return g;
}

// ---- 16. "And you never sold him." — SELL? menu; the cursor slides to KEEP; a heart
function shNever(t) {
  const tN = w(a[8], 'never'), tS = w(a[8], 'sold');
  const hover = t < tN ? 1 : 2;
  const kOut = seg(t, tS + 0.35, tS + 0.55);
  const love = t > tS + 0.35;
  const cam = camKeys(t, [[C.never, { zoom: 1.05 }], [C.dad, { zoom: 1.12, x: -30 }]], ease.inOut);
  let g = view(cam, scatoStage(t, { face: love ? 'love' : { name: 'neutral', eye: { look: [0.8, -0.4] } }, col: '#FFC9A0', bg: '#4A2A4A', rayOp: 0.18 }));
  const mk = seg(t, C.never, C.never + 0.25) * (1 - kOut);
  g += E.sellMenu(1330, 470, mk, t, hover, seg(t, tS, tS + 0.35), 1.15);
  const keep = [1330 + 105 * 1.15 + 30, 470 + 63 * 1.15 + 10], sell = [1330 - 105 * 1.15 + 30, 470 + 63 * 1.15 + 10];
  const cu = ease.inOut(seg(t, tN - 0.05, tN + 0.3));
  if (mk > 0.05 || t < tS + 0.6) g += E.cursor(lerp(sell[0], keep[0], cu), lerp(sell[1], keep[1], cu), 1.1, seg(t, tS, tS + 0.35));
  if (love) { const p = toScr(cam, STAGE.x, STAGE.y - 420); g += E.chip(p.x, p.y, '♥', '#FF5FA8', { size: 80, k: seg(t, tS + 0.35, tS + 0.6) }); }
  return g;
}

// ---- kitchen helpers
const DAD_P = { x: 800, y: 884, s: 0.5 };
const TAB_BASE = [{ key: 'scatolino' }, { key: 'frigorifero' }, null, { key: 'lampadina' }, null, { key: 'pancakini' }, null, null];
function dinner(t, cam, o = {}) {
  const set = { time: 'evening' };
  const NV = (cam.zoom || 1) >= 1.4 ? { volume: false } : {};   // close shots: flat rigs (the volume filter's cost grows with the on-screen area)
  const yp = H.seatPose(KIT.seats.you, 1, { turn: o.youTurn ?? 0.25, armL: 28, armR: 28, bendL: -122, bendR: -122, ...NV, ...(o.you || {}) });
  let seated = actor('you', t, yp, { arms: false, ...(o.youAct || {}) });
  // the tablet in his hands
  const hp = CAST.handPos('you', yp, 1), hq = CAST.handPos('you', yp, -1);
  const tx = (hp[0] + hq[0]) / 2 + (o.tabDx || 0), ty = Math.min(hp[1], hq[1]) - 40 + (o.tabDy || 0);
  seated += X.tablet({ x: tx, y: ty, s: o.tabS || 0.32, rot: o.tabRot || 0, landscape: true, screen: (w_, h_) => S.g(B.gameScreen({ t, w: h_, h: w_, detail: 'lo', base: TAB_BASE, belt: [], players: [], hero: false, rebirthBtn: false, title: false }), `translate(0 ${f(h_)}) rotate(-90)`) });
  seated += actor('lulu', t, H.seatPose(KIT.seats.lulu, 0.58, { turn: -0.3, ...NV, ...(o.lulu || {}) }), o.luluAct || {});
  const dad = actor('dad', t, { ...DAD_P, mug: true, lean: -6, turn: 0.4, ...NV, ...(o.dad || {}) }, { energy: 0.55, ...(o.dadAct || {}) });
  return kitchen(t, cam, set, seated, dad, o.over || '');
}
const DAD_HEAD = (p = DAD_P) => CAST.headTop('dad', p);

// ---- 17. "There's Dad. He does not understand the game. At all." — FREEZE: DAD · RARE · DAD JOKES; "UNDERSTANDING 0%"
function drawDad(t) {
  const tAll = w(a[9], 'all');
  const cam = camKeys(t, [[C.dad, camAt(1000, 560, 1.45)], [C.dadFreeze, camAt(980, 540, 1.6)], [C.dadThaw + 0.25, camAt(880, 480, 1.9)], [C.shark, camAt(900, 470, 2.05)]], ease.inOut);
  const sq = seg(t, C.dadThaw + 0.2, tAll);
  const dadFace = t < C.dadThaw ? { name: 'happy', eyes: { look: [-0.6, 0.6] } } : { name: 'confused', eyes: { look: [-0.7, 0.7], upper: 0.4 * sq }, fx: t > tAll ? ['question', 'sweat'] : ['question'] };
  let g = dinner(t, cam, { dad: { face: dadFace, lean: -6 - 8 * sq, headRot: 8 * sq } });
  const hd = toScr(cam, DAD_HEAD().x, DAD_HEAD().y);
  g += E.chip(hd.x - 60, hd.y - 70, 'UNDERSTANDING: 0%', '#FF3B4E', { size: 44, k: seg(t, tAll - 0.05, tAll + 0.25), rot: -6 });
  if (t < C.dad + 0.12) g += whip(t, C.dad, 1, 0.12);
  return g;
}
function shDad(t) {
  return E.freezeIntro(t, C.dadFreeze, C.dadThaw, drawDad, {
    col: '#1E6A4A', col2: '#3DAA6A', side: 'right', banner: 'NEW CHARACTER!', bannerCol: '#2FBF4F',
    card: freezeCard('dad', { name: 'DAD', rarity: 'rare', ability: 'DAD JOKES', no: 2, pose: { mug: true, face: 'happy' } }),
  });
}

// ---- 18. "So you pay money... for a fake shark... that makes fake money... to buy more fake sharks?" — the thought loop
function shShark(t) {
  const l = a[10];
  const tM = w(l, 'money'), tSh = w(l, 'shark'), tF = w(l, 'fake', 1), tMore = w(l, 'more'), tShs = w(l, 'sharks');
  const cam = camKeys(t, [[C.shark, camAt(900, 470, 2.05)], [C.notShark, camAt(890, 455, 2.25)]], ease.inOut);
  let g = dinner(t, cam, { dad: { face: { name: 'confused', eyes: { look: [0.4, -0.5] }, fx: t > tMore ? ['sweat'] : [] }, lean: -3, headRot: 6 + 4 * Math.sin(t * 2) } });
  const hd = toScr(cam, DAD_HEAD().x + 30, DAD_HEAD().y - 10);
  const k = seg(t, C.shark + 0.05, C.shark + 0.4);
  const P_ = [[-300, 20], [0, -120], [300, 10], [0, 140]];
  const ki = [seg(t, tM - 0.15, tM + 0.15), seg(t, tSh - 0.15, tSh + 0.15), seg(t, tF - 0.1, tF + 0.2), seg(t, tMore - 0.1, tMore + 0.2)];
  let inner = '';
  // arrows of the loop
  const arr = (p, q, kk) => { if (kk <= 0) return ''; const mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.25, my = (p[1] + q[1]) / 2 - (q[0] - p[0]) * 0.25; const x2 = lerp(p[0], q[0], 0.78), y2 = lerp(p[1], q[1], 0.78); const x1 = lerp(p[0], q[0], 0.22), y1 = lerp(p[1], q[1], 0.22); const an = Math.atan2(y2 - my, x2 - mx); return S.path(`M${f(x1)} ${f(y1)} Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)} M${f(x2)} ${f(y2)} l${f(Math.cos(an + 2.5) * 26)} ${f(Math.sin(an + 2.5) * 26)} M${f(x2)} ${f(y2)} l${f(Math.cos(an - 2.5) * 26)} ${f(Math.sin(an - 2.5) * 26)}`, { ...ln(9, '#3A2A6A'), opacity: f(kk) }); };
  inner += arr(P_[0], P_[1], ki[1]) + arr(P_[1], P_[2], ki[2]) + arr(P_[2], P_[3], ki[3]) + arr(P_[3], P_[0], seg(t, tShs, tShs + 0.3));
  if (ki[0] > 0) inner += S.g(B.coin(0, 0, 70, Math.sin(t * 4) * 0.4) + TFS('MONEY', 0, 118, 38, '#2FBF4F'), tf(P_[0][0], P_[0][1], ease.outBack(ki[0])));
  if (ki[1] > 0) inner += E.shark(P_[1][0], P_[1][1], 0.72 * ease.outBack(ki[1]), { rot: Math.sin(t * 3) * 4 });
  if (ki[2] > 0) inner += S.g(E.fakeCoin(0, 0, 70), tf(P_[2][0], P_[2][1], ease.outBack(ki[2])));
  if (ki[3] > 0) for (let i = 0; i < 3; i++) inner += E.shark(P_[3][0] + (i - 1) * 170, P_[3][1] + (i % 2) * 20, 0.42 * ease.outBack(seg(t, tMore + i * 0.12, tMore + 0.3 + i * 0.12)), { rot: Math.sin(t * 4 + i) * 6 });
  g += E.thought(1440, 370, 820, 540, k, S.g(inner, 'scale(0.93)'), hd.x - 20, hd.y + 30);
  return g;
}

// ---- 19. "It's not a shark, Dad." — he turns and holds the tablet up to Dad
function shNotShark(t) {
  const cam = camKeys(t, [[C.notShark, camAt(900, 560, 1.75)], [C.tablet, camAt(905, 545, 1.85)]], ease.inOut);
  const up = ease.outBack(seg(t, C.notShark + 0.05, C.notShark + 0.4));
  return dinner(t, cam, {
    youTurn: -0.6, you: { armL: lerp(28, 60, up), armR: lerp(28, 60, up), bendL: lerp(-122, -90, up), bendR: lerp(-122, -90, up), face: { name: 'deadpan', eyes: { look: [0.7, -0.4] } } },
    tabDy: -40 * up, tabRot: 14 * up, tabS: 0.32 + 0.06 * up, tabDx: -40 * up,
    dad: { face: { name: 'confused', eyes: { look: [0.5, 0.6] } }, lean: -8 },
  });
}

// ---- 20. "It's a fridge that's a dinosaur." — the tablet screen fills the frame: Frigorifero Rex roars
function shTablet(t) {
  const tFr = w(a[11], 'fridge'), tDi = w(a[11], 'dinosaur');
  const sh = K.shake(t, tDi + 0.05, 0.5, 18);
  let inner = raysBg(800, 620, t, '#FFD27A', '#7A4A10', 0.3, 16, 12);
  const roar = t > tDi - 0.05;
  inner += B.pedestal(760, 900, 2.0, { n: 2, rarity: 'legendary', t });
  inner += BR.frigorifero({ x: 760, y: 915, s: 0.4, t, pose: roar ? 'roar' : 'stand', open: roar ? 1 : seg(t, tFr, tFr + 0.3) * 0.5, face: roar ? 'angry' : 'hungry' });
  inner += B.card({ key: 'frigorifero', x: 1440, y: 520, s: 0.95, t, k: seg(t, tFr - 0.05, tFr + 0.4), rot: 5 });
  if (roar && t < tDi + 0.9) inner += K.bang('ROAR!', 600, 260, pop(t, tDi, 0.2) * (1 - seg(t, tDi + 0.6, tDi + 0.9)), 130, -10, '#FFE14D');
  // the tablet bezel around the frame
  let g = S.g(inner, `translate(${f(sh.sx)} ${f(sh.sy)})`);
  g += S.path('M-40 -40 H1960 V1120 H-40 Z M60 50 Q60 40 80 40 H1840 Q1860 40 1860 60 V1020 Q1860 1040 1840 1040 H80 Q60 1040 60 1020 Z', { fill: '#3A4A6A', 'fill-rule': 'evenodd', stroke: E.LINE, 'stroke-width': 10 });
  g += S.circle(30, 540, 10, { fill: '#1E2230' });
  if (t < C.tablet + 0.1) g += whip(t, C.tablet, 1, 0.1);
  return g;
}

// ---- 21. "Oh. That's much better." — Dad close-up, deadpan; a sip
function shBetter(t) {
  const tSip = w(b[0], 'better') + 0.35;
  const cam = camKeys(t, [[C.better, camAt(800, 450, 2.7)], [C.stick, camAt(800, 445, 3.0)]], ease.linear);
  const sip = t > tSip && t < tSip + 1.2;
  return dinner(t, cam, { dad: { face: { name: 'deadpan', eyes: { look: [0.2, 0.1] } }, lean: 0, turn: 0.15, mug: sip ? 'sip' : true } });
}

// ---- 22. "In my day, a game was a stick. And we LOVED the stick." — sepia 1991 flashback; mini-Dad with beard; LEGENDARY STICK
function flashbackSet(t, cam) {
  let g = S.rect(-200, -200, 2400, 1500, 0, { fill: '#BFD8E8' });
  g += S.circle(1600, 200, 90, ol('#FFE7A0', 6));
  g += S.path('M-200 640 Q300 520 700 600 Q1100 680 1500 560 Q1800 500 2200 600 V1200 H-200 Z', ol('#8CC06A', 7));
  // picket fence
  let fence = '';
  for (let x = -120; x < 2100; x += 90) fence += `M${x} 760 V640 l22 -26 l22 26 V760 Z`;
  g += S.path(fence, ol('#F4EEDC', 5)) + S.rect(-200, 680, 2400, 18, 0, ol('#E8DFC4', 4)) + S.rect(-200, 730, 2400, 18, 0, ol('#E8DFC4', 4));
  g += S.path('M-200 770 H2200 V1300 H-200 Z', ol('#C9A06A', 7)) + S.path('M200 860 q30 -8 60 0 M900 920 q40 -10 80 0 M1500 880 q30 -8 60 0', ln(5, '#9A7448'));
  // a tree
  g += S.rect(1640, 380, 60, 400, 10, ol('#8A5A3A', 6)) + S.circle(1670, 360, 170, ol('#6AA84A', 7)) + S.circle(1560, 420, 100, ol('#6AA84A', 7));
  return view(cam, g, 1);
}
function shStick(t) {
  const l = b[1], tSt = w(l, 'stick'), tLov = w(l, 'LOVED'), tSt2 = w(l, 'stick', 1);
  const cam = camKeys(t, [[C.stick, { zoom: 1.0, x: 0, y: 0 }], [tLov - 0.1, { zoom: 1.08, x: 30, y: -10 }], [C.back, { zoom: 1.12, x: 30, y: -14 }]], ease.inOut);
  let g = flashbackSet(t, cam);
  const raise = ease.outBack(seg(t, tSt - 0.25, tSt + 0.1));
  const cheer = seg(t, tLov - 0.1, tLov + 0.2);
  const jump = (ph) => (cheer > 0 ? Math.abs(Math.sin((t - tLov) * 9 + ph)) * 50 * cheer : 0);
  const dp = { x: 860, y: 900, s: 0.36, armR: lerp(30, 160, raise), bendR: 0, armL: 30 + 120 * cheer, lift: jump(0), face: cheer > 0 ? { name: 'joy', eyes: { type: 'happy' } } : 'happy' };
  let chars = '';
  chars += K.draw.kid(5, { x: 520, y: 900, s: 0.5, turn: 0.4, armL: 20 + 140 * cheer, armR: 20 + 140 * cheer, lift: jump(1), face: cheer > 0 ? 'joy' : { name: 'happy', eyes: { look: [0.8, -0.3] } } });
  chars += K.draw.kid(9, { x: 1250, y: 900, s: 0.5, turn: -0.4, armL: 20 + 140 * cheer, armR: 20 + 140 * cheer, lift: jump(2), face: cheer > 0 ? 'joy' : { name: 'amazed', eyes: { look: [-0.8, -0.3] } } });
  chars += actor('dad', t, dp, { arms: false });
  const hp = CAST.handPos('dad', dp, 1);
  chars += E.stick(hp[0], hp[1], 300, lerp(62, -82, raise) + 6 * Math.sin(t * 8) * cheer, 1);
  if (cheer > 0) { for (let i = 0; i < 6; i++) { const ph = ((t - tLov) * 0.9 + i / 6) % 1; chars += S.g(S.path('M0 12 C-30 -10 -18 -34 0 -18 C18 -34 30 -10 0 12 Z', ol('#FF5FA8', 4)), tf(860 + (hash(i) - 0.5) * 900, 700 - ph * 500, 1.6 * (1 - ph * 0.4))); } }
  g += view(cam, chars, 1);
  g += E.sepia(t, 1, '1991');
  // the stick's own card (in colour)
  const ck = seg(t, tSt2 - 0.25, tSt2 + 0.25);
  if (ck > 0) g += B.card({ key: 'scatolino', x: 1560, y: 560, s: 0.82, t, k: ck, rot: 6, name: 'STICK', rarity: 'legendary', perSec: '$0/s', ability: 'BEING A STICK', no: 1991, art: E.stick(-150, -110, 300, -25, 1) });
  // film-burn transition in
  if (t < C.stick + 0.3) g += S.rect(0, 0, 1920, 1080, 0, { fill: '#FFF1CC', opacity: f(1 - seg(t, C.stick, C.stick + 0.3)) });
  return g;
}

// ---- 23. (beat) back at the table: the hero deadpan, Lulu giggles, Dad glows with nostalgia
function shBack(t) {
  const cam = camKeys(t, [[C.back, camAt(980, 560, 1.55)], [C.lulu, camAt(990, 560, 1.6)]], ease.linear);
  let g = dinner(t, cam, { you: { face: { name: 'deadpan', eyes: { look: [-0.8, -0.5], upper: 0.4 } } }, youTurn: -0.45, lulu: { face: { name: 'joy', eyes: { type: 'happy' } }, armL: 40, bendL: -120 }, dad: { face: { name: 'happy', eyes: { type: 'closed' }, fx: ['sparkles'] }, lean: 4, turn: 0.1 } });
  if (t < C.back + 0.15) g += K.C.whiteFlash(0.8 * (1 - seg(t, C.back, C.back + 0.15)));
  return g;
}

// ---- 24. "There's Lulu. Your little sister. Six years old. Scatolino's number one fan." — FREEZE: LULU · MYTHIC · #1 FAN
const LULU = { x: 430, y: 990, s: 0.5 };
function drawLulu(t) {
  const tPop = w(b[2], 'Lulu') - 0.35, tSix = w(b[2], 'Six'), tFan = w(b[2], 'one'), tSca = w(b[2], "Scatolino's");
  const cam = camKeys(t, [[C.lulu, camAt(560, 780, 1.9)], [C.luluFreeze, camAt(540, 780, 2.0)], [C.luluThaw + 0.2, camAt(520, 780, 2.05)], [tSca, camAt(500, 820, 2.5)], [C.sing, camAt(490, 820, 2.6)]], ease.inOut);
  const up = ease.outBack(seg(t, tPop, tPop + 0.35));
  const pose = { ...LULU, drawing: true, lift: lerp(-520, 0, up) + (up >= 1 ? 6 * Math.abs(Math.sin(t * 5)) : 0), face: { name: 'cute', eyes: { type: t > tFan ? 'heart' : undefined } }, ...boing(t, tPop + 0.35, 0.25, 0.6) };
  let g = luluRoom(t, cam, { time: 'evening' }, '', actor('lulu', t, pose));
  g += E.ageBadge(1180, 330, seg(t, tSix - 0.05, tSix + 0.3), t, 1.2);
  g += E.rosette(1420, 420, seg(t, tFan - 0.05, tFan + 0.3), t, 1.3, '#1 FAN');
  if (t < C.lulu + 0.12) g += whip(t, C.lulu, -1, 0.12);
  return g;
}
function shLulu(t) {
  return E.freezeIntro(t, C.luluFreeze, C.luluThaw, drawLulu, {
    col: '#C83A8A', col2: '#FF8AC8', side: 'right', banner: 'NEW CHARACTER!', bannerCol: '#FF3D6E', dx: 300,
    card: freezeCard('lulu', { name: 'LULU', rarity: 'mythic', ability: '#1 FAN', no: 6, pose: { face: 'cute', drawing: true } }),
  });
}

// ---- 25. "Sca-to-li-no! Sca-to-li-NO!" — she hops on every syllable; crayon-coloured syllable bubbles
const SYL_COLS = ['#FF5FA8', '#3D8BFF', '#2FBF4F', '#FFB020'];
function shSing(t) {
  const W1 = b[3].words[0], W2 = b[3].words[1];
  const syl = [];
  for (const [wd, t0, t1] of [W1, W2]) { const n = 4; for (let i = 0; i < n; i++) syl.push(t0 + (t1 - t0) * (i / n) * (i === 3 ? 0.92 : 1)); }
  const cam = camKeys(t, [[C.sing, camAt(560, 760, 1.85)], [W2[1] - 0.05, camAt(560, 750, 1.95)], [W2[1] + 0.05, camAt(540, 740, 2.3)], [C.bed, camAt(540, 735, 2.4)]], ease.out);
  let hopv = 0;
  for (const s0 of syl) if (t >= s0 && t < s0 + 0.3) hopv = Math.sin(((t - s0) / 0.3) * Math.PI);
  const big = t > syl[7] - 0.05;
  const pose = { ...LULU, drawing: true, lift: 46 * hopv + (big ? 30 * bump(t, syl[7], syl[7] + 0.4) : 0), lean: 8 * Math.sin(t * 9), face: { name: 'joy', eyes: { type: big ? 'star' : 'happy' } } };
  let g = luluRoom(t, cam, { time: 'evening' }, '', actor('lulu', t, pose));
  const head = toScr(cam, LULU.x, LULU.y - 250);
  const TXT = ['SCA', 'TO', 'LI', 'NO!', 'SCA', 'TO', 'LI', 'NO!!'];
  syl.forEach((s0, i) => {
    const second = i >= 4, j = i % 4;
    const ang = -150 + j * 40, r = second ? 480 : 380;
    const x = head.x + 120 + Math.cos(ang * Math.PI / 180) * r * 0.9 + (second ? 0 : 0), y = head.y - 60 + Math.sin(ang * Math.PI / 180) * r * 0.55 + (second ? -40 : 0);
    const k = seg(t, s0 - 0.04, s0 + 0.2) * (second ? 1 : 1 - seg(t, syl[4] - 0.1, syl[4] + 0.1));
    g += E.sylBubble(x + 380, y + 60, TXT[i], k, SYL_COLS[j], (j - 1.5) * 8, second && j === 3 ? 140 : 88);
  });
  g += E.notes(t, head.x - 120, head.y - 40, 4, '#FF5FA8', 1);
  if (big) g += zoomLines(head.x + 200, head.y, 0.6 * (1 - seg(t, syl[7] + 0.2, syl[7] + 0.9)), t, '#FFFFFF', 20, 420);
  return g;
}

// ---- 26. "She made him a little bed. Out of a box. For a box." — the shoe-box bed; BOX → BOX arrows; Lulu peeks in
function shBed(t) {
  const tOut = w(b[4], 'Out'), tFor = w(b[4], 'For');
  const cam = camKeys(t, [[C.bed, { zoom: 3.0, x: 200, y: 330 }], [C.school, { zoom: 3.45, x: 210, y: 336 }]], ease.inOut);
  const sp = LUR.shoebox;
  // the crayon portrait propped on the pillow + a name tag on the box
  let inner = X.crayonDrawing({ x: sp.x + 4, y: sp.y - 92, s: 0.2, rot: -4 });
  inner += S.g(S.rect(-44, -12, 88, 24, 4, ol('#FFFDF0', 2.5)) + S.el('text', { x: 0, y: 6, 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': 14, fill: '#E8505B', 'text-anchor': 'middle' }, 'SCATOLINO'), tf(sp.x + 30, sp.y - 6, 1, 3));
  let g = luluRoom(t, cam, { time: 'evening' }, '', '', inner);
  const box = toScr(cam, sp.x - 40, sp.y - 30), pic = toScr(cam, sp.x + 4, sp.y - 100);
  g += E.arrowLabel(330, 300, box.x - 40, box.y, 'BOX', seg(t, tOut - 0.05, tOut + 0.3), { bg: '#FF5FA8', bend: 80 });
  g += E.arrowLabel(1560, 260, pic.x + 60, pic.y - 20, 'BOX', seg(t, tFor - 0.05, tFor + 0.3), { bg: '#3D8BFF', bend: -80, rot: 6 });
  // Lulu peeks in from the right in the beat
  const pk = ease.outBack(seg(t, b[4].b + 0.15, b[4].b + 0.5));
  if (pk > 0) { g += actor('lulu', t, { x: lerp(2300, 1640, pk), y: 1560, s: 1.45, volume: false, turn: -0.5, face: { name: 'love', fx: ['hearts'] } }); }
  return g;
}

// ---- 27. "At school, there's Mia..." — the hallway (pan) → Mia at her locker; FREEZE: MIA · EPIC · HATES BRAINROTS
const MIA = { x: 470, y: 900, s: 0.48 };
function hall(t, cam, o, after = '', back = '') { return ST.schoolHall.compose(t, cam, { crowd: 0.8, ...o }, { back, after }); }
function shSchool(t) {
  const cam = camKeys(t, [[C.school, ST.camAt(-500, 560, 1.0)], [C.mia, ST.camAt(300, 560, 1.15)]], ease.inOut);
  let after = '';
  for (let i = 0; i < 3; i++) { const x = -900 + i * 380 + (t - C.school) * 120; after += K.draw.kid(20 + i, { x, y: 975, s: 0.5, view: 'side', flip: true, ...AC.walk((t + i) * 8) }); }
  after += actor('mia', t, { ...MIA, book: 'open', face: 'deadpan', turn: 0.3 });
  let g = hall(t, cam, {}, after);
  if (t < C.school + 0.15) g += K.C.pixelWipe(seg(t, C.school - 0.1, C.school + 0.3), 'reveal');
  return g;
}
function drawMia(t) {
  const tDumb = w(b[5], 'dumbest'), tInv = w(b[5], 'invented');
  const cam = camKeys(t, [[C.mia, ST.camAt(560, 600, 1.5)], [C.miaFreeze, ST.camAt(560, 600, 1.6)], [C.miaThaw + 0.25, ST.camAt(640, 620, 1.4)], [C.banana, ST.camAt(660, 620, 1.45)]], ease.inOut);
  const roll = bump(t, tDumb - 0.05, tDumb + 0.9);
  const shut = t > tInv;
  const face = { name: 'deadpan', eyes: { look: [0.2 * (1 - roll), -1 * roll], upper: 0.45 } };
  let after = actor('mia', t, { ...MIA, book: shut ? true : 'open', face, turn: 0.25, headRot: -6 * roll });
  // two kids dance past in front with a toaster-tiger toy
  if (t > C.miaThaw) {
    const u = seg(t, C.miaThaw, C.banana);
    const x0 = lerp(1500, 750, u);
    after += K.draw.kid(0, { x: x0, y: 1000, s: 0.52, view: 'side', ...AC.walk(t * 9), armL: 150, armR: 150 + 20 * Math.sin(t * 12), face: 'joy' });
    after += BR.tostapane({ x: x0 - 10, y: 1000 - 0.52 * 1050 + 20 * Math.sin(t * 12), s: 0.42, t, pose: 'idle' });
    after += K.draw.kid(2, { x: x0 + 260, y: 1000, s: 0.52, view: 'side', ...AC.walk(t * 9 + 1.5), armL: 120 + 40 * Math.sin(t * 10), armR: 120 - 40 * Math.sin(t * 10), face: 'excited' });
  }
  let g = hall(t, cam, {}, after);
  if (shut && t < tInv + 0.5) { const p = toScr(cam, MIA.x + 40, MIA.y - 330); g += K.bang('SNAP!', p.x + 160, p.y - 60, pop(t, tInv, 0.18) * (1 - seg(t, tInv + 0.3, tInv + 0.5)), 80, -8, '#FFFFFF'); }
  return g;
}
function shMia(t) {
  return E.freezeIntro(t, C.miaFreeze, C.miaThaw, drawMia, {
    col: '#6A2AA8', col2: '#A24BFF', side: 'right', banner: 'NEW CHARACTER!', bannerCol: '#A24BFF',
    card: freezeCard('mia', { name: 'MIA', rarity: 'epic', ability: 'HATES BRAINROTS', no: 3, pose: { face: 'deadpan', book: true } }),
  });
}

// ---- 28. "A banana with legs is not a personality." — the kid's banana keychain; Mia deadpan; her eyes slide to the locker
function shBanana(t) {
  if (t < C.miaCU) {
    // close on the kid proudly holding up the banana-with-legs
    let g = S.rect(-20, -20, 1960, 1120, 0, { fill: '#7FD6E8' }) + E.dots(-20, -20, 1940, 1100, 60, 10, '#FFFFFF', 0.25);
    g += S.path(B.raysD(14, 1400, t * 20, 0.45), { fill: '#FFF6A0', opacity: 0.4, transform: 'translate(820 420)' });
    g += K.draw.kid(1, { x: 1350, y: 1900, s: 1.9, turn: -0.4, armL: 150, bendL: 20, face: { name: 'excited', eyes: { look: [-0.7, -0.5] } } });
    const sw = Math.sin(t * 4.5) * 14;
    g += ST.keychain('banana', 760, 90, 11, sw);
    g += B.twinkles([[560, 300, 30 * (0.6 + 0.4 * Math.sin(t * 7)), t * 40], [1080, 540, 24 * (0.6 + 0.4 * Math.sin(t * 6)), 0]], '#FFFFFF', 5);
    g += E.chip(1180, 250, 'GAMBANANA', '#FFB020', { size: 44, k: seg(t, C.banana + 0.15, C.banana + 0.45), rot: 5 });
    if (t < C.banana + 0.1) g += whip(t, C.banana, 1, 0.1);
    return g;
  }
  const tBeat = b[6].b + 0.15;
  const slide = ease.inOut(seg(t, tBeat, tBeat + 0.5));
  const cam = camKeys(t, [[C.miaCU, ST.camAt(MIA.x + 10, MIA.y - 380, 2.6)], [tBeat, ST.camAt(MIA.x + 10, MIA.y - 385, 2.75)], [C.locker, ST.camAt(MIA.x + 60, MIA.y - 380, 2.8)]], ease.inOut);
  const face = { name: slide > 0 ? 'sneaky' : 'deadpan', eyes: { look: [lerp(0.1, 0.95, slide), lerp(0, 0.2, slide)], upper: 0.5 } };
  let after = actor('mia', t, { ...MIA, book: true, face, turn: 0.25, volume: false });
  return hall(t, cam, { crowd: 0.5 }, after) + smash(t, C.miaCU, 0.08, 0.4);
}

// ---- 29. "She has eleven of them. She'd never admit it." — the locker of keychains; card flips to OWNS 11; SLAM
function shLocker(t) {
  const tHas = w(b[7], 'has'), tEl = w(b[7], 'eleven'), tAd = w(b[7], 'admit');
  const slam = seg(t, C.slam, C.slam + 0.12);
  const open = ease.out(seg(t, tHas - 0.25, tHas + 0.25)) * (1 - slam);
  if (t < C.slam + 0.35) {
    const cam = shakeAll(camKeys(t, [[C.locker, ST.camAt(600, 640, 3.0)], [tEl, ST.camAt(590, 650, 3.4)], [C.slam, ST.camAt(590, 650, 3.5)]], ease.inOut), t, [[C.slam + 0.1, 0.35, 26]]);
    let g = hall(t, cam, { crowd: 0, lockerOpen: open });
    const n = Math.round(lerp(1, 11, ease.out(seg(t, tEl - 0.1, w1(b[7], 'them')))));
    if (t > tEl - 0.1 && t < C.slam) g += E.countBadge(1560, 260, n, seg(t, tEl - 0.1, tEl + 0.2), t, 1.1);
    g += E.humanCard({ who: 'mia', t, x: 300, y: 500, s: 0.82, rot: -6, k: seg(t, C.locker, C.locker + 0.3), name: 'MIA', rarity: 'epic', ability: 'HATES BRAINROTS', abilityNew: 'OWNS 11', flip: seg(t, tEl, tEl + 0.6), no: 3, pose: { face: 'deadpan', book: true } });
    if (t > C.slam + 0.08) { g += K.bang('SLAM!', 960, 420, pop(t, C.slam + 0.08, 0.15), 170, -8, '#FF3B4E'); g += flashCol(t, C.slam + 0.08, 0.12, '#FFFFFF', 0.6); }
    return g;
  }
  // she stares straight at us
  const cam = camKeys(t, [[C.slam + 0.35, ST.camAt(MIA.x, MIA.y - 390, 2.9)], [C.chase, ST.camAt(MIA.x, MIA.y - 392, 3.05)]], ease.linear);
  let g = hall(t, cam, { crowd: 0.3 }, actor('mia', t, { ...MIA, book: true, turn: 0, face: { name: 'deadpan', eyes: { look: [0, 0], upper: 0.55 } }, volume: false }));
  g += E.chip(1380, 330, '...', '#5A2EA6', { size: 80, k: seg(t, tAd, tAd + 0.25), rot: 6 });
  return g;
}

// ---- 30. "And then there's Chase. The number one thief on every server." — he skates in; FREEZE: the WANTED poster
const CH = { x: 2500, y: 960, s: 0.5 };
function drawChase(t) {
  const tArr = w(b[8], 'Chase') - 0.05;
  const u = ease.out(seg(t, C.chase, tArr));
  const riding = t < tArr;
  const cam = camKeys(t, [[C.chase, ST.camAt(2700, 600, 1.25)], [tArr, ST.camAt(2560, 600, 1.45)], [C.chaseThaw + 0.2, ST.camAt(2560, 590, 1.55)], [C.open, ST.camAt(2560, 585, 1.6)]], ease.inOut);
  const x = lerp(3500, CH.x, u);
  let pose;
  if (riding) pose = { x, y: CH.y, s: CH.s, view: 'side', skateboard: true, lean: -8, armL: 40, armR: -30, face: 'smug' };
  else pose = { x: CH.x, y: CH.y, s: CH.s, turn: -0.15, skateboard: 'hold', armL: 12, bendL: -105, face: { name: 'smug', eyes: { look: [-0.3, 0] } }, ...boing(t, tArr, 0.2, 0.5) };
  let after = actor('chase', t, pose, { arms: !riding });
  let g = hall(t, cam, { crowd: 0.7 }, after);
  if (riding) g += streaks(t, 380, 900, 10, 7, '#FFFFFF', 0.45, 4000, 1);
  if (!riding && t < tArr + 0.4) { const p = toScr(cam, CH.x + 60, CH.y); g += K.C.dust(p.x, p.y - 20, tArr, t); }
  if (t < C.chase + 0.12) g += whip(t, C.chase, -1, 0.12);
  return g;
}
function shChase(t) {
  const tEv = w(b[8], 'every');
  return E.freezeIntro(t, C.chaseFreeze, C.chaseThaw, drawChase, {
    col: '#2A2A6A', col2: '#5A4AD0', side: 'right', banner: 'NEW CHARACTER!', bannerCol: '#FFB020', dx: 320,
    card: (tt, k) => E.wanted({ x: 1470, y: 560, s: 0.95, t: tt, k, rot: 5, stamp: seg(tt, tEv - 0.05, tEv + 0.3), stampText: 'EVERY SERVER' }),
  });
}

// ---- 31. "If your base isn't locked... it's his." — the open gate; chibi Chase dashes in
function shOpen(t) {
  const tHis = w(b[8], 'his');
  const cam = gcamKeys(t, [[C.open, { x: 960, y: 470, zoom: 1.85 }], [tHis, { x: 1000, y: 470, zoom: 2.0 }], [C.stolen, { x: 1020, y: 480, zoom: 1.95 }]]);
  const players = [];
  const k = seg(t, tHis - 0.6, tHis);
  if (k > 0) players.push({ who: 'chase', x: lerp(1800, 1160, ease.out(k)), y: 560, run: k < 1 ? t * 15 : null, face: 'smug', s: 1.0 });
  let g = B.gameScreen({ t, cam, players, hero: false, lockTimer: { value: 0, state: 'open' } });
  g += B.lockTimer({ x: 960, y: 230, s: 1.0, t, k: seg(t, w(b[8], 'locked') - 0.25, w(b[8], 'locked') + 0.1), value: 0, state: 'open', change: seg(t, w(b[8], 'locked'), w(b[8], 'locked') + 0.5) });
  if (t > tHis) g += flashCol(t, tHis, 0.25, '#FF3B4E', 0.35) + S.rect(0, 0, 1920, 1080, 0, { fill: '#FF1E3C', opacity: 0.08 });
  if (t < C.open + 0.1) g += whip(t, C.open, 1, 0.1);
  return g;
}

// ---- 32. "Your base was open, bro. That's not stealing. That's a gift. W." — YOUR BASE IS BEING STOLEN! chibi Chase + the Mythic
function chaseRun(t) {
  const t0 = C.stolen + 0.1, tGrab = C.stolen + 0.45, tGate = w(b[9], "That's") - 0.05, tW = w(b[9], 'W'), tOut = tW + 0.45;
  if (t < tGrab) return { x: lerp(1180, 1060, seg(t, t0, tGrab)), y: lerp(600, 660, seg(t, t0, tGrab)), run: t * 15, carry: null, flip: false };
  if (t < tGate) { const u = ease.inOut(seg(t, tGrab + 0.1, tGate)); return { x: lerp(1060, 980, u), y: lerp(660, 540, u), run: u < 1 ? t * 15 : null, carry: 'frigorifero', flip: false }; }
  if (t < tOut) return { x: 980, y: 540, run: null, carry: 'frigorifero', flip: false, wave: t > w(b[9], 'gift') - 0.2 ? 1 : 0 };
  const u = seg(t, tOut, tOut + 0.4);
  return { x: 980, y: lerp(540, 470, u), run: t * 15, carry: 'frigorifero', s: lerp(1, 0.7, u), op: 1 - u };
}
function shStolen(t) {
  const tGift = w(b[9], 'gift'), tW = w(b[9], 'W');
  const cam = gcamKeys(t, [[C.stolen, { x: 1080, y: 520, zoom: 1.5 }], [w(b[9], "That's"), { x: 1000, y: 330, zoom: 1.6 }], [tW, { x: 990, y: 320, zoom: 1.7 }], [C.noo, { x: 990, y: 315, zoom: 1.75 }]]);
  const base = B.DEFAULT_BASE.slice();
  if (t > C.stolen + 0.45) base[2] = null;
  const c = chaseRun(t);
  const players = [{ who: 'chase', x: c.x, y: c.y, run: c.run, carry: c.carry, flip: c.flip, face: 'smug', wave: c.wave, s: c.s ?? 1.0 }];
  let g = B.gameScreen({ t, cam, base, players, hero: false, lockTimer: { value: 0, state: 'open' } });
  // the gift bow on the stolen Mythic
  if (t > tGift - 0.1 && c.carry) { const p = g2s(cam, c.x, c.y - 300); g += E.giftBow(p.x, p.y, 0.6 * p.z, seg(t, tGift - 0.1, tGift + 0.2)); }
  g += B.baseAlarm({ t, k: 1 }) + E.stealBand(t, seg(t, C.stolen, C.stolen + 0.3), 150);
  const wk = seg(t, tW - 0.05, tW + 0.5);
  if (wk > 0) g += S.g(B.wlStamp('W', wk, t, 380), tf(1380, 720));
  if (t < C.stolen + 0.12) g += flashCol(t, C.stolen, 0.12, '#FF3B4E', 0.6);
  return S.g(g, E.shakeTf(t, [[tW, 0.4, 18]]));
}

// ---- 33. (beat) the hero's silent scream in the red alarm light
function shNoo(t) {
  const cam = shakeAll(camKeys(t, [[C.noo, camAt(1520, 640, 2.0)], [C.call, camAt(1520, 620, 2.4)]], ease.out), t, [[C.noo + 0.1, 0.8, 10]]);
  const pose = { armL: 160, armR: 160, bendL: 70, bendR: 70, headRot: 3 * Math.sin(t * 30), face: { name: 'scream', fx: ['sweat', 'sweat2'] } };
  let g = heroCU(t, { cam, headset: true, pose, glowCol: '#FF3B4E', glow: 1.5 });
  g += S.rect(0, 0, 1920, 1080, 0, { fill: '#FF1E3C', opacity: f(0.12 + 0.1 * Math.sin(t * 14)) });
  const hh = heroHead(cam);
  g += K.bang('NOOO!', hh.x - 520, hh.y - 160, pop(t, C.noo + 0.15, 0.2), 150, -10, '#FFFFFF');
  return g;
}

// ---- 34–36. the voice call (split screen): "And you still have a Scatolino? ... That's a huge L." / "He was my first one!" / "Exactly. Sell him."
function chaseCU(t, o = {}) {
  const cam = o.cam || ST.camAt(1010, 590, 2.1);
  const pose = { x: 1000, y: 1000, s: 0.5, turn: -0.15, volume: false, face: o.face, armL: o.armL, armR: o.armR, bendL: o.bendL, bendR: o.bendR, lean: o.lean, headRot: o.headRot, ...(o.pose || {}) };
  return ST.chaseHouse(t, { time: 'night' }, cam) + view(cam, actor('chase', t, pose, o.act || {}));
}
function shCall(t) {
  const l = b[10], tSca = w(l, 'Scatolino'), tOne = w(l, 'One'), tL = w(l, 'L'), tHL = w(l, 'L', 1);
  const laugh = t > tOne + 0.4 && t < tL - 0.1;
  const hug = seg(t, tHL - 0.05, tHL + 0.5);
  // left: the hero
  const lcam = camKeys(t, [[C.call, camAt(1500, 600, 2.2)], [C.firstOne, camAt(1500, 590, 2.35)]], ease.linear);
  const heroFace = t > tL ? { name: 'sad', eyes: { look: [0.6, 0] }, fx: t > tHL ? ['sweat'] : [] } : { name: 'angry', eyes: { look: [0.6, 0] } };
  const left = S.g(heroCU(t, { cam: lcam, headset: true, pose: { face: heroFace, turn: 0.1, volume: false } }), 'translate(-480 0)');
  const right = S.g(chaseCU(t, { face: laugh ? { name: 'joy', eyes: { type: 'happy' } } : 'smug', headRot: laugh ? 6 * Math.sin(t * 22) : 0, pose: { turn: -0.25 } }), 'translate(480 0)');
  const idL = S.uid('s02cl'), idR = S.uid('s02cr');
  let g = S.clipDef(idL, S.rect(0, 0, 960, 1080)) + S.clipDef(idR, S.rect(960, 0, 960, 1080));
  g += S.g(left, null, { 'clip-path': `url(#${idL})` }) + S.g(right, null, { 'clip-path': `url(#${idR})` });
  // overlays on Chase's side
  g += B.nameplate({ key: 'scatolino', x: 1440, y: 350, s: 1.15, t, k: seg(t, tSca - 0.05, tSca + 0.3), out: seg(t, tL - 0.3, tL), tail: false });
  g += S.g(B.chunky('?', 0, 0, 120, '#FFE14D'), tf(1800, 300, pop(t, tSca + 0.3, 0.25), 12));
  if (laugh) { for (let i = 0; i < 3; i++) g += K.bang('HA', 1110 + i * 330, 560 - (i % 2) * 130, pop(t, tOne + 0.45 + i * 0.18, 0.15), 100, -12 + i * 12, '#FFE14D'); }
  g += S.g(B.wlStamp('L', seg(t, tL - 0.05, tL + 0.45), t, 200), tf(800, 430));
  g += E.callFrame(t, { talkL: K.V.talking('YOU', t) ? 1 : 0, talkR: K.V.talking('CHASE', t) ? 1 : 0, k: seg(t, C.call, C.call + 0.3) });
  // the HUGE L crushes everything
  if (hug > 0) { g += S.rect(0, 0, 1920, 1080, 0, { fill: '#2A0610', opacity: f(0.5 * hug) }) + S.g(B.wlStamp('L', hug, t, 860), tf(960, 820)); g += flashCol(t, tHL, 0.15, '#FF3B4E', 0.5); }
  if (t < C.call + 0.15) g += K.C.pixelWipe(seg(t, C.call - 0.15, C.call + 0.25), 'reveal');
  return S.g(g, E.shakeTf(t, [[tHL, 0.5, 26], [tL, 0.3, 10]]));
}
function shFirstOne(t) {
  const tF = w(b[11], 'first');
  const cam = camKeys(t, [[C.firstOne, camAt(1520, 640, 2.1)], [tF - 0.05, camAt(1520, 640, 2.15)], [tF + 0.12, camAt(1490, 600, 2.75)], [C.sell, camAt(1490, 600, 2.8)]], ease.out);
  const pose = { lean: 6, armL: 40, armR: 40, bendL: -60, bendR: -60, face: { name: 'angry', fx: ['anger'] } };
  let g = heroCU(t, { cam, headset: true, pose, act: { energy: 1.4 } });
  return g + smash(t, C.firstOne, 0.08, 0.4) + smash(t, tF + 0.05, 0.08, 0.35);
}
function shSell(t) {
  const tSell = w(b[12], 'Sell'), tHang = b[12].b - 0.06;
  const cam = camKeys(t, [[C.sell, ST.camAt(1010, 590, 2.3)], [tSell, ST.camAt(1000, 585, 2.6)], [C.night, ST.camAt(1000, 585, 2.7)]], ease.out);
  const pt = seg(t, tSell - 0.15, tSell + 0.1);
  let g = chaseCU(t, { cam, face: { name: 'smug', eyes: { look: [0, 0] } }, armR: lerp(20, 100, pt), bendR: lerp(0, -20, pt), lean: 4 * pt, pose: { turn: -0.1 }, act: { arms: false } });
  g += S.g(B.button({ x: 0, y: 0, w: 300, h: 100, label: 'SELL', col: '#FF3B4E', size: 56, glow: 1 }), tf(1560, 300, pop(t, tSell, 0.25), 8));
  g += E.callFrame(t, { single: true, talkR: K.V.talking('CHASE', t) ? 1 : 0, hang: seg(t, tHang, tHang + 0.3) });
  if (t < C.sell + 0.1) g += whip(t, C.sell, 1, 0.1);
  return g;
}

// ---- 37. "But tonight, at midnight, there's an event." — the house at night → the desk clock → the monitor
function shNight(t) {
  const HX = H.SPOTS.houseExterior;
  const cam = camKeys(t, [[C.night, { zoom: 1.0, x: 0, y: 0 }], [C.clock, { zoom: 1.8, x: 120, y: -40 }]], ease.inOut);
  let g = H.houseExterior(t, cam, { time: 'night' });
  if (t < C.night + 0.4) g += S.rect(0, 0, 1920, 1080, 0, { fill: '#05040F', opacity: f(1 - seg(t, C.night, C.night + 0.4)) });
  return g;
}
function shClock(t) {
  const cam = camKeys(t, [[C.clock, { zoom: 4.6, x: -188, y: 24 }], [C.event, { zoom: 5.2, x: -188, y: 24 }]], ease.out);
  const tm = w(b[13], 'midnight');
  let g = bedroom(t, cam, { time: 'night', clock: '23:41', screen: monitorGame(t, { ...LITE_N, event: 'luckySoon', eventSec: 1140 }) });
  g += E.chip(1300, 300, 'MIDNIGHT = 00:00', '#5A2EA6', { size: 44, k: seg(t, tm, tm + 0.3), rot: 5 });
  return g + smash(t, C.clock, 0.08, 0.4);
}
function shEvent(t) {
  const cam = camKeys(t, [[C.event, { zoom: 3.6, x: 10, y: -180 }], [C.lucky, { zoom: 4.2, x: 10, y: -190 }]], ease.inOut);
  return bedroom(t, cam, { time: 'night', clock: '23:41', screen: monitorGame(t, { base: NIGHT_BASE, event: 'luckySoon', eventSec: 1140 - (t - C.event) }) }) + whip(t, C.event, -1, 0.1);
}

// ---- 38. "Lucky Hour. A thousand times more luck." — the LUCKY HOUR event banner, full screen; LUCK ×1000 on "thousand"
function shLucky(t) {
  const l = b[13], tL = w(l, 'Lucky'), tTh = w(l, 'thousand'), tLuck = w(l, 'luck');
  let g = raysBg(960, 500, t, B.rainbowAt(t * 0.2), '#1C0F3A', 0.2, 20, 10);
  const st = []; for (let i = 0; i < 40; i++) st.push([hash(i * 3.3) * 1920, hash(i * 7.7) * 1080, 6 + 8 * Math.abs(Math.sin(t * 2 + i))]);
  g += B.twinkles(st.map((p) => [p[0], p[1], p[2], 0]), '#FFFFFF', 2);
  // the k curve: title on "Lucky", the LUCK chip on "thousand"
  const k = t < tTh - 0.1 ? 0.55 * seg(t, tL - 0.1, tL + 0.35) : lerp(0.55, 1, seg(t, tTh - 0.1, tTh + 0.3));
  // clovers rain after "thousand" (behind the banner)
  if (t > tTh) for (let i = 0; i < 16; i++) { const ph = ((t - tTh) * (0.5 + 0.4 * hash(i)) + hash(i * 3)) % 1; g += B.clover(hash(i * 5.3) * 1920, -80 + ph * 1240, 0.8 + hash(i) * 0.6, t * 90 * (hash(i) - 0.5)); }
  g += B.luckyHour({ t, x: 960, y: 430, s: 1.55, k });
  if (t > tLuck) g += zoomLines(960, 430, 0.5 * (1 - seg(t, tLuck + 0.2, tLuck + 0.9)), t, '#FFE14D', 24, 600);
  g += smash(t, tL - 0.05, 0.12, 0.6) + smash(t, tTh, 0.1, 0.4);
  return g;
}

// ---- 39. "Tonight... I'm getting a Secret." — pajamas, the headset goes on; push into his eyes, a rainbow glint on "Secret"
function shTonight(t) {
  const tT = w(b[14], 'Tonight'), tG = w(b[14], "I'm"), tS = w(b[14], 'Secret');
  const cam = camKeys(t, [[C.tonight, camAt(1520, 640, 1.9)], [tG, camAt(1515, 600, 2.3)], [C.end, camAt(1505, 560, 3.4)]], ease.inOut);
  const hs = seg(t, tT, tT + 0.6);
  const up = bump(t, tT - 0.1, tT + 0.7);
  const pose = { pajamas: true, headset: hs, armL: lerp(24, 120, up), armR: lerp(24, 120, up), bendL: lerp(-100, 60, up), bendR: lerp(-100, 60, up), face: { name: 'determined', eyes: t > tS ? { type: 'star' } : { look: [0, -0.1] } } };
  let g = heroCU(t, { cam, time: 'night', pose, act: { arms: false }, glowCol: B.rainbowAt(t * 0.3), glow: 0.55, lightK: 0.5 });
  const hh = heroHead(cam);
  if (t > tS) g += B.twinkles([[hh.x - 120, hh.y - 40, 40 * bump(t, tS, tS + 0.6), t * 90], [hh.x + 110, hh.y - 50, 34 * bump(t, tS + 0.08, tS + 0.7), 0]], '#FFFFFF', 5);
  if (t < C.tonight + 0.2) g += S.rect(0, 0, 1920, 1080, 0, { fill: '#FFFFFF', opacity: f(0.7 * (1 - seg(t, C.tonight, C.tonight + 0.2))) });
  return g;
}

// ---- 40. (beat → SC 03) the back of his head at the glowing monitor; the clock reads 23:59
function shEnd(t) {
  const cam = camKeys(t, [[C.end, camAt(960, 460, 1.5)], [RANGE[1], camAt(965, 420, 1.85)]], ease.inOut);
  const set = { time: 'night', clock: '23:59', screen: monitorGame(t, { ...LITE_N, event: 'luckySoon', eventSec: Math.max(1, 59 - (t - C.end) * 2) }) };
  const seated = actor('you', t, H.seatPose(BRM.chair, 1, { pajamas: true, headset: true, headRot: 2 * Math.sin(t * 2) }));
  let g = bedroom(t, cam, set, seated);
  if (t < C.end + 0.2) g += K.C.whiteFlash(0.5 * (1 - seg(t, C.end, C.end + 0.2)));
  return g;
}

// ================================================================= the timeline of shots
const SHOTS = [
  [C.you, shYou], [C.monitor, shMonitor], [C.game, shBelt], [C.buy, shBuy], [C.money, shMoney], [C.ladder, shLadder], [C.secret, shNobody],
  [C.days, shDays], [C.catch, shCatch], [C.lock, shLock], [C.base, shBase], [C.chant, shChant], [C.theory, shTheory], [C.dollar, shDollar],
  [C.first, shFirst], [C.never, shNever], [C.dad, shDad], [C.shark, shShark], [C.notShark, shNotShark], [C.tablet, shTablet], [C.better, shBetter],
  [C.stick, shStick], [C.back, shBack], [C.lulu, shLulu], [C.sing, shSing], [C.bed, shBed], [C.school, shSchool], [C.mia, shMia],
  [C.banana, shBanana], [C.locker, shLocker], [C.chase, shChase], [C.open, shOpen], [C.stolen, shStolen], [C.noo, shNoo], [C.call, shCall],
  [C.firstOne, shFirstOne], [C.sell, shSell], [C.night, shNight], [C.clock, shClock], [C.event, shEvent], [C.lucky, shLucky], [C.tonight, shTonight],
  [C.end, shEnd],
];
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; }

const NIGHT0 = C.night;
module.exports = {
  C, SHOTS,
  scene(t) { return shotAt(t)[1](t); },
  look(t) {
    const fn = shotAt(t)[1];
    if (fn === shStick) return { grade: 'warm', vignette: 1 };
    if (t >= NIGHT0 && fn !== shLucky) return { grade: fn === shNight ? 'night' : 'cool', vignette: 0.9 };
    if ([shBelt, shBuy, shMoney, shCatch, shLock, shBase, shOpen, shStolen, shLadder, shNobody, shLucky, shTablet].includes(fn)) return { grade: null, vignette: 0.5 };
    return { grade: 'warm', vignette: 0.8 };
  },
  captionY() { return 1010; },
};
