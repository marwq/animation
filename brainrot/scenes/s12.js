// SC 12 · FINALE + OUTRO (music `homey` → `install` → `chaos` → silence → `brainrot`). Evening in the hero's room: Dad at the
// hero's PC in the gaming headset, mug in hand — "Hey kiddo!" (he waves at the door) — the monitor: LUCKY HOUR STARTS IN 0:0x
// counting down — "The belt thingy is glowing!": the glass bulges like a drop, the room goes rainbow. Smash to the hero in the
// doorway (still in Lulu's tiny tea-party hat): "DAD!" — "UNPLUG IT!": a slow-motion dive across the room, the plug yanked out
// of the socket on "IT!", the monitor collapses to a dot. Silence. Phew... Dad sips. Then a blip on the dark screen: a tiny
// noodle dragon pops out and lands SPLOOSH in Dad's WORLD'S OKAYEST DAD mug (tiny CHANT "Spaghettino."), peeks out, sneezes
// parmesan into Dad's beard — "...Can we keep this one?" (heart eyes) — the hero's deadpan. OUTRO: the brainrot cards line up
// one per word, Scatolino walks out in front; a cursor hops card to card — "which one would YOU want?" — comment bubbles rise
// ("Tell me in the comments."). Whisper: push in on Scatolino, "always lock your base" → the lock timer slams on "lock"... and
// instantly runs out: OPEN! — xX_Chase_Xx's avatar dashes through and steals a card (STOLEN!). END SCREEN (8 s): two empty
// video boxes + the subscribe circle, Scatolino waving on his pedestal, Spaghettino in his mug; a short fade at the end.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const CAST = require('../rig/cast');
const E = require('./s01_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, view, actor } = K;
const { L } = K.V;
const { tf, TS, camAt, toScr, shakeCam, keys, boing, whip, smash, tint, zoomLines, star4 } = E;

const A = (i) => L('12.' + i);
const w = (i, word, n = 0) => A(i).word(word, n).t0;
const w1 = (i, word, n = 0) => A(i).word(word, n).t1;
const T0 = K.V.scene('SC 12').start, END = K.V.DURATION;               // == main.js RANGES for SC 12
const SB = H.SPOTS.bedroom, MON = SB.monitor;

// ---------------------------------------------------------------- cuts (all from the voice)
const CUT = {};
CUT.open = T0;                               // Dad at the hero's PC in the headset: "Hey kiddo!"
CUT.screen = w(0, "What's") - 0.12;          // monitor close-up: LUCKY HOUR STARTS IN 0:0x
CUT.glow = w(0, 'The') - 0.1;                // the glass bulges, the room glows rainbow: "The belt thingy is glowing!"
CUT.dad = A(1).a - 0.06;                     // smash: the hero in the doorway, tiny hat: "DAD!"
CUT.dive = w(1, 'UNPLUG') - 0.12;            // slow-mo dive across the room → yank the plug on "IT!"
CUT.relief = w1(1, 'IT') + 0.4;              // silence: the hero on the floor with the plug, Dad sips
CUT.pop = A(2).a - 0.55;                     // a blip on the dark screen: Spaghettino pops out into the mug
CUT.mug = A(2).b + 0.25;                     // close: he peeks out of the mug, sneezes parmesan, "...Can we keep this one?"
CUT.deadpan = A(3).b + 0.18;                 // the hero's deadpan
CUT.outro = A(4).a - 0.75;                   // OUTRO: the cards line up, Scatolino in front
CUT.whisper = A(5).a - 0.12;                 // push in on Scatolino: "always lock your base" → OPEN! → STOLEN!
CUT.end = A(5).b + 1.45;                     // END SCREEN
{ const ks = Object.keys(CUT); for (let i = 1; i < ks.length; i++) if (CUT[ks[i]] < CUT[ks[i - 1]] + 0.3) CUT[ks[i]] = CUT[ks[i - 1]] + 0.3; }
if (CUT.end > END - 7.5) CUT.end = END - 7.5;

// ---------------------------------------------------------------- beats
const BT = {};
BT.hey = w(0, 'Hey'); BT.lucky = w(0, 'Lucky'); BT.glowing = w(0, 'glowing');
BT.DAD = w(1, 'DAD'); BT.unplug = w(1, 'UNPLUG'); BT.it = w(1, 'IT');
BT.launch = CUT.dive + 0.16; BT.land = BT.it + 0.05; BT.yank = w1(1, 'IT') + 0.02;
BT.luckyAt = BT.yank + 3.6;                                             // Lucky Hour would start here: 0:10 at the first frame
BT.sip = CUT.relief + 0.45;
BT.blip = CUT.pop + 0.2; BT.jump = A(2).a - 0.15; BT.splash = A(2).a + 0.3;
BT.peek0 = CUT.mug + 0.1; BT.sneeze0 = CUT.mug + 1.05; BT.sneeze = BT.sneeze0 + 0.45;   // ACHOO at sneeze ~0.45
BT.keep = A(3).a;
BT.cards = [w(4, 'So'), w(4, 'if'), w(4, 'one'), w(4, 'brainrot'), w(4, 'came'), w(4, 'life')];
BT.which = [w(4, 'which'), w(4, 'one', 1), w(4, 'would')]; BT.you = w(4, 'YOU'); BT.want = w(4, 'want');
BT.tell = w(4, 'Tell'); BT.comments = w(4, 'comments');
BT.whatever = w(5, 'whatever'); BT.lock = w(5, 'lock'); BT.base = w(5, 'base');
BT.open = A(5).b + 0.45; BT.chase0 = BT.open + 0.2; BT.stolen = BT.chase0 + 0.5;
BT.fade = END - 0.55;

// ---------------------------------------------------------------- helpers
const NV = (zoom) => (zoom >= 2 ? { volume: false } : {});
const countdown = (t) => Math.max(0, BT.luckyAt - t);
const gameScr = (t, extra = {}) => (w_, h_) => B.gameScreen({ t, w: w_, h: h_, center: true, detail: 'lo', event: 'luckySoon', eventSec: countdown(t), ...extra });
const dadPose = (o = {}) => H.seatPose(SB.chairFront, 1.16, { headset: true, mug: true, volume: false, ...o });   // flat shading: Dad is big in every shot (the volume filter costs ~90 ms there)
function room(t, cam, o = {}, seated = '', standing = '', over = '') {
  const Lb = H.bedroom.layers(t, { time: 'evening', chair: 'front', ...o });
  return view(cam, Lb.bg, 0.8) + view(cam, Lb.mid + (o.belt || '') + seated + Lb.front + standing + Lb.fg + Lb.light + over);
}
const plugged = (t) => t < BT.yank;
const offFx = (t) => E.tvOff(MON.cx, MON.cy, MON.w, MON.h, seg(t, BT.yank, BT.yank + 0.35));
// the rainbow bulge in the glass (Lucky Hour about to start)
function bulge(t, k) {
  if (k <= 0 || !plugged(t)) return '';
  const path = SB.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
  return B.beltFromScreen({ screenRect: { x: MON.x0, y: MON.y0, w: MON.w, h: MON.h }, exit: MON.mouth, path, t, k, glass: 1, mode: 'lucky', width: 120 });
}

// ================================================================= 1. "Hey kiddo!" — Dad at the PC
function shOpen(t) {
  const cam = keys(t, [[CUT.open, camAt(860, 560, 1.32)], [CUT.screen, camAt(850, 545, 1.42)]], ease.inOut);
  const wave = bump(t, BT.hey - 0.1, w1(0, 'kiddo') + 0.3);
  const dad = actor('dad', t, dadPose({ turn: -0.12, armL: 12 + 150 * wave + 14 * Math.sin(t * 14) * wave, bendL: -6 * wave }), { arms: false });
  const o = room(t, cam, { screen: gameScr(t) }, dad);
  return o + whip(t, CUT.open - 0.02, 1, 0.14);
}

// ================================================================= 2. "What's "Lucky Hour"?" — the monitor
function shScreen(t) {
  const cam = keys(t, [[CUT.screen, camAt(MON.cx, MON.cy + 4, 4.05)], [CUT.glow, camAt(MON.cx, MON.cy + 4, 4.3)]], ease.inOut);
  let o = room(t, cam, { screen: gameScr(t) });
  const cd = countdown(t);
  const lk = seg(t, CUT.screen, CUT.screen + 0.35), pulse = bump(t, BT.lucky, BT.lucky + 0.4);
  o += S.g(B.luckyHour({ t, x: 0, y: 0, s: 1, k: lk, countdown: cd }), tf(960, 470, 1.25 * (1 + 0.08 * pulse)));
  const fr = cd % 1;
  if (fr > 0.82) o += S.circle(960, 620, 60 + 200 * (1 - (fr - 0.82) / 0.18), { fill: 'none', stroke: '#FFE14D', 'stroke-width': 8, opacity: f(0.6 * (fr - 0.82) / 0.18) });
  return o + smash(t, CUT.screen, 0.08, 0.35);
}

// ================================================================= 3. "The belt thingy is glowing!" — the glass bulges
function shGlow(t) {
  let cam = keys(t, [[CUT.glow, camAt(930, 520, 1.5)], [CUT.dad, camAt(950, 470, 1.75)]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.glowing, 0.9, 5]]);
  const k = 0.02 + 0.1 * ease.inOut(seg(t, CUT.glow, A(0).b));
  const point = seg(t, CUT.glow, CUT.glow + 0.25);
  const dad = actor('dad', t, dadPose({ turn: 0.45, armL: 20 + 125 * point, bendL: -10, headRot: 6 * point, face: t > BT.glowing ? 'excited' : undefined }), { arms: false });
  const rb = 0.5 + 0.5 * Math.sin(t * 9);
  let o = room(t, cam, { screen: gameScr(t, { event: 'lucky' }), glow: 1, glowCol: 'rainbow', flicker: 0.15 * seg(t, BT.glowing, A(0).b), belt: bulge(t, k) }, dad);
  o += tint(B.rainbowAt(t * 0.5), 0.07 + 0.05 * rb);
  return o + whip(t, CUT.glow, -1, 0.08);
}

// ================================================================= 4. "DAD!" — the hero in the doorway
function shDad(t) {
  let cam = keys(t, [[CUT.dad, camAt(-225, 470, 2.0)], [CUT.dive, camAt(-225, 450, 2.35)]], ease.out);
  cam = shakeCam(cam, t, [[BT.DAD, 0.5, 14]]);
  const pose = { ...SB.door.stand, tinyHat: true, face: 'scream', armL: 140, armR: 140, bendL: -30, bendR: -30, ...boing(t, BT.DAD, 0.25), volume: false };
  const hero = actor('you', t, pose, { arms: false });
  let o = room(t, cam, { screen: gameScr(t, { event: 'lucky' }), glow: 1, glowCol: 'rainbow', door: 1 }, '', hero);
  o += zoomLines(960, 420, 0.8 * bump(t, BT.DAD, BT.DAD + 0.6), t);
  return o + smash(t, CUT.dad, 0.12, 0.8);
}

// ================================================================= 5. "UNPLUG IT!" — the slow-motion dive + the yank
// (x, y) = the rig's foot point; flip (facing right) + rot -82 lays him flat with his head to the right
const toScrW = (p) => [p.x, p.y - 230];             // the body centre of a dive pose (world)
function divePose(t) {
  const u = seg(t, BT.launch, BT.land);
  const prog = u < 0.25 ? 0.45 * ease.out(u / 0.25) : u < 0.8 ? 0.45 + 0.2 * (u - 0.25) / 0.55 : 0.65 + 0.35 * ease.in((u - 0.8) / 0.2);   // burst, slow-mo float, drop
  const HC = 230;                                   // the rig turns about the body centre, ≈ 460·s above the foot point
  if (t >= BT.land) {
    const slide = ease.out(seg(t, BT.land, BT.land + 0.25));
    return { x: 520 + 50 * slide, y: 952 + HC, s: 0.5, view: 'side', flip: true, rot: -88, armL: 178, armR: 165, legL: -8, legR: 8, tinyHat: true, shadow: false };
  }
  if (t < BT.launch) {
    const crouch = seg(t, CUT.dive, BT.launch);
    return { ...SB.door.exit, view: 'side', flip: true, bodyY: 34 * crouch, armL: 30, armR: 20, kneeL: 30 * crouch, kneeR: 30 * crouch, legL: 10 * crouch, legR: 10 * crouch, tinyHat: true };
  }
  const x = lerp(SB.door.exit.x, 520, prog);
  const cy = u < 0.45 ? lerp(760, 600, ease.out(u / 0.45)) : lerp(600, 952, ease.in((u - 0.45) / 0.55));
  const rk = ease.out(seg(t, BT.launch, BT.launch + 0.25));
  return { x, y: cy + HC, s: 0.5, view: 'side', flip: true, rot: -82 * rk, armL: 40 + 138 * rk, armR: 30 + 130 * rk, legL: -12, legR: 14, tinyHat: true, shadow: false };
}
function shDive(t) {
  let cam = keys(t, [[CUT.dive, camAt(300, 650, 0.92)], [BT.land, camAt(420, 700, 1.05)], [CUT.relief, camAt(450, 710, 1.12)]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.land, 0.3, 10], [BT.yank, 0.35, 14]]);
  const p = divePose(t);
  const face = t < BT.yank ? 'scream' : { name: 'shocked', fx: ['sweat'] };
  let hero = '';
  // slow-motion ghosts behind him
  if (t > BT.launch && t < BT.land) {
    // slow-motion trail: speed lines streaming off his back (cheap; no translucent copies of the rig)
    const c = toScrW(p);
    for (let i = 0; i < 7; i++) { const yy = c[1] - 70 + i * 22, len = 160 + 120 * hash(i * 3.3); hero += S.rect(c[0] - 260 - len, yy, len, 7, 4, { fill: '#FFFFFF', opacity: 0.55 }); }
  }
  hero += actor('you', t, { ...p, face, volume: false }, { arms: false });
  // the plug: in the socket until the yank, then in his fist
  const hand = CAST.handPos('you', p, -1);
  let plugSvg = '';
  if (t >= BT.yank) { const u = ease.out(seg(t, BT.yank, BT.yank + 0.2)); const px = lerp(SB.plug.x, hand[0], u), py = lerp(SB.plug.y, hand[1], u); plugSvg = E.plug(px, py, 0.9, lerp(0, -120, u), [[px + 80, py + 40], [1150, 840]]); }
  const dad = actor('dad', t, dadPose({ turn: -0.5, face: t < BT.land ? 'shocked' : 'confused' }), { arms: false });
  const on = plugged(t);
  let o = room(t, cam, { screen: on ? gameScr(t, { event: 'lucky' }) : undefined, monitor: on ? undefined : 'off', plug: on, glow: on ? 1 : 0, glowCol: 'rainbow', belt: bulge(t, 0.12 + 0.04 * seg(t, CUT.dive, BT.yank)), door: 1 }, dad, hero + plugSvg, offFx(t));
  if (on) o += tint(B.rainbowAt(t * 0.5), 0.08);
  // slow-mo look: letterbox + streaks while airborne
  const sm = seg(t, BT.launch, BT.launch + 0.15) * (1 - seg(t, BT.land - 0.1, BT.land + 0.1));
  if (sm > 0) o += S.rect(0, 0, 1920, 70 * sm, 0, { fill: '#000' }) + S.rect(0, 1080 - 70 * sm, 1920, 70 * sm, 0, { fill: '#000' }) + E.speedStreaks(t * 0.25, 0.5 * sm, 1, '#FFFFFF', 12, 5);
  if (t >= BT.yank) o += K.C.whiteFlash(0.6 * (1 - seg(t, BT.yank, BT.yank + 0.12))) + E.burstWord('YANK!', 980, 330, seg(t, BT.yank, BT.yank + 0.1) * (1 - seg(t, BT.yank + 0.35, BT.yank + 0.45)), { size: 96, rot: -8 });
  return o + whip(t, CUT.dive, 1, 0.1);
}

// ================================================================= 6. silence — the plug in his fist, Dad sips
const heroFloor = (t, o = {}) => ({ x: 570, y: 952 + 230, s: 0.5, view: 'side', flip: true, rot: -88, armL: 178, armR: 165, legL: -8, legR: 8, tinyHat: true, shadow: false, ...o });
// sitting up on the rug after the dive (front view, frog legs), the plug held up in his right fist
const heroSit = (t, o = {}) => H.seatPose({ x: 560, hip: 940, s: 0.5, pose: { legL: 90, legR: 90, kneeL: 90, kneeR: 90 } }, 1, { tinyHat: true, turn: 0.3, armR: 150, bendR: 40, armL: 20, volume: false, ...o });
const heldPlug = (p) => { const h = CAST.handPos('you', p, 1); return E.plug(h[0], h[1] - 18, 0.9, 10, [[h[0] + 60, h[1] + 50], [1150, 860]]); };
const SPAG_S = 0.7;
function shRelief(t) {
  const cam = keys(t, [[CUT.relief, camAt(720, 720, 1.5)], [CUT.pop, camAt(740, 700, 1.58)]], ease.inOut);
  const pant = Math.abs(Math.sin(t * 5)) * 6;
  const p = heroSit(t, { bodyY: pant, face: { name: 'tired', fx: ['sweat'] } });
  const sip = t > BT.sip;
  const dad = actor('dad', t, dadPose({ mug: sip ? 'sip' : true, turn: -0.5, face: sip ? { name: 'deadpan', eyes: { type: 'closed' } } : 'deadpan' }), { arms: false });
  let o = room(t, cam, { monitor: 'off', plug: false, glow: 0 }, dad, actor('you', t, p, { arms: false }) + heldPlug(p));
  const ph = (t - CUT.relief) % 1.2;
  const hd = CAST.headTop('you', p);
  if (ph < 0.6) { const [hx, hy] = toScr(cam, hd.x - 120, hd.y + 230); o += S.circle(hx - 60 * ph, hy - 40 * ph, 22 + 30 * ph, { fill: '#FFFFFF', opacity: f(0.5 * (1 - ph / 0.6)), stroke: '#151515', 'stroke-width': 4 }); }
  return o + K.C.whiteFlash(0.3 * (1 - seg(t, CUT.relief, CUT.relief + 0.1)));
}

// ================================================================= 7. "Spaghettino." — out of the dark screen into the mug
const MUG = CAST.anchor('dad', dadPose(), 'mugRim');
function spagFlight(t) {
  const u = seg(t, BT.jump, BT.splash);
  const x0 = 1120, y0 = 330, x1 = MUG[0], y1 = MUG[1] - 6;
  return { x: lerp(x0, x1, u), y: lerp(y0, y1, u) - 260 * Math.sin(u * Math.PI), rot: lerp(-30, 200, u), u };
}
function shPop(t) {
  const cam = keys(t, [[CUT.pop, camAt(1010, 470, 1.6)], [BT.splash, camAt(990, 520, 1.82)], [CUT.mug, camAt(970, 560, 1.98)]], ease.inOut);
  const dface = t < BT.blip + 0.3 ? 'deadpan' : t < BT.splash ? { name: 'shocked', eyes: { look: [0.6, -0.6] } } : { name: 'amazed', eyes: { look: [0.1, 0.8] } };
  const dad = actor('dad', t, dadPose({ turn: -0.1, face: dface }), { arms: false });
  let over = '';
  const bk = bump(t, BT.blip, BT.blip + 0.4);
  if (bk > 0) over += S.ellipse(1120, 330, 40 + 50 * bk, 26 + 30 * bk, { fill: 'none', stroke: '#9BE7FF', 'stroke-width': 5, opacity: f(bk) });
  if (t >= BT.jump && t < BT.splash) {
    const fl = spagFlight(t);
    over += S.g(BR.spaghettino({ x: 0, y: 0, s: 0.5, t, pose: 'fly', face: 'joy', shadow: false }), `translate(${f(fl.x)} ${f(fl.y)}) rotate(${f(fl.rot)})`);
  }
  if (t >= BT.splash) {
    over += BR.spaghettino({ x: MUG[0], y: MUG[1] + 18, s: SPAG_S, t, pose: 'mug', mug: false, pop: 0.3 * ease.outBack(seg(t, BT.splash + 0.4, BT.splash + 0.9)), face: 'curious', shadow: false });
    const a = t - BT.splash;
    if (a < 0.6) for (let i = 0; i < 9; i++) { const ang = -Math.PI / 2 + (hash(i * 3.1) - 0.5) * 2.2, v = 260 + 180 * hash(i); over += S.circle(MUG[0] + Math.cos(ang) * v * a, MUG[1] + Math.sin(ang) * v * a + 700 * a * a, 7 * (1 - a / 0.6) + 2, { fill: '#6B3A1E', stroke: '#151515', 'stroke-width': 2 }); }
  }
  const hs = heroSit(t, { face: 'shocked', armR: 60, bendR: 30 });
  let o = room(t, cam, { monitor: 'off', plug: false, glow: 0 }, dad, actor('you', t, hs, { arms: false }) + heldPlug(hs), over);
  if (t >= BT.splash && t < BT.splash + 0.6) { const [mx, my] = toScr(cam, MUG[0], MUG[1]); o += E.burstWord('SPLOOSH!', mx - 300, my - 60, seg(t, BT.splash, BT.splash + 0.08) * (1 - seg(t, BT.splash + 0.45, BT.splash + 0.6)), { size: 70, bg: '#8A5A3A', col: '#FFFFFF', rot: 8 }); }
  const [cx, cy] = toScr(cam, MUG[0], MUG[1]);
  o += B.chant({ line: A(2), rarity: 'secret', t, style: 'tiny', x: clamp(cx + 430, 300, 1600), y: cy - 120, s: 1.0, rays: false });
  return o;
}

// ================================================================= 8. the mug close-up: peek, ACHOO, "...Can we keep this one?"
function parmesanOnDad(cam, k) {
  if (k <= 0) return '';
  const hp = CAST.headTop('dad', dadPose());
  let d = '';
  for (let i = 0; i < 34; i++) { const x = hp.x - 70 + hash(i * 2.3) * 150, y = hp.y + 120 + hash(i * 5.1) * 120; const [sx, sy, z] = toScr(cam, x, y); if (hash(i * 9.7) < k) d += `M${f(sx)} ${f(sy)}h${f(5 * z)}v${f(4 * z)}h${f(-5 * z)}Z`; }
  return S.path(d, { fill: '#FFF4D6', stroke: '#C9B37A', 'stroke-width': 1.2 });
}
function shMug(t) {
  const keep = t >= BT.keep - 0.15;
  const c0 = camAt(MUG[0] + 10, MUG[1] - 10, 3.5), c1 = camAt(MUG[0] - 20, MUG[1] - 150, 2.4);
  let cam = keys(t, [[CUT.mug, c0], [BT.sneeze0, camAt(MUG[0], MUG[1] - 60, 3.3)], [BT.keep - 0.2, c1], [CUT.deadpan, { ...c1, zoom: 2.55 }]], ease.inOut);
  cam = shakeCam(cam, t, [[BT.sneeze, 0.35, 10]]);
  const sn = seg(t, BT.sneeze0, BT.sneeze0 + 1.0);
  const pop = 0.3 + 0.55 * ease.outBack(seg(t, BT.peek0, BT.peek0 + 0.5));
  const dface = keep ? { name: 'love', fx: ['blush', 'hearts'] } : t > BT.sneeze ? { name: 'shocked', eyes: { type: 'closed' } } : { name: 'amazed', eyes: { look: [0.1, 0.9] } };
  const dad = actor('dad', t, dadPose({ turn: -0.08, face: dface, volume: false, headRot: keep ? 6 * Math.sin(t * 2) : 0 }), { arms: false });
  const spag = BR.spaghettino({ x: MUG[0], y: MUG[1] + 18, s: SPAG_S, t, pose: 'mug', mug: false, pop, sneeze: sn > 0 && sn < 1 ? sn : undefined, face: keep ? 'joy' : 'curious', shadow: false });
  let o = room(t, cam, { monitor: 'off', plug: false, glow: 0 }, dad + spag);
  o += parmesanOnDad(cam, seg(t, BT.sneeze, BT.sneeze + 0.25));
  if (keep) { const [hx, hy] = toScr(cam, MUG[0] - 40, MUG[1] - 260); for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; o += star4(hx + (i - 1) * 200 + Math.sin(t * 3 + i) * 20, hy - ph * 140, 26 * Math.sin(ph * Math.PI), t * 120, '#FFFFFF'); } }
  return o + smash(t, CUT.mug, 0.08, 0.3);
}

// ================================================================= 9. the hero's deadpan
function shDeadpan(t) {
  const p = heroSit(t, { face: { name: 'deadpan', eyes: { upper: 0.55, look: [0, 0] } }, turn: 0, volume: false, armR: 40, bendR: 60 });
  const cam = keys(t, [[CUT.deadpan, camAt(700, 690, 1.9)], [CUT.outro, camAt(690, 680, 2.05)]], ease.inOut);
  const dad = actor('dad', t, dadPose({ turn: -0.08, face: { name: 'love', fx: ['hearts'] }, headRot: 6 * Math.sin(t * 2) }), { arms: false });
  const spag = BR.spaghettino({ x: MUG[0], y: MUG[1] + 18, s: SPAG_S, t, pose: 'mug', mug: false, pop: 0.85, face: 'joy', shadow: false });
  const o = room(t, cam, { monitor: 'off', plug: false, glow: 0 }, dad + spag, actor('you', t, p, { arms: false }) + heldPlug(p));
  return o + whip(t, CUT.deadpan, -1, 0.08);
}

// ================================================================= 10. OUTRO — the cards line up, Scatolino in front
const CARDS = ['scatolino', 'pancakini', 'calzino', 'frigorifero', 'lampadina', 'spaghettone'];
const cardX = (i) => 960 + (i - 2.5) * 300;
const CARD_Y = 410;
function stage(t) {
  let g = E.raysBg(960, 380, '#2A1258', '#3D1C7A', t, 0.55, 18, 10);
  g += S.path('M-40 760 H1960 V1120 H-40 Z', { fill: '#5A2EA6' }) + S.path('M-40 760 H1960 V1120 H-40 Z', { fill: 'url(#bkStripe)', opacity: 0.25 });
  g += S.rect(-40, 748, 2000, 24, 0, { fill: '#FF5FA8', stroke: '#151515', 'stroke-width': 6 });
  return g;
}
function cardsRow(t, o = {}) {
  let g = '';
  let sel = -1;
  BT.which.forEach((tw, i) => { if (t >= tw - 0.05) sel = [1, 3, 4][i]; });
  if (t >= BT.you - 0.05) sel = -1;
  CARDS.forEach((key, i) => {
    if (o.skip === i) return;
    const t0 = i === 0 ? CUT.outro + 0.2 : BT.cards[i];
    const k = seg(t, t0 - 0.12, t0 + 0.38);
    if (k <= 0) return;
    const lean = t >= BT.you ? ease.outBack(seg(t, BT.you, BT.you + 0.3)) : 0;
    const up = i === sel ? 1 : 0;
    const x = cardX(i), y = CARD_Y + Math.sin(t * 2.2 + i) * 8 - 30 * up;
    g += B.card({ key, x, y, s: 0.68 * (1 + 0.1 * up + 0.06 * lean), t, rot: (i - 2.5) * 2 * (1 - lean), k, out: o.out || 0, seed: i });
    if (i === sel) g += S.rect(x - 158, y - 214, 316, 428, 30, { fill: 'none', stroke: '#FFE14D', 'stroke-width': 12, opacity: f(0.6 + 0.4 * Math.sin(t * 20)) });
  });
  return g;
}
function scatWalk(t) {
  const u = seg(t, CUT.outro + 0.3, BT.cards[5] + 0.3);
  const x = lerp(-120, 960, ease.out(u)), walking = u > 0 && u < 0.97;
  const pose = t >= BT.you - 0.1 ? 'wave' : walking ? 'walk' : 'stand';
  return BR.scatolino({ x, y: 900, s: 2.1, t, pose, flip: walking, face: t >= BT.you - 0.1 ? 'joy' : 'happy', turn: walking ? 0.6 : -0.1 });
}
const COMMENTS = [['SCATOLINO!!!', '#FF5FA8'], ['the fridge 100%', '#3D8BFF'], ['SPAGHETTINO', '#7CE07A'], ['the sock lol', '#A24BFF'], ['PANCAKINI', '#FFB020'], ['all of them', '#3DD3FF']];
function commentIcon() {
  let g = S.rect(-150, -60, 300, 120, 50, { fill: '#FFFFFF', stroke: '#151515', 'stroke-width': 8 });
  g += S.path('M-60 58 l-30 46 l70 -46 Z', { fill: '#FFFFFF', stroke: '#151515', 'stroke-width': 7, 'stroke-linejoin': 'round' });
  g += TS('COMMENT!', 0, 18, 52, '#FF5FA8', { 'stroke-width': 8 });
  return g;
}
function shOutro(t) {
  let o = stage(t);
  o += cardsRow(t);
  o += scatWalk(t);
  const yk = seg(t, BT.you - 0.05, BT.you + 0.2) * (1 - seg(t, BT.tell - 0.2, BT.tell + 0.1));
  if (yk > 0) o += E.burstWord('YOU?', 1440, 800, yk, { size: 130, bg: '#FFE14D', col: '#FF5FA8', rot: 8 });
  COMMENTS.forEach(([txt, col], i) => {
    const a = t - (BT.tell + i * 0.22);
    if (a < 0) return;
    const x = [420, 1480, 640, 1300, 330, 1640][i], y = 900 - 90 * a - (i % 2) * 50;
    o += E.commentBubble(x, y, txt, seg(a, 0, 0.25), { av: col, op: 1 - seg(a, 1.6, 2.2), rot: (i % 2 ? 3 : -3), size: 46 });
  });
  const ck = seg(t, BT.tell - 0.1, BT.tell + 0.2);
  if (ck > 0) o += S.g(commentIcon(), tf(1500, 700, ease.outBack(ck) * (1 + 0.06 * Math.sin(t * 8)), 4));
  return o + whip(t, CUT.outro, 1, 0.12);
}

// ================================================================= 11. "always lock your base." — the lock-timer gag → STOLEN!
function shWhisper(t) {
  const push = ease.inOut(seg(t, CUT.whisper, BT.lock));
  const z = lerp(1, 1.55, push);
  const chaseU = seg(t, BT.chase0, BT.chase0 + 0.75);
  const stolenIdx = t >= BT.chase0 + 0.3 ? 1 : -1;               // he grabs the Pancakini card
  let world = stage(t) + cardsRow(t, { skip: stolenIdx });
  const scared = t >= BT.open;
  const sface = scared ? 'shocked' : t >= BT.whatever ? { name: 'smug', eye: { type: 'happy' } } : 'polite';
  world += BR.scatolino({ x: 960, y: 900, s: 2.1, t, pose: 'stand', face: sface, turn: -0.1, lean: scared ? 0 : 6 * push, ...(scared ? boing(t, BT.open, 0.3) : {}) });
  let o = tint('#140A2A', 1) + S.g(world, `translate(960 760) scale(${f(z)}) translate(-960 -760)`);
  o += tint('#0A0518', 0.35 * push * (1 - seg(t, BT.open, BT.open + 0.2)));
  const lk = seg(t, BT.lock - 0.1, BT.lock + 0.25);
  if (lk > 0) {
    const run = seg(t, A(5).b + 0.05, BT.open);
    const value = t < A(5).b + 0.05 ? 60 : Math.max(0, 60 * (1 - ease.in(run)));
    const open = t >= BT.open;
    o += B.lockTimer({ x: 960, y: 250, value, state: open ? 'open' : 'locked', t, s: 1.25, k: lk, change: open ? seg(t, BT.open, BT.open + 0.5) : 1 });
  }
  if (chaseU > 0 && chaseU < 1) {
    const x = lerp(2200, -300, chaseU), carry = t >= BT.chase0 + 0.3 ? 'pancakini' : null;
    o += B.chibiAvatar({ x, y: 1000, s: 1.7, t, who: 'chase', run: t * 16, carry, face: 'smug' });
    o += E.speedStreaks(t, 0.5, -1, '#FFFFFF', 10, 7);
  }
  o += B.stolenBanner({ k: seg(t, BT.stolen, BT.stolen + 0.3), t, what: 'pancakini', x: 960, y: 560, s: 0.85 });
  if (t >= BT.open) o += B.baseAlarm({ t, k: seg(t, BT.open, BT.open + 0.2) });
  return o + smash(t, CUT.whisper, 0.06, 0.3);
}

// ================================================================= 12. END SCREEN — two video boxes + the subscribe circle
const BOX = [{ x: 150, y: 270, w: 720, h: 405 }, { x: 1050, y: 270, w: 720, h: 405 }];
const SUB = { x: 960, y: 812, r: 118 };
function shEnd(t) {
  const a = t - CUT.end;
  let o = E.raysBg(960, 560, '#2A1258', '#3A1A78', t, 0.45, 18, 6);
  o += B.coinRain({ t, density: 0.08, seed: 21, speed: 220, r: 20 });
  const tk = ease.outBack(seg(a, 0.05, 0.4));
  if (tk > 0) o += S.g(B.chunky('THANKS FOR WATCHING!', 0, 0, 80, '#FFE14D'), tf(960, 118, tk, -2));
  // the two empty video boxes (YouTube end-screen elements go here)
  BOX.forEach((b, i) => {
    const k = ease.outBack(seg(a, 0.15 + i * 0.12, 0.55 + i * 0.12));
    if (k <= 0) return;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    let g = S.rect(-b.w / 2 - 14, -b.h / 2 - 14, b.w + 28, b.h + 28, 30, { fill: '#151515' });
    g += S.rect(-b.w / 2 - 8, -b.h / 2 - 8, b.w + 16, b.h + 16, 26, { fill: 'none', stroke: i ? '#3DD3FF' : '#FF5FA8', 'stroke-width': 8, opacity: f(0.7 + 0.3 * Math.sin(t * 3 + i)) });
    g += S.rect(-b.w / 2, -b.h / 2, b.w, b.h, 20, { fill: '#120A26' });
    g += TS(i ? 'MORE BRAINROTS' : 'WATCH NEXT', 0, -b.h / 2 - 34, 42, '#FFFFFF', { 'stroke-width': 8 });
    o += S.g(g, tf(cx, cy, k));
  });
  // the subscribe circle (left empty for YouTube) + label
  const sk = ease.outBack(seg(a, 0.4, 0.8));
  if (sk > 0) {
    let g = S.circle(0, 0, SUB.r + 16, { fill: '#151515' }) + S.circle(0, 0, SUB.r + 9, { fill: 'none', stroke: '#FFE14D', 'stroke-width': 8, opacity: f(0.75 + 0.25 * Math.sin(t * 4)) }) + S.circle(0, 0, SUB.r, { fill: '#120A26' });
    g += S.g(B.button({ x: 0, y: 0, w: 300, h: 76, label: 'SUBSCRIBE', col: '#E8344A', size: 40 }), `translate(0 ${f(SUB.r + 70)})`);
    o += S.g(g, tf(SUB.x, SUB.y, sk));
  }
  // Scatolino waving on his pedestal (right of the circle), Spaghettino in his mug (left)
  const pk = ease.outBack(seg(a, 0.6, 1.0));
  if (pk > 0) {
    o += S.g(B.pedestal(0, 0, 1.1, { n: 1, rarity: 'common', t }) + BR.scatolino({ x: 0, y: -42, s: 2.5, t, pose: 'wave', face: 'joy', turn: -0.2 }), `translate(1330 ${f(985 + 260 * (1 - pk))})`);
    o += S.g(BR.spaghettino({ x: 0, y: 0, s: 1.9, t, pose: 'mug', pop: 0.8 + 0.2 * Math.sin(t * 2), face: 'happy' }), `translate(600 ${f(990 + 260 * (1 - pk))})`);
  }
  // the sock flies across once
  const su = seg(a, 2.2, 4.2);
  if (su > 0 && su < 1) o += BR.calzino({ x: lerp(2100, -300, su), y: 230 + 60 * Math.sin(su * 6), s: 0.55, t, pose: 'fly', face: 'grin', stink: 0.4, shadow: false });
  o += whip(t, CUT.end, 1, 0.12);
  o += tint('#000000', seg(t, BT.fade, END - 0.04));
  return o;
}

// ---------------------------------------------------------------- router
const SHOTS = [
  [CUT.open, shOpen], [CUT.screen, shScreen], [CUT.glow, shGlow], [CUT.dad, shDad], [CUT.dive, shDive], [CUT.relief, shRelief],
  [CUT.pop, shPop], [CUT.mug, shMug], [CUT.deadpan, shDeadpan], [CUT.outro, shOutro], [CUT.whisper, shWhisper], [CUT.end, shEnd],
];
function scene(t) {
  let fn = SHOTS[0][1];
  for (const [t0, g] of SHOTS) if (t >= t0) fn = g;
  return fn(t);
}
function look(t) {
  if (t >= CUT.outro) return { grade: null, vignette: t >= CUT.end ? 0.35 : 0.55 };
  return { grade: 'warm', vignette: 0.8 };
}
const captionY = () => 1010;
const noCaptions = (t) => t >= CUT.end;

module.exports = { scene, look, captionY, noCaptions, CUT, BEATS: BT, BT };
