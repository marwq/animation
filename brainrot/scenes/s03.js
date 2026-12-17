// SC 03 · THE BELT (music `install` → `wonder` → `brainrot`/`tarantella` → `rich` → silence → `mystery`).
// Midnight in the hero's bedroom: the desk clock flips 23:59 → 00:00, LUCKY HOUR begins on the monitor (SYSTEM pop-up + LUCK
// ×1000), the PC fan screams, the lights flicker; the game freezes, ripples run over the glass, it bulges like a drop — and
// on "kept going" the conveyor belt PUNCHES out of the monitor (white flash, rainbow shock rings, his chair rolls back),
// races across the desk, the floor and up out of the window (the sash flies up), and outside down the lawn and the street.
// "That's... not supposed to do that." (headset slides off). A tiny box with ears rides out of the screen, sniffing — CHANT
// "Scatolino... GATTOLINO!" (nameplate), he hops onto the keyboard: "Sca-to-li-no?"; "You're... REAL?" (smash-zoom);
// Tink! the first real $1 coin arcs into the hero's palm (insert: the coin glinting in his hand), "...another one" (coin
// eyes) and his $1/s counter starts. "In REAL LIFE!" Then the belt brings Pancakini (CHANT, card, fountain), Calzino (takes
// off, loops the room, card) and Frigorifero Rex (squeezes out of the screen, lands with a THUD on "REX!", roars coins).
// "Twenty-five a second! Three hundred! Two THOUSAND FIVE HUNDRED!" — a counter montage → the hero dancing in pyjamas in the
// coin rain. The sock finds the SOCKS drawer and curls up among normal socks ("He was home."); the fridge-rex licks the
// backpack off the floor with its tongue and swallows it ("Not my homework!"), BURP, the chewed notebook lands — "that
// excuse was TRUE" (stamp). Counting coin stacks in a coin mountain: "I'm RICH!" → light under the door, "Kiddo? What's
// that jingling?" → comedic freeze → the hide whirlwind ("Piggy bank!", Scatolino frozen on his head, Pancakini on a plate)
// → pan to the fridge-rex in a paper pig snout ("A very... big piggy bank."), still popping coins. Time-lapse 00:00 → 00:10,
// DAD · 1 MONTH vs YOU · 10 MINUTES. Outside: the belt down the street, NEXT SPAWN 0:59. The plug — his hand reaches... and
// pulls back ("You didn't."). "Just one more. Then I'll stop." — his greedy coin-eyed face in the rainbow light → black.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const CAST = require('../rig/cast');
const X = require('../rig/extras');
const ACT = require('./acting');
const E = require('./s03_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, view, actor, T: TL, TF } = K;
const { L } = K.V;
const { tf, TS, TFS, ol, ln, camAt, camMove, shakeCam, boing, whip, smash, tint, fadeIn, edgeDark, star4, zoomLines, softLight, rainbowLight, rainbowAt } = E;

const A = Array.from({ length: 21 }, (_, i) => L('03.' + i));
const T0 = K.V.scene('SC 03').start, END = K.V.scene('SC 04').start;   // == main.js RANGES for SC 03
const w = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;
const SP = H.SPOTS.bedroom, MON = SP.monitor, EX = H.SPOTS.houseExterior;
const TN = H.tone({ night: 0.74 });

// ---------------------------------------------------------------- the belt in the room (same geometry brkit builds)
const BELT_W = 120;
const PATH = SP.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
const GEO = B.beltGeom(PATH.map((p, i) => (i === 0 ? { x: MON.mouth.x, y: MON.mouth.y + BELT_W * 0.18, w: p.w } : p)), 70);
const LEN = GEO.len;
const SCREEN_RECT = { x: MON.x0, y: MON.y0, w: MON.w, h: MON.h };
const EXT_PATH = EX.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 140 }));

// ---------------------------------------------------------------- cuts (all from the voice)
const CUT = {};
CUT.clock = T0;                                   // 23:59 → 00:00 on the desk clock
CUT.game = w(0, 'Hour') + 0.25;                   // the monitor fills the frame: LUCKY HOUR
CUT.fan = w(0, 'times') - 0.06;                   // the room: the fan screams, the lights flicker
CUT.freeze = A[1].a - 0.12;                       // over the shoulder: the game freezes, the glass ripples + bulges
CUT.burst = w(1, 'kept') - 0.08;                  // the belt PUNCHES out of the glass
CUT.room = w(1, 'going') + 0.22;                  // wide: it races across the desk, floor, out of the window
CUT.out = A[1].b + 0.95;                          // outside: out of the window, down the lawn, along the street
CUT.that = A[2].a - 0.12;                         // "That's... not supposed to do that."
CUT.emerge = A[2].b + 0.12;                       // something small rides out — CHANT Scatolino
CUT.scaQ = A[4].a - 0.16;                         // "Sca-to-li-no?" (close-up, he hops onto the keyboard)
CUT.real = A[5].a - 0.08;                         // "Scatolino? You're... REAL?"
CUT.coin1 = A[6].a - 0.3;                         // Tink! the first coin arcs into his palm
CUT.palm = w(6, 'A') - 0.08;                      // insert: "A real one."
CUT.coin2 = w(6, 'And') - 0.12;                   // "...and then another one."
CUT.money = A[7].a - 0.15;                        // "He still makes money. In REAL LIFE!"
CUT.panc = A[8].a - 0.14;                         // Pancakini rides out
CUT.calz = A[9].a - 0.12;                         // Calzino takes off
CUT.rex = A[10].a - 0.12;                         // Frigorifero squeezes out + lands
CUT.m25 = A[11].a - 0.1;                          // "Twenty-five a second!"
CUT.m300 = w(11, 'Three') - 0.08;                 // "Three hundred!"
CUT.m2500 = w(11, 'Two') - 0.08;                  // "Two THOUSAND FIVE HUNDRED!"
CUT.dance = A[11].b + 0.06;                       // the hero dancing in the coin rain
CUT.sock = A[12].a - 0.12;                        // the sock finds the sock drawer
CUT.home = w(12, 'He') - 0.15;                    // "He was home."
CUT.hw = A[13].a - 0.08;                          // "No, no, no! Not my homework!"
CUT.ate = A[14].a - 0.1;                          // "Your Legendary ate your homework." (burp)
CUT.excuse = w(14, 'For') - 0.1;                  // the chewed notebook, "...that excuse was true." (stamp)
CUT.rich = A[15].a - 0.1;                         // counting stacks: "I'm RICH!"
CUT.door = A[16].a - 0.06;                        // light under the door: "Kiddo? What's that jingling?"
CUT.freeze2 = w(16, 'jingling') - 0.06;           // everybody freezes
CUT.hide = A[17].a - 0.08;                        // "Nothing! Piggy bank!"
CUT.big = w(17, 'A') - 0.1;                       // "A very... big piggy bank." (pan to the rex in a pig snout)
CUT.ten = A[18].a - 0.12;                         // time-lapse: ten minutes
CUT.compare = w(18, 'more') - 0.12;               // DAD · 1 MONTH vs YOU · 10 MINUTES
CUT.street = A[19].a - 0.12;                      // outside: the belt down the street, NEXT SPAWN 0:59
CUT.plug = w(19, 'right') + 0.05;                 // the plug — his hand reaches... and pulls back
CUT.greedy = A[20].a - 0.1;                       // "Just one more. Then I'll stop."
{ const ks = Object.keys(CUT); for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.3) CUT[ks[i]] = CUT[ks[i - 1]] + 0.3; }
const ORDER = Object.keys(CUT);

// ---------------------------------------------------------------- beats inside shots
const T = {};
T.mid = A[0].a - 0.04;                            // the clock flips to 00:00
T.lucky = w(0, 'Lucky'); T.times = w(0, 'times'); T.thousand = w(0, 'thousand');
T.flickEnd = A[0].b + 0.9;                        // the lights stop flickering, the fan winds down
T.freezeG = w(1, 'then');                         // the game freezes
T.ripple0 = w(1, 'conveyor') - 0.1;
T.kept = w(1, 'kept');                            // the breach
T.belt1 = CUT.room + 1.05;                        // the belt reaches the window
T.extBelt0 = CUT.out - 0.12;
T.hsOff0 = w(2, "That's") + 0.25; T.hsOff1 = w(2, 'not') + 0.35;   // the headset slides off
T.scaIn = CUT.emerge + 0.1;                       // Scatolino pokes out of the screen
T.scaSpeed = 40;                                  // px/s on the belt
T.scaHop = CUT.scaQ + 0.04;                       // hops off onto the keyboard
T.real = w(5, 'REAL'); T.youre = w(5, "You're");
T.c1 = w(6, 'One') + 0.02;                        // first coin pops
T.glint = w(6, 'real');
T.c2 = w(6, 'another');                           // second coin
T.earnSca = A[6].b + 0.12;                        // his $1/s counter appears
T.richEyes = T.c2 + 1.0;
T.realLife = w(7, 'REAL');
T.pancIn = A[8].a - 0.3; T.pancSpeed = 240;
T.pancHop = T.pancIn + (0.42 * LEN) / T.pancSpeed; T.pancLand = T.pancHop + 0.42;
T.pancPay = w(8, 'PINGUINO');
T.calzIn = A[9].a - 0.32; T.calzFly = T.calzIn + 0.42; T.calzPay = w(9, 'VOLANTE');
T.rexIn = A[10].a; T.rexLand = w(10, 'REX'); T.rexJump = T.rexLand - 0.52;
T.roar0 = A[10].b - 0.15; T.roar1 = A[11].a + 0.2;
T.n25 = w(11, 'Twentyfive'); T.sec = w(11, 'second'); T.n300 = w(11, 'Three'); T.h300 = w(11, 'hundred');
T.thou = w(11, 'THOUSAND'); T.five = w(11, 'FIVE'); T.hund = w(11, 'HUNDRED');
T.found = w(12, 'found'); T.drawer = w(12, 'drawer'); T.dive = T.drawer + 0.12; T.inDrawer = T.dive + 0.5; T.home = w(12, 'home');
T.lick = w(13, 'Not'); T.grab = T.lick + 0.26; T.gulp = w(13, 'homework') + 0.42;
T.burp = w(14, 'homework') + 0.05; T.history = w(14, 'history'); T.excuseW = w(14, 'excuse'); T.trueW = w(14, 'true');
T.k4 = w(15, 'Four'); T.k5 = w(15, 'five'); T.rich = w(15, 'RICH');
T.kiddo = w(16, 'Kiddo'); T.whats = w(16, "What's");
T.piggy = w(17, 'Piggy'); T.very = w(17, 'very'); T.bigW = w(17, 'big'); T.piggy2 = w(17, 'piggy', 1);
T.tenW = w(18, 'ten'); T.minutes = w(18, 'minutes'); T.dadW = w(18, 'dad'); T.month = w(18, 'month');
T.unplug = w(19, 'unplugged'); T.didnt = w(19, "didn't");
T.more = w(20, 'more'); T.stop = w(20, 'stop');

// ---------------------------------------------------------------- places
const HERO = { x: 660, y: 990, s: 0.5 };
const SCA_DESK = { x: 885, y: 598 };
const PANC_SPOT = { x: 1300, y: 998 };
const REX_SPOT = { x: 300, y: 1000 };
const REX_CORNER = { x: 110, y: 1000 };
const RICH_SPOT = { x: 860, y: 1046 };            // the hero sitting in the coin mountain (feet hidden)

// ---------------------------------------------------------------- money
const EARN = [
  { key: 'scatolino', t0: T.earnSca, pops: T.c2 + 1.0 },
  { key: 'pancakini', t0: T.pancPay + 0.35, pops: T.pancPay + 0.35 },
  { key: 'calzino', t0: T.calzPay + 0.35, pops: T.calzPay + 0.35 },
  { key: 'frigorifero', t0: T.rexLand + 0.45, pops: T.rexLand + 0.45 },
];
const per = (key) => B.info(key).perSec;
function cashAt(t) {
  let v = t >= T.c2 + 1.0 ? 2 : t >= T.c1 + 1.0 ? 1 : 0;
  for (const e of EARN) if (t > e.pops) v += per(e.key) * Math.floor(t - e.pops);
  return v;
}
const perSecAt = (t) => EARN.reduce((s, e) => s + (t > e.pops ? per(e.key) : 0), 0);

// ---------------------------------------------------------------- the creatures' world state (continuity across shots)
const pt = (u) => B.beltPoint(GEO, clamp(u, 0, 1));
function scaState(t) {
  if (t < T.scaIn) return null;
  if (t < T.scaHop) {
    const u = ((t - T.scaIn) * T.scaSpeed) / LEN;
    return { belt: true, u, s: 0.5 };
  }
  const P0 = pt(((T.scaHop - T.scaIn) * T.scaSpeed) / LEN);
  const hk = seg(t, T.scaHop, T.scaHop + 0.55);
  if (hk < 1) return { x: lerp(P0.x, SCA_DESK.x, ease.inOut(hk)), y: lerp(P0.y, SCA_DESK.y, hk) - 70 * Math.sin(hk * Math.PI), s: 0.5, pose: 'hop', hop: hk };
  return { x: SCA_DESK.x, y: SCA_DESK.y, s: 0.5, pose: 'stand' };
}
function pancState(t) {
  if (t < T.pancIn) return null;
  if (t < T.pancHop) return { belt: true, u: ((t - T.pancIn) * T.pancSpeed) / LEN };
  const P0 = pt(0.42);
  const hk = seg(t, T.pancHop, T.pancLand);
  if (hk < 1) return { x: lerp(P0.x, PANC_SPOT.x, hk), y: lerp(P0.y, PANC_SPOT.y, ease.in(hk)) - 90 * Math.sin(hk * Math.PI), s: 0.5, pose: 'stand', face: 'excited' };
  return { x: PANC_SPOT.x, y: PANC_SPOT.y, s: 0.5, pose: 'stand' };
}
// the sock's flight: takeoff swoop, then a lazy ellipse around the room top
const CZ = { cx: 980, cy: 300, rx: 560, ry: 120, om: -1.25 };
function calzCruise(t) {
  const th = (t - (T.calzFly + 0.9)) * CZ.om;
  const x = CZ.cx + CZ.rx * Math.cos(th), y = CZ.cy + CZ.ry * Math.sin(th);
  const vx = -CZ.rx * Math.sin(th) * CZ.om;
  return { x, y, flip: vx > 0 };
}
function calzState(t) {
  if (t < T.calzIn) return null;
  if (t < T.calzFly) return { belt: true, u: ((t - T.calzIn) * 300) / LEN };
  const u = t - T.calzFly;
  if (u < 0.9) {
    const P0 = pt(((T.calzFly - T.calzIn) * 300) / LEN), P2 = calzCruise(T.calzFly + 0.9), P1 = { x: P0.x + 380, y: P0.y - 40 };
    const k = ease.inOut(u / 0.9), a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k;
    return { x: a * P0.x + b * P1.x + c * P2.x, y: a * (P0.y - 60) + b * P1.y + c * P2.y, flip: true, pose: k < 0.35 ? 'dive' : 'fly' };
  }
  return { ...calzCruise(t), pose: 'fly' };
}
function rexState(t) {
  if (t < T.rexIn) return null;
  if (t < T.rexJump) {   // squeezing out of the screen, growing
    const k = seg(t, T.rexIn, T.rexJump);
    return { x: MON.cx, y: MON.cy + 150 - 40 * ease.out(k), s: lerp(0.03, 0.2, ease.out(k)), squeeze: k };
  }
  if (t < T.rexLand) {
    const k = seg(t, T.rexJump, T.rexLand);
    return { x: lerp(MON.cx, REX_SPOT.x, k), y: lerp(MON.cy + 110, REX_SPOT.y, ease.in(k)) - 320 * Math.sin(k * Math.PI), s: lerp(0.2, 0.5, ease.out(k)), air: k };
  }
  return { x: REX_SPOT.x, y: REX_SPOT.y, s: 0.5 };
}

// ---------------------------------------------------------------- drawing helpers
const NV = (cam) => (((cam && cam.zoom) || 1) >= 1.5 ? { volume: false } : {});
// belt riders at time t
function riders(t) {
  const it = [];
  const sc = scaState(t); if (sc && sc.belt) it.push({ key: 'scatolino', u: sc.u, s: 0.5, pose: 'belt', face: t < T.scaIn + 1.1 ? 'curious' : undefined });
  const pc = pancState(t); if (pc && pc.belt) it.push({ key: 'pancakini', u: pc.u, s: 0.5, pose: 'belt' });
  const cz = calzState(t); if (cz && cz.belt) it.push({ key: 'calzino', u: cz.u, s: 0.4, pose: 'belt' });
  return it;
}
function roomBelt(t, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0) return '';
  return B.beltFromScreen({ screenRect: SCREEN_RECT, exit: MON.mouth, path: PATH, t, k, width: BELT_W, mode: 'lucky', glass: o.glass ?? 0.4, items: o.items || [], speed: o.speed ?? 150 }) + (o.items === undefined ? riderSvg(t) : '');
}
// the riders, drawn over the belt (they pop out of the dark mouth instead of hiding under it)
function riderSvg(t) {
  let g = '';
  for (const r of riders(t)) {
    const P = pt(r.u);
    const pop = ease.outBack(clamp(r.u / 0.035, 0, 1));
    if (pop <= 0.01) continue;
    const o = { x: P.x, y: P.y + 2, s: (r.s ?? 0.5) * P.w * pop, t, pose: r.pose || 'belt', shadow: false };
    if (r.face) o.face = r.face;
    g += BR.draw(r.key, o);
  }
  return g;
}
// the monitor picture
function screenFn(t, o = {}) {
  const tg = o.freeze !== undefined ? Math.min(t, o.freeze) : t;
  const ev = t < T.mid ? 'luckySoon' : 'lucky';
  if (t >= CUT.that && !o.game) return (sw, sh) => H.brainrotTitle(sw, sh, t, { lucky: true });   // after the belt is out: the game dropped to its title
  return (sw, sh) => B.gameScreen({ t: tg, w: sw, h: sh, center: true, detail: o.detail || 'lo', event: ev, eventSec: 1 });
}
// compose the bedroom: bg + mid + belt + seated + front + standing + coins + light + over (all world space)
function roomShot(t, cam, o = {}) {
  const set = { time: 'night', glowCol: t >= T.mid ? 'rainbow' : 'blue', win: 1, chair: t >= T.kept ? false : 'back', screen: screenFn(t, o.screen || {}), clock: clockAt(t), coins: coinsAt(t), ...(o.set || {}) };
  const Lb = H.bedroom.layers(t, set);
  const chair = o.noChair || set.chair !== false || t < T.kept ? '' : chairAsideSvg();
  let s = view(cam, Lb.bg, 0.8) + view(cam, Lb.mid + (o.belt || '') + (o.seated || '') + Lb.front + chair + (o.standing || '') + Lb.coins + Lb.fg + Lb.light + (o.over || ''));
  return s;
}
function clockAt(t) {
  if (t < T.mid) return '23:59';
  if (t < CUT.ten) return '00:00';
  if (t < T.minutes + 0.4) return '00:0' + Math.min(9, Math.floor(seg(t, CUT.ten + 0.2, T.minutes + 0.3) * 9) + 1);
  return '00:10';
}
const coinsAt = (t) => (t < T.c1 ? 0 : t < CUT.dance ? 0.04 : t < CUT.hide ? 0.12 : t < CUT.ten ? 0.03 : 0.13);

// the hero: standing / in the chair
const PJ = { pajamas: true };
const heroStand = (t, extra = {}, act = {}) => actor('you', t, { ...HERO, ...PJ, ...extra }, act);
// the gaming chair pushed aside by the belt: in front of the bed (drawn with the standing characters)
const ASIDE = { x: 500, floor: 942 };
const chairAsideSvg = () => H.gamingChair('front', ASIDE.x, ASIDE.floor, 1, TN) + H.gamingChair('base', ASIDE.x, ASIDE.floor, 1, TN);
const heroAside = (t, extra = {}, act = {}) => chairAsideSvg() + actor('you', t, H.seatPose({ ...SP.chairAside, x: ASIDE.x, hip: SP.chairAside.hip + (ASIDE.floor - 902) }, 1, { ...PJ, ...extra }), act);
const heroChair = (t, extra = {}, act = {}) => actor('you', t, H.seatPose(SP.chair, 1, { ...PJ, headset: true, ...extra }), { arms: false, ...act });

// draw a creature with its money (earner) — returns { body, over }
function earnerOf(key, pose, t, o = {}) {
  const e = EARN.find((x) => x.key === key);
  if (!e || t < e.t0 - 0.05 || o.counter === false) return '';
  const a = BR.anchor(key, pose, 'card');
  return B.earner({ x: a.x + (o.dx || 0), y: a.y - (o.lift ?? 16), t, perSec: per(key), t0: e.pops, s: o.s ?? 0.62, k: seg(t, e.t0, e.t0 + 0.35), rarity: B.info(key).rarity, pops: t > e.pops });
}
function scaDraw(t, o = {}) {
  const st = o.state || scaState(t);
  if (!st || st.belt) return { body: '', over: '', pose: null };
  const pose = { x: st.x, y: st.y, s: st.s, t, pose: st.pose, hop: st.hop, look: [-0.6, -0.55], ...(o.pose || {}) };
  return { body: BR.scatolino(pose), over: o.counter === false ? '' : earnerOf('scatolino', pose, t, { s: o.cs ?? 0.5 }), pose };
}
function pancDraw(t, o = {}) {
  const st = pancState(t);
  if (!st || st.belt) return { body: '', over: '', pose: null };
  const pose = { x: st.x, y: st.y, s: 0.5, t, pose: st.pose, face: st.face, ...(o.pose || {}) };
  return { body: BR.pancakini(pose), over: earnerOf('pancakini', pose, t, { s: o.cs ?? 0.6 }), pose };
}
function calzDraw(t, o = {}) {
  const st = o.state || calzState(t);
  if (!st || st.belt) return { body: '', over: '', pose: null };
  const pose = { x: st.x, y: st.y + 110, s: 0.4, t, pose: st.pose || 'fly', flip: st.flip, shadow: false, ...(o.pose || {}) };
  let trail = '';
  if (o.trail !== false) for (let i = 1; i <= 4; i++) { const q = calzState(t - i * 0.12); if (q && !q.belt) trail += S.circle(q.x + (q.flip ? -60 : 60), q.y - 40, 16 + 6 * i, { fill: '#9BE07A', opacity: f(0.22 - 0.04 * i) }); }
  return { body: trail + BR.calzino(pose), over: earnerOf('calzino', pose, t, { s: o.cs ?? 0.6 }), pose };
}
function rexDraw(t, o = {}) {
  const st = rexState(t);
  if (!st) return { body: '', over: '', pose: null };
  const pose = { x: st.x, y: st.y, s: st.s, t, flip: true, ...(o.pose || {}) };
  let body = '';
  if (st.squeeze !== undefined) {   // jelly wobble while squeezing through the glass
    const wob = Math.sin(t * 26) * 0.18 * (1 - st.squeeze);
    body = S.g(BR.frigorifero({ ...pose, x: 0, y: 0, face: 'shocked', shadow: false }), `translate(${f(st.x)} ${f(st.y)}) scale(${f(1 - wob)} ${f(1 + wob)})`);
  } else if (st.air !== undefined) {
    body = BR.frigorifero({ ...pose, face: 'happy', open: 0.4 * Math.sin(st.air * Math.PI), shadow: false });
  } else body = BR.frigorifero(pose);
  return { body, over: st.squeeze === undefined && st.air === undefined ? earnerOf('frigorifero', pose, t, { s: o.cs ?? 0.7 }) : '', pose };
}
// everyone standing in the room (sorted back → front); returns { desk, standing, flying, over }
function cast(t, o = {}) {
  const sc = o.sca === false ? { body: '', over: '' } : scaDraw(t, o.scaO || {});
  const pc = o.panc === false ? { body: '', over: '' } : pancDraw(t, o.pancO || {});
  const cz = o.calz === false ? { body: '', over: '' } : calzDraw(t, o.calzO || {});
  const rx = o.rex === false ? { body: '', over: '' } : rexDraw(t, o.rexO || {});
  const items = [];
  if (pc.body) items.push([PANC_SPOT.y, pc.body]);
  if (rx.body) items.push([rexState(t).air !== undefined || rexState(t).squeeze !== undefined ? 2000 : REX_SPOT.y + 1, rx.body]);
  if (o.hero) items.push([HERO.y, o.hero]);
  items.sort((a, b) => a[0] - b[0]);
  return { desk: sc.body, standing: items.map((x) => x[1]).join(''), flying: cz.body, over: sc.over + pc.over + cz.over + rx.over };
}
// rainbow light washing over the room from the belt / monitor (world space, drawn over the light layer)
function beltGlow(t, k = 1) {
  if (k <= 0.01) return '';
  let g = rainbowLight(MON.cx, MON.cy + 60, 420, 260, t, 0.075 * k, 2);
  g += rainbowLight(1330, 830, 360, 120, t, 0.07 * k, 2, 0.3);
  return g;
}
const chantO = (t, i, rarity, extra = {}) => B.chant({ line: A[i], rarity, t, ...extra });

// ================================================================= MIDNIGHT
// 1. 23:59 → 00:00 on the desk clock; the room starts to flicker, rainbow light spills in
function shClock(t) {
  const cam = camMove(t, CUT.clock, CUT.game, [772, 545, 4.3], [772, 545, 5.0], ease.out);
  const fl = t >= T.mid ? 1 : 0;
  let o = roomShot(t, cam, { set: { flicker: fl, chair: 'back' } });
  const sc = H.toScreen(cam, { x: 772, y: 540 });
  const pk = seg(t, T.mid, T.mid + 0.5);
  if (pk > 0 && pk < 1) o += S.ellipse(sc.x, sc.y, 300 + 700 * ease.out(pk), 160 + 380 * ease.out(pk), { fill: 'none', stroke: rainbowAt(t * 0.6), 'stroke-width': f(40 * (1 - pk)), opacity: f(0.8 * (1 - pk)) });
  o += tint(rainbowAt(t * 0.5), 0.06 * fl * (0.6 + 0.4 * Math.sin(t * 30)));
  return o + smash(t, T.mid, 0.12, 0.5);
}
// 2. LUCKY HOUR on the monitor (the game turns rainbow); SYSTEM types along; LUCK ×1000 slams
function shGame(t) {
  const cam = shakeCam(camMove(t, CUT.game, CUT.fan, [970, 350, 3.95], [970, 352, 4.35]), t, [[T.times, 0.5, 8], [T.thousand, 0.6, 12]]);
  let o = roomShot(t, cam, { screen: { detail: 'hi' }, set: { flicker: 0, chair: 'back' } });
  return o + edgeDark(0.25) + whip(t, CUT.game, 1, 0.08);
}
// the LUCKY HOUR banner + SYSTEM pop-up float over shots 2–3 (screen space)
function luckyOverlay(t) {
  if (t < T.lucky - 0.3 || t > A[0].b + 1.6) return '';
  const up = ease.inOut(seg(t, CUT.fan, CUT.fan + 0.35));
  let o = B.systemMsg({ line: A[0], kind: 'event', t, y: lerp(140, 110, up), s: lerp(0.92, 0.7, up), k: seg(t, A[0].a - 0.25, A[0].a + 0.05), out: seg(t, A[0].b + 1.0, A[0].b + 1.3) });
  o += B.luckyHour({ t, x: lerp(960, 960, up), y: lerp(560, 300, up), s: lerp(1.0, 0.72, up), k: seg(t, T.lucky - 0.1, T.thousand + 0.15), out: seg(t, A[0].b + 1.1, A[0].b + 1.45) });
  return o;
}
// 3. the room: the PC fan screams, the lights flicker, he cheers in his chair
function shFan(t) {
  const cam = shakeCam(camMove(t, CUT.fan, CUT.freeze, [1000, 520, 1.3], [990, 500, 1.12]), t, [[CUT.fan, 3, 3], [T.thousand, 0.5, 10]]);
  const fl = t < T.flickEnd ? 1 : 0;
  const cheer = bump(t, T.thousand - 0.1, T.thousand + 1.0);
  const seated = heroChair(t, { armL: 30 + 130 * cheer + 8 * Math.sin(t * 20), armR: 30 + 130 * cheer - 8 * Math.sin(t * 22), headRot: 4 * Math.sin(t * 9), bodyY: -8 * cheer, ...boing(t, T.thousand, 0.12) });
  const fan = E.fanScream(1150, 760, t, (1 - seg(t, T.flickEnd - 0.4, T.flickEnd + 0.3)) * seg(t, CUT.fan, CUT.fan + 0.3));
  const shakeT = (1 - seg(t, T.flickEnd - 0.4, T.flickEnd + 0.3)) * 3 * Math.sin(t * 80);
  let o = roomShot(t, cam, { set: { flicker: fl, chair: 'back' }, seated, over: fan + beltGlow(t, 0.6 * fl) });
  return S.g(o, `translate(${f(shakeT)} 0)`);
}

// ================================================================= THE BELT COMES OUT
// 4. over the shoulder: the game freezes; ripples run over the glass; it bulges like a drop
function shFreeze(t) {
  const cam = camMove(t, CUT.freeze, CUT.burst, [975, 420, 1.7], [995, 440, 2.35], ease.in);
  const rk = seg(t, T.ripple0, T.kept);
  const lean = ease.inOut(seg(t, T.ripple0, T.kept));
  const seated = heroChair(t, { headRot: -4 * lean + 2 * Math.sin(t * 2), bodyY: 6 * lean, armL: 24 - 10 * lean, armR: 24 - 10 * lean });
  const over = E.glassRipple(MON, t, rk, rainbowAt(t * 0.4)) + beltGlow(t, 0.4 + 0.5 * rk);
  let o = roomShot(t, cam, { screen: { freeze: T.freezeG }, set: { chair: 'back' }, seated, over });
  // the freeze: a glitch on the monitor, a hung loading wheel, the colour drains
  if (t >= T.freezeG) {
    let g = '';
    const gk = 1 - seg(t, T.freezeG, T.freezeG + 0.35);
    if (gk > 0) for (let i = 0; i < 6; i++) { const y = MON.y0 + hash(Math.floor(t * 30) + i * 3.1) * MON.h; g += S.rect(MON.x0, y, MON.w, 6 + 10 * hash(i), 0, { fill: ['#FFFFFF', '#7FF4FF', '#FF5FA8'][i % 3], opacity: f(0.7 * gk) }); }
    g += S.rect(MON.cx - 50, MON.cy - 80, 100, 100, 20, { fill: '#000', opacity: 0.45 }) + K.loadingWheel(MON.cx, MON.cy - 30, 30, t, '#FFFFFF');
    o += view(cam, g) + tint('#0A1030', 0.12 * seg(t, T.freezeG, T.freezeG + 0.3));
  }
  return o + smash(t, T.freezeG, 0.08, 0.35);
}
// 5. "kept going": the belt PUNCHES out of the glass — flash, rainbow shock rings, sunburst, his chair rolls back
const beltK = (t) => (t < T.kept ? 0 : t < CUT.room ? 0.34 * ease.out(seg(t, T.kept, CUT.room)) : 0.34 + 0.66 * ease.inOut(seg(t, CUT.room, T.belt1)));
function shBurst(t) {
  const cam = shakeCam(camMove(t, CUT.burst, CUT.room, [1000, 470, 2.5], [1010, 520, 1.85], ease.out), t, [[T.kept, 0.7, 26]]);
  const k = beltK(t);
  const roll = ease.out(seg(t, T.kept + 0.04, T.kept + 0.6));
  const cx = lerp(880, 560, roll);
  const seated = H.gamingChair('base', cx, 902, 1, TN) + actor('you', t, { ...H.seatPose({ ...SP.chair, x: cx }, 1, { ...PJ, headset: true }), armL: 60 + 100 * roll + 10 * Math.sin(t * 30), armR: 60 + 100 * roll - 10 * Math.sin(t * 33), headRot: -12 * roll, rot: -6 * roll }, { arms: false });
  const chairBack = H.gamingChair('back', cx, 902, 1, TN);
  let over = beltGlow(t, 1);
  const m = MON.mouth;
  const sk = seg(t, T.kept - 0.05, T.kept + 0.6);
  if (sk > 0 && sk < 1) {
    over += S.path(B.raysD(18, 900 * ease.out(sk), t * 40, 0.35), { fill: rainbowAt(t), opacity: f(0.35 * (1 - sk)), transform: `translate(${m.x} ${m.y})` });
    for (let i = 0; i < 3; i++) { const u = seg(t, T.kept + i * 0.12, T.kept + i * 0.12 + 0.55); if (u > 0 && u < 1) over += S.ellipse(m.x, m.y, 40 + 520 * ease.out(u), 20 + 260 * ease.out(u), { fill: 'none', stroke: rainbowAt(i * 0.33 + t), 'stroke-width': f(26 * (1 - u)), opacity: f(0.9 * (1 - u)) }); }
  }
  let o = roomShot(t, cam, { set: { chair: false, win: 0 }, belt: roomBelt(t, { k, glass: 1 }), seated: seated + '', standing: chairBack, noChair: true, over });
  return o + K.C.whiteFlash(0.85 * (1 - seg(t, T.kept, T.kept + 0.22)) * (t >= T.kept ? 1 : 0));
}
// 6. wide: the belt races across the desk, down to the floor, up the ramp — the window sash flies up — out
function shRoom(t) {
  const cam = shakeCam(camMove(t, CUT.room, CUT.out, [960, 548, 1.06], [960, 540, 0.95], ease.out), t, [[CUT.room, 1.2, 6], [T.belt1 - 0.1, 0.4, 10]]);
  const k = beltK(t);
  const winK = ease.outBack(seg(k, 0.82, 0.93));
  const seated = heroAside(t, { face: 'shocked', armL: 40 + 6 * Math.sin(t * 24), armR: 40 - 6 * Math.sin(t * 25), headset: true, lean: -6, ...boing(t, CUT.room, 0.15) }, { arms: false });
  let over = beltGlow(t, 1);
  const P = pt(k);
  over += star4(P.x, P.y - 20, 60 + 10 * Math.sin(t * 40), t * 300, '#FFFFFF') + softLight(P.x, P.y, 160, 110, rainbowAt(t), 0.5, 3);
  for (let i = 0; i < 8; i++) { const ph = (t * 2.2 + hash(i)) % 1; over += star4(P.x + (hash(i * 3) - 0.5) * 260 * ph, P.y - 200 * ph * hash(i * 7), 18 * (1 - ph), t * 200 + i * 40, rainbowAt(i / 8 + t)); }
  const flash = bump(t, T.belt1 - 0.1, T.belt1 + 0.3);
  if (flash > 0) over += softLight(1745, 400, 320, 360, '#FFFFFF', 0.6 * flash, 4);
  let o = roomShot(t, cam, { set: { win: winK, curtains: 1 }, belt: roomBelt(t, { k, glass: 1 - 0.5 * seg(k, 0.6, 1) }), standing: seated, noChair: true, over });
  o += tint(rainbowAt(t * 0.5), 0.05 * (1 - seg(t, CUT.room, CUT.out)) * (0.6 + 0.4 * Math.sin(t * 12)));
  return o + whip(t, CUT.room, 1, 0.07);
}
// 7. outside: out of the window, down the lawn, along the street
function shOut(t) {
  const u = ease.out(seg(t, CUT.out, CUT.that - 0.05));
  const cam = shakeCam({ zoom: lerp(2.6, 1.12, u), x: lerp(173, 150, u), y: lerp(-56, 20, u) }, t, [[CUT.out, 0.5, 10]]);
  const k = ease.out(seg(t, T.extBelt0, T.extBelt0 + 0.85));
  const Lx = H.houseExterior.layers(t, cam, { time: 'night', belt: true, heroWindow: 'rainbow' });
  let o = Lx.bg + Lx.mid;
  let wb = B.belt({ path: EXT_PATH, t, width: 100, mode: 'lucky', k, glow: 1 });
  const P = B.beltPoint(B.beltGeom(EXT_PATH, 90), Math.max(0.01, k));
  if (k < 1) wb += star4(P.x, P.y - 20, 50, t * 300, '#FFFFFF') + softLight(P.x, P.y, 140, 90, rainbowAt(t), 0.5, 3);
  wb += rainbowLight(EX.heroWindow.x, EX.heroWindow.y, 260, 200, t, 0.35, 3);
  o += view(cam, wb) + Lx.fg + Lx.light;
  return o + whip(t, CUT.out, -1, 0.08);
}
// 8. "That's... not supposed to do that." — he slides the headset off, staring at the humming belt
function shThat(t) {
  const cam = camMove(t, CUT.that, CUT.emerge, [740, 600, 1.55], [650, 592, 1.85]);
  const hs = 1 - ease.inOut(seg(t, T.hsOff0, T.hsOff1));
  const seated = heroAside(t, { face: 'amazed', headset: hs, turn: 0.35, armL: 28, armR: hs > 0.02 ? 120 + 20 * hs : 28, bendR: hs > 0.02 ? 70 : 0, lean: 3 }, { arms: false });
  let o = roomShot(t, cam, { belt: roomBelt(t, { items: [] }), standing: seated, noChair: true, over: beltGlow(t, 1) });
  const fp = H.toScreen(cam, { x: 600, y: 560 });
  o += softLight(fp.x, fp.y, 320, 260, rainbowAt(t * 0.3), 0.14, 3);
  return o;
}

// ================================================================= SCATOLINO
// 9. something small rides out — a box with ears — CHANT "Scatolino... GATTOLINO!"
function shEmerge(t) {
  const pay = w(3, 'GATTOLINO');
  const cam = shakeCam(t < pay ? camMove(t, CUT.emerge, pay, [1030, 495, 2.5], [1045, 515, 2.75]) : camMove(t, pay, pay + 0.25, [1045, 515, 2.75], [1060, 540, 3.2], ease.out), t, [[A[3].b - 0.25, 0.45, 14]]);
  const st = scaState(t);
  let over = beltGlow(t, 0.8);
  // the exit splash when he pokes through
  const ek = seg(t, T.scaIn, T.scaIn + 0.5);
  if (ek > 0 && ek < 1) over += S.ellipse(MON.mouth.x, MON.mouth.y, 30 + 140 * ease.out(ek), 14 + 60 * ease.out(ek), { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(10 * (1 - ek)), opacity: f(1 - ek) });
  let o = roomShot(t, cam, { belt: roomBelt(t), over });
  o += chantO(t, 3, 'common', { out: seg(t, A[3].b + 0.3, A[3].b + 0.5) });
  return o + whip(t, CUT.emerge, 1, 0.06);
}
// 10. "Sca-to-li-no?" — close-up: he hops onto the keyboard and looks up at you
function shScaQ(t) {
  const cam = camMove(t, CUT.scaQ, CUT.real, [940, 560, 4.6], [900, 565, 5.4]);
  const sc = scaDraw(t, { pose: { look: [-0.7, -0.7], lean: 6 * Math.sin(t * 3), ears: t > A[4].a ? [12, 0, -12, 0, 1.1] : undefined }, counter: false });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: sc.body, over: beltGlow(t, 0.8) });
  // a curious "?" pop
  const qk = seg(t, A[4].b - 0.35, A[4].b);
  if (qk > 0) { const p = H.toScreen(cam, { x: SCA_DESK.x - 40, y: SCA_DESK.y - 140 }); o += S.g(TS('?', 0, 0, 120, '#FFE14D'), tf(p.x, p.y, ease.outBack(qk), -10)); }
  return o + whip(t, CUT.scaQ, -1, 0.06);
}
// 11. "Scatolino? You're... REAL?" — the two-shot, his finger reaches out; smash-zoom on REAL
function shReal(t) {
  const base = camMove(t, CUT.real, T.real, [790, 640, 1.85], [780, 630, 2.0]);
  const cam = t < T.real ? base : camMove(t, T.real, T.real + 0.22, [780, 630, 2.0], [700, 590, 2.9], ease.out);
  const reach = ease.inOut(seg(t, T.youre, T.real + 0.1));
  const hero = heroStand(t, { turn: 0.45, lean: 4 + 6 * reach, face: t < T.real ? 'amazed' : { name: 'amazed', eyes: { pupil: 1.2 }, fx: ['sparkles'] }, armR: 18 + 112 * reach, bendR: 10 - 10 * reach, armL: 14, ...NV(cam), ...boing(t, T.real, 0.12) }, { arms: false });
  const sc = scaDraw(t, { pose: { face: t < T.real + 0.3 ? 'curious' : 'joy', look: [-0.8, -0.5], hop: t > T.real + 0.3 ? seg(t, T.real + 0.3, T.real + 0.75) : undefined, pose: t > T.real + 0.3 && t < T.real + 0.75 ? 'hop' : 'stand' }, counter: false });
  let over = beltGlow(t, 0.8);
  const bk = bump(t, T.real, T.real + 0.5);
  if (bk > 0) { const hp = CAST.handPos('you', { ...HERO, ...PJ, turn: 0.45, lean: 10, armR: 130, bendR: 0 }, 1); over += star4(hp[0] + 10, hp[1] - 10, 40 * bk, t * 300, '#FFF6B0'); }
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: sc.body + hero, over });
  if (t >= T.real) o += zoomLines(960, 540, 1 - seg(t, T.real + 0.2, T.real + 0.9), t, '#FFFFFF', 22, 420);
  return o + smash(t, T.real, 0.12, 0.6);
}
// 12./14. the two-shot with his open palm; a coin pops (Tink!) and arcs into it
const PALM_POSE = { ...HERO, ...PJ, turn: 0.45, lean: 8, armR: 100, bendR: 45, armL: 14 };
const palmAt = () => { const h = CAST.handPos('you', PALM_POSE, 1); return { x: h[0], y: h[1] - 10 }; };
function palmCoins(t, n) {
  const p = palmAt();
  let g = '';
  for (let i = 0; i < n; i++) g += B.coin(p.x + (i ? 6 : -2), p.y - 4 - i * 7, 14, 1.2, -8 + i * 10);
  return g;
}
function shCoin(t, first) {
  const cam = first ? camMove(t, CUT.coin1, CUT.palm, [800, 640, 1.7], [805, 630, 1.85]) : camMove(t, CUT.coin2, CUT.money, [820, 625, 1.6], [815, 610, 1.8]);
  const tc = first ? T.c1 : T.c2;
  const landed = t >= tc + 1.05;
  const rich = !first && t >= tc + 1.0;
  const face = rich ? { name: 'rich', eyes: { type: 'coin' } } : t > tc ? 'amazed' : 'happy';
  const hero = heroStand(t, { ...PALM_POSE, face, ...(rich ? boing(t, tc + 1.0, 0.14) : {}) }, { arms: false });
  const scf = t > tc - 0.15 && t < tc + 0.35 ? { name: 'excited' } : t < tc - 0.15 && !first && t > w(6, 'And') ? 'determined' : 'happy';
  const sc = scaDraw(t, { pose: { face: scf, look: [-0.7, -0.6], ...(t > tc - 0.1 && t < tc + 0.25 ? { pose: 'hop', hop: seg(t, tc - 0.1, tc + 0.25) * 0.5 } : {}) }, counter: !first && t > T.earnSca - 0.1, cs: 0.45 });
  const a = BR.anchor('scatolino', { x: SCA_DESK.x, y: SCA_DESK.y, s: 0.5, t }, 'coin');
  const p = palmAt();
  let over = beltGlow(t, 0.8) + sc.over;
  over += B.coinPop({ x: a.x, y: a.y, age: t - tc, land: [p.x, p.y], value: 1, s: 1.15, seed: first ? 1 : 2 });
  const held = first ? (landed ? 1 : 0) : 1 + (landed ? 1 : 0);
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: sc.body + hero + palmCoins(t, held), over });
  if (rich) { const hp = CAST.headTop('you', PALM_POSE); over = star4(hp.x - 40, hp.y + 160, 26 * bump(t, tc + 1.0, tc + 1.5), t * 300, '#FFF6B0'); o += view(cam, over); }
  return o + whip(t, first ? CUT.coin1 : CUT.coin2, first ? 1 : -1, 0.06);
}
// 13. insert: "A real one." — the coin in his palm glints
function shPalm(t) {
  const u = seg(t, CUT.palm, CUT.coin2);
  const push = 1 + 0.08 * ease.inOut(u);
  let g = S.rect(-40, -40, 2000, 1160, 0, { fill: '#1A1238' });
  // bokeh: the room's rainbow lights out of focus
  for (let i = 0; i < 9; i++) g += S.circle(200 + 200 * i + 40 * Math.sin(t * 0.5 + i), 220 + 520 * hash(i * 3.1), 90 + 60 * hash(i), { fill: rainbowAt(i / 9 + t * 0.15), opacity: 0.16 });
  g += softLight(1000, 600, 700, 420, rainbowAt(t * 0.2), 0.18, 3);
  g += E.bigHand(1080, 760, 1.3, -6, { grip: 0.6 });
  // the coin standing in the cupped palm (+ its shadow)
  const cx = 900, cy = 560, r = 165, wob = Math.sin(t * 7) * 0.12 * (1 - seg(t, CUT.palm, CUT.palm + 0.8));
  g += S.ellipse(cx + 10, cy + r - 6, r * 0.9, 24, { fill: '#000', opacity: 0.18 });
  g += B.coin(cx, cy, r, wob, -8);
  // the glint on "real"
  const gk = seg(t, T.glint - 0.05, T.glint + 0.45);
  if (gk > 0 && gk < 1) {
    const id = S.uid('s03c');
    const gx = lerp(cx - 200, cx + 200, ease.inOut(gk));
    g += S.clipDef(id, S.circle(cx, cy, r)) + S.g(S.path(`M${f(gx - 40)} ${f(cy - 160)}L${f(gx + 30)} ${f(cy - 160)}L${f(gx - 30)} ${f(cy + 160)}L${f(gx - 100)} ${f(cy + 160)}Z`, { fill: '#FFFFFF', opacity: 0.55 }), null, { 'clip-path': `url(#${id})` });
    g += star4(cx + 70, cy - 80, 70 * Math.sin(gk * Math.PI), t * 200, '#FFFFFF');
  }
  g += star4(cx - 120, cy - 120, 26 * (0.5 + 0.5 * Math.sin(t * 6)), t * 90, '#FFF6B0') + star4(cx + 150, cy + 40, 18 * (0.5 + 0.5 * Math.sin(t * 5 + 2)), t * 90, '#FFF6B0');
  let o = S.g(g, `translate(960 540) scale(${f(push)}) translate(-960 -540)`);
  return o + edgeDark(0.4) + whip(t, CUT.palm, 1, 0.06);
}
// 15. "He still makes money. In REAL LIFE!" — he jumps for joy; smash-zoom with coin eyes
function shMoney(t) {
  const cam = t < T.realLife - 0.05 ? camMove(t, CUT.money, T.realLife, [760, 640, 1.35], [760, 630, 1.45]) : camMove(t, T.realLife - 0.05, T.realLife + 0.2, [760, 630, 1.45], [670, 580, 2.5], ease.out);
  const hop = Math.abs(Math.sin((t - CUT.money) * 6.5));
  const rl = t >= T.realLife - 0.05;
  const hero = heroStand(t, { turn: 0.25, lift: 50 * hop * (rl ? 0.4 : 1), armL: 150 + 20 * Math.sin(t * 13), armR: 150 - 20 * Math.sin(t * 13), face: rl ? { name: 'rich', eyes: { type: 'coin' }, fx: ['sparkles'] } : 'joy', sy: 1 + 0.05 * Math.sin(t * 13), ...NV(cam) }, { arms: false });
  const sc = scaDraw(t, { pose: { face: 'joy' }, cs: 0.45 });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: sc.body + hero, over: beltGlow(t, 0.8) + sc.over });
  if (rl) o += zoomLines(960, 500, 1 - seg(t, T.realLife + 0.3, T.realLife + 1.0), t, '#FFE14D', 26, 380) + K.confetti(t, T.realLife, 50, 4);
  return o + smash(t, T.realLife, 0.12, 0.6) + whip(t, CUT.money, 1, 0.06);
}

// ================================================================= THE OTHERS
// the hero standing, watching the belt (wide shots)
const heroWatch = (t, extra = {}) => heroStand(t, { turn: 0.5, face: 'amazed', armL: 16, armR: 22, ...extra }, { arms: false });
// 16. Pancakini rides out — CHANT, card, coin fountain
function shPanc(t) {
  const cam = shakeCam(camMove(t, CUT.panc, CUT.calz, [1110, 600, 1.45], [1130, 620, 1.6]), t, [[T.pancPay + 0.1, 0.4, 12]]);
  const c = cast(t, { calz: false, rex: false, scaO: { pose: { turn: 0.45, face: 'excited' } }, hero: heroWatch(t) });
  let over = beltGlow(t, 0.8) + c.over;
  const ek = seg(t, T.pancIn, T.pancIn + 0.5);
  if (ek > 0 && ek < 1) over += S.ellipse(MON.mouth.x, MON.mouth.y, 30 + 160 * ease.out(ek), 14 + 70 * ease.out(ek), { fill: 'none', stroke: '#3D8BFF', 'stroke-width': f(12 * (1 - ek)), opacity: f(1 - ek) }) + star4(MON.mouth.x, MON.mouth.y - 30, 60 * (1 - ek), t * 300, '#FFFFFF');
  const ps = pancState(t);
  if (ps) { const P = ps.belt ? pt(ps.u) : ps; over += B.coinFountain({ x: P.x, y: P.y - 150, t, n: 26, power: 760, spread: 0.6, r: 16, floorY: 1000, k: bump(t, T.pancPay - 0.05, T.pancPay + 1.6), seed: 3 }); }
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: c.desk + c.standing, over });
  o += chantO(t, 8, 'rare', { y: 250 });
  o += B.card({ key: 'pancakini', x: 1580, y: 600, s: 0.6, rot: 7, t, k: seg(t, T.pancPay + 0.15, T.pancPay + 0.65), out: seg(t, A[8].b + 0.45, A[8].b + 0.75) });
  return o + whip(t, CUT.panc, 1, 0.06);
}
// 17. Calzino — rides out, takes off, loops over the room
function shCalz(t) {
  const st = calzState(t);
  const fx = st && !st.belt ? st.x : 1100, fy = st && !st.belt ? st.y : 520;
  const cam = shakeCam(camAt(lerp(1150, fx, 0.4), lerp(500, fy, 0.5) - 110, 1.3), t, [[T.calzPay + 0.1, 0.4, 12]]);
  const c = cast(t, { rex: false, scaO: { pose: { turn: 0.3, face: 'shocked', look: [0.3, -0.8] } }, hero: heroWatch(t, { headRot: -6, face: 'joy' }) });
  let over = beltGlow(t, 0.8) + c.flying + c.over;
  if (st && !st.belt) over += B.coinFountain({ x: st.x, y: st.y, t, n: 22, power: 420, spread: 0.9, r: 14, floorY: 1000, k: bump(t, T.calzPay - 0.05, T.calzPay + 1.4), seed: 6 });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: c.desk + c.standing, over });
  o += chantO(t, 9, 'epic', { y: 250 });
  o += B.card({ key: 'calzino', x: 1600, y: 620, s: 0.6, rot: 7, t, k: seg(t, T.calzPay + 0.15, T.calzPay + 0.65), out: seg(t, A[9].b + 0.25, A[9].b + 0.5) });
  return o + whip(t, CUT.calz, -1, 0.06);
}
// 18. Frigorifero squeezes out of the screen like jelly, jumps, lands on "REX!" — THUD; then roars coins
function shRex(t) {
  const base = t < T.rexJump ? camMove(t, CUT.rex, T.rexJump, [985, 400, 1.75], [975, 420, 2.0]) : t < T.rexLand ? camMove(t, T.rexJump, T.rexLand, [975, 420, 2.0], [780, 560, 0.98], ease.out) : camMove(t, T.rexLand, CUT.m25, [780, 560, 0.98], [800, 560, 0.94]);
  const cam = shakeCam(base, t, [[T.rexLand, 0.7, 30], [T.roar0, 1.2, 6], [CUT.rex, T.rexJump - CUT.rex, 4]]);
  const jump = bump(t, T.rexLand, T.rexLand + 0.45);
  const scared = t > T.rexJump ? 1 : 0;
  const hero = heroWatch(t, { turn: -0.2, face: scared ? (t < T.rexLand + 0.6 ? 'scared' : 'amazed') : 'amazed', lift: 60 * jump, armL: 30 + 120 * jump, armR: 30 + 120 * jump });
  const roar = t > T.roar0 && t < T.roar1;
  const c = cast(t, { scaO: { pose: { pose: jump > 0.05 ? 'hop' : 'stand', hop: seg(t, T.rexLand, T.rexLand + 0.5), face: 'shocked', turn: -0.4 } }, pancO: { pose: { face: 'shocked', wobble: 1 + 3 * jump } }, rexO: { pose: roar ? { pose: 'roar' } : {} }, hero });
  let over = beltGlow(t, 0.8) + c.flying + c.over;
  let glassGlow = '';
  if (t < T.rexJump) { const sk = seg(t, T.rexIn, T.rexJump); glassGlow = E.softLight(MON.cx, MON.cy + 60, 160 + 120 * sk, 110 + 80 * sk, '#BFF4FF', 0.45, 3) + E.glassRipple(MON, t, 1, '#FFB020'); }
  over += E.puffs(REX_SPOT.x, REX_SPOT.y, t - T.rexLand, 10, 380, 1.1);
  if (roar || t > T.roar1) { const m = BR.anchor('frigorifero', { x: REX_SPOT.x, y: REX_SPOT.y, s: 0.5, t, flip: true, pose: 'roar' }, 'mouth'); over += B.coinFountain({ x: m.x + 30, y: m.y, t, n: 40, power: 900, spread: 0.7, r: 18, floorY: 1010, k: bump(t, T.roar0, T.roar1 + 0.5), seed: 9 }); }
  let o = roomShot(t, cam, { belt: roomBelt(t) + glassGlow, standing: c.desk + c.standing, over });
  o += chantO(t, 10, 'legendary', { y: 240, rays: t > T.rexLand });
  o += B.card({ key: 'frigorifero', x: 1600, y: 560, s: 0.62, rot: 6, t, k: seg(t, T.rexLand + 0.25, T.rexLand + 0.75), out: seg(t, A[10].b + 1.0, A[10].b + 1.3) });
  return o + whip(t, CUT.rex, 1, 0.06);
}

// ================================================================= THE MONEY
// 19. "Twenty-five a second!" — Pancakini close, $25/s bumping, a fountain over his butter pat
function shM25(t) {
  const cam = camMove(t, CUT.m25, CUT.m300, [PANC_SPOT.x - 30, 880, 2.6], [PANC_SPOT.x - 10, 860, 3.0]);
  const pose = { x: PANC_SPOT.x, y: PANC_SPOT.y, s: 0.5, t, pose: 'wave', face: 'joy' };
  const head = BR.anchor('pancakini', pose, 'card');
  let over = beltGlow(t, 0.6) + B.coinFountain({ x: head.x, y: head.y + 40, t, n: 30, power: 650, spread: 0.7, r: 14, floorY: 1000, seed: 11 });
  over += B.perSec({ x: head.x, y: head.y - 26, value: 25, t, s: 1.0, rarity: 'rare', bump: Math.max(bump(t, T.n25, T.n25 + 0.4), bump(t, T.sec, T.sec + 0.4)) });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: BR.pancakini(pose), over });
  return o + smash(t, CUT.m25, 0.08, 0.5) + whip(t, CUT.m25, 1, 0.06);
}
// 20. "Three hundred!" — tracking the flying sock, coins raining off it
function shM300(t) {
  const st = calzState(t);
  const cam = camAt(st.x, st.y + 20, 2.3);
  const c = calzDraw(t, { counter: false });
  const a = BR.anchor('calzino', c.pose, 'card');
  let over = c.body + B.perSec({ x: a.x, y: a.y - 10, value: 300, t, s: 0.9, rarity: 'epic', bump: Math.max(bump(t, T.n300, T.n300 + 0.35), bump(t, T.h300, T.h300 + 0.4)) });
  for (let i = 0; i < 10; i++) { const q = calzState(t - i * 0.08); const fall = i * 0.08; over += B.coin(q.x + 10 * Math.sin(i), q.y + 60 + 900 * fall * fall + 120 * fall, 12, t * 9 + i, 0); }
  let o = roomShot(t, cam, { belt: roomBelt(t), over: beltGlow(t, 0.6) + over });
  return o + whip(t, CUT.m300, -1, 0.07);
}
// 21. "Two THOUSAND FIVE HUNDRED!" — low on the rex roaring coins; zoom punches on each word; you dance in from the right
function shM2500(t) {
  let z = 1.25 + 0.06 * (bump(t, T.thou, T.thou + 0.3) + bump(t, T.five, T.five + 0.3)) + 0.1 * bump(t, T.hund, T.hund + 0.5);
  const cam = shakeCam(camAt(lerp(420, 470, seg(t, CUT.m2500, CUT.dance)), 640, z), t, [[T.thou, 0.3, 8], [T.hund, 0.5, 14]]);
  const pose = { x: REX_SPOT.x, y: REX_SPOT.y, s: 0.5, t, flip: true, pose: 'roar' };
  const m = BR.anchor('frigorifero', pose, 'mouth'), c = BR.anchor('frigorifero', pose, 'card');
  const hero = heroStand(t, { x: 820, ...ACT.floss(t), lift: 30 * Math.abs(Math.sin(t * 9)), face: { name: 'rich', eyes: { type: 'coin' } }, turn: -0.2 }, { arms: false });
  let standing = BR.frigorifero(pose) + hero;
  let over = B.coinFountain({ x: m.x + 30, y: m.y, t, n: 60, power: 1100, spread: 0.75, r: 18, floorY: 1010, seed: 13 });
  over += B.perSec({ x: m.x + 250, y: m.y - 150, value: 2500, t, s: 1.35, rarity: 'legendary', bump: Math.max(bump(t, T.thou, T.thou + 0.35), bump(t, T.five, T.five + 0.35), bump(t, T.hund, T.hund + 0.5)) });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing, over });
  return o + whip(t, CUT.m2500, 1, 0.07);
}
// 22. the hero dancing in pyjamas in the coin rain; everybody earning; the CASH counter rolling
function shDance(t) {
  const cam = camMove(t, CUT.dance, CUT.sock, [880, 560, 1.06], [930, 560, 1.0]);
  const hero = heroStand(t, { ...ACT.floss(t * 1.1), lift: 34 * Math.abs(Math.sin(t * 6)), rot: 4 * Math.sin(t * 6), face: { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' }, turn: 0.1 }, { arms: false });
  const c = cast(t, { hero, scaO: { pose: { pose: 'hop', hop: ((t * 1.5) % 1) } }, pancO: { pose: { pose: 'waddle' } } });
  let over = c.flying + c.over + beltGlow(t, 0.7);
  over += B.coinRain({ t, density: 0.38, rect: [-80, -200, 2080, 1300], r: 22, seed: 5 });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: c.desk + c.standing, over });
  return o + whip(t, CUT.dance, -1, 0.07);
}
// the CASH counter (screen space) from the dance on, while we're in the room
function cashHud(t) {
  const on = ['dance', 'sock', 'home', 'hw', 'ate', 'ten'].includes(shotAt(t));
  if (!on) return '';
  const tl = t >= CUT.ten ? timeLapseCash(t) : null;
  return B.cashCounter({ x: 36, y: 46, value: tl ? tl.v : cashAt(t), t, s: 0.66, perSec: perSecAt(t), k: seg(t, CUT.dance, CUT.dance + 0.3) || 1, bump: tl ? 0 : B.rhythmBump(t, T.rexLand + 0.45, 1) });
}

// ================================================================= THE SOCK / THE HOMEWORK
// 23. the sock sniffs its way to the SOCKS drawer; the drawer slides open; it dives in
function sockFly(t) {
  const u = seg(t, CUT.sock, T.dive);
  const x = lerp(980, 1430, ease.inOut(u)), y = lerp(380, 470, ease.inOut(u)) + 18 * Math.sin(t * 6);
  if (t < T.dive) return { x, y, flip: true, pose: 'fly' };
  const d = seg(t, T.dive, T.inDrawer);
  return { x: lerp(1430, 1435, d), y: lerp(470, 560, ease.in(d)), flip: true, pose: 'dive', d };
}
function shSock(t) {
  const cam = camMove(t, CUT.sock, CUT.home, [1330, 520, 1.9], [1420, 560, 2.4]);
  const drawer = ease.outBack(seg(t, T.found - 0.05, T.found + 0.6));
  const st = sockFly(t);
  let fly = '';
  if (t < T.inDrawer) {
    const face = t < T.drawer - 0.2 ? 'sneaky' : 'love';
    fly = BR.calzino({ x: st.x, y: st.y + 110, s: 0.4, t, pose: st.pose, flip: st.flip, face, shadow: false, stink: 0.7 });
    if (t < T.drawer) for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; fly += S.path(`M${f(st.x + 40 + 40 * ph)} ${f(st.y - 20 - 30 * ph)} q12 -10 24 0`, ln(5, '#FFFFFF', 0.8 * (1 - ph))); }   // sniff sniff
  } else fly = sockNest(t, 1);
  const a = { x: st.x, y: st.y - 60 };
  const over = fly + B.earner({ x: a.x, y: a.y - 40, t, perSec: 300, t0: T.calzPay + 0.35, s: 0.5, rarity: 'epic', k: t < T.dive ? 1 : 1 - seg(t, T.dive, T.dive + 0.2) });
  let o = roomShot(t, cam, { set: { drawer }, belt: roomBelt(t), over: over + beltGlow(t, 0.5) });
  const hk = seg(t, T.drawer - 0.15, T.drawer + 0.35);
  if (hk > 0 && hk < 1) { const p = H.toScreen(cam, { x: st.x - 40, y: st.y - 120 }); o += S.g(S.path('M0 12 C-26 -8 -14 -30 0 -16 C14 -30 26 -8 0 12Z', ol('#FF5FA8', 5)), tf(p.x, p.y - 40 * hk, 1.6 * ease.outBack(hk))); }
  return o + whip(t, CUT.sock, 1, 0.06);
}
// the sock curled up in the drawer among plain socks
function sockNest(t, k = 1, peek = 0) {
  const P = SP.sockDrawer.inside;
  let g = BR.plainSock({ x: P.x - 70, y: P.y + 6, s: 0.4, rot: -12, col: '#FFFFFF', stripe: '#4AB8FF' }) + BR.plainSock({ x: P.x + 78, y: P.y + 4, s: 0.4, rot: 14, col: '#FFE34A', stripe: '#FF5A7A', curl: 0.4 });
  g += BR.calzino({ x: P.x, y: P.y + 4, s: 0.4, t, pose: peek > 0 ? 'fly' : 'curl', face: peek > 0 ? 'shocked' : undefined, stink: 0.3, shadow: false, flip: peek > 0 });
  g += BR.plainSock({ x: P.x + 8, y: P.y + 16, s: 0.4, rot: 4, col: '#5ADF8A', stripe: '#FFFFFF' });
  return g;
}
// 24. "He was home." — close-up in the drawer: curled up, hearts, warm light
function shHome(t) {
  const cam = camMove(t, CUT.home, CUT.hw, [1435, 565, 3.3], [1435, 570, 3.7]);
  let over = softLight(SP.sockDrawer.inside.x, SP.sockDrawer.inside.y - 30, 200, 120, '#FFD27A', 0.35, 4) + sockNest(t);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; over += S.g(S.path('M0 10 C-22 -6 -12 -26 0 -13 C12 -26 22 -6 0 10Z', ol('#FF5FA8', 4)), tf(SP.sockDrawer.inside.x - 50 + 34 * i, SP.sockDrawer.inside.y - 60 - 90 * ph, 0.5 + 0.4 * Math.sin(ph * Math.PI)), { opacity: f(1 - ph) }); }
  over += B.earner({ x: SP.sockDrawer.inside.x + 60, y: SP.sockDrawer.inside.y - 110, t, perSec: 300, t0: T.calzPay + 0.35, s: 0.32, rarity: 'epic' });
  let o = roomShot(t, cam, { set: { drawer: 1 }, belt: roomBelt(t), over });
  return o + tint('#FFB060', 0.06) + whip(t, CUT.home, -1, 0.06);
}
// 25. "No, no, no! Not my homework!" — the rex's tongue lashes out at the backpack and swallows it
const REX_POSE = (t, extra = {}) => ({ x: REX_SPOT.x, y: REX_SPOT.y, s: 0.5, t, flip: true, ...extra });
const BAG = { x: 600, y: 872 - 52 };
function shHw(t) {
  const cam = camMove(t, CUT.hw, CUT.ate, [580, 700, 1.4], [560, 690, 1.5]);
  const out = seg(t, T.lick, T.grab), back = seg(t, T.grab, T.gulp - 0.1), gulped = t >= T.gulp - 0.1;
  const open = t < T.lick - 0.3 ? 0.15 * bump(t, CUT.hw, T.lick) : !gulped ? 0.75 : Math.max(0, 0.75 - 6 * (t - T.gulp + 0.1));
  const rp = REX_POSE(t, { open: gulped && t > T.gulp + 0.05 ? undefined : open, chomp: t > T.gulp + 0.05, face: !gulped ? 'hungry' : undefined, look: [0.6, 0.6] });
  const m = BR.anchor('frigorifero', rp, 'mouth');
  // the backpack + tongue
  const bx = t < T.grab ? BAG.x : lerp(BAG.x, m.x, ease.in(back)), by = t < T.grab ? BAG.y : lerp(BAG.y, m.y, ease.in(back)) - 80 * Math.sin(back * Math.PI);
  const bs = 0.5 * (1 - 0.5 * back);
  let bag = gulped ? '' : S.g(E.backpack(), tf(bx, by, bs, t < T.grab ? 0 : 200 * back));
  let tongue = '';
  if (t >= T.lick && !gulped) {
    const tx = t < T.grab ? lerp(m.x, BAG.x, ease.out(out)) : bx, ty = t < T.grab ? lerp(m.y, BAG.y, ease.out(out)) : by;
    const d = `M${f(m.x)} ${f(m.y + 10)} Q${f((m.x + tx) / 2)} ${f(Math.min(m.y, ty) - 60)} ${f(tx)} ${f(ty)}`;
    tongue = S.path(d, ln(34, LINEC)) + S.path(d, ln(24, '#FF7A9A')) + S.ellipse(tx, ty, 26, 20, ol('#FF7A9A', 5));
  }
  // the hero runs in from the right and reaches out
  const runU = seg(t, CUT.hw, CUT.hw + 0.8);
  const hx = lerp(1180, 860, ease.out(runU));
  const hero = runU < 1
    ? actor('you', t, { x: hx, y: 990, s: 0.5, ...PJ, view: 'side', ...ACT.run(t * 16), face: 'scared' }, { arms: false })
    : heroStand(t, { x: 860, turn: -0.5, lean: -8, armL: 100 + 10 * Math.sin(t * 20), armR: 70, bendL: 10, face: t < T.gulp ? 'scared' : 'shocked' }, { arms: false });
  const standing = BR.frigorifero(rp) + bag + tongue + hero;
  let over = earnerOf('frigorifero', rp, t, { s: 0.6 });
  if (gulped) { const gk = seg(t, T.gulp, T.gulp + 0.5); if (gk < 1) over += S.g(TS('GULP!', 0, 0, 70, '#FFE14D', { 'stroke-width': 10 }), tf(m.x + 40, m.y - 120 - 40 * gk, ease.outBack(seg(gk, 0, 0.4)), -8), { opacity: f(1 - seg(gk, 0.6, 1)) }); }
  let o = roomShot(t, cam, { set: { backpack: false }, belt: roomBelt(t), standing, over });
  return o + whip(t, CUT.hw, 1, 0.06);
}
const LINEC = '#151515';
// 26. "Your Legendary ate your homework." — chomp chomp, BURP: paper scraps fly; you clutch your head
function shAte(t) {
  const cam = camMove(t, CUT.ate, CUT.excuse, [520, 610, 1.25], [490, 590, 1.38]);
  const bk = seg(t, T.burp, T.burp + 1.3);
  const rp = REX_POSE(t, bk > 0 ? { burp: bk } : { chomp: true });
  const m = BR.anchor('frigorifero', rp, 'mouth');
  const hero = heroStand(t, { x: 860, turn: -0.45, armL: 150, armR: 150, bendL: 100, bendR: 100, face: 'crying', headRot: 6 * Math.sin(t * 3) }, { arms: false });
  let over = earnerOf('frigorifero', rp, t, { s: 0.6 }) + E.scraps(m.x + 40, m.y, t - T.burp - 0.2, 12, 4, 0.9);
  let o = roomShot(t, cam, { set: { backpack: false }, belt: roomBelt(t), standing: BR.frigorifero(rp) + hero, over });
  return o + whip(t, CUT.ate, -1, 0.06);
}
// 27. the chewed notebook flutters down; sepia for "history"; TRUE! stamp on "true"
function shExcuse(t) {
  const u = seg(t, CUT.excuse, CUT.excuse + 0.9);
  const land = u >= 1;
  const sway = Math.sin(u * Math.PI * 2.2) * (1 - u);
  const nx = 960 + 160 * sway, ny = lerp(-260, 520, ease.out(u)), rot = lerp(-40, -6, u) + 18 * sway;
  const push = 1 + 0.1 * ease.inOut(seg(t, CUT.excuse + 0.9, CUT.rich));
  let g = S.rect(-40, -40, 2000, 1160, 0, { fill: '#7A5236' });
  for (let i = 0; i < 9; i++) g += S.path(`M-40 ${-20 + i * 140}H1960`, ln(6, '#5E3C26')) + S.path(`M${(i * 437) % 1900} ${-20 + i * 140}v140`, ln(5, '#5E3C26'));
  g += softLight(960, 540, 900, 520, '#FFC68A', 0.18, 3);
  g += S.ellipse(nx + 20, 560 + 300, 280 * (land ? 1 : 0.6 + 0.4 * u), 40, { fill: '#000', opacity: 0.25 });
  g += S.g(X.homework({ chewed: 1 }), tf(nx, ny, 1.8 * (1 + 0.04 * bump(t, CUT.excuse + 0.9, CUT.excuse + 1.1)), rot));
  // the excuse note
  const nk = seg(t, T.excuseW - 0.1, T.excuseW + 0.25);
  if (nk > 0) g += S.g(S.rect(-230, -70, 460, 140, 10, ol('#FFF27A', 6)) + TF('EXCUSE: "MY FRIDGE', 0, -12, 34, '#3A2A10') + TF('ATE IT"', 0, 34, 34, '#3A2A10'), tf(1380, 300, ease.outBack(nk), 8));
  let o = S.g(g, `translate(960 540) scale(${f(push)}) translate(-960 -540)`);
  // "history": sepia + film scratches
  const hk = bump(t, T.history - 0.15, T.excuseW);
  if (hk > 0.01) {
    o += tint('#704214', 0.42 * hk);
    for (let i = 0; i < 6; i++) { const x = (hash(Math.floor(t * 12) + i * 7) * 1920); o += S.path(`M${f(x)} 0v1080`, ln(2 + 3 * hash(i), '#FFF4D8', 0.5 * hk)); }
    o += edgeDark(0.6 * hk, '#2A1808');
  }
  o += E.stamp('TRUE!', 1360, 330, seg(t, T.trueW - 0.05, T.trueW + 0.35), { size: 150, col: '#E8283C', rot: -12, sub: 'EXCUSE VERIFIED' });
  return S.g(o, t > T.trueW && t < T.trueW + 0.3 ? `translate(${f(10 * Math.sin(t * 90))} 0)` : null) + whip(t, CUT.excuse, 1, 0.06) + edgeDark(0.3);
}

// ================================================================= RICH / DAD
// 28. counting stacks in the coin mountain: "Four thousand... five thousand... I'm RICH!"
function richPile(t, o = {}) {
  const back = B.coinPile({ x: 560, y: 990, w: 600, h: 300, t, seed: 3, back: true });
  const front = B.coinPile({ x: RICH_SPOT.x, y: 1004, w: 780, h: 200, t, seed: 5, sparkle: true });
  return { back, front };
}
function shRich(t) {
  const cam = t < T.rich - 0.05 ? camMove(t, CUT.rich, T.rich, [880, 770, 1.6], [870, 750, 1.75]) : camMove(t, T.rich - 0.05, T.rich + 0.2, [870, 750, 1.75], [860, 650, 2.4], ease.out);
  const pk = (tw) => bump(t, tw - 0.25, tw + 0.35);
  const richNow = t >= T.rich - 0.05;
  const hero = actor('you', t, { ...RICH_SPOT, s: 0.5, ...PJ, turn: 0.15, armR: richNow ? 160 : 40 + 70 * Math.max(pk(T.k4), pk(T.k5)), armL: richNow ? 160 : 30, bendR: richNow ? 0 : 40, face: richNow ? { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' } : { name: 'rich', eyes: { type: 'coin' } }, ...NV(cam), ...(richNow ? boing(t, T.rich, 0.12) : {}) }, { arms: false });
  const P = richPile(t);
  // stacks in front of the pile: one per number
  let stacks = '';
  const st = [[680, 1010, T.k4], [1040, 1012, T.k5]];
  for (const [x, y, tw] of st) { const k = seg(t, tw - 0.2, tw + 0.25); if (k > 0) stacks += B.coinStack({ x, y: y - 30 * (1 - ease.outBack(k)), n: 9, r: 28, k: Math.min(1, k * 1.5) }); }
  const sc = BR.scatolino({ x: 1215, y: 992, s: 0.5, t, pose: 'sit', face: richNow ? 'joy' : 'happy', look: [-0.7, -0.4] });
  let over = '';
  for (const [x, y, tw, txt] of [[680, 1010, T.k4, '$4,000'], [1040, 1012, T.k5, '$5,000']]) { const age = t - tw; if (age > 0 && age < 1.3) over += B.cashPop({ x, y: y - 150, age, text: txt, s: 0.8 }); }
  if (richNow) over += B.coinBurst({ x: RICH_SPOT.x, y: 560, age: t - T.rich, n: 40, r: 18, floorY: 1000, power: 1300 });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: P.back + hero + P.front + stacks + sc, over: over + beltGlow(t, 0.6) });
  if (richNow) o += zoomLines(960, 420, 1 - seg(t, T.rich + 0.3, T.rich + 0.9), t, '#FFE14D', 26, 360);
  return o + smash(t, T.rich, 0.12, 0.6) + whip(t, CUT.rich, 1, 0.06);
}
// 29. "Kiddo? What's that jingling?" — the bedroom door: the hallway light comes on under it, feet shadows
function shDoor(t) {
  const cam = camMove(t, CUT.door, CUT.freeze2, [-225, 600, 1.4], [-225, 640, 1.7]);
  const lk = seg(t, T.kiddo - 0.2, T.kiddo);
  let o = roomShot(t, cam, { over: E.doorLight(SP.door.x0 + 6, SP.door.x1 - 6, 770, lk, t, seg(t, T.whats - 0.3, T.whats)) });
  return o + edgeDark(0.35) + whip(t, CUT.door, -1, 0.08);
}
// the frozen tableau (everyone at FREEZE time, eyes on the door)
function frozen(t, tf_) {
  const hero = actor('you', tf_, { ...RICH_SPOT, s: 0.5, ...PJ, turn: -0.4, armR: 160, armL: 160, face: { name: 'scared', eyes: { look: [-1, 0] } } }, { arms: false });
  const P = richPile(tf_);
  const sc = BR.scatolino({ x: 1215, y: 992, s: 0.5, t: tf_, pose: 'sit', face: 'shocked', look: [-1, -0.2], blink: 0 });
  const rex = BR.frigorifero(REX_POSE(tf_, { face: 'shocked', open: 0.3, look: [-0.8, 0] }));
  const panc = BR.pancakini({ x: PANC_SPOT.x, y: PANC_SPOT.y, s: 0.5, t: tf_, face: 'shocked', wobble: 0 });
  const coins = B.coinBurst({ x: RICH_SPOT.x, y: 560, age: 0.38, n: 40, r: 18, floorY: 1000, power: 1300 });
  return { standing: P.back + hero + P.front + sc + panc + rex, over: coins };
}
// 30. FREEZE — every head turns to the door, coins stuck in the air, "!" pops
function shFreeze2(t) {
  const cam = camMove(t, CUT.freeze2, CUT.hide, [860, 600, 1.0], [860, 620, 1.12], ease.out);
  const fz = frozen(t, CUT.freeze2 + 0.02);
  let over = fz.over;
  const heads = [[RICH_SPOT.x, 470, 0], [1215, 860, 0.08], [REX_SPOT.x + 20, 230, 0.16], [PANC_SPOT.x, 820, 0.24], [SP.sockDrawer.x, 520, 0.32]];
  for (const [x, y, d] of heads) over += E.exclaim(x, y, seg(t, CUT.freeze2 + 0.1 + d, CUT.freeze2 + 0.3 + d), 0.9);
  let o = roomShot(t, cam, { set: { drawer: 1 }, belt: roomBelt(t, { speed: 0 }), standing: fz.standing, over: over + sockNest(CUT.freeze2, 1, 1) });
  o += tint('#3A4A7A', 0.18) + edgeDark(0.4);
  return o + smash(t, CUT.freeze2, 0.06, 0.4);
}
// Pancakini on a plate on the desk, pretending to be breakfast
const plateGag = () => S.ellipse(900, 600, 110, 22, ol('#FFFFFF', 5)) + S.ellipse(900, 597, 80, 13, { fill: '#E8E8F0' }) + S.path('M1020 560 L1030 610 M1012 560 v18 M1020 560 v18 M1028 560 v18', ln(5, '#C9CED8')) +
  BR.pancakini({ x: 900, y: 598, s: 0.5, t: CUT.hide, face: 'sleepy', wobble: 0 });
// 31. "Nothing! Piggy bank!" — the hide whirlwind: Scatolino frozen on his head, Pancakini on a plate, the piggy held up
function shHide(t) {
  const cam = camMove(t, CUT.hide, CUT.big, [800, 600, 2.05], [790, 592, 2.2]);
  const wk = 1 - seg(t, CUT.hide + 0.18, T.piggy);   // whirlwind
  const pose = { x: HERO.x, y: 990, s: 0.5, ...PJ, turn: -0.3, armL: 120, armR: 120, bendL: -60, bendR: -60, face: { name: 'happy', mouth: 'bigGrin', fx: ['sweat'] }, ...NV(cam) };
  let hero = actor('you', t, pose, { arms: false });
  const ht = CAST.headTop('you', pose);
  // Scatolino holding still on his head (only his eyes move)
  const sca = BR.scatolino({ x: ht.x + 4, y: ht.y + 6, s: 0.5, t: CUT.hide, pose: 'sit', face: 'neutral', look: [Math.sin(t * 3) > 0 ? -0.9 : 0.9, 0], shadow: false });
  // the piggy bank held up to the door
  const pig = H.piggyBank(ht.x - 6, ht.y + 300, 1.2, TN);
  let standing = wk > 0.05 ? '' : plateGag();
  if (wk > 0.05) for (let i = 0; i < 4; i++) standing += S.g(actor('you', t, { x: 500 + i * 260, y: 990, s: 0.5, ...PJ, view: 'side', ...ACT.run(t * 20 + i) }, { arms: false }), null, { opacity: f(0.25 * wk) });
  let o = roomShot(t, cam, { set: { drawer: 0 }, belt: roomBelt(t), standing: standing + hero + (wk > 0.05 ? '' : sca + pig) });
  if (wk > 0.05) o += E.speedStreaks(t, wk, '#FFFFFF', 18, 4);
  return o + smash(t, T.piggy, 0.08, 0.4) + whip(t, CUT.hide, 1, 0.08);
}
// 32. "A very... big piggy bank." — pan to the fridge-rex in a paper pig snout, holding perfectly still; still popping coins
function shBig(t) {
  const cam = camMove(t, T.very, T.bigW, [790, 592, 2.2], [250, 560, 1.32], ease.inOut);
  const pose = { x: HERO.x, y: 990, s: 0.5, ...PJ, turn: -0.3, armL: 120, armR: 120, bendL: -60, bendR: -60, face: { name: 'happy', mouth: 'bigGrin', fx: ['sweat'] }, ...NV(cam) };
  const hero = actor('you', t, pose, { arms: false });
  const ht = CAST.headTop('you', pose);
  const sca = BR.scatolino({ x: ht.x + 4, y: ht.y + 6, s: 0.5, t: CUT.hide, pose: 'sit', face: 'neutral', look: [Math.sin(t * 3) > 0 ? -0.9 : 0.9, 0], shadow: false });
  const pig = H.piggyBank(ht.x - 6, ht.y + 300, 1.2, TN);
  // the rex in the corner: stiff (frozen idle), eyes darting
  const darting = Math.sin(t * 2.5) > 0 ? 0.8 : -0.8;
  const rp = { x: REX_CORNER.x, y: REX_CORNER.y, s: 0.5, t: CUT.hide, flip: true, face: 'happy', look: [darting, 0], brow: 0.6 };
  const head = BR.anchor('frigorifero', rp, 'head');
  const snout = E.pigDisguise(head.x + 20, head.y + 140, 0.5, t, 1, -260);
  let over = earnerOf('frigorifero', rp, t, { s: 0.6, lift: -150, dx: 230 });
  const ok = seg(t, T.piggy2, T.piggy2 + 0.5);
  if (ok > 0 && ok < 1) over += S.g(TFS('oink.', 0, 0, 44, '#FFB8D4'), tf(head.x + 200, head.y + 330 - 30 * ok, ease.outBack(seg(ok, 0, 0.3))), { opacity: f(1 - seg(ok, 0.7, 1)) });
  let o = roomShot(t, cam, { set: { drawer: 0 }, belt: roomBelt(t), standing: plateGag() + BR.frigorifero(rp) + snout + hero + sca + pig, over });
  return o;
}

// ================================================================= TEN MINUTES / THE STREET / THE PLUG
const TL_SPEED = 8;
function timeLapseCash(t) {
  const u = seg(t, CUT.ten, CUT.compare);
  return { v: Math.round(lerp(cashAt(CUT.ten), 1695600, ease.in(u))) };
}
// 33. time-lapse: everything at 8×, coin heaps growing, 00:01 → 00:10
function shTen(t) {
  const tt = CUT.ten + (t - CUT.ten) * TL_SPEED;
  const ts = Math.floor(tt * 3) / 3;
  const cam = camMove(t, CUT.ten, CUT.compare, [900, 560, 1.0], [900, 560, 1.06]);
  const u = seg(t, CUT.ten, CUT.compare);
  const hero = actor('you', ts, { ...RICH_SPOT, s: 0.5, ...PJ, armR: 40 + 100 * Math.abs(Math.sin(ts * 3)), armL: 40 + 100 * Math.abs(Math.cos(ts * 3)), face: { name: 'rich', eyes: { type: 'coin' } } }, { arms: false });
  const P = { back: B.coinPile({ x: 600, y: 990, w: 560 + 200 * u, h: 300 + 260 * u, t: ts, seed: 3, back: true }) + B.coinPile({ x: 1200, y: 990, w: 480 + 260 * u, h: 220 + 240 * u, t: ts, seed: 7, back: true }), front: B.coinPile({ x: RICH_SPOT.x, y: 1004, w: 780, h: 200 + 40 * u, t: ts, seed: 5 }) };
  const sc = BR.scatolino({ x: 1215, y: 992, s: 0.5, t: ts, pose: 'hop', hop: (ts * 2) % 1 });
  const rex = BR.frigorifero(REX_POSE(ts, { chomp: true }));
  const panc = BR.pancakini({ x: PANC_SPOT.x, y: PANC_SPOT.y, s: 0.5, t: ts, pose: 'waddle' });
  const cz = calzDraw(ts, { counter: false, trail: false });
  let over = cz.body + B.coinRain({ t: tt, density: 0.3, r: 20, seed: 8, speed: 900 });
  let o = roomShot(ts, cam, { set: { coins: 0.13 + 0.17 * u, coinsDepth: 50 + 30 * u }, belt: roomBelt(tt, { items: [] }), standing: P.back + hero + P.front + sc + panc + rex, over });
  o += E.clockPlate(1660, 130, clockAt(t), 0.8, seg(t, CUT.ten, CUT.ten + 0.25));
  // fast-forward badge
  o += S.g(S.rect(-90, -40, 180, 80, 20, ol('#2A1A4A', 6)) + S.path('M-56 -22 L-14 0 L-56 22 Z M-6 -22 L36 0 L-6 22 Z', ol('#FFFFFF', 4)) + TF('×8', 66, 14, 30, '#FFE14D'), tf(1660, 250, 0.8));
  return o + whip(t, CUT.ten, -1, 0.08);
}
// 34. DAD · 1 MONTH vs YOU · 10 MINUTES
function shCompare(t) {
  let o = S.rect(-20, -20, 1960, 1120, 0, { fill: '#1C1240' });
  o += S.path(B.raysD(20, 1400, t * 8, 0.5), { fill: '#2C1C60', transform: 'translate(1260 560)' });
  // right: YOU · 10 MINUTES (first)
  const rk = seg(t, CUT.compare, CUT.compare + 0.35);
  if (rk > 0) {
    let g = B.jelly(-470, -430, 940, 860, 50, '#5A2EA6', { fill: 'url(#bkPanel)', stripe: true, lip: 14 });
    g += B.coinPile({ x: 0, y: 410, w: 840, h: 400, t, seed: 4 });
    g += actor('you', t, { x: 0, y: 30, s: 0.33, ...PJ, armL: 150, armR: 150, face: { name: 'rich', eyes: { type: 'coin' }, mouth: 'bigGrin' }, volume: false, lift: 14 * Math.abs(Math.sin(t * 6)) }, { arms: false });
    g += B.coinRain({ t, density: 0.12, rect: [-440, -400, 880, 800], r: 16, seed: 2 });
    g += TS('YOU · 10 MINUTES', 0, -362, 58, '#FFE14D', { 'stroke-width': 10 });
    g += B.cashCounter({ x: 0, y: 262, value: 1695600, roll: seg(t, CUT.compare, T.dadW), from: 400000, t, s: 0.8, anchor: 'center' });
    o += S.g(g, tf(1290, 520, ease.outBack(rk)));
  }
  // left: DAD · 1 MONTH (on "dad")
  const lk = seg(t, T.dadW - 0.15, T.dadW + 0.2);
  if (lk > 0) {
    let g = B.jelly(-300, -300, 600, 620, 44, '#2A6A9A', { stripe: false, lip: 12 });
    g += actor('dad', t, { x: 0, y: 220, s: 0.34, pajamas: true, face: { name: 'sleepy', eyes: { type: 'closed' } }, volume: false });
    g += B.coinStack({ x: 150, y: 250, n: 5, r: 26 }) + K.C.zzz(t, 110, -40);
    g += TS('DAD · 1 MONTH', 0, -230, 50, '#FFFFFF', { 'stroke-width': 9 });
    const sk = seg(t, T.month - 0.05, T.month + 0.3);
    g += S.g(S.rect(-110, -34, 220, 68, 30, ol('#FFFFFF', 6)) + TL('$3,900', 0, 20, 52, '#2A6A9A'), tf(0, 300, ease.outBack(sk)));
    o += S.g(g, tf(430, 560, ease.outBack(lk) * (1 - 0.1 * bump(t, T.month, T.month + 0.4)), -3));
    o += S.g(TS('VS', 0, 0, 120, '#FF5FA8', { 'stroke-width': 14 }), tf(820, 540, ease.outBack(seg(t, T.dadW, T.dadW + 0.3)), -8));
  }
  return o + edgeDark(0.35) + whip(t, CUT.compare, 1, 0.08);
}
// 35. outside: the belt runs out of the window, down the lawn, along the street toward town; NEXT SPAWN 0:59
function shStreet(t) {
  const u = ease.inOut(seg(t, CUT.street, CUT.plug));
  const cam = { zoom: lerp(1.2, 0.9, u), x: lerp(130, 820, u), y: lerp(10, 110, u) };
  const Lx = H.houseExterior.layers(t, cam, { time: 'night', belt: true, heroWindow: 'rainbow' });
  const geo = B.beltGeom(EXT_PATH, 90);
  const items = [];
  for (let i = 0; i < 9; i++) { const uu = ((t * 0.06 + i / 9) % 1); items.push({ u: uu, svg: B.coin(0, -22, 18, t * 6 + i, 0) }); }
  let wb = B.belt({ path: EXT_PATH, t, width: 100, mode: 'lucky', glow: 1, items });
  wb += rainbowLight(EX.heroWindow.x, EX.heroWindow.y, 260, 200, t, 0.3, 3);
  const ns = B.nextSpawn({ x: 1380, y: 250, sec: 59 - Math.floor(t - CUT.street), t, s: 1.05, k: seg(t, CUT.street + 0.2, CUT.street + 0.5) });
  return Lx.bg + Lx.mid + view(cam, wb) + Lx.fg + Lx.light + ns + whip(t, CUT.street, 1, 0.08);
}
// 36. the plug — "right there." ... his hand reaches toward it — and pulls back. "You didn't."
function shPlug(t) {
  const cam = camMove(t, CUT.plug, CUT.greedy, [724, 760, 2.8], [724, 760, 3.2]);
  let o = roomShot(t, cam, { belt: roomBelt(t), over: softLight(724, 740, 90, 70, rainbowAt(t * 0.5), 0.5, 3) });
  // the hand: in, hovers, back out
  const inK = ease.inOut(seg(t, T.didnt - 0.75, T.didnt - 0.15)), outK = ease.inOut(seg(t, T.didnt + 0.15, T.didnt + 0.8));
  const hx = lerp(2300, 1180, inK) + lerp(0, 900, outK);
  if (inK > 0) o += E.bigHand(hx, 520 + 20 * Math.sin(t * 7) * (1 - outK), 0.7, -4 + 10 * outK, { point: true, grip: 0.8 });
  return o + edgeDark(0.45) + whip(t, CUT.plug, -1, 0.08);
}
// 37. "Just one more. Then I'll stop." — his greedy face in the rainbow belt light; push in; → black
function shGreedy(t) {
  const u = seg(t, CUT.greedy, END);
  const cam = camAt(lerp(690, 676, u), lerp(605, 622, ease.inOut(u)), lerp(2.2, 3.4, ease.in(u)));
  const more = t >= T.more;
  const face = more ? { name: 'rich', eyes: { type: 'coin' }, mouth: t > A[20].b ? 'grin' : undefined } : { name: 'sneaky' };
  const hero = heroStand(t, { turn: 0.18, face, headRot: 3 * Math.sin(t * 1.4), armL: 12, armR: 30, bendR: -110, volume: false }, { arms: false });
  let o = roomShot(t, cam, { belt: roomBelt(t), standing: hero });
  // the belt's rainbow light sweeping over his face from the right
  const fc = H.toScreen(cam, { x: 700, y: 610 });
  o += softLight(fc.x + 300, fc.y, 700, 600, rainbowAt(t * 0.45), 0.26, 4);
  o += tint('#050818', 0.25 * ease.in(u));
  if (more) { const gk = Math.sin((t - T.more) * 4); const ht = H.toScreen(cam, { x: 700, y: 640 }); o += star4(ht.x, ht.y, 30 + 16 * gk, t * 160, '#FFF6B0', 0.9); }
  o += B.nextSpawn({ x: 1620, y: 110, sec: 56 - Math.floor(t - CUT.greedy), t, s: 0.65, k: seg(t, CUT.greedy + 0.3, CUT.greedy + 0.6) });
  o += edgeDark(0.45);
  o += tint('#000000', seg(t, END - 0.28, END - 0.02));
  return o + whip(t, CUT.greedy, 1, 0.07);
}

// ---------------------------------------------------------------- the dispatcher
const SHOTS = {
  clock: shClock, game: shGame, fan: shFan, freeze: shFreeze, burst: shBurst, room: shRoom, out: shOut, that: shThat,
  emerge: shEmerge, scaQ: shScaQ, real: shReal, coin1: (t) => shCoin(t, true), palm: shPalm, coin2: (t) => shCoin(t, false), money: shMoney,
  panc: shPanc, calz: shCalz, rex: shRex, m25: shM25, m300: shM300, m2500: shM2500, dance: shDance, sock: shSock, home: shHome,
  hw: shHw, ate: shAte, excuse: shExcuse, rich: shRich, door: shDoor, freeze2: shFreeze2, hide: shHide, big: shBig,
  ten: shTen, compare: shCompare, street: shStreet, plug: shPlug, greedy: shGreedy,
};
function shotAt(t) {
  let id = ORDER[0];
  for (const k of ORDER) if (t >= CUT[k]) id = k;
  return id;
}
function scene(t) {
  const id = shotAt(t);
  let o = SHOTS[id](t);
  o += luckyOverlay(t);
  o += cashHud(t);
  return o;
}
function look(t) {
  const id = shotAt(t);
  if (id === 'palm' || id === 'excuse' || id === 'compare') return { grade: null, vignette: 0.55 };
  if (id === 'out' || id === 'street') return { grade: 'cool', vignette: 0.6 };
  return { grade: null, vignette: 0.6 };
}
const captionY = (t) => 1010;

module.exports = { scene, look, captionY, CUT, T, shotAt, _dbg: { roomShot, roomBelt, beltGlow, chantO, camMove, cast, riders } };
