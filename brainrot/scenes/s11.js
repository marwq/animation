// SC 11 · AFTER — the warm resolution. From SC 10's black: the sun comes up on a town that is fine. The kitchen fridge wears
// giant tooth marks; Dad, mug in hand, misses the fridge dinosaur (a memory bubble of the rex). Walking to school the hero is
// stopped by Mr. Grubb over his fence — "Young man." (gulp) — but his petunias have come back ENORMOUS: "Must be the parmesan."
// School: the phone shows the empty base (CASH $0, eight empty pedestals, a tumbleweed), Mia's deadpan "No Secret.", "Total L."
// — Mia silently drops her tiny box-cat keychain into his palm, "I'd have pressed it too." Chase comes up, cap in his hands:
// the frame splits into the biggest L in history | the biggest W. Evening, the bedroom: the REBIRTH REWARD on the monitor, the
// gift box opens, Scatolino lands on pedestal #1 (COMMON · $1/s). Then, in Lulu's room, the shoe-box bed rustles: two
// cardboard ears — he STAYED. "Sca-to-li-NO!" Lulu's joy, the hero in the doorway; COMMON, $1/s (a coin plinks into Lulu's
// teacup), a balance scale where one tiny box outweighs a mountain of gold. The tea party: "Is there room for one more?" —
// "Only if you wear a hat." — the hero in the tiny hat sipping imaginary tea, Scatolino purring in his. "Biggest W ever."
// Every cut and beat comes from the voice through s11_env.times() (shared with audio/cues/gen_sc11.js).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const AC = require('./acting');
const E = require('./s11_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, T, TF } = K;
const V = K.V;
const { L } = V;
const TM = E.times(V);
const { START, END, C } = TM;
const BT = TM.B;
const { camAt, camLerp, withShake, toScr, whip, flash, veil } = E;

// close-ups render rig characters without the body-volume filter (perf); each shot sets VOL_OFF
let VOL_OFF = false;
const actor = (name, t, pose = {}, act) => K.actor(name, t, VOL_OFF && pose.volume === undefined ? { ...pose, volume: false } : pose, act);
const view = K.view;
const io = (t, a, b) => ease.inOut(seg(t, a, b));
const EMPTY8 = [null, null, null, null, null, null, null, null];

// room sets: bg (k .8) · mid · [mid] · [seated] · front · [stand] · coins · fg · light · [over]
function room(set, t, o, cam, parts = {}) {
  const Ly = H[set].layers(t, o);
  return view(cam, Ly.bg, 0.8) + view(cam, Ly.mid) + (parts.mid ? view(cam, parts.mid) : '') + (parts.seated ? view(cam, parts.seated) : '') + view(cam, Ly.front) +
    (parts.stand ? view(cam, parts.stand) : '') + view(cam, Ly.coins) + view(cam, Ly.fg, 1.2) + view(cam, Ly.light) + (parts.over ? view(cam, parts.over) : '');
}

// ================================================================ 1 · MORNING
// 1a — from black: the sun comes up on the house; the town is fine (birds, no coins). Dad's "You know..." from inside.
function shotExterior(t) {
  const u = seg(t, C.ext, C.bite);
  const cam = camLerp(camAt(960, 470, 1.0), camAt(900, 520, 1.22), ease.inOut(u));
  let o = H.houseExterior(t, cam, { time: 'morning', birds: true, smoke: true });
  // the sun's warm rays from the top right
  const rk = seg(t, BT.sun, BT.sun + 1.2);
  o += S.g(S.path(B.raysD(14, 1400, t * 6, 0.35), { fill: '#FFF1B8', opacity: f(0.16 * rk) }), 'translate(1720 -60)');
  o += E.glow(1720, -40, 520, '#FFF4C8', rk, 4);
  return o + veil(1 - ease.out(seg(t, C.ext, C.ext + 0.6)));
}
// 1b — insert: the bitten fridge, a slow push along the tooth marks
function shotBite(t) {
  const u = seg(t, C.bite, C.dad);
  const cam = camLerp(camAt(1700, 300, 3.0), camAt(1690, 290, 3.5), ease.out(u));
  let o = room('kitchen', t, { time: 'morning', fridge: 'teethMarks', meal: 'breakfast' }, cam);
  // a sunbeam across the fridge + dust motes
  o += S.path('M300 -40 L760 -40 L1500 1120 L1040 1120 Z', { fill: '#FFF6D0', opacity: 0.18 });
  for (let i = 0; i < 10; i++) { const x = 500 + hash(i * 3.1) * 900 + Math.sin(t * 0.7 + i) * 30, y = (hash(i * 7.3) * 1080 - t * 18 * (0.5 + hash(i))) % 1080; o += S.circle(x, (y + 1080) % 1080, 3 + 3 * hash(i * 2.2), { fill: '#FFFFFF', opacity: 0.55 }); }
  return o + whip(t, C.bite, -1, 0.14);
}
// 1c — Dad, mug in hand, looks up at the bite: "...the fridge dinosaur." — a memory bubble of the rex; a fond sip
const DAD = { x: 1290, y: 1050, s: 0.56 };
function shotDad(t) {
  const u = seg(t, C.dad, C.street);
  const cam = camLerp(camAt(1410, 470, 1.38), camAt(1395, 480, 1.5), ease.inOut(u));
  VOL_OFF = false;
  const sip = t > BT.dadSip;
  const sigh = bump(t, BT.memory, BT.memory + 1.0);
  const dp = { ...DAD, t, turn: 0.55, mug: sip ? 'sip' : true, headRot: -6 - 4 * sigh, headY: 4 * sigh, bodyY: 6 * sigh,
    face: { name: 'happy', eyes: { look: [0.7, -0.6], type: sigh > 0.4 ? 'happy' : undefined }, mouth: sip ? 'line' : undefined } };
  let o = room('kitchen', t, { time: 'morning', fridge: 'teethMarks', meal: 'breakfast' }, cam, { stand: actor('dad', t, dp, { arms: false }) });
  // the memory bubble: the fridge-rex, happy, chomping a sandwich, little hearts
  const mk = seg(t, BT.memory, BT.memory + 0.45) * (1 - seg(t, C.street - 0.3, C.street));
  if (mk > 0) {
    const [bx, by] = toScr(cam, 1010, 330);
    const [hx, hy] = toScr(cam, DAD.x - 60, DAD.y - 600);
    const inner = BR.frigorifero({ x: 10, y: 250, s: 0.24, t, face: 'happy', chomp: true }) + E.heart(-130, -120, 18) + E.heart(130, -150, 14, '#FF8FC0');
    o += E.memoryBubble(bx, by, 210, mk, inner, [hx, hy]);
  }
  o += E.hearts(t, BT.memory + 0.3, toScr(cam, DAD.x + 60, DAD.y - 640)[0], toScr(cam, DAD.x + 60, DAD.y - 640)[1], { n: 3, every: 0.5, size: 16, spread: 60, until: BT.dadSip });
  return o + whip(t, C.dad, 1, 0.14);
}

// ================================================================ 2 · MR. GRUBB
const G = { x: 1340, y: 652, s: 0.248 };            // Grubb in his front yard, behind the fence + the regrown bed
const HW = { y: 712, s: 0.294, stop: 1085 };         // the hero on the far sidewalk
const heroWalkX = (t) => lerp(900, HW.stop, ease.out(seg(t, C.street, BT.freeze + 0.15)));
// Grubb pops up from behind his petunias (clipped above the flower bed), holding his giant pot out to his right (screen-left)
function grubbPose(t, extra = {}) {
  const up = ease.outBack(seg(t, BT.popUp, BT.popUp + 0.4));
  return { x: G.x, y: G.y + 170 * (1 - up), s: G.s, t, turn: -0.3, armL: 38, bendL: -70, armR: 26, bendR: -128, ...extra };
}
function grubb(t, gp, grow = 1) {
  const hl = CAST.handPos('neighbor', gp, -1);
  const pot = E.bigPot(hl[0] - 6, hl[1] + 26, G.s * 0.5, t, grow);
  const id = S.uid('s11gc');
  return S.clipDef(id, S.rect(G.x - 400, G.y - 600, 800, 640)) + S.g(actor('neighbor', t, gp, { arms: false }) + pot, null, { 'clip-path': `url(#${id})` });
}
function streetFrame(t, cam, yard, back) {
  return ST.street.compose(t, cam, { time: 'day', petunias: 'regrown', crowd: 0.3 }, { yard, back });
}
function heroWalking(t, x, extra = {}) {
  const walking = t < BT.freeze;
  const p = walking ? { view: 'side', flip: true, ...AC.walk((t - C.street) * 7.5) } : { turn: 0.5, armL: 14, armR: 14 };
  return actor('you', t, { x, y: HW.y, s: HW.s, t, backpack: true, ...p, ...extra }, walking ? { arms: false } : {});
}
// 2a — the hero walks to school; Grubb pops up over the petunias: "Young man." — he freezes (gulp)
function shotStreet(t) {
  const u = seg(t, C.street, C.petunias);
  let cam = camLerp(camAt(1020, 540, 2.0), camAt(1215, 520, 2.4), ease.inOut(u));
  cam = withShake(cam, t, BT.freeze, 0.25, 6);
  const fr = bump(t, BT.freeze, BT.freeze + 0.3);
  const face = t < BT.freeze ? 'happy' : { name: 'nervous', mouth: 'uh', fx: ['sweat'], eyes: { look: [0.8, -0.3] } };
  const gp = grubbPose(t, { face: { name: 'neutral', eyes: { look: [-0.7, 0.2] } } });
  const back = heroWalking(t, heroWalkX(t), { face, lift: 12 * fr, sy: 1 + 0.05 * fr });
  let o = streetFrame(t, cam, grubb(t, gp), back);
  const ek = seg(t, BT.freeze, BT.freeze + 0.18) * (1 - seg(t, C.petunias - 0.2, C.petunias));
  if (ek > 0) { const [ex, ey] = toScr(cam, HW.stop + 10, HW.y - 330); o += S.g(T('!', 0, 0, 120, '#FF4A4A', { stroke: '#151515', 'stroke-width': 10, 'paint-order': 'stroke' }), `translate(${f(ex)} ${f(ey)}) scale(${f(ease.outBack(ek))})`); }
  return o + whip(t, C.street, 1);
}
// 2b — "My petunias have never looked better." — low on the enormous regrown bed, tilt up to Grubb presenting his giant pot
function shotPetunias(t) {
  const u = io(t, C.petunias + 0.15, L('11.1').word('looked').t0);
  const cam = camLerp(camAt(1280, 650, 3.2), camAt(1310, 500, 2.9), u);
  const gp = grubbPose(t, { face: { name: t > BT.better ? 'smug' : 'neutral', eyes: { look: [-0.5, 0.3] } }, headRot: -4 });
  const grow = 0.8 + 0.2 * ease.outBack(seg(t, BT.better - 0.2, BT.better + 0.3));
  let o = streetFrame(t, cam, grubb(t, gp, grow), '');
  const sk = seg(t, BT.better - 0.1, BT.better + 0.3);
  if (sk > 0) {
    const hl = CAST.handPos('neighbor', gp, -1);
    const [px, py] = toScr(cam, hl[0], hl[1] - 50);
    o += E.twinkle(t, [[px - 200, py - 140, 34], [px + 150, py - 210, 28], [px - 230, py + 90, 24], [px + 220, py + 20, 30], [px - 10, py - 320, 26]], sk);
  }
  return o + whip(t, C.petunias, -1, 0.12);
}
// 2c — "Must be the parmesan." — he sniffs a bloom, a puff of parmesan; a grudging smile. The hero grins, waves, walks on.
function shotParm(t) {
  const u = seg(t, C.parm, C.school);
  const cam = camLerp(camAt(1210, 520, 2.3), camAt(1235, 515, 2.45), ease.inOut(u));
  const sn = bump(t, BT.sniff - 0.45, BT.sniff + 0.45);
  const gp = grubbPose(t, { headRot: -14 * sn, lean: -4 * sn, face: t < BT.sniff + 0.35 ? { name: 'neutral', eyes: { type: sn > 0.5 ? 'closed' : undefined, look: [-0.6, 0.2] } } : { name: 'happy' } });
  const walk = t > BT.thumb + 0.55;
  const hx = HW.stop + (walk ? (t - BT.thumb - 0.55) * 75 : 0);
  const wave = seg(t, BT.thumb - 0.1, BT.thumb + 0.2) * (1 - seg(t, BT.thumb + 0.45, BT.thumb + 0.55));
  const back = walk ? actor('you', t, { x: hx, y: HW.y, s: HW.s, t, backpack: true, view: 'side', flip: true, face: 'happy', ...AC.walk((t - BT.thumb) * 7.5) }, { arms: false })
    : actor('you', t, { x: hx, y: HW.y, s: HW.s, t, backpack: true, turn: 0.5, armR: 14, armL: 150 * wave + 14 + 18 * wave * Math.sin(t * 16), face: t > BT.sniff + 0.3 ? { name: 'joy' } : { name: 'nervous', mouth: 'smallSmile', eyes: { look: [0.8, -0.2] } } }, { arms: false });
  let o = streetFrame(t, cam, grubb(t, gp), back);
  const pk = t - BT.sniff;
  if (pk > 0 && pk < 1.4) {
    const hl = CAST.handPos('neighbor', gp, -1);
    const [px, py] = toScr(cam, hl[0], hl[1] - 60);
    let d = '';
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (hash(i * 2.1) - 0.5) * 2.4, v = 100 + 150 * hash(i * 3.7), m = Math.min(1, pk * 2.2); const x = px + Math.cos(a) * v * m, y = py + Math.sin(a) * v * m + 170 * pk * pk; const r = 5 + 4 * hash(i); d += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`; }
    o += S.path(d, { fill: '#FFF6D6', stroke: '#151515', 'stroke-width': 2.5, opacity: f(1 - seg(pk, 1, 1.4)) });
  }
  return o + whip(t, C.parm, 1, 0.12);
}

// ================================================================ 3 · SCHOOL
const SM = { x: 520, y: 960, s: 0.5 }, SY = { x: 810, y: 960, s: 0.5 }, SC = { x: 1120, y: 960, s: 0.5 };
const hallOpt = { crowd: 0.55, clock: '8:10' };
function hall(t, cam, after) { return ST.schoolHall.compose(t, cam, hallOpt, { after }); }
// Mia without any keychain drawn (the pocket one is gone once she has given it; the held one is drawn by us)
function miaNoKey(t, pose, act) {
  const orig = X.keychain;
  X.keychain = () => '';
  try { return actor('mia', t, { ...pose, keychain: true, freeArms: true }, act); } finally { X.keychain = orig; }
}
const miaGave = (t) => t >= BT.offer;
// Mia in the hallway: pocket keychain until she takes it out; afterwards none
function mia(t, pose, act = {}) { return miaGave(t) ? miaNoKey(t, pose, act) : actor('mia', t, pose, act); }
// the hero holding his phone (back to us: the box-cat sticker) in both hands at his chest
function heroPhone(t, pose, act = {}) {
  const p = { ...SY, t, armL: 22, armR: 22, bendL: -128, bendR: -128, ...pose };
  const hl = CAST.handPos('you', p, -1), hr = CAST.handPos('you', p, 1);
  return actor('you', t, p, { arms: false, ...act }) + X.phone({ x: (hl[0] + hr[0]) / 2, y: (hl[1] + hr[1]) / 2 - 18, s: 0.17, rot: 90 + 4 * Math.sin(t * 2), face: 'back' });
}
// the hero holding the keychain he was given (dangling from his fingers)
function heroKey(t, pose, act = {}) {
  const p = { ...SY, t, armL: 26, bendL: -100, ...pose };
  const h = CAST.handPos('you', p, -1);
  return actor('you', t, p, { arms: false, ...act }) + X.keychain({ x: h[0], y: h[1] - 6, s: 0.62, t });
}
// 3a — "So." — two-shot at Mia's locker: the hero stares at his phone, Mia deadpan beside him
function shotSchool(t) {
  const u = seg(t, C.school, C.phone);
  const cam = camLerp(camAt(690, 620, 1.55), camAt(675, 610, 1.68), ease.out(u));
  const chars = actor('mia', t, { ...SM, t, turn: 0.45, face: { name: 'neutral', eyes: { look: [0.7, 0.4] } } }) + heroPhone(t, { turn: -0.15, headRot: 6, face: { name: 'sad', mouth: 'line', eyes: { look: [0, 0.7] } } });
  return hall(t, cam, chars) + whip(t, C.school, 1);
}
// 3b — insert, over his shoulder: the phone. "Zero dollars." (CASH $0 pulses red) "No base." (8 empty pedestals + a tumbleweed)
function phoneGame(t) {
  return (w, h) => {
    const gc = t < BT.noBase ? { x: 960, y: 540, zoom: 1 } : camLerp({ x: 760, y: 700, zoom: 1.55 }, { x: 1180, y: 700, zoom: 1.6 }, ease.inOut(seg(t, BT.noBase, C.mia)));
    let g = B.gameScreen({ t, w, h, base: EMPTY8, cash: 0, players: [], cam: gc, belt: [] });
    let ov = '';
    // "Zero dollars": a red pulse ring + strike around CASH $0
    const zk = seg(t, BT.zero, BT.zero + 0.3) * (1 - seg(t, BT.noBase - 0.15, BT.noBase));
    if (zk > 0) {
      const pr = 1 + 0.08 * Math.sin(t * 14);
      ov += S.g(S.ellipse(0, 0, 210, 92, { fill: 'none', stroke: '#FF2E4A', 'stroke-width': 14 }) + S.ellipse(0, 0, 210, 92, { fill: '#FF2E4A', opacity: 0.12 }), `translate(165 62) scale(${f(ease.outBack(zk) * pr)})`);
      ov += S.g(T('BROKE', 0, 0, 64, '#FF2E4A', { stroke: '#151515', 'stroke-width': 10, 'paint-order': 'stroke' }), `translate(470 90) rotate(-8) scale(${f(ease.outBack(seg(t, BT.dollars, BT.dollars + 0.3)))})`);
    }
    // "No base": a tumbleweed rolls across the empty platform
    const tk = t - BT.noBase;
    if (tk > 0) {
      const z = gc.zoom, wx = 300 + tk * 520, wy = 760 - Math.abs(Math.sin(tk * 5)) * 40;
      ov += S.g(E.tumbleweed(wx, wy, 46, tk * 400), `translate(960 540) scale(${f(z)}) translate(${f(-gc.x)} ${f(-gc.y)})`);
    }
    return g + S.g(ov, `scale(${f(w / 1920)} ${f(h / 1080)})`);
  };
}
function shotPhone(t) {
  const u = seg(t, C.phone, C.mia);
  VOL_OFF = true;
  const bg = hall(t, camAt(760, 470, 2.4), '') + S.rect(0, 0, 1920, 1080, 0, { fill: '#2A2540', opacity: 0.35 });
  const z = lerp(1, 1.06, ease.out(u)), rot = -2 + 1.5 * Math.sin(t * 1.3);
  const ph = E.phoneLand(0, 0, 3.55, rot, phoneGame(t));
  // his hands on both ends + red sleeves from the bottom corners
  const hand = (x, flip) => S.g(S.path('M-170 600 L-70 150 L110 150 L150 600 Z', ol('#E03A3A', 8)) + S.path('M-80 150 L120 150 L116 196 L-76 196 Z', ol('#B82A2A', 6)) + S.rect(-60, -10, 150, 180, 40, ol('#FFFFFF', 8)) + S.path('M-20 30 L60 30 M-20 70 L60 70 M-20 110 L60 110', ln(5, '#D8DCE6')), `translate(${x} 0) scale(${flip ? -1 : 1} 1)`);
  let o = bg + S.g(ph + hand(-640, false) + hand(640, true), `translate(960 560) scale(${f(z)}) rotate(${f(rot * 0.2)})`);
  return o + whip(t, C.phone, 1, 0.12);
}
// 3c — Mia close-up, deadpan: "No Secret." — a rainbow SECRET badge pops behind her shoulder and gets a red X
function shotMia(t) {
  VOL_OFF = true;
  const u = seg(t, C.mia, C.you);
  const cam = camLerp(camAt(540, 560, 2.5), camAt(545, 555, 2.65), ease.out(u));
  let o = hall(t, cam, actor('mia', t, { ...SM, t, turn: 0.3, face: { name: 'deadpan', eyes: { look: [0.5, 0] } } }, { energy: 0.4 }));
  const k = seg(t, BT.noSecret - 0.25, BT.noSecret + 0.1);
  if (k > 0) {
    const xk = seg(t, BT.noSecret + 0.25, BT.noSecret + 0.45);
    o += S.g(B.rarityBadge({ rarity: 'secret', x: 0, y: 0, t, s: 2.2 }) + (xk > 0 ? S.g(S.path('M-90 -60 L90 60 M90 -60 L-90 60', ln(26, '#151515')) + S.path('M-90 -60 L90 60 M90 -60 L-90 60', ln(16, '#FF2E4A')), `scale(${f(ease.outBack(xk))})`) : ''), `translate(1420 330) rotate(8) scale(${f(ease.outBack(k))})`);
  }
  return o;
}
// 3d — the hero: "Yeah. Total L." — a small smile, a shrug, a soft red L stamp
function shotYou(t) {
  VOL_OFF = true;
  const u = seg(t, C.you, C.give);
  const cam = camLerp(camAt(820, 560, 2.5), camAt(815, 555, 2.7), ease.out(u));
  const sh = bump(t, L('11.3').word('Total').t0 - 0.1, BT.totalL + 0.4);
  const chars = heroPhone(t, { turn: -0.3, headRot: -4 * sh, bodyY: -8 * sh, face: { name: 'happy', mouth: 'smallSmile', eyes: { look: [-0.5, 0] } } });
  let o = hall(t, cam, chars);
  const lk = seg(t, BT.totalL - 0.05, BT.totalL + 0.5);
  if (lk > 0) o += S.g(B.wlStamp('L', lk, t, 170), `translate(420 470) rotate(${f(-12 + 3 * Math.sin(t * 3))})`);
  return o;
}
// 3e — she digs in her hoodie pocket and silently holds out the tiny box-cat keychain; he opens his palm
const MIA_OFFER = { armR: 42, bendR: -8 };
function giveChars(t, extra = {}) {
  const reach = seg(t, BT.reach, BT.reach + 0.25);
  const out = io(t, BT.offer - 0.05, BT.offer + 0.35);
  const mp = { ...SM, t, turn: 0.45, armR: lerp(lerp(12, 15, reach), MIA_OFFER.armR, out), bendR: lerp(lerp(0, -95, reach), MIA_OFFER.bendR, out), face: { name: 'neutral', fx: t > BT.offer ? ['blush'] : [], eyes: { look: [0.7, 0.5] } } };
  let o;
  if (t < BT.offer) o = actor('mia', t, mp, { arms: false, energy: 0.3 });
  else o = actor('mia', t, { ...mp, keychain: true, freeArms: true }, { arms: false, energy: 0.3 });
  const palm = io(t, BT.offer + 0.1, BT.offer + 0.45);
  const yp = { ...SY, t, turn: -0.4, armL: lerp(8, 34, palm), bendL: lerp(0, 34, palm), face: { name: 'confused', eyes: { look: [-0.6, 0.5] } }, ...extra };
  return o + actor('you', t, yp, { arms: false });
}
function shotGive(t) {
  VOL_OFF = false;
  const u = seg(t, C.give, C.palm);
  const cam = camLerp(camAt(665, 600, 2.0), camAt(670, 610, 2.25), ease.inOut(u));
  return hall(t, cam, giveChars(t));
}
// 3f — insert: the keychain is lowered into his palm (swinging), she lets go; it lies in his hand. A tiny sparkle.
function shotPalm(t) {
  VOL_OFF = true;
  const mp = { ...SM, t, turn: 0.45, ...MIA_OFFER };
  const yp = { ...SY, t, turn: -0.4, armL: 34, bendL: 34 };
  const mh = CAST.handPos('mia', { ...mp, keychain: true, freeArms: true }, 1), yh = CAST.handPos('you', yp, -1);
  const d = io(t, BT.drop, BT.drop + 0.4), rel = t > BT.drop + 0.45;
  const lift = io(t, BT.drop + 0.45, BT.drop + 0.8);
  const mp2 = { ...mp, armR: MIA_OFFER.armR + 12 * lift, bendR: MIA_OFFER.bendR + 30 * lift };
  const cx = (mh[0] + yh[0]) / 2, cy = (mh[1] + yh[1]) / 2;
  const cam = camLerp(camAt(cx, cy + 12, 4.1), camAt(cx, cy + 8, 4.5), ease.out(seg(t, C.palm, C.miaSoft)));
  let chars = miaNoKey(t, mp2, { arms: false }) + actor('you', t, yp, { arms: false });
  // the keychain: hangs from her fingers, lowered to his palm, then rests in it
  const kx = lerp(mh[0], yh[0], d), ky = lerp(mh[1] - 8, yh[1] - 34, d);
  const swing = rel ? 8 * Math.exp(-(t - BT.drop - 0.45) * 3) * Math.sin((t - BT.drop) * 9) : 12 * Math.sin(t * 3);
  chars += X.keychain({ x: kx, y: ky, s: 0.62, swing, rot: rel ? -6 : 0 });
  let o = hall(t, cam, chars);
  const sk = seg(t, BT.drop + 0.35, BT.drop + 0.7);
  if (sk > 0 && sk < 1) { const [sx, sy] = toScr(cam, yh[0], yh[1] - 10); o += E.twinkle(t, [[sx - 90, sy - 60, 30], [sx + 100, sy - 90, 24], [sx + 30, sy + 70, 20]], bump(sk, 0, 1), '#FFF6B0'); }
  return o + flash(t, C.palm, 0.12, 0.4);
}
// 3g — Mia, a little embarrassed, looking away: "For what it's worth... I'd have pressed it too."
function shotMiaSoft(t) {
  VOL_OFF = true;
  const u = seg(t, C.miaSoft, C.touched);
  const cam = camLerp(camAt(560, 545, 2.6), camAt(545, 550, 2.85), ease.inOut(u));
  const rub = seg(t, C.miaSoft + 0.05, C.miaSoft + 0.4);
  const sway = Math.sin((t - C.miaSoft) * 3.2);
  const mp = { ...SM, t, turn: 0.35 + 0.05 * sway, armL: lerp(10, 18, rub), bendL: lerp(0, -112, rub), armR: lerp(12, 18, rub), bendR: lerp(0, -112, rub), headRot: 5 * rub + 2 * sway, lean: 1.5 * sway, face: { name: 'neutral', mouth: 'smallSmile', fx: ['blush'], eyes: { look: [-0.75, 0.35] } } };
  return hall(t, cam, miaNoKey(t, mp, { arms: false }) + heroKey(t, { turn: -0.4, face: { name: 'happy', eyes: { look: [-0.6, 0.4] } } }));
}
// 3h — the hero closes his hand round the keychain, looks at her, a warm smile (a little heart)
function shotTouched(t) {
  VOL_OFF = true;
  const u = seg(t, C.touched, C.chase);
  const cam = camLerp(camAt(780, 610, 2.25), camAt(785, 600, 2.45), ease.inOut(u));
  const lookUp = seg(t, C.touched + 0.55, C.touched + 0.8);
  const yp = { turn: -0.35, headRot: lerp(8, 0, lookUp), armL: 22, bendL: -126, face: { name: 'happy', mouth: 'smallSmile', fx: lookUp > 0.5 ? ['blush'] : [], eyes: { look: [lerp(-0.2, -0.7, lookUp), lerp(0.7, 0.1, lookUp)] } } };
  let o = hall(t, cam, mia(t, { ...SM, t, turn: 0.45, armR: 12, face: { name: 'neutral', fx: ['blush'], eyes: { look: [0.6, 0.6] } } }) + heroKey(t, yp));
  const [hx, hy] = toScr(cam, SY.x + 40, SY.y - 560);
  o += E.hearts(t, C.touched + 0.7, hx, hy, { n: 2, every: 0.45, size: 20, spread: 50, rise: 160 });
  return o;
}
// 3i — Chase walks up, cap in his hands, genuinely stunned: "You rebirthed..."
const chaseX = (t) => lerp(1450, SC.x, ease.out(seg(t, C.chase, BT.stop + 0.15)));
function chase(t, extra = {}) {
  const walking = t < BT.stop;
  const p = walking ? { view: 'side', ...AC.walk((t - C.chase) * 6.5), lean: 4 } : { turn: -0.45 };
  return actor('chase', t, { x: chaseX(t), y: SC.y, s: SC.s, t, capInHands: true, ...p, face: { name: 'shocked', eyes: { look: [-0.6, 0] } }, ...extra }, { energy: 0.6 });
}
function shotChase(t) {
  VOL_OFF = false;
  const u = seg(t, C.chase, C.secret);
  const cam = camLerp(camAt(860, 600, 1.35), camAt(900, 590, 1.5), ease.inOut(u));
  const turnTo = io(t, C.chase + 0.3, C.chase + 0.7);
  const chars = mia(t, { ...SM, t, turn: lerp(0.45, 0.6, turnTo), face: { name: 'neutral', eyes: { look: [0.9, 0] } } }) + heroKey(t, { turn: lerp(-0.4, 0.45, turnTo), face: { name: 'confused', eyes: { look: [0.9, 0] } } }) + chase(t);
  return hall(t, cam, chars) + whip(t, C.chase, 1, 0.12);
}
// 3j — close on Chase: "...with a SECRET?" — smash-zoom, rainbow sunburst + the SECRET badge
function rainbowRays(cx, cy, r, rot, k) {
  if (k <= 0) return '';
  let o = '';
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a0 = ((i / n) * 360 + rot) * Math.PI / 180, a1 = (((i + 0.5) / n) * 360 + rot) * Math.PI / 180;
    o += S.path(`M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a0) * r)} ${f(cy + Math.sin(a0) * r)} L${f(cx + Math.cos(a1) * r)} ${f(cy + Math.sin(a1) * r)} Z`, { fill: B.rainbowAt(i / n), opacity: f(0.42 * k) });
  }
  return o;
}
function shotSecret(t) {
  VOL_OFF = true;
  const smash = seg(t, BT.chaseSecret - 0.04, BT.chaseSecret + 0.08);
  let cam = camAt(SC.x - 10, 535, lerp(2.3, 2.85, ease.out(smash)) + 0.1 * seg(t, BT.chaseSecret, C.split));
  cam = withShake(cam, t, BT.chaseSecret, 0.4, 14);
  const rk = seg(t, BT.chaseSecret - 0.05, BT.chaseSecret + 0.25);
  const Ly = ST.schoolHall.layers(t, cam, hallOpt);
  let o = Ly.bg + Ly.mid + (Ly.back || '');
  o += rainbowRays(960, 470, 1400, t * 20, rk) + S.rect(0, 0, 1920, 1080, 0, { fill: '#151515', opacity: f(0.25 * rk) });
  o += view(cam, chase(t, { headRot: 3 * Math.sin(t * 9) * rk, face: { name: 'shocked', eyes: { look: [-0.3, 0], pupil: 0.7 } } })) + Ly.fg;
  if (rk > 0) o += S.g(B.rarityBadge({ rarity: 'secret', x: 0, y: 0, t, s: 2.6 }), `translate(1440 280) rotate(-10) scale(${f(ease.outBack(rk))})`);
  return o + flash(t, BT.chaseSecret, 0.18, 0.7);
}
// 3k — "Bro. That's either the biggest L in history... or the biggest W." — Chase between two halves: L (red) | W (green)
function plaque(x, y, k, t) {
  if (k <= 0) return '';
  let g = S.rect(-250, -62, 500, 124, 10, ol('#C98A2E', 8)) + S.rect(-232, -46, 464, 92, 6, ol('#3A2414', 5));
  g += T('BIGGEST L', 0, -6, 44, '#FFD98A') + TF('IN HISTORY · EST. TODAY', 0, 30, 24, '#E8C27A', { 'letter-spacing': 2 });
  return S.g(g, `translate(${f(x)} ${f(y)}) rotate(-4) scale(${f(ease.outBack(k))})`);
}
function shotSplit(t) {
  VOL_OFF = true;
  const u = seg(t, C.split, C.evening);
  let cam = camLerp(camAt(SC.x, 575, 2.2), camAt(SC.x, 570, 2.45), ease.inOut(u));
  cam = withShake(cam, t, BT.chaseW, 0.35, 10);
  const lk = seg(t, BT.bigL - 0.05, BT.bigL + 0.45), wk = seg(t, BT.chaseW - 0.05, BT.chaseW + 0.45);
  const side = t < BT.or - 0.1 ? (t > BT.bigL - 0.4 ? -1 : 0) : 1;
  const look = [side * 0.85, 0.1];
  let o = hall(t, cam, '');
  // the halves
  const lt = seg(t, BT.bigL - 0.15, BT.bigL + 0.1), rt = seg(t, BT.or, BT.or + 0.25);
  if (lt > 0) { const cid = S.uid('s11half'); o += S.path('M0 0 L940 0 L900 1080 L0 1080 Z', { fill: '#FF3B4E', opacity: f(0.34 * lt) }) + S.clipDef(cid, S.path('M0 0 L940 0 L900 1080 L0 1080 Z')) + S.g(S.path(B.raysD(12, 900, t * 10, 0.4), { fill: '#FFB0B0', opacity: f(0.2 * lt), transform: 'translate(380 520)' }), null, { 'clip-path': `url(#${cid})` }); }
  if (rt > 0) { const cid = S.uid('s11half'); o += S.path('M1000 0 L1920 0 L1920 1080 L960 1080 Z', { fill: '#3BD16F', opacity: f(0.34 * rt) }) + S.clipDef(cid, S.path('M1000 0 L1920 0 L1920 1080 L960 1080 Z')) + S.g(S.path(B.raysD(12, 900, -t * 10, 0.4), { fill: '#C8FFB0', opacity: f(0.2 * rt), transform: 'translate(1540 520)' }), null, { 'clip-path': `url(#${cid})` }); }
  if (lt > 0 && rt > 0) o += S.path('M940 0 L1000 0 L960 1080 L900 1080 Z', { fill: '#FFFFFF', opacity: f(0.8 * Math.min(lt, rt)) });
  o += view(cam, chase(t, { turn: -0.1 + 0.15 * side, headRot: -6 * side, face: { name: t > BT.chaseW ? 'amazed' : 'shocked', eyes: { look } } }));
  o += S.g(B.wlStamp('L', lk, t, 260), `translate(380 560) rotate(-10)`) + plaque(380, 800, seg(t, BT.history - 0.1, BT.history + 0.3), t);
  o += S.g(B.wlStamp('W', wk, t, 260), `translate(1540 560) rotate(10)`);
  if (wk > 0.3) o += E.twinkle(t, [[1300, 300, 34], [1780, 360, 30], [1360, 820, 26], [1800, 760, 34], [1560, 200, 24]], seg(wk, 0.3, 0.6), '#FFFFFF');
  return o + whip(t, C.split, -1, 0.12) + K.C.pixelWipe(seg(t, C.evening - 0.25, C.evening), 'cover');
}

// ================================================================ 4 · EVENING: THE REWARD
// the hero's monitor: the empty base (CASH $0) + the REBIRTH REWARD card popping up on it (centred screen box)
function monitorScreen(t) {
  return (w, h) => {
    const sc = w / 1920;
    let g = B.gameScreen({ t, w, h, center: true, detail: 'lo', base: EMPTY8, cash: 0, players: [] });
    const k = seg(t, BT.reward, BT.reward + 0.45);
    if (k > 0) g += S.rect(-w / 2, -h / 2, w, h, 0, { fill: '#1A0E30', opacity: f(0.35 * k) }) + B.rebirthReward({ t, x: 0, y: 20 * sc, s: 0.62 * sc * 1.0, k, open: 0 });
    return g;
  };
}
// 4a — pixel wipe -> the bedroom, evening: he sits at the PC; the empty base; "Rebirth reward." pops on the monitor; push in
function shotEvening(t) {
  VOL_OFF = false;
  const u = io(t, C.evening + 0.2, C.monitor);
  const cam = camLerp(camAt(970, 430, 1.55), camAt(970, 360, 2.6), u);
  const seated = actor('you', t, H.seatPose(H.SPOTS.bedroom.chair, 1, { t, headRot: 4 * Math.sin(t * 1.3) }));
  let o = room('bedroom', t, { time: 'evening', screen: monitorScreen(t), glow: 0.8, glowCol: 'purple', mess: 0.2 }, cam, { seated });
  o += B.systemMsg({ line: L('11.6'), kind: 'event', t, y: 120, s: 0.85, k: seg(t, BT.reward - 0.15, BT.reward + 0.1) });
  return o + K.C.pixelWipe(seg(t, C.evening, C.evening + 0.3), 'reveal');
}
// 4b — the monitor fills the frame: the gift box shakes, pops open on "first" -> Scatolino on its pedestal
function bezel() {
  return S.path('M-40 -40 H1960 V1120 H-40 Z M26 26 V1054 H1894 V26 Z', { fill: '#16141C', 'fill-rule': 'evenodd' }) + S.rect(26, 26, 1868, 1028, 18, { fill: 'none', stroke: '#2E2A3A', 'stroke-width': 6 });
}
function shotMonitor(t) {
  const u = seg(t, C.monitor, C.pedestal);
  const z = lerp(1, 1.06, ease.out(u));
  const open = seg(t, BT.open - 0.05, BT.open + 0.95);
  const shake = t < BT.open ? Math.sin(t * 40) * 4 * seg(t, BT.open - 0.6, BT.open) : 0;
  let g = B.gameScreen({ t, w: 1920, h: 1080, base: EMPTY8, cash: 0, players: [] }) + S.rect(0, 0, 1920, 1080, 0, { fill: '#1A0E30', opacity: 0.4 });
  g += S.g(B.rebirthReward({ t, x: 960, y: 590, s: 1.0, k: 1, open }), `rotate(${f(shake * 0.3)} 960 600) translate(${f(shake)} 0)`);
  let o = S.g(g, `translate(960 540) scale(${f(z)}) translate(-960 -540)`);
  o += B.systemMsg({ line: L('11.6'), kind: 'event', t, y: 110, s: 0.9 });
  o += flash(t, BT.open + 0.35, 0.25, 0.5, '#FFF6CC');
  return o + bezel();
}
// 4c — in the game: he drops onto pedestal #1 — SCATOLINO · COMMON · $1/s; the first +$1, CASH $0 -> $1
function shotPedestal(t) {
  const gz = lerp(2.2, 2.45, ease.out(seg(t, C.pedestal, C.luluRoom)));
  const landed = t >= BT.land;
  const base = landed ? [{ key: 'scatolino' }, null, null, null, null, null, null, null] : EMPTY8;
  let o = B.gameScreen({ t, w: 1920, h: 1080, base, cash: t > BT.firstCoin ? 1 : 0, players: [], cam: { x: 560, y: 525, zoom: gz } });
  const px = 960, py = 540 + (600 - 525) * gz - 4;      // pedestal #1 top on screen
  if (!landed) {
    const k = ease.in(seg(t, C.pedestal, BT.land));
    o += S.path(`M${px - 34} ${f(lerp(140, py, k) - 150)} L${px + 34} ${f(lerp(140, py, k) - 150)} L${px} ${f(-100)} Z`, { fill: '#FFFFFF', opacity: 0.55 });
    o += BR.scatolino({ x: px, y: lerp(140, py, k), s: 1.4 * gz / 2.2, t, pose: 'held', face: 'excited', shadow: false });
  } else {
    const a = t - BT.land;
    if (a < 0.4) o += S.ellipse(px, py, 60 + 260 * ease.out(a / 0.4), 18 + 60 * ease.out(a / 0.4), { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(14 * (1 - a / 0.4)) });
    o += E.twinkle(t, [[px - 170, py - 160, 30], [px + 170, py - 200, 26], [px - 120, py - 300, 22], [px + 200, py - 40, 24]], seg(a, 0, 0.2) * (1 - seg(a, 0.8, 1.2)));
    o += B.nameplate({ key: 'scatolino', x: px, y: py - 250 * gz / 2.2, s: 1.15, k: seg(a, 0.08, 0.4), t });
    o += B.coinPop({ x: px + 40, y: py - 200, age: t - BT.firstCoin, value: 1, s: 1.3 });
  }
  return o + bezel() + flash(t, C.pedestal, 0.15, 0.5);
}

// ================================================================ 5 · LULU'S ROOM: HE STAYED
const LR = H.SPOTS.luluRoom, SB = LR.shoebox;
const LS = 0.58;                                       // Lulu's rig size (seatPose)
const LUX = 1470;                                      // where Lulu sits on the edge of her bed
const bedPt = () => X.toSpace({ x: SB.x, y: SB.y, s: SB.s }, X.SHOEBOX.bed);
// the shoe-box bed, drawn by us (the set's is off): state 'wiggle' (k), 'ears' (rise 0..1, peek 0..1), 'awake', 'gone'
function shoebox(t, st) {
  const o = { x: SB.x, y: SB.y, s: SB.s, t };
  const b = bedPt();
  if (st.mode === 'wiggle') {
    const w = st.k * Math.sin(t * 34) * 2.6;
    return X.shoeboxBed({ ...o, part: 'back' }) + S.g(X.shoeboxBed({ ...o, part: 'front' }), `rotate(${f(w)} ${f(SB.x)} ${f(SB.y)})`);
  }
  if (st.mode === 'ears') {
    const dy = (1 - st.rise) * 34 * SB.s;
    return X.shoeboxBed({ ...o, part: 'back' }) + BR.scatolino({ pose: 'sleep', bed: false, x: b[0], y: b[1] + dy, s: SB.s, t, peek: st.peek }) + X.shoeboxBed({ ...o, part: 'front', blanket: false });
  }
  // awake / gone: the towel lies flat
  return X.shoeboxBed({ ...o, part: 'back' }) + (st.mode === 'awake' ? (st.him || '') : '') + X.shoeboxBed({ ...o, part: 'front', empty: true });
}
const luluOpt = (extra = {}) => ({ time: 'evening', tea: true, shoebox: false, nightLight: 1, door: 1, ...extra });
// 5a — Lulu on the edge of her bed, hugging her crayon drawing of him, sad. Then a rustle: the towel in the shoe box twitches.
function luluSad(t, extra = {}) {
  return actor('lulu', t, H.seatPose(LR.bed.edge, LS, { t, x: LUX, drawing: true, turn: -0.3, face: { name: 'sad', eyes: { look: [-0.2, 0.6] } }, ...extra }));
}
function shotLuluRoom(t) {
  VOL_OFF = false;
  const u = seg(t, C.luluRoom, C.box);
  const cam = camLerp(camAt(1290, 700, 1.55), camAt(1260, 730, 1.75), ease.inOut(u));
  const w = seg(t, BT.rustle, BT.rustle + 0.1) * (1 - seg(t, C.box - 0.05, C.box));
  const heard = seg(t, BT.rustle + 0.15, BT.rustle + 0.3);
  const lulu = luluSad(t, { headRot: -8 * heard, face: { name: heard > 0.5 ? 'shocked' : 'sad', eyes: { look: [lerp(-0.2, -0.9, heard), lerp(0.6, 0.5, heard)] } } });
  let o = room('luluRoom', t, luluOpt(), cam, { mid: shoebox(t, { mode: 'wiggle', k: w }), stand: lulu });
  // "shk shk"
  const rk = seg(t, BT.rustle, BT.rustle + 0.12);
  if (rk > 0) { const [sx, sy] = toScr(cam, SB.x, SB.top - 30); o += S.g(TF('shk', 0, 0, 40, '#7A5CFF', { stroke: '#FFFFFF', 'stroke-width': 8, 'paint-order': 'stroke' }), `translate(${f(sx - 70)} ${f(sy)}) rotate(-12) scale(${f(ease.outBack(rk))})`) + S.g(TF('shk', 0, 0, 34, '#7A5CFF', { stroke: '#FFFFFF', 'stroke-width': 8, 'paint-order': 'stroke' }), `translate(${f(sx + 80)} ${f(sy - 30)}) rotate(10) scale(${f(ease.outBack(seg(t, BT.rustle + 0.12, BT.rustle + 0.24)))})`); }
  return o + whip(t, C.luluRoom, -1, 0.14);
}
// 5b — the shoe box close: two cardboard ears rise from under the towel, eyes peek... he sits up: "Sca-to-li-NO!" and hops out
const hopK = (t) => seg(t, BT.hopOut, BT.hopOut + 0.55);
function scatoOut(t) {
  const b = bedPt();
  const k = hopK(t);
  if (t < BT.hopOut) return { x: b[0], y: b[1] - 46 * SB.s * ease.outBack(seg(t, BT.sitUp, BT.sitUp + 0.25)), pose: 'stand', hop: 0 };
  return { x: lerp(b[0], b[0] - 70, k), y: lerp(b[1] - 46 * SB.s, 975, ease.in(k)) - Math.sin(k * Math.PI) * 55, pose: k < 1 ? 'hop' : 'stand', hop: k };
}
function shotBox(t) {
  VOL_OFF = true;
  const u = seg(t, C.box, C.lulu);
  const cam = camLerp(camAt(1150, 845, 3.4), camAt(1110, 880, 2.6), io(t, BT.hopOut - 0.05, BT.hopOut + 0.6) * 0.9 + 0.1 * u);
  let mid, stand = '';
  if (t < BT.ears) mid = shoebox(t, { mode: 'wiggle', k: 1 });
  else if (t < BT.sitUp) mid = shoebox(t, { mode: 'ears', rise: ease.outBack(seg(t, BT.ears, BT.ears + 0.18)), peek: ease.out(seg(t, BT.peek, BT.sitUp)) });
  else {
    const p = scatoOut(t);
    const him = BR.scatolino({ x: p.x, y: p.y, s: SB.s, t, pose: p.pose, hop: p.hop, face: t > BT.hopOut + 0.5 ? 'joy' : undefined, ears: [-6, 0, 6, 0, 1.1], shadow: t > BT.hopOut + 0.5 });
    if (t < BT.hopOut + 0.12) mid = shoebox(t, { mode: 'awake', him }); else { mid = shoebox(t, { mode: 'gone' }); stand = him; }
  }
  let o = room('luluRoom', t, luluOpt(), cam, { mid, stand });
  const p = scatoOut(t);
  const [hx, hy] = toScr(cam, p.x, p.y - 80 * SB.s);
  o += E.twinkle(t, [[hx - 110, hy - 80, 26], [hx + 120, hy - 120, 22], [hx + 80, hy + 40, 18]], seg(t, BT.sitUp, BT.sitUp + 0.15) * (1 - seg(t, C.lulu - 0.3, C.lulu)));
  if (t > BT.hopOut + 0.55) o += E.hearts(t, BT.hopOut + 0.55, hx, hy - 40, { n: 3, every: 0.35, size: 22, spread: 90 });
  return o + whip(t, C.box, 1, 0.1);
}
// 5c — Lulu: gasp, the drawing flutters down, she leaps off the bed: "He stayed!"
function shotLulu(t) {
  VOL_OFF = false;
  const u = seg(t, C.lulu, C.hug);
  const cam = camLerp(camAt(1250, 700, 1.75), camAt(1215, 720, 1.9), ease.inOut(u));
  const lk = seg(t, BT.leap, BT.leap + 0.55);
  let lulu;
  if (t < BT.leap) {
    const g = seg(t, BT.gasp, BT.gasp + 0.15);
    lulu = actor('lulu', t, H.seatPose(LR.bed.edge, LS, { t, x: LUX, turn: -0.4, armL: lerp(10, 150, g), armR: lerp(10, 150, g), bendL: 30 * g, bendR: 30 * g, face: { name: 'amazed', mouth: 'O', eyes: { look: [-0.8, 0.5] } } }), { arms: false });
  } else {
    const x = lerp(LUX, 1250, ease.inOut(lk)), lift = Math.sin(lk * Math.PI) * 130;
    const run = lk >= 1 ? AC.run((t - BT.leap - 0.55) * 14, 0.7) : {};
    const xr = lk >= 1 ? 1250 - (t - BT.leap - 0.55) * 160 : x;
    lulu = actor('lulu', t, { x: xr, y: 990, s: 0.5, t, lift, turn: -0.5, armL: 160, armR: 160, ...(lk >= 1 ? { view: 'side', ...run, armL: 150, armR: 150 } : {}), face: { name: 'joy' } }, { arms: false });
  }
  // the drawing falls
  let mid = shoebox(t, { mode: 'gone' });
  const scato = BR.scatolino({ x: 1090, y: 975, s: SB.s, t, pose: 'hop', face: 'joy' });
  const dk = seg(t, BT.gasp, BT.gasp + 0.9);
  if (dk > 0) mid += X.crayonDrawing({ x: lerp(1400, 1470, dk) + Math.sin(dk * 9) * 20, y: lerp(560, 968, ease.in(dk)) - 30, s: 0.3, rot: lerp(0, 70, dk) + Math.sin(dk * 8) * 15 });
  let o = room('luluRoom', t, luluOpt(), cam, { mid, stand: scato + lulu });
  const [lx, ly] = toScr(cam, 1300, 560);
  if (t > BT.leap) o += S.g(T('!', 0, 0, 110, '#FFD21F', { stroke: '#151515', 'stroke-width': 10, 'paint-order': 'stroke' }), `translate(${f(lx)} ${f(ly - 60)}) rotate(10) scale(${f(ease.outBack(seg(t, BT.leap, BT.leap + 0.2)) * (1 - seg(t, C.hug - 0.2, C.hug)))})`);
  return o + whip(t, C.lulu, -1, 0.12);
}
// 5d — "He STAYED!" — she scoops him up, lifts him overhead, spins, hugs him (hearts everywhere)
const LH = { x: 1080, y: 990, s: 0.5 };
function luluHolding(t, up, extra = {}) {
  // up 1 = overhead (arms up), 0 = hug at her chest
  const p = { ...LH, t, armL: lerp(18, 165, up), armR: lerp(18, 165, up), bendL: lerp(-112, 0, up), bendR: lerp(-112, 0, up), ...extra };
  const hl = CAST.handPos('lulu', p, -1), hr = CAST.handPos('lulu', p, 1);
  const hx = (hl[0] + hr[0]) / 2, hy = (hl[1] + hr[1]) / 2;
  const him = BR.scatolino({ x: hx, y: hy + lerp(40, 30, up) * p.s, s: p.s * 1.05, t, pose: up > 0.5 ? 'held' : 'sit', face: up > 0.5 ? 'joy' : 'love', shadow: false, turn: -0.1 });
  return actor('lulu', t, p, { arms: false }) + him;
}
function shotHug(t) {
  VOL_OFF = false;
  const u = seg(t, C.hug, C.door);
  const cam = camLerp(camAt(LH.x, 690, 1.85), camAt(LH.x, 700, 2.1), ease.inOut(u));
  const up = 0, tw = seg(t, L('11.8').word('STAYED').t0 - 0.1, L('11.8').word('STAYED').t0 + 0.2) * (1 - seg(t, C.door - 0.5, C.door - 0.15));
  const spin = Math.sin((t - C.hug) * 8) * tw;
  let o = room('luluRoom', t, luluOpt(), cam, { mid: shoebox(t, { mode: 'gone' }), stand: luluHolding(t, up, { turn: 0.6 * spin, lift: 26 * Math.abs(Math.sin((t - C.hug) * 8)) * tw, rot: 4 * spin, face: tw > 0.3 ? { name: 'excited', eyes: { type: 'happy' } } : { name: 'love' } }) });
  const [hx, hy] = toScr(cam, LH.x, LH.y - 380);
  o += E.hearts(t, C.hug + 0.2, hx, hy, { n: 6, every: 0.18, size: 26, spread: 300, rise: 300 });
  return o + whip(t, C.hug, 1, 0.1);
}
// 5e — the hero bursts into the doorway (he heard her) — stops, catches his breath, a big relieved smile
function heroDoor(t, t0, extra = {}) {
  const D = LR.door.stand;
  const k = seg(t, t0, t0 + 0.45);
  const x = lerp(D.x - 170, D.x, ease.out(k));
  const br = Math.sin((t - t0) * 9);
  const p = k < 1 ? { view: 'side', flip: true, ...AC.run((t - t0) * 14, 0.8) } : { turn: 0.45, armL: 16, armR: 16, lean: 5, bodyY: 4 + 3 * br };
  return actor('you', t, { x, y: D.y, s: D.s, t, ...p, ...extra }, k < 1 ? { arms: false } : {});
}
function shotDoor(t) {
  VOL_OFF = false;
  const u = seg(t, C.door, C.rare);
  const cam = camLerp(camAt(650, 600, 1.2), camAt(640, 610, 1.3), ease.inOut(u));
  const hero = heroDoor(t, C.door, { face: t > BT.arrive ? { name: 'happy', fx: ['sweat'], eyes: { look: [0.9, 0.3] } } : { name: 'shocked' } });
  const show = seg(t, BT.arrive, BT.arrive + 0.4);
  const lulu = luluHolding(t, 0, { turn: lerp(0.2, -0.5, show), face: { name: 'love' } });
  return room('luluRoom', t, luluOpt(), cam, { mid: shoebox(t, { mode: 'gone' }) + hero, stand: lulu }) + whip(t, C.door, -1, 0.12);
}

// ================================================================ 6 · "He wasn't rare..."
// 6a — "He wasn't rare." — close on the hug, a humble grey COMMON badge over him
function shotRare(t) {
  VOL_OFF = true;
  const u = seg(t, C.rare, C.dollar);
  const cam = camLerp(camAt(LH.x, 790, 2.7), camAt(LH.x, 780, 2.9), ease.inOut(u));
  const lp = { ...LH, t, armL: 18, armR: 18, bendL: -112, bendR: -112 };
  let o = room('luluRoom', t, luluOpt(), cam, { stand: luluHolding(t, 0, { face: { name: 'love', eyes: { type: 'closed' } }, headRot: -6 + 3 * Math.sin(t * 2) }) });
  const hl = CAST.handPos('lulu', lp, -1), hr = CAST.handPos('lulu', lp, 1);
  const [bx, by] = toScr(cam, (hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 150 * LH.s);
  o += S.g(B.rarityBadge({ rarity: 'common', x: 0, y: 0, t, s: 1.7 }), `translate(${f(bx + 380)} ${f(by - 160)}) rotate(-6) scale(${f(ease.outBack(seg(t, L('11.9').word('rare').t0 - 0.15, L('11.9').word('rare').t0 + 0.2)))})`);
  return o + whip(t, C.rare, 1, 0.1);
}
// 6b — "He made one dollar a second." — at the tea table: $1/s over him, one coin pops and plinks into Lulu's teacup
const CUP = { x: 950, y: 790 };
function shotDollar(t) {
  VOL_OFF = false;
  const u = seg(t, C.dollar, C.scale);
  const cam = camLerp(camAt(1000, 760, 2.2), camAt(990, 750, 2.35), ease.inOut(u));
  const lp = { ...LH, t, turn: -0.3, armL: 18, armR: 18, bendL: -112, bendR: -112 };
  const hl = CAST.handPos('lulu', lp, -1), hr = CAST.handPos('lulu', lp, 1);
  const top = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 110 * LH.s];
  const giggle = t > BT.coin + 0.75;
  let o = room('luluRoom', t, luluOpt(), cam, { stand: luluHolding(t, 0, { turn: -0.3, face: giggle ? { name: 'joy' } : { name: 'love' } }) });
  const [px, py] = toScr(cam, top[0], top[1] - 40);
  const [cx, cy] = toScr(cam, CUP.x, CUP.y);
  o += B.perSec({ x: px + 330, y: py - 120, value: 1, k: seg(t, C.dollar + 0.1, C.dollar + 0.4), t, s: 1.25, bump: bump(t, BT.coin, BT.coin + 0.3) });
  o += B.coinPop({ x: px - 20, y: py + 40, age: t - BT.coin, value: 1, s: 1.3, dir: -1, land: [cx, cy - 20] });
  // "plink": a tea splash ring in the cup when it lands
  const sa = t - (BT.coin + 1.0);
  if (sa > 0 && sa < 0.6) { const k = sa / 0.6; o += S.ellipse(cx, cy - 18, 30 + 70 * k, 8 + 18 * k, { fill: 'none', stroke: '#E8C27A', 'stroke-width': f(8 * (1 - k)) }) + S.g(TF('plink!', 0, 0, 40, '#FFFFFF', { stroke: '#151515', 'stroke-width': 7, 'paint-order': 'stroke' }), `translate(${f(cx - 110)} ${f(cy - 110 - 40 * k)}) rotate(-10)`, { opacity: f(1 - seg(k, 0.6, 1)) }); }
  return o + whip(t, C.dollar, -1, 0.1);
}
// 6c — "And he was worth more than all of it." — the golden balance: a mountain of gold, the SECRET, the Mythic, the
// Legendary... against one tiny box. On "worth" it tips — all the way down to his side. Hearts.
function shotScale(t) {
  const u = seg(t, C.scale, C.tea);
  const z = lerp(1, 1.08, ease.inOut(u));
  const tk = seg(t, BT.tip, BT.tip + 0.9);
  const tilt = lerp(-0.85, 0.9, tk < 1 ? ease.outElastic(tk) * 0.92 + 0.08 * tk : 1);
  let bg = S.rect(0, 0, 1920, 1080, 0, { fill: '#FFF0D8' });
  bg += S.g(S.path(B.raysD(20, 1500, t * 8, 0.45), { fill: '#FFE1A8', opacity: 0.55 }), 'translate(960 420)');
  bg += E.glow(960, 420, 700, '#FFFFFF', 0.8, 4);
  for (let i = 0; i < 14; i++) { const x = (hash(i * 3.3) * 1920 + t * 20 * (hash(i) - 0.5)) % 1920, y = (hash(i * 5.7) * 1080 - t * 25 * (0.4 + hash(i * 2))) % 1080; bg += F_sparkle((x + 1920) % 1920, (y + 1080) % 1080, 8 + 8 * hash(i * 1.1) * Math.abs(Math.sin(t * 3 + i))); }
  // the gold pan: a heap of coins + cards sticking out + the big number
  const fly = seg(t, BT.tip, BT.tip + 0.6);
  let left = B.coinPile({ x: 0, y: 0, w: 400, h: 190, t, seed: 3 });
  left += S.g(B.card({ key: 'spaghettone', x: 0, y: 0, s: 0.3, t, k: 1 }), 'translate(-110 -170) rotate(-14)') + S.g(B.card({ key: 'lampadina', x: 0, y: 0, s: 0.28, t, k: 1 }), 'translate(120 -160) rotate(12)') + S.g(B.card({ key: 'frigorifero', x: 0, y: 0, s: 0.26, t, k: 1 }), 'translate(10 -210) rotate(-2)');
  left += S.g(B.moneyChip(0, 0, '$847,000,000', { size: 40, t }), 'translate(0 -330)');
  // the box pan: just him
  const right = BR.scatolino({ x: 0, y: 0, s: 1.7, t, pose: 'sit', face: tk > 0.3 ? 'proud' : 'polite', shadow: false });
  let o = bg + S.g(E.balance(960, 250, 0.92, tilt, left, right, t), `translate(960 540) scale(${f(z)}) translate(-960 -540)`);
  // coins + sparkles fly off the gold pan as it swings up
  if (fly > 0 && fly < 1) {
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 - 0.9 + hash(i * 2.3) * 1.2, v = 300 + 400 * hash(i * 4.1); o += B.coin(500 + Math.cos(a) * v * fly, 470 + Math.sin(a) * v * fly + 500 * fly * fly, 24, t * 8 + i); }
  }
  const ak = seg(t, BT.all, BT.all + 0.3);
  if (ak > 0) { const rx = 960 + Math.cos((tilt * 16 * Math.PI) / 180) * 520 * 0.92 * z, ry = 250 + Math.sin((tilt * 16 * Math.PI) / 180) * 520 * 0.92 + 230; o += E.glow(rx, ry, 260, '#FFF4C8', ak, 4) + E.hearts(t, BT.all, rx, ry - 60, { n: 6, every: 0.14, size: 28, spread: 220, rise: 320 }); }
  return o + flash(t, C.scale, 0.3, 0.8, '#FFF8E8') + flash(t, BT.tip + 0.25, 0.2, 0.35, '#FFFFFF');
}
const F_sparkle = (x, y, r) => require('../rig/face').sparkle(x, y, r, '#FFFFFF');

// ================================================================ 7 · THE TEA PARTY
const TEA = LR.tea;
const scatoTea = (t, extra = {}) => BR.scatolino({ x: TEA.scatolino.x, y: TEA.scatolino.y, s: 0.5, t, pose: 'sit', hat: 'tea', turn: -0.4, ...extra });
const LULU_SEAT = { ...TEA.lulu, x: 612 }, GUEST_SEAT = { ...TEA.guest, x: 880 };
const luluTea = (t, extra = {}) => actor('lulu', t, H.seatPose(LULU_SEAT, LS, { t, turn: 0.35, teaset: true, ...extra }));
// 7a — the tea party (Lulu pours, Scatolino in his tea hat on his cushion stack); the hero leans in the doorway: "Hey, Lulu..."
function heroLean(t, extra = {}) {
  const D = LR.door.stand;
  const knock = t < C.tea + 0.5 ? Math.max(0, Math.sin((t - C.tea) * 22)) : 0;
  return actor('you', t, { x: D.x + 20, y: D.y, s: D.s, t, turn: 0.5, lean: -4, armL: 138 + 10 * knock, bendL: -18 - 25 * knock, armR: 14, ...extra }, { arms: false });
}
function shotTea(t) {
  VOL_OFF = false;
  const u = seg(t, C.tea, C.oneMore);
  const cam = camLerp(camAt(640, 600, 1.15), camAt(600, 590, 1.25), ease.inOut(u));
  const seated = luluTea(t, { pour: true, face: { name: 'happy', eyes: { look: [0.7, 0] } } }) + scatoTea(t, { face: 'happy' });
  let o = room('luluRoom', t, luluOpt(), cam, { mid: shoebox(t, { mode: 'gone' }) + heroLean(t, { face: { name: 'happy', eyes: { look: [0.9, 0.3] } } }), seated });
  return o + whip(t, C.tea, 1, 0.14);
}
// 7b — closer on him in the doorway: "...is there room at the tea party for one more?" (push in on "one more")
function shotOneMore(t) {
  VOL_OFF = true;
  const D = LR.door.stand;
  const pk = io(t, BT.oneMore - 0.3, BT.oneMore + 0.6);
  const cam = camLerp(camAt(D.x + 40, 520, 2.3), camAt(D.x + 30, 500, 2.8), pk * 0.8 + 0.2 * seg(t, C.oneMore, C.hat));
  let o = room('luluRoom', t, luluOpt(), cam, { mid: heroLean(t, { face: { name: 'happy', eyes: { look: [0.9, 0.3] } } }) });
  const [hx, hy] = toScr(cam, D.x + 40, D.y - 380);
  const hk = seg(t, BT.oneMore + 0.1, BT.oneMore + 0.4);
  if (hk > 0) o += S.g(E.heart(0, 0, 34, '#FF8FC0', 5), `translate(${f(hx + 300)} ${f(hy - 30 * hk)}) scale(${f(ease.outBack(hk))})`, { opacity: f(1 - seg(t, C.hat - 0.3, C.hat)) });
  return o + whip(t, C.oneMore, -1, 0.1);
}
// 7c — Lulu considers (finger to her chin, eyes up; Scatolino tilts his head too)... "Only if you wear a hat." — she holds one up
function shotHat(t) {
  VOL_OFF = true;
  const u = seg(t, C.hat, C.sip);
  const cam = camLerp(camAt(800, 660, 2.3), camAt(790, 655, 2.5), ease.inOut(u));
  const hk = io(t, BT.hat - 0.25, BT.hat + 0.15);
  const think = 1 - hk;
  const lp = H.seatPose(LULU_SEAT, LS, { t, turn: 0.15 });
  const pose = { ...lp, armR: lerp(24, 150, hk), bendR: lerp(-150, 10, hk), armL: 12, bendL: 0, headRot: 8 * think, face: hk > 0.5 ? { name: 'happy' } : { name: 'confused', eyes: { look: [0.4, -0.8] } } };
  let seated = actor('lulu', t, pose, { arms: false }) + scatoTea(t, { look: [0.6, -0.6], lean: 10 * think, face: hk > 0.5 ? 'happy' : 'curious' });
  if (hk > 0.05) { const h = CAST.handPos('lulu', pose, 1); seated += X.tinyHat({ x: h[0], y: h[1] - 14, s: 0.36, rot: -8 + 6 * Math.sin(t * 3) }); }
  return room('luluRoom', t, luluOpt(), cam, { seated }) + whip(t, C.hat, 1, 0.1);
}
// 7d — the beat: the hero at the tea table in the tiny hat (it pops on), sipping imaginary tea; Lulu pours; Scatolino purrs
const GUEST = (extra = {}) => H.seatPose(GUEST_SEAT, 1, extra);
function heroTea(t, extra = {}) {
  const sip = io(t, BT.teaSip - 0.2, BT.teaSip + 0.2) * (1 - io(t, BT.teaSip + 0.9, BT.teaSip + 1.2));
  // the tiny hat is drawn by us, sitting right on his bob (the rig's overlay floats a little above the hair)
  const p = GUEST({ t, turn: 0.05, armR: 22, bendR: -128, armL: 22, bendL: -128, headRot: 0, face: sip > 0.4 ? { name: 'happy', eyes: { type: 'closed' }, mouth: 'smallSmile' } : { name: 'happy' }, ...extra });
  const hl = CAST.handPos('you', p, -1), hr = CAST.handPos('you', p, 1);
  const h = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2];
  const mouth = [p.x + 6 * p.s, p.y - 610 * p.s];
  const cx = lerp(h[0], mouth[0] + 20 * p.s, sip), cy = lerp(h[1] + 10, mouth[1] + 60 * p.s, sip);
  // the saucer stays in his hands, the cup goes up to his lips (pinky out, in spirit)
  const hk = ease.outBack(seg(t, BT.hatOn, BT.hatOn + 0.3));
  const top = CAST.headTop('you', p);
  const hat = hk > 0 ? X.tinyHat({ x: top.x + 14 * p.s, y: top.y + 22 * p.s - 3 * Math.abs(Math.sin(t * 4.2)) - (1 - hk) * 40, s: 0.62 * hk, rot: -9 }) : '';
  return actor('you', t, p, { arms: false }) + hat + S.ellipse(h[0], h[1] + 8, 30, 7, ol('#FFFFFF', 4)) + X.teacup({ x: cx, y: cy, s: 0.42, tea: false, saucer: false, rot: -10 * sip });
}
function shotSip(t) {
  VOL_OFF = false;
  const u = seg(t, C.sip, C.W);
  const cam = camLerp(camAt(840, 640, 1.65), camAt(845, 635, 1.8), ease.inOut(u));
  const seated = luluTea(t, { pour: true, face: { name: 'happy', eyes: { look: [0.8, 0.2] } } }) + heroTea(t) + scatoTea(t, { face: { name: 'happy', eye: { type: 'closed' } } });
  let o = room('luluRoom', t, luluOpt(), cam, { seated });
  const hk = seg(t, BT.hatOn, BT.hatOn + 0.25);
  const top = CAST.headTop('you', GUEST({ t }));
  const [hx, hy] = toScr(cam, top.x, top.y + 40);
  if (hk > 0 && hk < 1) o += S.circle(hx, hy - 60, 40 + 120 * hk, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(10 * (1 - hk)) }) + E.twinkle(t, [[hx - 120, hy - 80, 26], [hx + 120, hy - 110, 22]], bump(hk, 0, 1));
  const [sx, sy] = toScr(cam, TEA.scatolino.x, TEA.scatolino.y - 60);
  o += E.purr(t, sx, sy, 1.1, seg(t, C.sip + 0.4, C.sip + 0.8));
  return o + whip(t, C.sip, 1, 0.12);
}
// 7e — "Biggest W ever." — close two-shot (the hero in the tiny hat + Scatolino in his); a soft green W, hearts
function shotW(t) {
  VOL_OFF = true;
  const u = seg(t, C.W, C.pull);
  const cam = camLerp(camAt(950, 610, 2.15), camAt(950, 615, 2.3), ease.inOut(u));
  const seated = heroTea(t, { face: { name: 'happy', eyes: { look: [0.6, 0.2] } } }) + scatoTea(t, { face: 'love', look: [-0.6, -0.3] });
  let o = room('luluRoom', t, luluOpt(), cam, { seated });
  const wk = seg(t, BT.finalW - 0.05, BT.finalW + 0.5);
  if (wk > 0) o += S.g(B.wlStamp('W', wk, t, 150), `translate(1560 330) rotate(10)`);
  const [sx, sy] = toScr(cam, TEA.scatolino.x, TEA.scatolino.y - 60);
  o += E.purr(t, sx, sy, 1.4, 1) + E.hearts(t, BT.finalW, 1300, 600, { n: 5, every: 0.25, size: 26, spread: 300, rise: 300 });
  return o + whip(t, C.W, -1, 0.1);
}
// 7f — crane back: the whole warm tea party (hand-off to SC 12)
function shotPull(t) {
  VOL_OFF = false;
  const u = io(t, C.pull, END);
  const cam = camLerp(camAt(920, 620, 2.0), camAt(840, 560, 1.08), u);
  const seated = luluTea(t, { pour: true, face: { name: 'happy', eyes: { look: [0.8, 0] } } }) + heroTea(t, { face: { name: 'happy', eyes: { type: 'happy' } } }) + scatoTea(t, { face: { name: 'happy', eye: { type: 'closed' } } });
  let o = room('luluRoom', t, luluOpt(), cam, { mid: shoebox(t, { mode: 'gone' }), seated });
  o += E.hearts(t, C.pull, 960, 520, { n: 5, every: 0.3, size: 24, spread: 600, rise: 260 });
  return o;
}

// ================================================================ ROUTER
const SHOTS = [
  [C.ext, shotExterior], [C.bite, shotBite], [C.dad, shotDad], [C.street, shotStreet], [C.petunias, shotPetunias], [C.parm, shotParm],
  [C.school, shotSchool], [C.phone, shotPhone], [C.mia, shotMia], [C.you, shotYou], [C.give, shotGive], [C.palm, shotPalm], [C.miaSoft, shotMiaSoft],
  [C.touched, shotTouched], [C.chase, shotChase], [C.secret, shotSecret], [C.split, shotSplit],
  [C.evening, shotEvening], [C.monitor, shotMonitor], [C.pedestal, shotPedestal], [C.luluRoom, shotLuluRoom], [C.box, shotBox], [C.lulu, shotLulu], [C.hug, shotHug], [C.door, shotDoor],
  [C.rare, shotRare], [C.dollar, shotDollar], [C.scale, shotScale], [C.tea, shotTea], [C.oneMore, shotOneMore], [C.hat, shotHat], [C.sip, shotSip], [C.W, shotW], [C.pull, shotPull],
];
function scene(t) {
  VOL_OFF = false;
  let fn = SHOTS[0][1];
  for (const [t0, g] of SHOTS) if (t >= t0) fn = g;
  return fn(t);
}
function look(t) {
  return { grade: 'warm', vignette: 0.6 };
}

module.exports = { scene, look, CUT: C, BEATS: BT, START, END };
