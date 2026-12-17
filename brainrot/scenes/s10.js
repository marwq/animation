// SC 10 · REBIRTH (655.44–714.78). The dragon's noodle tail snakes in through the roof hole for the computer — Dad lunges with
// the giant barbecue fork and twirls it ("I got the noodle!"), gets yanked off his feet, dangling, heroic ("I GOT THE NOODLE!").
// Scatolino dives into the coin mountain, squeezes FLAT through the tunnels between buried brainrots (cutaway) and pops up on
// the keyboard; the screen: REBIRTH? / "You will lose everything." The list, as a montage synced to the words: the money
// mountain + $847,000,000 rolling, the SECRET at the window (Dad still hanging on), the best base on any server — "Gone."
// His paw over the key, a look back. "I kept saying 'just one more'..." (every brainrot card drifting by like a memory),
// "There's always one more." (NEXT SPAWN 0:00 -> another box). "Do it, buddy." — the jump, ENTER, white. "Rebirth complete."
// The monitor drinks the coin mountain (and the brainrots asleep on it) in rainbow rings, the noodle slips off Dad's fork, the
// dragon is slurped through the roof hole into the screen like a spaghetto (CHANT echo), the coil unwinds off the house. All
// over town the belt rolls backward (rush): the penguin waves, the sock spins, the fridge-rex burps ice cream, the river of
// coins rises as sparkles, every last "one more" pops into the screen. Last of all Scatolino himself rises out of Lulu's arms
// onto the belt; her hand misses; at the screen's edge he turns and waves. "Bye, buddy. Thanks for coming home." The pull,
// white — the monitor dark. "SCATOLINO!" — true silence in the tidy empty room. The house at night: $0/s. "...very, very
// quiet." Fade to black (-> SC 11).
// Every cut and beat comes from the voice (times() below — shared with audio/cues/gen_sc10.js).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const BR = require('../rig/brainrots');
const H = require('./sets_house');
const ST = require('./sets_town');
const CAST = require('../rig/cast');
const X = require('../rig/extras');
const E = require('./s09_env');
const { S, f, clamp, lerp, ease, seg, bump, hash, ln } = K;
const V = K.V;
const { camAt, camLerp, camMove, withShake, toScr, whip, flash } = E;

// ================================================================ times (from the voice only)
function times(V) {
  const { L } = V;
  const m = (i) => L('10.' + i);
  const START = V.scene('SC 10').start, END = V.scene('SC 11').start;
  const C = {}, B = {};
  // 10.0 DAD "I got the noodle! I GOT THE NOODLE!" (+1.5 s)
  C.fork = START;
  B.stab = m(0).word('got').t0;
  B.twirl = m(0).word('noodle').t0 - 0.1;
  C.tug = m(0).word('I', 1).t0 - 0.15;
  B.yank = C.tug + 0.12;
  B.got = m(0).word('GOT', 1).t0;
  // the dive + the tunnel + the pop (in the 2.1 s before the SYSTEM line)
  C.dive = m(0).b + 0.15;
  B.dive = C.dive + 0.38;
  C.tunnel = m(0).b + 0.8;
  C.pop = m(1).a - 0.5;
  B.pop = m(1).a - 0.36;
  // 10.1 SYSTEM "Rebirth? You will lose everything."
  C.dialog = m(1).a - 0.05;
  B.every = m(1).word('everything').t0;
  // 10.2 NARRATOR "Eight hundred forty-seven million dollars. One Secret. The best base on any server. Gone." (+1 s)
  C.money = m(2).a - 0.12;
  B.eight = m(2).word('Eight').t0; B.dollars = m(2).word('dollars').t0;
  C.secret = m(2).word('One').t0 - 0.12;
  B.secret = m(2).word('Secret').t0;
  C.base = m(2).word('The').t0 - 0.1;
  B.best = m(2).word('best').t0; B.server = m(2).word('server').t0;
  C.gone = m(2).word('Gone').t0 - 0.3;
  B.gone = m(2).word('Gone').t0;
  C.paw = m(2).b + 0.3;
  // 10.3 YOU "I kept saying 'just one more.' There's always one more."
  C.oneMore = m(3).a - 0.12;
  B.just = m(3).word('just').t0; B.more1 = m(3).word('more').t0;
  C.always = m(3).word("There's").t0 - 0.12;
  B.spawn = m(3).word('one', 1).t0;
  // 10.4 YOU "Do it, buddy." (+1.5 s)
  C.doIt = m(4).a - 0.35;
  B.nod = m(4).word('buddy').t0;
  C.jump = m(4).b + 0.2;
  B.crouch = C.jump + 0.12; B.leap = C.jump + 0.42; B.press = m(5).a - 0.42;
  // 10.5 SYSTEM "Rebirth complete."
  C.complete = m(5).a - 0.12;
  B.release = m(5).a + 0.55;            // the noodle slips off Dad's fork
  // 10.6 CHANT "Spaghettone... Dragone..."
  C.slurp = m(6).a - 0.2;
  B.slurp0 = m(6).a - 0.1;
  C.slurpExt = m(6).word('Dragone').t0 - 0.05;
  // 10.7 NARRATOR "All over town, the belt rolled backward. Every brainrot. Every coin. Every single 'one more.'" (+3 s)
  C.allTown = m(7).a - 0.1;
  C.belt = m(7).word('the').t0 - 0.1;
  C.every1 = m(7).word('Every').t0 - 0.12;
  B.burp = m(7).word('brainrot').t0 + 0.1;
  C.coin = m(7).word('Every', 1).t0 - 0.1;
  B.coin = m(7).word('coin').t0;
  C.oneMoreBelt = m(7).word('Every', 2).t0 - 0.12;
  B.one = m(7).word('one').t0; B.more = m(7).word('more').t0;
  C.last = m(7).b + 0.3;
  B.glow = C.last + 0.2; B.slip = C.last + 0.75;
  C.reach = m(7).b + 1.75;
  // 10.8 YOU "Bye, buddy. Thanks for coming home." (+1.5 s)
  C.bye = m(8).a - 0.15;
  C.wave = m(8).word('Thanks').t0 - 0.2;
  B.into = m(8).b + 0.35;
  B.white = B.into + 0.75;
  // 10.9 LULU "SCATOLINO!" (+2 s)
  C.dark = m(9).a - 0.55;
  C.silence = m(9).b + 0.4;
  // 10.10 NARRATOR "The base was empty. Zero dollars a second. And it was very, very quiet."
  C.empty = m(10).a - 0.1;
  B.zero = m(10).word('Zero').t0;
  C.quiet = m(10).word('And').t0 - 0.15;
  B.fade = END - 0.85;
  return { START, END, C, B };
}
const TM = times(V);
const { START, END, C, B: BT } = TM;

let VOL_OFF = false;
// the body-volume filter is off for every rig character here: its look is subtle and its cost is the biggest item of a
// frame with 4-5 characters (perf budget)
const actor = (name, t, pose = {}, act) => K.actor(name, t, pose.volume === undefined ? { ...pose, volume: false } : pose, act);
const sca = (o) => BR.scatolino(o);
const PJ = { pajamas: true, hood: 'down' };

// ================================================================ the bedroom through the scene
const POS = { dad: 330, you: 610, lulu: 870, mia: 1335, chase: 1590 };
const M = H.SPOTS.bedroom.monitor, KB = H.SPOTS.bedroom.keyboard;
const BELT = H.SPOTS.bedroom.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
const BGEO = B.beltGeom(BELT, 70);
// how buried the computer is: 1 until "Rebirth complete", then the monitor drinks the mountain
const buriedAt = (t) => 1 - ease.inOut(seg(t, C.complete + 0.15, C.slurp + 1.4));
function room(t, extra = {}) {
  if (t >= BT.white) return { time: 'night', empty: true, monitor: 'off', clock: '00:59', ...extra };
  const b = buriedAt(t);
  const o = { time: 'night', storm: t < C.slurpExt, roofHole: 1, buried: b, dig: b > 0.02 ? ease.out(seg(t, BT.pop - 0.2, BT.pop + 0.2)) : 0, win: t > C.complete ? 1 : 0, clock: '00:52' };
  if (t > BT.pop - 0.1 && t < C.complete) { o.screen = (w, h) => H.frameIn(B.rebirthDialog({ t, k: 1, list: seg(t, BT.every, BT.every + 0.8), press: seg(t, BT.press, BT.press + 0.3), dim: 1, lose: LOSE }), w, h); o.glowCol = 'purple'; }
  if (t >= C.complete) { o.screen = (w, h) => vortex(w, h, t, seg(t, C.complete, C.complete + 0.4)); o.glowCol = 'rainbow'; o.glow = 1; }
  return { ...o, ...extra };
}
// the monitor during the rebirth: a rainbow vortex pulling inward
function vortex(w, h, t, k = 1) {
  let g = S.rect(-w / 2, -h / 2, w, h, 0, { fill: '#1A0A3A' });
  const cols = ['#FF3D6E', '#FFB020', '#FFE14D', '#3DDC84', '#3D8BFF', '#A24BFF'];
  for (let i = 0; i < 9; i++) {
    const r = (1 - ((t * 0.9 + i / 9) % 1)) * w * 0.75;
    g += S.ellipse(0, 0, r, r * 0.62, { fill: 'none', stroke: cols[i % 6], 'stroke-width': f(10 + r * 0.05), opacity: f(0.7 * k) });
  }
  return g + S.ellipse(0, 0, w * 0.16, w * 0.1, { fill: '#FFFFFF', opacity: f(0.9 * k) });
}
// the brainrots asleep on the coin mountain (from SC 08): sucked into the screen one by one on "Rebirth complete"
const sleepers = (t) => E.sleepers(t, (i) => ease.in(seg(t, C.complete + 0.1 + i * 0.12, C.complete + 0.8 + i * 0.12)), [M.cx, M.cy]);
// Dad: before the stab 'raised' fork, then dangling from the noodle until it slips off; afterwards on his butt
function dadPose(t) {
  if (t < BT.stab) {
    const lunge = ease.out(seg(t, C.fork, BT.stab));
    return { x: lerp(POS.dad - 60, POS.dad + 40, lunge), y: 990, s: 0.5, t, pajamas: true, bbqFork: true, noodle: 0, lean: 8 * lunge, face: 'determined' };
  }
  if (t < BT.yank) {
    const tw = seg(t, BT.twirl - 0.2, BT.twirl + 0.5);
    return { x: POS.dad + 40, y: 990, s: 0.5, t, pajamas: true, bbqFork: true, noodle: tw, noodleDir: 20, lean: 6, rot: 4 * Math.sin(t * 20) * tw, face: 'determined' };
  }
  if (t < BT.release) {
    const lift = ease.outBack(seg(t, BT.yank, BT.yank + 0.45));
    const kick = Math.sin(t * 13);
    return { x: POS.dad + 70 + 10 * Math.sin(t * 2), y: 990, s: 0.5, t, pajamas: true, bbqFork: 'pull', flip: true, noodle: 1, noodleDir: -30, lift: 170 * lift + 12 * Math.sin(t * 3), rot: -16 * lift + 3 * Math.sin(t * 2.6), legL: 30 * kick, legR: -30 * kick, kneeL: 30 + 20 * kick, kneeR: 30 - 20 * kick, face: 'determined' };
  }
  // dropped: on his butt, legs up
  const fall = seg(t, BT.release, BT.release + 0.35);
  const sit = ease.in(fall);
  return { x: POS.dad + 70, y: 990, s: 0.5, t, pajamas: true, lift: 170 * (1 - sit), legL: 70 * sit, legR: 60 * sit, kneeL: 20, kneeR: 30, bodyY: 150 * sit, rot: -10 * sit, armL: 60, armR: 40, face: fall < 1 ? 'scared' : 'dizzy' };
}
// the dragon's tail: from the roof hole down to Dad's fork (or reaching for the computer before the stab)
function tailSvg(t, dp) {
  if (t >= BT.release + 0.25) return '';
  const top = [[1020, -900], [920, -360], [840, 40]];
  let end;
  if (t < BT.stab) {
    const r = ease.out(seg(t, C.fork - 1.1, C.fork + 0.4));
    end = [[lerp(800, 730, r), lerp(150, 330, r) + 20 * Math.sin(t * 5)], [lerp(780, 660, r), lerp(200, 440, r) + 30 * Math.sin(t * 4)]];
  } else if (t < BT.release) {
    const tip = CAST.anchor('dad', dp, 'forkTip');
    end = [[lerp(800, tip[0], 0.45), lerp(250, tip[1], 0.45) + 25 * Math.sin(t * 6)], [tip[0], tip[1]]];
  } else {
    const u = ease.in(seg(t, BT.release, BT.release + 0.25));
    end = [[lerp(700, M.cx, u), lerp(300, M.cy, u)], [lerp(600, M.cx, u), lerp(420, M.cy, u)]];
  }
  return E.dragonTail(t, E.wiggle([...top, ...end], t, 12, 4), 0.22);
}
function heroHolding(t, o = {}) {
  const yp = { x: POS.you, y: 990, s: 0.5, t, ...PJ, turn: 0.4, armL: 25, armR: 25, bendL: -110, bendR: -110, face: { name: 'scared', eyes: { look: [-0.4, -0.6] } }, ...o };
  const hl = CAST.handPos('you', yp, -1), hr = CAST.handPos('you', yp, 1);
  return actor('you', t, yp, { arms: false }) + sca({ x: (hl[0] + hr[0]) / 2, y: (hl[1] + hr[1]) / 2 + 22, s: 0.5, t, face: o.scaFace || 'scared', look: [-0.5, -0.8], shadow: false });
}
function bystanders(t, o = {}) {
  let g = '';
  if (o.lulu !== false) g += actor('lulu', t, { x: POS.lulu, y: 990, s: 0.5, t, turn: -0.3, armL: 30, armR: 30, face: o.luluFace || { name: 'scared', eyes: { look: [-0.6, -0.5] } } });
  if (o.mia !== false) g += actor('mia', t, { x: POS.mia, y: 990, s: 0.5, t, turn: -0.5, face: o.miaFace || { name: 'shocked', eyes: { look: [-1, -0.4] } } });
  if (o.chase !== false) g += actor('chase', t, { x: POS.chase, y: 990, s: 0.5, t, turn: -0.5, face: o.chaseFace || { name: 'shocked', eyes: { look: [-1, -0.4] } } });
  return g;
}
const eyeOutside = (t, o = {}) => BR.spaghettone({ x: 1720, y: 330, s: 0.5, t, pose: 'peek', headAng: -8, face: o.face || 'hungry', jaw: o.jaw ?? 0.3 });
const LOSE = ['$847,000,000', '1 SECRET', 'BEST BASE ON ANY SERVER', 'EVERY BRAINROT'];

// ================================================================ SHOTS
// 1 — "I got the noodle!" — the tail snakes down from the roof hole for the computer; Dad lunges in with the giant barbecue
// fork, stabs and twirls it round like spaghetti
function shotFork(t) {
  const cam = withShake(camMove(t, C.fork, C.tug, camAt(560, 560, 1.45), camAt(560, 520, 1.62)), t, BT.stab, 0.3, 10);
  const dp = dadPose(t);
  let chars = heroHolding(t) + actor('dad', t, dp, { arms: false });
  const tw = bump(t, BT.twirl - 0.2, BT.twirl + 0.6);
  if (tw > 0.02) { const tip = CAST.anchor('dad', dp, 'forkTip'); chars += S.path(`M${f(tip[0] - 70)} ${f(tip[1] + 10)} a70 30 0 1 0 140 0 M${f(tip[0] - 50)} ${f(tip[1] + 50)} a50 22 0 1 0 100 0`, { ...ln(6, '#FFFFFF', 0.7 * tw), transform: `rotate(${f(t * 900)} ${f(tip[0])} ${f(tip[1] + 20)})` }); }
  return E.bedroom(t, cam, room(t), { mid: sleepers(t) + tailSvg(t, dp), chars, outside: eyeOutside(t) }) + whip(t, C.fork, 1, 0.14);
}
// 2 — "I GOT THE NOODLE!" — the noodle yanks: Dad flies off his feet, dangling from the fork, legs kicking, heroic
function shotTug(t) {
  const zoom = lerp(1.12, 1.42, ease.outBack(seg(t, BT.got - 0.05, BT.got + 0.2)));
  const cam = withShake(camAt(700, 520, zoom), t, BT.yank, 0.5, 18);
  const dp = dadPose(t);
  const chars = heroHolding(t, { face: { name: 'shocked', eyes: { look: [-0.6, -0.8] } } }) + bystanders(t, { chase: false }) + actor('dad', t, dp, { arms: false, energy: 1.4 });
  return E.bedroom(t, cam, room(t), { mid: sleepers(t) + tailSvg(t, dp), chars, outside: eyeOutside(t, { face: 'angry', jaw: 0.6 }) }) + whip(t, C.tug, 1, 0.1);
}
// 3 — the dive: the hero kneels, sets Scatolino down at the foot of the mountain; a nod — and he dives in head first
function shotDive(t) {
  const cam = camMove(t, C.dive, C.tunnel, camAt(760, 800, 2.3), camAt(790, 790, 2.6));
  const yp = { x: POS.you + 40, y: 990, s: 0.5, t, ...PJ, turn: 0.5, legL: 16, legR: -12, kneeL: 108, kneeR: 100, bodyY: 190, armL: 40, armR: 50, bendL: -30, bendR: -20, face: { name: 'determined', eyes: { look: [0.8, 0.4] } } };
  const sx = 820, sy = 960;
  const dv = seg(t, BT.dive, BT.dive + 0.3);
  let me = '';
  if (dv < 1) {
    const nod = bump(t, BT.dive - 0.3, BT.dive - 0.05);
    const x = lerp(sx, sx + 80, ease.in(dv)), y = sy - Math.sin(dv * Math.PI) * 70 + 40 * dv * dv;
    me = sca({ x, y, s: 0.62, t, pose: dv > 0 ? 'hop' : 'stand', hop: 0.5, flip: true, face: 'determined', look: dv > 0 ? null : [0.8, -1], flat: 0.6 * dv, flatAxis: 'x', lean: 8 * nod });
    if (dv > 0) me = S.g(me, `rotate(${f(40 * dv)} ${f(x)} ${f(y)})`);
  }
  let near = '';
  if (dv > 0.6) near += B.coinBurst({ x: sx + 90, y: 900, age: t - (BT.dive + 0.2), n: 22, power: 700, spread: 0.9, r: 16, seed: 12, floorY: 990 });
  return E.bedroom(t, cam, room(t), { chars: actor('you', t, yp, { arms: false }) + me, near }) + whip(t, C.dive, 1, 0.1);
}
// 4 — the cutaway: inside the coin mountain he squeezes FLAT through the tunnels between sleeping brainrots, up to the light
function shotTunnel(t) {
  const u = ease.inOut(seg(t, C.tunnel - 0.1, C.pop + 0.05));
  const p = E.tunnelAt(u), q = E.tunnelAt(Math.min(1, u + 0.02));
  const dir = q.x >= p.x;
  const narrow = clamp((90 - p.w) / 40, 0, 1);
  const cam = { x: (p.x - 960) * 0.25, y: (p.y - 540) * 0.25, zoom: 1.12 };
  let g = K.view(cam, E.tunnel(t, u), 1);
  const [sx, sy] = toScr(cam, p.x, p.y);
  const ang = (p.ang * 180) / Math.PI;
  const me = sca({ x: 0, y: 26, s: 1.1, t, pose: 'walk', flip: dir, face: narrow > 0.3 ? 'squish' : 'determined', flat: narrow, flatAxis: Math.abs(Math.sin(p.ang)) > 0.6 ? 'x' : 'y', shadow: false });
  g += S.g(me, `translate(${f(sx)} ${f(sy)}) rotate(${f(dir ? ang : ang - 180)})`);
  g += S.g(S.path('M-140 -20 h-120 M-150 20 h-160', ln(6, '#FFE9A8', 0.5)), `translate(${f(sx)} ${f(sy)}) rotate(${f(ang)})`);
  return g + E.edgeDark(0.7) + whip(t, C.tunnel, 'up', 0.12);
}
// 5 — he pops up out of the coins in the keyboard cave; the keys light up; the buried screen wakes
function shotPop(t) {
  const cam = camMove(t, C.pop, C.dialog, camAt(980, 560, 2.7), camAt(980, 540, 2.95));
  const pk = ease.outBack(seg(t, BT.pop - 0.05, BT.pop + 0.25));
  const y = lerp(KB.y + 70, KB.y, pk);
  const mid = sca({ x: KB.x, y, s: 0.62, t, pose: 'stand', face: pk < 0.9 ? 'squish' : 'excited', look: [0, -1], shadow: false, dusty: 0.3 });
  let top = '';
  const age = t - BT.pop;
  if (age > 0) top += B.coinBurst({ x: KB.x, y: KB.y - 10, age, n: 18, power: 600, spread: 1.2, r: 9, seed: 21, floorY: KB.y + 20 });
  if (age > 0 && age < 0.4) top += S.ellipse(KB.x, KB.y - 6, 120 + 300 * age, 40 + 60 * age, { fill: 'none', stroke: '#7CF7FF', 'stroke-width': f(10 * (1 - age / 0.4)), opacity: f(1 - age / 0.4) });
  return E.bedroom(t, cam, room(t), { mid: sleepers(t) + mid, top }) + flash(t, BT.pop + 0.1, 0.2, 0.4, '#C8F8FF') + whip(t, C.pop, 'up', 0.1);
}
// the monitor as a full-screen insert: the game behind, a bezel
function screenInsert(inner) {
  let g = inner;
  g += S.path('M-20 -20 H1940 V1100 H-20 Z M70 60 H1850 V1020 H70 Z', { fill: '#120F1C', 'fill-rule': 'evenodd' }) + S.rect(70, 60, 1780, 960, 26, { fill: 'none', stroke: '#2A2638', 'stroke-width': 10 });
  return g + S.path('M90 80 L520 80 L200 1000 L90 1000 Z', { fill: '#FFFFFF', opacity: 0.04 });
}
// 6 — "Rebirth? You will lose everything." — inside the screen: the base behind, the REBIRTH? dialog, the rows on "everything"
function shotDialog(t) {
  const u = seg(t, C.dialog, C.money);
  const game = B.gameScreen({ t, detail: 'lo', event: 'lucky', cash: 847000000, cam: { x: 960, y: 540, zoom: 1 + 0.1 * u } });
  const dlg = B.rebirthDialog({ t, k: seg(t, C.dialog - 0.1, C.dialog + 0.35), list: seg(t, BT.every - 0.05, BT.every + 0.9), dim: 0.7, s: lerp(0.92, 1.0, ease.out(u)), lose: LOSE });
  let g = screenInsert(game + dlg);
  const l1 = V.L('10.1');
  g += B.systemMsg({ line: l1, kind: 'warn', t, y: 130, s: 0.85, k: seg(t, l1.a - 0.25, l1.a), out: seg(t, l1.b + 0.3, l1.b + 0.5) });
  g += sca({ x: 1660, y: 1060, s: 1.4, t, face: 'shocked', look: [-0.6, -1], shadow: false });
  return g + flash(t, C.dialog, 0.18, 0.5) + whip(t, C.dialog, 'up', 0.1);
}
// 7 — "Eight hundred forty-seven million dollars." — tilt up the coin mountain, the CASH plaque rolling to $847,000,000
function shotMoney(t) {
  const u = seg(t, C.money, C.secret);
  const cam = camLerp(camAt(900, 760, 1.45), camAt(900, 330, 1.2), ease.inOut(u));
  let o = E.bedroom(t, cam, room(t), { mid: sleepers(t), chars: actor('you', t, { x: POS.you, y: 990, s: 0.5, t, ...PJ, view: 'back' }) + actor('lulu', t, { x: POS.lulu, y: 990, s: 0.5, t, view: 'back' }) });
  o += B.coinRain({ t, density: 0.15, rect: [0, -100, 1920, 1200], r: 15, seed: 4 });
  o += B.cashCounter({ x: 960, y: 150, anchor: 'center', value: 847000000, from: 0, roll: seg(t, BT.eight, BT.dollars + 0.2), t, s: 1.1, k: seg(t, C.money, C.money + 0.3), perSec: 1002826 });
  o += E.lossRow(LOSE[0], seg(t, BT.dollars, BT.dollars + 0.3), 960, 860, 1, t);
  return o + whip(t, C.money, -1, 0.12);
}
// 8 — "One Secret." — the window: the SECRET's meatball eye, Dad still dangling from the noodle; the SECRET plate slams
function shotSecret(t) {
  const cam = withShake(camMove(t, C.secret, C.base, camAt(1120, 470, 1.08), camAt(1180, 460, 1.18)), t, BT.secret, 0.3, 10);
  const dp = dadPose(t);
  let o = E.bedroom(t, cam, room(t), { outside: eyeOutside(t, { face: 'grin' }), mid: sleepers(t) + tailSvg(t, dp), chars: actor('dad', t, dp, { arms: false }) + heroHolding(t, { face: { name: 'sad', eyes: { look: [1, -0.4] } } }) });
  const [ex, ey] = toScr(cam, 1745, 250, 0.8);
  o += B.nameplate({ key: 'spaghettone', x: ex - 60, y: ey - 20, s: 1.15, t, k: seg(t, BT.secret - 0.25, BT.secret + 0.15) });
  o += E.lossRow(LOSE[1], seg(t, BT.secret + 0.1, BT.secret + 0.4), 960, 860, 1, t);
  return o + whip(t, C.secret, 1, 0.12);
}
// 9 — "The best base on any server." — the game: the full base, a push across the pedestals, #1 ribbon, the row
function shotBase(t) {
  const u = seg(t, C.base, C.gone);
  const game = B.gameScreen({ t, detail: 'hi', event: 'lucky', cash: 847000000, cam: { x: lerp(700, 1200, ease.inOut(u)), y: 560, zoom: lerp(1.5, 1.7, u) }, players: [] });
  let g = screenInsert(game);
  const rk = ease.outBack(seg(t, BT.best - 0.1, BT.best + 0.25));
  if (rk > 0) g += S.g(B.jelly(-330, -56, 660, 112, 40, '#FFB020', { lip: 10, stripe: true }) + B.chunky('#1 BASE · ALL SERVERS', 0, 20, 56, '#FFFFFF'), `translate(960 230) scale(${f(rk)}) rotate(-3)`);
  g += E.lossRow(LOSE[2], seg(t, BT.server, BT.server + 0.3), 960, 860, 0.92, t);
  return g + whip(t, C.base, -1, 0.12);
}
// 10 — "Gone." — back on the dialog, everything crossed out; slow push on the rainbow REBIRTH button, the room goes dark
function shotGone(t) {
  const u = seg(t, C.gone, C.paw);
  const game = B.gameScreen({ t, detail: 'lo', event: 'lucky', cash: 847000000 });
  const dlg = B.rebirthDialog({ t, k: 1, list: 1, dim: 0.85, lose: LOSE });
  let g = S.g(screenInsert(game + dlg), `translate(960 640) scale(${f(lerp(1.05, 1.35, ease.inOut(u)))}) translate(-960 -640)`);
  g += E.fill('#0A0618', 0.35 * seg(t, BT.gone, BT.gone + 0.5));
  return g + E.edgeDark(0.6) + whip(t, C.gone, 1, 0.1);
}
// 11 — his paw raised over the ENTER key... he looks back over his shoulder at the hero
function shotPaw(t) {
  const cam = camMove(t, C.paw, C.oneMore, camAt(985, 520, 3.1), camAt(985, 525, 3.4));
  const lookBack = seg(t, C.paw + 0.25, C.paw + 0.5);
  const mid = sca({ x: KB.x + 10, y: KB.y, s: 0.68, t, pose: 'wave', turn: lerp(0.3, -0.75, lookBack), face: lookBack > 0.5 ? 'sad' : 'determined', look: lookBack > 0.5 ? [-1, 0] : [0.2, -0.6], shadow: false });
  return E.bedroom(t, cam, room(t), { mid }) + E.edgeDark(0.6) + whip(t, C.paw, -1, 0.1);
}
// 12 — "I kept saying 'just one more.'" — the hero, the screen light on his face, every card he ever wanted drifting by
const MEM = ['pancakini', 'calzino', 'frigorifero', 'lampadina', 'spaghettone', 'tostapane', 'cactusko', 'ombrellino'];
function shotOneMore(t) {
  const u = seg(t, C.oneMore, C.always);
  const cam = camLerp(camAt(POS.you, 620, 2.35), camAt(POS.you, 625, 2.6), ease.inOut(u));
  const pose = { x: POS.you, y: 990, s: 0.5, t, ...PJ, turn: 0.15, armL: 12, armR: 12, face: { name: 'sad', eyes: { look: [0.5, -0.3], upper: 0.25 } } };
  let o = E.bedroom(t, cam, room(t), { chars: actor('you', t, pose, { arms: false, energy: 0.35 }) });
  o += E.fill('#0C0820', 0.35);
  o += E.memoryCards(t, seg(t, BT.just - 0.2, BT.more1 + 0.6), MEM, { cx: 960, cy: 470, rx: 700, ry: 380, s: 0.3 });
  o += S.ellipse(1150, 380, 420, 380, { fill: '#B48CFF', opacity: 0.08 });
  return o + E.edgeDark(0.7) + whip(t, C.oneMore, 1, 0.1);
}
// 13 — "There's always one more." — the game's belt: NEXT SPAWN runs down to 0:00 and another mystery rides out: +1 MORE
function shotAlways(t) {
  const u = seg(t, C.always, C.doIt);
  const sec = Math.max(0, Math.ceil(BT.spawn - t));
  const game = B.gameScreen({ t, detail: 'hi', event: 'lucky', cash: 847000000, cam: { x: 520, y: 420, zoom: lerp(1.8, 2.0, u) }, belt: [{ key: 'gommarello', x: (t - C.always) * 180 + 200 }, { key: 'tostapane', x: (t - BT.spawn) * 260 + 120 }], players: [] });
  let g = screenInsert(game);
  g += B.nextSpawn({ x: 960, y: 200, sec, t, s: 1.25, k: seg(t, C.always, C.always + 0.3) });
  const pk = ease.outBack(seg(t, BT.spawn, BT.spawn + 0.3));
  if (pk > 0) g += S.g(B.jelly(-230, -50, 460, 100, 36, '#FF5FA8', { lip: 10 }) + B.chunky('+1 MORE', 0, 20, 60, '#FFFFFF'), `translate(960 380) scale(${f(pk)}) rotate(-4)`);
  return g + E.edgeDark(0.5) + whip(t, C.always, -1, 0.1);
}
// 14 — "Do it, buddy." — the hero and Lulu, a firm warm nod; on the keyboard he nods back
function shotDoIt(t) {
  const cam = camMove(t, C.doIt, C.jump, camAt(800, 600, 1.65), camAt(820, 590, 1.8));
  const nod = bump(t, BT.nod, BT.nod + 0.4);
  let chars = actor('you', t, { x: POS.you, y: 990, s: 0.5, t, ...PJ, turn: 0.45, headY: 10 * nod, face: { name: 'happy', eyes: { look: [1, -0.2] }, fx: ['tears'] } });
  chars += actor('lulu', t, { x: POS.lulu - 60, y: 990, s: 0.5, t, turn: 0.4, armL: 22, armR: 22, bendL: -120, bendR: -120, crying: 0.6, face: { name: 'sad', eyes: { look: [1, -0.6] } } }, { arms: false });
  const back = bump(t, BT.nod + 0.3, BT.nod + 0.7);
  const mid = sca({ x: KB.x + 10, y: KB.y, s: 0.62, t, turn: -0.6, face: 'determined', look: [-1, 0.2], lean: 6 * back, shadow: false });
  return E.bedroom(t, cam, room(t), { mid: sleepers(t) + mid, chars }) + whip(t, C.doIt, 1, 0.1);
}
// 15 — the jump: a crouch, up up up — and SLAM on ENTER (RGB burst, the dialog pressed, flash)
function shotJump(t) {
  const cam = withShake(camMove(t, C.jump, C.complete, camAt(985, 520, 2.8), camAt(985, 540, 3.1)), t, BT.press, 0.4, 16);
  const cr = bump(t, BT.crouch, BT.leap);
  const air = seg(t, BT.leap, BT.press);
  const h = air < 1 ? Math.sin(air * Math.PI) * 120 : 0;
  const land = bump(t, BT.press, BT.press + 0.3);
  const me = sca({ x: KB.x + 10, y: KB.y - h, s: 0.68, t, pose: air > 0 && air < 1 ? 'hop' : 'stand', hop: 0.4, face: land > 0.1 ? 'squish' : 'determined', flat: 0.45 * land + 0.2 * cr, flatAxis: 'y', shadow: false, turn: -0.2 });
  let top = '';
  const age = t - BT.press;
  if (age > 0 && age < 0.5) top += S.ellipse(KB.x, KB.y - 8, 80 + 500 * age, 24 + 100 * age, { fill: 'none', stroke: '#FF6FD8', 'stroke-width': f(14 * (1 - age / 0.5)), opacity: f(1 - age / 0.5) }) + S.ellipse(KB.x, KB.y - 8, 60 + 360 * age, 18 + 70 * age, { fill: 'none', stroke: '#7CF7FF', 'stroke-width': f(10 * (1 - age / 0.5)), opacity: f(1 - age / 0.5) });
  let o = E.bedroom(t, cam, room(t), { mid: me, top });
  if (age > 0) o += K.bang('ENTER!', 1300, 300, seg(t, BT.press, BT.press + 0.2), 110, -8, '#FFE14D');
  return o + flash(t, BT.press + 0.05, 0.3, 0.9) + whip(t, C.jump, -1, 0.1);
}
// 16 — "Rebirth complete." — the monitor drinks the coin mountain (and the sleepers) in rainbow rings; the noodle slips off
// Dad's fork and he drops
function shotComplete(t) {
  const cam = withShake(camMove(t, C.complete, C.slurp, camAt(960, 560, 1.0), camAt(960, 520, 0.92)), t, BT.release + 0.3, 0.3, 8);
  const dp = dadPose(t);
  let chars = actor('dad', t, dp, { arms: false });
  chars += heroHolding(t, { lean: 6 * seg(t, C.complete, C.complete + 0.5), face: { name: 'amazed', eyes: { look: [0.6, -0.6] } }, scaFace: 'amazed' });
  chars += bystanders(t, { luluFace: { name: 'amazed', eyes: { look: [0.6, -0.6] } }, miaFace: { name: 'amazed', eyes: { look: [-0.6, -0.6] } }, chaseFace: { name: 'amazed', eyes: { look: [-0.6, -0.6] } } });
  let top = '';
  const b = buriedAt(t);
  if (b > 0.02) for (let i = 0; i < 5; i++) { const sd = Math.floor(t * 3); top += B.coinFly({ from: [lerp(560, 1400, hash(i * 3.3 + sd)), lerp(880, 880 - 700 * b, hash(i * 7.1 + sd))], to: [M.cx, M.cy], age: (t * 3 + i * 0.2) % 1, dur: 0.8, n: 5, stagger: 0.05, arc: -120, r: 14, seed: i + sd * 7 }); }
  let o = E.bedroom(t, cam, room(t), { mid: sleepers(t) + tailSvg(t, dp), chars, top, outside: eyeOutside(t, { face: 'surprised', jaw: 0.7 }) });
  const [mx, my] = toScr(cam, M.cx, M.cy);
  o += E.pullRings(mx, my, t, seg(t, C.complete, C.complete + 0.4));
  const l5 = V.L('10.5');
  o += B.systemMsg({ line: l5, kind: 'event', t, y: 140, s: 0.9, k: seg(t, l5.a - 0.25, l5.a), out: seg(t, l5.b + 0.25, l5.b + 0.5) });
  return o + flash(t, C.complete, 0.4, 0.9);
}
// 17 — "Spaghettone... Dragone..." — the dragon is slurped through the roof hole into the screen like one long noodle; the
// CHANT fades in echoes; Dad on his butt, dizzy
const SLURP_PATH = [[0, 0], [-120, -420], [-420, -760], [-700, -1300], [-500, -2000], [200, -2600], [900, -2900]];
function shotSlurp(t) {
  const cam = camMove(t, C.slurp, C.slurpExt, camAt(960, 420, 0.8), camAt(960, 430, 0.88));
  const sl = lerp(0.0, 0.55, ease.inOut(seg(t, BT.slurp0, C.slurpExt + 0.1)));
  const dragon = BR.spaghettone({ x: M.cx, y: M.cy, s: 0.34, t, pose: 'slurp', slurp: sl, path: SLURP_PATH });
  const dp = dadPose(t);
  let chars = actor('dad', t, dp, { arms: false });
  chars += heroHolding(t, { lean: 5, face: { name: 'amazed', eyes: { look: [0.7, -0.8] } }, scaFace: 'amazed' });
  chars += bystanders(t, { luluFace: { name: 'amazed', eyes: { look: [0.5, -0.8] } }, miaFace: { name: 'amazed', eyes: { look: [-0.6, -0.8] } }, chaseFace: { name: 'amazed', eyes: { look: [-0.6, -0.8] } } });
  let o = E.bedroom(t, cam, room(t), { mid: dragon, chars });
  const [mx, my] = toScr(cam, M.cx, M.cy);
  o += E.pullRings(mx, my, t, 0.7);
  const l6 = V.L('10.6');
  o += B.chant({ line: l6, rarity: 'secret', t, style: 'echo', fade: seg(t, l6.a, l6.b + 0.8), y: 300 });
  return o + whip(t, C.slurp, 'up', 0.1);
}
// 18 — outside: the coil unwinds off the house and whips into YOUR window; the storm breaks
function coilPath() {
  const C_ = H.SPOTS.houseExterior.coil, W_ = H.SPOTS.houseExterior.heroWindow, s = E.COIL_S;
  const pts = [[0, 0]];
  for (let i = 0; i <= 28; i++) { const a = -0.1 + (i / 28) * Math.PI * 2.4; pts.push([(C_.cx + Math.cos(a) * 640 - W_.x) / s, (C_.cy + 40 + Math.sin(a) * 300 - 520 * (i / 28) - W_.y) / s]); }
  pts.push([(C_.cx - 600 - W_.x) / s, (C_.cy - 900 - W_.y) / s]);
  return pts;
}
const COILP = coilPath();
function shotSlurpExt(t) {
  const cam = camMove(t, C.slurpExt, C.allTown, camAt(960, 470, 0.95), camAt(1000, 470, 1.05));
  const W_ = H.SPOTS.houseExterior.heroWindow;
  const sl = lerp(0.08, 1.0, ease.inOut(seg(t, C.slurpExt, C.allTown - 0.05)));
  const dragon = BR.spaghettone({ x: W_.x, y: W_.y, s: E.COIL_S, t, pose: 'slurp', slurp: sl, path: COILP });
  let o = E.exterior(t, cam, { time: 'storm', coins: lerp(1, 0.3, seg(t, C.slurpExt, C.allTown)), roofHole: 1, heroWindow: 'rainbow' }, { chars: dragon });
  const [wx, wy] = toScr(cam, W_.x, W_.y);
  o += S.ellipse(wx, wy, 180, 160, { fill: '#FFFFFF', opacity: f(0.15 + 0.1 * Math.sin(t * 20)) });
  return o + whip(t, C.slurpExt, 1, 0.1);
}
// 19 — "All over town," — the street: the rainbow belt rolling BACKWARD toward YOUR window, every rider rushing home
const STB = ST.SPOTS.street.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.s / 0.34 }));
const SGEO = B.beltGeom(STB, 90);
const streetBelt = (t, items, rush = 0.8) => B.belt({ path: STB, geo: SGEO, t, width: 100, mode: 'lucky', reverse: true, rush, speed: 900, glow: 1, items });
function shotAllTown(t) {
  const u = seg(t, C.allTown, C.belt);
  const cam = camLerp(camAt(1500, 620, 1.05), camAt(1250, 610, 1.12), ease.inOut(u));
  const rider = (key, x0, extra = {}) => ({ key, u: clamp((x0 - (t - C.allTown) * 900 - 1080 + 400) / SGEO.len, 0, 1), s: 0.38, ...extra });
  const items = [rider('pancakini', 1600, { pose: 'wave' }), rider('calzino', 2100), rider('tostapane', 2500), rider('frigorifero', 3100), rider('gommarello', 3600), rider('lampadina', 4300, { s: 0.3 })];
  return E.street(t, cam, { coins: 0.8, chaos: 1, belt: true, parmesan: 0.3 }, { road: streetBelt(t, items) }) + whip(t, C.allTown, -1, 0.12);
}
// 20 — "the belt rolled backward." — ground level: the belt rushing past; the penguin waves goodbye, the sock spins round
const groundBelt = (t, items, y = 800) => B.belt({ path: [{ x: -300, y }, { x: 2220, y }], t, width: 170, mode: 'lucky', reverse: true, rush: 1, speed: 1400, glow: 1, items });
function shotBeltClose(t) {
  const a = t - C.belt;
  let o = E.street(t, camAt(1700, 560, 1.15), { coins: 0.8, chaos: 1, parmesan: 0.3 }) + E.fill('#0C0824', 0.25);
  const at = (x0, sp = 620) => clamp((x0 - a * sp + 300) / 2520, 0, 1);
  const sockSvg = () => S.g(BR.calzino({ x: 0, y: -120, s: 1.0, t, pose: 'fly', stink: 0.6, face: 'grin' }), `translate(0 -190) rotate(${f(t * 520)}) translate(0 70)`);
  const items = [{ key: 'pancakini', u: at(1500), s: 1.1, pose: 'wave' }, { key: 'calzino', u: at(2400), s: 1.0, svg: sockSvg }, { key: 'cactusko', u: at(3100), s: 1.0 }];
  o += groundBelt(t, items, 820);
  o += E.sparkStream(t, C.belt, { box: [0, 860, 1920, 1080], to: [-100, 700], n: 30, dur: 1.2 });
  return o + whip(t, C.belt, -1, 0.1);
}
// 21 — "Every brainrot." — the fridge-rex rides by burping ice cream, the bulb snail glowing behind it
function shotEvery1(t) {
  const a = t - C.every1;
  let o = E.street(t, camAt(2400, 520, 0.9), { coins: 0.7, chaos: 1, parmesan: 0.3 }) + E.fill('#0C0824', 0.25);
  const at = (x0, sp = 520) => clamp((x0 - a * sp + 300) / 2520, 0, 1);
  const burp = seg(t, BT.burp, BT.burp + 1.1);
  const items = [
    { key: 'frigorifero', u: at(1500), svg: () => BR.frigorifero({ x: 0, y: 0, s: 0.5, t, pose: 'belt', burp, face: 'happy' }) },
    { key: 'lampadina', u: at(2500), svg: () => BR.lampadina({ x: 0, y: 0, s: 0.3, t, glow: 1, face: 'happy' }) },
  ];
  o += groundBelt(t, items, 860);
  return o + whip(t, C.every1, -1, 0.1);
}
// 22 — "Every coin." — the river of gold rises into the air as sparkles, streaming home
function shotCoin(t) {
  const u = seg(t, C.coin, C.oneMoreBelt);
  const cam = camAt(1300, 600, 0.9);
  let o = E.street(t, cam, { coins: lerp(1, 0.2, ease.inOut(u)), chaos: 1, belt: true, parmesan: 0.2 }, { road: streetBelt(t, [], 0.6) });
  const [wx, wy] = toScr(cam, 755, 430);
  o += E.sparkStream(t, C.coin - 0.2, { box: [0, 700, 1920, 1000], to: [wx, wy], n: 60, dur: 1.4, r: 18 });
  o += E.sparkStream(t, BT.coin, { box: [200, 600, 1920, 950], to: [wx, wy], n: 40, dur: 1.2, r: 14, seed: 9 });
  return o + whip(t, C.coin, -1, 0.1);
}
// 23 — "Every single 'one more.'" — the bedroom: the last riders slide in through the window and pop into the screen, one
// more... one more...; the mountain is gone; Lulu kneels by the belt hugging Scatolino
const bedBelt = (t, items, rush = 0.8) => B.beltFromScreen({ screenRect: { x: M.x0, y: M.y0, w: M.w, h: M.h }, exit: M.mouth, path: BELT, geo: BGEO, t, k: ease.out(seg(t, C.complete + 1.2, C.complete + 2.2)), glass: 0.5, width: 120, mode: 'lucky', reverse: true, rush, speed: 700, items });
const LULU_K = { x: 1530, y: 990 };
const luluKneel = (t, o = {}) => ({ x: LULU_K.x, y: LULU_K.y, s: 0.5, t, legL: 13, legR: -10, kneeL: 86, kneeR: 80, bodyY: 150, turn: -0.3, armL: 64, armR: 64, bendL: 92, bendR: 92, crying: 0.5, face: { name: 'sad', eyes: { look: [-0.4, -0.2] } }, ...o });
function luluWithHim(t, o = {}) {
  const p = luluKneel(t, o);
  const hl = CAST.handPos('lulu', p, -1), hr = CAST.handPos('lulu', p, 1);
  return { svg: actor('lulu', t, p, { arms: false, energy: 0.5 }), sx: (hl[0] + hr[0]) / 2, sy: Math.min(hl[1], hr[1]) + 6, p };
}
function shotOneMoreBelt(t) {
  const cam = camMove(t, C.oneMoreBelt, C.last, camAt(1150, 600, 1.15), camAt(1180, 620, 1.25));
  const a = t - C.oneMoreBelt;
  const list = [['gommarello', 0.32], ['ombrellino', 0.55], ['pizzapollo', 0.78], ['tostapane', 1.02]];
  const items = [];
  for (const [key, k0] of list) { const u = clamp(k0 - a * 0.28, 0, 1); if (u > 0.005) items.push({ key, u, s: 0.42 * clamp(u / 0.06, 0, 1) + 0.02 }); }
  const L_ = luluWithHim(t);
  let chars = actor('you', t, { x: POS.you + 250, y: 990, s: 0.5, t, ...PJ, turn: 0.5, face: { name: 'amazed', eyes: { look: [0.9, -0.4] } } });
  chars += L_.svg + sca({ x: L_.sx, y: L_.sy, s: 0.5, t, pose: 'held', face: 'happy', shadow: false, turn: -0.3 });
  let o = E.bedroom(t, cam, room(t), { mid: bedBelt(t, items), chars });
  const [mx, my] = toScr(cam, M.mouth.x, M.mouth.y);
  for (const [i, [, k0]] of list.entries()) { const tIn = C.oneMoreBelt + k0 / 0.28; const pk = seg(t, tIn, tIn + 0.6); if (pk > 0 && pk < 1) o += S.g(B.chunky('+1', 0, 0, 60, '#FFE14D'), `translate(${f(mx + 40 + 30 * i)} ${f(my - 60 - 120 * pk)})`, { opacity: f(1 - pk) }) + S.circle(mx, my, 30 + 80 * pk, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(8 * (1 - pk)), opacity: f(1 - pk) }); }
  return o + whip(t, C.oneMoreBelt, 1, 0.1);
}
// 24 — the last thing on the belt: Scatolino glows, rises out of Lulu's arms onto the belt and is carried away; she lunges
const SCA_U0 = 0.5;
function scaBeltU(t) {
  if (t < BT.slip) return SCA_U0;
  const ride = SCA_U0 * (1 - ease.inOut(seg(t, BT.slip, C.wave + 0.2)) * 0.95);
  return Math.max(0, ride - 0.025 * ease.in(seg(t, BT.into, BT.into + 0.3)));
}
function scaOnBelt(t, o = {}) {
  const u = scaBeltU(t);
  const P = B.beltPoint(BGEO, u);
  const inK = seg(t, BT.into, BT.into + 0.3);
  const waving = t > C.wave && t < BT.into;
  return { u, x: P.x, y: P.y, svg: inK >= 1 ? '' : sca({ x: P.x, y: P.y, s: 0.5 * (1 - 0.85 * inK), t, pose: waving ? 'wave' : 'belt', face: t > C.wave - 0.1 ? 'happy' : 'polite', turn: t > C.wave - 0.1 ? -0.1 : -0.5, shadow: false, ...o }) };
}
function glowAround(x, y, t, k = 1) {
  if (k <= 0.01) return '';
  const cols = ['#FF3D6E', '#FFB020', '#3DDC84', '#3D8BFF', '#A24BFF'];
  return cols.map((c, i) => S.circle(x, y, 40 + 14 * i + 6 * Math.sin(t * 8 + i), { fill: 'none', stroke: c, 'stroke-width': 5, opacity: f(0.5 * k) })).join('');
}
function shotLast(t) {
  const cam = camMove(t, C.last, C.reach, camAt(1380, 680, 1.55), camAt(1340, 680, 1.7));
  const lunge = ease.out(seg(t, BT.slip + 0.1, BT.slip + 0.5));
  const L_ = luluWithHim(t, t > BT.slip ? { armL: 40, armR: lerp(64, 120, lunge), bendL: 60, bendR: lerp(92, 10, lunge), lean: -14 * lunge, x: LULU_K.x - 30 * lunge, crying: 0.8, face: { name: 'scared', eyes: { look: [-0.8, -0.6] } } } : { face: { name: 'happy', eyes: { type: 'closed' } } });
  let mid = bedBelt(t, [], 0.5), top = '';
  let chars = actor('you', t, { x: POS.you + 250, y: 990, s: 0.5, t, ...PJ, turn: 0.5, face: { name: 'sad', eyes: { look: [0.9, -0.4] } } }) + L_.svg;
  if (t < BT.slip) {
    const rise = ease.inOut(seg(t, BT.glow, BT.slip));
    const P = B.beltPoint(BGEO, SCA_U0);
    const x = lerp(L_.sx, P.x, rise), y = lerp(L_.sy, P.y, rise) - Math.sin(rise * Math.PI) * 60;
    chars += sca({ x, y, s: 0.5, t, pose: 'held', face: 'polite', shadow: false, turn: -0.3 });
    top += glowAround(x, y - 30, t, seg(t, BT.glow - 0.1, BT.glow + 0.2));
  } else {
    const so = scaOnBelt(t);
    mid += so.svg;
    top += glowAround(so.x, so.y - 30, t, 1);
  }
  return E.bedroom(t, cam, room(t), { mid, chars, top }) + whip(t, C.last, 1, 0.1);
}
// 25 — close: her hand reaching... the belt is faster; he looks back at her, calm
function shotReach(t) {
  const so = scaOnBelt(t);
  const cam = camMove(t, C.reach, C.bye, camAt(1300, 690, 2.0), camAt(1250, 640, 2.2));
  const p = luluKneel(t, { armL: 30, armR: 128, bendR: 0, bendL: 20, lean: -18, x: LULU_K.x - 70, crying: 1, face: { name: 'crying', eyes: { look: [-0.9, -0.8] } } });
  const o = E.bedroom(t, cam, room(t), { mid: bedBelt(t, [], 0.5) + so.svg, chars: actor('lulu', t, p, { arms: false }), top: glowAround(so.x, so.y - 30, t, 1) });
  return o + E.edgeDark(0.5) + whip(t, C.reach, -1, 0.1);
}
// 26 — "Bye, buddy." — the hero's tearful smile, a small wave, the rainbow light flickering on his face
function shotBye(t) {
  const u = seg(t, C.bye, C.wave);
  const cam = camLerp(camAt(POS.you + 250, 610, 2.3), camAt(POS.you + 250, 605, 2.55), ease.inOut(u));
  const pose = { x: POS.you + 250, y: 990, s: 0.5, t, ...PJ, turn: 0.4, armR: 120 + Math.sin(t * 7) * 14, bendR: 30, armL: 14, face: { name: 'happy', eyes: { look: [0.9, -0.4] }, fx: ['tears'] } };
  let o = E.bedroom(t, cam, room(t), { chars: actor('you', t, pose, { arms: false, energy: 0.3 }) });
  o += S.ellipse(1300, 400, 520, 460, { fill: ['#FF6FAE', '#FFD23F', '#5CC6F2', '#B48CFF'][Math.floor(t * 6) % 4], opacity: 0.07 });
  return o + E.edgeDark(0.65) + whip(t, C.bye, 1, 0.1);
}
// 27 — "Thanks for coming home." — at the screen's edge he turns and waves; then he's pulled in: rainbow rings, white
function shotWave(t) {
  const so = scaOnBelt(t);
  const cam = camMove(t, C.wave, C.dark, camAt(1010, 470, 2.6), camAt(1005, 455, 3.1));
  let o = E.bedroom(t, cam, room(t), { mid: bedBelt(t, [], 0.3) + so.svg, top: glowAround(so.x, so.y - 30, t, 1 - seg(t, BT.into, BT.into + 0.2)) });
  const [mx, my] = toScr(cam, M.mouth.x, M.mouth.y);
  o += B.rebirthWave({ age: t - (BT.into - 0.35), x: mx, y: my, dur: 1.4, swirl: 1 });
  return o + whip(t, C.wave, -1, 0.1);
}
// 28 — the monitor dark, the room suddenly tidy and empty: "SCATOLINO!" — Lulu at the black screen
function shotDark(t) {
  const cam = camMove(t, C.dark, C.silence, camAt(960, 700, 1.7), camAt(1000, 690, 2.0));
  const cry = t > V.L('10.9').a - 0.1;
  const pose = cry ? { x: 1060, y: 990, s: 0.5, t, turn: -0.2, armR: 160, armL: 40, bendR: 0, crying: 'wail', headRot: -6 } : { x: 1060, y: 990, s: 0.5, t, view: 'back', armL: 20, armR: 150, bendR: 0, crying: 1 };
  const chars = actor('you', t, { x: 720, y: 990, s: 0.5, t, ...PJ, turn: 0.4, face: { name: 'sad', fx: ['tears'] } }) + actor('lulu', t, pose, { arms: false, energy: 1.2 });
  return E.bedroom(t, cam, room(t), { chars }) + E.fill('#0A0818', 0.25) + flash(t, C.dark, 0.6, 0.9, '#FFFFFF');
}
// 29 — true silence: the empty room, nobody moves; the little empty shoe-box bed on the floor
function shotSilence(t) {
  const u = seg(t, C.silence, C.empty);
  const cam = camLerp(camAt(900, 600, 1.02), camAt(900, 610, 1.1), ease.inOut(u));
  const still = (k) => ({ bodyY: 3 * Math.sin(t * 2 + k) });
  let chars = '';
  chars += actor('dad', t, { x: 300, y: 990, s: 0.5, t, pajamas: true, turn: 0.3, ...still(0), face: { name: 'sad', eyes: { look: [0.6, 0] } } });
  chars += actor('you', t, { x: 640, y: 990, s: 0.5, t, ...PJ, turn: 0.4, ...still(1), face: { name: 'sad', eyes: { look: [0.8, 0.3] } } });
  chars += actor('mia', t, { x: 1480, y: 990, s: 0.5, t, turn: -0.4, armL: 10, armR: 10, bendL: -105, bendR: -105, ...still(2), face: { name: 'sad', eyes: { look: [-0.7, 0.2] } } }, { arms: false });
  chars += actor('chase', t, { x: 1700, y: 990, s: 0.5, t, capInHands: true, turn: -0.4, ...still(3), face: { name: 'sad', eyes: { look: [-0.8, 0.2] } } });
  chars += X.shoeboxBed({ x: 960, y: 978, s: 0.5, empty: true, t });
  chars += actor('lulu', t, { x: 1080, y: 990, s: 0.5, t, legL: 13, legR: -10, kneeL: 86, kneeR: 80, bodyY: 150, turn: -0.3, armL: 20, armR: 20, crying: 0.8, face: { name: 'sad', eyes: { look: [-0.8, 0.6] } } }, { arms: false });
  return E.bedroom(t, cam, room(t), { chars }) + E.fill('#0A0818', 0.18) + E.edgeDark(0.5);
}
// 30 — "The base was empty. Zero dollars a second." — the house on the street, calm at last: no dragon, no coins, $0/s
function shotEmptyBase(t) {
  const u = seg(t, C.empty, C.quiet);
  const cam = camLerp(camAt(960, 470, 0.9), camAt(960, 460, 1.0), ease.inOut(u));
  let o = E.exterior(t, cam, { time: 'night', heroWindow: 'off', luluWindow: 'night', coins: 0 }, {});
  const [hx, hy] = toScr(cam, 960, 150);
  o += B.perSec({ x: hx, y: hy, value: 0, text: '$0/s', t, s: 1.6, k: seg(t, BT.zero - 0.1, BT.zero + 0.25), bump: bump(t, BT.zero, BT.zero + 0.4) });
  return o + E.edgeDark(0.4) + whip(t, C.empty, 'up', 0.1);
}
// 31 — "And it was very, very quiet." — the family and friends together in the dark tidy room; pull back; fade out (-> SC 11)
function shotQuiet(t) {
  const u = seg(t, C.quiet, END);
  const cam = camLerp(camAt(760, 620, 1.35), camAt(860, 560, 1.0), ease.inOut(u));
  const B_ = H.SPOTS.bedroom.bed;
  const seated = actor('you', t, H.seatPose(B_.edge, 1, { x: 470, t, ...PJ, armL: 30, face: { name: 'sad', eyes: { look: [0.6, 0.3], upper: 0.3 } } }), { arms: false });
  let chars = '';
  chars += actor('dad', t, { x: 260, y: 990, s: 0.5, t, pajamas: true, turn: 0.4, face: { name: 'sad', eyes: { look: [0.8, 0.4] } } });
  chars += actor('lulu', t, { x: 640, y: 990, s: 0.5, t, legL: 13, legR: -10, kneeL: 86, kneeR: 80, bodyY: 150, turn: 0.1, armL: 20, armR: 20, face: { name: 'sad', eyes: { look: [0, 0.8] } } }, { arms: false });
  chars += X.shoeboxBed({ x: 760, y: 985, s: 0.42, empty: true, t });
  chars += actor('mia', t, { x: 980, y: 990, s: 0.5, t, turn: -0.3, face: { name: 'sad', eyes: { look: [-0.6, 0.3] } } });
  chars += actor('chase', t, { x: 1180, y: 990, s: 0.5, t, capInHands: true, turn: -0.4, face: { name: 'sad', eyes: { look: [-0.8, 0.3] } } });
  let o = E.bedroom(t, cam, room(t), { seated, chars }) + E.fill('#0A0818', 0.2) + E.edgeDark(0.6);
  o += E.fill('#000000', ease.in(seg(t, BT.fade, END)) * 0.96);
  return o + whip(t, C.quiet, -1, 0.08);
}

// ---------------------------------------------------------------- router
const SHOTS = [
  [C.tug, shotFork], [C.dive, shotTug], [C.tunnel, shotDive], [C.pop, shotTunnel], [C.dialog, shotPop], [C.money, shotDialog],
  [C.secret, shotMoney], [C.base, shotSecret], [C.gone, shotBase], [C.paw, shotGone], [C.oneMore, shotPaw], [C.always, shotOneMore],
  [C.doIt, shotAlways], [C.jump, shotDoIt], [C.complete, shotJump], [C.slurp, shotComplete], [C.slurpExt, shotSlurp], [C.allTown, shotSlurpExt],
  [C.belt, shotAllTown], [C.every1, shotBeltClose], [C.coin, shotEvery1], [C.oneMoreBelt, shotCoin], [C.last, shotOneMoreBelt], [C.reach, shotLast],
  [C.bye, shotReach], [C.wave, shotBye], [C.dark, shotWave], [C.silence, shotDark], [C.empty, shotSilence], [C.quiet, shotEmptyBase], [Infinity, shotQuiet],
];
const shotAt = (t) => { for (const [end, g] of SHOTS) if (t < end) return g; return shotQuiet; };
const CLOSE = new Set([shotFork, shotDive, shotOneMore, shotReach, shotBye]);
function scene(t) {
  const fn = shotAt(t);
  VOL_OFF = CLOSE.has(fn);
  return fn(t);
}
function look(t) {
  const fn = shotAt(t);
  if (fn === shotSilence || fn === shotQuiet || fn === shotDark) return { grade: 'cool', vignette: 0.9 };
  if (fn === shotDialog || fn === shotBase || fn === shotAlways || fn === shotGone) return { grade: null, vignette: 0.5 };
  if (fn === shotTunnel) return { grade: 'warm', vignette: 0.8 };
  if (fn === shotEmptyBase) return { grade: 'cool', vignette: 0.8 };
  return { grade: null, vignette: 0.65 };
}
const captionY = () => 1010;

module.exports = { scene, look, captionY, times, TIMES: TM, CUT: C, BEATS: BT };
