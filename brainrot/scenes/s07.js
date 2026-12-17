// SC 07 · THE TRADE (469.98 … 530.64). Black → CLICK: a spotlight on the cafeteria trade table; Chase skids onto the stool
// opposite: "Trade offer." — "My Mythic..." (the LAMPADINA card SLAPS down, mythic aura) "...for your Scatolino." (a jelly
// pointer + nameplate over the tiny box on the table). "For SCATOLINO?" (smash-zoom) "He makes one dollar a second!" (one tiny
// coin: +$1, a $1/s chip). "Exactly. W or L?" — the TRADE window slams in over the table, the W/L needle swings. The whole
// cafeteria stands: "W! W! W!" (chat bubbles, a big green W on every chant, the crowd's verdict stamp). Mia, quietly, in her own
// light: "It's an L. Trust me." (one red L bubble). "Forty thousand dollars a second." — over the hero's shoulder the Mythic
// panel rains coins, the counter rolls; "For a box." — Scatolino looks up at you; "It was the easiest decision of your life." —
// the finger drifts to ACCEPT... "...Deal." (press, READY ticks, TRADE ACCEPTED, silence). Chase walks off with Scatolino under
// his arm; the box looks back: "Sca... to... li... no..." (hold); the hero alone in the shrinking light with a card that pays
// $40,000 a second. Home: Lulu over the empty shoe-box bed: "Where's Scatolino?" — "I... traded him. For a Mythic." (he holds
// the card up) "It's way better, Lulu." — "He wasn't a MYTHIC. He was MINE." (she hugs the empty box) "He was OURS." (wail) —
// her door SLAMS in the hallway, silence. The huge snail glides out from behind the house: RENTAL · 1 HOUR → EXPIRED, and away
// down the street. "That's an L." (stamp) "That's a HUGE L." (a giant red L crashes onto the lawn). "You traded your sister's
// best friend..." (a memory polaroid: Lulu + Scatolino at the tea party) "...for a snail you didn't even get to keep." — pull
// back: the hero alone on the sidewalk at dusk, the slime trail leading away, Lulu's window glowing pink; fade toward midnight.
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
const { tf, TS, TFS, pop, scl, fade, shakeAll, boing, camAt, toScr, camKeys, whip, smash, flashCol, zoomLines, letterbox, dim, wash, clipRect } = E;

const A = Array.from({ length: 14 }, (_, i) => L('07.' + i));
const T0 = K.V.scene('SC 07').start, END = K.V.scene('SC 08').start;     // == main.js RANGES for SC 07
const w = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;

// ================================================================= beats (all from the voice)
const tSpot = T0 + 0.1, tSit = T0 + 0.05;
const tOffer = w(0, 'Trade'), tMythic = w(0, 'Mythic'), tSlap = tMythic + 0.12, tScaW = w(0, 'Scatolino');
const tSCAT = w(1, 'SCATOLINO'), tDollar = w(1, 'dollar'), tSecond = w(1, 'second');
const tExactly = A[2].a, tW = w(2, 'W'), tL = w(2, 'L');
const tW1 = w(3, 'W'), tW2 = w(3, 'W', 1), tW3 = w(3, 'W', 2);
const tMiaL = w(4, 'L'), tTrust = w(4, 'Trust');
const tForty = w(5, 'Forty'), tBox = w(5, 'box'), tEasiest = w(5, 'easiest'), tLife = w(5, 'life');
const tDeal = A[6].a, tPress = tDeal + 0.45;
const tScoop = tPress + 1.05;                            // Chase scoops Scatolino off the table
const tSca = [w(7, 'Sca'), w(7, 'to'), w(7, 'li'), w(7, 'no')];
const tWhere = A[8].a;
const tTraded = w(9, 'traded'), tMythic9 = w(9, 'Mythic'), tBetter = w(9, 'better');
const tMYTHIC = w(10, 'MYTHIC'), tMINE = w(10, 'MINE'), tOURS = w(10, 'OURS');
const tMythicQ = w(11, 'Mythic'), tRental = w(11, 'rental'), tOne = w(11, 'One'), tHour = w1(11, 'hour');
const tL1 = w(12, 'L'), tHUGE = w(12, 'HUGE'), tL2 = w(12, 'L', 1);
const tSister = w(13, "sister's"), tFriend = w(13, 'friend'), tSnail = w(13, 'snail'), tKeep = w(13, 'keep');

// ================================================================= the cut list
const CUT = {};
CUT.spot = T0;
CUT.card = w(0, 'My') - 0.1;
CUT.forSca = A[1].a - 0.12;
CUT.dollar = w(1, 'He') - 0.1;
CUT.exactly = A[2].a - 0.1;
CUT.wl = tW - 0.15;
CUT.chant1 = A[3].a - 0.1;
CUT.chant2 = tW2 - 0.05;
CUT.verdict = A[3].b + 0.1;
CUT.mia = A[4].a - 0.1;
CUT.forty = A[5].a - 0.1;
CUT.box = w(5, 'For') - 0.1;
CUT.easiest = w(5, 'It') - 0.12;
CUT.accepted = tPress + 0.6;
CUT.goodbye = A[7].a - 0.12;
CUT.alone = A[7].b + 0.45;
CUT.where = A[8].a - 0.2;
CUT.traded = A[9].a - 0.1;
CUT.better = w(9, "It's") - 0.1;
CUT.mythicNo = A[10].a - 0.1;
CUT.mine = w(10, 'He', 1) - 0.1;
CUT.ours = w(10, 'He', 2) - 0.1;
CUT.slam = A[10].b + 0.3;
CUT.rental = A[11].a - 0.15;
CUT.away = A[11].b + 0.2;
CUT.L1 = A[12].a - 0.12;
CUT.hugeL = w(12, "That's", 1) - 0.1;
CUT.sister = A[13].a - 0.1;
CUT.keep = w(13, 'for') - 0.1;
{
  const ks = Object.keys(CUT);
  for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.2) CUT[ks[i]] = CUT[ks[i - 1]] + 0.2;
}
const tSlamDoor = CUT.slam + 0.14;

// ================================================================= the trade table
const TR = ST.SPOTS.cafeteria.trade;
const NV = { volume: false };
const SCA = { x: 792, y: TR.table.top, s: 0.52 };
const CARD = { x: 1010, y: 776, s: 0.3, rot: -6 };
const heroSeat = (t, o = {}) => ({ x: TR.hero.x, y: TR.hero.y, s: TR.hero.s, view: 'side', flip: true, ...TR.hero.pose, t, ...o });
const heroSeat34 = (t, o = {}) => ({ x: TR.hero.x, y: TR.hero.y, s: TR.hero.s, turn: 0.55, bodyY: 150, t, ...o });
const chaseSeat = (t, o = {}) => ({ x: TR.chase.x, y: TR.chase.y, s: TR.chase.s, view: 'side', ...TR.chase.pose, t, ...o });
const chaseSeat34 = (t, o = {}) => ({ x: TR.chase.x, y: TR.chase.y, s: TR.chase.s, turn: -0.55, bodyY: 150, t, ...o });
// the set: o { spot, crowd, stand, chant }; parts { back (Mia / people behind the stools), seat (hero + Chase), after (table props) }
function trade(t, cam, o = {}, parts = {}) {
  return ST.cafeteria.compose(t, { view: 'trade', spotlight: o.spot ?? 1, crowd: o.crowd ?? 0.85, stand: o.stand ?? 0, chant: o.chant ?? 0 }, [parts.back || '', parts.seat || ''], parts.after || '', cam);
}
function sca(t, o = {}) { return BR.scatolino({ ...SCA, t, ...o }); }
function mythicCard(t, o = {}) {
  const c = { ...CARD, ...o };
  return B.card({ key: 'lampadina', x: c.x, y: c.y, s: c.s, rot: c.rot, t, k: 1, glow: o.glow ?? 1 });
}
const crowdStand = (t) => ease.inOut(seg(t, tL - 0.1, tL + 0.5));
const chantK = (t) => (t > tW1 - 0.2 && t < A[3].b + 0.9 ? 1 : 0);
// the crowd's W bubbles (screen space)
function bubbles(t, o = {}) {
  return B.wOrL({ x: o.x ?? 960, y: o.y ?? 560, t, t0: tW1 - 0.25, rate: o.rate ?? 9, votes: 0.96, spread: o.spread ?? 820, life: 1.8, s: o.s ?? 1, max: 28 });
}

// ================================================================= SHOTS
// ---- 1. "Trade offer." — black → CLICK, the spotlight; Chase skids onto the stool opposite
function shSpot(t) {
  const cam = camKeys(t, [[CUT.spot, camAt(960, 640, 1.12)], [CUT.card, camAt(960, 630, 1.22)]], ease.out);
  const slide = ease.out(seg(t, tSit, tSit + 0.35));
  const ch = chaseSeat(t, { x: lerp(1820, TR.chase.x, slide), lean: -10 * (1 - slide) + 6 * bump(t, tSit + 0.3, tSit + 0.6), face: { name: 'smug', eyes: { upper: 0.3 } } });
  const hero = heroSeat(t, { face: t < tSit + 0.4 ? { name: 'happy', mouth: 'smallSmile' } : { name: 'confused', eyes: { look: [1, 0] } }, ...boing(t, tSit + 0.4, 0.1, 0.5) });
  const seat = actor('you', t, hero) + actor('chase', t, ch, { energy: 0.8 });
  let o = trade(t, cam, { spot: 1 }, { seat, after: sca(t, { face: t > tSit + 0.4 ? 'curious' : 'happy', look: [0.7, -0.2] }) });
  if (t > tSit + 0.1 && t < tSit + 0.6) { const p = toScr(cam, TR.chase.x + 80, 980); o += K.bang('SKRRT!', p.x + 120, p.y - 220, pop(t, tSit + 0.1, 0.14) * (1 - seg(t, tSit + 0.45, tSit + 0.6)), 60, 8, '#FFFFFF'); }
  // black until the light clicks on
  if (t < tSpot) o += S.rect(0, 0, 1920, 1080, 0, { fill: '#05060A' });
  else o += flashCol(t, tSpot, 0.16, '#FFF6C8', 0.5);
  return o;
}
// ---- 2. "My Mythic... for your Scatolino." — the card SLAPS down; the pointer + nameplate over the tiny box
function shCard(t) {
  const cam = shakeAll(camKeys(t, [[CUT.card, camAt(1000, 800, 2.45)], [tScaW - 0.2, camAt(990, 800, 2.5)], [tScaW + 0.25, camAt(880, 805, 2.6)], [CUT.forSca, camAt(870, 805, 2.65)]], ease.inOut), t, [[tSlap, 0.35, 16]]);
  const fall = ease.in(seg(t, tSlap - 0.25, tSlap));
  const cardSvg = t < tSlap - 0.25 ? '' : S.g(mythicCard(t, { x: 0, y: 0, rot: 0 }), tf(CARD.x + 40 * (1 - fall), lerp(420, CARD.y, fall), t > tSlap ? boing(t, tSlap, 0.12, 0.5).sy : 1, lerp(-30, CARD.rot, fall)));
  const look = t < tSlap ? [0.6, -0.4] : t < tScaW ? [1, -0.2] : [0.3, -1];
  const scaSvg = sca(t, { face: t > tScaW + 0.1 ? { name: 'confused', eye: { look } } : { name: 'curious', eye: { look } }, ...(t > tSlap ? { lean: 6 * bump(t, tSlap, tSlap + 0.4) } : {}) });
  const ch = chaseSeat(t, { ...NV, face: { name: 'smug', eyes: { upper: 0.3 } } });
  let after = scaSvg + cardSvg;
  after += E.impact(CARD.x, TR.table.top, seg(t, tSlap, tSlap + 0.45), 220);
  const pk = seg(t, tScaW - 0.05, tScaW + 0.3);
  if (pk > 0) after += E.pointer(SCA.x, SCA.y - 82, t, pk, B.P.lemon, 0.55) + B.nameplate({ key: 'scatolino', x: SCA.x, y: SCA.y - 150, s: 0.42, k: pk, t });
  let o = trade(t, cam, { spot: 1 }, { seat: actor('you', t, heroSeat(t, { ...NV, face: { name: 'shocked', eyes: { look: [1, 0.4] } } })) + actor('chase', t, ch, { energy: 0.6 }), after });
  if (t > tSlap && t < tSlap + 0.55) o += K.bang('SLAP!', 1420, 300, pop(t, tSlap, 0.14) * (1 - seg(t, tSlap + 0.4, tSlap + 0.55)), 120, 8, '#FFFFFF');
  return o + flashCol(t, tSlap, 0.18, '#FF3D6E', 0.35);
}
// ---- 3. "For SCATOLINO?" — the hero, 3/4, smash-zoom on the name
function shForSca(t) {
  const cam = shakeAll(camKeys(t, [[CUT.forSca, camAt(640, 630, 1.75)], [tSCAT - 0.05, camAt(645, 625, 1.8)], [tSCAT + 0.12, camAt(660, 600, 2.45)], [CUT.dollar, camAt(660, 600, 2.5)]], ease.out), t, [[tSCAT, 0.35, 14]]);
  const hero = heroSeat34(t, { ...NV, lean: -6 * ease.out(seg(t, tSCAT - 0.1, tSCAT + 0.2)), face: { name: 'shocked', eyes: { look: [0.6, 0.2] } } });
  let o = trade(t, cam, { spot: 1 }, { seat: actor('you', t, hero, { energy: 1.4 }), after: sca(t, { face: 'shocked' }) + mythicCard(t) });
  const p = toScr(cam, TR.hero.x + 30, 560);
  return o + zoomLines(p.x, p.y, 0.6 * (1 - seg(t, tSCAT + 0.3, tSCAT + 0.9)) * (t > tSCAT ? 1 : 0), t, '#FFFFFF', 22, 420) + smash(t, tSCAT + 0.1, 0.1, 0.5);
}
// ---- 4. "He makes one dollar a second!" — Scatolino close: ONE tiny coin (+$1), proud; the $1/s chip
function shDollar(t) {
  const cam = camKeys(t, [[CUT.dollar, camAt(800, 790, 3.1)], [CUT.exactly, camAt(800, 780, 3.35)]], ease.inOut);
  const proud = t > tDollar + 0.1;
  let after = sca(t, { face: proud ? 'proud' : 'happy', hop: seg(t, tDollar - 0.1, tDollar + 0.35), pose: t > tDollar - 0.1 && t < tDollar + 0.35 ? 'hop' : 'stand' }) + mythicCard(t);
  const a = BR.anchor('scatolino', { ...SCA, t }, 'coin');
  after += B.coinPop({ x: a.x, y: a.y, age: t - tDollar, value: 1, s: 0.55 });
  after += B.perSec({ x: SCA.x, y: SCA.y - 100, value: 1, t, s: 0.32, k: seg(t, tSecond - 0.05, tSecond + 0.3), rarity: 'common' });
  return trade(t, cam, { spot: 1 }, { seat: actor('you', t, heroSeat(t, { ...NV, face: 'shocked' }), { energy: 1.2 }), after });
}
// ---- 5. "Exactly." — Chase, 3/4, leaning back, palms up
function shExactly(t) {
  const cam = camKeys(t, [[CUT.exactly, camAt(1290, 630, 1.75)], [CUT.wl, camAt(1285, 625, 1.9)]], ease.inOut);
  const spread = ease.outBack(seg(t, tExactly - 0.05, tExactly + 0.35));
  const ch = chaseSeat34(t, { ...NV, lean: 6 * spread, armL: 20 + 60 * spread, armR: 20 + 60 * spread, bendL: 60 * spread, bendR: 60 * spread, face: { name: 'smug', eyes: { upper: 0.3, look: [-0.8, 0] } } });
  return trade(t, cam, { spot: 1 }, { seat: actor('chase', t, ch, { arms: false }), after: mythicCard(t) + sca(t) });
}
// ---- 6. "W or L?" — the TRADE window slams in over the table; the needle swings; the crowd starts to rise
function tradeWin(t, o = {}) {
  const meter = t < tL ? 0.86 : t < tL + 0.35 ? lerp(0.86, 0.12, ease.inOut(seg(t, tL, tL + 0.3))) : lerp(0.12, 0.92, ease.inOut(seg(t, tL + 0.35, tL + 0.9)));
  return B.tradeWindow({ t, x: o.x ?? 960, y: o.y ?? 330, s: o.s ?? 0.62, left: { key: 'scatolino' }, right: { key: 'lampadina' }, k: o.k ?? 1, meter: o.meter ?? meter, verdict: o.verdict, vk: o.vk, accept: o.accept || 0 });
}
function shWL(t) {
  const cam = shakeAll(camKeys(t, [[CUT.wl, camAt(960, 600, 1.0)], [CUT.chant1, camAt(960, 590, 1.06)]], ease.out), t, [[tW, 0.3, 10]]);
  const ch = chaseSeat(t, { lean: -8 * ease.out(seg(t, tW - 0.2, tW + 0.2)), face: { name: 'smug', eyes: { upper: 0.25 } } });
  const seat = actor('you', t, heroSeat(t, { face: { name: 'nervous', eyes: { look: [0.2, -1] }, fx: ['sweat'] } })) + actor('chase', t, ch);
  let o = trade(t, cam, { spot: 1, stand: crowdStand(t) }, { back: actor('mia', t, { ...TR.mia, face: { name: 'deadpan', eyes: { look: [0.7, -0.6] } } }), seat, after: sca(t, { face: 'confused', look: [0.3, -1] }) + mythicCard(t) });
  o += S.g(tradeWin(t, { k: seg(t, tW - 0.12, tW + 0.3), x: 0, y: 0, s: 1 }), tf(toScr(cam, 960, 330).x, toScr(cam, 960, 330).y, 0.62 * cam.zoom));
  return o;
}
// ---- 7. "W! W! W!" — the whole cafeteria on its feet, chat bubbles, a big green W per chant
function bigW(t, t0, x, y, rot) { const k = seg(t, t0 - 0.03, t0 + 0.16); return k > 0 && t < t0 + 0.75 ? S.g(B.wlStamp('W', k, t, 200), tf(x, y, 1, rot), { opacity: f(1 - seg(t, t0 + 0.5, t0 + 0.75)) }) : ''; }
function shChant1(t) {
  const cam = shakeAll(camKeys(t, [[CUT.chant1, { x: 120, y: -20, zoom: 0.95 }], [CUT.chant2, { x: 140, y: -30, zoom: 1.05 }]], ease.out), t, [[tW1, 0.3, 14]]);
  let o = ST.cafeteria(t, { view: 'wide', crowd: 1, stand: 1, chant: 1, pizza: 0.4 }, cam);
  o += bubbles(t, { y: 520, spread: 900, rate: 11, s: 1.1 }) + bigW(t, tW1, 960, 360, -8);
  return o;
}
function shChant2(t) {
  const cam = shakeAll(camKeys(t, [[CUT.chant2, camAt(640, 640, 1.6)], [CUT.verdict, camAt(650, 620, 1.85)]], ease.inOut), t, [[tW2, 0.25, 10], [tW3, 0.35, 16]]);
  const look = Math.sin((t - CUT.chant2) * 7) > 0 ? [-0.8, -0.3] : [0.8, -0.3];
  const hero = heroSeat34(t, { ...NV, face: { name: 'nervous', eyes: { look }, fx: ['sweat', 'sweat2'] }, headRot: 4 * Math.sin(t * 7) });
  let o = trade(t, cam, { spot: 0.6, stand: 1, chant: 1 }, { back: actor('mia', t, { ...TR.mia, face: { name: 'deadpan', eyes: { look: [0.8, -0.2] } } }), seat: actor('you', t, hero, { arms: false }), after: sca(t, { face: 'scared', look: [-0.6, -0.8] }) + mythicCard(t) });
  o += bubbles(t, { y: 480, spread: 1000, rate: 12, s: 1.15 }) + bigW(t, tW2, 1450, 330, 8) + bigW(t, tW3, 520, 300, -10);
  return o;
}
// ---- 8. (beat) the crowd's verdict: a giant green W slams on the trade window
function shVerdict(t) {
  const cam = camAt(960, 560, 1.05);
  let o = trade(t, cam, { spot: 0.6, stand: 1, chant: 1 }, { seat: actor('you', t, heroSeat(t, { face: { name: 'nervous', eyes: { look: [0.2, -1] }, fx: ['sweat'] } })) + actor('chase', t, chaseSeat(t, { face: 'smug' })), after: sca(t, { face: 'scared' }) + mythicCard(t) });
  o += dim(0.35, '#0B0618') + bubbles(t, { y: 700, spread: 1200, rate: 8 });
  o += tradeWin(t, { x: 960, y: 420, s: 0.95, meter: 0.95, verdict: 'W', vk: seg(t, CUT.verdict + 0.05, CUT.verdict + 0.35) });
  return o + whip(t, CUT.verdict, 1, 0.08);
}
// ---- 9. "It's an L. Trust me." — the room goes quiet; Mia in her own light; one small red "L" bubble
function shMia(t) {
  const cam = camKeys(t, [[CUT.mia, camAt(380, 560, 2.0)], [CUT.forty, camAt(360, 540, 2.25)]], ease.inOut);
  const glasses = bump(t, tTrust - 0.1, tTrust + 0.6);
  const mia = { ...TR.mia, t, ...NV, armR: lerp(10, 165, glasses), bendR: lerp(0, 120, glasses), face: { name: 'deadpan', eyes: { look: [0.8, 0], upper: 0.35 } } };
  const hero = heroSeat(t, { face: { name: 'nervous', eyes: { look: [-1, -0.4] } } });
  let o = trade(t, cam, { spot: 0, stand: 1, chant: 0 }, { back: actor('mia', t, mia, { arms: false, energy: 0.4 }), seat: actor('you', t, hero) });
  o += E.dim(0.25, '#0B0618') + ST.spotlightOverlay(toScr(cam, TR.mia.x, 760).x, toScr(cam, TR.mia.x, 760).y, 520, 620, 0.9);
  const p = toScr(cam, TR.mia.x + 130, 520);
  o += E.bubble(p.x + 40, p.y - 20, 'L', seg(t, tMiaL - 0.05, tMiaL + 0.3), '#FF3B4E', '#FFFFFF', 96, 1);
  // the last W bubbles drift away / pop
  o += fade(bubbles(t, { y: 300, spread: 1200, rate: 6 }), 1 - seg(t, CUT.mia, CUT.mia + 0.5));
  return o;
}
// ---- 10. "Forty thousand dollars a second." — over the hero's shoulder: the Mythic panel rains coins, the counter rolls
function shForty(t) {
  const base = trade(t, camAt(960, 560, 1.0), { spot: 0.6, stand: 1, chant: 0 }, { seat: actor('chase', t, chaseSeat(t, { face: 'smug' })), after: sca(t) + mythicCard(t) });
  let o = base + dim(0.45, '#0B0618');
  const push = ease.inOut(seg(t, CUT.forty, CUT.box));
  const win = tradeWin(t, { x: 0, y: 0, s: 1, meter: 0.95 });
  o += S.g(win, tf(lerp(1080, 1000, push), 400, lerp(0.8, 0.9, push)));
  // the Mythic side pays out: a fountain + rain, the counter rolling
  const mx = lerp(1080, 1000, push) + 0.85 * 240, my = 380;
  o += B.coinFountain({ x: mx, y: my, t, n: 34, power: 900, spread: 0.9, floorY: 1300, k: seg(t, tForty, tForty + 0.3) });
  o += B.coinRain({ t, density: 0.3 * seg(t, tForty, tForty + 0.6), rect: [900, -100, 1100, 1300] });
  o += B.cashCounter({ x: 1250, y: 860, value: 40000 * Math.max(0, t - tForty) * 1.6, t, s: 0.78, k: seg(t, tForty - 0.1, tForty + 0.2), perSec: 40000, anchor: 'center' });
  // the hero from behind (big, flat), coins reflected on his hair
  o += actor('you', t, { x: 330, y: 1560, s: 1.15, view: 'back', ...NV, headRot: -4 });
  return o;
}
// ---- 11. "For a box." — Scatolino looks up at you; one tiny +$1
function shBox(t) {
  const cam = camKeys(t, [[CUT.box, camAt(790, 800, 3.3)], [CUT.easiest, camAt(785, 790, 3.6)]], ease.inOut);
  const a = BR.anchor('scatolino', { ...SCA, t }, 'coin');
  const after = sca(t, { face: { name: 'neutral', eye: { look: [-0.7, -0.8], pupil: 1.25 }, ears: 0.1 }, turn: -0.2 }) + B.coinPop({ x: a.x, y: a.y, age: t - tBox, value: 1, s: 0.5 }) + mythicCard(t);
  return trade(t, cam, { spot: 1 }, { seat: actor('you', t, heroSeat(t, NV)), after });
}
// ---- 12. "It was the easiest decision of your life." → "...Deal." — the finger drifts to ACCEPT... press
const WIN_ACC = { x: 1060, y: 400, s: 0.95 };
function accK(t) { return seg(t, tPress - 0.08, tPress + 1.4); }
function shEasiest(t) {
  let o = trade(t, camAt(960, 560, 1.0), { spot: 0.5, stand: 1, chant: 0 }, { seat: actor('chase', t, chaseSeat(t, { face: 'smug' })), after: sca(t) + mythicCard(t) }) + dim(0.5, '#0B0618');
  const push = ease.inOut(seg(t, CUT.easiest, tPress));
  const acc = [WIN_ACC.x - 0.95 * 160, WIN_ACC.y + 0.95 * 245];
  let g = tradeWin(t, { x: WIN_ACC.x, y: WIN_ACC.y, s: WIN_ACC.s, meter: 0.95, accept: accK(t) });
  const reach = ease.inOut(seg(t, tEasiest - 0.2, tPress));
  const fx = lerp(acc[0] - 340, acc[0], reach), fy = lerp(acc[1] + 330, acc[1] + 18, reach) + (t > tPress && t < tPress + 0.2 ? 14 : 0);
  g += E.pointHand(fx - 700, fy + 520, fx, fy, 0.95, '#E8453C');
  g += B.coinRain({ t, density: 0.18, rect: [900, -100, 1000, 1300] });
  o += scl(g, acc[0], acc[1], lerp(1, 1.35, push));
  // silence: everything else holds its breath
  if (t > tPress) o += flashCol(t, tPress, 0.15, '#2FBF4F', 0.4);
  return o;
}
// ---- 13. (silence) — TRADE ACCEPTED; Chase scoops Scatolino off the table and stands
function shAccepted(t) {
  const cam = camKeys(t, [[CUT.accepted, camAt(960, 600, 1.05)], [CUT.goodbye, camAt(1000, 600, 1.12)]], ease.out);
  const up = ease.inOut(seg(t, tScoop - 0.3, tScoop + 0.15));
  const ch = up > 0.5 ? { x: TR.chase.x, y: TR.chase.y, s: TR.chase.s, t, view: 'side', armL: 30, bendL: 70, face: { name: 'smug', eyes: { upper: 0.3 } } } : chaseSeat(t, { armL: lerp(40, 90, seg(t, tScoop - 0.5, tScoop - 0.2)), face: 'smug' });
  let scaSvg;
  if (t < tScoop - 0.2) scaSvg = sca(t, { face: 'confused' });
  else { const h = CAST.handPos('chase', ch, -1); const k = seg(t, tScoop - 0.2, tScoop + 0.1); scaSvg = BR.scatolino({ x: lerp(SCA.x, h[0] - 4, k), y: lerp(SCA.y, h[1] + 52, k), s: SCA.s, t, pose: 'held', face: 'shocked', talk: false }); }
  const hero = heroSeat(t, { face: { name: 'sad', eyes: { look: [0.6, 0.6] } } });
  let o = trade(t, cam, { spot: 0.8, stand: 1, chant: 0 }, { back: actor('mia', t, { ...TR.mia, face: { name: 'sad', eyes: { look: [0.8, 0] } } }), seat: actor('you', t, hero) + actor('chase', t, ch, { arms: false }), after: mythicCard(t) + scaSvg });
  o += tradeWin(t, { x: 960, y: 300, s: 0.6, meter: 0.95, accept: accK(t) });
  return o;
}
// ---- 14. "Sca... to... li... no..." — Chase walks off with him under his arm; the tiny box looks back (hold)
function chaseWalkX(t) { return TR.chase.x + 170 * Math.max(0, t - CUT.goodbye); }
function shGoodbye(t) {
  const cx = chaseWalkX(t);
  const ch = { x: cx, y: TR.floor, s: TR.chase.s, t, view: 'side', flip: true, ...AC.walk((t - CUT.goodbye) * 5.5, 0.75), armL: 34, bendL: 74, face: { name: 'smug', eyes: { upper: 0.3 } } };
  const h = CAST.handPos('chase', ch, -1);
  const zk = ease.inOut(seg(t, CUT.goodbye, tSca[3]));
  const cam = camAt(h[0] - 40 + 60 * zk, lerp(640, h[1] + 20, zk), lerp(1.7, 2.9, zk) + 0.2 * seg(t, tSca[3], CUT.alone));
  const scaSvg = BR.scatolino({ x: h[0] - 6, y: h[1] + 54, s: TR.chase.s, t, pose: 'held', face: { name: 'sad', eye: { look: [-0.9, 0.1] }, ears: 0.85 }, turn: -0.45 });
  const o = trade(t, cam, { spot: 0, stand: 1, chant: 0, crowd: 0.85 }, { seat: actor('you', t, heroSeat(t, { face: { name: 'sad', eyes: { look: [0.9, 0] } } })), after: mythicCard(t) + actor('chase', t, ch, { arms: false }) + scaSvg });
  return o + dim(0.18, '#0B0618');
}
// ---- 15. (hold) — the hero alone at the table; the light shrinks; the card pays $40,000 a second and he doesn't look
function shAlone(t) {
  const cam = camKeys(t, [[CUT.alone, camAt(760, 700, 1.55)], [CUT.where, camAt(740, 690, 1.7)]], ease.inOut);
  const card = { ...CARD };
  const a = { x: card.x, y: card.y - 130 };
  const after = mythicCard(t) + B.earner({ x: a.x, y: a.y, t, perSec: 40000, t0: CUT.alone, period: 0.5, s: 0.55, short: true, rarity: 'mythic' });
  let o = trade(t, cam, { spot: 0, stand: 0, crowd: 0.4 }, { seat: actor('you', t, heroSeat(t, { face: { name: 'sad', eyes: { look: [0.3, 0.8] } }, headRot: 6 })), after });
  const p = toScr(cam, 700, 820);
  o += ST.spotlightOverlay(p.x, p.y, lerp(700, 420, seg(t, CUT.alone, CUT.where)), lerp(520, 330, seg(t, CUT.alone, CUT.where)), 1);
  return o;
}
// ---- 16. "Where's Scatolino?" — home: the empty shoe-box bed; tilt up to Lulu
const LR = H.SPOTS.luluRoom;
const LULU_X = 1330;
function lulu(t, o = {}) { return { x: LULU_X, y: 1000, s: 0.5, t, ...o }; }
function luluRoom(t, cam, parts = {}, o = {}) {
  const Ls = H.luluRoom.layers(t, { time: 'evening', empty: true, door: 1, ...o });
  return view(cam, Ls.bg + Ls.mid + (parts.mid || '') + Ls.front + (parts.after || '') + Ls.fg + Ls.light, 1);
}
function shWhere(t) {
  const cam = camKeys(t, [[CUT.where, camAt(1170, 870, 3.1)], [tWhere + 0.15, camAt(1180, 860, 3.1)], [tWhere + 0.8, camAt(1260, 690, 1.8)], [CUT.traded, camAt(1260, 680, 1.85)]], ease.inOut);
  const lp = lulu(t, { turn: -0.4, crying: 0.35, face: { name: 'sad', eyes: { look: [-0.6, 0.7] } } });
  return luluRoom(t, cam, { after: actor('lulu', t, lp, { energy: 0.5 }) });
}
// ---- 17. "I... traded him. For a Mythic." — the hero in her doorway, avoiding her eyes; he holds the card up
const DOOR_H = { x: LR.door.stand.x, y: LR.door.stand.y, s: LR.door.stand.s };
function heroDoorPose(t, o = {}) { return { ...DOOR_H, t, turn: 0.5, ...o }; }
function cardInHand(pose, key = 'you', side = -1, s = 0.2, rot = -8) { const h = CAST.handPos(key, pose, side); return mythicCard(0, { x: h[0] + side * 4, y: h[1] - 60 * s / 0.2, s, rot }); }
function shTraded(t) {
  const cam = camKeys(t, [[CUT.traded, camAt(230, 560, 2.1)], [CUT.better, camAt(250, 550, 2.25)]], ease.inOut);
  const show = ease.outBack(seg(t, tMythic9 - 0.2, tMythic9 + 0.2));
  const hp = heroDoorPose(t, { armR: lerp(20, 165, 1 - show) * (t < tMythic9 - 0.2 ? 1 : 1), bendR: lerp(0, 130, 1 - show), armL: lerp(10, 120, show), bendL: lerp(0, 40, show), face: { name: 'nervous', eyes: { look: [-0.8, 0.3] } } });
  if (t < tTraded - 0.3) { hp.armR = 10; hp.bendR = 0; }
  let after = actor('you', t, hp, { arms: false, energy: 0.6 });
  if (show > 0.05) after += cardInHand(hp, 'you', -1, 0.2 * show);
  return luluRoom(t, cam, { after });
}
// ---- 18. "It's way better, Lulu." — wide: the whole room between them; he holds the card out, a forced smile
function shBetter(t) {
  const cam = camKeys(t, [[CUT.better, camAt(780, 600, 1.12)], [CUT.mythicNo, camAt(820, 600, 1.2)]], ease.inOut);
  const hp = heroDoorPose(t, { armL: 120, bendL: 40, armR: 12, face: { name: 'happy', mouth: 'smallSmile', eyes: { look: [1, 0.2] }, fx: ['sweat'] } });
  const lp = lulu(t, { turn: -0.55, crying: 0.55, face: { name: 'sad', eyes: { look: [-1, -0.1] } } });
  const after = actor('you', t, hp, { arms: false, energy: 0.5 }) + cardInHand(hp, 'you', -1, 0.2) + actor('lulu', t, lp);
  return luluRoom(t, cam, { after });
}
// ---- 19–21. "He wasn't a MYTHIC. He was MINE. He was OURS." — Lulu: tears, she grabs the empty box and hugs it; the wail
function shMythicNo(t) {
  const cam = shakeAll(camKeys(t, [[CUT.mythicNo, camAt(LULU_X, 800, 2.1)], [CUT.mine, camAt(LULU_X, 790, 2.25)]], ease.inOut), t, [[tMYTHIC, 0.3, 10]]);
  const stomp = bump(t, tMYTHIC - 0.15, tMYTHIC + 0.12);
  const lp = lulu(t, { ...NV, turn: -0.45, lift: 30 * stomp, armL: 30 + 30 * stomp, armR: 30 + 30 * stomp, crying: 0.75, ...boing(t, tMYTHIC + 0.12, 0.12, 0.5) });
  let o = luluRoom(t, cam, { after: actor('lulu', t, lp, { arms: false }) });
  { const p = toScr(cam, LULU_X, 1000); o += E.impact(p.x, p.y, seg(t, tMYTHIC + 0.1, tMYTHIC + 0.5), 260); }
  return o;
}
function shMine(t) {
  const cam = camKeys(t, [[CUT.mine, camAt(LULU_X, 815, 2.3)], [CUT.ours, camAt(LULU_X, 800, 2.5)]], ease.inOut);
  const lp = lulu(t, { ...NV, turn: -0.2, shoebox: true, occupied: false, crying: 0.9, headRot: 3 * Math.sin(t * 6) });
  return luluRoom(t, cam, { after: actor('lulu', t, lp) }, { shoebox: false });
}
function shOurs(t) {
  const cam = camKeys(t, [[CUT.ours, camAt(LULU_X, 790, 2.6)], [CUT.slam, camAt(LULU_X, 760, 3.1)]], ease.inOut);
  const lp = lulu(t, { ...NV, turn: -0.1, shoebox: true, occupied: false, crying: 'wail', headRot: 4 * Math.sin(t * 9) });
  return luluRoom(t, cam, { after: actor('lulu', t, lp) }, { shoebox: false, rain: true });
}
// ---- 22. (silence) — the hallway: her door SLAMS in his face; the frame on the wall tilts; he just stands there
function shSlam(t) {
  const cam = shakeAll(camKeys(t, [[CUT.slam, camAt(2100, 600, 1.35)], [CUT.rental, camAt(2100, 620, 1.6)]], ease.inOut), t, [[tSlamDoor, 0.45, 24]]);
  const Ls = H.hallway.layers(t, { time: 'evening' });
  const slumped = seg(t, tSlamDoor + 0.8, tSlamDoor + 1.6);
  const hero = { x: 2100, y: 990, s: 0.5, t, view: 'back', armL: 8, armR: 8, headRot: 0, headY: 10 * slumped, ...boing(t, tSlamDoor, 0.12, 0.5) };
  let wld = actor('you', t, hero, { arms: false });
  // the door swinging shut (a lavender panel closing over the set's door)
  const close = ease.in(seg(t, CUT.slam, tSlamDoor));
  let door = '';
  if (close < 1) { const w0 = 240 * (1 - close); door = S.path(`M1980 250 L${f(1980 + Math.max(4, w0))} ${f(250 - 30 * (1 - close))} L${f(1980 + Math.max(4, w0))} ${f(770 + 30 * (1 - close))} L1980 770 Z`, ol('#C9B6F0', 6)) + S.rect(1980, 250, 240, 520, 0, { fill: '#2A2238', opacity: f(0.7 * (1 - close)) }); }
  let o = view(cam, Ls.bg + Ls.mid + (close < 1 ? door : '') + wld + Ls.front + Ls.fg + Ls.light, 1);
  if (t > tSlamDoor) o += K.bang('SLAM!', 620, 300, pop(t, tSlamDoor, 0.12) * (1 - seg(t, tSlamDoor + 0.5, tSlamDoor + 0.7)), 150, -8, '#FFFFFF');
  return o + flashCol(t, tSlamDoor, 0.12, '#FFFFFF', 0.45);
}
// ---- 23. "And the Mythic? It was a rental. One hour." — the snail glides out from behind the house: RENTAL → EXPIRED
const HX = H.SPOTS.houseExterior;
function snailExit(t) {
  const u = seg(t, CUT.rental, CUT.away + 0.2);
  return { x: lerp(1410, 1640, u), y: 846, s: 0.19, t, flip: true, glow: 0, face: t > tMythicQ ? 'sleepy' : 'asleep' };
}
function rental(t, pose, s = 0.62) {
  const a = B.anchor('lampadina', pose, 'card');
  return B.rentalTag({ x: a.x, y: a.y - 6, t, s, k: seg(t, tRental - 0.2, tRental + 0.3), left: 1 - seg(t, tRental + 0.1, tHour - 0.05), expired: seg(t, tHour - 0.05, tHour + 0.35) });
}
function shRental(t) {
  const cam = shakeAll(camKeys(t, [[CUT.rental, camAt(1200, 620, 1.25)], [tRental, camAt(1420, 640, 1.55)], [CUT.away, camAt(1500, 640, 1.65)]], ease.inOut), t, [[tHour, 0.3, 10]]);
  const sp = snailExit(t);
  const trail = BR.slimeTrail([[1180, 850], [sp.x - 120, sp.y + 2]], { w: 120, s: 0.19, k: 1 });
  const body = BR.lampadina(sp);
  const wld = trail + body + rental(t, sp);
  return H.houseExterior(t, cam, { time: 'evening', heroWindow: 'off', luluWindow: 'night' }) + view(cam, wld, 1);
}
// ---- 24. (beat) — it slides away down the street, the EXPIRED tag swinging; the hero runs out onto the sidewalk
function shAway(t) {
  const u = t - CUT.away;
  const cam = camKeys(t, [[CUT.away, camAt(1700, 640, 0.95)], [CUT.L1, camAt(2150, 640, 0.95)]], ease.inOut);
  const sp = { x: 1700 + 220 * u, y: 790, s: 0.3, t, flip: true, glow: 0, face: 'smug', pose: 'glide' };
  const hero = { x: lerp(700, 1050, seg(t, CUT.away, CUT.L1)), y: 980, s: 0.5, t, view: 'side', flip: true, ...AC.run(u * 11, 0.8), armR: 120, bendR: 10, face: 'shocked' };
  const road = BR.slimeTrail([[900, 792], [sp.x - 300, 792]], { w: 200, s: 0.3, k: 1 }) + BR.lampadina(sp) + rental(t, sp, 0.8);
  // Chase waiting at the far end of the street, waving it home (Scatolino under his arm)
  const ch = { x: 2950, y: 712, s: 0.294, t, turn: -0.5, armR: 150 + 20 * Math.sin(t * 9), bendR: 20, armL: 30, bendL: 70, face: 'smug' };
  const hc = CAST.handPos('chase', ch, -1);
  const back = actor('chase', t, ch, { arms: false }) + BR.scatolino({ x: hc[0], y: hc[1] + 30, s: 0.294, t, pose: 'held', face: 'sad', talk: false });
  return ST.street.compose(t, cam, { time: 'evening', crowd: 0, van: false }, { back, road, after: actor('you', t, hero, { arms: false }) });
}
// ---- 25. "That's an L." — the hero on the sidewalk, stunned; a red L stamp
const HERO_SW = { x: 1000, y: 930, s: 0.22 };
function shL1(t) {
  const cam = camKeys(t, [[CUT.L1, camAt(1020, 790, 3.0)], [CUT.hugeL, camAt(1010, 780, 3.2)]], ease.inOut);
  const hero = { ...HERO_SW, t, ...NV, face: { name: 'shocked', eyes: { look: [0.6, 0], pupil: 0.7 } } };
  let o = H.houseExterior(t, cam, { time: 'evening', heroWindow: 'off', luluWindow: 'night' }) + view(cam, actor('you', t, hero, { energy: 0.4 }), 1);
  o += S.g(B.wlStamp('L', seg(t, tL1 - 0.05, tL1 + 0.3), t, 330), tf(1440, 420, 1, -8));
  return o;
}
// ---- 26. "That's a HUGE L." — pull back: a GIANT red L crashes onto the lawn next to him
function shHugeL(t) {
  const cam = shakeAll(camKeys(t, [[CUT.hugeL, camAt(1010, 780, 3.0)], [tHUGE - 0.15, camAt(1060, 700, 1.6)], [CUT.sister, camAt(1080, 690, 1.5)]], ease.inOut), t, [[tHUGE + 0.12, 0.6, 30]]);
  const fall = ease.in(seg(t, tHUGE - 0.25, tHUGE + 0.12));
  const hero = { ...HERO_SW, t, ...boing(t, tHUGE + 0.12, 0.25, 0.6), face: t > tHUGE ? { name: 'shocked', eyes: { look: [1, -0.6] } } : 'sad' };
  let wld = actor('you', t, hero);
  if (fall > 0) wld += E.bigL(1300, lerp(-700, 930, fall), 480, seg(t, tHUGE + 0.12, tHUGE + 0.3), t);
  wld += E.impact(1300, 932, seg(t, tHUGE + 0.12, tHUGE + 0.7), 520);
  let o = H.houseExterior(t, cam, { time: 'evening', heroWindow: 'off', luluWindow: 'night' }) + view(cam, wld, 1);
  if (t > tHUGE + 0.12) o += K.bang('BOOM!', 1500, 260, pop(t, tHUGE + 0.12, 0.14) * (1 - seg(t, tHUGE + 0.7, tHUGE + 0.9)), 130, 8, '#FF3B4E');
  return o + smash(t, tHUGE + 0.12, 0.12, 0.6);
}
// ---- 27. "You traded your sister's best friend..." — close on him; the memory polaroid (Lulu + Scatolino's tea party)
function teaMemory(t) {
  let g = S.rect(0, 0, 520, 420, 0, { fill: '#FFC6DE' });
  for (let i = 0; i < 9; i++) g += S.rect(i * 60, 0, 30, 300, 0, { fill: '#FFFFFF', opacity: 0.35 });
  g += S.rect(0, 300, 520, 120, 0, { fill: '#F2C48A' });
  g += X.teaSet({ x: 320, y: 330, s: 0.42 });
  g += CAST.draw.lulu({ x: 150, y: 430, s: 0.4, t, face: 'joy', teaset: true });
  g += BR.scatolino({ x: 330, y: 300, s: 0.9, t, pose: 'wave', hat: 'tea', face: 'joy', talk: false });
  g += S.path('M440 70 q14 -22 28 0 q14 -22 28 0 q0 22 -28 40 q-28 -18 -28 -40 Z', ol('#FF5A8A', 4));
  return g;
}
function shSister(t) {
  const cam = camKeys(t, [[CUT.sister, camAt(960, 800, 2.9)], [CUT.keep, camAt(960, 790, 3.2)]], ease.inOut);
  const hero = { x: 960, y: 930, s: 0.22, t, ...NV, turn: -0.15, face: { name: 'sad', eyes: { look: [0.3, 0.6] } } };
  let o = H.houseExterior(t, cam, { time: 'evening', heroWindow: 'off', luluWindow: 'night' }) + view(cam, actor('you', t, hero), 1);
  o += dim(0.18 * seg(t, tSister - 0.2, tSister + 0.4), '#1A0E2A');
  o += E.polaroid(teaMemory(t), 1450, 430, 0.82, 6 + 2 * Math.sin(t * 1.3), seg(t, tSister - 0.15, tSister + 0.35), 'LULU + SCATO 4 EVER');
  return o;
}
// ---- 28. "...for a snail you didn't even get to keep." — pull back: alone on the sidewalk at dusk; the trail leads away
function shKeep(t) {
  const cam = camKeys(t, [[CUT.keep, camAt(1000, 800, 2.3)], [tKeep, camAt(1060, 600, 1.05)], [END, camAt(1080, 560, 0.92)]], ease.inOut);
  const hero = { ...HERO_SW, t, view: 'back', armL: 6, armR: 6, headY: 6 };
  const trail = BR.slimeTrail([[1250, 860], [1500, 960], [2400, 1000], [3400, 1010]], { w: 110, s: 0.19, k: 1 });
  const glowFar = S.ellipse(2300, 900, 60, 40, { fill: '#FFE7A0', opacity: f(0.5 * (1 - seg(t, tSnail, tKeep + 0.6))) });
  let o = H.houseExterior(t, cam, { time: 'evening', heroWindow: 'off', luluWindow: 'night' }) + view(cam, trail + glowFar + actor('you', t, hero, { arms: false }), 1);
  // the day drains into the night (hand-over to SC 08's midnight)
  o += dim(0.72 * ease.in(seg(t, tKeep, END)), '#070418');
  return o;
}

// ================================================================= dispatch
const SHOTS = [
  [CUT.spot, shSpot], [CUT.card, shCard], [CUT.forSca, shForSca], [CUT.dollar, shDollar], [CUT.exactly, shExactly], [CUT.wl, shWL],
  [CUT.chant1, shChant1], [CUT.chant2, shChant2], [CUT.verdict, shVerdict], [CUT.mia, shMia], [CUT.forty, shForty], [CUT.box, shBox],
  [CUT.easiest, shEasiest], [CUT.accepted, shAccepted], [CUT.goodbye, shGoodbye], [CUT.alone, shAlone], [CUT.where, shWhere], [CUT.traded, shTraded],
  [CUT.better, shBetter], [CUT.mythicNo, shMythicNo], [CUT.mine, shMine], [CUT.ours, shOurs], [CUT.slam, shSlam], [CUT.rental, shRental],
  [CUT.away, shAway], [CUT.L1, shL1], [CUT.hugeL, shHugeL], [CUT.sister, shSister], [CUT.keep, shKeep],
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
  if (t < CUT.where) return { grade: 'warm', vignette: t > CUT.goodbye ? 0.9 : 0.7 };
  if (t < CUT.rental) return { grade: 'cool', vignette: 0.85 };
  return { grade: 'warm', vignette: 0.8 };
}
const BEATS = {
  T0, END, tSpot, tSit, tOffer, tMythic, tSlap, tScaW, tSCAT, tDollar, tSecond, tExactly, tW, tL, tW1, tW2, tW3, tMiaL, tTrust, tForty, tBox, tEasiest, tLife,
  tDeal, tPress, tScoop, tSca, tWhere, tTraded, tMythic9, tBetter, tMYTHIC, tMINE, tOURS, tSlamDoor, tMythicQ, tRental, tOne, tHour, tL1, tHUGE, tL2,
  tSister, tFriend, tSnail, tKeep,
};
module.exports = { scene, look, SHOTS, CUT, BEATS };
