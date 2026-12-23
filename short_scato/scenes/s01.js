// SHORT · "Nobody Ever Steals The $1 Brainrot… 💔📦" (0 … 67.69), vertical 1080×1920. The "sad lovable character" story of tiny
// Scatolino Gattolino (Common, $1/s) on his wooden crate at the dim end of Chase's glowing base.
// HOOK: the row of glowing pedestals (SECRET dragon, Mythic snail, Legendary fridge-rex) + Scatolino's crate; a gloved thief hand
// hovers over him… and passes him ("NOBODY STEALS HIM…" + a broken heart). The lasers die, two thieves slip in; flashlights sweep
// the row; the beams pass him ("they skip HIM" — smash-zoom, ears droop). NIGHT 1: SNEAK lifts the snail (its glow drains away),
// reads the $1/s tag, snickers "Nah, I'm good." NIGHT 2: BRUTE drops his open sack by the crate; Scatolino hops in himself; the
// sack wiggles; BRUTE peeks in, lifts him out gently ("Wrong box, little guy."), sets him back, pats his head. NIGHT 3: the
// marker "SECRET" scribble + spaghetti dragon cosplay — SNEAK laughs ("Nice try, box!"). MORNING: Chase polishes the dragon's
// plaque, sees the box: "Toss it." — over the gate, into the bin. RAIN: the soggy FREE sign, thieves splash past, "Sca-to-li-
// no..." — footsteps in puddles: the red jacket walks past the dragon's window to the bin and kneels: "Hey, buddy. I didn't come
// for the dragon." "I came for you." — tucked into the jacket. ALERT! A BRAINROT HAS BEEN STOLEN! — the run with his head peeking
// out; Chase: "My DRAGON?!" (it blinks, still there) "...They took the BOX?" (the empty crate). YOUR tiny base: one handmade
// pedestal, fairy lights, SCATOLINO — PRICELESS, a blanket, +$1 coins: "Best deal EVER." "Sca-to-li-YES!" → "Would YOU steal
// him?" (the last frame mirrors the first: Scatolino on a pedestal — now warm and loved).
// Every cut and beat comes from the voice (CUT / BEATS are exported for audio/cues/gen_sc01.js).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const CASTR = require('../rig/cast');
const AC = require('./acting');
const E = require('./s01_env');
const V = K.V;
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, actor } = K;
const { L } = V;
const { tf, pop, fade, mod, twinkle, boing, shakeOf, camPath, whip, flash, zoomLines, raysAt, heart, P3, cam3, BASE, SCA_G } = E;

const FW = 1080, FH = 1920, END = V.DURATION;
const LINE = '#151515';
const has = (k) => !!CASTR.draw[k];

// ================================================================= the voice
const A = Array.from({ length: 16 }, (_, i) => L('01.' + i));
const w0 = (i, word, n = 0) => A[i].word(word, n).t0;
const w1 = (i, word, n = 0) => A[i].word(word, n).t1;

// ================================================================= the cut list (all from the voice)
const C = {};
C.gate = w0(0, 'break') - 0.12;               // the lasers die, two thieves slip in
C.sweep = w0(0, 'and') - 0.12;                // "And every night..." flashlights sweep the row
C.n1 = A[0].b + 0.4;                          // NIGHT 1: SNEAK lifts the snail
C.tag = A[1].a - 0.1;                         // "One dollar a second?" at the crate
C.nah = w0(1, 'nah') - 0.08;                  // "Nah, I'm good." snicker
C.droop1 = A[1].b + 0.05;                     // Scatolino droops
C.n2 = A[2].a - 0.2;                          // NIGHT 2: BRUTE + the open sack
C.jump = w0(2, 'he') - 0.25;                  // he hops in himself
C.peek = A[2].b + 0.3;                        // BRUTE lifts the sack, peeks in
C.wrong = A[3].a - 0.1;                       // "Wrong box, little guy."
C.pat = A[3].b + 0.1;                         // set back + a pat
C.n3 = A[3].b + 1.45;                         // NIGHT 3: SECRET scribble + spaghetti cosplay
C.nice = A[4].a - 0.1;                        // "Nice try, box!"
C.boxHit = w0(4, 'box') - 0.06;               // smash-zoom
C.slump = A[4].b + 0.12;                      // a noodle slides off
C.morn = A[5].a - 0.25;                       // MORNING: Chase polishes the dragon's plaque
C.who = w0(5, 'box') - 0.28;                  // whip to the crate: "...a box here?"
C.toss = w0(5, 'toss') - 0.15;                // "Toss it."
C.fly = A[5].b + 0.05;                        // over the gate into the bin
C.rain = A[6].a - 0.45;                       // RAIN: wide, FREE sign
C.pass = w0(6, 'and') - 0.1;                  // thieves splash past
C.whisper = A[7].a - 0.35;                    // "Sca-to-li-no..."
C.feet = A[7].b + 0.7;                        // footsteps in puddles
C.walkby = A[7].b + 1.45;                     // the red jacket walks past the dragon's window
C.hey = A[8].a - 0.08;                        // "Hey, buddy."
C.dragonW = w0(8, 'i') - 0.1;                 // "I didn't come for the dragon."
C.you = A[9].a - 0.15;                        // "I came for you."
C.tuck = A[9].b + 0.1;                        // into the jacket
C.alarm = A[10].a - 0.1;                      // ALERT!
C.run = w0(10, 'brainrot') - 0.2;             // the siren run
C.dragonQ = A[11].a - 0.12;                   // "My DRAGON?!"
C.blink = w0(11, 'wait') - 0.85;              // the dragon, still there, blinks
C.wait = w0(11, 'wait') - 0.1;                // "...Wait."
C.boxQ = w0(11, 'box') - 0.12;                // "They took the BOX?" smash-zoom on the empty crate
C.home = A[11].b + 1.0;                       // YOUR tiny base
C.deal = A[13].a - 0.2;                       // "One dollar a second?"
C.best = w0(13, 'best') - 0.1;                // "Best deal EVER."
C.yes = A[14].a - 0.15;                       // "Sca-to-li-YES!"
C.end = A[14].b + 0.35;                       // the mirror frame + "Would YOU steal him?"
// beats
const tHop = { a: C.jump + 0.15, b: w0(2, 'bag') + 0.05 };        // crate → into the sack
const tHimself = w0(2, 'himself');
const tIdea = w0(2, 'help') - 0.1;
const tLift = C.wrong + 0.35, tSet = C.pat + 0.05, tPat = C.pat + 0.45;
const tHim = w0(0, 'him');
const tNah = w0(1, 'nah'), tGood = w0(1, 'good');
const tToss = w0(5, 'toss') + 0.05, tBin = C.fly + 0.95;
const tDragonWord = w0(8, 'dragon'), tYouWord = w0(9, 'you');
const tStolen = w0(10, 'stolen'), tAlert = A[10].a;
const tEver = w0(13, 'ever');
const tQ = A[15].a;

// ================================================================= actors
const NV = { volume: false };
function you(t, pose, act = {}) { return actor('you', t, pose, act); }
function chase(t, pose, act = {}) { return actor('chase', t, pose, act); }
// the two thieves (rigs in rig/cast.js + looks_thieves.js; stand-ins if they're ever missing)
function sneak(t, pose, act = {}) {
  if (has('sneak')) return actor('sneak', t, { t, ...pose }, act);
  const auto = V.perform('SNEAK', t, { seed: 3, ...act });
  const p = { shade: true, shadow: true, ...auto, ...pose };
  return CASTR.draw.kid(9, p);
}
function brute(t, pose, act = {}) {
  if (has('brute')) return actor('brute', t, { t, ...pose }, act);
  const auto = V.perform('BRUTE', t, { seed: 5, ...act });
  const p = { shade: true, shadow: true, ...auto, ...pose };
  return CASTR.draw.adult(5, { ...p, s: p.s * 1.25 });
}
// ================================================================= Scatolino helpers
const HOPE = (look = [0, -0.6]) => ({ name: 'happy', eye: { pupil: 1.32, gloss: true, look }, mouth: 'o', blush: 0.95, ears: [-16, 0, -16, 0, 1.14] });
const DROOP = (look = [0, 0.5]) => ({ name: 'sad', eye: { pupil: 1.3, upper: 0.22, tilt: -0.5, look, gloss: true }, brows: 'sad', mouth: 'frown', ears: [52, 0.6], blush: 0.2 });
const SHINE = (look = [0, -0.7]) => ({ name: 'happy', eye: { pupil: 1.38, gloss: true, look }, mouth: 'w', blush: 1, ears: [-10, 0, -10, 0, 1.08] });
function sca(t, o) { return BR.scatolino({ t, ...o }); }
// the little wobble when he's skipped (lean degrees)
const wob = (t, t0, amp = 7) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * 3.2) * Math.sin((t - t0) * 16));

// ================================================================= CHASE'S BASE (3D look-at camera, docs: s01_env)
const KEY = { dragon: 'spaghettone', snail: 'lampadina', fridge: 'frigorifero' };
// o: { mode, peds: { dragon:{...}, ...}, crate: { empty, tag }, sca: (pTop, C) => svg | false, actors: [{ X, Z, draw: (p) => svg }],
//      wall: {...}, ui: (C, info) => svg, dim }
function baseFrame(t, c, o = {}) {
  const mode = o.mode || 'night';
  const night = mode === 'night';
  const C = cam3(c);
  let g = E.skyBase(t, C, mode) + E.floorBase(t, C, mode) + E.backFence(t, C, mode) + (o.wall === false ? '' : E.sideWall(t, C, mode, o.wall || {}));
  const items = [];
  const info = {};
  for (const slot of ['dragon', 'snail', 'fridge']) {
    const po = (o.peds || {})[slot] || {};
    if (po.hide) continue;
    const it = E.pedItem(t, C, KEY[slot], BASE[slot], { mode, ...po });
    if (it) { items.push(it); info[slot] = it; }
  }
  // the crate + Scatolino
  const cb = P3(C, BASE.crate.X, 0, 0);
  if (cb) {
    const co = o.crate || {};
    let cg = '';
    if (night && !co.lit) cg += E.groundEll(C, BASE.crate.X, 0, 260, { fill: '#05081E', opacity: 0.35 });
    cg += E.crate(cb.x, cb.y, cb.s, { t, tag: co.tag, tagSwing: co.tagSwing || 0 });
    const pTop = P3(C, BASE.crate.X, E.CRATE_TOP, 0);
    info.crate = { bot: cb, top: pTop };
    if (o.sca !== false && pTop) cg += o.sca ? o.sca(pTop, C) : sca(t, { x: pTop.x, y: pTop.y, s: SCA_G * pTop.s, pose: 'stand', face: 'neutral' });
    if (co.after) cg += co.after(pTop, cb);
    items.push({ z: cb.rz, svg: cg });
  }
  for (const a of o.actors || []) {
    const p = P3(C, a.X, a.Y || 0, a.Z);
    if (!p) continue;
    items.push({ z: p.rz + (a.dz || 0), svg: a.draw(p, C) });
  }
  items.sort((a, b) => b.z - a.z);
  g += items.map((x) => x.svg).join('');
  // money: every lit creature earns on its rhythm (counter above its head)
  if (o.money !== false) for (const slot of ['dragon', 'snail', 'fridge']) {
    const it = info[slot], po = (o.peds || {})[slot] || {};
    if (!it || !it.head || po.money === false || !it.top) continue;
    const P0 = BASE[slot];
    const s_ = clamp(it.top.s * 1.9, 0.38, 1.25);
    if (it.head.x < -300 || it.head.x > FW + 300) continue;
    g += B.earner({ x: it.head.x, y: it.head.y - 50 * s_, t, perSec: P0.perSec, t0: 0.2 + hash(P0.X) * 0.6, period: 1, s: s_, rarity: P0.rarity, k: po.moneyK ?? 1, pops: po.pops !== false });
  }
  if (o.ui) g += o.ui(C, info);
  return { svg: g, C, info };
}
// Scatolino's own $1/s counter (grey, Common) above him: pops a single +$1 every second
function scaEarner(t, x, y, s, o = {}) {
  return B.earner({ x, y, t, perSec: 1, t0: 0.4, period: 1, s, rarity: 'common', k: o.k ?? 1, pops: o.pops !== false, r: 20 });
}

// ================================================================= HOOK (0 … C.gate): the hand passes him
const HOOKCAM = (t) => camPath(t, [[0, { tx: 1700, ty: 0, tz: 0, d: 700, az: -64, h: 450, F: 1400, fy: 0.79, ox: 120 }], [C.gate, { tx: 1700, ty: 0, tz: 0, d: 640, az: -62, h: 440, F: 1400, fy: 0.79, ox: 110 }]], ease.out);
function shotHook(t) {
  const c = HOOKCAM(t);
  // the hand: hovers over him (0 … 0.8), then glides away up-left over the glowing ones and out
  const pass = seg(t, 0.8, 1.95);
  const skipped = t > 1.1;
  const R0 = baseFrame(t, c, {
    wall: false,
    sca: (p) => {
      const look = t < 0.85 ? [0.15, -1] : [lerp(0.15, -1, seg(t, 0.85, 1.45)), lerp(-1, -0.6, seg(t, 0.85, 1.45))];
      const face = skipped ? DROOP([-0.7, -0.2]) : HOPE(look);
      const hop = t < 0.8 ? Math.abs(Math.sin(t * 10)) * 14 * p.s : 0;
      let g = sca(t, { x: p.x, y: p.y - hop, s: SCA_G * p.s, pose: 'stand', face, look, lean: wob(t, 1.25, 8), turn: -0.25 });
      if (!skipped) g += twinkle([[p.x - 80 * p.s, p.y - 200 * p.s, 11 * (0.6 + 0.4 * Math.sin(t * 12))], [p.x + 90 * p.s, p.y - 170 * p.s, 9 * (0.6 + 0.4 * Math.sin(t * 9 + 1))]], '#FFF6C8');
      return g;
    },
  });
  let o = R0.svg;
  const ct = R0.info.crate && R0.info.crate.top;
  if (ct) o += scaEarner(t, ct.x, ct.y - 250 * ct.s, clamp(ct.s * 1.15, 0.5, 1.2));
  // the glove (screen space): in from the right, hovers over him … then sweeps up-left to grab at the fridge → out
  const hx = ct ? ct.x + 10 : 760, hy = ct ? ct.y - 300 * ct.s : 640;
  const e = ease.inOut(pass);
  const fr = R0.info.fridge && R0.info.fridge.head ? R0.info.fridge.head : { x: 260, y: 300 };
  const gx0 = lerp(980, hx, ease.out(seg(t, 0, 0.5))), gy0 = hy + Math.sin(t * 5) * 10;
  const gx = lerp(gx0, fr.x - 40, e), gy = lerp(gy0, fr.y + 120, e) - Math.sin(e * Math.PI) * 160;
  const shX = lerp(1500, 1300, e), shY = lerp(-600, -900, e);
  o += E.glove(gx, gy, 1.0, E.gloveAng(gx, gy, shX, shY) + Math.sin(t * 4) * 3, 0.3 * Math.sin(t * 6) ** 2 + 0.6 * seg(t, 1.6, 1.9));
  return o;
}
// the hook's title: "NOBODY STEALS HIM…" + a drawn broken heart
function hookTitle(t) {
  const out = seg(t, 2.35, 2.65);
  if (out >= 1) return '';
  const k = 1;
  const settle = 1 + 0.05 * Math.sin(seg(t, 0, 0.5) * Math.PI);
  let g = S.rect(-420, -120, 840, 250, 60, { fill: '#0B0E2A', opacity: 0.6 });
  g += S.g(B.chunky('NOBODY', 0, 0, 100, '#FFFFFF'), tf(-80, -22, 1, -3));
  g += S.g(B.chunky('STEALS HIM…', 0, 0, 100, 'url(#bkTxtPink)'), tf(-20, 82, 1, -3));
  g += E.brokenHeart(300, -30, 62, seg(t, 0.95, 1.25), 10 + 6 * Math.sin(t * 3));
  return S.g(g, tf(540, 175, 0.9 * k * settle), out > 0 ? { opacity: f(1 - out) } : {});
}
// ================================================================= the break-in (C.gate … C.sweep)
const POS = { crate: { X: BASE.crate.X, Z: 0 }, fridge: { X: BASE.fridge.X, Z: BASE.fridge.Z }, snail: { X: BASE.snail.X, Z: BASE.snail.Z }, dragon: { X: BASE.dragon.X, Z: BASE.dragon.Z } };
function shotGate(t) {
  const c = camPath(t, [[C.gate, { tx: 2500, ty: 520, tz: -280, d: 1800, az: 64, h: 520, F: 1150, fy: 0.5 }], [C.sweep, { tx: 2350, ty: 520, tz: -280, d: 1650, az: 60, h: 500, F: 1150, fy: 0.5 }]], ease.out);
  const tb = w0(0, 'break');
  const gl = seg(t, tb, tb + 0.35);
  const lasers = 1 - seg(t, tb + 0.3, tb + 0.45);
  const tin = w0(0, 'into') - 0.35;
  const walkIn = (t0, x0, x1, dur) => lerp(x0, x1, seg(t, t0, t0 + dur));
  const snX = walkIn(tin, 3250, 2050, 1.7), brX = walkIn(tin + 0.4, 3450, 2450, 1.6);
  const R0 = baseFrame(t, c, {
    wall: { glitch: gl, lasers, lockState: t > tb + 0.3 ? 'open' : 'locked', lockValue: t > tb + 0.3 ? 0 : 42 },
    actors: [
      { X: snX, Z: -440, draw: (p) => sneak(t, { x: p.x, y: p.y, s: p.s, ...CASTR.sneakWalk((t - tin) * 6.5), face: 'sneaky', flashlight: 1, beamLen: 900 }, { arms: false }) },
      { X: brX, Z: -120, draw: (p) => brute(t, { x: p.x, y: p.y, s: p.s, view: 'side', ...AC.walk((t - tin - 0.4) * 5.2, 0.55), face: 'sneaky', sack: 'shoulder' }, { arms: false }) },
    ],
    sca: (p) => sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: 'stand', face: t > tin + 0.5 ? HOPE([0.9, -0.2]) : 'neutral', look: [0.9, -0.2], turn: 0.3 }),
  });
  let o = R0.svg;
  // sparks off the emitters as the lasers die
  if (gl > 0 && gl < 1) for (const Y of [150, 420]) { const p = P3(R0.C, BASE.wallX, Y, BASE.gate[0]); if (p) o += twinkle([[p.x + 20, p.y - 30, 28 * Math.sin(gl * Math.PI)], [p.x - 26, p.y + 40, 18 * Math.sin(gl * Math.PI)]], '#FFE14D'); }
  return o;
}

// ================================================================= "And every night... they skip HIM." (C.sweep … C.n1)
function shotSweep(t) {
  const smash = t >= tHim - 0.04;
  const tSkip = w0(0, 'skip');
  const c = smash
    ? camPath(t, [[tHim - 0.04, { tx: POS.crate.X, ty: 240, tz: 0, d: 400, az: -20, h: 360, F: 1000, fy: 0.4 }], [C.n1, { tx: POS.crate.X, ty: 240, tz: 0, d: 360, az: -20, h: 350, F: 1000, fy: 0.4 }]], ease.out)
    : camPath(t, [
      [C.sweep, { tx: POS.dragon.X + 200, ty: 750, tz: POS.dragon.Z, d: 3300, az: -22, h: 950, F: 1150, fy: 0.5 }],
      [C.sweep + 0.9, { tx: POS.snail.X + 100, ty: 520, tz: POS.snail.Z, d: 2600, az: -28, h: 820, F: 1150, fy: 0.52 }],
      [tSkip - 0.25, { tx: POS.fridge.X + 300, ty: 380, tz: 0, d: 2100, az: -32, h: 680, F: 1150, fy: 0.54 }],
      [tHim - 0.04, { tx: POS.crate.X - 60, ty: 300, tz: 0, d: 1350, az: -30, h: 520, F: 1150, fy: 0.55 }],
    ], ease.inOut);
  if (smash) { const sh = shakeOf(t, [[tHim, 0.3, 10]]); c.ox = sh.sx; }
  const lit = bump(t, tSkip - 0.3, tSkip + 0.3);
  const R0 = baseFrame(t, c, {
    crate: { lit: lit > 0.3 },
    sca: (p) => {
      const face = t < tSkip - 0.35 ? 'neutral' : t < tHim ? HOPE([0, -0.5]) : DROOP([0.2, 0.45]);
      return sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: 'stand', face, lean: wob(t, tHim, 9), turn: -0.2, ...(smash ? NV : {}) });
    },
  });
  let o = R0.svg;
  const ct = R0.info.crate && R0.info.crate.top;
  if (!smash) {
    // two flashlight beams from the thieves (off-frame, bottom): they linger on the glowing ones, flick over the crate, move on
    const targets = ['dragon', 'snail', 'fridge'].map((k) => R0.info[k] && R0.info[k].top).filter(Boolean);
    for (let i = 0; i < 2; i++) {
      const bx = 160 + i * 760, by = FH + 60;
      const tg = targets.length ? targets[Math.min(targets.length - 1, Math.floor(mod(t * 0.9 + i * 0.5, 1) * targets.length))] : { x: 540, y: 800 };
      let ang = Math.atan2(tg.y - 200 - by, tg.x - bx) * 180 / Math.PI + Math.sin(t * (2.1 + i)) * 6;
      if (ct && lit > 0) ang = lerp(ang, Math.atan2(ct.y - 80 - by, ct.x - bx) * 180 / Math.PI, lit * (i ? 1 : 0.7));
      if (t > tSkip + 0.3) ang += (t - tSkip - 0.3) * -160 * (i ? 1 : 0.6);
      o += E.beam(bx, by, ang, 2200, 8, 0.15);
    }
    if (ct && lit > 0) o += E.glowBlob(ct.x, ct.y - 80 * ct.s, 190 * ct.s, 190 * ct.s, '#FFF6C8', 0.32 * lit);
  } else o += S.rect(0, 0, FW, FH, 0, { fill: '#050820', opacity: 0.22 });
  o += flash(t, tHim - 0.04, 0.12, 0.6);
  return o;
}

// ================================================================= NIGHT 1
// the snail in SNEAK's arms (his body space: x, y = its bottom-centre, s = body scale)
const SNAIL_HUG = (t, k = 1) => (x, y, s) => BR.lampadina({ x: x + 20 * s, y: y + 30 * s, s: 0.16 * s, t, glow: 0.85 * k, face: 'surprised', shadow: false });
const SN_GRAB = { X: POS.snail.X + 420, Z: POS.snail.Z - 520 };
function shotGrab(t) {
  const c = camPath(t, [[C.n1, { tx: POS.snail.X + 280, ty: 520, tz: POS.snail.Z - 380, d: 1550, az: -18, h: 680, F: 1050, fy: 0.55 }], [C.tag, { tx: POS.snail.X + 320, ty: 500, tz: POS.snail.Z - 380, d: 1350, az: -20, h: 660, F: 1050, fy: 0.55 }]], ease.out);
  const tGrab = C.n1 + 0.45;
  const reach = seg(t, C.n1, tGrab);
  const got = t >= tGrab;
  const drain = seg(t, tGrab, tGrab + 0.5);
  const R0 = baseFrame(t, c, {
    peds: { snail: { glow: 1 - drain, drawCreature: !got, money: !got } },
    actors: [{ X: SN_GRAB.X, Z: SN_GRAB.Z, draw: (p) => sneak(t, got
      ? { x: p.x, y: p.y, s: p.s, turn: 0.35, face: 'smug', carry: SNAIL_HUG(t), ...boing(t, tGrab, 0.1) }
      : { x: p.x, y: p.y, s: p.s, turn: -0.5, armL: lerp(20, 160, reach), armR: lerp(20, 150, reach), bendL: 0, bendR: 0, face: 'sneaky', tiptoe: reach }, { arms: false }) }],
  });
  let o = R0.svg;
  // the game "pick-up" poof
  if (got && t < tGrab + 0.45) {
    const sp = R0.info.snail && R0.info.snail.top;
    if (sp) { const u = (t - tGrab) / 0.45; o += S.circle(sp.x, sp.y - 200 * sp.s, 60 + 260 * ease.out(u), { fill: 'none', stroke: '#FFF6C8', 'stroke-width': f(18 * (1 - u)), opacity: f(1 - u) }) + twinkle([[sp.x - 120, sp.y - 300 * sp.s, 26 * (1 - u)], [sp.x + 110, sp.y - 360 * sp.s, 22 * (1 - u)], [sp.x, sp.y - 120, 18 * (1 - u)]], '#FFE14D'); }
  }
  if (got) { const sp = R0.info.snail && R0.info.snail.top; if (sp) o += B.cashPop({ x: sp.x + 60, y: sp.y - 900 * sp.s, age: t - tGrab, text: 'YOINK!', size: 80, col: '#FFFFFF', life: 1.0 }); }
  o += E.nightPlaque('NIGHT 1', pop(t, C.n1, 0.3), t);
  return o;
}
// at the crate: "One dollar a second?" ... "Nah, I'm good."
const SN_TAG = { X: POS.crate.X - 470, Z: -160 };
function snTagPose(t, p, o = {}) {
  return { x: p.x, y: p.y, s: p.s, turn: 0.55, lean: o.lean ?? 6, face: o.face, carry: SNAIL_HUG(t), carryHold: 'arm', flashlight: o.torch ?? 0.0, ...(o.extra || {}) };
}
function shotTag(t) {
  const c = camPath(t, [[C.tag, { tx: POS.crate.X - 230, ty: 380, tz: -40, d: 900, az: -6, h: 480, F: 1050, fy: 0.56 }], [C.nah, { tx: POS.crate.X - 210, ty: 350, tz: -40, d: 800, az: -8, h: 450, F: 1050, fy: 0.56 }]], ease.inOut);
  const lean = 6 + 12 * seg(t, C.tag + 0.1, C.tag + 0.5);
  let torchAt = null;
  const R0 = baseFrame(t, c, {
    crate: { lit: true, tagSwing: 6 * Math.sin(t * 7) * seg(t, C.tag, C.tag + 0.4) },
    actors: [{ X: SN_TAG.X, Z: SN_TAG.Z, draw: (p) => {
      const pose = snTagPose(t, p, { lean, face: { name: 'happy', eyes: { look: [0.9, 0.7] } }, torch: 0.02, extra: { armL: 50, bendL: 20 } });
      try { const a = CASTR.anchor('sneak', pose, 'torch'); torchAt = Array.isArray(a) ? { x: a[0], y: a[1] } : a; } catch (e) { torchAt = null; }
      return sneak(t, pose, { arms: false });
    } }],
    sca: (p) => {
      const tSec = w0(1, 'second');
      return sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: t > tSec ? 'hop' : 'stand', hop: t > tSec ? mod((t - tSec) * 1.5, 1) : 0, face: SHINE([-0.8, -0.5]), turn: -0.45 });
    },
  });
  let o = R0.svg;
  const ct = R0.info.crate.top, cb = R0.info.crate.bot;
  // the flashlight beam on the tag
  if (torchAt && cb) { const tx = cb.x - 50 * cb.s, ty = cb.y - 40 * cb.s; o += E.beam(torchAt.x, torchAt.y, Math.atan2(ty - torchAt.y, tx - torchAt.x) * 180 / Math.PI, Math.hypot(tx - torchAt.x, ty - torchAt.y) + 160, 7, 0.24); }
  if (ct) o += twinkle([[ct.x - 130 * ct.s, ct.y - 210 * ct.s, 12 * Math.abs(Math.sin(t * 8))], [ct.x + 120 * ct.s, ct.y - 240 * ct.s, 10 * Math.abs(Math.sin(t * 7 + 1))]], '#FFF6C8');
  o += E.nightPlaque('NIGHT 1', 1, t);
  return o;
}
function shotNah(t) {
  const c = camPath(t, [[C.nah, { tx: SN_TAG.X + 20, ty: 680, tz: SN_TAG.Z, d: 720, az: -10, h: 720, F: 1050, fy: 0.45 }], [C.droop1, { tx: SN_TAG.X, ty: 680, tz: SN_TAG.Z, d: 660, az: -12, h: 720, F: 1050, fy: 0.45 }]], ease.out);
  const sh = shakeOf(t, [[C.nah + 0.02, 0.25, 12]]);
  c.ox = sh.sx;
  const leave = seg(t, tGood + 0.15, C.droop1 + 0.2);
  const R0 = baseFrame(t, c, {
    actors: [{ X: SN_TAG.X - leave * 400, Z: SN_TAG.Z, draw: (p) => sneak(t, snTagPose(t, p, { lean: 3, face: { name: t > tNah + 0.25 ? 'joy' : 'smug' }, extra: { ...NV, turn: lerp(0.4, -0.5, leave), ...boing(t, tNah, 0.06, 1.2) } }), { energy: 1.3, arms: false }) }],
  });
  let o = R0.svg;
  o += zoomLines(540, 700, 1 - seg(t, C.nah, C.nah + 0.4), t, '#FFFFFF', 20, 440);
  if (t > tNah + 0.25) o += S.g(B.chunky('heh heh', 0, 0, 70, '#FFFFFF'), tf(790, 360, pop(t, tNah + 0.25, 0.25), 8));
  o += flash(t, C.nah, 0.1, 0.55);
  o += E.nightPlaque('NIGHT 1', 1, t);
  return o;
}
function shotDroop(t, t0, t1, o_ = {}) {
  const c = camPath(t, [[t0, { tx: POS.crate.X, ty: 245, tz: 0, d: 420, az: -14, h: 360, F: 1000, fy: 0.5 }], [t1, { tx: POS.crate.X, ty: 240, tz: 0, d: 380, az: -16, h: 350, F: 1000, fy: 0.5 }]], ease.out);
  const R0 = baseFrame(t, c, {
    sca: (p) => sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: 'stand', face: DROOP([0.5, 0.4]), lean: wob(t, t0 + 0.15, 9), turn: -0.25, ...NV, ...(o_.sca || {}) }) + (o_.after ? o_.after(p) : ''),
  });
  return R0.svg + S.rect(0, 0, FW, FH, 0, { fill: '#050820', opacity: 0.22 });
}

// ================================================================= NIGHT 2: the sack
const BRP = { X: POS.crate.X - 470, Z: -60 };
const SACK_OCC = (t, o = {}) => (x, y, s) => sca(t, { x: x + Math.sin(t * 23) * 5 * (o.wig || 0), y: y + (o.dy ?? 70) * s, s: SCA_G * s, pose: 'stand', face: o.face || { name: 'joy', ears: [-14, 0, -14, 0, 1.12] }, turn: 0, shadow: false, ...(o.extra || {}) });
function brSackPose(p, o = {}) {
  return { x: p.x, y: p.y, s: p.s, turn: -0.35, sack: 'open', face: o.face || { name: 'sneaky', eyes: { look: [-1, -0.6] } }, wiggle: o.wiggle || 0, occupant: o.occupant, ...(o.extra || {}) };
}
function shotSack(t) {
  const c = camPath(t, [[C.n2, { tx: POS.crate.X - 220, ty: 480, tz: -40, d: 1700, az: -12, h: 640, F: 1050, fy: 0.55 }], [C.jump, { tx: POS.crate.X - 200, ty: 440, tz: -40, d: 1450, az: -14, h: 600, F: 1050, fy: 0.55 }]], ease.out);
  const walkU = seg(t, C.n2, C.n2 + 1.4);
  const bX = lerp(BASE.wallX + 500, BRP.X, walkU);
  const R0 = baseFrame(t, c, {
    actors: [{ X: bX, Z: BRP.Z, draw: (p) => (walkU < 1
      ? brute(t, { x: p.x, y: p.y, s: p.s, view: 'side', ...AC.walk((t - C.n2) * 5.2, 0.55), face: 'sneaky', sack: 'open' }, { arms: false })
      : brute(t, brSackPose(p, { extra: { headRot: -6 + 3 * Math.sin(t * 2) } }), { arms: false })) }],
    sca: (p) => {
      const ideaK = seg(t, tIdea, tIdea + 0.3);
      const face = ideaK > 0 ? { name: 'determined', fx: ['exclaim'], ears: [-14, 0, -14, 0, 1.12], eye: { look: [-0.9, 0.3] } } : HOPE([-0.8, -0.2]);
      return sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: 'stand', face, turn: -0.5, ...boing(t, tIdea, 0.15) });
    },
  });
  let o = R0.svg;
  // a little thought: the sack → a lightbulb of an idea
  if (t > tIdea) { const ct = R0.info.crate.top; if (ct) o += S.g(BR.lampadina({ x: 0, y: 0, s: 0.05, t, glow: 1, shadow: false, pose: 'card' }), tf(ct.x + 10, ct.y - 260 * ct.s, pop(t, tIdea, 0.3))); }
  o += E.nightPlaque('NIGHT 2', pop(t, C.n2, 0.3), t);
  return o;
}
function shotJump(t) {
  const c = camPath(t, [[C.jump, { tx: POS.crate.X - 230, ty: 420, tz: -40, d: 1250, az: -10, h: 560, F: 1050, fy: 0.56 }], [C.peek, { tx: POS.crate.X - 260, ty: 420, tz: -40, d: 1100, az: -12, h: 540, F: 1050, fy: 0.56 }]], ease.inOut);
  const u = seg(t, tHop.a, tHop.b);
  const inSack = t >= tHop.b;
  const wig = inSack ? 0.3 + 0.7 * bump(t, tHimself - 0.15, tHimself + 0.9) : 0;
  const peek = inSack ? seg(t, tHimself, tHimself + 0.25) : 0;
  const Cc = cam3(c), pB = P3(Cc, BRP.X, 0, BRP.Z);
  const bPose = brSackPose(pB, { wiggle: wig, occupant: inSack ? SACK_OCC(t, { wig, dy: lerp(170, 60, peek) }) : null, extra: { headRot: -6 + 3 * Math.sin(t * 2), ...NV } });
  let mouth = null;
  try { const a = CASTR.anchor('brute', bPose, 'sackMouth'); mouth = Array.isArray(a) ? { x: a[0], y: a[1] } : a; } catch (e) { mouth = null; }
  const R0 = baseFrame(t, c, {
    actors: [{ X: BRP.X, Z: BRP.Z, draw: () => brute(t, bPose, { arms: false }) }],
    crate: { after: (pTop) => {
      if (u <= 0 || inSack || !mouth) return '';
      const x = lerp(pTop.x, mouth.x, ease.inOut(u)), y = lerp(pTop.y, mouth.y + 30, ease.in(u)) - Math.sin(u * Math.PI) * 320 * pTop.s;
      return '';
    } },
    sca: (p) => (u > 0 ? '' : sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: 'hop', hop: seg(t, C.jump, tHop.a) * 0.2, face: { name: 'determined', ears: [-14, 0, -14, 0, 1.12] }, turn: -0.6 })),
  });
  let o = R0.svg;
  // the hop (drawn over everything: he arcs from the crate into the sack's mouth)
  const ct = R0.info.crate.top;
  if (u > 0 && !inSack && mouth && ct) {
    const x = lerp(ct.x, mouth.x, ease.inOut(u)), y = lerp(ct.y, mouth.y + 40, ease.in(u)) - Math.sin(u * Math.PI) * 340 * ct.s;
    o += sca(t, { x, y, s: SCA_G * ct.s, pose: 'hop', hop: 0.3 + 0.45 * u, face: { name: 'excited' }, turn: -0.6, lean: -25 * u, shadow: false });
  }
  if (inSack && t - tHop.b < 0.4 && mouth) { const k = 1 - (t - tHop.b) / 0.4; o += twinkle([[mouth.x - 70, mouth.y - 40, 20 * k], [mouth.x + 80, mouth.y - 20, 16 * k]], '#FFF6C8'); }
  if (t > tHimself - 0.05 && t < tHimself + 0.8 && mouth) o += S.g(K.T('wiggle', 0, 0, 50, '#FFFFFF', E.stroked(9)) + K.T('wiggle', 40, 54, 44, '#FFFFFF', E.stroked(8)), tf(mouth.x - 250, mouth.y + 120, pop(t, tHimself - 0.05, 0.25), -12));
  o += E.nightPlaque('NIGHT 2', 1, t);
  return o;
}
// BRUTE feels it, peeks in (C.peek … C.wrong), lifts him out (C.wrong … C.pat)
function shotPeek(t) {
  const out = t >= C.wrong;
  const c = out
    ? camPath(t, [[C.wrong, { tx: BRP.X - 40, ty: 780, tz: BRP.Z, d: 1050, az: -14, h: 820, F: 1050, fy: 0.45 }], [C.pat, { tx: BRP.X - 30, ty: 780, tz: BRP.Z, d: 960, az: -16, h: 820, F: 1050, fy: 0.45 }]], ease.inOut)
    : camPath(t, [[C.peek, { tx: BRP.X + 60, ty: 760, tz: BRP.Z, d: 1350, az: -8, h: 800, F: 1050, fy: 0.47 }], [C.wrong, { tx: BRP.X + 80, ty: 800, tz: BRP.Z, d: 1150, az: -10, h: 820, F: 1050, fy: 0.46 }]], ease.inOut);
  const peekK = seg(t, C.peek + 0.25, C.peek + 0.7);
  const pull = ease.inOut(seg(t, tLift, tLift + 0.8));
  const occFace = { name: 'happy', eye: { pupil: 1.35, gloss: true, look: [0.1, -1] }, mouth: 'o', blush: 1, ears: [-14, 0, -14, 0, 1.12] };
  let handR = null, bs = 1;
  const R0 = baseFrame(t, c, {
    peds: { fridge: { money: false } },
    sca: false,
    actors: [{ X: BRP.X, Z: BRP.Z, draw: (p) => {
      bs = p.s;
      let pose;
      if (!out) pose = brSackPose(p, { wiggle: 0.5 * (1 - peekK), occupant: SACK_OCC(t, { dy: lerp(60, 30, peekK), face: occFace, wig: 0.5 * (1 - peekK) }), face: { name: peekK > 0.5 ? 'confused' : 'shocked', eyes: { look: [0.2, 1] } }, extra: { turn: -0.1, lean: 8 * peekK, headY: 30 * peekK, ...NV } });
      else {
        // the sack drops to his left hand; the right mitt lifts him out, gently
        pose = { x: p.x, y: p.y, s: p.s, turn: 0.1, sack: 'held', armL: lerp(20, 120, pull), bendL: lerp(-40, -160, pull), face: { name: 'happy', eyes: { look: [-0.7, 0.5] } }, ...NV };
      }
      if (out) { try { const a = CASTR.anchor('brute', pose, 'handL'); handR = Array.isArray(a) ? { x: a[0], y: a[1] } : a; } catch (e) { handR = null; } }
      return brute(t, pose, { arms: false, energy: 0.5 });
    } }],
  });
  let o = R0.svg;
  if (out && handR) {
    const sc_ = SCA_G * bs;
    o += sca(t, { x: handR.x + 6, y: handR.y + 150 * sc_, s: sc_, pose: 'held', face: t < A[3].b - 0.2 ? occFace : DROOP([-0.4, -0.7]), turn: 0.1, shadow: false, lean: 4 * Math.sin(t * 3) });
    o += S.ellipse(handR.x, handR.y + 10, 38, 30, ol('#2A2A30', 6));
  }
  if (!out && peekK > 0) o += S.g(K.T('?', 0, 0, 120, '#FFFFFF', E.stroked(15)), tf(720, 420, pop(t, C.peek + 0.5, 0.3), 10));
  o += E.nightPlaque('NIGHT 2', 1, t);
  if (out) o += flash(t, C.wrong, 0.1, 0.4);
  return o;
}
function shotPat(t) {
  const c = camPath(t, [[C.pat, { tx: POS.crate.X - 170, ty: 520, tz: 0, d: 1350, az: -8, h: 620, F: 1050, fy: 0.55 }], [C.n3, { tx: POS.crate.X - 150, ty: 500, tz: 0, d: 1250, az: -10, h: 600, F: 1050, fy: 0.55 }]], ease.inOut);
  const set = seg(t, C.pat, tSet + 0.25);
  const patK = t > tPat ? Math.max(0, Math.sin((t - tPat) * 11)) * (1 - seg(t, tPat + 0.5, tPat + 0.6)) : 0;
  const leave = seg(t, tPat + 0.62, C.n3 + 0.35);
  let hand = null;
  const Cc = cam3(c), pB = P3(Cc, POS.crate.X - 370 - leave * 1000, 0, 0);
  const bPose = leave > 0
    ? { x: pB.x, y: pB.y, s: pB.s, view: 'side', ...AC.walk((t - tPat - 1.0) * 5, 0.55), face: { name: 'happy' }, sack: 'shoulder', ...NV }
    : { x: pB.x, y: pB.y, s: pB.s, view: 'side', flip: true, sack: false, ...NV, lean: -26 * ease.out(Math.min(1, set * 1.5)), bodyY: 40 + 90 * ease.out(set), armL: 64 - 8 * patK, bendL: 34, armR: 10, face: { name: 'happy', eyes: { look: [1, 0.5] } } };
  if (leave <= 0) { try { const a = CASTR.anchor('brute', bPose, 'handL'); hand = Array.isArray(a) ? { x: a[0], y: a[1] } : a; } catch (e) { hand = null; } }
  const R0 = baseFrame(t, c, {
    actors: [{ X: POS.crate.X - 370 - leave * 1000, Z: 0, dz: -5, draw: () => brute(t, bPose, { arms: false }) }],
    sca: (p) => {
      const face = t > tPat - 0.05 && t < tPat + 0.6 ? { name: 'squish', ears: [40, 0.5] } : t > tPat + 0.6 ? DROOP([-0.8, 0]) : DROOP([-0.6, -0.4]);
      const sy = set < 1 && hand ? lerp(hand.y + 150 * p.s * SCA_G * 0.8 - p.y, 0, ease.inOut(set)) : 0;
      const sx = set < 1 && hand ? lerp(hand.x - p.x, 0, ease.inOut(set)) : 0;
      return sca(t, { x: p.x + sx, y: p.y + sy, s: SCA_G * p.s, pose: set < 1 ? 'held' : 'stand', face, turn: -0.3, lean: wob(t, tPat + 0.62, 6), ...(t > tPat && t < tPat + 0.6 ? boing(t, tPat, 0.14, 0.6) : {}) });
    },
  });
  let o = R0.svg;
  if (t > tPat && t < tPat + 0.7) { const ct = R0.info.crate.top; if (ct) o += S.g(K.T('pat', 0, 0, 50, '#FFFFFF', E.stroked(9)) + K.T('pat', 64, -56, 42, '#FFFFFF', E.stroked(8)), tf(ct.x + 140, ct.y - 300 * ct.s, pop(t, tPat, 0.2), 10)); }
  o += E.nightPlaque('NIGHT 2', 1, t);
  return o;
}

// ================================================================= NIGHT 3: the SECRET cosplay
function cosplay(t, p, s, slip = 0, write = 1) { return S.g(E.secretScribble(write) + E.spaghettiWrap(t, 1, slip), tf(p.x, p.y, s)); }
function shotCosplay(t) {
  const c = camPath(t, [[C.n3, { tx: POS.crate.X, ty: 270, tz: 0, d: 600, az: -14, h: 400, F: 1000, fy: 0.52 }], [C.nice, { tx: POS.crate.X, ty: 265, tz: 0, d: 560, az: -12, h: 390, F: 1000, fy: 0.52 }]], ease.out);
  const write = seg(t, C.n3 - 0.2, C.n3 + 0.55);
  const R0 = baseFrame(t, c, {
    crate: { lit: true },
    sca: (p) => {
      const s = SCA_G * p.s;
      let g = sca(t, { x: p.x, y: p.y, s, pose: write < 1 ? 'stand' : 'wave', face: write < 1 ? { name: 'determined', eye: { look: [0, 0.8] } } : 'proud', turn: -0.05, ...NV });
      g += cosplay(t, p, s, 0, write);
      if (write < 1) g += E.marker(p.x + lerp(-40, 60, write) * s, p.y - 30 * s + Math.sin(t * 40) * 4, s * 0.55, -10);
      return g;
    },
  });
  let o = R0.svg;
  const ct = R0.info.crate.top;
  if (ct && write >= 1) {
    o += twinkle([[ct.x - 230, ct.y - 300, 24 * Math.abs(Math.sin(t * 6))], [ct.x + 230, ct.y - 260, 18 * Math.abs(Math.sin(t * 5 + 1))], [ct.x + 170, ct.y - 420, 13 * Math.abs(Math.sin(t * 7 + 2))]], '#FFE14D');
    o += S.g(B.jelly(-150, -44, 300, 88, 34, '#151515', { lip: 8, line: 6, shadow: false }) + B.chunky('SECRET', 0, 26, 64, B.rarCol('secret', t)), tf(ct.x, ct.y - 520, pop(t, C.n3 + 0.55, 0.3), -6));
  }
  o += E.nightPlaque('NIGHT 3', pop(t, C.n3, 0.3), t);
  return o;
}
function shotNice(t) {
  const smash = t >= C.boxHit;
  const SNX = POS.crate.X - 470, SNZ = -260;
  const c = smash
    ? camPath(t, [[C.boxHit, { tx: SNX + 40, ty: 700, tz: SNZ, d: 700, az: -10, h: 720, F: 1050, fy: 0.44 }], [C.slump, { tx: SNX + 40, ty: 700, tz: SNZ, d: 640, az: -10, h: 720, F: 1050, fy: 0.44 }]], ease.out)
    : camPath(t, [[C.nice, { tx: POS.crate.X - 240, ty: 460, tz: -100, d: 1500, az: -12, h: 600, F: 1050, fy: 0.55 }], [C.boxHit, { tx: POS.crate.X - 260, ty: 460, tz: -100, d: 1350, az: -12, h: 600, F: 1050, fy: 0.55 }]], ease.inOut);
  if (smash) { const sh = shakeOf(t, [[C.boxHit + 0.02, 0.3, 12]]); c.ox = sh.sx; }
  // SNEAK runs in from the left (loot bag), skids, points, laughs, then runs on to the gate
  const runIn = seg(t, C.nice - 0.25, C.nice + 0.5);
  const runOut = seg(t, C.slump - 0.15, C.slump + 0.6);
  const X = lerp(SNX - 1500, SNX, ease.out(runIn)) + runOut * 1800;
  const R0 = baseFrame(t, c, {
    crate: { lit: true },
    actors: [{ X, Z: SNZ, draw: (p) => {
      const running = runIn < 1 || runOut > 0;
      const pose = running ? { x: p.x, y: p.y, s: p.s, view: 'side', flip: true, ...AC.run(t * 13), face: 'joy', sack: 'full' }
        : { x: p.x, y: p.y, s: p.s, turn: 0.5, sack: 'full', armR: 92 + 6 * Math.sin(t * 20), bendR: 0, armL: 30, bendL: -110, face: { name: 'joy', fx: ['tears'] }, lean: -6 + 4 * Math.sin(t * 18), ...(smash ? NV : {}) };
      return sneak(t, pose, { arms: false, energy: 1.4 });
    } }],
    sca: (p) => {
      const s = SCA_G * p.s;
      return sca(t, { x: p.x, y: p.y, s, pose: 'stand', face: t > C.nice + 0.35 ? DROOP([-0.7, 0.1]) : 'proud', turn: -0.2 }) + cosplay(t, p, s);
    },
  });
  let o = R0.svg;
  if (smash) {
    o += zoomLines(540, 700, 1 - seg(t, C.boxHit, C.boxHit + 0.45), t, '#FFFFFF', 20, 440);
    o += S.g(B.chunky('HA HA!', 0, 0, 120, '#FFE14D'), tf(800, 380, pop(t, C.boxHit + 0.05, 0.25) * (1 + 0.05 * Math.sin(t * 25)), 10));
  }
  o += flash(t, C.boxHit, 0.1, 0.55);
  o += E.nightPlaque('NIGHT 3', 1, t);
  return o;
}
function shotSlump(t) {
  return shotDroop(t, C.slump, C.morn, { sca: { face: DROOP([0.4, 0.5]) }, after: (p) => cosplay(t, p, SCA_G * p.s, seg(t, C.slump + 0.1, C.morn)) }) + E.nightPlaque('NIGHT 3', 1, t);
}

// ================================================================= MORNING: "Who even put a box here? Toss it."
const CH_POL = { X: POS.dragon.X + 900, Z: POS.dragon.Z - 790 };
const SIGN = { X: BASE.dragon.X + 560, Z: BASE.dragon.Z - 760, Y: 470 };
function signPost(t, C3, shine = 0) {
  const pb = P3(C3, SIGN.X, 0, SIGN.Z), pt = P3(C3, SIGN.X, SIGN.Y, SIGN.Z);
  if (!pb || !pt) return '';
  let g = S.ellipse(pb.x, pb.y, 90 * pb.s, 22 * pb.s, { fill: '#000', opacity: 0.2 });
  g += S.rect(pb.x - 18 * pb.s, pt.y, 36 * pb.s, pb.y - pt.y, 8 * pb.s, ol('#C98A1A', 5)) + S.ellipse(pb.x, pb.y, 70 * pb.s, 18 * pb.s, ol('#C98A1A', 5));
  g += S.g(E.plaque(B.info('spaghettone').name, 'secret', t, shine), tf(pt.x, pt.y, pt.s * 0.9, -3));
  return g;
}
function shotPolish(t) {
  const c = camPath(t, [[C.morn, { tx: SIGN.X - 150, ty: 760, tz: SIGN.Z, d: 1650, az: 10, h: 760, F: 1050, fy: 0.47 }], [C.who, { tx: SIGN.X - 100, ty: 740, tz: SIGN.Z, d: 1450, az: 8, h: 740, F: 1050, fy: 0.47 }]], ease.out);
  const rub = Math.sin(t * 14);
  const look = seg(t, w0(5, 'who') + 0.1, C.who);
  const Cc = cam3(c);
  const ps = P3(Cc, SIGN.X, SIGN.Y, SIGN.Z);
  const pc = P3(Cc, CH_POL.X, 0, CH_POL.Z);
  const pose0 = { x: pc.x, y: pc.y, s: pc.s, turn: lerp(-0.5, 0.5, look), armL: 72 + 6 * rub * (1 - look), bendL: -6 - 12 * rub * (1 - look), armR: 18, face: look > 0.3 ? { name: 'deadpan', eyes: { look: [1, 0.2] } } : { name: 'happy', eyes: { look: [-0.8, 0.2] } } };
  const h0 = CASTR.handPos('chase', pose0, -1);
  const pose = { ...pose0, x: pose0.x + (ps.x + 150 * ps.s + 30 * rub * ps.s - h0[0]) };
  const hand = CASTR.handPos('chase', pose, -1);
  const R0 = baseFrame(t, c, {
    mode: 'morning',
    peds: { dragon: { creature: { face: 'happy' } }, snail: { hide: true } },
    actors: [
      { X: SIGN.X, Z: SIGN.Z, draw: () => signPost(t, Cc, (t - C.morn) * 0.9) },
      { X: CH_POL.X, Z: CH_POL.Z, draw: () => chase(t, pose, { arms: false }) + (look < 0.6 ? S.g(S.path('M-34 -26 Q0 -40 34 -24 L30 26 Q0 36 -30 24 Z', ol('#FFE14D', 5)) + S.path('M-20 -10 H20 M-18 8 H18', ln(3, '#E0A800')), tf(hand[0], hand[1], pose.s * 1.6, rub * 10)) : '') },
    ],
  });
  let o = R0.svg;
  if (look < 0.3 && ps) o += twinkle([[ps.x - 220 * ps.s, ps.y - 60 * ps.s, 18 * Math.abs(Math.sin(t * 9))], [ps.x + 200 * ps.s, ps.y - 40 * ps.s, 14 * Math.abs(Math.sin(t * 7 + 1))]], '#FFFFFF');
  o += E.nightPlaque('MORNING', pop(t, C.morn, 0.3), t, { day: true, w: 400 });
  return o;
}
function shotWho(t) {
  const c = camPath(t, [[C.who, { tx: POS.crate.X, ty: 260, tz: 0, d: 620, az: -18, h: 460, F: 1000, fy: 0.5 }], [C.toss, { tx: POS.crate.X, ty: 255, tz: 0, d: 560, az: -20, h: 450, F: 1000, fy: 0.5 }]], ease.out);
  const R0 = baseFrame(t, c, {
    mode: 'morning',
    sca: (p) => sca(t, { x: p.x, y: p.y, s: SCA_G * p.s, pose: 'wave', face: { name: 'excited' }, turn: -0.3, ...boing(t, C.who + 0.1, 0.12) }),
  });
  let o = R0.svg;
  const ct = R0.info.crate.top;
  if (ct) o += scaEarner(t, ct.x, ct.y - 260 * ct.s, clamp(ct.s * 1.0, 0.5, 1.2));
  o += whip(t, C.who, -1, 0.14);
  o += E.nightPlaque('MORNING', 1, t, { day: true, w: 400 });
  return o;
}
const CH_TOSS = { X: POS.crate.X - 300, Z: -120 };
function shotToss(t) {
  const c = camPath(t, [[C.toss, { tx: POS.crate.X - 160, ty: 560, tz: -60, d: 1050, az: -10, h: 640, F: 1050, fy: 0.52 }], [C.fly, { tx: POS.crate.X - 160, ty: 600, tz: -60, d: 960, az: -10, h: 640, F: 1050, fy: 0.5 }]], ease.out);
  const sh = shakeOf(t, [[tToss, 0.25, 10]]);
  c.ox = sh.sx;
  const grab = seg(t, C.toss + 0.05, tToss - 0.05);
  const fl = seg(t, tToss, C.fly);
  let hand = null;
  const R0 = baseFrame(t, c, {
    mode: 'morning',
    actors: [{ X: CH_TOSS.X, Z: CH_TOSS.Z, draw: (p) => {
      const pose = { x: p.x, y: p.y, s: p.s, turn: 0.35, armR: fl > 0 ? lerp(60, 175, ease.out(fl)) : lerp(20, 60, grab), bendR: fl > 0 ? lerp(-60, 10, fl) : -60, armL: 20, face: { name: 'deadpan', eyes: { look: [-0.4, -0.3] } }, headRot: -8, ...NV };
      hand = CASTR.handPos('chase', pose, 1);
      return chase(t, pose, { arms: false });
    } }],
    sca: (p) => (fl > 0 ? '' : sca(t, { x: p.x, y: p.y - grab * 40 * p.s, s: SCA_G * p.s, pose: grab > 0 ? 'held' : 'stand', face: grab > 0 ? 'shocked' : { name: 'happy', eye: { pupil: 1.3, gloss: true, look: [-0.6, -0.7] } }, turn: -0.3 })),
  });
  let o = R0.svg;
  if (fl > 0 && fl < 1 && hand) {
    const x = lerp(hand[0], 1250, fl), y = lerp(hand[1], -250, fl) - Math.sin(fl * Math.PI) * 300;
    o += sca(t, { x, y: y + 60, s: lerp(1.3, 0.9, fl), pose: 'held', face: 'shocked', turn: 0.3, lean: fl * 600, shadow: false });
    o += S.path(`M${f(x - 40)} ${f(y + 120)} l-90 70 M${f(x - 80)} ${f(y + 60)} l-100 60`, ln(9, '#FFFFFF', 0.8));
  }
  o += zoomLines(540, 900, 1 - seg(t, C.toss, C.toss + 0.4), t, '#FFFFFF', 18, 460);
  o += flash(t, C.toss, 0.1, 0.5);
  o += E.nightPlaque('MORNING', 1, t, { day: true, w: 400 });
  return o;
}

// ================================================================= THE STREET (2D): morning bin toss, rain night
const ST2 = E.ST2;
function streetFrame(t, c, mode, o = {}) {
  let g = E.lay(c, E.streetSky(t, mode), 0.15) + E.lay(c, E.streetFar(t, mode), 0.45);
  let w = E.streetBase(t, mode, o.base || {}) + E.streetGround(t, mode, o) + E.streetLamp(t, mode, o);
  w += o.behind || '';
  w += E.trashBin(ST2.bin.x, ST2.ground + 10, 0.95, { lid: o.lid || 0, wet: mode === 'rain' ? 1 : 0, rot: o.binRot || 0 });
  w += o.front || '';
  g += E.lay(c, w, 1);
  return g;
}
// Scatolino by the bin in the rain (world): sitting, the soggy FREE sign taped to his side
const SCA_RAIN = { x: ST2.bin.x - 230, y: ST2.ground + 40 };
function scaRain(t, o = {}) {
  const s = o.s || 1.05;
  let g = sca(t, { x: SCA_RAIN.x, y: SCA_RAIN.y, s, pose: o.pose || 'sit', face: o.face || DROOP([0.3, 0.5]), wet: o.wet ?? 0.9, turn: o.turn ?? -0.15, look: o.look, lean: o.lean || 0, ...(o.extra || {}) });
  if (o.sign !== false) g += E.freeSign(SCA_RAIN.x + 92 * s, SCA_RAIN.y - 52 * s, 0.42 * s, { wet: 1, rot: 8 });
  return g;
}
function shotFly(t) {
  const c = camPath(t, [[C.fly, { cx: 1500, cy: 1150, z: 0.85, fy: 0.5 }], [C.rain, { cx: 1600, cy: 1180, z: 0.95, fy: 0.5 }]], ease.out);
  const u = seg(t, C.fly, tBin);
  const x = lerp(1000, ST2.bin.x, u), y = lerp(750, ST2.ground - 400, u) - Math.sin(u * Math.PI) * 300;
  const lid = t > tBin ? Math.abs(Math.sin((t - tBin) * 9)) * Math.exp(-(t - tBin) * 3) * 0.9 : 0;
  let front = '';
  if (u < 1) front += sca(t, { x, y, s: 1.0, pose: 'held', face: 'shocked', lean: u * 720, shadow: false });
  else front += S.g(S.path('M-20 0 Q-10 -60 30 -80', ln(20, LINE)) + S.path('M-20 0 Q-10 -60 30 -80', ln(12, '#C4874C')), tf(ST2.bin.x + 40, ST2.ground - 410, 1, 20 + 10 * Math.sin(t * 8)));
  let o = streetFrame(t, c, 'morning', { lid, front, binRot: t > tBin ? 4 * Math.sin((t - tBin) * 20) * Math.exp(-(t - tBin) * 4) : 0 });
  if (u < 1) { const p = E.toF2(c, x, y - 60); o += S.path(`M${f(p.x - 60)} ${f(p.y + 30)} l-120 60 M${f(p.x - 40)} ${f(p.y + 70)} l-110 50`, ln(8, '#FFFFFF', 0.7)); }
  if (t > tBin - 0.02 && t < tBin + 0.6) { const p = E.toF2(c, ST2.bin.x, ST2.ground - 450); o += S.g(B.chunky('CLANG!', 0, 0, 120, '#FFFFFF'), tf(p.x - 40, p.y - 170, pop(t, tBin - 0.02, 0.18), -8)); }
  return o;
}
function shotRainWide(t) {
  const c = camPath(t, [[C.rain, { cx: 1150, cy: 1080, z: 0.52, fy: 0.5 }], [C.pass, { cx: 1350, cy: 1220, z: 0.82, fy: 0.52 }]], ease.inOut);
  let o = streetFrame(t, c, 'rain', { front: scaRain(t, { look: [0.2, 0.4] }) });
  o += E.rainFx(t, 1);
  o += flash(t, C.rain, 0.25, 0.55, '#9FB8E8');
  return o;
}
function shotPass(t) {
  const c = camPath(t, [[C.pass, { cx: 1450, cy: 1300, z: 1.1, fy: 0.56 }], [C.whisper, { cx: 1480, cy: 1320, z: 1.22, fy: 0.56 }]], ease.inOut);
  // SNEAK then BRUTE run past right → left along the wall, behind him, splashing; nobody even looks
  const r1 = seg(t, C.pass + 0.05, C.pass + 1.35), r2 = seg(t, C.pass + 1.05, C.pass + 2.4);
  const s = 0.56;
  const look = r1 > 0 && r2 < 1 ? [0.8, -0.6] : [-0.6, 0.4];
  const yB = ST2.ground + 6;
  const x1 = lerp(2050, 850, r1), x2 = lerp(2150, 800, r2);
  let behind = '';
  if (r1 > 0 && r1 < 1) behind += sneak(t, { x: x1, y: yB, s, view: 'side', ...AC.run(t * 14), face: 'sneaky', sack: 'full' }, { arms: false });
  if (r2 > 0 && r2 < 1) behind += brute(t, { x: x2, y: yB + 4, s, view: 'side', ...AC.run(t * 10, 0.8), face: 'sneaky', sack: 'shoulder' }, { arms: false });
  const front = scaRain(t, { look, face: r1 > 0.1 && r2 < 0.8 ? HOPE(look) : DROOP([-0.5, 0.4]), extra: { ...(r1 > 0.1 && r2 < 0.8 ? boing(t, C.pass + 0.3, 0.1, 1) : {}) } });
  let o = streetFrame(t, c, 'rain', { front: behind + front });
  for (const [r, x, y] of [[r1, x1, yB], [r2, x2, yB + 4]]) if (r > 0 && r < 1) { const p = E.toF2(c, x, y); o += E.splashes(t * 3, [[p.x - 20, p.y, 2.4], [p.x + 60, p.y + 6, 1.8], [p.x + 30, p.y - 4, 2]]); }
  o += E.rainFx(t, 1);
  return o;
}
function shotWhisper(t) {
  const c = camPath(t, [[C.whisper, { cx: SCA_RAIN.x + 30, cy: SCA_RAIN.y - 60, z: 3.2, fy: 0.42 }], [C.feet, { cx: SCA_RAIN.x + 20, cy: SCA_RAIN.y - 55, z: 3.7, fy: 0.42 }]], ease.inOut);
  const tearU = seg(t, A[7].a + 0.3, A[7].b + 1.0);
  let o = streetFrame(t, c, 'rain', { front: scaRain(t, { face: { name: 'sad', eye: { pupil: 1.36, upper: 0.18, tilt: -0.5, look: [0.15, -0.35], gloss: true }, brows: 'sad', mouth: 'frown', ears: [56, 0.65], blush: 0.2 }, extra: NV }) });
  // the single tear (under his left eye on screen)
  const eye = E.toF2(c, SCA_RAIN.x - 27, SCA_RAIN.y - 14);
  if (tearU > 0) o += E.tear(eye.x, eye.y + ease.in(tearU) * 150, 22 * (1 - 0.3 * tearU) * Math.min(1, tearU * 6));
  o += E.rainFx(t, 0.7, { op: 0.4 });
  return o;
}
// footsteps in puddles: the hero's feet splash through (close, low)
function shotFeet(t) {
  const c = { cx: 1000, cy: ST2.ground + 100, z: 2.6, fy: 0.6 };
  const hx = lerp(700, 1350, seg(t, C.feet - 0.2, C.walkby + 0.2));
  const pose = { x: hx, y: ST2.ground + 120, s: 0.62, view: 'side', flip: true, ...AC.walk((t - C.feet) * 7.5), face: 'neutral', ...NV };
  let o = streetFrame(t, c, 'rain', { front: you(t, pose, { arms: false }) });
  const ph = (t - C.feet) * 7.5;
  const p = E.toF2(c, hx + 40, ST2.ground + 120);
  const k = Math.max(0, Math.cos(ph * 2)) ** 6;
  o += E.splashes(t * 2, [[p.x - 60, p.y - 10, 3], [p.x + 40, p.y, 2.4]], 1);
  o += S.ellipse(p.x, p.y + 10, 220 * (0.4 + k), 30 * (0.4 + k), { fill: 'none', stroke: '#DCE8FF', 'stroke-width': 6, opacity: f(0.6 * k) });
  o += E.rainFx(t, 0.9);
  return o;
}
const KNEEL = { x: SCA_RAIN.x - 250, y: ST2.ground + 50 };
function shotWalkBy(t) {
  // past the window with the dragon in it (its eye follows him)… to the bin
  const c = camPath(t, [[C.walkby, { cx: 640, cy: 1150, z: 0.72, fy: 0.5 }], [C.hey, { cx: 900, cy: 1170, z: 0.78, fy: 0.5 }]], ease.inOut);
  const u = seg(t, C.walkby - 0.5, C.hey);
  const hx = lerp(150, KNEEL.x - 20, u);
  const front = scaRain(t, { look: [-0.9, -0.2], face: u > 0.6 ? HOPE([-0.9, -0.4]) : DROOP([-0.7, 0.2]) }) + you(t, { x: hx, y: KNEEL.y, s: 0.62, view: 'side', flip: true, ...AC.walk((t - C.walkby) * 7.2), face: { name: 'neutral', eyes: { look: [1, 0.2] } } }, { arms: false });
  let o = streetFrame(t, c, 'rain', { front, base: { dragonFace: 'surprised', dragonAng: lerp(-25, 25, u) } });
  o += E.rainFx(t, 0.9);
  o += whip(t, C.walkby, 1, 0.12);
  return o;
}
// the kneel (side view, facing him): front knee up, back knee on the wet ground
const KNEEL_P = { view: 'side', flip: true, legL: 90, kneeL: 90, legR: -5, kneeR: 95, bodyY: 150, lean: 8 };
function kneelPose(o = {}) {
  return { x: KNEEL.x, y: KNEEL.y, s: 0.62, ...KNEEL_P, armL: o.armL ?? 30, bendL: o.bendL ?? 20, armR: o.armR ?? 10, bendR: o.bendR ?? 0, face: o.face || { name: 'happy', eyes: { look: [1, 0.6] } }, ...(o.extra || {}) };
}
function shotHey(t) {
  const isDragon = t >= C.dragonW;
  const c = isDragon
    ? camPath(t, [[C.dragonW, { cx: 900, cy: 1170, z: 1.0, fy: 0.5 }], [C.you, { cx: 960, cy: 1190, z: 1.08, fy: 0.5 }]], ease.inOut)
    : camPath(t, [[C.hey, { cx: (KNEEL.x + SCA_RAIN.x) / 2 - 70, cy: 1330, z: 1.6, fy: 0.55 }], [C.dragonW, { cx: (KNEEL.x + SCA_RAIN.x) / 2 - 50, cy: 1340, z: 1.75, fy: 0.55 }]], ease.out);
  const kneel = ease.inOut(seg(t, C.hey - 0.1, C.hey + 0.35));
  const thumb = isDragon ? bump(t, tDragonWord - 0.45, tDragonWord + 0.7) : 0;
  const pose = kneel < 1
    ? { x: KNEEL.x, y: KNEEL.y, s: 0.62, view: 'side', flip: true, legL: 90 * kneel, kneeL: 90 * kneel, legR: -5 * kneel, kneeR: 95 * kneel, bodyY: 150 * kneel, lean: 8 * kneel, face: { name: 'happy', eyes: { look: [1, 0.6] } } }
    : kneelPose({ armL: thumb > 0 ? lerp(30, -100, thumb) : 30 + 6 * Math.sin(t * 2), bendL: thumb > 0 ? lerp(20, 60, thumb) : 20, face: { name: thumb > 0.3 ? 'smug' : 'happy', eyes: { look: thumb > 0.3 ? [-1, -0.4] : [1, 0.6] } }, extra: isDragon ? {} : NV });
  const lookUp = seg(t, C.hey + 0.15, C.hey + 0.5);
  const front = scaRain(t, { pose: 'sit', look: [-0.9, -0.8], face: lookUp > 0 ? SHINE([-0.9, -0.9]) : DROOP([0.2, 0.5]), extra: isDragon ? {} : NV, wet: 0.85 }) + you(t, pose, { arms: false });
  let o = streetFrame(t, c, 'rain', { front, base: { dragonFace: thumb > 0.4 ? 'surprised' : 'grin', dragonAng: isDragon ? 20 : 0 } });
  if (!isDragon && lookUp > 0) { const p = E.toF2(c, SCA_RAIN.x, SCA_RAIN.y - 150); o += twinkle([[p.x - 90, p.y - 40, 16 * Math.abs(Math.sin(t * 6))], [p.x + 80, p.y - 70, 12 * Math.abs(Math.sin(t * 5 + 1))]], '#FFF6C8'); }
  o += E.rainFx(t, isDragon ? 0.8 : 0.7);
  if (isDragon) o += flash(t, C.dragonW, 0.1, 0.3);
  return o;
}
// "I came for you." — the warmest shot: he has lifted him up in both hands, face to face; slow push-in, the rain softens, warm light
const HOLDP = { armL: 22, armR: 22, bendL: -128, bendR: -128 };
function holdPose(o = {}) {
  return { x: KNEEL.x + 60, y: KNEEL.y, s: 0.62, turn: 0.45, bodyY: 120, legL: 8, legR: -8, kneeL: 14, kneeR: 14, ...HOLDP, face: o.face, ...(o.extra || {}) };
}
function shotYou(t) {
  const c = camPath(t, [[C.you, { cx: KNEEL.x + 70, cy: KNEEL.y - 420, z: 2.0, fy: 0.45 }], [C.tuck, { cx: KNEEL.x + 80, cy: KNEEL.y - 440, z: 2.45, fy: 0.45 }]], ease.inOut);
  const warm = seg(t, C.you, tYouWord + 0.3);
  const pose = holdPose({ face: { name: 'happy', eyes: { look: [0.7, 0.9] }, fx: warm > 0.5 ? ['blush'] : [] }, extra: NV });
  const hl = CASTR.handPos('you', pose, -1), hr = CASTR.handPos('you', pose, 1);
  const hm = { x: (hl[0] + hr[0]) / 2, y: (hl[1] + hr[1]) / 2 };
  const scaS = { x: hm.x + 30, y: hm.y + 20, s: 1.05, pose: 'sit', face: { name: 'happy', eye: { pupil: 1.42, gloss: true, look: [-0.9, -0.8] }, mouth: t > tYouWord + 0.2 ? 'smile' : 'o', blush: 1, ears: [-12, 0, -12, 0, 1.1] }, wet: lerp(0.7, 0.45, warm), turn: -0.2, shadow: false, ...NV };
  const front = you(t, pose, { arms: false }) + sca(t, scaS);
  let o = streetFrame(t, c, 'rain', { front, lampOn: 1 + warm * 0.6 });
  const pc = E.toF2(c, hm.x, hm.y - 150);
  o += E.glowBlob(pc.x, pc.y, 760, 760, '#FFC872', 0.24 * warm);
  o += E.rainFx(t, lerp(0.7, 0.2, warm), { op: 0.35, speed: lerp(2100, 1200, warm) });
  if (t > tYouWord + 0.1) { const sp = E.toF2(c, hm.x + 150, hm.y - 60); o += heart(sp.x, sp.y - 120 * seg(t, tYouWord + 0.1, C.tuck), 44 * pop(t, tYouWord + 0.1, 0.3), '#FF5A7A', 6); }
  o += flash(t, C.you, 0.18, 0.35, '#FFE2A8');
  return o;
}
// tucked into the jacket: his head peeking out (body space of the hero, front view)
function jacketPeek(t, face = 'joy') {
  let g = BR.scatolino({ x: 8, y: -455, s: 1.5, t, pose: 'stand', face, turn: 0, shadow: false, wet: 0.35 });
  g += S.path('M-118 -560 Q-60 -520 -12 -540 Q-30 -470 -28 -375 L-128 -375 Z', ol('#E8453C', 7)) + S.path('M118 -560 Q60 -520 22 -545 Q40 -470 40 -375 L128 -375 Z', ol('#E8453C', 7));
  return g;
}
function shotTuck(t) {
  const c = camPath(t, [[C.tuck, { cx: KNEEL.x + 70, cy: KNEEL.y - 380, z: 2.1, fy: 0.45 }], [C.alarm, { cx: KNEEL.x + 70, cy: KNEEL.y - 420, z: 1.8, fy: 0.45 }]], ease.inOut);
  const tuck = seg(t, C.tuck + 0.05, C.tuck + 0.5), up = seg(t, C.tuck + 0.55, C.alarm - 0.1);
  const pose = { ...holdPose({ face: { name: 'joy' }, extra: NV }), bodyY: 120 * (1 - ease.inOut(up)), ...(tuck >= 1 ? { armL: 24, armR: 24, bendL: -70, bendR: -70 } : {}), props: tuck >= 1 ? [{ svg: jacketPeek(t), layer: 'front' }] : [] };
  let front = you(t, pose, { arms: false });
  if (tuck < 1) {
    const hl = CASTR.handPos('you', pose, -1), hr = CASTR.handPos('you', pose, 1);
    const hm = { x: (hl[0] + hr[0]) / 2, y: (hl[1] + hr[1]) / 2 };
    const ch = CASTR.toScreen ? CASTR.toScreen('you', pose, [8, -455]) : [hm.x, hm.y - 60];
    front += sca(t, { x: lerp(hm.x + 30, ch[0], ease.inOut(tuck)), y: lerp(hm.y + 20, ch[1], ease.inOut(tuck)) - Math.sin(tuck * Math.PI) * 30, s: lerp(1.05, 0.93, tuck), pose: 'sit', face: 'love', wet: 0.4, shadow: false, ...NV });
  }
  let o = streetFrame(t, c, 'rain', { front: E.freeSign(SCA_RAIN.x + 40, SCA_RAIN.y + 10, 0.44, { wet: 1, rot: -80 }) + front });
  o += E.rainFx(t, 0.35, { op: 0.35, speed: 1300 });
  if (tuck >= 1) { const p = E.toF2(c, KNEEL.x + 60, KNEEL.y - 560 * 0.62 + 120 * 0.62 * (1 - up)); o += E.heartsRise(t, p.x, p.y - 140, 4, 1.1, 4, 220); }
  return o;
}

// ================================================================= ALERT! (the siren run)
function strobe(t, k = 1) {
  if (k <= 0) return '';
  const ph = mod(t * 3, 1) < 0.5;
  return S.rect(0, 0, FW, FH, 0, { fill: ph ? '#FF1E3C' : '#2E5BFF', opacity: f(0.16 * k) }) + S.rect(0, 0, 70, FH, 0, { fill: ph ? '#FF1E3C' : '#2E5BFF', opacity: f(0.35 * k) }) + S.rect(FW - 70, 0, 70, FH, 0, { fill: ph ? '#2E5BFF' : '#FF1E3C', opacity: f(0.35 * k) });
}
function shotAlarm(t) {
  const c = camPath(t, [[C.alarm, { cx: KNEEL.x + 60, cy: KNEEL.y - 330, z: 1.45, fy: 0.55 }], [C.run, { cx: KNEEL.x + 60, cy: KNEEL.y - 330, z: 1.55, fy: 0.55 }]], ease.out);
  const sh = shakeOf(t, [[tAlert, 0.45, 16]]);
  c.sx = sh.sx; c.sy = sh.sy;
  const pose = { x: KNEEL.x + 60, y: KNEEL.y, s: 0.62, turn: -0.2, armL: 24, armR: 24, bendL: -70, bendR: -70, face: { name: 'shocked', fx: ['exclaim'] }, props: [{ svg: jacketPeek(t, 'shocked'), layer: 'front' }], ...boing(t, tAlert, 0.12), ...NV };
  let o = streetFrame(t, c, 'rain', { base: { lockState: 'open', lockValue: 0, lasers: mod(t * 4, 1) < 0.5 ? 1 : 0.3 }, front: you(t, pose, { arms: false }) });
  o += E.rainFx(t, 0.8);
  o += strobe(t, 1);
  o += alertBox(t);
  return o;
}
function alertBox(t) {
  if (t < tAlert - 0.1 || t > C.dragonQ + 0.1) return '';
  const k = seg(t, tAlert - 0.08, tAlert + 0.25);
  const typed = seg(t, w0(10, 'a'), A[10].b - 0.1);
  const small = seg(t, C.run - 0.1, C.run + 0.25);
  return E.alertPop(t, k, 540, lerp(420, 300, small), lerp(1.08, 0.9, small), typed, seg(t, C.dragonQ - 0.15, C.dragonQ + 0.05));
}
function shotRun(t) {
  const c = camPath(t, [[C.run, { cx: 1650, cy: 1260, z: 1.15, fy: 0.58 }], [C.dragonQ, { cx: 980, cy: 1260, z: 1.25, fy: 0.58 }]], (u) => u);
  const hx = lerp(1900, 900, seg(t, C.run - 0.15, C.dragonQ));
  const pose = { x: hx, y: ST2.ground + 160, s: 0.62, view: 'side', ...AC.run(t * 13), face: { name: 'joy' } };
  let front = you(t, pose, { arms: false });
  // his head pops out of the jacket front: Scatolino rides along, grinning
  const ch = CASTR.toScreen('you', pose, [-92, -455]);
  front += sca(t, { x: ch[0] - 10, y: ch[1] + 6, s: 1.2, pose: 'stand', face: { name: 'joy', ears: [-24, 0, -24, 0, 1.22] }, turn: -0.7, shadow: false, lean: -8, wet: 0.3 });
  front += S.g(S.path('M-120 -70 Q-40 -46 40 -64 L56 36 L-110 40 Z', ol('#E8453C', 7)) + S.path('M-100 -50 Q-40 -34 30 -46', ln(5, '#FF8A80', 0.8)), tf(ch[0], ch[1], 0.62));
  let o = streetFrame(t, c, 'rain', { base: { lockState: 'open', lockValue: 0, lasers: mod(t * 4, 1) < 0.5 ? 1 : 0.3 }, front });
  const p = E.toF2(c, hx, ST2.ground + 160);
  o += E.splashes(t * 2.5, [[p.x - 30, p.y, 2.2], [p.x + 50, p.y + 4, 1.8]]);
  o += S.path(`M${f(p.x + 160)} ${f(p.y - 420)} h220 M${f(p.x + 190)} ${f(p.y - 300)} h260 M${f(p.x + 150)} ${f(p.y - 180)} h200`, ln(10, '#FFFFFF', 0.45));
  o += E.rainFx(t, 0.8, { ang: -14 });
  o += strobe(t, 0.9);
  o += alertBox(t);
  o += whip(t, C.run, -1, 0.12);
  return o;
}
// side view: (kept for reference) his head pops out of the jacket front
function jacketPeekSide(t) { return ''; }

// ================================================================= CHASE: "My DRAGON?! ...Wait. They took the BOX?"
const CH_Q = { X: POS.snail.X + 650, Z: POS.snail.Z - 900 };
function shotDragonQ(t) {
  const c = camPath(t, [[C.dragonQ, { tx: CH_Q.X - 300, ty: 800, tz: CH_Q.Z + 300, d: 1700, az: -18, h: 820, F: 1050, fy: 0.5 }], [C.blink, { tx: CH_Q.X - 320, ty: 820, tz: CH_Q.Z + 300, d: 1550, az: -20, h: 820, F: 1050, fy: 0.5 }]], ease.out);
  const sh = shakeOf(t, [[w0(11, 'dragon'), 0.35, 14]]);
  c.ox = sh.sx;
  const burst = seg(t, C.dragonQ - 0.15, C.dragonQ + 0.3);
  const R0 = baseFrame(t, c, {
    wall: { lasers: 0, lockState: 'open', lockValue: 0 },
    actors: [{ X: lerp(CH_Q.X + 900, CH_Q.X, ease.out(burst)), Z: CH_Q.Z, draw: (p) => chase(t, { x: p.x, y: p.y, s: p.s, turn: -0.3, armL: 140 + 8 * Math.sin(t * 14), armR: 140 - 8 * Math.sin(t * 14), bendL: 25, bendR: 25, face: { name: 'scream', fx: ['sweat'] }, lean: -6 + 8 * (1 - burst), ...boing(t, w0(11, 'dragon'), 0.1), ...NV }, { arms: false, energy: 1.6 }) }],
  });
  return R0.svg + alarmV(t, 1);
}
// red alarm light for the vertical frame (edges + a sweeping beam), cheap
function alarmV(t, k) {
  if (k <= 0) return '';
  const pul = 0.55 + 0.45 * Math.sin(t * 9);
  let g = S.rect(0, 0, FW, FH, 0, { fill: '#FF1E3C', opacity: f(0.1 * pul * k) });
  g += S.rect(0, 0, FW, FH, 0, { fill: 'none', stroke: '#FF1E3C', 'stroke-width': 90, opacity: f(0.45 * pul * k) });
  for (const [cx, sd] of [[120, 1], [FW - 120, -1]]) {
    const a = Math.PI / 2 + Math.sin(t * 2.4 + (sd > 0 ? 0 : 1.5)) * 0.8, L_ = 2400;
    g += S.path(`M${cx} 40 L${f(cx + Math.cos(a - 0.14) * L_)} ${f(40 + Math.sin(a - 0.14) * L_)} L${f(cx + Math.cos(a + 0.14) * L_)} ${f(40 + Math.sin(a + 0.14) * L_)} Z`, { fill: '#FF2E4D', opacity: f(0.16 * k) });
    g += S.path(`M${cx - 44} 70 L${cx + 44} 70 L${cx + 36} 14 Q${cx} -28 ${cx - 36} 14 Z`, ol(mod(t * 4, 1) < 0.5 ? '#FF2E4D' : '#FF9AA6', 6)) + S.rect(cx - 54, 66, 108, 24, 8, ol('#3A2A4A', 5));
  }
  return g;
}
function shotBlink(t) {
  const c = camPath(t, [[C.blink, { tx: POS.dragon.X, ty: 950, tz: POS.dragon.Z, d: 2300, az: -10, h: 1000, F: 1100, fy: 0.46 }], [C.wait, { tx: POS.dragon.X, ty: 980, tz: POS.dragon.Z, d: 2150, az: -10, h: 1000, F: 1100, fy: 0.46 }]], ease.out);
  const bl = bump(t, C.blink + 0.22, C.blink + 0.4) + bump(t, C.blink + 0.5, C.blink + 0.66);
  const R0 = baseFrame(t, c, { wall: { lasers: 0, lockState: 'open', lockValue: 0 }, peds: { dragon: { creature: { face: bl > 0.4 ? 'sleepy' : 'surprised' } } } });
  let o = R0.svg + alarmV(t, 0.8);
  const it = R0.info.dragon;
  if (it && it.head) o += S.g(B.chunky('blink', 0, 0, 70, '#FFFFFF') + B.chunky('blink', 40, 70, 60, '#FFFFFF'), tf(it.head.x + 200, it.head.y + 60, pop(t, C.blink + 0.2, 0.25), 8));
  o += whip(t, C.blink, -1, 0.12);
  return o;
}
function shotWait(t) {
  const smash = t >= C.boxQ;
  const c = smash
    ? camPath(t, [[C.boxQ, { tx: POS.crate.X, ty: 180, tz: 0, d: 520, az: -16, h: 420, F: 1000, fy: 0.6 }], [C.home, { tx: POS.crate.X, ty: 180, tz: 0, d: 470, az: -16, h: 410, F: 1000, fy: 0.6 }]], ease.out)
    : camPath(t, [[C.wait, { tx: CH_Q.X, ty: 760, tz: CH_Q.Z, d: 900, az: -14, h: 780, F: 1050, fy: 0.44 }], [C.boxQ, { tx: CH_Q.X + 40, ty: 760, tz: CH_Q.Z, d: 820, az: -16, h: 780, F: 1050, fy: 0.44 }]], ease.inOut);
  if (smash) { const sh = shakeOf(t, [[C.boxQ + 0.05, 0.35, 14]]); c.ox = sh.sx; }
  const turnK = seg(t, w0(11, 'they') - 0.4, w0(11, 'they') + 0.2);
  const R0 = baseFrame(t, c, {
    wall: { lasers: 0, lockState: 'open', lockValue: 0 },
    sca: false,
    crate: { lit: true, tagSwing: 10 * Math.sin(t * 5) },
    actors: smash ? [] : [{ X: CH_Q.X, Z: CH_Q.Z, draw: (p) => chase(t, { x: p.x, y: p.y, s: p.s, turn: lerp(-0.2, 0.7, turnK), armL: 20, armR: 20, face: { name: 'confused', eyes: { look: [lerp(-0.2, 1, turnK), 0.3] }, fx: ['question'] }, ...NV }, { arms: false, energy: 0.5 }) }],
  });
  let o = R0.svg + alarmV(t, smash ? 0.6 : 0.5);
  if (smash) {
    const ct = R0.info.crate.top;
    if (ct) {
      o += S.ellipse(ct.x, ct.y + 4, 90 * ct.s, 28 * ct.s, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 6, 'stroke-dasharray': '18 14', opacity: 0.85 });
      o += S.g(K.T('?', 0, 0, 170, '#FFE14D', E.stroked(20)), tf(ct.x - 230, ct.y - 200, pop(t, C.boxQ + 0.15, 0.3), -12)) + S.g(K.T('?', 0, 0, 130, '#FFE14D', E.stroked(16)), tf(ct.x + 230, ct.y - 290, pop(t, C.boxQ + 0.3, 0.3), 14));
    }
    o += S.g(B.stolenBanner({ t, k: seg(t, C.boxQ + 0.05, C.boxQ + 0.45), what: 'scatolino', by: '???', x: 0, y: 0 }), tf(560, 330, 0.84));
    o += zoomLines(540, 1100, 1 - seg(t, C.boxQ, C.boxQ + 0.45), t, '#FFFFFF', 20, 380);
    o += flash(t, C.boxQ, 0.1, 0.6);
  }
  return o;
}

// ================================================================= YOUR TINY BASE (finale)
const TB = E.TB;
const HOME_SCA = (t) => ({ x: TB.ped.x, y: TB.ped.top + 6, s: 1.6 });
function homeFrame(t, c, o = {}) {
  let g = E.lay(c, E.tinyBase(t), 1);
  let w = '';
  w += E.pricelessSign(TB.ped.x + 330, TB.ground - 330, 0.72, t, o.signK ?? 1);
  w += o.behind || '';
  w += E.homePedestal(TB.ped.x, TB.ped.top, 1, t);
  const hs = HOME_SCA(t);
  const sp = { ...hs, ...(o.sca || {}) };
  if (o.scaDraw !== false) {
    const bl = o.blanket !== false && (sp.pose || 'sit') === 'sit';
    if (bl) w += S.g(E.blanketBack(), tf(sp.x, sp.y, sp.s));
    w += sca(t, { pose: 'sit', face: 'love', turn: -0.1, ...sp });
    if (bl) w += S.g(E.blanketFront(), tf(sp.x, sp.y, sp.s));
  }
  w += o.front || '';
  g += E.lay(c, w, 1);
  return g;
}
function homeMoney(t, c, o = {}) {
  const hs = HOME_SCA(t);
  const p = E.toF2(c, hs.x, hs.y - 260 * hs.s);
  return B.earner({ x: p.x, y: p.y, t, perSec: 1, t0: C.home + 0.5, period: 1, s: clamp(c.z * 1.1, 0.6, 1.6), rarity: 'common', land: o.land, r: 24 });
}
function shotHome(t) {
  const c = camPath(t, [[C.home, { cx: 1080, cy: 1120, z: 0.72, fy: 0.5 }], [C.deal, { cx: 1050, cy: 1150, z: 1.12, fy: 0.5 }]], ease.inOut);
  const pose = { x: TB.ped.x - 330, y: TB.ground + 20, s: 0.62, turn: 0.45, armR: 30 + 4 * Math.sin(t * 2), bendR: 20, armL: 14, face: { name: 'happy', eyes: { look: [0.8, -0.4] } } };
  let o = homeFrame(t, c, { front: you(t, pose, { arms: false }) });
  o += homeMoney(t, c);
  const p = E.toF2(c, TB.ped.x, TB.ped.top - 120);
  o += E.heartsRise(t, p.x, p.y - 80, 3, c.z, 7, 260);
  o += flash(t, C.home, 0.35, 0.9, '#FFE2A8');
  return o;
}
function shotDeal(t) {
  const best = t >= C.best;
  const c = best ? camPath(t, [[C.best, { cx: 1000, cy: 1150, z: 1.25, fy: 0.5 }], [C.yes, { cx: 1020, cy: 1150, z: 1.35, fy: 0.5 }]], ease.out)
    : camPath(t, [[C.deal, { cx: 1020, cy: 1200, z: 1.0, fy: 0.5 }], [C.best, { cx: 1000, cy: 1180, z: 1.15, fy: 0.5 }]], ease.inOut);
  const pose = best
    ? { x: TB.ped.x - 330, y: TB.ground + 20, s: 0.62, turn: 0.35, armR: 155 + 10 * Math.sin(t * 9), bendR: 20, armL: 150 - 10 * Math.sin(t * 9), bendL: 20, face: { name: 'joy' }, ...boing(t, tEver, 0.1, 1) }
    : { x: TB.ped.x - 330, y: TB.ground + 20, s: 0.62, turn: 0.4, armR: 62, bendR: 70, armL: 14, face: { name: 'happy', eyes: { look: [0.5, -0.3] } } };
  const front = you(t, pose, { arms: false, energy: 1.2 });
  let o = homeFrame(t, c, { front, sca: { face: best ? 'joy' : 'love' } });
  const hp = CASTR.handPos('you', pose, 1);
  const hpF = E.toF2(c, hp[0], hp[1] - 30);
  o += homeMoney(t, c, { land: best ? null : [hpF.x, hpF.y] });
  if (best) {
    o += raysAt(hpF.x, hpF.y, 600, 14, t * 20, '#FFE2A8', 0.18 * seg(t, tEver - 0.1, tEver + 0.2));
    o += S.g(B.chunky('BEST DEAL', 0, 0, 96, 'url(#bkTxtGold)') + B.chunky('EVER!', 0, 100, 130, 'url(#bkTxtPink)'), tf(560, 250, pop(t, tEver - 0.05, 0.3) * (1 + 0.04 * Math.sin(t * 12)), -5));
    o += flash(t, C.best, 0.1, 0.4, '#FFE2A8');
  }
  return o;
}
function shotYes(t) {
  const c = camPath(t, [[C.yes, { cx: TB.ped.x, cy: TB.ped.top - 120, z: 2.4, fy: 0.5 }], [C.end, { cx: TB.ped.x, cy: TB.ped.top - 120, z: 2.6, fy: 0.5 }]], ease.out);
  const hopU = seg(t, A[14].a + 0.1, A[14].a + 1.0);
  const hop2 = seg(t, A[14].b - 0.2, A[14].b + 0.5);
  const h = hopU > 0 && hopU < 1 ? hopU : hop2 > 0 && hop2 < 1 ? hop2 : 0;
  let o = homeFrame(t, c, { sca: { pose: h > 0 ? 'hop' : 'stand', hop: h, face: { name: 'joy', ears: [-20, 0, -20, 0, 1.22] }, ...NV }, blanketRot: 0, blanket: t < A[14].a + 0.15 });
  const p = E.toF2(c, TB.ped.x, TB.ped.top - 160);
  o += E.heartsRise(t, p.x, p.y - 60, 6, 1.6, 2, 420);
  // the blanket flies off as he bounces
  if (t >= A[14].a + 0.15) { const u = seg(t, A[14].a + 0.15, A[14].a + 1.0); if (u < 1) o += S.g(E.blanket(), tf(p.x + u * 500, p.y - u * 600 + u * u * 500, c.z * 1.6, u * 260)); }
  o += raysAt(p.x, p.y, 1400, 16, t * 15, '#FFE2A8', 0.14);
  o += flash(t, C.yes, 0.12, 0.6, '#FFE2A8');
  return o;
}
// the end: the mirror of the first frame — Scatolino on his pedestal, warm and loved; "Would YOU steal him?"
function shotEnd(t) {
  const tYou15 = w0(15, 'you');
  const c = camPath(t, [[C.end, { cx: TB.ped.x - 40, cy: 1080, z: 1.0, fy: 0.56 }], [tQ, { cx: TB.ped.x - 30, cy: 1100, z: 1.1, fy: 0.58 }], [END, { cx: TB.ped.x - 10, cy: TB.ped.top - 40, z: 1.5, fy: 0.58 }]], ease.inOut);
  const wave = bump(t, tYou15 - 0.15, tYou15 + 1.4);
  const pose = { x: TB.ped.x - 330, y: TB.ground + 20, s: 0.62, turn: 0.4, armR: 58, bendR: 8, armL: wave > 0 ? 14 + 140 * wave : 14, bendL: wave > 0 ? 30 * Math.sin(t * 14) : 0, face: wave > 0.2 ? { name: 'joy' } : { name: 'happy', eyes: { look: [0.8, -0.5] } } };
  const scaWave = t > tYou15 - 0.1 && t < tYou15 + 1.5;
  let o = homeFrame(t, c, { front: you(t, pose, { arms: false }), blanket: false, sca: scaWave ? { pose: 'wave', face: 'joy' } : { pose: 'sit', face: 'love' } });
  o += homeMoney(t, c);
  const p = E.toF2(c, TB.ped.x, TB.ped.top - 120);
  o += E.heartsRise(t, p.x, p.y - 60, 4, Math.min(1.6, c.z), 11, 300);
  o += E.questionCard(t, seg(t, tQ - 0.1, tQ + 0.25), 540, 330, 1.05);
  o += E.downArrow(540, 1770, 1.0, t, seg(t, tQ + 0.6, tQ + 0.9));
  return o;
}

// ================================================================= compose
const SHOTS = [
  [0, shotHook], [C.gate, shotGate], [C.sweep, shotSweep], [C.n1, shotGrab], [C.tag, shotTag], [C.nah, shotNah],
  [C.droop1, (t) => shotDroop(t, C.droop1, C.n2) + E.nightPlaque('NIGHT 1', 1, t)], [C.n2, shotSack], [C.jump, shotJump], [C.peek, shotPeek], [C.pat, shotPat],
  [C.n3, shotCosplay], [C.nice, shotNice], [C.slump, shotSlump], [C.morn, shotPolish], [C.who, shotWho], [C.toss, shotToss],
  [C.fly, shotFly], [C.rain, shotRainWide], [C.pass, shotPass], [C.whisper, shotWhisper], [C.feet, shotFeet], [C.walkby, shotWalkBy],
  [C.hey, shotHey], [C.you, shotYou], [C.tuck, shotTuck], [C.alarm, shotAlarm], [C.run, shotRun], [C.dragonQ, shotDragonQ],
  [C.blink, shotBlink], [C.wait, shotWait], [C.home, shotHome], [C.deal, shotDeal], [C.yes, shotYes], [C.end, shotEnd],
];
function scene(t) {
  t = clamp(t, 0, END - 1e-4);
  let fn = SHOTS[0][1];
  for (const [t0, s] of SHOTS) if (t >= t0) fn = s;
  let o = fn(t);
  // transitions at the big act changes
  o += flash(t, C.n1, 0.12, 0.5) + flash(t, C.n2, 0.12, 0.5) + flash(t, C.n3, 0.12, 0.5) + flash(t, C.morn, 0.25, 0.9);
  o += whip(t, C.gate, 1, 0.12);
  if (t < 2.7) o += hookTitle(t);
  return o;
}

// captions: low third, away from faces (per shot)
const CAPY = [
  [0, 1700], [C.gate, 1640], [C.sweep, 1640], [tHim - 0.04, 1710], [C.n1, 1640], [C.tag, 1660], [C.nah, 1660], [C.droop1, 1700], [C.n2, 1660], [C.jump, 1680],
  [C.peek, 1660], [C.wrong, 1680], [C.pat, 1660], [C.n3, 1660], [C.nice, 1660], [C.morn, 1660], [C.who, 1660], [C.toss, 1660], [C.fly, 1640],
  [C.rain, 1640], [C.pass, 1700], [C.whisper, 1680], [C.feet, 1640], [C.walkby, 1640], [C.hey, 1700], [C.you, 1700], [C.tuck, 1700],
  [C.alarm, 1600], [C.run, 1640], [C.dragonQ, 1640], [C.blink, 1640], [C.wait, 1660], [C.boxQ, 1660], [C.home, 1640], [C.deal, 1680], [C.yes, 1640], [C.end, 1550],
];
function captionY(t) {
  let y = 1640;
  for (const [t0, yy] of CAPY) if (t >= t0) y = yy;
  return y;
}
const noCaptions = (t) => (t >= A[10].a - 0.15 && t <= A[10].b + 0.35) || (t >= tQ - 0.15);
const look = (t) => ({ grade: null, vignette: t >= C.home ? 0.35 : t >= C.morn && t < C.rain ? 0.2 : 0.6 });

const BEATS = { tHop, tHimself, tIdea, tLift, tSet, tPat, tHim, tNah, tGood, tToss, tBin, tDragonWord, tYouWord, tStolen, tAlert, tEver, tQ };
module.exports = { scene, look, captionY, noCaptions, DEFS: E.DEFS, CUT: C, BEATS };
