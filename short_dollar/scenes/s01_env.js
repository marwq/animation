// Private helpers for the Short "$1 a Second vs $1,000,000 a Second… for 60 Seconds" (s01): the split-screen panel camera,
// the seam HUD (the game timer + the two cash pills), transitions, and the props the shared kits don't have: the money sack,
// the candy bar, Chase's gold chain, the mansion + SOLD sign, the SECRET spawn portal, Mo's Mart inside (back wall, counter,
// register, pizza warmer), the spinning price tag, the NO! stamp, the cover backdrops and the final scoreboard rows.
'use strict';

const K = require('./kit');
const B = require('./brkit');
const R = require('./respawn');
const { S, f, clamp, lerp, ease, seg, hash, ol, ln } = K;

const LINE = '#151515';
const FW = 1080, FH = 1920;
const P = B.P;
const tf = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const stroked = (sw, extra = {}) => ({ stroke: LINE, 'stroke-width': f(sw), 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...extra });
const TS = (txt, x, y, size, fill, extra = {}) => K.T(txt, x, y, size, fill, stroked(size * 0.16, extra));
const TFS = (txt, x, y, size, fill, extra = {}) => K.TF(txt, x, y, size, fill, stroked(size * 0.18, extra));
const pop = (t, t0, d = 0.28) => ease.outBack(seg(t, t0, t0 + d));
const sc = (inner, x, y, k) => (k <= 0.001 ? '' : Math.abs(k - 1) < 1e-4 ? inner : S.g(inner, `translate(${f(x)} ${f(y)}) scale(${f(k)}) translate(${f(-x)} ${f(-y)})`));
const fade = (inner, op) => (op <= 0.003 || !inner ? '' : op >= 0.997 ? inner : S.g(inner, null, { opacity: f(op) }));
const mod = (a, n) => ((a % n) + n) % n;
const star4 = (x, y, r, rot = 0) => R.star4(x, y, r, rot);
const twinkle = (pts, col = '#FFFFFF') => { const d = pts.map(([x, y, r, rot]) => star4(x, y, r, rot || 0)).join(''); return d ? S.path(d, { fill: col, stroke: LINE, 'stroke-width': 3, 'stroke-linejoin': 'round' }) : ''; };
const money = (v) => '$' + Math.floor(Math.abs(v) + 1e-6).toLocaleString('en-US');
// squash/stretch impulse after t0 -> { sx, sy }
function boing(t, t0, amp = 0.25, dur = 0.7) {
  const k = t - t0;
  if (k < 0 || k > dur) return { sx: 1, sy: 1 };
  const v = amp * Math.exp(-k * 7) * Math.cos(k * 20);
  return { sx: 1 - v * 0.6, sy: 1 + v };
}
function shakeOf(t, list) {
  let sx = 0, sy = 0;
  for (const [t0, d, a] of list) { const s = K.shake(t, t0, d, a); sx += s.sx; sy += s.sy; }
  return { sx, sy };
}

// ---------------------------------------------------------------- split-screen panels
// A panel is a rect of the vertical frame. A panel camera { cx, cy, z, fx, fy, sx, sy } puts the WORLD point (cx, cy) (world =
// the long video's 1920x1080 frame space, where every set and actor scale lives) at the panel point (fx·w, fy·h), zoomed z.
// cam1920(c) is the matching camera for the shared camera sets (street, townSquare…): they draw as if on a 1920 frame centred
// on (960, 540), and panelWrap() shifts that frame centre onto the panel focus.
const cam1920 = (c) => ({ zoom: c.z, x: c.cx - 960, y: c.cy - 540, sx: 0, sy: 0 });
function panelWrap(P_, c, inner, bg = null) {
  const dx = P_.w * (c.fx ?? 0.5) - 960 + (c.sx || 0), dy = P_.h * (c.fy ?? 0.5) - 540 + (c.sy || 0);
  const g = c.rot ? `translate(${f(P_.w / 2)} ${f(P_.h / 2)}) rotate(${f(c.rot)}) translate(${f(dx - P_.w / 2)} ${f(dy - P_.h / 2)})` : `translate(${f(dx)} ${f(dy)})`;
  return `<svg x="${f(P_.x)}" y="${f(P_.y)}" width="${f(P_.w)}" height="${f(P_.h)}" overflow="hidden">` + (bg ? S.rect(0, 0, P_.w, P_.h, 0, { fill: bg }) : '') + S.g(inner, g) + '</svg>';
}
// world point -> frame point for a panel camera
function toFrame(P_, c, x, y) {
  return { x: P_.x + P_.w * (c.fx ?? 0.5) + (c.sx || 0) + (x - c.cx) * c.z, y: P_.y + P_.h * (c.fy ?? 0.5) + (c.sy || 0) + (y - c.cy) * c.z, z: c.z };
}
// blend two panel cameras
function camLerp(a, b, u) {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerp(a[k] ?? b[k] ?? 0, b[k] ?? a[k] ?? 0, u);
  return o;
}
function camPath(t, keys, easing = ease.inOut) {
  if (t <= keys[0][0]) return { ...keys[0][1] };
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) return camLerp(a, b, easing(seg(t, t0, t1)));
  }
  return { ...keys[keys.length - 1][1] };
}

// ---------------------------------------------------------------- transitions / overlays (frame space, rect-limited)
function whip(t, tc, rect, dir = 1, dur = 0.12) {
  const d = t - tc;
  if (Math.abs(d) > dur) return '';
  const k = 1 - Math.abs(d) / dur;
  const [x0, y0, w, h] = rect;
  let p = '';
  for (let i = 0; i < 12; i++) {
    const y = y0 + hash(i * 3.7) * h, len = 200 + hash(i) * 500, th = 6 + hash(i * 2.2) * 14;
    const x = x0 + mod(hash(i * 5.1) * (w + 600) + dir * d * 12000, w + 600) - 300;
    p += `M${f(x)} ${f(y)}h${f(len)}v${f(th)}h${f(-len)}Z`;
  }
  return S.rect(x0, y0, w, h, 0, { fill: '#FFFFFF', opacity: f(0.45 * k) }) + S.path(p, { fill: '#FFFFFF', opacity: f(0.85 * k) });
}
const flashRect = (t, tc, rect, dur = 0.14, a = 0.8, col = '#FFFFFF') => (t >= tc && t < tc + dur ? S.rect(rect[0], rect[1], rect[2], rect[3], 0, { fill: col, opacity: f(a * (1 - (t - tc) / dur)) }) : '');
function zoomLines(cx, cy, k, t, col = '#FFFFFF', n = 20, r0b = 300, len = 900) {
  if (k <= 0) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i * 3.1) * 0.2, r0 = r0b + hash(i + Math.floor(t * 12)) * 120, r1 = r0 + len;
    const w = 8 + hash(i * 1.7) * 12;
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay * w, ny = ax * w;
    d += `M${f(cx + ax * r0)} ${f(cy + ay * r0)}L${f(cx + ax * r1 + nx)} ${f(cy + ay * r1 + ny)}L${f(cx + ax * r1 - nx)} ${f(cy + ay * r1 - ny)}Z`;
  }
  return S.path(d, { fill: col, opacity: f(0.75 * k) });
}
const raysAt = (x, y, r, n, rot, col, op, width = 0.45) => (op > 0 ? S.path(B.raysD(n, r, rot, width), { fill: col, opacity: f(op), transform: `translate(${f(x)} ${f(y)})` }) : '');

// ---------------------------------------------------------------- the seam HUD
// the game timer: a chunky jelly capsule with a stopwatch (pie fills, hand sweeps) and big digits; hot = the last 10 s
function timerText(T) { const s = Math.floor(T + 1e-6); return s >= 60 ? '1:00' : '0:' + String(s).padStart(2, '0'); }
function gameTimer(o) {
  const { x = 540, y = 900, s = 1, T = 0, t = 0, run = true, label = null } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const hot = clamp((T - 49.5) / 1.5, 0, 1) * (T < 60 ? 1 : 0);
  const fr = mod(T, 1), tick = run && T > 0.02 && T < 60 ? Math.exp(-fr * 9) : 0;
  const w = 330, h = 136, r = 60;
  const rim = hot > 0 ? (Math.floor(T) % 2 ? '#FF3B4E' : '#FF9A2E') : T >= 60 ? '#FFE14D' : '#8CFF4A';
  let g = '';
  // glow when hot
  if (hot > 0) g += S.rect(-w / 2 - 26, -h / 2 - 26, w + 52, h + 52 + 12, r + 26, { fill: '#FF3B4E', opacity: f(0.28 * hot * (0.6 + 0.4 * tick)) });
  g += B.jelly(-w / 2, -h / 2, w, h, r, P.grape, { fill: hot > 0.5 ? '#8A1430' : 'url(#bkPanel)', stripe: true, lip: 14, line: 8 });
  g += S.rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, r - 9, { fill: 'none', stroke: rim, 'stroke-width': 6 });
  // stopwatch
  const sx = -w / 2 + 70, sr = 46;
  let sw = S.rect(sx - 11, -sr - 22, 22, 16, 5, ol('#E9ECF6', 5)) + S.rect(sx - 18, -sr - 30, 36, 12, 5, ol(hot > 0 ? '#FF3B4E' : '#FF5FA8', 5));
  sw += S.circle(sx, 0, sr, ol('#FFFFFF', 7));
  const frac = clamp(T / 60, 0, 1);
  if (frac > 0.002) {
    const a1 = -Math.PI / 2 + frac * Math.PI * 2, rr = sr - 9;
    sw += frac >= 0.999 ? S.circle(sx, 0, rr, { fill: hot > 0 ? '#FF9A2E' : '#FFC93C' }) : S.path(`M${f(sx)} 0 L${f(sx)} ${f(-rr)} A${f(rr)} ${f(rr)} 0 ${frac > 0.5 ? 1 : 0} 1 ${f(sx + Math.cos(a1) * rr)} ${f(Math.sin(a1) * rr)} Z`, { fill: hot > 0 ? '#FF9A2E' : '#FFC93C' });
  }
  const ha = -Math.PI / 2 + frac * Math.PI * 2;
  sw += S.path(`M${f(sx)} 0 L${f(sx + Math.cos(ha) * (sr - 12))} ${f(Math.sin(ha) * (sr - 12))}`, ln(7)) + S.circle(sx, 0, 7, { fill: LINE });
  g += S.g(sw, tick ? tf(sx, 0, 1 + 0.08 * tick) + ` translate(${f(-sx)} 0)` : null);
  // digits
  const str = label || timerText(T);
  const dc = hot > 0 ? '#FFFFFF' : T >= 60 ? 'url(#bkTxtGold)' : '#FFFFFF';
  const sz = 100 * (1 + 0.1 * tick * (hot > 0 ? 1.6 : 0.4));
  g += S.g(K.T(str, 0, sz * 0.36, sz, dc, stroked(sz * 0.15, { 'letter-spacing': 2 })), tf(52, 2));
  const pulse = 1 + (hot > 0 ? 0.07 * tick : 0.025 * tick);
  return S.g(g, tf(x, y, s * pulse * ease.outBack(k)));
}
// a cash pill centred at (x, y): coin + "$12" (+ a small "+$1/s" chip); big = digits size
function cashPill(o) {
  const { x = 540, y = 800, value = 0, s = 1, size = 64, t = 0, rate = null, gold = false } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const str = o.text || money(value);
  const bump = clamp(o.bump || 0, 0, 1);
  const tw = B.textW(str, size, 'L', 1) + 4;
  const cw = rate ? B.textW(rate, 30, 'L') + 30 : 0;
  const h = size * 1.28, w = tw + h * 0.95 + 46 + (cw ? cw + 14 : 0);
  let g = B.jelly(-w / 2, -h / 2, w, h, h / 2, '#22113F', { fill: gold ? '#2A1030' : '#1C0F3A', lip: 9, line: 7, glossH: 12, glossOp: 0.16 });
  g += S.rect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, h / 2 - 7, { fill: 'none', stroke: gold ? '#FFC93C' : '#2FBF4F', 'stroke-width': 5 });
  const cx = -w / 2 + h * 0.55;
  g += B.coin(cx, 0, h * 0.36, Math.sin(t * 2.4) * 0.6);
  const vc = bump > 0.05 && bump < 0.4 ? '#FFFFFF' : gold ? 'url(#bkTxtGold)' : 'url(#bkTxtGreen)';
  const nx = cx + h * 0.48 + 6;
  g += S.g(K.T(str, 0, size * 0.36, size, vc, stroked(size * 0.16, { 'text-anchor': 'start' })), tf(nx, 0, 1 + 0.12 * Math.sin(bump * Math.PI)));
  if (cw) {
    const rx = w / 2 - cw / 2 - 16;
    g += B.jelly(rx - cw / 2, -21, cw, 42, 21, '#2FBF4F', { lip: 4, line: 5, glossH: 9, shadow: false }) + K.T(rate, rx, 11, 30, '#FFFFFF', stroked(6));
  }
  if (bump > 0 && bump < 0.6) { const u = bump / 0.6; g += twinkle([[nx + tw * 0.3, -h * 0.55 - 24 * u, 14 * Math.sin(u * Math.PI)], [nx + tw * 0.8, -h * 0.4 - 30 * u, 11 * Math.sin(u * Math.PI)]], '#FFF6B0'); }
  return S.g(g, tf(x, y, s * ease.outBack(k)));
}
// the seam: a dark band with gold trim and chevrons moving up (top world) / down (bottom world)
function seamBand(y, t, o = {}) {
  const h = o.h ?? 26;
  let g = S.rect(-10, y - h / 2, FW + 20, h, 0, { fill: '#160C2A' });
  g += S.path(`M-10 ${f(y - h / 2)}H${FW + 10}M-10 ${f(y + h / 2)}H${FW + 10}`, ln(6, '#FFC93C'));
  g += S.path(`M-10 ${f(y - h / 2 - 4)}H${FW + 10}M-10 ${f(y + h / 2 + 4)}H${FW + 10}`, ln(3, LINE));
  let d = '';
  for (let i = 0; i < 16; i++) { const xx = mod(i * 80 + t * 90, FW + 80) - 40; d += `M${f(xx - 12)} ${f(y + 5)}L${f(xx)} ${f(y - 5)}L${f(xx + 12)} ${f(y + 5)}`; }
  g += S.path(d, ln(4, '#FFC93C', 0.55));
  return g;
}

// ---------------------------------------------------------------- props (world / hero units: authored at s 1, feet / bottom at 0,0)
// money sack: bottom centre; label '$' or a number string; fill 0..1 how full (flat → round); open = coins peek out
function sack(o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0, label = '$', col = '#C99A5B', open = 0, squash = 0 } = o;
  const k = clamp(o.fill ?? 1, 0.25, 1);
  const w = 120 * lerp(0.75, 1, k), hh = 210 * lerp(0.7, 1, k);
  let g = S.ellipse(0, 4, w * 1.05, 16, { fill: '#000', opacity: 0.18 });
  const body = `M${f(-w * 0.8)} 0 Q${f(-w * 1.12)} ${f(-hh * 0.08)} ${f(-w * 1.04)} ${f(-hh * 0.45)} Q${f(-w * 0.9)} ${f(-hh * 0.86)} ${f(-w * 0.34)} ${f(-hh * 0.92)} L${f(w * 0.34)} ${f(-hh * 0.92)} Q${f(w * 0.9)} ${f(-hh * 0.86)} ${f(w * 1.04)} ${f(-hh * 0.45)} Q${f(w * 1.12)} ${f(-hh * 0.08)} ${f(w * 0.8)} 0 Z`;
  g += S.path(body, ol(col, 7));
  g += S.path(`M${f(w * 0.55)} ${f(-hh * 0.1)} Q${f(w * 0.95)} ${f(-hh * 0.4)} ${f(w * 0.55)} ${f(-hh * 0.8)} L${f(w * 0.3)} ${f(-hh * 0.85)} Q${f(w * 0.7)} ${f(-hh * 0.45)} ${f(w * 0.35)} ${f(-hh * 0.06)} Z`, { fill: '#8A5E2E', opacity: 0.35 });
  g += S.path(`M${f(-w * 0.7)} ${f(-hh * 0.55)} Q${f(-w * 0.6)} ${f(-hh * 0.78)} ${f(-w * 0.3)} ${f(-hh * 0.82)}`, ln(8, '#FFFFFF', 0.35));
  // neck + tie + flare
  g += S.path(`M${f(-w * 0.34)} ${f(-hh * 0.92)} Q0 ${f(-hh * 0.86)} ${f(w * 0.34)} ${f(-hh * 0.92)} L${f(w * 0.22)} ${f(-hh * 1.02)} L${f(-w * 0.22)} ${f(-hh * 1.02)} Z`, ol(col, 6));
  g += S.rect(-w * 0.3, -hh * 1.06, w * 0.6, hh * 0.07, 8, ol('#7A3E1A', 5));
  if (open > 0) for (let i = 0; i < 4; i++) g += B.coin(-w * 0.24 + i * w * 0.16, -hh * 1.12 - (i % 2) * 10, 16, i * 0.9, (i - 1.5) * 15);
  g += S.path(`M${f(-w * 0.26)} ${f(-hh * 1.04)} Q${f(-w * 0.5)} ${f(-hh * 1.22)} ${f(-w * 0.3)} ${f(-hh * 1.3)} Q0 ${f(-hh * 1.16)} ${f(w * 0.3)} ${f(-hh * 1.3)} Q${f(w * 0.5)} ${f(-hh * 1.22)} ${f(w * 0.26)} ${f(-hh * 1.04)} Z`, ol(col, 6));
  // the $ (or a number)
  const sz = label.length > 2 ? 54 : 120;
  g += K.T(label, 0, -hh * 0.36 + sz * 0.34, sz, '#6E3E14', { stroke: '#F2D6A2', 'stroke-width': 6, 'paint-order': 'stroke' });
  const sq = squash ? `scale(${f(1 + squash * 0.12)} ${f(1 - squash * 0.12)})` : '';
  return S.g(g, tf(x, y, s, rot) + sq);
}
// candy bar: centre, ≈ 230 × 92 at s 1; open 0..1 peels the wrapper back (chocolate squares)
function candyBar(o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0, open = 0, bite = 0 } = o;
  const w = 230, h = 92;
  let g = '';
  if (open > 0) {
    const cw = w * 0.42 * open;
    g += S.rect(w / 2 - cw - 20, -h / 2 + 8, cw + 30, h - 16, 10, ol('#6B3A1E', 6));
    for (let i = 0; i < 3; i++) g += S.path(`M${f(w / 2 - cw + i * cw / 3 - 10)} ${f(-h / 2 + 12)} v${f(h - 24)}`, ln(4, '#4A2410'));
    if (bite > 0) g += S.circle(w / 2 + 8, -10, 30 * bite, { fill: o.bg || '#FFFFFF' });
  }
  const ww = w - (open > 0 ? w * 0.42 * open : 0);
  const x0 = -w / 2;
  g += S.path(`M${f(x0 - 14)} ${f(-h / 2 - 4)} L${f(x0 + 6)} ${f(-h / 2 + 10)} L${f(x0 + 6)} ${f(h / 2 - 10)} L${f(x0 - 14)} ${f(h / 2 + 4)} L${f(x0 - 6)} 0 Z`, ol('#C02F6E', 5));
  g += S.rect(x0 + 4, -h / 2, ww - 4, h, 12, ol('#8B3FD9', 6));
  g += S.rect(x0 + 4 + ww * 0.18, -h / 2, ww * 0.5, h, 0, { fill: '#FFC93C' }) + S.path(`M${f(x0 + 4 + ww * 0.18)} ${f(-h / 2)} v${h} M${f(x0 + 4 + ww * 0.68)} ${f(-h / 2)} v${h}`, ln(5));
  g += K.T('CHOCO', x0 + 4 + ww * 0.43, 14, 38, '#8B3FD9', { stroke: '#FFFFFF', 'stroke-width': 5, 'paint-order': 'stroke' });
  g += S.path(`M${f(x0 + 18)} ${f(-h / 2 + 14)} H${f(x0 + ww - 10)}`, ln(6, '#FFFFFF', 0.4));
  if (open <= 0) g += S.path(`M${f(-x0 - 6)} ${f(-h / 2 + 10)} L${f(-x0 + 14)} ${f(-h / 2 - 4)} L${f(-x0 + 6)} 0 L${f(-x0 + 14)} ${f(h / 2 + 4)} L${f(-x0 - 6)} ${f(h / 2 - 10)} Z`, ol('#C02F6E', 5));
  return S.g(g, tf(x, y, s, rot));
}
// Chase's gold chain (front view, body space at the hero scale): k 0..1 drops it on (from above)
function goldChain(k = 1, t = 0, turn = 0) {
  if (k <= 0) return '';
  const dy = (1 - ease.outBack(k)) * -260, cx = turn * 34;
  let d = `M${f(cx - 74)} -548 Q${f(cx - 70)} -430 ${f(cx)} -404 Q${f(cx + 70)} -430 ${f(cx + 74)} -548`;
  let g = S.path(d, ln(26)) + S.path(d, ln(17, '#FFC93C')) + S.path(d, { ...ln(8, '#B97A0E'), 'stroke-dasharray': '6 14' });
  const sw = Math.sin(t * 3) * 4;
  g += S.g(S.circle(0, 0, 40, ol('#FFC93C', 7)) + S.circle(0, 0, 29, { fill: 'none', stroke: '#E09A00', 'stroke-width': 5 }) + K.T('$', 0, 17, 50, '#B97A0E') + S.path('M-22 -18 Q-8 -30 8 -28', ln(6, '#FFF6CC')), tf(cx + sw * 0.5, -366, 1, sw));
  if (k < 1) g += twinkle([[cx - 60, -470, 22 * (1 - k)], [cx + 70, -420, 16 * (1 - k)]], '#FFF6B0');
  return S.g(g, `translate(0 ${f(dy)})`);
}
// sunglasses (body space, front view, hero head): on the eyes ≈ y -700
function shades(k = 1, turn = 0) {
  if (k <= 0) return '';
  const dy = (1 - ease.outBack(k)) * -200, cx = turn * 40;
  const lens = (x) => S.path(`M${f(x - 58)} -730 H${f(x + 58)} Q${f(x + 56)} -662 ${f(x)} -662 Q${f(x - 56)} -662 ${f(x - 58)} -730 Z`, ol('#151515', 6)) + S.path(`M${f(x - 40)} -716 L${f(x - 14)} -716`, ln(6, '#FFFFFF', 0.5));
  return S.g(lens(cx - 66) + lens(cx + 66) + S.path(`M${f(cx - 10)} -724 H${f(cx + 10)}`, ln(8)), `translate(0 ${f(dy)})`);
}
// shopkeeper's apron (lite adult, front view, body space)
function apron(col = '#2EC4B6') {
  return S.path('M-96 -500 L96 -500 L110 -170 L-110 -170 Z', ol(col, 6)) + S.path('M-96 -500 Q-60 -560 -40 -600 M96 -500 Q60 -560 40 -600', ln(10, col)) +
    S.rect(-50, -360, 100, 60, 10, ol('#FFFFFF', 4)) + K.T('MO', 0, -318, 38, col);
}
// the mansion: bottom centre (x, y), ≈ 1400 × 980 at s 1
function mansion(o = {}) {
  const { x = 0, y = 0, s = 1, t = 0 } = o;
  const wall = '#FFF1D8', wall2 = '#F6DDB6', roof = '#6A4FC4', roof2 = '#4E37A0', gold = '#FFC93C', win = '#9FE3FF';
  let g = S.ellipse(0, 10, 760, 40, { fill: '#000', opacity: 0.15 });
  const window_ = (wx, wy, ww = 90, wh = 130, arch = true) => {
    let w_ = S.path(arch ? `M${wx - ww / 2} ${wy + wh / 2} V${wy - wh / 2 + ww / 2} A${ww / 2} ${ww / 2} 0 0 1 ${wx + ww / 2} ${wy - wh / 2 + ww / 2} V${wy + wh / 2} Z` : `M${wx - ww / 2} ${wy - wh / 2} H${wx + ww / 2} V${wy + wh / 2} H${wx - ww / 2} Z`, ol(win, 6));
    w_ += S.path(`M${wx} ${wy - wh / 2 + 6} V${wy + wh / 2} M${wx - ww / 2} ${wy + 10} H${wx + ww / 2}`, ln(5, '#FFFFFF'));
    w_ += S.path(`M${wx - ww / 2 + 12} ${wy + wh / 2 - 14} L${wx - 8} ${wy - wh / 2 + 30}`, ln(8, '#FFFFFF', 0.5));
    w_ += S.rect(wx - ww / 2 - 10, wy + wh / 2, ww + 20, 16, 4, ol(gold, 5));
    return w_;
  };
  for (const sd of [-1, 1]) {
    // wings
    const x0 = sd < 0 ? -720 : 300, x1 = sd < 0 ? -300 : 720;
    g += S.rect(x0, -540, x1 - x0, 540, 0, ol(wall, 7));
    g += S.rect(x0, -540, x1 - x0, 40, 0, ol(wall2, 6));
    g += S.path(`M${x0 - 30} -540 L${x0 + 30} -640 L${x1 - 30} -640 L${x1 + 30} -540 Z`, ol(roof, 7));
    g += S.path(`M${x0 - 30} -540 H${x1 + 30}`, ln(14, gold)) + S.path(`M${x0 - 30} -540 H${x1 + 30}`, { ...ln(4, LINE), transform: 'translate(0 9)' });
    for (const wx of [x0 + 90, x0 + 210, x0 + 330]) { g += window_(wx, -400, 84, 120); g += window_(wx, -170, 84, 150); }
    // chimney
    g += S.rect(sd * 600 - 30, -720, 60, 100, 0, ol('#C8665A', 6));
  }
  // centre block
  g += S.rect(-300, -760, 600, 760, 0, ol(wall, 7));
  g += S.path('M-340 -760 L0 -930 L340 -760 Z', ol(roof, 7)) + S.path('M-250 -778 L0 -900 L250 -778 Z', ol(roof2, 5));
  g += S.circle(0, -830, 36, ol(win, 6)) + S.path('M-36 -830 H36 M0 -866 V-794', ln(4, '#FFFFFF'));
  g += S.path('M-340 -760 H340', ln(16, gold)) + S.path('M-340 -752 H340', ln(4, LINE));
  // dome + flag
  g += S.path('M-90 -930 Q-90 -1050 0 -1050 Q90 -1050 90 -930 Z', ol(gold, 7)) + S.path('M-50 -960 Q-48 -1020 10 -1030', ln(8, '#FFF6CC', 0.7));
  g += S.path('M0 -1050 V-1150', ln(8)) + S.path(`M0 -1150 L${f(90 + 8 * Math.sin(t * 6))} ${f(-1128 + 6 * Math.sin(t * 5))} L0 -1104 Z`, ol('#2FBF4F', 5)) + K.T('$', 34, -1114, 32, '#FFFFFF');
  for (const wx of [-170, 170]) g += window_(wx, -560, 90, 130);
  g += window_(0, -560, 100, 140);
  // columns
  for (const cx of [-250, -125, 125, 250]) g += S.rect(cx - 22, -700, 44, 640, 6, ol('#FFFFFF', 6)) + S.rect(cx - 32, -720, 64, 26, 5, ol(gold, 5)) + S.rect(cx - 32, -70, 64, 26, 5, ol(gold, 5)) + S.path(`M${cx - 8} -690 V-80`, ln(4, '#E5E0F0'));
  // door
  g += S.path('M-80 -60 V-250 A80 80 0 0 1 80 -250 V-60 Z', ol('#B5651D', 7)) + S.path('M0 -330 V-60', ln(5)) + S.circle(-16, -160, 7, ol(gold, 3)) + S.circle(16, -160, 7, ol(gold, 3));
  // steps
  for (let i = 0; i < 3; i++) g += S.rect(-190 + i * 40, -60 + i * 20 - 0, 380 - i * 80, 22, 4, ol('#E8E4F0', 5));
  g += twinkle([[-500, -600, 18 * (0.5 + 0.5 * Math.sin(t * 5))], [420, -380, 14 * (0.5 + 0.5 * Math.sin(t * 4 + 2))], [60, -1010, 16 * (0.5 + 0.5 * Math.sin(t * 6 + 1))]], '#FFFFFF');
  return S.g(g, tf(x, y, s));
}
// the SOLD sign: post at (x, y) ground, k 0..1 = the red SOLD! banner slams across
function soldSign(o = {}) {
  const { x = 0, y = 0, s = 1, t = 0 } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  let g = S.rect(-14, -420, 28, 420, 4, ol('#8A5A2E', 6)) + S.rect(-150, -400, 300, 22, 4, ol('#8A5A2E', 6));
  const sw = Math.sin(t * 2.2) * 2;
  let b = S.path('M-120 -378 V-360 M120 -378 V-360', ln(5)) + S.rect(-150, -360, 300, 170, 14, ol('#FFFFFF', 7)) + S.rect(-138, -348, 276, 146, 8, { fill: 'none', stroke: '#2E6FD8', 'stroke-width': 5 });
  b += K.T('FOR SALE', 0, -280, 52, '#2E6FD8') + K.TF('CALL 555-RICH', 0, -230, 26, '#555555');
  if (k > 0) {
    const u = ease.outBack(k), sk = lerp(2.2, 1, u);
    b += S.g(S.rect(-170, -40, 340, 80, 10, ol('#FF3B4E', 7)) + K.T('SOLD!', 0, 26, 70, '#FFFFFF', stroked(10)), `translate(0 -276) rotate(-14) scale(${f(sk)})`, k < 1 ? { opacity: f(clamp(k * 3, 0, 1)) } : {});
  }
  g += S.g(b, `rotate(${f(sw)} 0 -380)`);
  return S.g(g, tf(x, y, s));
}
// the SECRET spawn portal: an upright oval on the ground (x, y = ground centre), k opens it, flash 0..1
function portal(o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, flash = 0 } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0.01) return '';
  const rx = 210 * ease.outBack(k), ry = 300 * ease.outBack(k), cy = -ry - 10;
  let g = S.ellipse(0, 0, rx * 1.2, 30, { fill: '#B04BFF', opacity: 0.35 });
  for (let i = 3; i >= 1; i--) g += S.ellipse(0, cy, rx + 40 * i, ry + 40 * i, { fill: '#B04BFF', opacity: f(0.1 + 0.04 * (3 - i)) });
  g += S.ellipse(0, cy, rx, ry, { fill: '#12061F' });
  // swirl arms
  let arms = '';
  for (let i = 0; i < 6; i++) arms += S.path(`M0 0 C${f(rx * 0.3)} ${f(-ry * 0.12)} ${f(rx * 0.6)} ${f(ry * 0.1)} ${f(rx * 0.9)} ${f(-ry * 0.3)}`, { ...ln(18, i % 2 ? '#B04BFF' : '#FF5FA8', 0.6), transform: `rotate(${i * 60})` });
  g += S.g(arms, `translate(0 ${f(cy)}) scale(1 ${f(ry / rx)}) rotate(${f(t * 220)})`);
  g += S.ellipse(0, cy, rx * 0.32, ry * 0.32, { fill: '#FFFFFF', opacity: f(0.18 + 0.1 * Math.sin(t * 9)) });
  // rainbow rim
  const rb = B.rainbowPaint(t, -rx, rx, 0.8);
  g += rb.def + S.ellipse(0, cy, rx, ry, { fill: 'none', stroke: LINE, 'stroke-width': 40 }) + S.ellipse(0, cy, rx, ry, { fill: 'none', stroke: rb.url, 'stroke-width': 26 });
  g += S.ellipse(0, cy, rx - 20, ry - 20, ln(5, '#FFFFFF', 0.6));
  // sparks orbiting
  const sp = [];
  for (let i = 0; i < 6; i++) { const a = t * 2.2 + i * 1.05; sp.push([Math.cos(a) * (rx + 26), cy + Math.sin(a) * (ry + 26), 14 + 6 * Math.sin(t * 7 + i), t * 90]); }
  g += twinkle(sp, '#FFF6B0');
  if (flash > 0) g += S.ellipse(0, cy, rx + 60, ry + 60, { fill: '#FFFFFF', opacity: f(0.8 * flash) });
  return S.g(g, tf(x, y, s));
}
// a price tag hanging from a string: (x, y) = the string top; text; flip 0..1 phase of a spin (text swaps at mid); size
function priceTag(o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, text = '$1.50', from = null, size = 84, col = '#FFE14D', label = 'CANDY' } = o;
  const flip = clamp(o.flip ?? 1, 0, 1);
  const str = flip < 0.5 && from ? from : text;
  const tw = B.textW(str, size, 'L', 1);
  const w = Math.max(250, tw + 130), h = size * 1.75;
  const sx = Math.max(0.06, Math.abs(Math.cos(flip * Math.PI * (from ? 1 : 0))));
  const sw = Math.sin(t * 2.4) * 3 + (o.swing || 0);
  let tag = S.path(`M${f(-w / 2 + 50)} ${f(-h / 2)} H${f(w / 2)} V${f(h / 2)} H${f(-w / 2 + 50)} L${f(-w / 2)} 0 Z`, ol(col, 8));
  tag += S.path(`M${f(-w / 2 + 64)} ${f(-h / 2 + 12)} H${f(w / 2 - 14)}`, ln(8, '#FFFFFF', 0.5));
  tag += S.circle(-w / 2 + 44, 0, 13, ol('#FFFFFF', 5));
  tag += K.TF(label, 24, -h / 2 + 36, 30, '#8A5A00', { 'letter-spacing': 3 });
  tag += K.T(str, 24, size * 0.36 + 18, size, '#FF3B4E', stroked(size * 0.12));
  // the string to the tag hole
  let g = S.path(`M0 0 L${f(-w / 2 + 44)} 120`, ln(5, '#555555'));
  g += S.g(tag, `translate(0 ${f(120 + h / 2 - 10)}) scale(${f(sx)} 1)`);
  return S.g(g, tf(x, y, s, sw));
}
// "NO!" stamp centred at (x, y): k slams it (2.4 → 1, flash)
function noStamp(x, y, k, s = 1, rot = -10, txt = 'NO!') {
  if (k <= 0) return '';
  const u = ease.outBack(clamp(k / 0.6, 0, 1)), sk = lerp(2.6, 1, u);
  let g = S.rect(-230, -110, 460, 220, 34, ol('#FF3B4E', 12)) + S.rect(-206, -86, 412, 172, 22, { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 8 });
  g += K.T(txt, 0, 62, 180, '#FFFFFF', stroked(22));
  if (k < 0.35) g += S.rect(-240, -120, 480, 240, 34, { fill: '#FFFFFF', opacity: f(1 - k / 0.35) });
  return S.g(g, tf(x, y, s * sk, rot), { opacity: f(clamp(k * 4, 0, 1)) });
}
// a heart (centre)
function heart(x, y, r, col = '#FF4F7A', rot = 0) {
  const d = `M0 ${f(r * 0.9)} C${f(-r * 1.4)} ${f(-r * 0.1)} ${f(-r * 0.9)} ${f(-r * 1.1)} 0 ${f(-r * 0.45)} C${f(r * 0.9)} ${f(-r * 1.1)} ${f(r * 1.4)} ${f(-r * 0.1)} 0 ${f(r * 0.9)} Z`;
  return S.g(S.path(d, ol(col, Math.max(4, r * 0.12))) + S.path(`M${f(-r * 0.6)} ${f(-r * 0.4)} Q${f(-r * 0.5)} ${f(-r * 0.7)} ${f(-r * 0.2)} ${f(-r * 0.62)}`, ln(r * 0.12, '#FFFFFF', 0.6)), tf(x, y, 1, rot));
}
// a thought bubble with an svg inside (centre x, y; r radius) + its tail toward (tx, ty)
function thought(x, y, r, inner, tx, ty, k = 1) {
  if (k <= 0) return '';
  const u = ease.outBack(clamp(k, 0, 1));
  let g = '';
  for (let i = 1; i <= 2; i++) { const px = lerp(tx, x, 0.25 + 0.25 * i), py = lerp(ty, y, 0.25 + 0.25 * i); g += S.circle(px, py, 10 + 8 * i, ol('#FFFFFF', 5)); }
  let b = '';
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b += S.circle(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.62, r * 0.42, ol('#FFFFFF', 6)); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b += S.circle(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.62, r * 0.42 - 5, { fill: '#FFFFFF' }); }
  b += S.ellipse(0, 0, r * 0.95, r * 0.75, { fill: '#FFFFFF' });
  b += inner;
  return S.g(g, null, { opacity: f(clamp(k * 3, 0, 1)) }) + S.g(b, tf(x, y, u));
}

// a park bench (world, s .5 scale): (x, y) = floor centre; seat top at y - 112; parts 'back' (backrest + legs + seat) only
function bench(x, y, w = 520) {
  const st = y - 112;
  let g = S.ellipse(x, y + 4, w * 0.55, 14, { fill: '#000', opacity: 0.15 });
  g += S.rect(x - w / 2 + 10, st - 150, w - 20, 34, 8, ol('#C8834A', 6)) + S.rect(x - w / 2 + 10, st - 100, w - 20, 34, 8, ol('#C8834A', 6));
  for (const sx of [-1, 1]) g += S.rect(x + sx * (w / 2 - 40) - 9, st - 160, 18, 160, 4, ol('#3A4257', 5)) + S.path(`M${x + sx * (w / 2 - 40)} ${st} L${x + sx * (w / 2 - 30)} ${y} M${x + sx * (w / 2 - 60)} ${st} L${x + sx * (w / 2 - 80)} ${y}`, ln(12, '#3A4257'));
  g += S.rect(x - w / 2, st - 6, w, 30, 8, ol('#D99A5E', 6)) + S.path(`M${x - w / 2 + 14} ${st + 2} H${x + w / 2 - 14}`, ln(4, '#FFFFFF', 0.4));
  return g;
}

// a savings jar (world, s .5 scale): bottom centre; k 0..1 how full
function jar(x, y, k = 0.5, t = 0) {
  const w = 84, h = 112;
  let g = S.ellipse(x, y + 3, w * 0.6, 9, { fill: '#000', opacity: 0.15 });
  const body = `M${x - w / 2} ${y - h + 18} Q${x - w / 2} ${y} ${x - w / 2 + 14} ${y} H${x + w / 2 - 14} Q${x + w / 2} ${y} ${x + w / 2} ${y - h + 18} Z`;
  g += S.path(body, { fill: '#DFF6FF', opacity: 0.55 });
  const lv = clamp(k, 0, 1) * (h - 26);
  if (lv > 2) {
    g += S.path(`M${x - w / 2 + 5} ${y - lv} H${x + w / 2 - 5} V${y - 6} Q${x + w / 2 - 5} ${y - 4} ${x + w / 2 - 16} ${y - 4} H${x - w / 2 + 16} Q${x - w / 2 + 5} ${y - 4} ${x - w / 2 + 5} ${y - 6} Z`, { fill: 'url(#bkCoinPat)' });
    for (let i = 0; i < 3; i++) g += B.coinFlat(x - 22 + i * 22, y - lv + 2, 12);
  }
  g += S.path(body, { fill: 'none', stroke: LINE, 'stroke-width': 6, 'stroke-linejoin': 'round' });
  g += S.rect(x - w / 2 - 6, y - h + 2, w + 12, 20, 6, ol('#FF5FA8', 5));
  g += S.path(`M${x - w / 2 + 12} ${y - h + 34} V${y - 18}`, ln(6, '#FFFFFF', 0.6));
  g += S.rect(x - 30, y - 70, 60, 30, 6, ol('#FFFFFF', 4)) + K.T('$', x, y - 46, 26, '#2FBF4F');
  return g;
}

// ---------------------------------------------------------------- Mo's Mart inside (world coords of a 1920x1080 frame)
// floor y 1010; the counter's top y 650 from x 820 to 1780; the shopkeeper stands behind it at x 1240
const SHOP = { floor: 1010, counterTop: 790, cx0: 800, cx1: 1860, keeper: { x: 1140, y: 1000 }, register: { x: 1690, y: 790 }, warmer: { x: 1420, y: 790 }, tag: { x: 930, y: 140 } };
function shopBack(t, o = {}) {
  const rich = o.rich || 0;
  let g = S.rect(-900, -700, 3720, 1720, 0, { fill: '#7FD6C6' });
  g += S.rect(-900, 420, 3720, 22, 0, { fill: '#5BB8A8' }) + S.rect(-900, 442, 3720, 600, 0, { fill: '#6CC8B6' });
  // floor checker
  g += S.rect(-900, SHOP.floor - 40, 3720, 900, 0, { fill: 'url(#sdFloor)' }) + S.path(`M-900 ${SHOP.floor - 40} H2820`, ln(7));
  // the sign
  g += B.jelly(560, -40, 800, 150, 40, '#20A89A', { lip: 12, line: 8, stripe: false }) + K.T("MO'S MART", 960, 66, 104, '#FFFFFF', stroked(14));
  g += S.path('M600 -40 L600 -120 M1320 -40 L1320 -120', ln(6));
  // shelves left
  for (const [i, sy] of [[0, 330], [1, 520], [2, 710]]) {
    for (let j = 0; j < 7; j++) {
      const bx = 20 + j * 96 + (i % 2) * 20, hh = 90 + 40 * hash(i * 7 + j), col = ['#FF5FA8', '#FFC93C', '#3D8BFF', '#2FBF4F', '#FF9A2E', '#A24BFF', '#FF3B4E'][(i * 3 + j) % 7];
      g += hash(i * 5 + j * 3) > 0.35 ? S.rect(bx, sy - hh, 76, hh, 6, ol(col, 5)) + S.rect(bx + 10, sy - hh + 14, 56, 18, 4, { fill: '#FFFFFF', opacity: 0.75 }) : S.rect(bx + 8, sy - 92, 56, 92, 14, ol(col, 5)) + S.ellipse(bx + 36, sy - 92, 28, 8, ol('#D8DCE8', 4));
    }
    g += S.rect(0, sy, 720, 22, 4, ol('#B07A48', 6));
  }
  // the drinks fridge (right)
  g += S.rect(1820, 120, 300, 890, 14, ol('#E9ECF6', 7)) + S.rect(1846, 150, 248, 820, 8, ol('#BFF0FF', 5));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) g += S.rect(1860 + c * 58, 180 + r * 200, 36, 120, 12, ol(['#FF3B4E', '#2FBF4F', '#FF9A2E', '#3D8BFF'][(r + c) % 4], 4));
  g += S.rect(1858, 160, 18, 780, 8, { fill: '#FFFFFF', opacity: 0.4 });
  // poster: BRAINROT BASE GIFT CARDS
  g += S.rect(1480, 330, 200, 150, 10, ol('#FFE14D', 6)) + K.T('GIFT', 1580, 392, 44, '#5A2EA6') + K.T('CARDS', 1580, 442, 44, '#FF5FA8');
  if (rich > 0) {
    // coins everywhere: on the shelves, a heap against the wall
    g += B.coinPile({ x: 300, y: SHOP.floor - 30, w: 760, h: 260 * rich, t, seed: 3, back: true });
    g += B.coinPile({ x: 2000, y: SHOP.floor - 30, w: 560, h: 320 * rich, t, seed: 7, back: true });
  }
  return g;
}
// the counter (front layer: over the shopkeeper's legs), with a candy box, the pizza warmer and the register
function shopCounter(t, o = {}) {
  const { x0 = SHOP.cx0, x1 = SHOP.cx1, top = SHOP.counterTop } = o;
  let g = S.rect(x0, top, x1 - x0, 1100 - top, 0, ol('#E8664A', 7));
  g += S.rect(x0, top + 60, x1 - x0, 40, 0, { fill: '#FFFFFF', opacity: 0.85 }) + S.path(`M${x0} ${top + 60} H${x1} M${x0} ${top + 100} H${x1}`, ln(5));
  for (let xx = x0 + 70; xx < x1; xx += 140) g += S.path(`M${xx} ${top + 120} V1100`, ln(4, '#B8452E'));
  g += S.rect(x0 - 20, top - 26, x1 - x0 + 40, 40, 10, ol('#FFF3DC', 7));
  // pizza warmer (glass box) on the left of the counter
  if (o.warmer !== false) {
    const wx = SHOP.warmer.x, wy = top - 26;
    g += S.rect(wx - 120, wy - 170, 240, 170, 14, ol('#FFE8C8', 7)) + S.rect(wx - 104, wy - 156, 208, 140, 8, { fill: '#FFD27A', opacity: 0.55 });
    g += S.path(`M${wx - 90} ${wy - 40} L${wx + 90} ${wy - 40}`, ln(6, '#B8452E'));
    for (let i = 0; i < 3; i++) g += S.g(X().pizzaSlice({ x: 0, y: 0, s: 0.32, rot: 180 }), tf(wx - 60 + i * 60, wy - 80, 1, 0));
    g += K.T('PIZZA', wx, wy - 120, 34, '#E8453C', stroked(6));
    g += S.path(`M${wx - 100} ${wy - 150} L${wx - 40} ${wy - 30}`, ln(10, '#FFFFFF', 0.45));
  }
  // register
  if (o.register !== false) {
    const rx = SHOP.register.x, ry = top - 26;
    g += S.path(`M${rx - 120} ${ry} L${rx - 100} ${ry - 120} L${rx + 110} ${ry - 120} L${rx + 130} ${ry} Z`, ol('#9AA3B8', 7));
    g += S.rect(rx - 70, ry - 220, 150, 100, 10, ol('#3A4257', 7)) + S.rect(rx - 56, ry - 206, 122, 60, 6, { fill: '#7CF24A' });
    g += K.T(o.regText || '$1.50', rx + 5, ry - 164, 40, '#1C4A14');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) g += S.rect(rx - 80 + j * 44, ry - 106 + i * 30, 34, 22, 5, ol('#E9ECF6', 3));
  }
  return g;
}
let _X;
const X = () => (_X = _X || require('../rig/extras'));

// ---------------------------------------------------------------- cover / hook backdrops (frame space, panel-local)
function heroBackdrop(w, h, t, top = true) {
  let g = S.rect(0, 0, w, h, 0, { fill: top ? '#4FC3FF' : '#1C0B3A' });
  g += raysAt(w / 2, h * 0.52, 1400, 18, t * 12 * (top ? 1 : -1), top ? '#FFFFFF' : '#B04BFF', top ? 0.18 : 0.22);
  if (!top) g += raysAt(w / 2, h * 0.52, 1400, 18, -t * 12 + 10, '#FF5FA8', 0.12, 0.2);
  g += S.ellipse(w / 2, h * 0.52, w * 0.55, h * 0.42, { fill: top ? '#FFFFFF' : '#B04BFF', opacity: top ? 0.16 : 0.16 });
  return g;
}

// ---------------------------------------------------------------- the final scoreboard row: big total + "→" + icons with labels
function scoreRow(o) {
  const { x = 540, y = 0, s = 1, total = '$60', items = [], k = 1, t = 0, gold = false, ik = [] } = o;
  if (k <= 0) return '';
  let g = '';
  const u = ease.outBack(clamp(k, 0, 1));
  g += S.g(B.chunky(total, 0, 0, 120, gold ? 'url(#bkTxtGold)' : 'url(#bkTxtGreen)'), tf(0, 0, u));
  return S.g(g + items.map((it, i) => (ik[i] > 0 ? S.g(it, tf(0, 0, ease.outBack(clamp(ik[i], 0, 1)))) : '')).join(''), tf(x, y, s));
}

const DEFS = `<defs><pattern id="sdFloor" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="140" height="140" fill="#FFF3DC"/><rect width="70" height="70" fill="#7FD6C6"/><rect x="70" y="70" width="70" height="70" fill="#7FD6C6"/></pattern></defs>`;

module.exports = {
  LINE, FW, FH, tf, TS, TFS, pop, sc, fade, mod, star4, twinkle, money, boing, shakeOf, stroked,
  cam1920, panelWrap, toFrame, camLerp, camPath, whip, flashRect, zoomLines, raysAt,
  timerText, gameTimer, cashPill, seamBand,
  sack, candyBar, goldChain, shades, apron, mansion, soldSign, portal, priceTag, noStamp, heart, thought,
  SHOP, shopBack, shopCounter, bench, jar, heroBackdrop, scoreRow, DEFS,
};
