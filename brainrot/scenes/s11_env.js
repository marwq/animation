// SC 11 · AFTER — helpers: the cut list + beats from the voice (shared with audio/cues/gen_sc11.js), camera helpers,
// transitions (whip, flash, fade), and the scene's own little drawings: Dad's memory bubble, Grubb's enormous petunia pot,
// the tumbleweed in the empty game base, the landscape phone, hearts, purr marks, warm glows, the balance scale
// ("worth more than all of it"), Lulu's tiny-hat gift.
'use strict';

const K = require('./kit');
const BR = require('../rig/brainrots');
const B = require('./brkit');
const X = require('../rig/extras');
const F = require('../rig/face');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, T, TF } = K;

// ================================================================ times (from the voice only)
function times(V) {
  const { L } = V;
  const l = (i) => L('11.' + i);
  const START = V.scene('SC 11').start, END = V.scene('SC 12').start;
  const C = {}, B = {};
  // -- DAD: "You know... I kinda miss the fridge dinosaur."  (the morning after: black -> sun on the house, the kitchen)
  C.ext = START;
  B.sun = START + 0.1;                                   // fade up from SC 10's black, the sun pops over the roof
  C.bite = l(0).word('kinda').t0 - 0.2;                  // insert: the giant tooth marks in the fridge
  C.dad = l(0).word('fridge').t0 - 0.3;                  // Dad, mug in hand, looking up at it
  B.memory = l(0).word('dinosaur').t0 - 0.05;            // the memory bubble: the fridge-rex
  B.dadSip = l(0).b + 0.04;                                 // a fond sip
  // -- NEIGHBOR: "Young man. My petunias have never looked better. Must be the parmesan."
  C.street = l(1).a - 0.42;                              // the hero walks to school past Grubb's fence
  B.popUp = l(1).a - 0.12;                               // Grubb pops up over his enormous petunias
  B.freeze = l(1).word('man').t0;                        // the hero freezes (here it comes...)
  C.petunias = l(1).word('My').t0 - 0.12;                // the enormous petunias, tilt up to Grubb + his giant pot
  B.better = l(1).word('better').t0;
  C.parm = l(1).word('Must').t0 - 0.12;                  // two-shot: he sniffs a bloom, a parmesan flake, a grudging smile
  B.sniff = l(1).word('parmesan').t0 - 0.1;
  B.thumb = l(1).b + 0.1;                                // the hero's relieved grin + wave, he walks on
  // -- MIA: "So. Zero dollars. No base. No Secret."
  C.school = l(2).a - 0.38;                              // whip to the school hallway, Mia's locker
  C.phone = l(2).word('Zero').t0 - 0.14;                 // insert: the phone, the empty base
  B.zero = l(2).word('Zero').t0;
  B.dollars = l(2).word('dollars').t0;
  B.noBase = l(2).word('base').t0 - 0.12;                // the camera glides over 8 empty pedestals + a tumbleweed
  C.mia = l(2).word('No', 1).t0 - 0.1;                   // Mia close-up, deadpan: "No Secret."
  B.noSecret = l(2).word('Secret').t0;
  // -- YOU: "Yeah. Total L."
  C.you = l(3).a - 0.08;
  B.totalL = l(3).word('L').t0;
  // -- MIA: "For what it's worth... I'd have pressed it too."  (the keychain)
  C.give = l(3).b + 0.08;                                // two-shot: she digs in her hoodie pocket, holds it out
  B.reach = l(4).a - 0.05;
  B.offer = l(4).word('worth').t0 - 0.2;
  C.palm = l(4).word('worth').t0 + 0.3;                  // insert: the tiny box-cat keychain drops into his palm
  B.drop = C.palm + 0.12;
  C.miaSoft = l(4).word("I'd").t0 - 0.16;                // Mia, a little embarrassed, looking away
  C.touched = l(4).b + 0.06;                             // the hero closes his hand round it, smiles
  // -- CHASE: "You rebirthed... with a SECRET? Bro. That's either the biggest L in history... or the biggest W."
  C.chase = l(5).a - 0.5;                                // Chase walks up, cap in his hands
  B.stop = l(5).a + 0.35;
  C.secret = l(5).word('with').t0 - 0.12;                // close-up, smash on SECRET (rainbow flash)
  B.chaseSecret = l(5).word('SECRET').t0;
  C.split = l(5).word('Bro').t0 - 0.12;                  // Chase between two halves: L (red, history) | W (green)
  B.bigL = l(5).word('L').t0;
  B.history = l(5).word('history').t0;
  B.or = l(5).word('or').t0;
  B.chaseW = l(5).word('W').t0;
  // -- SYSTEM: "Rebirth reward. Your very first brainrot."  (evening, the bedroom)
  C.evening = l(5).b + 0.02;                             // pixel wipe -> the bedroom, evening; he logs in, empty base
  B.reward = l(6).a - 0.05;                              // the REBIRTH REWARD card pops on the monitor
  C.monitor = l(6).word('Your').t0 - 0.12;               // the monitor fills the frame
  B.open = l(6).word('first').t0;                        // the gift box opens -> Scatolino
  C.pedestal = l(6).b + 0.08;                            // in the game: he lands on pedestal #1 (SCATOLINO · COMMON · $1/s)
  B.land = C.pedestal + 0.32;
  B.firstCoin = C.pedestal + 0.85;
  // -- the beat, then SCATOLINO: "Sca-to-li-NO!"  (Lulu's room: the shoe-box bed wiggles)
  C.luluRoom = l(7).a - 1.15;
  B.rustle = C.luluRoom + 0.2;
  C.box = l(7).a - 0.6;                                  // the shoe box close: ears peek out from under the towel
  B.ears = C.box + 0.1;
  B.peek = l(7).a - 0.3;
  B.sitUp = l(7).a + 0.02;
  B.hopOut = l(7).a + 1.02;                              // "...NO!" he hops out of bed
  // -- LULU: "He stayed! He STAYED!"
  C.lulu = l(8).a - 0.16;
  B.gasp = l(8).a - 0.12;
  B.leap = l(8).word('stayed').t0 + 0.1;
  C.hug = l(8).word('He', 1).t0 - 0.12;                  // she scoops him up and spins
  C.door = l(8).b + 0.1;                                 // the hero runs into the doorway
  B.arrive = C.door + 0.55;
  // -- NARRATOR: "He wasn't rare. He made one dollar a second. And he was worth more than all of it."
  C.rare = l(9).a - 0.12;                                // COMMON badge over him in Lulu's arms
  C.dollar = l(9).word('He', 1).t0 - 0.1;                // $1/s, one coin pops into the hero's palm
  B.coin = l(9).word('dollar').t0 - 0.05;
  C.scale = l(9).word('And').t0 - 0.12;                  // the balance: a mountain of gold vs. one tiny box -> it tips to him
  B.tip = l(9).word('worth').t0;
  B.all = l(9).word('all').t0;
  // -- YOU: "Hey, Lulu... is there room at the tea party for one more?"
  C.tea = l(10).a - 0.12;                                // the hero leans in Lulu's doorway; the tea party
  C.oneMore = l(10).word('is').t0 - 0.12;
  B.oneMore = l(10).word('one').t0;
  // -- LULU: "Only if you wear a hat."
  C.hat = l(11).a - 0.14;
  B.consider = l(11).a;
  B.hat = l(11).word('hat').t0;
  // -- the beat: the hero in the tiny hat sipping imaginary tea, Scatolino purring in his hat
  C.sip = l(11).b + 0.1;
  B.hatOn = C.sip + 0.05;
  B.teaSip = C.sip + 0.9;
  // -- YOU: "Biggest W ever."
  C.W = l(12).a - 0.12;
  B.finalW = l(12).word('W').t0;
  C.pull = l(12).b + 0.02;                               // crane back: the whole warm tea party, hand-off to SC 12
  return { START, END, C, B };
}

// ================================================================ camera
const camAt = (x, y, z = 1, sx = 960, sy = 540) => ({ x: x - 960 - (sx - 960) / z, y: y - 540 - (sy - 540) / z, zoom: z });
const camLerp = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), zoom: lerp(a.zoom, b.zoom, u) });
const withShake = (cam, t, t0, dur = 0.35, amp = 12) => { const s = K.shake(t, t0, dur, amp); return s.sx || s.sy ? { ...cam, sx: (cam.sx || 0) + s.sx, sy: (cam.sy || 0) + s.sy } : cam; };
const toScr = (cam, x, y) => { const z = cam.zoom ?? 1; return [960 + (cam.sx || 0) + (x - 960 - (cam.x || 0)) * z, 540 + (cam.sy || 0) + (y - 540 - (cam.y || 0)) * z]; };

// ================================================================ transitions
function whip(t, tc, dir = 1, dur = 0.16, col = '#FFF6E0') {
  const a = t - tc;
  if (a < 0 || a > dur) return '';
  const u = a / dur, k = 1 - u;
  let o = S.rect(0, 0, 1920, 1080, 0, { fill: col, opacity: f(0.5 * k * k) });
  let d = '';
  for (let i = 0; i < 16; i++) {
    const p = hash(i * 3.7 + tc) * 1080, len = 300 + 700 * hash(i * 5.1 + tc), w = 6 + 16 * hash(i * 1.3);
    const off = (hash(i * 7.9) * 2400 - 300) + dir * 900 * u;
    d += `M${f(off)} ${f(p)}h${f(len)}v${f(w)}h${f(-len)}Z`;
  }
  return o + S.path(d, { fill: '#FFFFFF', opacity: f(0.7 * k) });
}
const flash = (t, tc, dur = 0.22, k0 = 0.85, col = '#FFFFFF') => { const a = t - tc; return a < 0 || a > dur ? '' : S.rect(0, 0, 1920, 1080, 0, { fill: col, opacity: f(k0 * (1 - a / dur) ** 2) }); };
const veil = (k, col = '#000000') => (k > 0.001 ? S.rect(0, 0, 1920, 1080, 0, { fill: col, opacity: f(clamp(k, 0, 1)) }) : '');

// ================================================================ small drawings
const heart = (x, y, s, col = '#FF5F8F', w = 4) => S.path(F.heartPath(x, y, s), { fill: col, stroke: '#151515', 'stroke-width': w, 'stroke-linejoin': 'round' });
// hearts floating up from (x, y) from t0 (n of them, staggered), spread px
function hearts(t, t0, x, y, { n = 5, spread = 120, rise = 220, size = 22, life = 1.6, every = 0.3, seed = 1, k = 1, until = 1e9 } = {}) {
  if (k <= 0) return '';
  let o = '';
  const total = Math.ceil((Math.min(t, until) - t0) / every) + 1;
  for (let i = Math.max(0, total - n - 2); i < total; i++) {
    const born = t0 + i * every, a = t - born;
    if (a < 0 || a > life || born > until) continue;
    const u = a / life, hx = x + (hash(i * 3.3 + seed) - 0.5) * spread + Math.sin(a * 5 + i) * 10, hy = y - rise * ease.out(u);
    const sc = size * (0.6 + 0.5 * hash(i * 1.7 + seed)) * Math.min(1, a * 6) * (1 - 0.3 * u);
    o += S.g(heart(hx, hy, sc, i % 3 === 2 ? '#FF8FC0' : '#FF5F8F', 3.5), null, { opacity: f(k * (1 - seg(u, 0.7, 1))) });
  }
  return o;
}
// "prrr" purr marks: little wavy arcs on both sides of (x, y)
function purr(t, x, y, s = 1, k = 1) {
  if (k <= 0) return '';
  let o = '';
  for (let i = 0; i < 3; i++) {
    const ph = (t * 1.6 + i / 3) % 1, r = (30 + 50 * ph) * s, op = k * Math.sin(ph * Math.PI);
    for (const side of [-1, 1]) o += S.path(`M${f(x + side * r)} ${f(y - 18 * s)} q${f(side * 10 * s)} ${f(9 * s)} 0 ${f(18 * s)} q${f(-side * 10 * s)} ${f(9 * s)} 0 ${f(18 * s)}`, { ...ln(5 * s, '#151515'), opacity: f(op * 0.8) });
  }
  o += TF('prrr', x + 92 * s, y - 40 * s - Math.sin(t * 3) * 4 * s, 30 * s, '#8A5A3A', { opacity: f(k * (0.6 + 0.4 * Math.sin(t * 7))), transform: `rotate(-8 ${f(x + 92 * s)} ${f(y - 40 * s)})` });
  return o;
}
// soft warm glow: stacked translucent circles (no gradients)
function glow(x, y, r, col = '#FFE7A8', k = 1, n = 4) {
  if (k <= 0) return '';
  let o = '';
  for (let i = 0; i < n; i++) o += S.circle(x, y, r * (1 - i / (n + 0.5)), { fill: col, opacity: f(0.12 * k) });
  return o;
}
// sparkle stars around a point (twinkling)
function twinkle(t, pts, k = 1, col) {
  if (k <= 0) return '';
  return S.g(pts.map(([x, y, r], i) => F.sparkle(x, y, r * (0.55 + 0.45 * Math.abs(Math.sin(t * 5 + i * 1.7))), col)).join(''), null, k < 1 ? { opacity: f(k) } : {});
}

// a thought / memory bubble (dreamy cloud) centred (x, y) radius r; tail toward (tx, ty); inner drawn in local coords (0,0 = centre)
function memoryBubble(x, y, r, k, inner, tail = null) {
  if (k <= 0) return '';
  const sc = ease.outBack(clamp(k, 0, 1));
  const id = S.uid('s11mb');
  let puffs = '';
  const n = 9;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; puffs += `M${f(Math.cos(a) * r * 0.86 - r * 0.3)} ${f(Math.sin(a) * r * 0.78)} a${f(r * 0.3)} ${f(r * 0.3)} 0 1 0 ${f(r * 0.6)} 0 a${f(r * 0.3)} ${f(r * 0.3)} 0 1 0 ${f(-r * 0.6)} 0 Z `; }
  let g = S.path(puffs, { fill: '#FFFFFF', stroke: '#151515', 'stroke-width': 7 }) + S.ellipse(0, 0, r * 0.92, r * 0.82, { fill: '#FFFFFF' });
  g += S.clipDef(id, S.ellipse(0, 0, r * 0.88, r * 0.78)) + S.g(S.ellipse(0, 0, r, r, { fill: '#FFF3D6' }) + inner, null, { 'clip-path': `url(#${id})` });
  g += S.ellipse(0, 0, r * 0.88, r * 0.78, { fill: 'none', stroke: '#F1D9A8', 'stroke-width': 5 });
  let tl = '';
  if (tail) {
    const [tx, ty] = tail;
    for (let i = 0; i < 3; i++) { const u = 0.45 + i * 0.22, rr = r * (0.16 - i * 0.04); tl += S.circle(lerp(0, tx - x, u) * 1, lerp(0, ty - y, u), rr, ol('#FFFFFF', 5)); }
  }
  return S.g(S.g(tl + g, `scale(${f(sc)})`), `translate(${f(x)} ${f(y)})`, { opacity: f(clamp(k * 3, 0, 1)) });
}

// Mr. Grubb's enormous regrown petunias in their clay pot (anchor = pot bottom centre); s = actor scale; grow 0..1 (blooms swell)
function bigPot(x, y, s, t, grow = 1) {
  const cols = ['#FF5FA2', '#B06BFF', '#FFFFFF', '#FF4A6E', '#FF8AD0', '#FFB020', '#8A5CFF'];
  let g = '';
  const blooms = [[-210, -520, 150], [10, -640, 170], [220, -500, 150], [-90, -330, 120], [130, -320, 118], [-300, -330, 96], [320, -340, 92]];
  let st = '';
  blooms.forEach(([bx, by], i) => { const sw = Math.sin(t * 1.6 + i) * 10; st += `M${f(bx * 0.2)} -150 Q${f(bx * 0.55)} ${f((by - 150) / 2)} ${f(bx + sw)} ${f(by * (0.55 + 0.45 * grow))} `; });
  g += S.path(st, ln(18)) + S.path(st, ln(10, '#4FAF5E'));
  for (const [lx, ly, r, rot] of [[-150, -240, 70, -30], [150, -250, 74, 30], [-40, -200, 56, -10], [60, -210, 60, 20], [-250, -190, 50, -40], [250, -190, 50, 40]]) {
    g += S.ellipse(lx, ly, r, r * 0.48, { ...ol('#5DB85A', 6), transform: `rotate(${rot} ${lx} ${ly})` }) + S.path(`M${lx - r * 0.7} ${ly} L${lx + r * 0.7} ${ly}`, { ...ln(4, '#3E8E46'), transform: `rotate(${rot} ${lx} ${ly})` });
  }
  blooms.forEach(([bx, by, br], i) => {
    const sw = Math.sin(t * 1.6 + i) * 10, cx = bx + sw, cy = by * (0.55 + 0.45 * grow), r = br * (0.45 + 0.55 * grow) * (1 + 0.04 * Math.sin(t * 3 + i));
    const c = cols[i % cols.length];
    let d = '';
    for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2 - Math.PI / 2 + i * 0.4; d += `M${f(cx + Math.cos(a) * r * 0.55 - r * 0.5)} ${f(cy + Math.sin(a) * r * 0.52)} a${f(r * 0.5)} ${f(r * 0.5)} 0 1 0 ${f(r)} 0 a${f(r * 0.5)} ${f(r * 0.5)} 0 1 0 ${f(-r)} 0 Z `; }
    g += S.path(d, { fill: c, stroke: '#151515', 'stroke-width': 7 });
    let veins = '';
    for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2 - Math.PI / 2 + i * 0.4; veins += `M${f(cx + Math.cos(a) * r * 0.3)} ${f(cy + Math.sin(a) * r * 0.3)} L${f(cx + Math.cos(a) * r * 0.75)} ${f(cy + Math.sin(a) * r * 0.75)} `; }
    g += S.path(veins, ln(4, c === '#FFFFFF' ? '#E7C6F0' : '#151515', 0.25));
    g += S.circle(cx, cy, r * 0.24, ol('#FFE14D', 5)) + S.path(`M${f(cx - r * 0.55)} ${f(cy - r * 0.5)} q${f(r * 0.2)} ${f(-r * 0.22)} ${f(r * 0.5)} ${f(-r * 0.28)}`, ln(7, '#FFFFFF', 0.6));
  });
  // the pot
  g += S.path('M-170 -150 L170 -150 L136 0 L-136 0 Z', ol('#D9784A', 8)) + S.rect(-196, -186, 392, 54, 12, ol('#C2643A', 8)) + S.rect(70, -150, 46, 148, 0, { fill: '#000', opacity: 0.1 });
  g += T('GRUBB', 0, -58, 52, '#FFF1E0', { stroke: '#151515', 'stroke-width': 7, 'paint-order': 'stroke' });
  return S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(s)})`);
}

// a tumbleweed (centre, radius r, rotation deg)
function tumbleweed(x, y, r, rot) {
  let d = '';
  for (let i = 0; i < 7; i++) { const a = i * 0.9; d += `M${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)} Q${f(Math.cos(a + 2) * r * 0.3)} ${f(Math.sin(a + 2) * r * 0.3)} ${f(Math.cos(a + 3.3) * r)} ${f(Math.sin(a + 3.3) * r)} `; }
  return S.g(S.circle(0, 0, r, { fill: '#C9A36A', opacity: 0.35 }) + S.path(d, ln(r * 0.16, '#151515')) + S.path(d, ln(r * 0.08, '#B8894A')), `translate(${f(x)} ${f(y)}) rotate(${f(rot)})`);
}

// the hero's phone held sideways (landscape) with a landscape game picture; screen = (w, h) => svg in a w × h box
function phoneLand(x, y, s, rot, screen) {
  return X.phone({ x, y, s, rot: rot + 90, screen: (w, h) => S.g(screen(h, w), `matrix(0 -1 1 0 0 ${f(h)})`) });
}

// the balance scale (centre of the beam pivot at 0,0 local, ~1400 wide at s 1). tilt: −1 (left pan down) … +1 (right pan down)
// left = svg on the left pan (local, pan top at 0,0), right = svg on the right pan
function balance(x, y, s, tilt, left, right, t) {
  const ang = tilt * 16, a = (ang * Math.PI) / 180, arm = 520;
  const lx = -Math.cos(a) * arm, ly = -Math.sin(a) * arm, rx = Math.cos(a) * arm, ry = Math.sin(a) * arm;
  let g = '';
  // post + base
  g += S.path('M-200 560 Q0 500 200 560 L220 600 L-220 600 Z', ol('#C98A2E', 8)) + S.rect(-34, 0, 68, 560, 16, ol('#E0A43A', 8)) + S.rect(-20, 20, 14, 520, 7, { fill: '#FFE7A0', opacity: 0.7 });
  // beam
  g += S.g(S.rect(-arm - 20, -22, 2 * arm + 40, 44, 22, ol('#FFC93C', 8)) + S.rect(-arm, -14, 2 * arm, 10, 5, { fill: '#FFF4C4', opacity: 0.8 }), `rotate(${f(ang)})`);
  g += S.circle(0, 0, 44, ol('#FFC93C', 8)) + S.circle(0, 0, 18, ol('#B97A0E', 5)) + F.sparkle(-12, -14, 10, '#FFFFFF');
  // pans hang from the beam ends
  const pan = (px, py, inner) => {
    const by = py + 300;
    let p = S.path(`M${f(px)} ${f(py)} L${f(px - 190)} ${f(by)} M${f(px)} ${f(py)} L${f(px + 190)} ${f(by)}`, ln(8, '#B97A0E'));
    p += S.circle(px, py, 16, ol('#FFC93C', 6));
    p += S.g(inner, `translate(${f(px)} ${f(by - 6)})`);
    p += S.path(`M${f(px - 230)} ${f(by - 10)} Q${f(px)} ${f(by + 110)} ${f(px + 230)} ${f(by - 10)} Z`, ol('#FFC93C', 8)) + S.path(`M${f(px - 200)} ${f(by + 6)} Q${f(px)} ${f(by + 70)} ${f(px + 200)} ${f(by + 6)}`, ln(8, '#FFF4C4', 0.7));
    return p;
  };
  g += pan(lx, ly, left) + pan(rx, ry, right);
  return S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(s)})`);
}

module.exports = { times, camAt, camLerp, withShake, toScr, whip, flash, veil, heart, hearts, purr, glow, twinkle, memoryBubble, bigPot, tumbleweed, phoneLand, balance };
