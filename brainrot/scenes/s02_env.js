// SC 02 helpers: camera / transitions, the freeze-frame "NEW CHARACTER" intro, human cards, the WANTED poster, the game
// cursor + menus, Dad's thought bubble doodles (shark, coin, stick), the box/cat theory blueprints, the voice-call frame,
// the hero's facecam / close-up rig, sepia flashback finish and small stickers (age badge, #1 FAN rosette, gift bow…).
'use strict';

const K = require('./kit');
const B = require('./brkit');
const H = require('./sets_house');
const ST = require('./sets_town');
const BR = require('../rig/brainrots');
const X = require('../rig/extras');
const CAST = require('../rig/cast');
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, T, TF, view, actor } = K;

const LINE = '#151515';
const W = 1920, HH = 1080;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TS = (txt, x, y, size, fill, extra = {}) => T(esc(txt), x, y, size, fill, { stroke: LINE, 'stroke-width': size * 0.16, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const TFS = (txt, x, y, size, fill, extra = {}) => TF(esc(txt), x, y, size, fill, { stroke: LINE, 'stroke-width': size * 0.16, 'paint-order': 'stroke', 'stroke-linejoin': 'round', ...extra });
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const sc = (inner, x, y, k) => (k <= 0.001 ? '' : Math.abs(k - 1) < 1e-4 ? inner : S.g(inner, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`));
const fade = (inner, op) => (op <= 0.003 ? '' : op >= 0.997 ? inner : S.g(inner, null, { opacity: f(op) }));
function shakeAll(cam, t, list) {
  const c = { ...cam };
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); c.sx = (c.sx || 0) + s.sx; c.sy = (c.sy || 0) + s.sy; }
  return c;
}
// squash/stretch impulse after t0 -> { sx, sy }
function boing(t, t0, amp = 0.25, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return { sx: 1, sy: 1 };
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}
const camAt = ST.camAt;
const toScr = (cam, x, y, k = 1) => { const p = ST.toScreen(cam, x, y, k); return { x: p[0], y: p[1], z: p[2] }; };
// a camera that shakes as one: shake offsets for a screen-space group
const shakeTf = (t, list) => { let sx = 0, sy = 0; for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); sx += s.sx; sy += s.sy; } return sx || sy ? `translate(${f(sx)} ${f(sy)})` : null; };

// ---------------------------------------------------------------- transitions / screen fx
function whip(t, tc, dir = 1, dur = 0.12) {
  const d = t - tc;
  if (Math.abs(d) > dur) return '';
  const k = 1 - Math.abs(d) / dur;
  let p = '';
  for (let i = 0; i < 16; i++) {
    const y = hash(i * 3.7) * HH, len = 300 + hash(i) * 700, th = 8 + hash(i * 2.2) * 16;
    const x = ((hash(i * 5.1) * 2600 + dir * d * 16000) % 2600 + 2600) % 2600 - 400;
    p += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.rect(0, 0, W, HH, 0, { fill: '#FFFFFF', opacity: f(0.55 * k) }) + S.path(p, { fill: '#FFFFFF', opacity: f(0.85 * k) });
}
const smash = (t, tc, dur = 0.14, a = 0.75) => (t >= tc && t < tc + dur ? K.C.whiteFlash(a * (1 - (t - tc) / dur)) : '');
const flashCol = (t, tc, dur, col, a = 0.6) => (t >= tc && t < tc + dur ? S.rect(0, 0, W, HH, 0, { fill: col, opacity: f(a * (1 - (t - tc) / dur)) }) : '');
function zoomLines(cx, cy, k, t, col = '#FFFFFF', n = 22, r0b = 380) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i * 3.1) * 0.2, r0 = r0b + hash(i + Math.floor(t * 12)) * 160, r1 = r0 + 1100;
    const w = 10 + hash(i * 1.7) * 14;
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay * w, ny = ax * w;
    d += `M${f(cx + ax * r0)} ${f(cy + ay * r0)}L${f(cx + ax * r1 + nx)} ${f(cy + ay * r1 + ny)}L${f(cx + ax * r1 - nx)} ${f(cy + ay * r1 - ny)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.75 * k) });
}
function streaks(t, y0, y1, n, seed, col = '#FFFFFF', op = 0.6, speed = 2600, dir = -1) {
  if (op <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, hash(i * 2.3 + seed)), len = 160 + hash(i * 5.7 + seed) * 380, th = 5 + hash(i * 1.1 + seed) * 9;
    const x = (((hash(i * 7.9 + seed) * 2600 + dir * t * speed * (0.6 + 0.8 * hash(i + seed))) % 2600) + 2600) % 2600 - 340;
    d += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(op) });
}
const dim = (k, col = '#120C24') => (k > 0 ? S.rect(-20, -20, W + 40, HH + 40, 0, { fill: col, opacity: f(clamp(k, 0, 1)) }) : '');
const letterbox = (k, h = 90) => (k > 0 ? S.rect(-10, -10, W + 20, 10 + h * k, 0, { fill: '#05070C' }) + S.rect(-10, HH - h * k, W + 20, h * k + 10, 0, { fill: '#05070C' }) : '');
// a spotlight: everything but a circle at (x, y) darkens (even-odd ring, cheap)
function spot(x, y, r, k, col = '#0A0618') {
  if (k <= 0) return '';
  const d = `M-50 -50 H${W + 50} V${HH + 50} H-50 Z M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z`;
  const d2 = `M-50 -50 H${W + 50} V${HH + 50} H-50 Z M${f(x - r * 1.2)} ${f(y)} a${f(r * 1.2)} ${f(r * 1.2)} 0 1 0 ${f(2.4 * r)} 0 a${f(r * 1.2)} ${f(r * 1.2)} 0 1 0 ${f(-2.4 * r)} 0 Z`;
  return S.path(d, { fill: col, 'fill-rule': 'evenodd', opacity: f(0.35 * k) }) + S.path(d2, { fill: col, 'fill-rule': 'evenodd', opacity: f(0.4 * k) });
}
// sunburst background (single path)
const raysBg = (x, y, t, col, bg, op = 0.35, n = 18, spin = 12) => S.rect(-40, -40, W + 80, HH + 80, 0, { fill: bg }) + S.path(B.raysD(n, 2400, t * spin, 0.5), { fill: col, opacity: op, transform: `translate(${f(x)} ${f(y)})` });
// halftone dots row pattern (cheap: 1 path of circles in a band)
function dots(x0, y0, x1, y1, step, r, col, op) {
  let d = '';
  for (let y = y0, j = 0; y < y1; y += step, j++) for (let x = x0 + (j % 2) * step / 2; x < x1; x += step) d += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
  return S.path(d, { fill: col, opacity: op });
}

// ---------------------------------------------------------------- game coords (B.gameScreen's own camera)
const gcamTf = (c) => (c ? `translate(960 540) scale(${f(c.zoom || 1)}) translate(${f(-(c.x ?? 960))} ${f(-(c.y ?? 540))})` : null);
const g2s = (c, x, y) => (c ? { x: 960 + (x - (c.x ?? 960)) * (c.zoom || 1), y: 540 + (y - (c.y ?? 540)) * (c.zoom || 1), z: c.zoom || 1 } : { x, y, z: 1 });
const gview = (c, svg) => (c ? S.g(svg, gcamTf(c)) : svg);
const lerpCam = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), zoom: lerp(a.zoom, b.zoom, u) });
function gcamKeys(t, keys, easing = ease.inOut) {
  if (t <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 0; i < keys.length - 1; i++) { const [t0, a] = keys[i], [t1, b] = keys[i + 1]; if (t <= t1) return lerpCam(a, b, easing(seg(t, t0, t1))); }
  return { ...keys[keys.length - 1][1] };
}

// ---------------------------------------------------------------- UI bits
// the game cursor (tip at x, y); click 0..1 = a ring + press
function cursor(x, y, s = 1, click = 0) {
  let g = '';
  if (click > 0 && click < 1) g += S.circle(0, 0, 18 + 60 * ease.out(click), { fill: 'none', stroke: '#FFE14D', 'stroke-width': f(10 * (1 - click) + 1), opacity: f(1 - click) });
  const pr = click > 0 && click < 0.35 ? 0.86 : 1;
  g += S.g(S.path('M3 6 L3 64 L17 51 L28 76 L39 71 L28 47 L47 47 Z', { fill: '#000', opacity: 0.25 }) + S.path('M0 0 L0 58 L14 45 L25 70 L36 65 L25 41 L44 41 Z', ol('#FFFFFF', 5)), `scale(${pr})`);
  return S.g(g, tf(x, y, s));
}
// candy chip label (centre)
function chip(x, y, text, col, o = {}) {
  const size = o.size || 34, w = B.textW(text, size, 'L') + 44, h = size * 1.5;
  const k = o.k ?? 1;
  if (k <= 0) return '';
  const g = B.jelly(-w / 2, -h / 2, w, h, h / 2, col, { lip: 6, line: 5, glossH: h * 0.25 }) + TS(text, 0, size * 0.36, size, o.fg || '#FFFFFF');
  return S.g(g, tf(x, y, (o.s || 1) * ease.outBack(clamp(k, 0, 1)), o.rot || 0));
}
// bouncing down arrow over a pedestal (tip at x, y)
function downArrow(x, y, s, t, col = '#FFE14D', k = 1) {
  if (k <= 0) return '';
  const b = Math.abs(Math.sin(t * 7)) * 18;
  return S.g(S.path('M-30 -90 H30 V-40 H58 L0 10 L-58 -40 H-30 Z', ol(col, 7)) + S.path('M-20 -80 H6', ln(6, '#FFFFFF', 0.7)), tf(x, y - b * s, s * ease.outBack(clamp(k, 0, 1))));
}
// "NEW CHARACTER!" banner (centre)
function newBanner(x, y, k, t, text = 'NEW CHARACTER!', col = '#FF5FA8') {
  if (k <= 0) return '';
  const w = B.textW(text, 54, 'L') + 90;
  let g = S.path(B.raysD(12, 260, t * 30, 0.4), { fill: '#FFFFFF', opacity: 0.2, transform: 'scale(1.6 0.6)' });
  g += S.path(`M${-w / 2 - 40} -30 L${-w / 2} -30 L${-w / 2} 40 L${-w / 2 - 40} 40 L${-w / 2 - 20} 5 Z M${w / 2 + 40} -30 L${w / 2} -30 L${w / 2} 40 L${w / 2 + 40} 40 L${w / 2 + 20} 5 Z`, ol(B.P ? '#B8337A' : '#B8337A', 6));
  g += B.jelly(-w / 2, -42, w, 84, 22, col, { lip: 9, line: 7, glossH: 20, stripe: true });
  g += B.chunky(text, 0, 22, 54, '#FFFFFF');
  g += B.twinkles([[-w / 2 + 10, -40, 16 * (0.6 + 0.4 * Math.sin(t * 7)), t * 60], [w / 2 - 6, 36, 13 * (0.6 + 0.4 * Math.sin(t * 6 + 1)), 0]], '#FFF6CC', 4);
  return S.g(g, tf(x, y, ease.outBack(clamp(k, 0, 1)), -3));
}

// ---------------------------------------------------------------- the freeze-frame character intro
// drawFn(t) -> full frame svg. Between tf0 and tu the frame freezes at tf0 and shrinks into a tilted snapshot over a sunburst
// in the character's colour; card(t, k) draws the card / poster on the other side; banner text on top. Unfreezes over 0.22 s.
function freezeIntro(t, tf0, tu, drawFn, o = {}) {
  if (t < tf0 || t >= tu + 0.24) return drawFn(t);
  const { col = '#5A2EA6', col2 = '#7A4AD0', side = 'right', tilt = -3, scale = 0.72, banner = 'NEW CHARACTER!', bannerCol = '#FF5FA8' } = o;
  const unf = seg(t, tu, tu + 0.24);
  const kin = unf > 0 ? 1 - ease.inOut(unf) : ease.out(seg(t, tf0, tf0 + 0.28));
  const frame = unf > 0 ? drawFn(t) : drawFn(tf0);
  const dx = (side === 'right' ? -1 : 1) * (o.dx ?? 330);
  const s = lerp(1, scale, kin), rot = tilt * kin, ox = dx * kin, oy = (o.dy ?? 30) * kin;
  let g = raysBg(o.rx ?? 960 - dx * 0.6, 520, t, col2, col, 0.55, 16, 10);
  g += dots(-20, -20, W + 20, HH + 20, 92, 12, '#000', 0.1);
  // the snapshot: shadow + white border + frame
  const ph = S.rect(-16, -16, W + 32, HH + 32, 8, { fill: '#FFFFFF', stroke: LINE, 'stroke-width': 10 });
  const cid = S.uid('s02fz');
  const pg = S.rect(10, 26, W + 32, HH + 32, 8, { fill: '#000', opacity: 0.3 }) + ph + S.clipDef(cid, S.rect(0, 0, W, HH)) + S.g(frame, null, { 'clip-path': `url(#${cid})` }) + S.rect(0, 0, W, HH, 0, { fill: 'none', stroke: LINE, 'stroke-width': 6 });
  g += S.g(pg, `translate(${f(960 + ox)} ${f(540 + oy)}) rotate(${f(rot)}) scale(${f(s)}) translate(-960 -540)`);
  // tape strips on the snapshot corners
  if (kin > 0.6) {
    const a = seg(kin, 0.6, 1);
    const corners = [[-W / 2 + 40, -HH / 2 + 10], [W / 2 - 40, -HH / 2 + 10]];
    for (const [cx, cy] of corners) g += S.g(S.rect(-70, -22, 140, 44, 4, { fill: '#FFF3B0', opacity: f(0.85 * a), stroke: '#C9B46A', 'stroke-width': 3 }), `translate(${f(960 + ox)} ${f(540 + oy)}) rotate(${f(rot)}) scale(${f(s)}) translate(${f(cx)} ${f(cy)}) rotate(${cx < 0 ? -30 : 30})`);
  }
  const kc = unf > 0 ? 1 : seg(t, tf0 + 0.12, tf0 + 0.55);
  if (o.card) g += S.g(o.card(t, kc), unf > 0 ? `translate(${f((side === 'right' ? 1 : -1) * 900 * ease.in(unf))} 0)` : null);
  if (banner) g += S.g(newBanner(960 + ox * 0.15, 86, unf > 0 ? 1 : seg(t, tf0 + 0.05, tf0 + 0.4), t, banner, bannerCol), unf > 0 ? `translate(0 ${f(-260 * ease.in(unf))})` : null);
  g += smash(t, tf0, 0.12, 0.85);
  return g;
}

// a human (or anything) as a Brainrot Base card: art = the character's portrait in the window
const PORTRAIT = { you: 0.36, dad: 0.3, lulu: 0.52, mia: 0.33, chase: 0.33 };
function portrait(who, t, pose = {}) {
  const s = pose.s || PORTRAIT[who] || 0.34;
  const ht = CAST.HEAD_TOP[who] || 1000;
  const y = -236 + ht * s + (pose.dy || 0);
  const p = { x: pose.x || 0, y, s, volume: false, shadow: false, ...pose, s };
  delete p.dy;
  return actor(who, t, p);
}
function humanCard(o) {
  const { who, t } = o;
  return B.card({ key: 'scatolino', x: o.x, y: o.y, s: o.s || 1, t, k: o.k, out: o.out, rot: o.rot || 0, name: o.name, rarity: o.rarity, perSec: o.perSec ?? '$0/s', ability: o.ability, abilityNew: o.abilityNew, flip: o.flip || 0, no: o.no, art: o.art || portrait(who, t, o.pose || {}), glow: o.glow });
}

// the WANTED poster (centre x, y)
function wanted(o = {}) {
  const { x = 1400, y = 520, s = 1, t = 0, rot = 4 } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const w = 560, h = 760, x0 = -w / 2, y0 = -h / 2;
  // torn paper edge
  const pts = [];
  const N = 18;
  for (let i = 0; i <= N; i++) pts.push([x0 + (w * i) / N, y0 + (i % 2 ? 6 : -4) * (0.5 + hash(i))]);
  for (let i = 1; i <= N; i++) pts.push([x0 + w + (i % 2 ? 5 : -5) * hash(i + 3), y0 + (h * i) / N]);
  for (let i = N - 1; i >= 0; i--) pts.push([x0 + (w * i) / N, y0 + h + (i % 2 ? 6 : -5) * hash(i + 7)]);
  for (let i = N - 1; i >= 1; i--) pts.push([x0 + (i % 2 ? -5 : 5) * hash(i + 11), y0 + (h * i) / N]);
  const d = 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + ' Z';
  let g = S.path(d, { fill: '#000', opacity: 0.3, transform: 'translate(14 18)' }) + S.path(d, ol('#F1DDAE', 7));
  g += S.path(`M${x0 + 30} ${y0 + 160} H${-x0 - 30}`, ln(5, '#7A4A22', 0.6)) + S.path(`M${x0 + 30} ${y0 + 620} H${-x0 - 30}`, ln(5, '#7A4A22', 0.6));
  g += S.ellipse(x0 + 90, y0 + 520, 60, 30, { fill: '#C9A26A', opacity: 0.35 }) + S.ellipse(-x0 - 120, y0 + 90, 50, 24, { fill: '#C9A26A', opacity: 0.3 });
  g += T('WANTED', 0, y0 + 128, 118, '#5A2A10', { 'letter-spacing': 6 });
  // photo
  const pid = S.uid('s02wp');
  const px = -200, py = y0 + 176, pw = 400, ph = 300;
  g += S.clipDef(pid, S.rect(px, py, pw, ph, 6));
  let ph_ = S.rect(px, py, pw, ph, 0, { fill: '#8FA8C8' }) + S.path(`M${px} ${py + 40} H${px + pw} M${px} ${py + 100} H${px + pw} M${px} ${py + 160} H${px + pw} M${px} ${py + 220} H${px + pw}`, ln(3, '#FFFFFF', 0.45));
  ph_ += actor('chase', t, { x: 0, y: py + 540, s: 0.46, volume: false, shadow: false, face: o.face || 'smug' });
  g += S.g(ph_, null, { 'clip-path': `url(#${pid})` }) + S.rect(px, py, pw, ph, 6, { fill: 'none', stroke: LINE, 'stroke-width': 7 });
  g += TFS('xX_Chase_Xx', 0, y0 + 545, 50, '#FFFFFF');
  g += TF('#1 THIEF ON EVERY SERVER', 0, y0 + 595, 30, '#5A2A10', { 'letter-spacing': 1 });
  g += TF('REWARD:', 0, y0 + 668, 28, '#7A4A22', { 'letter-spacing': 3 }) + T('ONE LOCKED BASE', 0, y0 + 718, 46, '#5A2A10');
  // nails
  for (const [nx, ny] of [[x0 + 34, y0 + 30], [-x0 - 34, y0 + 30]]) g += S.circle(nx, ny, 12, ol('#9AA0AE', 4)) + S.circle(nx - 3, ny - 3, 4, { fill: '#FFFFFF' });
  // stamp
  const sk = clamp(o.stamp || 0, 0, 1);
  if (sk > 0) g += S.g(S.rect(-200, -58, 400, 116, 14, { fill: '#F1DDAE', opacity: 0.6, stroke: '#D7263D', 'stroke-width': 11 }) + T(o.stampText || 'EVERY SERVER', 0, 24, 62, '#D7263D'), `translate(60 ${f(y0 + 420)}) rotate(-14) scale(${f(lerp(2.2, 1, ease.outBack(sk)))})`, { opacity: f(0.92 * seg(sk, 0, 0.2)) });
  const e = ease.outBack(k);
  return S.g(g, tf(x, y + (1 - ease.out(k)) * -500, s * e, rot + (1 - k) * 20));
}

// ---------------------------------------------------------------- menus / panels
// "SELL SCATOLINO?" context popup: hover 0 = none, 1 = SELL, 2 = KEEP; press 0..1 on KEEP
function sellMenu(x, y, k, t, hover = 0, press = 0, s = 1) {
  if (k <= 0) return '';
  const w = 460, h = 250;
  let g = B.jelly(-w / 2, -h / 2, w, h, 30, '#5A2EA6', { fill: 'url(#bkPanel)', lip: 10, line: 7 });
  g += TFS('SCATOLINO GATTOLINO', 0, -h / 2 + 52, 30, '#FFFFFF');
  g += B.moneyChip(0, -h / 2 + 100, '$1/s', { size: 28, t });
  const bt = (bx, label, col, on, pr) => {
    let q = '';
    if (on) q += B.glowBox(bx - 95, 28, 190, 70, 30, '#FFFFFF', 0.8, 2, 10);
    q += B.button({ x: bx, y: 63, w: 180, h: 64, label, col, press: pr, size: 34 });
    return q;
  };
  g += bt(-105, 'SELL +$1', '#FF3D6E', hover === 1, 0) + bt(105, 'KEEP', '#2FBF4F', hover === 2, press);
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1))));
}
// a counter plaque: "DAY" + big number
function dayPlaque(x, y, value, k, t, s = 1, label = 'DAYS PLAYED', bumpK = 0) {
  if (k <= 0) return '';
  const w = 520, h = 210;
  let g = B.jelly(-w / 2, -h / 2, w, h, 40, '#5A2EA6', { fill: 'url(#bkPanel)', lip: 12, line: 8, stripe: true });
  g += S.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 30, { fill: 'none', stroke: '#FF9AD0', 'stroke-width': 5 });
  g += TFS(label, 0, -h / 2 + 52, 32, '#FFC6E6', { 'letter-spacing': 5 });
  const pp = 1 + 0.15 * Math.sin(clamp(bumpK, 0, 1) * Math.PI);
  g += S.g(B.chunky(String(Math.round(value)), 0, 0, 120, 'url(#bkTxtGold)'), tf(0, 74, pp));
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), -3));
}
// a global stats board: rows [[label, value, col]]
function statsBoard(x, y, k, t, rows, s = 1, title = 'GLOBAL STATS') {
  if (k <= 0) return '';
  const w = 760, h = 120 + rows.length * 86;
  let g = B.jelly(-w / 2, -h / 2, w, h, 36, '#2A1650', { fill: 'url(#bkPanel)', lip: 12, line: 8 });
  g += S.rect(-w / 2 + 20, -h / 2 + 18, w - 40, 64, 22, { fill: '#1B1030' }) + TFS(title, 0, -h / 2 + 62, 38, '#9CF7C8', { 'letter-spacing': 6 });
  rows.forEach(([lab, val, col, pk], i) => {
    const yy = -h / 2 + 140 + i * 86;
    g += S.rect(-w / 2 + 30, yy - 46, w - 60, 72, 20, { fill: '#FFFFFF', opacity: 0.08 });
    g += TF(esc(lab), -w / 2 + 60, yy, 36, '#FFFFFF', { 'text-anchor': 'start' });
    const sz = 50 * (1 + 0.25 * (pk || 0));
    g += T(esc(val), w / 2 - 60, yy + 6, sz, col || '#FFFFFF', { 'text-anchor': 'end', stroke: LINE, 'stroke-width': sz * 0.16, 'paint-order': 'stroke' });
  });
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1))));
}
// "YOUR BASE IS BEING STOLEN!" — the full-width red siren band (screen space, top)
function stealBand(t, k, y = 170, text = 'YOUR BASE IS BEING STOLEN!') {
  if (k <= 0) return '';
  const on = (t * 3) % 1 < 0.55;
  const h = 150;
  let g = S.rect(-40, -h / 2 - 16, W + 80, h + 32, 0, { fill: '#151515' });
  g += S.rect(-40, -h / 2, W + 80, h, 0, { fill: on ? '#E0183A' : '#B80E2C' });
  // scrolling hazard stripes
  const off = (t * 220) % 80;
  let d = '';
  for (let x = -120 - off; x < W + 120; x += 80) d += `M${f(x)} ${-h / 2 - 16} l40 0 l-16 16 l-40 0 Z M${f(x)} ${h / 2} l40 0 l-16 16 l-40 0 Z`;
  g += S.path(d, { fill: '#FFD21F' });
  g += B.chunky(text, 960, 26, 86, on ? '#FFFFFF' : '#FFE14D');
  // sirens
  for (const sx of [120, 1800]) {
    const a = t * 9;
    g += S.path(`M${sx} 0 L${f(sx + Math.cos(a) * 260)} ${f(Math.sin(a) * 260 - 40)} L${f(sx + Math.cos(a + 0.4) * 260)} ${f(Math.sin(a + 0.4) * 260 - 40)} Z`, { fill: '#FF8A9A', opacity: 0.35 });
    g += S.path(`M${sx - 44} 40 L${sx - 34} -26 Q${sx} -64 ${sx + 34} -26 L${sx + 44} 40 Z`, ol(on ? '#FF4D5E' : '#FF9AA6', 6)) + S.rect(sx - 56, 34, 112, 22, 8, ol('#3A3F5A', 5));
  }
  const e = lerp(1.6, 1, ease.outBack(clamp(k / 0.6, 0, 1)));
  return S.g(g, `translate(960 ${f(y)}) scale(${f(e)}) translate(-960 0)`, { opacity: f(clamp(k * 4, 0, 1)) });
}
// voice-call frame: two panels with names + mic bars (screen space, drawn OVER the two pictures)
function callFrame(t, o = {}) {
  const { split = 960, k = 1, left = 'YOU', right = 'xX_Chase_Xx', talkL = 0, talkR = 0, hang = 0, single = false } = o;
  let g = single ? '' : S.rect(split - 10, -20, 20, HH + 40, 0, { fill: LINE }) + S.rect(split - 4, -20, 8, HH + 40, 0, { fill: '#FF5FA8' });
  // top bar
  g += S.g(B.jelly(-300, -34, 600, 68, 34, '#2A1650', { fill: 'url(#bkPanel)', lip: 7, line: 6, glossH: 14 }) + S.circle(-250, 0, 12, { fill: (t * 2) % 1 < 0.6 ? '#3DFF7A' : '#1E8A3E' }) + TFS('VOICE CHAT · BRAINROT BASE', 20, 12, 30, '#FFFFFF', { 'letter-spacing': 2 }), tf(single ? 960 : split, 56, ease.outBack(clamp(k, 0, 1))));
  const plate = (x, name, talk, col) => {
    const w = B.textW(name, 36, 'F') + 120;
    let q = B.jelly(0, -32, w, 64, 32, '#1B1030', { lip: 6, line: 5, glossOp: 0.12 });
    for (let i = 0; i < 4; i++) { const hh = 8 + talk * (10 + 18 * Math.abs(Math.sin(t * 17 + i * 1.7))); q += S.rect(22 + i * 12, -hh / 2, 8, hh, 3, { fill: talk > 0.1 ? '#3DFF7A' : '#5A5A7A' }); }
    q += TF(esc(name), 80, 12, 34, col, { 'text-anchor': 'start' });
    return S.g(q, tf(x, 140));
  };
  if (single) g += plate(40, right, talkR, '#B9A2FF');
  else g += plate(40, left, talkL, '#FFE7B8') + plate(split + 40, right, talkR, '#B9A2FF');
  if (hang > 0) {
    g += S.rect(-20, -20, W + 40, HH + 40, 0, { fill: '#0A0618', opacity: f(0.85 * ease.out(hang)) });
    g += S.g(B.jelly(-260, -50, 520, 100, 50, '#E0183A', { lip: 9, line: 7, glossH: 22 }) + B.chunky('CALL ENDED', 0, 22, 60, '#FFFFFF'), tf(960, 520, ease.outBack(seg(hang, 0, 0.5))));
  }
  return g;
}

// ---------------------------------------------------------------- doodles (Dad's thought bubble, the theory boards)
// thought bubble (screen space): cloud of circles around (x, y) w × h; tail bubbles toward (tx, ty)
function thought(x, y, w, h, k, inner = '', tx = null, ty = null) {
  if (k <= 0) return '';
  const e = ease.outBack(clamp(k, 0, 1));
  const n = 14;
  let blobs = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; blobs.push([Math.cos(a) * w * 0.47, Math.sin(a) * h * 0.44, (w + h) * 0.09 * (0.85 + 0.3 * hash(i * 3.3))]); }
  let g = '';
  for (const [bx, by, r] of blobs) g += S.circle(bx, by, r + 7, { fill: LINE });
  g += S.ellipse(0, 0, w * 0.5 + 7, h * 0.46 + 7, { fill: LINE });
  for (const [bx, by, r] of blobs) g += S.circle(bx, by, r, { fill: '#FFFFFF' });
  g += S.ellipse(0, 0, w * 0.5, h * 0.46, { fill: '#FFFFFF' });
  g += inner;
  let tail = '';
  if (tx !== null) {
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const re = 1 / Math.hypot(ux / (w * 0.5), uy / (h * 0.46));   // the ellipse edge toward the head
    const out = (w + h) * 0.08, ex = ux * (re + out), ey = uy * (re + out), L_ = Math.max(0, d - re - out - 20);
    for (let i = 0; i < 3; i++) { const u = 0.2 + i * 0.32; const r = 30 - i * 8; tail += S.circle(ex + ux * L_ * u, ey + uy * L_ * u, r, ol('#FFFFFF', 6)); }
  }
  return S.g(tail + g, tf(x, y, e));
}
// a cartoon shark (side view, facing left; centre)
function shark(x, y, s = 1, o = {}) {
  const col = o.col || '#8FA3B8';
  let g = S.path('M-150 10 Q-120 -50 -20 -54 Q90 -56 150 -10 L210 -60 L196 4 L214 60 L150 16 Q80 54 -30 50 Q-120 48 -150 10 Z', ol(col, 7));
  g += S.path('M-40 -52 L-6 -120 L30 -54 Z', ol(col, 7)) + S.path('M-140 16 Q-60 48 60 36 Q-40 30 -140 16 Z', { fill: '#E8F0F6' });
  g += S.path('M-10 30 L20 70 L36 36 Z', ol(col, 5));
  g += S.circle(-96, -10, 9, { fill: LINE }) + S.circle(-93, -13, 3, { fill: '#FFFFFF' });
  g += S.path('M-146 14 L-136 24 L-128 14 L-120 24 L-112 14 L-104 24 L-96 14', { fill: '#FFFFFF', stroke: LINE, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  g += S.path('M-40 -16 Q-36 0 -40 16 M-26 -18 Q-22 0 -26 18', ln(4, '#5A6A80'));
  if (o.fake) g += S.g(S.rect(-90, -30, 180, 60, 10, { fill: 'none', stroke: '#D7263D', 'stroke-width': 7 }) + T('FAKE', 0, 18, 46, '#D7263D'), 'translate(20 0) rotate(-14)');
  return S.g(g, tf(x, y, s, o.rot || 0));
}
// a "FAKE" coin
const fakeCoin = (x, y, r, rot = 0) => B.coin(x, y, r, 0, rot) + S.g(S.rect(-r * 1.1, -r * 0.34, r * 2.2, r * 0.68, 6, { fill: 'none', stroke: '#D7263D', 'stroke-width': r * 0.12 }) + T('FAKE', 0, r * 0.2, r * 0.56, '#D7263D'), tf(x, y, 1, -18));
// a stick (from x, y along angle; len)
function stick(x, y, len = 300, rot = -60, s = 1) {
  const L_ = len;
  let g = S.path(`M0 0 Q${L_ * 0.3} -8 ${L_ * 0.55} 4 Q${L_ * 0.8} 12 ${L_} 0`, { fill: 'none', stroke: LINE, 'stroke-width': 26, 'stroke-linecap': 'round' });
  g += S.path(`M0 0 Q${L_ * 0.3} -8 ${L_ * 0.55} 4 Q${L_ * 0.8} 12 ${L_} 0`, { fill: 'none', stroke: '#9A6A3A', 'stroke-width': 15, 'stroke-linecap': 'round' });
  g += S.path(`M${L_ * 0.62} 4 L${L_ * 0.74} -40`, { fill: 'none', stroke: LINE, 'stroke-width': 16, 'stroke-linecap': 'round' }) + S.path(`M${L_ * 0.62} 4 L${L_ * 0.74} -40`, { fill: 'none', stroke: '#9A6A3A', 'stroke-width': 8, 'stroke-linecap': 'round' });
  g += S.path(`M${L_ * 0.74} -40 q20 -22 40 -6 q-18 18 -40 6 Z`, ol('#6AB04A', 3.5));
  g += S.path(`M${L_ * 0.2} -2 l18 0 M${L_ * 0.42} 2 l14 2`, ln(3, '#6A4422'));
  return S.g(g, tf(x, y, s, rot));
}
// the theory blueprints: kind 'A' (a box with a cat in it — x-ray) | 'B' (a cat that is a box)
function blueprint(x, y, k, t, kind, o = {}) {
  if (k <= 0) return '';
  const w = 640, h = 560;
  let g = B.jelly(-w / 2, -h / 2, w, h, 34, '#1F4FA8', { lip: 12, line: 8, glossOp: 0.12 });
  let grid = '';
  for (let gx = -w / 2 + 40; gx < w / 2; gx += 40) grid += `M${gx} ${-h / 2 + 12} V${h / 2 - 12}`;
  for (let gy = -h / 2 + 40; gy < h / 2; gy += 40) grid += `M${-w / 2 + 12} ${gy} H${w / 2 - 12}`;
  g += S.path(grid, ln(2, '#FFFFFF', 0.13));
  g += TFS(kind === 'A' ? 'THEORY A' : 'THEORY B', 0, -h / 2 + 62, 44, '#FFE14D', { 'letter-spacing': 4 });
  const wl = (d, w_ = 6, dash) => S.path(d, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': w_, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) });
  const draw = seg(k, 0.2, 1);
  if (kind === 'A') {
    // box (3/4) with an x-rayed cat inside
    g += wl('M-130 -40 L90 -40 L90 160 L-130 160 Z M-130 -40 L-70 -100 L150 -100 L90 -40 M150 -100 L150 100 L90 160', 7);
    g += wl('M-130 -40 L-170 -90 M90 -40 L60 -110', 6);
    if (draw > 0) {
      const c = 'M-80 140 Q-90 70 -50 50 Q-60 20 -48 -8 L-30 14 Q-14 8 2 14 L20 -8 Q32 20 22 50 Q60 70 52 140 Z M52 120 Q96 110 84 60';
      g += S.g(wl(c, 5, '12 10') + S.circle(-30, 34, 5, { fill: '#FFFFFF' }) + S.circle(4, 34, 5, { fill: '#FFFFFF' }), null, { opacity: f(draw * (0.7 + 0.3 * Math.sin(t * 6))) });
      g += S.g(TFS('CAT?', 0, 0, 30, '#9CF7C8'), tf(190, 40, 1, 8)) + wl('M150 46 Q120 60 60 80', 4);
      g += S.g(TFS('BOX', 0, 0, 30, '#9CF7C8'), tf(-200, -130)) + wl('M-180 -118 Q-170 -90 -140 -60', 4);
    }
    g += TFS('A BOX... WITH A CAT IN IT', 0, h / 2 - 40, 32, '#FFFFFF');
  } else {
    // a cat silhouette whose body IS a box
    g += wl('M-110 -30 L110 -30 L110 150 L-110 150 Z', 7);
    g += wl('M-110 -30 L-90 -110 L-40 -30 M40 -30 L90 -110 L110 -30', 7);
    g += wl('M110 120 Q190 110 170 30 Q160 0 180 -20', 7);
    g += S.circle(-44, 40, 12, { fill: '#FFFFFF' }) + S.circle(44, 40, 12, { fill: '#FFFFFF' }) + wl('M-14 80 q14 14 28 0', 5);
    g += wl('M-80 74 L-140 64 M-80 86 L-140 92 M80 74 L140 64 M80 86 L140 92', 4);
    if (draw > 0) {
      g += S.g(TFS('BOX?', 0, 0, 30, '#9CF7C8'), tf(-200, 40, 1, -8)) + wl('M-170 56 Q-150 80 -116 90', 4);
      g += S.g(TFS('CAT?', 0, 0, 30, '#9CF7C8'), tf(200, -110, 1, 8)) + wl('M170 -96 Q130 -96 100 -80', 4);
    }
    g += TFS('A CAT... THAT IS A BOX', 0, h / 2 - 40, 32, '#FFFFFF');
  }
  const st = clamp(o.stamp || 0, 0, 1);
  if (st > 0) g += S.g(S.rect(-230, -60, 460, 120, 16, { fill: 'none', stroke: '#FF3D6E', 'stroke-width': 11 }) + T('UNCONFIRMED', 0, 24, 66, '#FF3D6E'), `translate(0 40) rotate(${kind === 'A' ? -14 : 12}) scale(${f(lerp(2.4, 1, ease.outBack(st)))})`, { opacity: f(seg(st, 0, 0.15)) });
  return S.g(g, tf(x, y + (1 - ease.out(clamp(k, 0, 1))) * 300, (o.s || 1) * ease.outBack(clamp(k, 0, 1)), o.rot || 0));
}
// hand-drawn arrow + label (screen space): from (x0, y0) bending to the tip (x1, y1)
function arrowLabel(x0, y0, x1, y1, label, k, o = {}) {
  if (k <= 0) return '';
  const e = ease.outBack(clamp(k, 0, 1));
  const mx = (x0 + x1) / 2 + (o.bend ?? 60), my = (y0 + y1) / 2 - (o.bend ?? 60);
  const tx = lerp(x0, x1, e), ty = lerp(y0, y1, e);
  const ang = Math.atan2(y1 - my, x1 - mx);
  const d = `M${f(x0)} ${f(y0)} Q${f(lerp(x0, mx, e))} ${f(lerp(y0, my, e))} ${f(tx)} ${f(ty)}`;
  let g = S.path(d, ln(16, LINE)) + S.path(d, ln(8, o.col || '#FFE14D'));
  const hd = `M${f(tx)} ${f(ty)} l${f(Math.cos(ang + 2.6) * 46)} ${f(Math.sin(ang + 2.6) * 46)} M${f(tx)} ${f(ty)} l${f(Math.cos(ang - 2.6) * 46)} ${f(Math.sin(ang - 2.6) * 46)}`;
  g += S.path(hd, ln(16, LINE)) + S.path(hd, ln(8, o.col || '#FFE14D'));
  const size = o.size || 72;
  const lw = B.textW(label, size, 'L') + 50;
  g += S.g(B.jelly(-lw / 2, -size * 0.75, lw, size * 1.5, 20, o.bg || '#FF5FA8', { lip: 7, line: 6, glossH: 16 }) + B.chunky(label, 0, size * 0.36, size, '#FFFFFF'), tf(x0, y0, e, o.rot || -6));
  return g;
}
// polaroid (screen space, centre): inner = a 1920×1080 picture scaled into the photo
function polaroid(x, y, w, k, inner, o = {}) {
  if (k <= 0) return '';
  const h = w * 9 / 16, pad = 26, bot = 110;
  const id = S.uid('s02pol');
  let g = S.rect(-w / 2 - pad + 16, -h / 2 - pad + 22, w + 2 * pad, h + pad + bot, 10, { fill: '#000', opacity: 0.3 });
  g += S.rect(-w / 2 - pad, -h / 2 - pad, w + 2 * pad, h + pad + bot, 10, ol('#FFFDF5', 7));
  g += S.clipDef(id, S.rect(-w / 2, -h / 2, w, h, 4));
  g += S.g(S.g(inner, `translate(${f(-w / 2)} ${f(-h / 2)}) scale(${f(w / 1920)})`), null, { 'clip-path': `url(#${id})` });
  if (o.warm) g += S.rect(-w / 2, -h / 2, w, h, 4, { fill: '#FFB050', opacity: f(o.warm) });
  g += S.rect(-w / 2, -h / 2, w, h, 4, { fill: 'none', stroke: LINE, 'stroke-width': 5 });
  if (o.caption) g += S.el('text', { x: 0, y: h / 2 + bot * 0.62, 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': 58, fill: '#3A2A6A', 'text-anchor': 'middle', transform: 'rotate(-2)' }, esc(o.caption));
  const e = ease.outBack(clamp(k, 0, 1));
  return S.g(g, tf(x, y + (1 - ease.out(clamp(k, 0, 1))) * 600, (o.s || 1) * e, (o.rot ?? -4) + (1 - k) * 18));
}
// small stickers
function ageBadge(x, y, k, t, s = 1) {
  if (k <= 0) return '';
  let g = S.path(B.raysD(12, 130, t * 40, 0.5), { fill: '#FFE14D', opacity: 0.5 });
  g += S.circle(0, 0, 92, ol('#FF6FB5', 8)) + S.circle(0, 0, 74, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-dasharray': '10 10' });
  g += TFS('AGE', 0, -28, 30, '#FFFFFF', { 'letter-spacing': 4 }) + B.chunky('6', 0, 54, 100, 'url(#bkTxtGold)');
  // candle
  g += S.rect(-10, -150, 20, 56, 6, ol('#7FD0FF', 5)) + S.path('M-10 -140 L10 -128 M-10 -124 L10 -112 M-10 -108 L10 -96', ln(4, '#FFFFFF')) + S.path(`M0 -150 q${f(-12 + 4 * Math.sin(t * 20))} -18 0 -36 q${f(12 + 4 * Math.sin(t * 17))} 18 0 36 Z`, ol('#FFB020', 4));
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), 8));
}
function rosette(x, y, k, t, s = 1, text = '#1 FAN') {
  if (k <= 0) return '';
  let g = S.path('M-40 40 L-70 170 L-36 150 L-20 186 L0 60 Z M40 40 L70 170 L36 150 L20 186 L0 60 Z', ol('#3D8BFF', 6));
  let pet = '';
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pet += `M0 0 L${f(Math.cos(a) * 112)} ${f(Math.sin(a) * 112)} L${f(Math.cos(a + 0.2) * 112)} ${f(Math.sin(a + 0.2) * 112)} Z`; }
  g += S.circle(0, 0, 112, ol('#FF3D6E', 7)) + S.path(pet, { fill: '#FF6FB5' }) + S.circle(0, 0, 80, ol('#FFE14D', 7));
  g += B.chunky(text, 0, 18, text.length > 5 ? 40 : 52, '#FF3D6E');
  g += B.twinkles([[-100, -90, 18 * (0.6 + 0.4 * Math.sin(t * 8)), t * 60], [110, -60, 14 * (0.6 + 0.4 * Math.sin(t * 7 + 2)), 0]], '#FFF6CC', 4);
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), -10 + 4 * Math.sin(t * 3)));
}
function giftBow(x, y, s, k) {
  if (k <= 0) return '';
  let g = S.path('M0 0 Q-70 -70 -80 -10 Q-70 30 0 0 Z M0 0 Q70 -70 80 -10 Q70 30 0 0 Z', ol('#FF5FA8', 6)) + S.path('M-6 4 L-30 70 L-14 62 L-4 80 Z M6 4 L30 70 L14 62 L4 80 Z', ol('#FF5FA8', 5)) + S.circle(0, 0, 16, ol('#FF8AC8', 5));
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), 8));
}
// a crayon-y syllable bubble
function sylBubble(x, y, text, k, col, rot = 0, size = 90) {
  if (k <= 0) return '';
  const w = B.textW(text, size, 'L') + 60;
  const g = S.ellipse(0, 0, w / 2 + 10, size * 0.75, ol('#FFFFFF', 7)) + B.chunky(text, 0, size * 0.36, size, col);
  return S.g(g, tf(x, y - 40 * ease.out(clamp(k, 0, 1)), ease.outBack(clamp(k * 1.3, 0, 1)), rot));
}
// music notes rising
function notes(t, x, y, n = 4, col = '#FF5FA8', s = 1) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const ph = ((t * 0.8 + i / n) % 1);
    const nx = x + Math.sin(ph * 6 + i) * 40 + (i - n / 2) * 30, ny = y - ph * 220;
    g += S.g(S.path('M0 0 V-60 L36 -72 V-12', ln(7, LINE)) + S.ellipse(-8, 2, 14, 10, ol(col, 5)) + S.ellipse(28, -10, 14, 10, ol(col, 5)), tf(nx, ny, s * (0.7 + 0.3 * Math.sin(ph * 3)), -12), { opacity: f(1 - ph) });
  }
  return g;
}
// big comic hit word
const bang = (txt, x, y, k, size = 120, rot = -6, col = '#FFD21F') => K.bang(txt, x, y, k, size, rot, col);
// little grey rain cloud (sad)
function rainCloud(x, y, k, t, s = 1) {
  if (k <= 0) return '';
  let g = '';
  for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 30, ph = (t * 2.2 + i * 0.37) % 1; g += S.path(`M${f(dx)} ${f(20 + ph * 120)} l-4 16`, ln(5, '#7FB4FF', 1 - ph)); }
  g += B.cloud(0, 0, 0.75, '#9AA0B4');
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1))));
}
// "×11" style count badge
function countBadge(x, y, n, k, t, s = 1) {
  if (k <= 0) return '';
  const g = S.path(B.raysD(12, 150, t * 30, 0.45), { fill: '#FFE14D', opacity: 0.45 }) + S.circle(0, 0, 96, ol('#FF5FA8', 8)) + B.chunky('×' + n, 0, 30, 96, '#FFFFFF');
  return S.g(g, tf(x, y, s * ease.outBack(clamp(k, 0, 1)), -8));
}

// ---------------------------------------------------------------- the sepia flashback finish (screen space)
function sepia(t, k = 1, label = '') {
  if (k <= 0) return '';
  let g = S.rect(-20, -20, W + 40, HH + 40, 0, { fill: '#7A4A1A', opacity: f(0.42 * k) });
  g += S.rect(-20, -20, W + 40, HH + 40, 0, { fill: '#FFE2A8', opacity: f(0.16 * k) });
  // film scratches + dust (jump every 1/12 s)
  const fr = Math.floor(t * 12);
  let d = '';
  for (let i = 0; i < 3; i++) { const x = hash(fr * 3.1 + i) * W; d += `M${f(x)} -10 L${f(x + (hash(fr + i * 7) - 0.5) * 30)} ${HH + 10}`; }
  g += S.path(d, ln(2.5, '#FFF4D8', 0.5 * k));
  let dd = '';
  for (let i = 0; i < 10; i++) { const x = hash(fr * 1.7 + i * 2.3) * W, y = hash(fr * 2.9 + i * 4.1) * HH, r = 2 + hash(i + fr) * 5; dd += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`; }
  g += S.path(dd, { fill: '#2A1A0A', opacity: f(0.45 * k) });
  // dark rounded film gate
  g += S.path(`M-20 -20 H${W + 20} V${HH + 20} H-20 Z M60 40 Q60 20 90 20 H${W - 90} Q${W - 60} 20 ${W - 60} 40 V${HH - 40} Q${W - 60} ${HH - 20} ${W - 90} ${HH - 20} H90 Q60 ${HH - 20} 60 ${HH - 40} Z`, { fill: '#1A0E04', 'fill-rule': 'evenodd', opacity: f(0.85 * k) });
  if (label) g += S.el('text', { x: 130, y: 120, 'font-family': 'Lilita One, sans-serif', 'font-size': 64, fill: '#FFF1CC', opacity: f(0.9 * k), 'letter-spacing': 6 }, esc(label));
  // flicker
  if (Math.floor(t * 24) % 5 === 0) g += S.rect(0, 0, W, HH, 0, { fill: '#FFF1CC', opacity: f(0.06 * k) });
  return g;
}

// ---------------------------------------------------------------- the hero at the PC, seen from the monitor ("facecam")
// a desk edge + RGB keyboard + mouse across the bottom of the frame (screen space)
function deskFG(t, o = {}) {
  const night = !!o.night;
  const y = o.y ?? 900;
  let g = S.rect(-40, y, W + 80, HH - y + 40, 0, { fill: night ? '#1A1A2E' : '#2A2A3E', stroke: LINE, 'stroke-width': 8 });
  g += S.rect(-40, y, W + 80, 12, 0, { fill: '#2EE6D6', opacity: 0.85 });
  const kx = o.kx ?? 960, kw = 1100;
  g += S.path(`M${kx - kw / 2} ${y + 70} L${kx - kw / 2 + 40} ${y - 46} L${kx + kw / 2 - 40} ${y - 46} L${kx + kw / 2} ${y + 70} Z`, ol('#23263A', 7));
  let keys = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 18; c++) {
    const u = c / 17, x0 = lerp(kx - kw / 2 + 60 + r * -12, kx + kw / 2 - 60 + r * 12, u), yy = y - 30 + r * 32;
    const col = B.rainbowAt(u * 0.8 - t * 0.35 + r * 0.05);
    keys += S.rect(x0 - 22, yy, 44, 24, 5, { fill: col, opacity: 0.85 });
  }
  g += keys + S.path(`M${kx - kw / 2 + 40} ${y - 46} L${kx + kw / 2 - 40} ${y - 46}`, ln(4, '#FFFFFF', 0.3));
  // mouse
  g += S.ellipse(kx + kw / 2 + 170, y + 20, 56, 76, ol('#23263A', 7)) + S.path(`M${kx + kw / 2 + 170} ${y - 50} V${y - 4}`, ln(4, '#FF5FA8'));
  // cans
  for (const [cx, cs, cc, rot] of o.cans || []) g += H.energyCan(cx, y + 10, cs, H.tone(), { col: cc, rot });
  return g;
}
// screen-light wash on the face side (cheap translucent ellipse)
const faceGlow = (x, y, r, col, k) => (k > 0 ? S.ellipse(x, y, r, r * 1.1, { fill: col, opacity: f(0.16 * k) }) + S.ellipse(x, y, r * 0.65, r * 0.75, { fill: col, opacity: f(0.12 * k) }) : '');

module.exports = {
  LINE, tf, esc, TS, TFS, pop, sc, fade, shakeAll, boing, camAt, toScr, shakeTf,
  whip, smash, flashCol, zoomLines, streaks, dim, letterbox, spot, raysBg, dots,
  gcamTf, g2s, gview, lerpCam, gcamKeys,
  cursor, chip, downArrow, newBanner, freezeIntro, portrait, humanCard, wanted,
  sellMenu, dayPlaque, statsBoard, stealBand, callFrame,
  thought, shark, fakeCoin, stick, blueprint, arrowLabel, polaroid, ageBadge, rosette, giftBow, sylBubble, notes, bang, rainCloud, countBadge,
  sepia, deskFG, faceGlow,
};
