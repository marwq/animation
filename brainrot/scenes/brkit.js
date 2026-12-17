// BRAINROT BASE KIT — the game + money visual device of "What If Your BRAINROTS Came to Life?".
// Pure functions returning SVG strings, deterministic in their inputs (all randomness = hash(seed)).
// Scenes: const B = require('./brkit');  API + recipes: docs/BRKIT.md, contact sheets: concept/brkit*.png.
//
//   Look ........... "candy jelly": chunky panels with a darker 3D lip, a gloss band and a thick ink outline; bubble-gum
//                    pink + grape purple brand, lime money, gold coins, rarity colours (RAR), SECRET = rainbow on black.
//   Primitives ..... jelly, button, chunky (3D title text), brainIcon, logo, coin, coinFlat, twinkles, raysD, rainbowPaint,
//                    glowBox, creature / creatureFit / fitHeight / anchor (rig/brainrots.js), chibiAvatar, pedestal, cloud
//   Money .......... perSec, coinPop, popRhythm, rhythmBump, earner, cashPop, coinFly, coinFlyPos, coinFountain, coinBurst,
//                    coinRain, coinPile, coinStack, coinFlood, coinRiver, cashCounter, richMeter, money(), perSecText()
//   Cards .......... card, nameplate, rarityBadge, moneyChip, rarityLadder
//   Chant .......... chant({ line | text, rarity, t, t0, t1, words, style: 'slam'|'echo'|'tiny' }), syllables
//   Belt ........... belt({ path, t, speed, width, mode, glow, reverse, rush, items, legs, k }), beltFromScreen({ screenRect,
//                    exit, path, t, k, glass }), beltGeom, beltPoint, beltLength, beltU, beltPart
//   Base ........... lockTimer, timerText, padlock, stolenBanner, baseAlarm, laserGrid, nextSpawn, luckyHour, clover,
//                    secretWarning
//   Trade .......... tradeWindow, wOrL, wlStamp, rentalTag
//   Rebirth ........ rebirthDialog, rebirthWave, rebirthReward, rebirthIcon
//   News / system .. newsFrame (CHANNEL 7 · BRIGHTVALE NEWS), TICKER, systemMsg, typedFromLine
//   Game ........... gameScreen({ t, w, h, base, cash, belt, lockTimer, event, stolen, players, cam, detail, center })
//
// Units: plain screen px at s 1 (1920×1080 frame). Creatures use the actor scale (BR.draw / BR.fit from rig/brainrots.js;
// simple placeholders until that file loads). No SVG filters, masks or blend modes; clipPaths only in cards/screens/odometers.
'use strict';

const S = require('../rig/svg');
const R = require('./respawn');
const G = require('./gameui');
const { f, clamp, lerp, ease } = S;
const { hash, seg, mod, mix, darker, lighter, textW, wrap, star4, star5 } = R;
const fitText = G.fitText;

const W = 1920, H = 1080;
const LINE = '#151515';

// ---------------------------------------------------------------- small helpers
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const T = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, esc(s));
const TF = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Fredoka, sans-serif', 'font-weight': 700, 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, esc(s));
const T6 = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Fredoka, sans-serif', 'font-weight': 600, 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, esc(s));
const stroked = (sw, extra = {}) => ({ stroke: LINE, 'stroke-width': f(sw), 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...extra });
const ol = (fill, w = 6) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const ln = (w, c = LINE, op) => ({ fill: 'none', stroke: c, 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(op !== undefined ? { opacity: f(op) } : {}) });
const tr = (x, y, s = 1, rot = 0) => `translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''}${s !== 1 ? ` scale(${f(s)})` : ''}`;
const pop = (k) => ease.outBack(clamp(k, 0, 1));
const bumpK = (k) => Math.sin(clamp(k, 0, 1) * Math.PI);
const op = (v) => (v < 0.999 ? { opacity: f(clamp(v, 0, 1)) } : {});
const use = (id, x, y, sx = 1, sy = sx, rot = 0, extra = '') => `<use href="#${id}" transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''} scale(${f(sx)} ${f(sy)})"${extra}/>`;
// decaying wobble 0 -> peak -> 0 (for pops / impacts)
const wob = (u, n = 2.6, damp = 4.5) => (u > 0 && u < 1 ? Math.exp(-u * damp) * Math.sin(u * Math.PI * n) : 0);
const shakeXY = (t, amp, seed = 0) => [Math.sin(t * 91 + seed) * amp, Math.cos(t * 77 + seed * 2) * amp * 0.7];

// colours ----------------------------------------------------------------
function hsl2hex(h, s = 1, l = 0.6) {
  h = mod(h, 360) / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const c = (tt) => { tt = mod(tt, 1); return tt < 1 / 6 ? p + (q - p) * 6 * tt : tt < 0.5 ? q : tt < 2 / 3 ? p + (q - p) * (2 / 3 - tt) * 6 : p; };
  return '#' + [c(h + 1 / 3), c(h), c(h - 1 / 3)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const RAINBOW = ['#FF3B4E', '#FF8A1F', '#FFE14D', '#3DDC6E', '#2EC8FF', '#4A6BFF', '#B04BFF'];
const rainbowAt = (u) => { const n = RAINBOW.length, x = mod(u, 1) * n, i = Math.floor(x); return mix(RAINBOW[i], RAINBOW[(i + 1) % n], x - i); };

// ---------------------------------------------------------------- palette ("Brainrot Base" candy UI)
const P = {
  ink: LINE, pink: '#FF5FA8', pinkD: '#D23C86', pinkL: '#FFB3D8', grape: '#5A2EA6', grapeD: '#35186E', grapeL: '#8A62E8', night: '#1C0F3A',
  mint: '#2EE59D', mintD: '#12A970', lime: '#8CFF4A', limeD: '#2E9E2A', lemon: '#FFE14D', orange: '#FF9A2E', red: '#FF3B4E', redD: '#B5162C',
  sky: '#4FC8FF', skyD: '#2486D6', cream: '#FFF7EA', gold: '#FFC93C', goldD: '#E09A00', goldL: '#FFF0A8', white: '#FFFFFF', grey: '#8F8AA6',
};

// ---------------------------------------------------------------- rarities
const RAR = {
  common: { key: 'common', name: 'COMMON', col: '#B8BEC8', rank: 0 },
  rare: { key: 'rare', name: 'RARE', col: '#3D8BFF', rank: 1 },
  epic: { key: 'epic', name: 'EPIC', col: '#A24BFF', rank: 2 },
  legendary: { key: 'legendary', name: 'LEGENDARY', col: '#FFB020', rank: 3 },
  mythic: { key: 'mythic', name: 'MYTHIC', col: '#FF3D6E', rank: 4 },
  secret: { key: 'secret', name: 'SECRET', col: '#151515', rank: 5, rainbow: true },
};
for (const r of Object.values(RAR)) { r.dark = darker(r.col, 0.32); r.light = lighter(r.col, 0.45); r.grad = `url(#bkRar_${r.key})`; }
RAR.secret.dark = '#000000'; RAR.secret.light = '#3A2A5A';
const RAR_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic', 'secret'];
function rar(r) {
  if (r && typeof r === 'object') return r;
  return RAR[String(r || 'common').toLowerCase()] || RAR.common;
}
// display colour of a rarity at time t (SECRET cycles through the rainbow)
const rarCol = (r, t = 0, ph = 0) => (rar(r).rainbow ? rainbowAt(t * 0.35 + ph) : rar(r).col);

// the creatures (mirrors rig/brainrots.js BR.ALL when it is there)
const INFO = {
  scatolino: { name: 'Scatolino Gattolino', rarity: 'common', perSec: 1, ability: '???', abilityTrue: 'FITS ANYWHERE' },
  pancakini: { name: 'Pancakini Pinguino', rarity: 'rare', perSec: 25, ability: 'SYRUP SLIDE' },
  calzino: { name: 'Calzino Volante', rarity: 'epic', perSec: 300, ability: 'STINK CLOUD' },
  frigorifero: { name: 'Frigorifero Rex', rarity: 'legendary', perSec: 2500, ability: 'EATS ANYTHING' },
  lampadina: { name: 'Lampadina Lumacona', rarity: 'mythic', perSec: 40000, ability: 'LIGHTS OUT' },
  spaghettone: { name: 'Spaghettone Dragone', rarity: 'secret', perSec: 1000000, ability: 'PARMESAN STORM' },
  spaghettino: { name: 'Spaghettino', rarity: 'secret', perSec: 1, ability: 'SNEEZES CHEESE' },
  tostapane: { name: 'Tostapane Tigrino', rarity: 'common', perSec: 5, ability: 'BURNS TOAST' },
  gommarello: { name: 'Gommarello', rarity: 'common', perSec: 2, ability: 'BOING' },
  pizzapollo: { name: 'Pizzapollo', rarity: 'rare', perSec: 15, ability: 'CHEESY FLAP' },
  ombrellino: { name: 'Ombrellino Fenicottero', rarity: 'rare', perSec: 40, ability: 'NEVER WET' },
  cactusko: { name: 'Cactusko', rarity: 'epic', perSec: 150, ability: 'COLD HUG' },
};
// rig/brainrots.js (built in parallel): loaded lazily, never fatal
let _BR;
function BRmod() {
  if (_BR !== undefined) return _BR;
  try { const m = require('../rig/brainrots'); _BR = m && typeof m.draw === 'function' ? m : null; } catch (e) { _BR = null; }
  return _BR;
}
function info(key) {
  const br = BRmod(), all = br && (br.ALL || br.INFO);
  const a = INFO[key] || {}, b = (all && all[key]) || {};
  return { key, name: b.name || a.name || String(key || '???'), rarity: String(b.rarity || a.rarity || 'common').toLowerCase(), perSec: b.perSec ?? a.perSec ?? 1, ability: a.ability || '???', abilityTrue: a.abilityTrue };
}
// money text: money(2500) -> "$2,500"; money(847e6, true) -> "$847M"
function money(v, short = false) {
  if (typeof v === 'string') return v;
  const n = Math.round(v);
  if (short) {
    const a = Math.abs(n);
    const u = a >= 1e9 ? [1e9, 'B'] : a >= 1e6 ? [1e6, 'M'] : a >= 1e4 ? [1e3, 'K'] : null;
    if (u) { const x = n / u[0]; return '$' + (Math.abs(x) >= 100 || Math.abs(x - Math.round(x)) < 0.05 ? Math.round(x) : x.toFixed(1)) + u[1]; }
  }
  return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US');
}
const perSecText = (v, short) => money(v, short) + '/s';

// ---------------------------------------------------------------- DEFS (ids bk*)
const COIN_D = 'M15 -15 Q11 -24 0 -24 Q-15 -24 -15 -12 Q-15 -2 0 1 Q15 4 15 14 Q15 25 0 25 Q-12 25 -16 15 M0 -33 V33';
function coinTile(w, h, seed, back) {
  // a seamless patch of a coin heap seen from the side: flat lying coins (ellipses) + a few tilted ones
  const body = back ? '#C9861A' : '#FFC93C', rim = back ? '#8A5408' : '#B97A0E', hi = back ? '#E8B048' : '#FFF6CC', bg = back ? '#8E5A0C' : '#D9900F';
  let o = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
  const coins = [];
  for (let i = 0; i < 14; i++) {
    const rx = 16 + hash(seed + i * 3.3) * 12, tilt = hash(seed + i * 7.7);
    coins.push([hash(seed + i * 1.7) * w, hash(seed + i * 5.1) * h, rx, tilt < 0.7 ? rx * (0.32 + tilt * 0.3) : rx * 0.92, (hash(seed + i * 9.1) - 0.5) * 50]);
  }
  coins.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, rx, ry, rot] of coins) {
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      const x = cx + dx, y = cy + dy;
      if (x + rx < -2 || x - rx > w + 2 || y + ry + 6 < -2 || y - ry > h + 2) continue;
      o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><ellipse cy="${f(ry * 0.35)}" rx="${f(rx)}" ry="${f(ry)}" fill="${rim}"/><ellipse rx="${f(rx)}" ry="${f(ry)}" fill="${body}" stroke="${rim}" stroke-width="3"/><path d="M${f(-rx * 0.6)} ${f(-ry * 0.35)} Q0 ${f(-ry * 0.95)} ${f(rx * 0.55)} ${f(-ry * 0.4)}" fill="none" stroke="${hi}" stroke-width="3" stroke-linecap="round"/></g>`;
    }
  }
  return o;
}
const lg = (id, stops, x2 = 0, y2 = 1, extra = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"${extra}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, c, a = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="0.45" stop-color="${c}" stop-opacity="${f(a * 0.35)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const DEFS = '<defs>' +
  // coins
  `<g id="bkCoin"><circle r="50" fill="#FFC93C" stroke="${LINE}" stroke-width="7"/><circle r="37" fill="none" stroke="#E09A00" stroke-width="5"/><path d="${COIN_D}" fill="none" stroke="#B97A0E" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34 -18 Q-26 -38 -4 -42" fill="none" stroke="#FFF6CC" stroke-width="7" stroke-linecap="round"/></g>` +
  `<g id="bkCoinS"><circle r="50" fill="#FFC93C" stroke="${LINE}" stroke-width="9"/><path d="${COIN_D}" fill="none" stroke="#B97A0E" stroke-width="11" stroke-linecap="round"/></g>` +
  `<g id="bkCoinE"><circle r="50" fill="#B87300" stroke="${LINE}" stroke-width="7"/></g>` +
  `<g id="bkCoinT">${coinTile(150, 96, 11, false)}</g><g id="bkCoinTB">${coinTile(150, 96, 23, true)}</g>` +
  `<pattern id="bkCoinPat" width="150" height="96" patternUnits="userSpaceOnUse"><use href="#bkCoinT"/></pattern>` +
  `<pattern id="bkCoinPatB" width="150" height="96" patternUnits="userSpaceOnUse"><use href="#bkCoinTB"/></pattern>` +
  // candy textures
  `<pattern id="bkStripe" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="16" height="36" fill="#FFFFFF" opacity="0.16"/></pattern>` +
  `<pattern id="bkHazard" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="64" height="64" fill="#151515"/><rect width="32" height="64" fill="#FF3B4E"/></pattern>` +
  `<pattern id="bkHazardY" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="64" height="64" fill="#151515"/><rect width="32" height="64" fill="#FFD21F"/></pattern>` +
  `<pattern id="bkDots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="4" fill="#FFFFFF" opacity="0.22"/><circle cx="30" cy="30" r="4" fill="#FFFFFF" opacity="0.22"/></pattern>` +
  `<pattern id="bkChecker" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" fill="#B887F2"/><rect width="80" height="80" fill="#A472E6"/><rect x="80" y="80" width="80" height="80" fill="#A472E6"/><path d="M0 0 H160 M0 80 H160 M0 0 V160 M80 0 V160" stroke="#7E4FC8" stroke-width="4"/></pattern>` +
  `<pattern id="bkScan" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="2" fill="#000" opacity="0.16"/></pattern>` +
  // text / panel gradients
  lg('bkTxtGold', [[0, '#FFF6B0'], [0.5, '#FFD23F'], [1, '#FF9A1F']]) +
  lg('bkTxtGreen', [[0, '#D8FF9A'], [0.55, '#7CF24A'], [1, '#2DB83A']]) +
  lg('bkTxtPink', [[0, '#FFD6EC'], [0.5, '#FF74B8'], [1, '#E0338A']]) +
  lg('bkTxtWhite', [[0, '#FFFFFF'], [0.6, '#FFFFFF'], [1, '#D8D2F2']]) +
  lg('bkTxtRed', [[0, '#FFB0B8'], [0.5, '#FF4057'], [1, '#C0102A']]) +
  lg('bkTxtBlue', [[0, '#D6F4FF'], [0.5, '#5CC8FF'], [1, '#2A7BFF']]) +
  lg('bkRainbowH', RAINBOW.map((c, i) => [f(i / (RAINBOW.length - 1)), c]), 1, 0) +
  lg('bkRainbowV', RAINBOW.map((c, i) => [f(i / (RAINBOW.length - 1)), c])) +
  RAR_ORDER.map((k) => { const c = RAR[k].col; return k === 'secret' ? lg('bkRar_secret', [[0, '#3A2A5A'], [1, '#0A0612']]) : lg('bkRar_' + k, [[0, lighter(c, 0.35)], [0.55, c], [1, darker(c, 0.18)]]); }).join('') +
  lg('bkSkyDay', [[0, '#62C6FF'], [0.62, '#A9E4FF'], [1, '#FFD9F0']]) +
  lg('bkSkyLucky', [[0, '#1A0E45'], [0.55, '#4A1E8A'], [1, '#C0479E']]) +
  lg('bkSkySecret', [[0, '#12020A'], [0.6, '#4A0A1E'], [1, '#9A1030']]) +
  lg('bkPanel', [[0, '#6A3CC0'], [1, '#3E1D82']]) +
  lg('bkNews', [[0, '#0E2A6A'], [1, '#081638']]) +
  lg('bkMetal', [[0, '#E9ECF6'], [0.5, '#B9BED0'], [1, '#7D8399']]) +
  lg('bkBelt', [[0, '#3A3050'], [1, '#221A33']]) +
  // light
  rg('bkGlowW', '#FFFFFF') + rg('bkGlowGold', '#FFD23F') + rg('bkGlowPink', '#FF5FA8') + rg('bkGlowRed', '#FF2E4D') + rg('bkGlowCyan', '#4FE8FF') + rg('bkGlowLime', '#8CFF4A') +
  lg('bkEdgeL', [[0, '#FF1E3C', 0.85], [1, '#FF1E3C', 0]], 1, 0) + lg('bkEdgeR', [[0, '#FF1E3C', 0], [1, '#FF1E3C', 0.85]], 1, 0) +
  lg('bkEdgeT', [[0, '#FF1E3C', 0.85], [1, '#FF1E3C', 0]]) + lg('bkEdgeB', [[0, '#FF1E3C', 0], [1, '#FF1E3C', 0.85]]) +
  lg('bkBeam', [[0, '#FF2E4D', 0.55], [1, '#FF2E4D', 0]], 1, 0) +
  '</defs>';

// ---------------------------------------------------------------- primitives
// jelly(x, y, w, h, r, col, { lip, line, gloss, dark, shadow, stripe, fill }) — the signature candy panel: drop shadow,
// a darker lip under it (3D base), the body, a white gloss band at the top, a thick ink outline. fill overrides the body
// paint (gradient url) while col still drives the lip colour.
function jelly(x, y, w, h, r, col, o = {}) {
  const lip = o.lip ?? Math.min(14, Math.max(5, h * 0.1));
  const line = o.line ?? 7;
  r = Math.min(r, w / 2, h / 2);
  let s = '';
  if (o.shadow !== false) s += S.rect(x + 5, y + lip + 9, w, h, r, { fill: '#000', opacity: o.shadowOp ?? 0.25 });
  if (lip > 0) s += S.rect(x, y + lip, w, h, r, ol(o.dark || darker(col.startsWith('#') ? col : P.grape, 0.32), line));
  s += S.rect(x, y, w, h, r, ol(o.fill || col, line));
  if (o.stripe) s += S.rect(x + line / 2, y + line / 2, w - line, h - line, Math.max(0, r - line / 2), { fill: 'url(#bkStripe)' });
  if (o.gloss !== false && h > 16) {
    const gh = Math.min(h * 0.36, o.glossH || 24), gr = Math.min(r * 0.7, gh / 2);
    s += S.rect(x + Math.max(r * 0.45, 10), y + line * 0.85, w - Math.max(r * 0.9, 20), gh, gr, { fill: '#FFFFFF', opacity: o.glossOp ?? 0.3 });
  }
  return s;
}
// button({ x, y, w, h, label, col, press, size, icon, t, glow, textCol, font }) — chunky jelly button centred at (x, y);
// press 0..1 pushes the body down onto its lip (with a white flash at the bottom of the push)
function button(o = {}) {
  const { x = 0, y = 0, w = 300, h = 96, label = 'OK', col = P.mint, press = 0, size = h * 0.48, textCol = '#FFFFFF', font = 'L' } = o;
  const lip = o.lip ?? Math.max(6, h * 0.13);
  const pr = clamp(press, 0, 1), down = (pr < 0.5 ? ease.out(pr / 0.5) : 1 - ease.inOut((pr - 0.5) / 0.5)) * lip * 0.9;
  let s = '';
  if (o.glow) s += S.rect(x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44 + lip, h / 2 + 22, { fill: o.glowCol || col, opacity: f(0.22 * o.glow) }) + S.rect(x - w / 2 - 11, y - h / 2 - 11, w + 22, h + 22 + lip, h / 2 + 11, { fill: o.glowCol || col, opacity: f(0.3 * o.glow) });
  s += S.rect(x - w / 2 + 5, y - h / 2 + lip + 9, w, h, h * 0.32, { fill: '#000', opacity: 0.25 });
  s += S.rect(x - w / 2, y - h / 2 + lip, w, h, h * 0.32, ol(darker(col, 0.34), 7));
  s += jelly(x - w / 2, y - h / 2 + down, w, h, h * 0.32, col, { lip: 0, shadow: false, fill: o.fill, stripe: o.stripe });
  const tx = o.icon ? x + h * 0.28 : x;
  if (o.icon) s += S.g(o.icon, tr(x - w / 2 + h * 0.62, y + down));
  s += (font === 'L' ? T : TF)(label, tx, y + down + size * 0.36, size, textCol, stroked(size * 0.16));
  if (pr > 0.35 && pr < 0.8) s += S.rect(x - w / 2, y - h / 2 + down, w, h, h * 0.32, { fill: '#FFFFFF', opacity: f(0.55 * bumpK((pr - 0.35) / 0.45)) });
  return s;
}
// chunky(str, x, y, size, fill, { font 'L'|'F', drop, sw, anchor, ls, dropCol }) — 3D title lettering: ink drop + outlined fill
function chunky(str, x, y, size, fill, o = {}) {
  const { font = 'L', drop = size * 0.075, sw = size * 0.17, dropCol = LINE, anchor = 'middle', ls } = o;
  const Tx = font === 'L' ? T : TF;
  const ex = { 'text-anchor': anchor, ...(ls ? { 'letter-spacing': ls } : {}) };
  return (drop ? Tx(str, x, y + drop, size, dropCol, stroked(sw, ex)) : '') + Tx(str, x, y, size, fill, stroked(sw, ex));
}
// a cute pink brain (the game's mascot mark); (x, y) = centre, ~120 px wide at s 1. face: true adds eyes + smile
function brainIcon(x, y, s = 1, o = {}) {
  const { col = P.pink, face = true, t = 0, crown = false } = o;
  const lobes = [[-36, -6, 30], [-12, -26, 30], [18, -24, 30], [40, -2, 28], [24, 22, 28], [-6, 24, 30], [-34, 20, 24]];
  let s_ = '';
  for (const [cx, cy, r] of lobes) s_ += S.circle(cx, cy, r + 3.5, { fill: LINE });
  s_ += S.path('M-30 36 Q-20 54 -4 52 L-8 36 Z', ol(darker(col, 0.15), 5));
  for (const [cx, cy, r] of lobes) s_ += S.circle(cx, cy, r, { fill: col });
  s_ += S.path('M-44 -8 Q-34 -22 -20 -12 M-10 -34 Q0 -20 12 -32 M26 -14 Q36 -26 46 -10 M32 14 Q22 24 32 30 M-20 12 Q-8 4 4 14 M-40 24 Q-30 18 -24 28', ln(5, darker(col, 0.28)));
  s_ += S.path('M-34 -30 Q-24 -42 -8 -42', ln(7, '#FFFFFF', 0.55));
  if (face) {
    const bl = mod(t + 0.4, 3.3) < 0.12 ? 0.15 : 1;
    s_ += S.ellipse(-12, 2, 7, 9 * bl, { fill: LINE }) + S.ellipse(14, 2, 7, 9 * bl, { fill: LINE }) + S.circle(-10, -1, 2.5, { fill: '#FFF' }) + S.circle(16, -1, 2.5, { fill: '#FFF' });
    s_ += S.path('M-6 14 Q1 22 8 14', ln(4.5)) + S.ellipse(-24, 12, 6, 4, { fill: '#FF2E7A', opacity: 0.45 }) + S.ellipse(28, 12, 6, 4, { fill: '#FF2E7A', opacity: 0.45 });
  }
  if (crown) s_ += S.path('M-22 -48 L-26 -78 L-10 -62 L2 -84 L14 -62 L30 -78 L24 -48 Z', ol(P.gold, 5)) + S.circle(2, -84, 5, ol(P.red, 3));
  return S.g(s_, tr(x, y, s));
}
// logo({ x, y, s, t, k }) — the "BRAINROT BASE" logo: crowned brain + two-tier lettering on a grape ribbon
function logo(o = {}) {
  const { x = 960, y = 540, s = 1, t = 0 } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  let g = S.path('M-250 40 L250 40 L230 70 L250 100 L-250 100 L-230 70 Z', ol(P.grape, 7)) + S.path('M-250 40 L250 40', ln(5, P.grapeL));
  g += chunky('BASE', 0, 92, 58, 'url(#bkTxtGold)', { ls: 6 });
  g += chunky('BRAINROT', 30, 28, 104, 'url(#bkTxtPink)');
  g += brainIcon(-292, -4, 0.82, { t, crown: true });
  g += S.path(star4(214, -66, 16 + 5 * Math.sin(t * 5), t * 40) + star4(250, 12, 10, 0), { fill: '#FFFFFF', stroke: LINE, 'stroke-width': 3 });
  return S.g(g, tr(x, y, s * pop(k), -3 * (1 - k)));
}

// ---------------------------------------------------------------- coins
// coin(x, y, r, spin, rot, lod) — one gold "$" coin (a <use> clone: cheap). spin (rad) narrows the face like a spinning coin
// and shows its dark edge; lod 'lo' (or r < 13) = the 2-element version.
function coin(x, y, r = 30, spin = 0, rot = 0, lod) {
  if (r <= 0.5) return '';
  const c = Math.cos(spin), sx = Math.max(0.1, Math.abs(c)), k = r / 50;
  let o = '';
  if (sx < 0.8 && r >= 9) {
    const th = (Math.sin(spin) >= 0 ? 1 : -1) * 9 * Math.sqrt(1 - sx * sx);
    o += `<use href="#bkCoinE" transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''} translate(${f(th * k)} 0) scale(${f(k * sx)} ${f(k)})"/>`;
  }
  return o + use(lod === 'lo' || r < 13 ? 'bkCoinS' : 'bkCoin', x, y, k * sx, k, rot);
}
// flat-lying coin seen from above at an angle (for stacks / floors)
function coinFlat(x, y, r = 30, tilt = 0.38) {
  return S.ellipse(x, y + r * 0.22, r, r * tilt, ol('#B87300', Math.max(2, r * 0.11))) + S.ellipse(x, y, r, r * tilt, ol(P.gold, Math.max(2, r * 0.11))) + S.ellipse(x, y, r * 0.66, r * tilt * 0.62, { fill: 'none', stroke: P.goldD, 'stroke-width': f(Math.max(1.5, r * 0.08)) });
}
// sparkles: a list of [x, y, r, rot] -> one batched path
const twinkles = (pts, col = '#FFFFFF', sw = 3) => { const d = pts.map(([x, y, r, rot]) => star4(x, y, r, rot || 0)).join(''); return d ? S.path(d, { fill: col, stroke: LINE, 'stroke-width': sw, 'stroke-linejoin': 'round' }) : ''; };
const twinklesSoft = (pts, col = '#FFFFFF', opv = 1) => { const d = pts.map(([x, y, r, rot]) => star4(x, y, r, rot || 0)).join(''); return d ? S.path(d, { fill: col, opacity: f(opv) }) : ''; };

// ---------------------------------------------------------------- creatures (rig/brainrots.js or placeholders)
const PH = { scatolino: [0.12, 1.1], pancakini: [0.55, 0.8], calzino: [0.45, 1.1], frigorifero: [1.6, 0.85], lampadina: [2.2, 1.5], spaghettone: [6, 1.6], spaghettino: [0.1, 1.2], tostapane: [0.3, 1.2], gommarello: [0.2, 1], pizzapollo: [0.4, 0.9], ombrellino: [0.7, 0.6], cactusko: [0.6, 0.7] };
const HERO_H = 950;
function phSize(key) { const p = PH[key] || [0.4, 1]; return { h: p[0] * HERO_H, w: p[0] * HERO_H * p[1] }; }
function sizeOf(key) {
  const br = BRmod();
  if (br && br.SIZE && br.SIZE[key]) return br.SIZE[key];
  return phSize(key);
}
// placeholder art (feet at 0,0, drawn for size 'h' px tall), replaced by BR.draw as soon as rig/brainrots.js loads
function placeholder(key, h, t = 0, o = {}) {
  const bob = Math.sin(t * 4 + (o.seed || 0)) * 0.03 * h;
  const eyes = (y, sp, r) => S.circle(-sp, y, r, ol('#FFFFFF', r * 0.3)) + S.circle(sp, y, r, ol('#FFFFFF', r * 0.3)) + S.circle(-sp + r * 0.2, y + r * 0.1, r * 0.5, { fill: LINE }) + S.circle(sp + r * 0.2, y + r * 0.1, r * 0.5, { fill: LINE });
  let g = '';
  switch (key) {
    case 'scatolino':
      g = S.path('M-38 -30 L-30 -62 L-18 -40 Z M38 -30 L30 -62 L18 -40 Z', ol('#C98A4E', 4)) + S.rect(-44, -44, 88, 44, 6, ol('#D9A066', 4)) + S.path('M-44 -44 L-54 -56 L-8 -56 L-2 -44 M44 -44 L54 -56 L8 -56 L2 -44', ol('#E8B87E', 4)) + eyes(-24, 16, 7) + S.path('M-6 -12 Q0 -7 6 -12', ln(3)) + S.path('M44 -14 Q62 -20 58 -40', ln(6, '#C98A4E'));
      return S.g(g, `translate(0 ${f(-bob)}) scale(${f(h / 62)})`);
    case 'pancakini':
      g = [0, 1, 2].map((i) => S.ellipse(0, -14 - i * 24, 48 - i * 4, 16, ol(i % 2 ? '#E8A64E' : '#F2C26A', 4))).join('') + S.rect(-14, -96, 28, 16, 4, ol('#FFE79A', 4)) + eyes(-58, 14, 7) + S.path('M-6 -46 L6 -46 L0 -38 Z', ol(P.orange, 3));
      return S.g(g, `translate(0 ${f(-bob)}) scale(${f(h / 100)})`);
    case 'calzino':
      g = S.path('M-60 -70 Q-90 -100 -40 -96 Q-30 -76 -20 -70 Z M60 -70 Q90 -100 40 -96 Q30 -76 20 -70 Z', ol('#3A2A4A', 4)) + S.path('M-20 -100 L20 -100 L20 -40 Q24 -14 50 -12 Q60 0 40 4 L0 4 Q-20 2 -20 -20 Z', ol('#FFFFFF', 4)) + S.path('M-20 -86 H20 M-20 -72 H20', ln(8, '#E8453C')) + eyes(-58, 9, 6);
      return S.g(g, `translate(0 ${f(-bob * 2 - h * 0.1)}) scale(${f(h / 104)})`);
    case 'frigorifero':
      g = S.rect(-40, -100, 80, 100, 10, ol('#E9F2FA', 4)) + S.path('M-40 -60 H40', ln(4)) + S.path('M-34 -60 L-26 -52 L-18 -60 L-10 -52 L-2 -60 L6 -52 L14 -60 L22 -52 L30 -60', ln(3)) + S.rect(28, -92, 6, 24, 3, { fill: LINE }) + eyes(-80, 12, 7) + S.circle(-24, -30, 6, ol(P.red, 3)) + S.rect(10, -40, 10, 10, 2, ol(P.lemon, 3));
      return S.g(g, `scale(${f(h / 100)})`);
    case 'lampadina':
      g = S.path('M-70 0 Q-80 -24 -50 -26 L40 -26 Q70 -26 70 0 Z', ol('#8FD06A', 4)) + S.circle(-6, -62, 40, ol('#FFF4A0', 4)) + S.rect(-20, -30, 28, 12, 3, ol('#9AA0AE', 3)) + S.path('M-16 -62 Q-6 -78 4 -62', ln(3, P.orange)) + eyes(-40, 10, 6) + S.path('M54 -26 L62 -52 M62 -26 L72 -48', ln(4));
      return S.g(g, `scale(${f(h / 104)})`);
    case 'spaghettone': case 'spaghettino':
      g = S.path('M-70 0 Q-90 -60 -40 -70 Q0 -110 40 -70 Q90 -60 70 0 Z', ol('#FFD98A', 4)) + S.path('M-50 -20 Q-20 -50 10 -20 Q40 10 60 -30 M-60 -40 Q-30 -70 0 -50 Q30 -30 50 -60', ln(4, '#E8B84E')) + S.circle(-22, -66, 14, ol('#A0442A', 4)) + S.circle(22, -66, 14, ol('#A0442A', 4)) + S.circle(-22, -66, 5, { fill: LINE }) + S.circle(22, -66, 5, { fill: LINE });
      return S.g(g, `translate(0 ${f(-bob)}) scale(${f(h / 110)})`);
    default: {
      const c = rar(info(key).rarity).col;
      g = S.path('M-46 0 Q-56 -70 0 -76 Q56 -70 46 0 Z', ol(c === LINE ? '#4A3A6A' : c, 4)) + eyes(-44, 13, 8) + T('?', 0, -8, 30, '#FFFFFF', stroked(4));
      return S.g(g, `translate(0 ${f(-bob)}) scale(${f(h / 80)})`);
    }
  }
}
// creature(key, { x, y, s, t, ...opts }) — feet at (x, y), actor scale s (hero ≈ 950·s px tall)
function creature(key, o = {}) {
  const br = BRmod();
  if (br) { try { return br.draw(key, o); } catch (e) { /* fall back */ } }
  const sz = phSize(key);
  return S.g(placeholder(key, sz.h * (o.s ?? 0.5), o.t || 0, o), tr(o.x || 0, o.y || 0, 1, o.rot || 0) + (o.flip ? ' scale(-1 1)' : ''));
}
// creatureFit(key, { x, y, w, h, t, ...opts }) — fitted into a w × h box: centre x, bottom y (cards, pedestals, belt icons)
function creatureFit(key, o = {}) {
  const br = BRmod();
  if (br && br.fit) { try { return br.fit(key, o); } catch (e) { /* fall back */ } }
  const sz = phSize(key), w = o.w || 200, h = o.h || 200;
  const k = Math.min(w / Math.max(1, sz.w), h / Math.max(1, sz.h));
  return S.g(placeholder(key, sz.h * k, o.t || 0, o), tr(o.x || 0, o.y || 0) + (o.flip ? ' scale(-1 1)' : ''));
}
// drawn height (px) of creatureFit(key, { w, h }) — to put counters / tags right above a fitted creature
function fitHeight(key, w, h) {
  const br = BRmod();
  if (br && br.fitScale && br.SIZE && br.SIZE[key]) {
    try { const bb = br.BBOX && br.BBOX[key], hh = bb ? bb[3] - bb[1] : br.SIZE[key].h; return Math.min(h, hh * br.fitScale(key, w, h)); } catch (e) { /* fall back */ }
  }
  const sz = phSize(key);
  return sz.h * Math.min(w / Math.max(1, sz.w), h / Math.max(1, sz.h));
}
// anchor point of a creature drawn with opts (BR.anchor when available): 'coin' | 'head' | 'card' | 'mouth' | 'belt'
function anchor(key, o = {}, name = 'coin') {
  const br = BRmod();
  if (br && br.anchor) { try { const a = br.anchor(key, o, name); if (a) return a; } catch (e) { /* fall back */ } }
  const h = phSize(key).h * (o.s ?? 0.5);
  const dy = { coin: h + 30, head: h, card: h + 90, mouth: h * 0.5, belt: 0 }[name] ?? h;
  return { x: o.x || 0, y: (o.y || 0) - dy };
}

// ---------------------------------------------------------------- in-game players
// chibiAvatar({ x, y, s, t, who, run, carry, face, name, tag, flip, look, wave, sneak }) — a blocky chibi game avatar
// (feet at x, y; ≈ 230 px tall at s 1). who: 'you' | 'chase' | 'mia' | 'dad' | 'lulu' | 'player' (+ i) | a colour object
// { skin, hair, top, legs, hairStyle }. run = phase (rad, animate t·12) or null; carry = creature key held over the head
// (stealing!); face 'happy' | 'smug' | 'shock' | 'sneaky'; name = nametag text (tag: false hides it).
const AVATARS = {
  you: { skin: '#FFFFFF', hair: '#FF8A2B', top: '#E8453C', shirt: '#FFD23F', legs: '#2E6A44', hairStyle: 'bowl', name: 'YOU', tagCol: '#FF9A3C', face: 'happy' },
  chase: { skin: '#F2C29A', hair: '#2A2E4A', top: '#5A3AD8', shirt: '#2A2E4A', legs: '#6A7088', hairStyle: 'cap', name: 'xX_Chase_Xx', tagCol: '#FF4B5C', face: 'smug', bolt: true },
  mia: { skin: '#9A6A48', hair: '#2E1C14', top: '#3FC1B0', shirt: '#3FC1B0', legs: '#3A4A7A', hairStyle: 'puffs', name: 'MiaReads', tagCol: '#3FD1C0', face: 'happy', glasses: true },
  dad: { skin: '#F7D2B0', hair: '#7A4A2A', top: '#C8343C', shirt: '#2E7A4A', legs: '#4A4E66', hairStyle: 'beard', name: 'DadBod_Grill', tagCol: '#F2B705', face: 'happy' },
  lulu: { skin: '#FFE2CC', hair: '#FF8A2B', top: '#FFD23F', shirt: '#FFD23F', legs: '#FF7FB6', hairStyle: 'palms', name: 'LuluLuvsBox', tagCol: '#FF7FB6', face: 'happy' },
};
function avatarLook(who, i = 0) {
  if (who && typeof who === 'object') return { skin: '#FFE0C4', hair: '#4A2A1A', top: '#4FA8FF', shirt: '#4FA8FF', legs: '#3A3F5A', hairStyle: 'short', name: 'player', tagCol: '#FFFFFF', face: 'happy', ...who };
  if (AVATARS[who]) return AVATARS[who];
  const tops = ['#4FA8FF', '#FF6FB5', '#3DDC84', '#FFB020', '#A24BFF', '#FF5A3C', '#2EC8C8'], skins = ['#FFE0C4', '#F2C29A', '#C98A5A', '#8A5A3A', '#FFD23F'];
  const hairs = ['#2A1A10', '#6A3A1A', '#E8C24A', '#151515', '#C83A2A'], styles = ['short', 'cap', 'spiky', 'short', 'puffs'];
  const names = ['n00bSlayer', 'BrainrotKing', 'sk8rGurl', 'xPotatoX', 'TralalaFan', 'LUCKYLUKE', 'cooldude99', 'BaseHunter'];
  const h = (n) => hash(i * 7.3 + n);
  return { skin: skins[Math.floor(h(1) * 5)], hair: hairs[Math.floor(h(2) * 5)], top: tops[Math.floor(h(3) * 7)], shirt: tops[Math.floor(h(4) * 7)], legs: ['#3A3F5A', '#2E5A3A', '#5A3A2E', '#22324A'][Math.floor(h(5) * 4)], hairStyle: styles[Math.floor(h(6) * 5)], name: names[Math.floor(h(7) * names.length)], tagCol: tops[Math.floor(h(8) * 7)], face: 'happy' };
}
function chibiAvatar(o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, run = null, carry = null, flip = false, tag = true, look = 0, wave = 0, sneak = 0, i = 0 } = o;
  const L_ = avatarLook(o.who || 'player', i);
  const face = o.face || L_.face;
  const sw = run !== null && run !== undefined ? Math.sin(run) : 0;
  const bob = run !== null && run !== undefined ? -Math.abs(Math.cos(run)) * 8 : Math.sin(t * 3 + i) * 2;
  const crouch = sneak * 16;
  let g = S.ellipse(0, 2, 52, 11, { fill: '#000', opacity: 0.22 });
  // legs
  const leg = (sx, a) => S.g(S.rect(-15, 0, 30, 54, 7, ol(L_.legs, 5)) + S.rect(-16, 42, 32, 14, 6, ol('#2A2A36', 4)), `translate(${sx} ${f(-58 + crouch)}) rotate(${f(a)})`);
  g += leg(-17, sw * 32) + leg(17, -sw * 32);
  const by = -58 + crouch + bob;
  // arms (behind/front by pose)
  const up = carry ? 1 : 0;
  const armA = (side) => (up ? side * 168 : wave && side > 0 ? 150 + Math.sin(t * 14) * 22 : side * (12 - sw * side * 38) + (sneak ? side * 30 : 0));
  const arm = (side) => S.g(S.rect(-11, 0, 22, 56, 8, ol(L_.top, 5)) + S.rect(-11, 44, 22, 16, 7, ol(L_.skin, 4)), `translate(${side * 37} ${f(by - 62)}) rotate(${f(-armA(side) * (side > 0 ? 1 : 1))})`);
  g += arm(-1);
  // torso
  g += S.rect(-30, by - 66, 60, 68, 10, ol(L_.top, 5)) + S.rect(-10, by - 64, 20, 64, 2, { fill: L_.shirt });
  if (L_.bolt) g += S.path(`M-4 ${f(by - 54)} L-14 ${f(by - 30)} L-2 ${f(by - 30)} L-8 ${f(by - 10)} L10 ${f(by - 38)} L-2 ${f(by - 38)} L4 ${f(by - 54)} Z`, ol(P.lemon, 3));
  g += arm(1);
  // head
  const hy = by - 66 - 4, hx = look * 6;
  const head = (inner) => S.g(inner, `translate(${f(hx)} ${f(hy)})`);
  let hd = S.rect(-48, -92, 96, 90, 26, ol(L_.skin, 6));
  const hs = L_.hairStyle;
  if (hs === 'bowl') hd += S.path('M-54 -44 Q-58 -104 0 -106 Q58 -104 54 -44 L40 -52 L30 -64 L-30 -64 L-40 -52 Z', ol(L_.hair, 6));
  else if (hs === 'cap') hd += S.path('M-50 -58 Q-48 -104 0 -104 Q48 -104 50 -58 Z', ol(L_.hair, 6)) + S.path('M24 -62 L70 -58 Q74 -50 66 -48 L22 -52 Z', ol(darker(L_.hair, 0.2), 5)) + S.circle(-30, -86, 7, { fill: P.red });
  else if (hs === 'puffs') hd += S.circle(-48, -96, 26, ol(L_.hair, 6)) + S.circle(48, -96, 26, ol(L_.hair, 6)) + S.path('M-48 -58 Q-46 -100 0 -100 Q46 -100 48 -58 L30 -70 L-30 -70 Z', ol(L_.hair, 6));
  else if (hs === 'palms') hd += S.path('M-40 -90 Q-60 -130 -30 -120 Q-34 -140 -14 -118 M40 -90 Q60 -130 30 -120 Q34 -140 14 -118', ln(10, L_.hair)) + S.path('M-50 -56 Q-48 -102 0 -102 Q48 -102 50 -56 L30 -68 L-30 -68 Z', ol(L_.hair, 6));
  else if (hs === 'spiky') hd += S.path('M-50 -58 L-56 -96 L-34 -88 L-24 -116 L-6 -94 L10 -120 L22 -92 L44 -108 L40 -80 L56 -70 L50 -58 Z', ol(L_.hair, 6));
  else if (hs === 'beard') hd += S.path('M-50 -60 Q-48 -100 0 -100 Q48 -100 50 -60 L36 -72 L-36 -72 Z', ol(L_.hair, 6)) + S.path('M-46 -36 Q-44 4 0 6 Q44 4 46 -36 Q30 -16 0 -18 Q-30 -16 -46 -36 Z', ol(L_.hair, 5)) + S.rect(-30, -96, 60, 14, 6, ol('#8AD0FF', 4));
  else hd += S.path('M-50 -58 Q-48 -102 0 -102 Q48 -102 50 -58 L36 -70 L-36 -68 Z', ol(L_.hair, 6));
  // face
  const ex = 18, ey = -44 + (hs === 'bowl' ? 4 : 0), lx = look * 4;
  if (face === 'shock') hd += S.circle(-ex, ey, 13, ol('#FFF', 4)) + S.circle(ex, ey, 13, ol('#FFF', 4)) + S.circle(-ex + lx, ey, 5, { fill: LINE }) + S.circle(ex + lx, ey, 5, { fill: LINE }) + S.ellipse(0, -14, 8, 10, ol('#3A0A12', 4));
  else {
    const blink = mod(t * 0.9 + i * 0.37, 3.1) < 0.1;
    if (face === 'smug' || face === 'sneaky') hd += S.path(`M${-ex - 10} ${ey - 2} Q${-ex} ${ey - 10} ${-ex + 10} ${ey - 2} M${ex - 10} ${ey - 2} Q${ex} ${ey - 10} ${ex + 10} ${ey - 2}`, ln(5)) + S.circle(-ex + lx, ey + 4, 6, { fill: LINE }) + S.circle(ex + lx, ey + 4, 6, { fill: LINE });
    else hd += blink ? S.path(`M${-ex - 9} ${ey} H${-ex + 9} M${ex - 9} ${ey} H${ex + 9}`, ln(5)) : S.ellipse(-ex + lx, ey, 9, 12, { fill: LINE }) + S.ellipse(ex + lx, ey, 9, 12, { fill: LINE }) + S.circle(-ex + lx + 3, ey - 4, 3.5, { fill: '#FFF' }) + S.circle(ex + lx + 3, ey - 4, 3.5, { fill: '#FFF' });
    hd += face === 'smug' || face === 'sneaky' ? S.path('M-14 -16 Q4 -6 18 -22', ln(5)) : S.path('M-14 -20 Q0 -6 14 -20', ln(5));
  }
  if (L_.glasses) hd += S.circle(-ex, ey, 15, { fill: 'none', stroke: LINE, 'stroke-width': 4 }) + S.circle(ex, ey, 15, { fill: 'none', stroke: LINE, 'stroke-width': 4 }) + S.path(`M-3 ${ey} H3`, ln(4));
  g += head(hd);
  if (carry) g += creatureFit(carry, { x: 0, y: hy - 96, w: 120, h: 110, t, pose: 'held' });
  let out = S.g(g, flip ? 'scale(-1 1)' : null);
  if (tag && (o.name || L_.name)) {
    const nm = o.name || L_.name, sz = 28, tw = textW(nm, sz, 'F') + 30;
    const ty = hy - 118 - (carry ? 110 : 0) - (hs === 'puffs' || hs === 'palms' ? 20 : 0);
    out += S.rect(-tw / 2, ty - 24, tw, 38, 14, { fill: '#1B1030', opacity: 0.78 }) + TF(nm, 0, ty + 5, sz, o.tagCol || L_.tagCol);
  }
  return S.g(out, tr(x, y, s));
}

// ================================================================ MONEY
// perSec({ x, y, value, k, t, s, bump, out, short, rarity, text, bob }) — floating "$25/s" counter (centre at x, y): green
// jelly pill, a coin badge on its left, white Lilita numbers; bump 0..1 = pop + yellow flash (sync to coin pops: rhythmBump)
function perSec(o = {}) {
  const { x = 0, y = 0, value = 1, t = 0, s = 1, short = false, bob = true } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const bump = clamp(o.bump || 0, 0, 1);
  const str = o.text || perSecText(value, short);
  const size = 40, tw = textW(str, size, 'L'), w = tw + 76, h = 56;
  const pp = wob(bump, 2.2, 4) * 0.22;
  const rc = o.rarity ? rarCol(o.rarity, t) : null;
  let g = jelly(-w / 2, -h / 2, w, h, h / 2, '#2FBF4F', { lip: 7, line: 6, glossH: 14 });
  if (rc) g += S.rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, h / 2 - 6, { fill: 'none', stroke: rc, 'stroke-width': 4 });
  g += coin(-w / 2 + 10, 0, 30, Math.sin(t * 2.2) * 0.5);
  const tc = bump > 0 && bump < 0.35 ? P.lemon : '#FFFFFF';
  g += T(str, 18, 14, size, tc, stroked(9));
  const yb = bob ? Math.sin(t * 2.6 + x * 0.01) * 5 : 0;
  return S.g(g, tr(x, y + yb - out * 40 * s, s * pop(k) * (1 + pp)), out > 0 ? op(1 - out) : {});
}
// cashPop({ x, y, age, text | value, s, size, rise, life, col }) — "+$2,500" income text: pops (overshoot), rises, fades
function cashPop(o = {}) {
  const { x = 0, y = 0, age = 0, s = 1, size = 46, rise = 80, life = 1.1, short = true } = o;
  if (age < 0 || age > life) return '';
  const str = o.text || '+' + money(o.value ?? 1, short);
  const sc = pop(age / 0.22) * (age < 0.12 ? 1.25 - age : 1);
  const opv = 1 - seg(age, life * 0.65, life);
  return S.g(T(str, 0, 0, size, o.col || 'url(#bkTxtGreen)', stroked(size * 0.2)), tr(x, y - rise * s * ease.out(age / life), s * sc), op(opv));
}
// coinPop({ x, y, age, value, s, r, seed, dir, land: [x, y], text, label }) — a coin pops out of (x, y) with a "ting" ring, rises
// spinning, the "+$1" label pops beside it; without land it hovers and fades (~1.15 s), with land it arcs into that point
// (the hero's palm) and settles there (~1.05 s).
function coinPop(o = {}) {
  const { x = 0, y = 0, age = 0, s = 1, r = 24, seed = 0, dir = 0, land = null, label = true } = o;
  if (age < 0) return '';
  const life = land ? 1.05 : 1.15;
  if (age > life) return '';
  let g = '';
  if (age < 0.28) {
    const u = age / 0.28;
    g += S.circle(x, y, f((8 + 56 * ease.out(u)) * s), { fill: 'none', stroke: '#FFF6CC', 'stroke-width': f(9 * (1 - u) * s + 0.5), opacity: f(1 - u) });
    g += twinklesSoft([0, 1, 2, 3].map((i) => { const a = i * 1.57 + 0.6; return [x + Math.cos(a) * 46 * s * ease.out(u), y + Math.sin(a) * 40 * s * ease.out(u), 13 * s * bumpK(u)]; }), '#FFFFFF');
  }
  const side = ((hash(seed * 3.1 + 0.2) - 0.5) * 50 + dir * 46) * s;
  const top = [x + side, y - 118 * s];
  let cx, cy, sc = 1, opv = 1;
  if (age < 0.42) { const u = ease.out(age / 0.42); cx = x + side * u; cy = y - 118 * s * u; sc = 0.35 + 0.65 * pop(age / 0.26); }
  else if (land) {
    const u = seg(age, 0.42, 0.8), e = ease.inOut(u);
    const mx = (top[0] + land[0]) / 2, my = Math.min(top[1], land[1]) - 90 * s;
    cx = (1 - e) * (1 - e) * top[0] + 2 * (1 - e) * e * mx + e * e * land[0];
    cy = (1 - e) * (1 - e) * top[1] + 2 * (1 - e) * e * my + e * e * land[1] - (u >= 1 ? Math.abs(Math.sin((age - 0.8) * 18)) * 14 * s * Math.exp(-(age - 0.8) * 9) : 0);
  } else { cx = top[0]; cy = top[1] - 14 * s * (age - 0.42); const u = seg(age, 0.78, life); sc = 1 - 0.5 * u; opv = 1 - u; }
  const spin = land && age > 0.8 ? 0 : age * 15 * (1.2 - Math.min(1, age)) + seed;
  const cg = coin(cx, cy, r * s * sc, spin);
  g += opv < 1 ? S.g(cg, null, op(opv)) : cg;
  if (label) g += cashPop({ x: cx + (dir < 0 ? -1 : 1) * r * 2.4 * s, y: cy + 8 * s, age: age - 0.08, value: o.value ?? 1, text: o.text, s: s * 0.85, life: life - 0.1, rise: 50 });
  return g;
}
// popRhythm({ x, y, t, t0, period, value, n, ...coinPop opts }) — a creature's money rhythm: one coinPop every `period` s
// from t0 (draws the last n pops). rhythmBump(t, t0, period) = 0..1 pulse for perSec({ bump }) on each pop.
function popRhythm(o = {}) {
  const { t = 0, t0 = 0, period = 1, n = 2 } = o;
  if (t < t0) return '';
  const i = Math.floor((t - t0) / period);
  let g = '';
  for (let j = Math.max(0, i - n + 1); j <= i; j++) g += coinPop({ ...o, age: t - (t0 + j * period), seed: j * 1.37 + (o.seed || 0), dir: o.dir ?? (j % 2 ? 0.6 : -0.6) });
  return g;
}
const rhythmBump = (t, t0 = 0, period = 1) => (t < t0 ? 0 : seg(mod(t - t0, period), 0, 0.45));
// earner({ x, y, t, perSec, t0, period, s, k, rarity, counter, pops, short, land }) — everything a money-making creature
// shows: the $/s counter at (x, y) (use BR.anchor(key, pose, 'card')) + coins popping from it on the rhythm (value = perSec·period)
function earner(o = {}) {
  const { x = 0, y = 0, t = 0, t0 = 0, period = 1, s = 1, counter = true, pops = true, short = true } = o;
  const v = o.perSec ?? o.value ?? 1;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  let g = '';
  if (counter) g += perSec({ x, y, value: v, t, s, k, out: o.out, bump: pops ? rhythmBump(t, t0, period) : 0, rarity: o.rarity, short });
  if (pops && k >= 1) g += popRhythm({ x, y: y - 30 * s, t, t0, period, value: v * period, s, r: o.r || 24, land: o.land, seed: o.seed || 0, text: o.popText });
  return g;
}
// coinFly({ from: [x, y], to: [x, y], age, dur, n, stagger, arc, r, s, seed, spread, trail }) — n coins flying in arcs from
// -> to (staggered), shrinking a little on arrival with a sparkle at `to` (into the cash counter, a pocket, a pile).
// coinFlyPos(from, to, u, arc) -> [x, y] for your own drawing.
function coinFlyPos(from, to, u, arc = -220) {
  const e = ease.inOut(clamp(u, 0, 1));
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 + arc;
  return [(1 - e) * (1 - e) * from[0] + 2 * (1 - e) * e * mx + e * e * to[0], (1 - e) * (1 - e) * from[1] + 2 * (1 - e) * e * my + e * e * to[1]];
}
function coinFly(o = {}) {
  const { from = [0, 0], to = [0, 0], age = 0, dur = 0.7, n = 1, stagger = 0.06, arc = -220, r = 22, s = 1, seed = 0, spread = 30, trail = true } = o;
  if (age < 0) return '';
  let g = '', sp = [];
  for (let i = 0; i < n; i++) {
    const a = age - i * stagger;
    if (a < 0) continue;
    const u = a / dur;
    if (u > 1.25) continue;
    const jit = [(hash(seed + i * 2.1) - 0.5) * spread * 2, (hash(seed + i * 4.7) - 0.5) * spread];
    const fr = [from[0] + jit[0], from[1] + jit[1]], ar = arc * (0.8 + 0.4 * hash(seed + i * 6.3));
    if (u >= 1) { const v = (u - 1) / 0.25; sp.push([to[0] + jit[0] * 0.3, to[1], 22 * s * bumpK(v), v * 90]); continue; }
    const [px, py] = coinFlyPos(fr, to, u, ar), sc = 1 - 0.3 * seg(u, 0.75, 1);
    if (trail && u > 0.08) for (const [d, opv] of [[0.06, 0.3], [0.12, 0.15]]) { const [qx, qy] = coinFlyPos(fr, to, u - d, ar); g += S.circle(qx, qy, r * s * sc * 0.8, { fill: P.gold, opacity: opv }); }
    g += coin(px, py, r * s * sc, a * 16 + i);
  }
  return g + twinkles(sp, '#FFFFFF', 3);
}
// coinFountain({ x, y, t, n, power, spread, r, s, gravity, floorY, seed, k }) — continuous fountain of coins shooting up from
// (x, y) and falling to floorY (default y + 300); k 0..1 = how many are active. Pass age instead of t for a one-shot burst
// (coinBurst: every coin launches at age 0).
function coinFountain(o = {}) {
  const { x = 0, y = 0, n = 30, power = 950, spread = 0.75, r = 24, s = 1, gravity = 2300, seed = 1, lod } = o;
  const floorY = o.floorY ?? y + 300 * s;
  const k = clamp(o.k ?? 1, 0, 1), burst = o.age !== undefined;
  const m = Math.min(120, Math.round(n * (burst ? 1 : k)));
  let g = '';
  for (let i = 0; i < m; i++) {
    const a = -Math.PI / 2 + (hash(seed + i * 1.31) - 0.5) * 2 * spread;
    const v = power * s * (0.55 + 0.5 * hash(seed + i * 2.71));
    const vx = Math.cos(a) * v, vy = Math.sin(a) * v, g_ = gravity * s;
    const life = (-vy + Math.sqrt(vy * vy + 2 * g_ * Math.max(1, floorY - y))) / g_;
    const age = burst ? o.age - hash(seed + i * 3.9) * 0.12 : mod((o.t || 0) * (0.9 + 0.2 * hash(i)) + hash(seed + i * 5.3) * life, life);
    if (age < 0 || age > life) continue;
    const px = x + vx * age, py = y + vy * age + 0.5 * g_ * age * age;
    const rr = r * s * (0.7 + 0.55 * hash(seed + i * 7.1)) * (burst ? 1 : Math.min(1, age / 0.08));
    g += coin(px, py, rr, age * (9 + 8 * hash(i * 1.9)) + i, (hash(i * 2.3) - 0.5) * 60, lod);
  }
  return g;
}
const coinBurst = (o) => coinFountain({ power: 1100, spread: 1.0, ...o, age: o.age ?? 0 });
// coinRain({ t, density, rect: [x, y, w, h], r, s, seed, speed, wind, lod }) — falling, spinning coins; density 0..1 -> up to 120
// coins (far ones smaller + slower, drawn first; small ones use the cheap coin)
function coinRain(o = {}) {
  const { t = 0, density = 0.5, r = 26, s = 1, seed = 3, speed = 560, wind = 0 } = o;
  const [rx, ry, rw, rh] = o.rect || [-60, -80, W + 120, H + 160];
  const n = Math.min(120, Math.round(120 * clamp(density, 0, 1)));
  const items = [];
  for (let i = 0; i < n; i++) {
    const d = 0.45 + 0.75 * hash(seed + i * 3.7);
    const span = rh + 2 * r * s;
    const yy = ry - r * s + mod(t * speed * d * s + hash(seed + i * 1.9) * span, span);
    const xx = rx + mod(hash(seed + i * 5.3) * rw + wind * t * d + Math.sin(t * 1.7 + i) * 14 * s, rw);
    items.push([d, xx, yy, i]);
  }
  items.sort((a, b) => a[0] - b[0]);
  return items.map(([d, xx, yy, i]) => coin(xx, yy, r * s * d, t * (5 + 7 * hash(i)) + i, (hash(i * 2.9) - 0.5) * 70, o.lod)).join('');
}
// coinPile({ x, y, w, h, fill, s, t, seed, top, sparkle, slide, back }) — a heap of coins on a floor, (x, y) = base centre.
// fill 0..1 grows it (height); slide 0..1 = coins sliding down its sides (avalanche); back: darker far-pile colouring.
function pileProfile(w, h, seed, n = 11) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, b = Math.pow(Math.sin(u * Math.PI), 0.62);
    pts.push([-w / 2 + u * w, -h * b * (i === 0 || i === n ? 0 : 0.9 + 0.2 * hash(seed + i * 3.3))]);
  }
  return pts;
}
function smoothD(pts, close = false) {
  // Catmull-Rom -> cubic beziers through pts
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + (close ? ' Z' : '');
}
function coinPile(o = {}) {
  const { x = 0, y = 0, w = 420, s = 1, t = 0, seed = 1, top = true, sparkle = true, slide = 0, back = false } = o;
  const fill = clamp(o.fill ?? 1, 0, 1);
  const h = (o.h ?? 180) * ease.out(fill);
  if (h < 2) return '';
  const pts = pileProfile(w, h, seed);
  const d = smoothD(pts) + ` L${f(w / 2)} 0 L${f(-w / 2)} 0 Z`;
  let g = S.ellipse(0, 4, w * 0.54, Math.max(10, h * 0.1), { fill: '#000', opacity: 0.2 });
  g += S.path(d, { fill: back ? 'url(#bkCoinPatB)' : 'url(#bkCoinPat)', stroke: LINE, 'stroke-width': 7, 'stroke-linejoin': 'round' });
  const inner = pts.map(([px, py]) => [px * 0.8 - w * 0.09, py * 0.9]);
  g += S.path(d + ' ' + smoothD(inner) + ` L${f(w * 0.31)} 0 L${f(-w * 0.49)} 0 Z`, { fill: '#5A3000', opacity: 0.2, 'fill-rule': 'evenodd' });
  g += S.path(smoothD(pts.slice(1, -1).map(([px, py]) => [px * 0.86 - w * 0.03, py * 0.93 + 9])), ln(Math.max(5, Math.min(12, h * 0.045)), back ? '#E8B048' : '#FFF4C0', 0.6));
  if (top) {
    const nTop = Math.max(3, Math.round(w / 55));
    for (let i = 0; i < nTop; i++) {
      const u = 0.12 + 0.76 * (i + 0.5 * hash(seed + i)) / nTop, px = -w / 2 + u * w;
      const py = -h * Math.pow(Math.sin(u * Math.PI), 0.62) * 0.95;
      const rr = (16 + 10 * hash(seed + i * 2.2)) * Math.min(1.3, Math.max(0.6, w / 400));
      g += hash(seed + i * 4.4) < 0.45 ? coinFlat(px, py + rr * 0.1, rr) : coin(px, py - rr * 0.55, rr, hash(seed + i * 6.1) * 2.2, (hash(i * 8.8) - 0.5) * 50);
    }
  }
  if (slide > 0) {
    for (let i = 0; i < 6; i++) {
      const sd = i % 2 ? 1 : -1, u = mod(t * (0.8 + 0.5 * hash(i)) + hash(seed + i * 9.1), 1);
      const ux = 0.5 + sd * 0.5 * u, py = -h * Math.pow(Math.sin(ux * Math.PI), 0.62);
      g += S.g(coin(-w / 2 + ux * w, py - 16, 18 * Math.min(1.3, w / 400), t * 12 + i), null, op(clamp(slide * 2 - u, 0, 1)));
    }
  }
  if (sparkle) {
    const sp = [];
    for (let i = 0; i < 4; i++) { const u = 0.2 + 0.6 * hash(seed + i * 5.5), b = bumpK(mod(t * 0.9 + hash(i * 3.1), 1.3)); if (b > 0) sp.push([-w / 2 + u * w, -h * Math.pow(Math.sin(u * Math.PI), 0.62) * (0.3 + 0.5 * hash(seed + i * 1.1)), 16 * b * Math.min(1.4, w / 400), t * 60]); }
    g += twinkles(sp, '#FFFFFF', 2.5);
  }
  return S.g(g, tr(x, y, s));
}
// coinStack({ x, y, n, r, s, lean, k }) — a neat stack of n coins (the hero counting stacks), (x, y) = bottom centre; k grows it
function coinStack(o = {}) {
  const { x = 0, y = 0, r = 34, s = 1, lean = 0 } = o;
  const n = Math.max(1, Math.round((o.n ?? 8) * clamp(o.k ?? 1, 0, 1)));
  const th = r * 0.24, ry = r * 0.36, hh = n * th;
  let ridges = '';
  for (let i = 1; i < n; i++) ridges += `M${f(-r)} ${f(-i * th)} A${f(r)} ${f(ry)} 0 0 0 ${f(r)} ${f(-i * th)} `;
  let g = S.ellipse(0, 4, r * 1.25, ry * 1.1, { fill: '#000', opacity: 0.2 });
  g += S.path(`M${f(-r)} ${f(-hh)} L${f(-r)} 0 A${f(r)} ${f(ry)} 0 0 0 ${f(r)} 0 L${f(r)} ${f(-hh)} Z`, ol('#E8A21A', 6));
  if (ridges) g += S.path(ridges, ln(3, '#9A5A00'));
  g += S.rect(-r * 0.75, -hh + 4, r * 0.22, hh - 4, r * 0.1, { fill: '#FFF0A0', opacity: 0.5 });
  g += S.ellipse(0, -hh, r, ry, ol(P.gold, 6)) + S.ellipse(0, -hh, r * 0.66, ry * 0.62, { fill: 'none', stroke: P.goldD, 'stroke-width': 3.5 });
  return S.g(g, tr(x, y, s, lean));
}
// coinFlood({ level | fill, t, rect: [x, y, w, h], flow, s, seed, wave, coins, glints, layers }) — a sea of coins filling a room
// or a street: up to 3 layered bands (back darker + smaller coins, front brighter) with wavy surfaces, bobbing surface coins and
// glints. level = surface y (absolute) or fill 0..1 of rect; flow (px/s) scrolls everything sideways = a river of gold.
function coinFlood(o = {}) {
  const { t = 0, flow = 0, s = 1, seed = 1, wave = 1, layers = 3 } = o;
  const [rx, ry, rw, rh] = o.rect || [0, 0, W, H];
  const level = o.level ?? ry + rh * (1 - clamp(o.fill ?? 0.3, 0, 1));
  const bottom = ry + rh;
  if (level >= bottom) return '';
  const cfg = [
    { dy: -26 * s, amp: 8, fq: 0.011, sp: 1.3, pat: 'bkCoinTB', sc: 0.7 * s, par: 0.55, ph: 2.1 },
    { dy: -8 * s, amp: 11, fq: 0.008, sp: 1.0, pat: 'bkCoinT', sc: 0.85 * s, par: 0.8, ph: 0.7 },
    { dy: 14 * s, amp: 13, fq: 0.006, sp: 0.8, pat: 'bkCoinT', sc: 1.05 * s, par: 1.0, ph: 0 },
  ].slice(3 - clamp(layers, 1, 3));
  let g = '';
  const surf = (c, xx) => level + c.dy + wave * c.amp * s * (Math.sin(xx * c.fq / s + t * c.sp * 2 + c.ph) + 0.45 * Math.sin(xx * c.fq * 2.6 / s - t * c.sp * 2.7 + c.ph * 3));
  const step = Math.max(40, rw / 36);
  for (const c of cfg) {
    const top = [];
    for (let xx = rx - step; xx <= rx + rw + step; xx += step) top.push([xx, surf(c, xx - flow * t * c.par)]);
    const id = S.uid('bkFl');
    const dx = mod(flow * t * c.par, 150 * c.sc);
    g += `<pattern id="${id}" width="150" height="96" patternUnits="userSpaceOnUse" patternTransform="translate(${f(rx + dx)} ${f(level + c.dy)}) scale(${f(c.sc)})"><use href="#${c.pat}"/></pattern>`;
    const td = smoothD(top);
    g += S.path(td + ` L${f(rx + rw + step)} ${f(bottom)} L${f(rx - step)} ${f(bottom)} Z`, { fill: `url(#${id})` });
    g += S.path(smoothD(top.map(([a, b]) => [a, b + 9 * s])), ln(7 * s, c.pat === 'bkCoinTB' ? '#E8B048' : '#FFF0A0', 0.7));
    g += S.path(td, ln(6 * s, LINE));
  }
  // surface coins + glints on the front band
  const c = cfg[cfg.length - 1];
  const nc = Math.round(clamp(o.coins ?? 1, 0, 2) * rw / 110);
  const items = [];
  for (let i = 0; i < nc; i++) {
    const xx = rx + mod(hash(seed + i * 3.1) * rw + flow * t * c.par, rw);
    const yy = surf(c, xx - flow * t * c.par) - 6 * s + Math.sin(t * 3 + i) * 3 * s;
    const rr = (15 + 12 * hash(seed + i * 1.7)) * s;
    items.push(hash(seed + i * 6.6) < 0.5 ? coinFlat(xx, yy + rr * 0.3, rr) : coin(xx, yy - rr * 0.5, rr, t * (hash(i) < 0.3 ? 4 : 0) + hash(i * 2) * 3, (hash(i * 9) - 0.5) * 60));
  }
  g += items.join('');
  if (flow) {
    let st = '';
    for (let i = 0; i < 12; i++) {
      const yy = level + 40 * s + hash(seed + i * 2.3) * Math.max(10, bottom - level - 60 * s), len = (60 + 120 * hash(i * 1.3)) * s;
      const xx = rx + mod(hash(seed + i * 4.9) * rw + flow * t * 1.3, rw + len) - len;
      st += `M${f(xx)} ${f(yy)}h${f(len)}`;
    }
    g += S.path(st, ln(5 * s, '#FFF6CC', 0.5));
  }
  if (o.glints !== false) {
    const sp = [];
    for (let i = 0; i < 9; i++) { const b = bumpK(mod(t * 1.1 + hash(seed + i * 7.7), 1.6)); if (b <= 0) continue; const xx = rx + hash(seed + i * 2.9) * rw; sp.push([xx, surf(c, xx) + 30 * s + hash(i * 5.1) * 120 * s, 18 * s * b, t * 50]); }
    g += twinkles(sp, '#FFFFFF', 2.5);
  }
  return g;
}
// coinRiver({ path: [{x, y}, ...], width, t, flow, s, seed, coins }) — a river of gold along any path (down a street, round a
// corner): coin-textured band with ink banks, glinting current lines flowing along the path, coins riding it
function coinRiver(o = {}) {
  const { path = [], width = 180, t = 0, flow = 180, s = 1, seed = 4 } = o;
  if (path.length < 2) return '';
  const geo = beltGeom(path, o.radius ?? width * 0.8);
  const d = geo.d;
  const id = S.uid('bkRv');
  const [a, b] = [path[0], path[path.length - 1]], dl = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const dx = mod(flow * t * (b.x - a.x) / dl, 150), dy = mod(flow * t * (b.y - a.y) / dl, 96);
  let g = `<pattern id="${id}" width="150" height="96" patternUnits="userSpaceOnUse" patternTransform="translate(${f(dx)} ${f(dy)}) scale(${f(0.9 * s)})"><use href="#bkCoinT"/></pattern>`;
  g += S.path(d, ln(width + 14 * s, LINE)) + S.path(d, ln(width, `url(#${id})`));
  g += S.path(d, { ...ln(width * 0.62, '#FFF0A0', 0.22), 'stroke-dasharray': `${f(90 * s)} ${f(160 * s)}`, 'stroke-dashoffset': f(-flow * t) });
  g += S.path(d, { ...ln(7 * s, '#FFF6CC', 0.75), 'stroke-dasharray': `${f(30 * s)} ${f(110 * s)}`, 'stroke-dashoffset': f(-flow * t * 1.35) });
  const nc = Math.round((o.coins ?? 1) * geo.len / (150 * s));
  for (let i = 0; i < nc; i++) {
    const u = mod(hash(seed + i * 3.3) + flow * t / geo.len, 1);
    const p = beltPoint(geo, u), off = (hash(seed + i * 5.5) - 0.5) * width * 0.6;
    g += coin(p.x - Math.sin(p.ang) * off, p.y + Math.cos(p.ang) * off - 8 * s, (16 + 10 * hash(i)) * s, t * 3 + i, (hash(i * 7) - 0.5) * 50);
  }
  return g;
}
// cashCounter({ x, y, value, roll, from, k, t, s, bump, perSec, label, anchor, size }) — the big money plaque
// ("$847,000,000"): grape jelly panel with candy stripes, a coin-stack badge, the number in lime with odometer digits while
// roll < 1, a pink CASH tab, an optional "+$2,826/s" chip under it. anchor 'left' | 'right' | 'center' = which edge x is.
function cashCounter(o = {}) {
  const { x = 40, y = 40, value = 0, t = 0, s = 1, anchor = 'left', size = 84, label = 'CASH' } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const bump = clamp(o.bump || 0, 0, 1);
  const rolling = o.roll !== undefined && o.roll < 1;
  const cur = rolling ? lerp(o.from ?? 0, value, ease.out(clamp(o.roll, 0, 1))) : value;
  const str = Math.round(Math.abs(value)).toLocaleString('en-US');
  const vw = [...str].reduce((a, ch) => a + (ch === ',' ? size * 0.3 : size * 0.6), 0), dw = size * 0.56;
  const h = size * 1.42, w = 30 + h * 0.95 + dw + vw + 40;
  const x0 = anchor === 'left' ? 0 : anchor === 'right' ? -w : -w / 2;
  const pp = wob(bump, 2.4, 4) * 0.12;
  let g = jelly(x0, -h / 2, w, h, h * 0.34, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 12, line: 7 });
  g += S.rect(x0 + 10, -h / 2 + 10, w - 20, h - 20, h * 0.28, { fill: 'none', stroke: P.grapeL, 'stroke-width': 3, opacity: 0.8 });
  // coin-stack badge
  const bx = x0 + 22 + h * 0.42;
  g += S.circle(bx, 0, h * 0.4, ol(P.pink, 6)) + S.circle(bx, 0, h * 0.4 - 8, { fill: 'none', stroke: P.pinkL, 'stroke-width': 3 });
  g += coinStack({ x: bx - h * 0.1, y: h * 0.2, n: 4, r: h * 0.15 }) + coin(bx + h * 0.12, h * 0.02, h * 0.17, Math.sin(t * 2) * 0.8);
  // label tab
  if (label) { const lw = textW(label, 24, 'F', 3) + 30; g += jelly(x0 + 26, -h / 2 - 22, lw, 34, 14, P.pink, { lip: 4, line: 5, shadow: false, glossH: 8 }) + TF(label, x0 + 26 + lw / 2, -h / 2 + 3, 24, '#FFFFFF', stroked(5, { 'letter-spacing': 3 })); }
  // the number
  const nx = bx + h * 0.48 + 14;
  const vc = bump > 0 && bump < 0.3 ? '#FFFFFF' : 'url(#bkTxtGreen)';
  let num = T(value < 0 ? '-$' : '$', nx + dw / 2, size * 0.36, size, vc, stroked(size * 0.15));
  num += G.rollNum({ x: nx + dw, y: 0, value: Math.abs(value), cur: Math.abs(cur), size, col: vc, anchor: 'start' }).svg;
  g += pp ? S.g(num, `translate(${f(nx + (dw + vw) / 2)} 0) scale(${f(1 + pp)}) translate(${f(-(nx + (dw + vw) / 2))} 0)`) : num;
  if (bump > 0 && bump < 0.7) { const u = bump / 0.7; g += twinkles([0, 1, 2, 3].map((i) => [nx + (dw + vw) * (0.15 + i * 0.25), -h * 0.5 - 8 - 30 * u + (i % 2) * 20, 16 * bumpK(u), u * 160]), '#FFFFFF', 3); }
  if (o.perSec) {
    const ps = '+' + perSecText(o.perSec, o.short), pw = textW(ps, 34, 'L') + 34;
    const pul = 1 + 0.06 * Math.sin(t * 6);
    g += S.g(jelly(-pw / 2, -22, pw, 44, 22, '#2FBF4F', { lip: 5, line: 5, glossH: 10 }) + T(ps, 0, 12, 34, '#FFFFFF', stroked(7)), tr(x0 + w - pw / 2 - 18, h / 2 + 26, pul));
  }
  return S.g(g, tr(x + (1 - ease.out(k)) * (anchor === 'right' ? 120 : anchor === 'left' ? -120 : 0) * s, y, s * pop(k) * (1 + pp * 0.15)));
}
// richMeter({ x, y, value, k, t, s, h, label, tiers }) — vertical "RICH METER" gauge: a gold liquid column with coin bubbles and
// tier marks (BROKE · COMFY · RICH · LOADED · TOO RICH); value > 1 overflows: coins spurt out of the top, "TOO RICH!" flashes
function richMeter(o = {}) {
  const { x = 1700, y = 540, t = 0, s = 1, h = 560, label = 'RICH METER', tiers = ['BROKE', 'COMFY', 'RICH', 'LOADED', 'TOO RICH'] } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const v = Math.max(0, o.value ?? 0.5), lv = Math.min(1, v);
  const tw = 96, top = -h / 2, bot = h / 2;
  let g = jelly(-tw / 2 - 26, top - 70, tw + 52, h + 150, 50, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 12 });
  g += S.rect(-tw / 2, top, tw, h, tw / 2, ol('#1B0E36', 6));
  const fy = bot - (h - 8) * lv;
  if (lv > 0.01) {
    g += S.rect(-tw / 2 + 7, fy, tw - 14, bot - fy - 7, (tw - 14) / 2, { fill: 'url(#bkTxtGold)' });
    g += S.path(`M${f(-tw / 2 + 12)} ${f(fy + 10)} Q0 ${f(fy + 10 + Math.sin(t * 5) * 6)} ${f(tw / 2 - 12)} ${f(fy + 10)}`, ln(5, '#FFF6CC', 0.8));
    for (let i = 0; i < 5; i++) { const u = mod(t * 0.7 + hash(i * 3.3), 1), by = bot - 20 - u * (bot - fy - 30); if (by > fy + 12) g += S.circle(-20 + hash(i * 1.7) * 40, by, 6 + 4 * hash(i), { fill: '#FFF6CC', opacity: f(0.7 * (1 - u)) }); }
  }
  g += S.rect(-tw / 2 + 12, top + 18, 14, h - 36, 7, { fill: '#FFFFFF', opacity: 0.2 });
  tiers.forEach((tx, i) => {
    const ty = bot - (h * (i + 0.5)) / tiers.length, on = lv >= (i + 0.5) / tiers.length - 0.02;
    g += S.path(`M${tw / 2 + 4} ${f(ty)} h18`, ln(6));
    g += TF(tx, tw / 2 + 30, ty + 9, 26, on ? (i === tiers.length - 1 ? P.lemon : '#FFFFFF') : '#8A7AB8', stroked(6, { 'text-anchor': 'start' }));
  });
  g += chunky(label, 0, top - 22, 34, 'url(#bkTxtGold)');
  g += coin(0, bot + 44, 34, t * 2);
  if (v > 1) {
    const over = clamp((v - 1) * 4, 0, 1);
    g += coinFountain({ x: 0, y: top - 10, t, n: 18 * over, power: 700, spread: 0.5, r: 18, floorY: bot + 60 });
    if (mod(t * 4, 1) < 0.65) g += S.g(chunky('TOO RICH!', 0, 0, 64, 'url(#bkTxtGold)'), tr(0, top - 110, 1 + 0.06 * Math.sin(t * 18), -6));
  }
  return S.g(g, tr(x, y, s * pop(k)));
}

// ================================================================ CARDS + RARITIES
// sunburst: n wedges as one path (centre 0,0)
function raysD(n, r, rot = 0, width = 0.5) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = ((i / n) * 360 + rot) * Math.PI / 180, a1 = (((i + width) / n) * 360 + rot) * Math.PI / 180;
    d += `M0 0L${f(r * Math.cos(a0))} ${f(r * Math.sin(a0))}L${f(r * Math.cos(a1))} ${f(r * Math.sin(a1))}Z`;
  }
  return d;
}
// animated rainbow paint (an inline gradient sliding with t); returns { def, url }
function rainbowPaint(t, x0, x1, speed = 0.4, vertical = false) {
  const id = S.uid('bkRb'), sh = mod(t * speed, 1) * (x1 - x0);
  const stops = RAINBOW.concat([RAINBOW[0]]).map((c, i, a) => `<stop offset="${f(i / (a.length - 1))}" stop-color="${c}"/>`).join('');
  const def = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" spreadMethod="repeat" ${vertical ? `x1="0" x2="0" y1="${f(x0 + sh)}" y2="${f(x1 + sh)}"` : `y1="0" y2="0" x1="${f(x0 + sh)}" x2="${f(x1 + sh)}"`}>${stops}</linearGradient>`;
  return { def, url: `url(#${id})` };
}
// soft rarity glow behind something (stacked translucent rounded rects; no gradients)
function glowBox(x, y, w, h, r, col, a = 1, n = 3, grow = 16) {
  let o = '';
  for (let i = n; i >= 1; i--) o += S.rect(x - grow * i, y - grow * i, w + 2 * grow * i, h + 2 * grow * i, r + grow * i, { fill: col, opacity: f((0.13 + 0.05 * (n - i)) * a) });
  return o;
}
// rarityBadge({ rarity, x, y, s, t, size }) — jelly chip "LEGENDARY" in the rarity colour (SECRET: black + rainbow letters)
function rarityBadge(o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, size = 30 } = o;
  const R_ = rar(o.rarity);
  const txt = o.text || R_.name, w = textW(txt, size, 'L', 2) + size * 1.3, h = size * 1.5;
  let g = '';
  if (R_.rainbow) {
    const rb = rainbowPaint(t, -w / 2, w / 2, 0.5);
    g += rb.def + jelly(-w / 2, -h / 2, w, h, h / 2, '#2A1A44', { fill: '#151018', lip: 5, line: 5, glossH: 8, glossOp: 0.18 });
    g += S.rect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, h / 2 - 5, { fill: 'none', stroke: rb.url, 'stroke-width': 4 });
    g += T(txt, 0, size * 0.36, size, rb.url, stroked(size * 0.2, { 'letter-spacing': 2 }));
  } else {
    g += jelly(-w / 2, -h / 2, w, h, h / 2, R_.col, { fill: R_.grad, lip: 5, line: 5, glossH: 8 });
    g += T(txt, 0, size * 0.36, size, '#FFFFFF', stroked(size * 0.2, { 'letter-spacing': 2 }));
  }
  return S.g(g, tr(x, y, s));
}
// money chip: coin + "$300/s" on a green jelly pill (centre x, y); used by cards, nameplates, trade
function moneyChip(x, y, value, o = {}) {
  const { size = 38, t = 0, short = false, suffix = '/s' } = o;
  const str = typeof value === 'string' ? value : money(value, short) + suffix;
  const w = textW(str, size, 'L') + size * 2.1, h = size * 1.45;
  let g = jelly(-w / 2, -h / 2, w, h, h / 2, '#2FBF4F', { lip: Math.max(4, size * 0.14), line: Math.max(4, size * 0.15), glossH: size * 0.28 });
  g += coin(-w / 2 + size * 0.62, 0, size * 0.62, Math.sin(t * 2.2) * 0.6);
  g += T(str, size * 0.5, size * 0.36, size, '#FFFFFF', stroked(size * 0.2));
  return S.g(g, tr(x, y));
}
// card({ key, name, rarity, perSec, ability, abilityNew, flip, k, out, back, x, y, s, rot, t, art, no, shine, glow })
// The brainrot card (400 × 560 at s 1, centre x, y): rarity-coloured jelly frame, a portrait window with spinning rays and
// the creature, the rarity ribbon, the name, the green $/s chip and the ABILITY row. flip 0..1 = the ability row flips over
// ("???" -> "FITS ANYWHERE", gold flash + NEW! sticker); back 1 -> 0 = the card turns over from its back; k pops it in
// (flies up, spins, overshoots); out 0..1 flies it away. Legendary / Mythic / SECRET get a pulsing aura; SECRET = black card,
// rainbow trims and letters.
function card(o = {}) {
  const { key = 'scatolino', x = 960, y = 540, s = 1, t = 0, rot = 0 } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const inf = info(key), R_ = rar(o.rarity || inf.rarity);
  const name = String(o.name || inf.name).toUpperCase(), ps = o.perSec ?? inf.perSec;
  const ability = o.ability ?? (key === 'scatolino' ? '???' : inf.ability), abilityNew = o.abilityNew || inf.abilityTrue || 'FITS ANYWHERE';
  const flip = clamp(o.flip || 0, 0, 1), back = clamp(o.back || 0, 0, 1);
  const secret = !!R_.rainbow, col = secret ? rainbowAt(t * 0.3) : R_.col;
  const CW = 400, CH = 560, x0 = -CW / 2, y0 = -CH / 2;
  let g = '';
  // aura
  const aura = o.glow ?? (R_.rank >= 3 ? 1 : 0);
  if (aura > 0) {
    const pul = 0.75 + 0.25 * Math.sin(t * 4);
    g += S.path(raysD(14, 520, t * 18, 0.45), { fill: secret ? col : lighter(col, 0.3), opacity: f(0.22 * aura * pul) });
    g += glowBox(x0, y0, CW, CH, 40, col, aura * pul, 3, 14);
  }
  const showBack = back > 0.5;
  const sx = Math.max(0.02, Math.abs(Math.cos(back * Math.PI)));
  let c = '';
  if (showBack) {
    c += jelly(x0, y0, CW, CH, 40, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 14, line: 8 });
    c += S.rect(x0 + 16, y0 + 16, CW - 32, CH - 32, 28, { fill: 'none', stroke: P.pink, 'stroke-width': 6 });
    c += S.path(raysD(12, 200, t * 30, 0.4), { fill: '#FFFFFF', opacity: 0.08 });
    c += brainIcon(0, -40, 1.5, { t, crown: true }) + chunky('?', 0, 150, 120, 'url(#bkTxtGold)');
  } else {
    // frame
    if (secret) {
      const rb = rainbowPaint(t, x0, x0 + CW, 0.35);
      c += rb.def + jelly(x0, y0, CW, CH, 40, '#1A1030', { fill: '#120C1E', lip: 14, line: 8, glossOp: 0.15 });
      c += S.rect(x0 + 9, y0 + 9, CW - 18, CH - 18, 32, { fill: 'none', stroke: rb.url, 'stroke-width': 10 });
      const st = []; for (let i = 0; i < 10; i++) st.push([x0 + 20 + hash(i * 3.3) * (CW - 40), y0 + 20 + hash(i * 7.1) * (CH - 40), 7 * bumpK(mod(t * 0.8 + hash(i), 1.4))]);
      c += twinklesSoft(st, '#FFFFFF', 0.9);
    } else {
      c += jelly(x0, y0, CW, CH, 40, R_.col, { fill: R_.grad, lip: 14, line: 8, stripe: true });
    }
    c += S.rect(x0 + 20, y0 + 20, CW - 40, CH - 40, 26, ol(secret ? '#1E1430' : P.cream, 5));
    // portrait window
    const pw = CW - 64, ph = 214, px = -pw / 2, py = y0 + 32;
    const cid = S.uid('bkCd');
    c += S.clipDef(cid, S.rect(px, py, pw, ph, 20));
    let pin = S.rect(px, py, pw, ph, 0, { fill: secret ? '#1A0E33' : R_.light });
    pin += S.path(raysD(16, 340, t * 25, 0.5), { fill: secret ? col : '#FFFFFF', opacity: secret ? 0.35 : 0.4, transform: `translate(0 ${f(py + ph * 0.62)})` });
    pin += S.ellipse(0, py + ph - 26, 120, 20, { fill: '#000', opacity: 0.18 });
    pin += o.art !== undefined ? o.art : creatureFit(key, { x: 0, y: py + ph - 22, w: pw - 70, h: ph - 50, t, pose: 'card' });
    c += S.g(pin, null, { 'clip-path': `url(#${cid})` }) + S.rect(px, py, pw, ph, 20, { fill: 'none', stroke: LINE, 'stroke-width': 6 });
    // ribbon
    const ry = py + ph + 4, rw = 330, rh = 58;
    const rc = secret ? '#151018' : R_.col;
    c += S.path(`M${-rw / 2 - 26} ${ry - 14} L${-rw / 2 + 10} ${ry - 14} L${-rw / 2 + 10} ${ry + rh - 26} Z M${rw / 2 + 26} ${ry - 14} L${rw / 2 - 10} ${ry - 14} L${rw / 2 - 10} ${ry + rh - 26} Z`, ol(secret ? '#000' : darker(R_.col, 0.4), 5));
    c += S.path(`M${-rw / 2 - 30} ${ry - rh / 2 + 4} L${rw / 2 + 30} ${ry - rh / 2 + 4} L${rw / 2 + 12} ${ry} L${rw / 2 + 30} ${ry + rh / 2 - 4} L${-rw / 2 - 30} ${ry + rh / 2 - 4} L${-rw / 2 - 12} ${ry} Z`, ol(rc, 6));
    if (secret) { const rb2 = rainbowPaint(t, -rw / 2, rw / 2, 0.5); c += rb2.def + T(R_.name, 0, ry + 15, 44, rb2.url, stroked(9, { 'letter-spacing': 4 })); }
    else c += S.path(`M${-rw / 2 - 18} ${ry - rh / 2 + 12} H${rw / 2 + 18}`, ln(5, '#FFFFFF', 0.35)) + T(R_.name, 0, ry + 15, 44, '#FFFFFF', stroked(9, { 'letter-spacing': 4 }));
    // name
    const words = name.split(/\s+/);
    const nc = secret ? '#FFFFFF' : '#2A1640';
    if (textW(name, 46, 'L') <= CW - 70) c += T(name, 0, 66, 46, nc);
    else {
      const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' '), l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
      const f1 = fitText(l1, CW - 70, 42, 'L', 0.6), f2 = fitText(l2, CW - 70, 42, 'L', 0.6);
      c += T(f1.text, 0, 52, f1.size, nc) + T(f2.text, 0, 92, f2.size, nc);
    }
    // $/s
    c += moneyChip(0, 138, ps, { size: 38, t });
    // ability row
    const ay = 210, fl = flip, rsy = Math.max(0.04, Math.abs(Math.cos(fl * Math.PI)));
    const showNew = fl >= 0.5;
    const atxt = showNew ? abilityNew : ability;
    let row = '';
    if (showNew) row += glowBox(-150, -28, 300, 56, 26, P.gold, 0.8 * (0.7 + 0.3 * Math.sin(t * 6)), 2, 8);
    row += S.rect(-158, -28, 316, 56, 26, ol(showNew ? '#FFF2B0' : (secret ? '#2A2040' : '#EDE6FA'), 5));
    if (atxt === '???') {
      for (let i = 0; i < 3; i++) row += T('?', -34 + i * 34, 14, 40, '#A24BFF', stroked(6, { transform: `rotate(${f(Math.sin(t * 5 + i * 1.7) * 14)} ${-34 + i * 34} 0)` }));
    } else { const ft = fitText(atxt, 286, 32, 'L', 0.55); row += T(ft.text, 0, 12, ft.size, showNew ? '#C25A00' : (secret ? '#FFFFFF' : '#5A2EA6')); }
    const tabW = 104;
    row += S.rect(-tabW / 2, -44, tabW, 24, 10, ol(showNew ? P.orange : secret ? '#4A3A7A' : P.grape, 4)) + TF('ABILITY', 0, -26, 16, '#FFFFFF', { 'letter-spacing': 2 });
    c += S.g(row, `translate(0 ${ay}) scale(1 ${f(rsy)})`);
    if (fl > 0.5) {
      const u = seg(fl, 0.5, 1);
      c += S.g(S.path(star5(0, 0, 36), ol(P.red, 5)) + T('NEW!', 0, 8, 22, '#FFFFFF', stroked(4)), tr(150, ay - 30, pop(u / 0.6) * (1 + 0.05 * Math.sin(t * 8)), 14));
      if (u < 0.8) { const v = u / 0.8; c += twinkles([0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.05; return [Math.cos(a) * (120 + 90 * v), ay + Math.sin(a) * (30 + 40 * v), 18 * bumpK(v), v * 120]; }), '#FFF6CC', 3); }
      if (fl < 0.62) c += S.rect(-158, ay - 28, 316, 56, 26, { fill: '#FFFFFF', opacity: f(1 - seg(fl, 0.5, 0.62)) });
    }
    // footer
    c += TF('No. ' + String(o.no ?? (Object.keys(INFO).indexOf(key) + 1)).padStart(3, '0'), x0 + 36, CH / 2 - 30, 17, secret ? '#8A7AB8' : '#A89AC8', { 'text-anchor': 'start', 'letter-spacing': 1 });
    c += brainIcon(CW / 2 - 52, CH / 2 - 38, 0.2, { face: false });
    // sheen
    if (o.shine !== false) {
      const ph2 = mod(t * 0.45 + (o.seed || 0), 1.6);
      if (ph2 < 1) {
        const sid = S.uid('bkSh'), sx2 = lerp(-CW, CW, ph2);
        c += S.clipDef(sid, S.rect(x0, y0, CW, CH, 40)) + S.g(S.path(`M${f(sx2 - 40)} ${y0} L${f(sx2 + 30)} ${y0} L${f(sx2 - 90)} ${-y0} L${f(sx2 - 160)} ${-y0} Z`, { fill: '#FFFFFF', opacity: 0.25 }), null, { 'clip-path': `url(#${sid})` });
      }
    }
  }
  g += S.g(c, `scale(${f(sx)} 1)`);
  // pop-in flash
  if (k < 1 && k > 0.4) g += S.rect(x0, y0, CW, CH, 40, { fill: '#FFFFFF', opacity: f(0.8 * (1 - seg(k, 0.4, 1))) });
  const e = pop(k);
  const yy = y + (1 - ease.out(k)) * 160 * s - out * 120 * s;
  return S.g(g, tr(x, yy, s * e * (1 - out * 0.4), rot + (1 - ease.out(k)) * -18 + out * 20), out > 0 ? op(1 - out) : {});
}
// nameplate({ key, name, rarity, perSec, x, y, s, k, out, t, tail }) — the compact in-world card over a creature
// ("CALZINO VOLANTE · EPIC · $300/s"): name on a grape jelly pill, a rarity chip + $/s chip under it, a little tail pointing
// down to (x, y) = the creature's 'card' anchor. Slams in with overshoot + a white flash.
function nameplate(o = {}) {
  const { key = 'scatolino', x = 0, y = 0, s = 1, t = 0, tail = true } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const inf = info(key), R_ = rar(o.rarity || inf.rarity), ps = o.perSec ?? inf.perSec;
  const name = String(o.name || inf.name).toUpperCase();
  const ns = 44, nw = textW(name, ns, 'L') + 60, nh = 66;
  const rbw = textW(R_.name, 26, 'L', 2) + 34, mstr = money(ps) + '/s', mw = textW(mstr, 30, 'L') + 66;
  const secret = !!R_.rainbow, col = rarCol(R_, t);
  let g = '';
  const py = -38 - 22 - nh;
  if (tail) g += S.path(`M-22 ${f(py + nh)} L0 0 L22 ${f(py + nh)} Z`, ol(P.grapeD, 6));
  // name pill
  g += jelly(-nw / 2, py, nw, nh, nh / 2, P.grape, { fill: 'url(#bkPanel)', lip: 8, line: 6, glossH: 16 });
  g += S.rect(-nw / 2 + 7, py + 7, nw - 14, nh - 14, nh / 2 - 7, { fill: 'none', stroke: col, 'stroke-width': 4 });
  g += T(name, 0, py + nh / 2 + ns * 0.3, ns, '#FFFFFF', stroked(8));
  if (k < 1 && k > 0.3) g += S.rect(-nw / 2, py, nw, nh, nh / 2, { fill: '#FFFFFF', opacity: f(0.85 * (1 - seg(k, 0.3, 1))) });
  // chips row hanging off the pill's bottom edge
  const cw = rbw + mw + 8, cy = py + nh + 6;
  g += rarityBadge({ rarity: R_, x: -cw / 2 + rbw / 2, y: cy, t, size: 26 });
  g += moneyChip(cw / 2 - mw / 2 + 4, cy, mstr, { size: 30, t });
  if (secret) g += twinklesSoft([[-nw / 2 + 10, py, 14 * bumpK(mod(t, 1))], [nw / 2 - 6, py + nh, 12 * bumpK(mod(t + 0.5, 1))]], '#FFFFFF');
  const e = pop(k);
  return S.g(g, tr(x, y - out * 50 * s - (1 - e) * 30 * s, s * e * (1 + out * 0.15), (1 - ease.out(k)) * -8), out > 0 ? op(1 - out) : {});
}
// rarityLadder({ k, t, x, y, s, at, hi, keys }) — Common -> Rare -> Epic -> Legendary -> Mythic -> SECRET: six tiles fly in one
// by one (k 0..1 over all six, or `at: [t0..t5]` = absolute times to sync each to a spoken word), chevrons between them; the
// SECRET tile is black with a rainbow rim, a "?" silhouette and a red "0 OWNERS" sticker. hi = index to lift + glow.
function rarityLadder(o = {}) {
  const { t = 0, x = 960, y = 560, s = 1, hi = -1 } = o;
  const keys = o.keys || ['scatolino', 'pancakini', 'calzino', 'frigorifero', 'lampadina', null];
  const k = clamp(o.k ?? 1, 0, 1);
  const TW = 236, TH = 320, gap = 52;
  const total = 5 * (TW + gap) + TW * 1.18;
  let g = '';
  let cx = -total / 2 + TW / 2, prevR = 0;
  const kk = (i) => (o.at ? seg(t, o.at[i] - 0.12, o.at[i] + 0.28) : seg(k * 6.4 - i * 1.0, 0, 1.2));
  RAR_ORDER.forEach((rk, i) => {
    const R_ = RAR[rk], secret = rk === 'secret';
    const tw = secret ? TW * 1.18 : TW, th = secret ? TH * 1.18 : TH;
    if (i > 0) cx += (secret ? (TW + tw) / 2 : TW) + gap;
    const ki = clamp(kk(i), 0, 1);
    if (i > 0 && ki > 0) g += S.g(S.path('M-14 -22 L10 0 L-14 22', ln(14, LINE)) + S.path('M-14 -22 L10 0 L-14 22', ln(7, '#FFFFFF')), tr((prevR + cx - tw / 2) / 2, 0, pop(ki)));
    prevR = cx + tw / 2;
    if (ki <= 0) return;
    let c = '';
    const lift = i === hi ? -24 : 0;
    if (i === hi) c += glowBox(-tw / 2, -th / 2, tw, th, 30, rarCol(R_, t), 1, 3, 12);
    if (secret) {
      const rb = rainbowPaint(t, -tw / 2, tw / 2, 0.45);
      c += rb.def + S.path(raysD(12, 300, t * 22, 0.45), { fill: rainbowAt(t * 0.3), opacity: 0.25 });
      c += jelly(-tw / 2, -th / 2, tw, th, 30, '#1A1030', { fill: '#120C1E', lip: 12, line: 7, glossOp: 0.14 });
      c += S.rect(-tw / 2 + 8, -th / 2 + 8, tw - 16, th - 16, 24, { fill: 'none', stroke: rb.url, 'stroke-width': 9 });
      c += S.path('M-56 40 Q-70 -30 -10 -52 Q50 -70 64 -10 Q74 40 40 56 Z', { fill: '#000', stroke: '#3A2A5A', 'stroke-width': 4 });
      c += chunky('?', 0, 26, 130, rb.url);
      c += T(R_.name, 0, th / 2 - 40, 48, rb.url, stroked(9, { 'letter-spacing': 3 }));
      const stK = o.at ? seg(t, o.at[5] + 0.45, o.at[5] + 0.75) : clamp((k * 6.4 - 6.2) / 0.2, 0, 1);
      if (stK > 0) c += S.g(S.rect(-80, -20, 160, 40, 12, ol(P.red, 5)) + TF('0 OWNERS', 0, 10, 24, '#FFFFFF', stroked(4)), tr(tw / 2 - 30, -th / 2 + 20, pop(stK), 12));
    } else {
      c += jelly(-tw / 2, -th / 2, tw, th, 30, R_.col, { fill: R_.grad, lip: 12, line: 7, stripe: true });
      c += S.rect(-tw / 2 + 16, -th / 2 + 16, tw - 32, th - 96, 18, ol(R_.light, 5));
      c += S.path(raysD(10, 150, t * 20 + i * 9, 0.45), { fill: '#FFFFFF', opacity: 0.35, transform: `translate(0 ${f(-th / 2 + 16 + (th - 96) * 0.6)})` });
      if (keys[i]) c += creatureFit(keys[i], { x: 0, y: th / 2 - 96, w: tw - 60, h: th - 130, t, pose: 'card' });
      c += T(R_.name, 0, th / 2 - 30, R_.name.length > 7 ? 38 : 44, '#FFFFFF', stroked(9, { 'letter-spacing': 2 }));
      c += S.path(Array.from({ length: i + 1 }, (_, j) => star5(-(i * 13) + j * 26, -th / 2 + 2, 11)).join(''), ol(P.lemon, 3.5));
    }
    if (ki < 1 && ki > 0.35) c += S.rect(-tw / 2, -th / 2, tw, th, 30, { fill: '#FFFFFF', opacity: f(0.8 * (1 - seg(ki, 0.35, 1))) });
    const e = pop(ki);
    g += S.g(c, tr(cx, lift + (1 - ease.out(ki)) * 260, e, (1 - ease.out(ki)) * (i % 2 ? 16 : -16)));
  });
  return S.g(g, tr(x, y, s));
}

// ================================================================ NAME CHANT
// syllables('GATTOLINO!') -> ['GAT', 'TO', 'LI', 'NO!'] (Italian-ish rules: vowel runs = one nucleus, gh/ch/gn and C+r/l stay
// together, other clusters split; punctuation rides on the last syllable)
function syllables(word) {
  const m = String(word).match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
  if (!m) return [String(word)];
  const [, pre, core, post] = m;
  const isV = (c) => 'aeiouAEIOU'.includes(c);
  const nuclei = [];
  for (let i = 0; i < core.length;) { if (isV(core[i])) { let j = i; while (j < core.length && isV(core[j])) j++; nuclei.push([i, j]); i = j; } else i++; }
  if (nuclei.length < 2) return [pre + core + post];
  const cuts = [];
  for (let n = 0; n < nuclei.length - 1; n++) {
    const a = nuclei[n][1], b = nuclei[n + 1][0], cl = core.slice(a, b).toLowerCase();
    if (cl.length <= 1 || /^(gh|ch|gn|[bcdfgkpt][rl])$/.test(cl)) cuts.push(a);
    else cuts.push(a + 1);
  }
  const out = [];
  let p = 0;
  for (const c of cuts) { out.push(core.slice(p, c)); p = c; }
  out.push(core.slice(p));
  out[0] = pre + out[0];
  out[out.length - 1] += post;
  return out;
}
// chant({ text | line, rarity, t, t0, t1, words, x, y, s, rot, style, hold, out, fade }) — the dramatic name announcer banner.
// "Scatolino... GATTOLINO!": the first word(s) on a dark ribbon, the payoff word HUGE in the rarity colour on a slanted sash;
// every syllable slams in (2.6× -> 1 with a white ring + shake) on its own beat, the last one detonates (shockwave in the
// rarity colour, sparkle burst, sunburst). Timing: `line: L('03.3')` (word times from the CHANT voice — the best),
// or `words: [L(id).word('Scatolino'), L(id).word('GATTOLINO')]` ({t0, t1} per chant word), or t0..t1 spread by letters.
// It holds `hold` s (1.1) after the last word, then pops away (or drive `out` 0..1 yourself).
// style 'slam' (default) · 'echo' (the fading end: soft fade-ins, echo copies drifting outward, greyed, `fade` 0..1 dims it)
// · 'tiny' (a squeaky little hop-in, for "Spaghettino.", place it with x, y, s).
function chantWords(o) {
  let text = o.text, wt = null;
  const l = o.line;
  if (l) {
    if (!text) text = l.words.map((w) => w[0]).join(' ');
    const tw = text.split(/\s+/).filter(Boolean);
    if (l.words.length === tw.length) wt = l.words.map((w) => ({ t0: w[1], t1: w[2] }));
    else { o = { ...o, t0: o.t0 ?? l.a, t1: o.t1 ?? l.b }; }
  }
  const words = String(text || 'Scatolino... GATTOLINO!').split(/\s+/).filter(Boolean);
  if (!wt && o.words && o.words.length === words.length) wt = o.words.map((w) => (Array.isArray(w) ? { t0: w[0], t1: w[1] } : w));
  if (!wt) {
    const a = o.t0 ?? 0, b = o.t1 ?? a + 1.6, tot = words.reduce((q, w) => q + w.length + 2, 0);
    let c = a; wt = words.map((w) => { const d = ((b - a) * (w.length + 2)) / tot; const r_ = { t0: c, t1: c + d * 0.9 }; c += d; return r_; });
  }
  return { words, wt };
}
function chant(o = {}) {
  const { t = 0, x = 960, y = 330, s = 1, rot = -4, style = 'slam', hold = 1.1 } = o;
  const R_ = rar(o.rarity);
  const { words, wt } = chantWords(o);
  const tStart = wt[0].t0, tEnd = wt[wt.length - 1].t1;
  if (t < tStart - 0.2) return '';
  const outK = o.out !== undefined ? clamp(o.out, 0, 1) : seg(t, tEnd + hold, tEnd + hold + 0.32);
  if (outK >= 1) return '';
  const col = rarCol(R_, t), secret = !!R_.rainbow;
  const tiny = style === 'tiny', echo = style === 'echo';
  const multi = words.length > 1;
  const bigSize = tiny ? 96 : multi ? 190 : 170, smallSize = tiny ? 70 : 112;
  // layout: line A = every word but the last, line B = the payoff word
  const lineA = multi ? words.slice(0, -1) : [], lineB = words[words.length - 1];
  const wA = lineA.length ? textW(lineA.join(' '), smallSize, 'L', 4) : 0, wB = textW(lineB, bigSize, 'L', 6);
  const fitK = Math.min(1, 1720 / Math.max(wA, wB, 1));
  const yA = multi ? -bigSize * 0.62 : 0, yB = multi ? bigSize * 0.42 : bigSize * 0.2;
  // syllable list with positions + times
  const sylls = [];
  const place = (ws, wIdx0, size, yy, big) => {
    const sp = size * 0.28, totalW = ws.reduce((q, w) => q + textW(w, size, 'L', 4), 0) + sp * (ws.length - 1);
    let cx = -totalW / 2;
    ws.forEach((w, wi) => {
      const sy = syllables(w), tm = wt[wIdx0 + wi];
      const letters = sy.reduce((q, z) => q + z.replace(/[^A-Za-z]/g, '').length, 0) || 1;
      let acc = 0;
      sy.forEach((z, zi) => {
        const zw = textW(z, size, 'L', 4);
        const ts = lerp(tm.t0, tm.t1, (acc / letters) * 0.92);
        sylls.push({ z, x: cx + zw / 2, y: yy, size, ts, big, last: big && zi === sy.length - 1 && wi === ws.length - 1, wi: wIdx0 + wi });
        acc += z.replace(/[^A-Za-z]/g, '').length; cx += zw;
      });
      cx += sp;
    });
    return totalW;
  };
  place(lineA, 0, smallSize, yA, false);
  place([lineB], words.length - 1, bigSize, yB, true);
  const last = sylls[sylls.length - 1];
  const boomAge = t - last.ts;
  // shake from slams
  let shx = 0, shy = 0;
  if (!echo) for (const q of sylls) { const a = t - q.ts - 0.1; if (a > 0 && a < (q.last ? 0.45 : 0.2)) { const amp = (q.last ? 22 : q.big ? 10 : 6) * (1 - a / (q.last ? 0.45 : 0.2)); const [a1, b1] = shakeXY(t, amp, q.ts); shx += a1; shy += b1; } }
  let g = '';
  const rb = secret ? rainbowPaint(t, -wB / 2, wB / 2, 0.6) : null;
  if (rb) g += rb.def;
  const payFill = secret ? rb.url : R_.key === 'common' ? 'url(#bkTxtWhite)' : `url(#bkRar_${R_.key})`;
  const firstAge = t - tStart;
  // backdrop: sunburst + glow + sashes
  if (!tiny) {
    const boom = clamp(boomAge / 0.5, 0, 1);
    const rayA = echo ? 0.12 : 0.14 + 0.22 * (boomAge > 0 ? 1 - 0.5 * boom : 0);
    if (firstAge > 0 && o.rays !== false) g += S.path(raysD(18, 980, t * 14, 0.42), { fill: secret ? col : lighter(col, 0.25), opacity: f(rayA * seg(firstAge, 0, 0.3)), transform: `translate(0 ${f(yB * 0.4)})` });
    for (let i = 3; i >= 1; i--) g += S.ellipse(0, yB * 0.4, (wB * 0.5 + 120 * i) * fitK, (bigSize * 0.8 + 50 * i), { fill: col, opacity: f((echo ? 0.05 : 0.1) * seg(firstAge, 0, 0.3)) });
    if (multi && firstAge > -0.05) {
      const ka = pop(seg(t, tStart - 0.08, tStart + 0.22));
      const rw = (wA + 160) / 2;
      g += S.g(S.path(`M${f(-rw - 30)} ${-58} L${f(rw + 40)} ${-66} L${f(rw + 10)} 0 L${f(rw + 44)} ${62} L${f(-rw - 20)} ${66} L${f(-rw + 10)} 0 Z`, ol(echo ? '#2A2440' : '#1B1030', 7)), `translate(0 ${f(yA - smallSize * 0.3)}) scale(${f(ka)} ${f(ka)})`);
    }
    const tb = sylls.find((q) => q.big).ts;
    if (t > tb - 0.08) {
      const kb = pop(seg(t, tb - 0.08, tb + 0.22));
      const bw = (wB + 220) / 2, bh = bigSize * 0.62;
      let sash = S.path(`M${f(-bw - 60)} ${f(-bh)} L${f(bw + 30)} ${f(-bh - 14)} L${f(bw)} ${f(-bh * 0.2)} L${f(bw + 70)} ${f(bh)} L${f(-bw - 20)} ${f(bh + 10)} L${f(-bw + 20)} ${f(bh * 0.1)} Z`, ol(echo ? '#3A3450' : secret ? '#151018' : R_.dark, 8));
      if (!echo) sash += S.path(`M${f(-bw - 30)} ${f(-bh + 18)} L${f(bw + 10)} ${f(-bh + 4)}`, ln(8, '#FFFFFF', 0.3));
      if (!echo && !secret) sash += S.path(`M${f(-bw - 60)} ${f(-bh)} L${f(bw + 30)} ${f(-bh - 14)} L${f(bw)} ${f(-bh * 0.2)} L${f(bw + 70)} ${f(bh)} L${f(-bw - 20)} ${f(bh + 10)} L${f(-bw + 20)} ${f(bh * 0.1)} Z`, { fill: 'url(#bkStripe)' });
      g += S.g(sash, `translate(0 ${f(yB - bigSize * 0.33)}) scale(${f(kb * fitK)} ${f(kb)})`, echo ? { opacity: 0.55 } : {});
    }
  }
  // letters
  let L_ = '';
  for (const q of sylls) {
    const age = t - q.ts;
    if (age < 0) continue;
    const fill = q.big ? payFill : 'url(#bkTxtWhite)';
    if (echo) {
      const a = seg(age, 0, 0.35), fade = clamp(o.fade || 0, 0, 1);
      const dx = q.x * fitK * (1 + 0.04 * seg(age, 0, 3));
      for (let e = 3; e >= 1; e--) { const ph = mod(t * 0.7 + e * 0.33, 1); L_ += S.g(T(q.z, 0, 0, q.size, q.big ? col : '#FFFFFF', { 'letter-spacing': 4 }), tr(dx, q.y, fitK * (1 + ph * 0.5)), op(a * (1 - ph) * 0.18 * (1 - fade))); }
      L_ += S.g(chunky(q.z, 0, 0, q.size, q.big ? (secret ? payFill : mix(col === LINE ? '#888888' : col, '#D8D2F2', 0.45)) : '#E8E4F4', { ls: 4, drop: q.size * 0.05 }), tr(dx, q.y + (1 - a) * 20, fitK), op(a * (1 - fade * 0.85)));
      continue;
    }
    if (tiny) {
      const hop = age < 0.4 ? -Math.abs(Math.sin(age / 0.4 * Math.PI)) * 40 * (1 - age / 0.4) : Math.sin(t * 9 + q.x) * 3;
      L_ += S.g(chunky(q.z, 0, 0, q.size, fill, { ls: 4 }), tr(q.x * fitK, q.y + hop, fitK * pop(age / 0.25), Math.sin(t * 7 + q.x) * 5));
      continue;
    }
    const u = clamp(age / 0.18, 0, 1);
    const sc = lerp(2.6, 1, ease.outBack(u)) * (1 + 0.06 * wob(seg(age, 0.18, 0.7)));
    const yo = (1 - ease.out(u)) * -30;
    const opv = seg(age, 0, 0.06);
    L_ += S.g(chunky(q.z, 0, 0, q.size, fill, { ls: 4, drop: q.size * 0.08, sw: q.size * 0.16 }), tr(q.x * fitK, q.y + yo, fitK * sc), op(opv));
    if (age < 0.3) { const v = age / 0.3; L_ += S.circle(q.x * fitK, q.y - q.size * 0.34, q.size * (0.4 + 0.5 * ease.out(v)), { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(10 * (1 - v)), opacity: f(1 - v) }); }
  }
  g += L_;
  // payoff detonation
  if (!echo && !tiny && boomAge > 0) {
    const v = clamp(boomAge / 0.6, 0, 1);
    if (v < 1) {
      g += S.ellipse(0, yB - bigSize * 0.3, (wB * 0.55 + 300 * ease.out(v)) * fitK, bigSize * 0.6 + 200 * ease.out(v), { fill: 'none', stroke: col, 'stroke-width': f(26 * (1 - v)), opacity: f(1 - v) });
      g += S.ellipse(0, yB - bigSize * 0.3, (wB * 0.45 + 200 * ease.out(v)) * fitK, bigSize * 0.5 + 130 * ease.out(v), { fill: 'none', stroke: '#FFFFFF', 'stroke-width': f(14 * (1 - v)), opacity: f(1 - v) });
    }
  }
  if (!echo && boomAge > 0) {
    const sp = [];
    const n = tiny ? 5 : 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4, ph = mod(t * 0.9 + hash(i * 3.7), 1.5);
      const rr = (tiny ? 0.6 : 1) * (wB * 0.5 * fitK + 40 + 40 * hash(i)), b = bumpK(ph);
      if (b > 0) sp.push([Math.cos(a) * rr, yB - bigSize * 0.3 + Math.sin(a) * (tiny ? 70 : bigSize * 0.75), (tiny ? 12 : 22) * b, t * 90]);
    }
    if (boomAge < 0.7) { const v = boomAge / 0.7; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; sp.push([Math.cos(a) * (wB * 0.3 + 380 * ease.out(v)) * fitK, yB - bigSize * 0.3 + Math.sin(a) * (120 + 220 * ease.out(v)), (tiny ? 14 : 30) * bumpK(v), v * 200]); } }
    g += twinkles(sp, secret ? rainbowAt(t * 0.5) : '#FFF6CC', 3);
  }
  const fadeAll = echo ? 1 - clamp(o.fade || 0, 0, 1) * 0.5 : 1;
  const sc = s * (1 + outK * 0.18);
  return S.g(g, `translate(${f(x + shx * s)} ${f(y + shy * s)}) rotate(${f(rot)}) scale(${f(sc)})`, op(fadeAll * (1 - outK)));
}

// ================================================================ THE CONVEYOR BELT
// geometry: a path of points [{x, y, w?}] (or [x, y, w?]) with rounded corners -> { d, pts, cum, len, varW }
const _geo = new Map();
function beltGeom(path, radius = 90) {
  const key = radius + ':' + path.map((p) => (Array.isArray(p) ? p.join(',') : `${p.x},${p.y},${p.w ?? ''}`)).join(';');
  const hit = _geo.get(key);
  if (hit) return hit;
  const P_ = path.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1], w: p[2] } : p));
  const varW = P_.some((p) => p.w !== undefined);
  const wOf = (p) => p.w ?? 1;
  const pts = [[P_[0].x, P_[0].y, wOf(P_[0])]];
  let d = `M${f(P_[0].x)} ${f(P_[0].y)}`;
  for (let i = 1; i < P_.length; i++) {
    const p = P_[i];
    if (i < P_.length - 1) {
      const a = P_[i - 1], b = P_[i + 1];
      const l1 = Math.hypot(p.x - a.x, p.y - a.y) || 1, l2 = Math.hypot(b.x - p.x, b.y - p.y) || 1;
      const r = Math.min(radius, l1 / 2, l2 / 2);
      const A = [p.x - ((p.x - a.x) / l1) * r, p.y - ((p.y - a.y) / l1) * r, lerp(wOf(a), wOf(p), 1 - r / l1)];
      const Bp = [p.x + ((b.x - p.x) / l2) * r, p.y + ((b.y - p.y) / l2) * r, lerp(wOf(p), wOf(b), r / l2)];
      d += ` L${f(A[0])} ${f(A[1])} Q${f(p.x)} ${f(p.y)} ${f(Bp[0])} ${f(Bp[1])}`;
      pts.push(A);
      for (let j = 1; j <= 8; j++) { const u = j / 8; pts.push([(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * p.x + u * u * Bp[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * p.y + u * u * Bp[1], lerp(A[2], Bp[2], u)]); }
    } else { d += ` L${f(p.x)} ${f(p.y)}`; pts.push([p.x, p.y, wOf(p)]); }
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const geo = { d, pts, cum, len: cum[cum.length - 1] || 1, varW };
  if (_geo.size > 200) _geo.clear();
  _geo.set(key, geo);
  return geo;
}
// beltPoint(geoOrPath, u) -> { x, y, ang (rad), w } at arc-length fraction u (0 = start, 1 = end; clamped)
function beltPoint(geo, u) {
  if (Array.isArray(geo)) geo = beltGeom(geo);
  const L = clamp(u, 0, 1) * geo.len, c = geo.cum;
  let lo = 0, hi = c.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= L) lo = m; else hi = m; }
  const a = geo.pts[lo], b = geo.pts[hi], v = (L - c[lo]) / Math.max(1e-6, c[hi] - c[lo]);
  return { x: lerp(a[0], b[0], v), y: lerp(a[1], b[1], v), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), w: lerp(a[2], b[2], v) };
}
const beltLength = (path, radius) => beltGeom(path, radius).len;
// u of an item that entered the belt (u0) at time t0, riding at speed px/s
const beltU = (geo, t, t0, speed = 160, u0 = 0) => u0 + ((t - t0) * speed) / (Array.isArray(geo) ? beltGeom(geo).len : geo.len);
// the first fraction k of a geometry as a new point list (for a belt that is still extruding)
function beltPart(geo, k) {
  const L = clamp(k, 0, 1) * geo.len, out = [];
  for (let i = 0; i < geo.pts.length; i++) {
    if (geo.cum[i] <= L) out.push(geo.pts[i]);
    else { const a = geo.pts[i - 1], v = (L - geo.cum[i - 1]) / Math.max(1e-6, geo.cum[i] - geo.cum[i - 1]); out.push([lerp(a[0], geo.pts[i][0], v), lerp(a[1], geo.pts[i][1], v), lerp(a[2], geo.pts[i][2], v)]); break; }
  }
  return out;
}
const polyD = (pts) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');
// belt mode colours
const BELT_MODE = {
  normal: { rail: '#FF5FA8', railD: '#B8306E', side: '#3A2468', lights: ['#7CF7FF', '#FFFFFF'], glow: '#7CF7FF', slat: '#4A3E66', top: '#2A2238' },
  lucky: { rail: '#FF5FA8', railD: '#B8306E', side: '#3A2468', lights: RAINBOW, glow: null, slat: '#4E4270', top: '#2C2440' },
  secret: { rail: '#3A0E1A', railD: '#1A060C', side: '#22080F', lights: ['#FF1E3C', '#2A0008', '#FF6A7A', '#2A0008'], glow: '#FF1E3C', slat: '#4A1A26', top: '#1E0E14' },
  off: { rail: '#8A6A9A', railD: '#5A4A6A', side: '#2E2440', lights: ['#5A5070', '#5A5070'], glow: null, slat: '#3E3650', top: '#262030' },
};
// belt({ path, t, speed, width, depth, mode, glow, reverse, rush, items, legs, radius, s, cap, k, lightSpeed })
// A glowing candy conveyor along ANY path (screen px): ink-outlined pink rails with chasing edge lights, a dark rubber top with
// moving slats + direction dashes, a front side with turning rollers, an optional glow halo.
//   path    [{x, y, w?}, ...] — corners are rounded (radius). Per-point w (scale factor) = perspective: the belt narrows into the
//           distance (it is then drawn in chunks), items shrink with it.
//   speed   px/s the surface moves (slats, dashes); reverse: true runs it backwards (REBIRTH); rush 0..1 = white speed streaks
//   mode    'normal' (cyan chase lights) | 'lucky' (rainbow lights + rainbow halo) | 'secret' (red/black alarm, red halo, shudder)
//           | 'off' (dead belt); glow 0..1 halo strength (default 1 for lucky/secret, 0.5 normal)
//   items   [{ key, u, s, pose, flip, svg, lift }] — riders at arc fraction u (0..1); key -> BR.draw with feet on the belt top,
//           s = actor scale (default 0.5 × the local width factor); svg = your own drawing (feet at 0,0) instead of a creature
//   legs    px from the belt down to the floor: support posts every ~240 px (table / room belts)
//   k       0..1 draws only the first part of the path (extruding)
function belt(o = {}) {
  const { t = 0, width = 90, s = 1, radius = 90, rush = 0 } = o;
  const mode = BELT_MODE[o.mode] ? o.mode : 'normal';
  const M = BELT_MODE[mode];
  const dir = o.reverse ? -1 : 1;
  const speed = (o.speed ?? 150) * dir;
  let geo = o.geo || beltGeom(o.path || [{ x: 100, y: 700 }, { x: 1820, y: 700 }], radius);
  let pts = geo.pts;
  if (o.k !== undefined && o.k < 1) { if (o.k <= 0.001) return ''; pts = beltPart(geo, o.k); }
  const Wb = width * s, D = (o.depth ?? 0.28) * Wb;
  const glowK = o.glow ?? (mode === 'normal' ? 0.5 : mode === 'off' ? 0 : 1);
  // chunking for perspective
  const chunks = [];
  if (geo.varW) {
    let cur = [pts[0]], acc = 0;
    for (let i = 1; i < pts.length; i++) {
      cur.push(pts[i]); acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc > 44 * s || i === pts.length - 1) { const wv = cur.reduce((q, p) => q + p[2], 0) / cur.length; chunks.push({ d: polyD(cur), w: wv }); cur = [pts[i]]; acc = 0; }
    }
  } else chunks.push({ d: o.k !== undefined && o.k < 1 ? polyD(pts) : geo.d, w: 1 });
  const lay = (fn) => chunks.map((c) => fn(c.d, c.w)).join('');
  // translucent layers: one path at the mean width (no double alpha where chunks overlap)
  const meanW = geo.varW ? pts.reduce((q, p) => q + p[2], 0) / pts.length : 1, oneD = chunks.length > 1 ? polyD(pts) : chunks[0].d;
  const lay1 = (fn) => fn(oneD, meanW);
  const sh = mode === 'secret' ? shakeXY(t, 2.5 * glowK, 1) : [0, 0];
  let g = '';
  // halo
  if (glowK > 0) {
    const gc = mode === 'lucky' ? rainbowAt(t * 0.25) : M.glow;
    if (gc) g += lay1((d, w) => S.path(d, ln(Wb * w + 96 * s * w, gc, 0.1 * glowK)) + S.path(d, ln(Wb * w + 46 * s * w, gc, 0.16 * glowK)));
  }
  // floor shadow + legs
  g += lay1((d, w) => S.path(d, { ...ln(Wb * w + 26 * s * w, '#000', 0.22), transform: `translate(${f(8 * s)} ${f(D * w + 16 * s * w)})` }));
  if (o.legs) {
    const step = 240 * s, n = Math.floor(geo.len * (o.k ?? 1) / step);
    let lg_ = '';
    for (let i = 0; i <= n; i++) {
      const p = beltPoint(geo, (i * step + step * 0.5) / geo.len);
      if ((i * step + step * 0.5) / geo.len > (o.k ?? 1)) break;
      const lw = 18 * s * p.w, top = p.y + D * p.w * 0.6, bot = p.y + o.legs * p.w;
      lg_ += S.rect(p.x - lw / 2, top, lw, Math.max(4, bot - top), 4, ol('#5A4A7A', 5 * s)) + S.rect(p.x - lw * 1.3, bot - 8 * s, lw * 2.6, 12 * s, 5, ol('#3A2A56', 4 * s));
    }
    g += lg_;
  }
  // front side (thickness) + rollers
  g += lay((d, w) => S.path(d, { ...ln(Wb * w + 16 * s * w + 12 * s, LINE), transform: `translate(0 ${f(D * w)})` }));
  g += lay((d, w) => S.path(d, { ...ln(Wb * w + 16 * s * w, M.side), transform: `translate(0 ${f(D * w)})` }));
  g += lay((d, w) => S.path(d, { ...ln(D * w * 0.62, '#8A7AB0'), 'stroke-dasharray': `0 ${f(34 * s * w)}`, 'stroke-dashoffset': f(-speed * t * 0.5), transform: `translate(0 ${f(Wb * w / 2 + D * w * 0.5)})` }));
  // rails
  g += lay((d, w) => S.path(d, ln(Wb * w + 16 * s * w + 12 * s, LINE)));
  g += lay((d, w) => S.path(d, ln(Wb * w + 16 * s * w, M.rail)));
  // chasing edge lights
  const lc = M.lights, nl = lc.length, dl = 16 * s;
  const lightOff = (o.lightSpeed ?? (mode === 'lucky' ? 260 : mode === 'secret' ? 0 : 90)) * t * dir;
  const blink = mode === 'secret' ? (mod(t * 3, 1) < 0.5 ? 1 : 0.35) : 1;
  lc.forEach((c, i) => { g += lay((d, w) => S.path(d, { ...ln(Wb * w + 4 * s * w, c), 'stroke-linecap': 'butt', 'stroke-dasharray': `${f(dl * w)} ${f(dl * w * (nl - 1))}`, 'stroke-dashoffset': f((-lightOff - i * dl) * w), ...(blink < 1 ? { opacity: f(blink) } : {}) })); });
  // top surface, slats, direction dashes
  g += lay((d, w) => S.path(d, ln(Wb * w - 6 * s * w, LINE)));
  g += lay((d, w) => S.path(d, ln(Wb * w - 10 * s * w, M.top)));
  g += lay((d, w) => S.path(d, { ...ln(Wb * w - 18 * s * w, M.slat), 'stroke-linecap': 'butt', 'stroke-dasharray': `${f(7 * s * w)} ${f(19 * s * w)}`, 'stroke-dashoffset': f(-speed * t * w) }));
  g += lay((d, w) => S.path(d, { ...ln(5 * s * w, mode === 'secret' ? '#7A2A3A' : mix(M.top, '#FFFFFF', 0.3)), 'stroke-dasharray': `${f(26 * s * w)} ${f(40 * s * w)}`, 'stroke-dashoffset': f(-speed * t * w) }));
  if (rush > 0) g += lay1((d, w) => [[-0.28, 1, 4], [0.05, 1.4, 5], [0.3, 0.8, 6]].map(([off, sp, wdt], i) => S.path(d, { ...ln(wdt * s * w, '#FFFFFF', 0.85 * rush), 'stroke-dasharray': `${f((90 + 40 * i) * s * w)} ${f((220 + 70 * i) * s * w)}`, 'stroke-dashoffset': f(-speed * t * 3.5 * sp - i * 77), transform: `translate(0 ${f(off * Wb * w)})` })).join('') + S.path(d, { ...ln(Wb * w + 50 * s * w, '#FFFFFF', 0.12 * rush), 'stroke-dasharray': `${f(40 * s * w)} ${f(260 * s * w)}`, 'stroke-dashoffset': f(-speed * t * 6) }));
  // riders
  if (o.items) {
    const kmax = o.k ?? 1;
    for (const it of o.items) {
      if (it.u === undefined || it.u < 0 || it.u > Math.min(1, kmax)) continue;
      const p = beltPoint(geo, it.u);
      const lift = (it.lift ?? 0) * s * p.w + Wb * p.w * 0.08;
      const bob = Math.abs(Math.sin(t * 6 + it.u * 40)) * 3 * s * p.w;
      if (it.svg) g += S.g(typeof it.svg === 'function' ? it.svg(p) : it.svg, tr(p.x, p.y - lift - bob, (it.s ?? 1) * p.w));
      else if (it.key) g += creature(it.key, { x: p.x, y: p.y - lift - bob, s: (it.s ?? 0.5) * p.w, t, pose: it.pose || 'belt', flip: it.flip });
    }
  }
  return sh[0] || sh[1] ? S.g(g, `translate(${f(sh[0])} ${f(sh[1])})`) : g;
}
// beltFromScreen({ screenRect: {x, y, w, h}, exit: {x, y}, path, t, k, glass, width, mode, ...belt opts })
// The game's belt pushing out THROUGH the monitor glass like water: concentric ripples spread over the screen around the
// breach, a glowing rim where the belt pierces the glass, glass-pixel droplets splash out while it extrudes (k 0..1 = how
// much of `path` exists), then the belt runs along `path` (first point = the exit, default bottom-centre of the screen).
// Pass rig/extras pcAnchors(): screenRect = anchors.screen, exit = anchors.beltExit. glass 0..1 scales the water effect.
function beltFromScreen(o = {}) {
  const { t = 0, width = 70, s = 1, mode = 'lucky' } = o;
  const sr = o.screenRect || { x: 630, y: 200, w: 660, h: 372 };
  const ex = o.exit || { x: sr.x + sr.w / 2, y: sr.y + sr.h * 0.72 };
  const k = clamp(o.k ?? 1, 0, 1), glass = clamp(o.glass ?? 1, 0, 1);
  const path = o.path || [{ x: ex.x, y: ex.y }, { x: ex.x, y: sr.y + sr.h + 90 }, { x: ex.x + 600, y: sr.y + sr.h + 140 }];
  const P0 = Array.isArray(path[0]) ? { x: path[0][0], y: path[0][1] } : path[0];
  const fullPath = (Math.hypot(P0.x - ex.x, P0.y - ex.y) > 2 ? [{ x: ex.x, y: ex.y }, ...path] : path.slice()).map((p, i) => (i === 0 ? { x: ex.x, y: ex.y + width * s * 0.18 } : p));
  const geo = beltGeom(fullPath, o.radius ?? 70);
  const Wb = width * s;
  const col = mode === 'secret' ? '#FF2E4D' : mode === 'lucky' ? rainbowAt(t * 0.3) : '#7CF7FF';
  let g = '';
  // ripples on the glass (clipped to the screen)
  if (glass > 0 && k > 0) {
    const cid = S.uid('bkGl');
    let rp = S.ellipse(ex.x, ex.y, Wb * 2.2, Wb * 1.1, { fill: col, opacity: f(0.22 * glass) });
    const push = 1 + 1.5 * (1 - seg(k, 0, 0.5));   // ripples run harder while it is pushing through
    for (let i = 0; i < 5; i++) {
      const ph = mod(t * 0.9 * push + i / 5, 1), rr = Wb * 0.8 + ph * Math.max(sr.w, sr.h) * 0.9;
      rp += S.ellipse(ex.x, ex.y, rr, rr * 0.55, { fill: 'none', stroke: i % 2 ? '#FFFFFF' : col, 'stroke-width': f((14 - 10 * ph) * s), opacity: f((1 - ph) * 0.7 * glass) });
    }
    // stretched pixels pulled toward the breach
    for (let i = 0; i < 14; i++) {
      const a = hash(i * 3.3) * Math.PI * 2, ph = mod(t * 0.6 + hash(i * 1.7), 1), r0 = (1 - ph) * Math.max(sr.w, sr.h) * 0.5 + Wb;
      rp += S.rect(ex.x + Math.cos(a) * r0 - 5 * s, ex.y + Math.sin(a) * r0 * 0.6 - 5 * s, 10 * s * (1 + ph), 10 * s, 1, { fill: i % 3 ? '#FFFFFF' : col, opacity: f(0.6 * ph * glass), transform: `rotate(${f(a * 57.3)} ${f(ex.x + Math.cos(a) * r0)} ${f(ex.y + Math.sin(a) * r0 * 0.6)})` });
    }
    g += S.clipDef(cid, S.rect(sr.x, sr.y, sr.w, sr.h, 8)) + S.g(rp, null, { 'clip-path': `url(#${cid})` });
  }
  // the breach rim behind the belt
  g += S.ellipse(ex.x, ex.y, Wb * 1.05, Wb * 0.42, { fill: '#0A0618', stroke: col, 'stroke-width': f(8 * s) });
  g += belt({ ...o, geo, s, width, mode, k, t });
  // the dark mouth the belt slides out of
  g += S.ellipse(ex.x, ex.y + Wb * 0.02, Wb * 0.92, Wb * 0.36, { fill: '#0A0618', opacity: 0.88 }) + S.ellipse(ex.x, ex.y + Wb * 0.1, Wb * 0.7, Wb * 0.2, { fill: col, opacity: 0.25 });
  // the glass meniscus hugging the belt where it pierces the screen
  const bulge = 1 + 0.06 * Math.sin(t * 7);
  g += S.path(`M${f(ex.x - Wb * 1.1 * bulge)} ${f(ex.y)} Q${f(ex.x)} ${f(ex.y + Wb * 0.62 * bulge)} ${f(ex.x + Wb * 1.1 * bulge)} ${f(ex.y)}`, ln(10 * s, col, 0.75));
  g += S.path(`M${f(ex.x - Wb * 0.9)} ${f(ex.y + 4 * s)} Q${f(ex.x)} ${f(ex.y + Wb * 0.5)} ${f(ex.x + Wb * 0.9)} ${f(ex.y + 4 * s)}`, ln(4 * s, '#FFFFFF', 0.9));
  // the glass bulging out like a water drop before / while it breaks through (k 0 .. .3)
  const bl = bumpK(seg(k, 0, 0.32)) * glass;
  if (bl > 0.01) {
    g += S.ellipse(ex.x, ex.y + Wb * 0.25 * bl, Wb * (0.9 + 0.9 * bl), Wb * (0.5 + 0.7 * bl), { fill: '#BFF4FF', opacity: f(0.32 * bl), stroke: '#FFFFFF', 'stroke-width': f(5 * s), 'stroke-opacity': f(0.8 * bl) });
    g += S.path(`M${f(ex.x - Wb * 0.7 * (1 + bl))} ${f(ex.y - Wb * 0.1)} Q${f(ex.x - Wb * 0.5)} ${f(ex.y - Wb * (0.45 + 0.6 * bl))} ${f(ex.x + Wb * 0.1)} ${f(ex.y - Wb * (0.42 + 0.6 * bl))}`, ln(8 * s, '#FFFFFF', 0.85 * bl));
  }
  // splash while extruding
  if (k > 0 && k < 1 && glass > 0) {
    let sp = '';
    for (let i = 0; i < 12; i++) {
      const ph = mod(t * 1.6 + hash(i * 2.9), 1), a = -Math.PI / 2 + (hash(i * 5.1) - 0.5) * 2.6, v = (90 + 160 * hash(i * 7.3)) * s;
      const px = ex.x + Math.cos(a) * v * ph * 2, py = ex.y + Math.sin(a) * v * ph * 2 + 300 * s * ph * ph;
      sp += S.rect(px - 6 * s, py - 6 * s, 12 * s, 12 * s, 2, { fill: i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? col : '#9FE8FF', stroke: LINE, 'stroke-width': f(2.5 * s), opacity: f((1 - ph) * glass), transform: `rotate(${f(ph * 300 + i * 40)} ${f(px)} ${f(py)})` });
    }
    g += sp;
  }
  return g;
}

// ================================================================ BASE MECHANICS
const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');
// "0:60" style timer text (the game shows seconds up to 60 as 0:SS; longer as M:SS)
const timerText = (sec) => { const c = Math.max(0, Math.ceil(sec - 1e-6)); return c <= 60 ? `0:${pad2(c)}` : `${Math.floor(c / 60)}:${pad2(c % 60)}`; };
// padlock icon (centre 0,0, ~70 px tall at s 1); open 0..1 lifts + swings the shackle
function padlock(x, y, s = 1, open = 0, col = P.gold) {
  const o_ = clamp(open, 0, 1);
  let g = S.g(S.path('M-18 0 V-22 Q-18 -44 0 -44 Q18 -44 18 -22 V0', ln(11)) + S.path('M-18 0 V-22 Q-18 -44 0 -44 Q18 -44 18 -22 V0', ln(6, '#C9CED8')), `translate(${f(18 * o_)} ${f(-14 * ease.out(o_))}) rotate(${f(-30 * ease.outBack(o_))} 18 0)`);
  g += S.rect(-28, -10, 56, 44, 10, ol(col, 6)) + S.rect(-22, -4, 16, 32, 6, { fill: '#FFFFFF', opacity: 0.3 }) + S.circle(0, 8, 6, { fill: LINE }) + S.rect(-2.5, 8, 5, 12, 2, { fill: LINE });
  return S.g(g, tr(x, y, s));
}
// lockTimer({ x, y, value, state: 'locked'|'open', k, t, s, max, change, label }) — the game's base lock sign over a door:
// padlock inside a countdown ring + "LOCKED" / time "0:60" on a mint jelly plaque; the last 5 s turn red, pulse and shake;
// state 'open' = red plaque, "OPEN!" blinking, shackle popped, hazard trim. change 0..1 (just after a state switch) = flash + pop.
function lockTimer(o = {}) {
  const { x = 960, y = 200, value = 60, t = 0, s = 1, max = 60 } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const open = o.state === 'open';
  const urgent = !open && value <= 5.0001;
  const ch = clamp(o.change ?? 1, 0, 1);
  const col = open ? P.red : urgent ? '#FF7A2E' : P.mint;
  const w = 430, h = 130;
  let g = '';
  if (open) g += S.rect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, h / 2 + 14, { fill: P.red, opacity: f(0.25 + 0.2 * (mod(t * 3, 1) < 0.5 ? 1 : 0)) });
  g += jelly(-w / 2, -h / 2, w, h, h / 2, col, { lip: 12, stripe: open });
  if (open) g += S.rect(-w / 2 + 10, h / 2 - 22, w - 20, 14, 7, { fill: 'url(#bkHazardY)', stroke: LINE, 'stroke-width': 3 });
  // ring + lock
  const rx = -w / 2 + h / 2 + 4, rr = 48;
  g += S.circle(rx, 0, rr + 10, ol('#1B1030', 6));
  const frac = open ? 0 : clamp(value / max, 0, 1);
  if (frac > 0) {
    const a1 = -Math.PI / 2 + frac * Math.PI * 2, large = frac > 0.5 ? 1 : 0;
    g += frac >= 0.999 ? S.circle(rx, 0, rr, ln(12, urgent ? P.red : P.lime)) : S.path(`M${f(rx)} ${f(-rr)} A${rr} ${rr} 0 ${large} 1 ${f(rx + Math.cos(a1) * rr)} ${f(Math.sin(a1) * rr)}`, ln(12, urgent ? P.red : P.lime));
  }
  g += padlock(rx, 4, 0.82, open ? pop(ch) : 0, open ? '#C9CED8' : P.gold);
  // text
  const cx = (rx + rr + 20 + w / 2 - 18) / 2;
  if (open) {
    const on = mod(t * 3, 1) < 0.62;
    g += chunky('OPEN!', cx, 30, 78, on ? '#FFFFFF' : P.lemon);
  } else {
    g += TF(o.label || 'LOCKED', cx, -20, 28, '#FFFFFF', stroked(6, { 'letter-spacing': 4 }));
    const pul = urgent ? 1 + 0.12 * Math.max(0, Math.sin((value % 1) * Math.PI * 2 + Math.PI / 2)) : 1;
    g += S.g(chunky(timerText(value), 0, 0, 72, urgent ? '#FFE14D' : '#FFFFFF'), tr(cx, 44, pul));
  }
  const [sx, sy] = urgent || (open && ch < 1) ? shakeXY(t, urgent ? 3 : 10 * (1 - ch)) : [0, 0];
  if (ch < 0.5) g += S.rect(-w / 2, -h / 2, w, h, h / 2, { fill: '#FFFFFF', opacity: f(0.8 * (1 - ch * 2)) });
  return S.g(g, tr(x + sx, y + sy, s * pop(k) * (ch < 1 ? 1 + 0.1 * wob(ch) : 1)));
}
// stolenBanner({ k, out, t, what, by, x, y, s }) — "STOLEN!": a red hazard-trimmed banner slams in with sirens spinning on both
// sides, the creature's icon in a ring and "<NAME> was stolen!" (what = creature key or any text), "by xX_Chase_Xx" tag
function stolenBanner(o = {}) {
  const { x = 960, y = 260, t = 0, s = 1, by = 'xX_Chase_Xx' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const what = o.what || 'pancakini';
  const isKey = !!(INFO[what] || (BRmod() && (BRmod().ALL || {})[what]));
  const nm = isKey ? info(what).name.toUpperCase() : String(what).toUpperCase();
  const w = 1080, h = 190;
  let g = '';
  // sirens
  for (const sd of [-1, 1]) {
    const sx = sd * (w / 2 + 70);
    const a = t * 6 * sd;
    g += S.g(S.path(`M0 0 L${f(Math.cos(a) * 340)} ${f(Math.sin(a) * 340 - 60)} L${f(Math.cos(a) * 340)} ${f(Math.sin(a) * 340 + 60)} Z M0 0 L${f(-Math.cos(a) * 340)} ${f(-Math.sin(a) * 340 - 60)} L${f(-Math.cos(a) * 340)} ${f(-Math.sin(a) * 340 + 60)} Z`, { fill: '#FF2E4D', opacity: 0.22 }), `translate(${sx} 0)`);
    g += S.path(`M${sx - 44} 40 L${sx + 44} 40 L${sx + 36} -20 Q${sx} -70 ${sx - 36} -20 Z`, ol(mod(t * 4, 1) < 0.5 ? '#FF2E4D' : '#FF8A9A', 6)) + S.rect(sx - 54, 36, 108, 26, 8, ol('#3A2A4A', 5)) + S.path(`M${sx - 14} -22 Q${sx - 10} -40 ${sx + 4} -44`, ln(6, '#FFFFFF', 0.7));
  }
  g += jelly(-w / 2, -h / 2, w, h, 44, P.red, { lip: 16, line: 8 });
  g += S.rect(-w / 2 + 12, -h / 2 + 12, w - 24, 20, 8, { fill: 'url(#bkHazard)' }) + S.rect(-w / 2 + 12, h / 2 - 32, w - 24, 20, 8, { fill: 'url(#bkHazard)' });
  // icon ring
  const ix = -w / 2 + 120;
  g += S.circle(ix, 0, 92, ol('#FFFFFF', 7)) + S.circle(ix, 0, 80, { fill: '#FFE3E8' });
  if (isKey) g += creatureFit(what, { x: ix, y: 56, w: 130, h: 120, t, pose: 'scared' });
  const k2 = seg(k, 0.25, 0.75);
  g += S.g(chunky('STOLEN!', 0, 0, 120, '#FFFFFF'), tr(70, 4, pop(k2 * 1.0) * (1 + 0.04 * Math.sin(t * 10)), -3));
  const sub = fitText(`${nm} was stolen!`, 700, 34, 'F', 0.6);
  g += TF(sub.text, 70, 58, sub.size, P.lemon, stroked(7));
  g += S.g(S.rect(-130, -22, 260, 44, 16, ol('#1B1030', 5)) + TF('by ' + by, 0, 9, 26, '#FF8A9A'), tr(w / 2 - 150, -h / 2 - 8, 1, 4));
  const [sx, sy] = shakeXY(t, k < 1 ? 16 * (1 - k) : 0);
  const e = k < 1 ? lerp(2.2, 1, ease.outBack(k)) : 1;
  return S.g(g, tr(x + sx, y + sy - out * 60, s * e * (1 - out * 0.2), -2), op((k < 1 ? seg(k, 0, 0.2) : 1) * (1 - out)));
}
// baseAlarm({ t, k, beams }) — full-frame red alarm light: pulsing red frame edges + two siren beams sweeping from the top
// corners (screen space, draw last). k = intensity
function baseAlarm(o = {}) {
  const { t = 0, beams = true } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const pul = 0.55 + 0.45 * Math.sin(t * 9);
  const e = 210;
  let g = S.rect(0, 0, e, H, 0, { fill: 'url(#bkEdgeL)', opacity: f(pul * k) }) + S.rect(W - e, 0, e, H, 0, { fill: 'url(#bkEdgeR)', opacity: f(pul * k) });
  g += S.rect(0, 0, W, e * 0.8, 0, { fill: 'url(#bkEdgeT)', opacity: f(pul * k * 0.8) }) + S.rect(0, H - e * 0.8, W, e * 0.8, 0, { fill: 'url(#bkEdgeB)', opacity: f(pul * k * 0.8) });
  g += S.rect(0, 0, W, H, 0, { fill: '#FF1E3C', opacity: f(0.07 * pul * k) });
  if (beams) for (const [cx, sd] of [[90, 1], [W - 90, -1]]) {
    const a = (Math.PI / 2) + Math.sin(t * 2.4 + (sd > 0 ? 0 : 1.5)) * 0.9;
    const L_ = 1500;
    g += S.path(`M${cx} 40 L${f(cx + Math.cos(a - 0.16) * L_)} ${f(40 + Math.sin(a - 0.16) * L_)} L${f(cx + Math.cos(a + 0.16) * L_)} ${f(40 + Math.sin(a + 0.16) * L_)} Z`, { fill: '#FF2E4D', opacity: f(0.18 * k) });
    g += S.path(`M${cx - 40} 60 L${cx + 40} 60 L${cx + 32} 10 Q${cx} -30 ${cx - 32} 10 Z`, ol(mod(t * 4, 1) < 0.5 ? '#FF2E4D' : '#FF9AA6', 6)) + S.rect(cx - 50, 56, 100, 22, 8, ol('#3A2A4A', 5));
  }
  return g;
}
// laserGrid({ rect: [x, y, w, h], t, on, col, n, trip, move, emitters }) — security lasers across a doorway / hallway: emitter
// boxes on both walls, crossing + level beams (soft glow, coloured core, white centre), shimmer. on 0..1 = beams shoot across
// from the left emitters; trip 0..1 = they flash white + thicken (someone touched one — pair with baseAlarm); move = beams
// slowly sweep up/down. col default red; pass '#3DFF7A' for the night-vision look.
function laserGrid(o = {}) {
  const { t = 0, col = '#FF2E4D', n = 5, move = 0, emitters = true } = o;
  const [rx, ry, rw, rh] = o.rect || [560, 300, 800, 600];
  const on = clamp(o.on ?? 1, 0, 1), trip = clamp(o.trip || 0, 0, 1);
  const beams = [];
  const rowY = (i) => ry + ((i + 0.5) / n) * rh + move * Math.sin(t * 1.2 + i * 1.3) * rh * 0.06;
  for (let i = 0; i < n; i++) {
    beams.push([rowY(i), rowY(i)]);
    if (i < n - 1 && o.pattern !== 'level') { beams.push([rowY(i), rowY(i + 1)]); beams.push([rowY(i + 1), rowY(i)]); }
  }
  let g = '';
  const flick = 0.85 + 0.15 * Math.sin(t * 37);
  const core = trip > 0 ? mix(col, '#FFFFFF', bumpK(trip)) : col;
  let d = '';
  beams.forEach(([y0, y1], i) => {
    const x1 = rx + rw * clamp(on * 1.25 - (i / beams.length) * 0.25, 0, 1);
    if (x1 <= rx + 1) return;
    d += `M${f(rx)} ${f(y0)} L${f(x1)} ${f(lerp(y0, y1, (x1 - rx) / rw))} `;
  });
  if (d) {
    const thick = 1 + 1.2 * bumpK(trip);
    g += S.path(d, ln(26 * thick, col, 0.15 * flick)) + S.path(d, ln(12 * thick, col, 0.45 * flick)) + S.path(d, ln(5 * thick, core)) + S.path(d, ln(2, '#FFFFFF', 0.9));
  }
  if (emitters) {
    for (let i = 0; i < n; i++) {
      const yy = rowY(i);
      g += S.rect(rx - 34, yy - 18, 34, 36, 6, ol('#2A2A3A', 5)) + S.circle(rx - 6, yy, 6, { fill: col }) + S.rect(rx + rw, yy - 18, 34, 36, 6, ol('#2A2A3A', 5)) + S.circle(rx + rw + 6, yy, 6, { fill: on >= 1 ? col : '#4A4A5A' });
    }
  }
  if (trip > 0 && trip < 1) {
    const sp = [];
    for (let i = 0; i < 6; i++) { const a = i * 1.05; sp.push([rx + rw * 0.5 + Math.cos(a) * 80 * trip, ry + rh * 0.5 + Math.sin(a) * 60 * trip, 18 * bumpK(trip), trip * 100]); }
    g += twinkles(sp, '#FFFFFF', 3) + S.rect(rx, ry, rw, rh, 0, { fill: col, opacity: f(0.18 * bumpK(trip)) });
  }
  return g;
}
// nextSpawn({ x, y, sec, k, t, s, label, max }) — "NEXT SPAWN 0:59" pill with a mini belt icon and a filling progress bar
function nextSpawn(o = {}) {
  const { x = 960, y = 120, sec = 59, t = 0, s = 1, label = 'NEXT SPAWN', max = 60 } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  if (k <= 0) return '';
  const w = 470, h = 104;
  let g = jelly(-w / 2, -h / 2, w, h, 34, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 10 });
  // belt icon
  const bx = -w / 2 + 62;
  g += S.circle(bx, 0, 40, ol(P.pink, 6));
  g += S.rect(bx - 30, -2, 60, 18, 9, ol('#2A2238', 4)) + S.path(`M${bx - 22} 7 H${bx + 22}`, { ...ln(10, '#5A4E78'), 'stroke-linecap': 'butt', 'stroke-dasharray': '3 6', 'stroke-dashoffset': f(-t * 30) });
  g += S.rect(bx - 14, -26, 26, 22, 4, ol('#D9A066', 3.5)) + S.path(`M${bx - 13} -26 L${bx - 9} -34 L${bx - 4} -26 M${bx + 11} -26 L${bx + 7} -34 L${bx + 2} -26`, ol('#D9A066', 3));
  g += TF(label, bx + 58, -14, 26, P.pinkL, stroked(5, { 'text-anchor': 'start', 'letter-spacing': 3 }));
  g += chunky(timerText(sec), w / 2 - 30, 30, 56, '#FFFFFF', { anchor: 'end' });
  const fr = 1 - clamp(sec / max, 0, 1), bw = 190;
  g += S.rect(bx + 58, 8, bw, 22, 11, ol('#1B1030', 4));
  if (fr > 0.02) g += S.rect(bx + 61, 11, (bw - 6) * fr, 16, 8, { fill: 'url(#bkRainbowH)' });
  return S.g(g, tr(x, y, s * pop(k)));
}
// a four-leaf clover (centre 0,0, ~80 px)
function clover(x, y, s = 1, rot = 0) {
  let g = S.path('M0 10 Q6 40 -6 58', ln(9, '#1E7A3A'));
  for (let i = 0; i < 4; i++) g += S.g(S.path('M0 0 C-26 -10 -30 -44 -8 -44 Q0 -44 0 -34 Q0 -44 8 -44 C30 -44 26 -10 0 0 Z', ol('#3DDC6E', 5)) + S.path('M0 -6 L0 -30', ln(3, '#1E9A4A')), `rotate(${i * 90})`);
  return S.g(g + S.circle(-10, -26, 5, { fill: '#FFFFFF', opacity: 0.6 }), tr(x, y, s, rot));
}
// luckyHour({ t, k, out, x, y, s, mult, sub, countdown }) — the event banner "LUCKY HOUR · LUCK ×1000": rainbow-rimmed night
// panel, golden title, spinning clovers, the green "LUCK ×1000" chip slams in late, rays + twinkles. countdown (s) shows
// "STARTS IN 0:10" instead of the chip (SC12); sub = small line under it ('MIDNIGHT EVENT').
function luckyHour(o = {}) {
  const { t = 0, x = 960, y = 200, s = 1, mult = '×1000', sub = 'MIDNIGHT EVENT' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const w = 900, h = 190;
  const rb = rainbowPaint(t, -w / 2, w / 2, 0.4);
  let g = rb.def;
  g += S.path(raysD(16, 640, t * 16, 0.4), { fill: rainbowAt(t * 0.2), opacity: f(0.18 * k) });
  g += glowBox(-w / 2, -h / 2, w, h, 60, rainbowAt(t * 0.3), 0.8, 2, 14);
  g += jelly(-w / 2, -h / 2, w, h, 60, '#2A1060', { fill: 'url(#bkSkyLucky)', lip: 14, line: 8 });
  g += S.rect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 50, { fill: 'none', stroke: rb.url, 'stroke-width': 10 });
  const st = []; for (let i = 0; i < 12; i++) st.push([-w / 2 + 40 + hash(i * 3.1) * (w - 80), -h / 2 + 30 + hash(i * 5.7) * (h - 60), 8 * bumpK(mod(t * 0.9 + hash(i), 1.3))]);
  g += twinklesSoft(st, '#FFFFFF', 0.9);
  g += clover(-w / 2 + 90, -6, 1.05, t * 40) + clover(w / 2 - 90, -6, 1.05, -t * 40);
  const k1 = seg(k, 0.15, 0.7);
  g += S.g(chunky('LUCKY HOUR', 0, 0, 104, 'url(#bkTxtGold)', { ls: 3 }), tr(0, 20, pop(k1)));
  if (o.countdown !== undefined) {
    const cw = 400;
    g += S.g(jelly(-cw / 2, -30, cw, 60, 30, P.pink, { lip: 7, line: 6, glossH: 14 }) + T('STARTS IN ' + timerText(o.countdown), 0, 14, 40, '#FFFFFF', stroked(8)), tr(0, h / 2 + 20, pop(seg(k, 0.5, 1))));
  } else {
    const k2 = seg(k, 0.55, 1);
    if (k2 > 0) {
      const txt = 'LUCK ' + mult, cw = textW(txt, 54, 'L') + 70;
      const pul = 1 + 0.05 * Math.sin(t * 8);
      g += S.g(jelly(-cw / 2, -38, cw, 76, 38, '#2FBF4F', { lip: 9, line: 7, glossH: 18 }) + T(txt, 0, 19, 54, '#FFFFFF', stroked(10)), tr(0, h / 2 + 26, lerp(2.4, 1, ease.outBack(k2)) * pul, -4));
    }
    if (sub) { const sw_ = textW(sub, 24, 'F', 6) + 44; g += jelly(-sw_ / 2, -h / 2 - 30, sw_, 42, 18, P.pink, { lip: 5, line: 5, glossH: 10, shadow: false }) + TF(sub, 0, -h / 2 - 1, 24, '#FFFFFF', stroked(5, { 'letter-spacing': 6 })); }
  }
  return S.g(g, tr(x, y - out * 80, s * pop(k) * (1 - out * 0.1)), out > 0 ? op(1 - out) : {});
}
// secretWarning({ t, k, out, x, y, s, text, sub }) — "WARNING: SECRET BRAINROT SPAWNING": a full-width red/black hazard band
// scrolling across the frame, a black plaque with blinking red WARNING, white SECRET line, a glitching rainbow "?" card; shakes
function secretWarning(o = {}) {
  const { t = 0, x = 960, y = 230, s = 1, text = 'WARNING!', sub = 'SECRET BRAINROT SPAWNING' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const bh = 260 * ease.out(seg(k, 0, 0.4));
  let g = '';
  const id = S.uid('bkHz');
  g += `<pattern id="${id}" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="translate(${f(mod(t * 140, 64))} 0) rotate(45)"><rect width="64" height="64" fill="#151515"/><rect width="32" height="64" fill="#FF2E4D"/></pattern>`;
  g += S.rect(-x / s - 40, -bh / 2, W / s + 80, bh, 0, { fill: '#0A0206' });
  g += S.rect(-x / s - 40, -bh / 2, W / s + 80, 34, 0, { fill: `url(#${id})`, stroke: LINE, 'stroke-width': 6 }) + S.rect(-x / s - 40, bh / 2 - 34, W / s + 80, 34, 0, { fill: `url(#${id})`, stroke: LINE, 'stroke-width': 6 });
  const k2 = seg(k, 0.25, 0.8);
  if (k2 > 0) {
    const on = mod(t * 2.6, 1) < 0.6;
    g += S.g(S.path('M-58 0 L0 -100 L58 0 Z', ol(on ? P.red : '#7A1020', 7)) + T('!', 0, -12, 80, '#FFFFFF', stroked(8)), tr(-560, 50, pop(k2)));
    g += S.g(chunky(text, 0, 0, 96, on ? 'url(#bkTxtRed)' : '#7A1020'), tr(60, -6, pop(k2)));
    const sb = fitText(sub, 980, 52, 'L', 0.6);
    g += S.g(T(sb.text, 0, 0, sb.size, '#FFFFFF', stroked(9, { 'letter-spacing': 3 })), tr(60, 66, pop(seg(k, 0.45, 1))));
    // the glitching "?" card
    const gl = hash(Math.floor(t * 14)) < 0.3 ? (hash(Math.floor(t * 14) + 1) - 0.5) * 20 : 0;
    const rb = rainbowPaint(t, -60, 60, 0.8, true);
    g += rb.def + S.g(S.rect(-70, -90, 140, 180, 22, ol('#151018', 7)) + S.rect(-60, -80, 120, 160, 16, { fill: 'none', stroke: rb.url, 'stroke-width': 7 }) + chunky('?', gl, 34, 120, rb.url), tr(620, 4, pop(seg(k, 0.35, 0.9)), 6));
  }
  const [sx, sy] = shakeXY(t, 6 * k + (k < 1 ? 10 : 0));
  return S.g(g, tr(x + sx, y + sy, s), out > 0 ? op(1 - out) : {});
}

// ================================================================ TRADE
// big W / L letter stamp (centre 0,0): W = green + sparkles, L = red + crack; k 0..1 slams it from 3× with a shake
function wlStamp(letter, k, t = 0, size = 300) {
  const kk = clamp(k, 0, 1);
  if (kk <= 0) return '';
  const isW = String(letter).toUpperCase() === 'W';
  const sc = lerp(3, 1, ease.outBack(seg(kk, 0, 0.45)));
  let g = '';
  const col = isW ? 'url(#bkTxtGreen)' : 'url(#bkTxtRed)';
  if (kk > 0.4) g += S.path(raysD(14, size * 1.3, t * 30, 0.4), { fill: isW ? '#8CFF4A' : '#FF3B4E', opacity: f(0.22 * seg(kk, 0.4, 0.7)) });
  g += S.circle(0, -size * 0.32, size * 0.62, ol(isW ? '#1E6A2A' : '#6A0E1A', 10));
  g += S.circle(0, -size * 0.32, size * 0.62 - 16, { fill: 'none', stroke: isW ? P.lime : P.red, 'stroke-width': 8 });
  g += chunky(isW ? 'W' : 'L', 0, size * 0.04, size, col, { drop: size * 0.07, sw: size * 0.12 });
  if (!isW && kk > 0.45) g += S.path(`M${f(-size * 0.1)} ${f(-size * 0.7)} L${f(size * 0.02)} ${f(-size * 0.45)} L${f(-size * 0.08)} ${f(-size * 0.3)} L${f(size * 0.06)} ${f(-size * 0.05)}`, ln(8, LINE));
  if (isW && kk > 0.45) g += twinkles([0, 1, 2, 3, 4].map((i) => [Math.cos(i * 1.26 - 1) * size * 0.75, -size * 0.32 + Math.sin(i * 1.26 - 1) * size * 0.7, size * 0.09 * (0.6 + 0.4 * Math.sin(t * 6 + i)), t * 50]), '#FFFFFF', 4);
  return S.g(g, `scale(${f(sc)})`, op(seg(kk, 0, 0.12)));
}
// tradeWindow({ left: {key, perSec}, right: {key, perSec}, k, out, t, verdict: 'W'|'L'|null, vk, accept, meter, x, y, s,
//   leftName, rightName, title }) — the trading UI over the cafeteria table: grape window, two offer panels (creature on a
// rarity-lit plate, rarity badge, $/s chip), swap arrows, a W/L meter on top (needle from the value ratio or `meter` 0..1),
// ACCEPT / DECLINE buttons. accept 0..1 = ACCEPT pressed (0–0.3), READY ticks pop (0.3–0.7), "TRADE ACCEPTED!" ribbon (0.7–1).
// verdict + vk 0..1 slam a giant W or L over it.
function tradeWindow(o = {}) {
  const { x = 960, y = 520, s = 1, t = 0, leftName = 'YOU', rightName = 'xX_Chase_Xx', title = 'TRADE' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const left = o.left || { key: 'scatolino' }, right = o.right || { key: 'lampadina' };
  const acc = clamp(o.accept || 0, 0, 1);
  const w = 1280, h = 700, x0 = -w / 2, y0 = -h / 2;
  let g = jelly(x0, y0, w, h, 50, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 16, line: 8 });
  g += S.rect(x0 + 14, y0 + 14, w - 28, h - 28, 40, { fill: 'none', stroke: P.grapeL, 'stroke-width': 4 });
  // header
  g += jelly(-200, y0 - 40, 400, 84, 32, P.pink, { lip: 10, line: 7 }) + chunky(title, 30, y0 + 22, 60, '#FFFFFF');
  g += S.g(S.path('M-26 -10 H18 M8 -22 L22 -10 L8 2 M26 12 H-18 M-8 0 L-22 12 L-8 24', ln(7, '#FFFFFF')), tr(-120, y0 + 2));
  g += S.circle(w / 2 - 50, y0 + 46, 26, ol(P.red, 5)) + S.path(`M${w / 2 - 61} ${y0 + 35} l22 22 m0 -22 l-22 22`, ln(6, '#FFFFFF'));
  // W/L meter
  const lv = info(left.key).perSec, rv = info(right.key).perSec;
  const lval = left.perSec ?? lv, rval = right.perSec ?? rv;
  const ratio = Math.log10(Math.max(1, rval) / Math.max(1, lval));
  const m = o.meter ?? clamp(0.5 + ratio / 10, 0.04, 0.96);
  const mw = 560, my = y0 + 100;
  g += S.rect(-mw / 2, my - 16, mw, 32, 16, ol('#1B1030', 5));
  g += S.rect(-mw / 2 + 5, my - 11, mw / 2 - 5, 22, 11, { fill: P.red }) + S.rect(0, my - 11, mw / 2 - 5, 22, 11, { fill: '#3BD16F' });
  g += T('L', -mw / 2 - 34, my + 18, 54, P.red, stroked(9)) + T('W', mw / 2 + 38, my + 18, 54, '#5BE36B', stroked(9));
  const nx = -mw / 2 + mw * (m + Math.sin(t * 7) * 0.008);
  g += S.path(`M${f(nx)} ${my + 18} L${f(nx - 14)} ${my - 26} L${f(nx + 14)} ${my - 26} Z`, ol('#FFFFFF', 5));
  // panels
  const panel = (sd, it, who) => {
    const pk = it.key, inf = info(pk), R_ = rar(it.rarity || inf.rarity), val = it.perSec ?? inf.perSec;
    const pw = 500, ph = 400, px = sd * 330, py = 60;
    let c = jelly(px - pw / 2, py - ph / 2, pw, ph, 36, '#2A1650', { lip: 10, line: 7, glossOp: 0.12 });
    c += S.rect(px - pw / 2 + 12, py - ph / 2 + 12, pw - 24, 50, 22, { fill: sd < 0 ? P.pink : P.orange, stroke: LINE, 'stroke-width': 5 });
    const hd = fitText(sd < 0 ? 'YOUR OFFER' : who.toUpperCase() + "'S OFFER", pw - 60, 28, 'F', 0.6);
    c += TF(hd.text, px, py - ph / 2 + 48, hd.size, '#FFFFFF', stroked(6, { 'letter-spacing': 1 }));
    const cid = S.uid('bkTw');
    const slot = S.rect(px - pw / 2 + 24, py - ph / 2 + 74, pw - 48, 220, 24);
    c += S.clipDef(cid, slot);
    let sl = S.rect(px - pw / 2 + 24, py - ph / 2 + 74, pw - 48, 220, 0, { fill: R_.rainbow ? '#1A0E33' : darker(R_.col, 0.45) });
    sl += S.path(raysD(14, 320, t * 20 * sd, 0.45), { fill: rarCol(R_, t), opacity: 0.4, transform: `translate(${px} ${py + 60})` });
    sl += S.ellipse(px, py + 70, 150, 26, ol(lighter(R_.rainbow ? '#6A5A9A' : R_.col, 0.2), 5));
    sl += creatureFit(pk, { x: px, y: py + 76, w: 330, h: 190, t, pose: 'card' });
    c += S.g(sl, null, { 'clip-path': `url(#${cid})` }) + S.rect(px - pw / 2 + 24, py - ph / 2 + 74, pw - 48, 220, 24, { fill: 'none', stroke: LINE, 'stroke-width': 6 });
    c += rarityBadge({ rarity: R_, x: px - pw / 2 + 110, y: py - ph / 2 + 84, t, size: 26 });
    const nm = fitText(inf.name.toUpperCase(), pw - 60, 36, 'L', 0.6);
    c += T(nm.text, px, py + 132, nm.size, '#FFFFFF', stroked(7));
    c += moneyChip(px, py + 182, val, { size: 40, t });
    // ready tick
    const rk = seg(acc, 0.3 + (sd > 0 ? 0.12 : 0), 0.5 + (sd > 0 ? 0.12 : 0));
    if (rk > 0) c += S.g(S.circle(0, 0, 44, ol('#3BD16F', 7)) + S.path('M-20 2 L-6 16 L22 -14', ln(10, '#FFFFFF')), tr(px + pw / 2 - 40, py - ph / 2 + 40, pop(rk)));
    return c;
  };
  g += panel(-1, left, leftName) + panel(1, right, rightName);
  // swap arrows
  g += S.g(S.circle(0, 0, 62, ol(P.lemon, 7)) + S.path('M-30 -14 H22 M8 -30 L26 -14 L8 2 M30 14 H-22 M-8 -2 L-26 14 L-8 30', ln(9, LINE)), tr(0, 60, 1 + 0.06 * Math.sin(t * 5), Math.sin(t * 2) * 6));
  // buttons
  const by = h / 2 - 30;
  g += button({ x: -170, y: by, w: 300, h: 92, label: 'ACCEPT', col: '#3BD16F', press: seg(acc, 0, 0.3), glow: acc > 0 ? 0 : 0.6 + 0.4 * Math.sin(t * 5) });
  g += button({ x: 170, y: by, w: 300, h: 92, label: 'DECLINE', col: P.red, press: 0 });
  // accepted ribbon
  const ak = seg(acc, 0.7, 1);
  if (ak > 0) g += S.g(S.path('M-380 -50 L380 -50 L350 0 L380 50 L-380 50 L-350 0 Z', ol('#3BD16F', 8)) + chunky('TRADE ACCEPTED!', 0, 24, 66, '#FFFFFF'), tr(0, 60, pop(ak), -4));
  if (o.verdict) g += S.g(wlStamp(o.verdict, o.vk ?? 1, t, 320), tr(0, 120, 1, o.verdict === 'L' ? -8 : 8));
  const [sx, sy] = o.verdict && (o.vk ?? 1) < 0.7 ? shakeXY(t, 14 * (1 - (o.vk ?? 1))) : [0, 0];
  return S.g(g, tr(x + sx, y + sy + (1 - ease.out(k)) * 200, s * pop(k) * (1 - out * 0.3), (1 - ease.out(k)) * 6), out > 0 ? op(1 - out) : {});
}
// wOrL({ x, y, t, t0, votes, rate, spread, life, rise, s, seed, max }) — the crowd's chat bubbles: "W", "W!!", "huge W", the odd
// "L", popping up from a crowd spread over `spread` px around (x, y) and floating up. votes = W share 0..1 (default 0.9) or an
// array of strings to cycle; rate = bubbles per second (from t0).
const W_TXT = ['W', 'W!!', 'W W W', 'HUGE W', 'W', 'W!', 'W TRADE', 'W'], L_TXT = ['L', 'L!!', 'ratio', 'L'];
function wOrL(o = {}) {
  const { x = 960, y = 700, t = 0, t0 = 0, rate = 6, spread = 1400, life = 1.8, rise = 260, s = 1, seed = 1, max = 28 } = o;
  if (t < t0) return '';
  const n = Math.floor((t - t0) * rate);
  let g = '';
  for (let i = Math.max(0, n - max); i <= n; i++) {
    const born = t0 + i / rate + hash(seed + i * 1.3) * 0.12, age = t - born;
    if (age < 0 || age > life) continue;
    let txt;
    if (Array.isArray(o.votes)) txt = o.votes[i % o.votes.length];
    else { const wShare = o.votes ?? 0.9; txt = hash(seed + i * 7.7) < wShare ? W_TXT[i % W_TXT.length] : L_TXT[i % L_TXT.length]; }
    const isL = /^l|ratio/i.test(txt) && !/^w/i.test(txt);
    const bx = x + (hash(seed + i * 3.1) - 0.5) * spread, by = y + (hash(seed + i * 5.9) - 0.5) * 120 - rise * ease.out(age / life);
    const sc = pop(age / 0.25) * s * (0.8 + 0.5 * hash(i * 2.2));
    const size = 46, bw = textW(txt, size, 'L') + 44, bh = 66;
    const c = S.rect(-bw / 2, -bh, bw, bh, 24, ol('#FFFFFF', 6)) + S.path('M-12 -4 L0 16 L14 -4', ol('#FFFFFF', 6)) + S.rect(-14, -10, 28, 10, 0, { fill: '#FFFFFF' }) + T(txt, 0, -bh / 2 + size * 0.36, size, isL ? P.red : '#2FBF4F', stroked(6));
    g += S.g(c, tr(bx, by, sc, (hash(i * 4.4) - 0.5) * 14), op(1 - seg(age, life * 0.7, life)));
  }
  return g;
}
// rentalTag({ x, y, k, out, t, s, expired, left, hours }) — a swinging price tag on a string (x, y = the string's top):
// "RENTAL · 1 HOUR" with a clock and a draining time bar (left 0..1); expired 0..1 slams a red "EXPIRED" stamp across it
// (the tag greys out). Hang it over the snail crawling home.
function rentalTag(o = {}) {
  const { x = 960, y = 200, t = 0, s = 1, hours = '1 HOUR' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1), ex = clamp(o.expired || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const left = clamp(o.left ?? (ex > 0 ? 0 : 1), 0, 1);
  const sw = Math.sin(t * 2.2) * 5 + (1 - ease.out(k)) * 30 * Math.sin(t * 12);
  let g = S.path('M0 0 L0 70', ln(5, '#5A4A3A'));
  const w = 420, h = 210, ty = 70;
  const col = ex > 0.4 ? '#C9C2D8' : P.lemon;
  g += S.path(`M${-w / 2} ${ty + 40} L-60 ${ty} L60 ${ty} L${w / 2} ${ty + 40} L${w / 2} ${ty + h} L${-w / 2} ${ty + h} Z`, ol(col, 8));
  g += S.path(`M${-w / 2 + 14} ${ty + 46} L-54 ${ty + 14} L54 ${ty + 14} L${w / 2 - 14} ${ty + 46} L${w / 2 - 14} ${ty + h - 14} L${-w / 2 + 14} ${ty + h - 14} Z`, { fill: 'none', stroke: ex > 0.4 ? '#8A82A0' : P.orange, 'stroke-width': 4, 'stroke-dasharray': '12 8' });
  g += S.circle(0, ty + 26, 12, ol('#FFFFFF', 5));
  g += chunky('RENTAL', 0, ty + 104, 76, ex > 0.4 ? '#8A82A0' : '#FF5FA8');
  // clock + hours
  g += S.circle(-110, ty + 156, 24, ol('#FFFFFF', 5)) + S.path(`M-110 ${ty + 156} L-110 ${ty + 140} M-110 ${ty + 156} L${f(-110 + Math.cos(t * 3) * 14)} ${f(ty + 156 + Math.sin(t * 3) * 14)}`, ln(4));
  g += TF(hours, -76, ty + 167, 34, '#2A1640', { 'text-anchor': 'start' });
  g += S.rect(56, ty + 146, 120, 22, 11, ol('#2A1640', 4));
  if (left > 0.01) g += S.rect(59, ty + 149, 114 * left, 16, 8, { fill: left < 0.2 ? P.red : '#3BD16F' });
  if (ex > 0) {
    const e = ease.outBack(seg(ex, 0, 0.4)), sc = lerp(2.6, 1, e);
    let st = S.rect(-210, -54, 420, 108, 18, { fill: 'none', stroke: P.red, 'stroke-width': 12 }) + S.rect(-194, -40, 388, 80, 10, { fill: 'none', stroke: P.red, 'stroke-width': 4 });
    st += T('EXPIRED', 0, 26, 78, P.red, { 'letter-spacing': 4 });
    for (let i = 0; i < 6; i++) st += S.circle(-200 + hash(i * 3.7) * 400, -60 + hash(i * 6.1) * 120, 3 + 6 * hash(i), { fill: P.red });
    g += S.g(st, tr(0, ty + h / 2 + 6, sc, -14), op(seg(ex, 0, 0.12)));
  }
  return S.g(g, tr(x, y - out * 40, s * pop(k), sw), out > 0 ? op(1 - out) : {});
}

// ================================================================ REBIRTH
// a rainbow circular-arrow icon (rebirth), centre 0,0 ~110 px
function rebirthIcon(x, y, s = 1, t = 0) {
  let g = '';
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI * 0.85 + (i / n) * Math.PI * 1.6, a1 = a0 + (Math.PI * 1.6) / n + 0.02;
    g += S.path(`M${f(Math.cos(a0) * 42)} ${f(Math.sin(a0) * 42)} A42 42 0 0 1 ${f(Math.cos(a1) * 42)} ${f(Math.sin(a1) * 42)}`, { fill: 'none', stroke: RAINBOW[i], 'stroke-width': 18 });
  }
  const ae = -Math.PI * 0.85 + Math.PI * 1.6;
  g = S.path(`M${f(Math.cos(-Math.PI * 0.85) * 42)} ${f(Math.sin(-Math.PI * 0.85) * 42)} A42 42 0 1 1 ${f(Math.cos(ae) * 42)} ${f(Math.sin(ae) * 42)}`, ln(30, LINE)) + g;
  const tx = Math.cos(ae) * 42, ty = Math.sin(ae) * 42;
  g += S.path(`M${f(tx - 26)} ${f(ty - 14)} L${f(tx + 18)} ${f(ty - 22)} L${f(tx + 4)} ${f(ty + 22)} Z`, ol(RAINBOW[6], 6));
  return S.g(g, tr(x, y, s, t * 90));
}
// rebirthDialog({ k, out, t, press, lose, list, x, y, s, dim, hover }) — "REBIRTH?": a big modal with the rainbow rebirth icon,
// "You will lose EVERYTHING:" and a list of red-✗ rows (lose: strings; list 0..1 reveals them one by one), a HUGE rainbow
// REBIRTH button (pulsing glow; press 0..1 pushes it and whites the dialog out at the end) and a small CANCEL.
// dim 0..1 darkens everything behind it (drawn ±2000 px around it, so it also works inside a monitor clip).
function rebirthDialog(o = {}) {
  const { x = 960, y = 520, s = 1, t = 0 } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const lose = o.lose || ['$847,000,000', '1 SECRET', '3 MYTHIC', '12 LEGENDARY', 'YOUR WHOLE BASE'];
  const list = clamp(o.list ?? 1, 0, 1), press = clamp(o.press || 0, 0, 1);
  const w = 1080, rowH = 66, h = 380 + lose.length * rowH;
  let g = '';
  if (o.dim) g += S.rect(-2400, -2400, 4800, 4800, 0, { fill: '#0A0418', opacity: f(0.6 * o.dim * k) });
  g += jelly(-w / 2, -h / 2, w, h, 56, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 16, line: 8 });
  const rb = rainbowPaint(t, -w / 2, w / 2, 0.3);
  g += rb.def + S.rect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 46, { fill: 'none', stroke: rb.url, 'stroke-width': 8 });
  g += rebirthIcon(-250, -h / 2 + 86, 0.9, t * 0.6) + chunky('REBIRTH?', 50, -h / 2 + 116, 110, 'url(#bkTxtGold)');
  g += TF('You will lose EVERYTHING:', 0, -h / 2 + 182, 40, P.pinkL, stroked(7));
  lose.forEach((txt, i) => {
    const rk = seg(list * (lose.length + 0.6) - i, 0, 1);
    if (rk <= 0) return;
    const ry = -h / 2 + 238 + i * rowH;
    let row = S.rect(-360, -28, 720, 56, 22, { fill: '#2A1650', stroke: LINE, 'stroke-width': 4 });
    row += S.circle(-322, 0, 22, ol(P.red, 5)) + S.path('M-332 -10 L-312 10 M-312 -10 L-332 10', ln(6, '#FFFFFF'));
    const lower = txt.toLowerCase();
    const rk2 = /secret/.test(lower) ? 'secret' : /mythic/.test(lower) ? 'mythic' : /legend/.test(lower) ? 'legendary' : /epic/.test(lower) ? 'epic' : null;
    if (/\$/.test(txt)) row += coin(-266, 0, 20, Math.sin(t * 2) * 0.5);
    else if (rk2) row += S.circle(-266, 0, 16, ol(rarCol(rk2, t), 4));
    else row += S.g(brainIcon(0, 0, 0.3, { face: false }), tr(-266, 2));
    row += T(txt, -232, 14, 40, /\$/.test(txt) ? 'url(#bkTxtGreen)' : '#FFFFFF', stroked(7, { 'text-anchor': 'start' }));
    g += S.g(row, tr((1 - ease.out(rk)) * -200, ry), op(rk));
  });
  const by = h / 2 - 92;
  const bw = 560, bh = 120, pr = press;
  const glowA = 0.6 + 0.4 * Math.sin(t * 5);
  g += S.rect(-bw / 2 - 30, by - bh / 2 - 30, bw + 60, bh + 60 + 14, 70, { fill: rainbowAt(t * 0.3), opacity: f(0.25 * glowA) });
  const rbb = rainbowPaint(t, -bw / 2, bw / 2, 0.5);
  g += rbb.def + button({ x: 0, y: by, w: bw, h: bh, label: 'REBIRTH', col: '#C04BFF', fill: rbb.url, press: pr, size: 74, stripe: true });
  g += button({ x: bw / 2 + 150, y: by + 10, w: 190, h: 66, label: 'CANCEL', col: '#8A84A0', size: 30 });
  if (pr > 0.5) g += S.rect(-w / 2, -h / 2, w, h, 56, { fill: '#FFFFFF', opacity: f(seg(pr, 0.5, 1)) });
  return S.g(g, tr(x, y + (1 - ease.out(k)) * 120, s * pop(k) * (1 + out * 0.3)), out > 0 ? op(1 - out) : {});
}
// rebirthWave({ age, x, y, dur, swirl }) — the whole screen pulled back into rainbow light: rainbow rings and streaks rush INTO
// (x, y) (the monitor) with a swirl, a white core grows, everything whites out at dur - 0.15 and fades (screen space, ~dur + 0.5 s)
function rebirthWave(o = {}) {
  const { age = 0, x = 960, y = 540, dur = 2.4, swirl = 1 } = o;
  if (age < 0 || age > dur + 0.6) return '';
  const ramp = seg(age, 0, 0.35), end = seg(age, dur - 0.5, dur - 0.1), after = seg(age, dur, dur + 0.6);
  let g = '';
  if (after <= 0) {
    g += S.rect(0, 0, W, H, 0, { fill: '#1A0A3A', opacity: f(0.35 * ramp) });
    // contracting rings
    for (let i = 0; i < 7; i++) {
      const ph = mod(age * 1.4 + i / 7, 1), r = (1 - ph) * 1500 * (1 - end * 0.8) + 30;
      g += S.ellipse(x, y, r, r * 0.8, { fill: 'none', stroke: RAINBOW[i], 'stroke-width': f(40 * (1 - ph) + 6), opacity: f(0.55 * ramp * Math.min(1, ph * 4)) });
    }
    // streaks rushing inward
    const ds = ['', '', '', ''];
    for (let i = 0; i < 56; i++) {
      const a = hash(i * 2.7) * Math.PI * 2 + age * 0.8 * swirl, ph = mod(age * (1.6 + hash(i) * 1.2) + hash(i * 5.3), 1);
      const r0 = (1 - ph) * 1400 + 40, r1 = r0 + 90 + 220 * (1 - ph);
      const a1 = a + 0.25 * swirl * (1 - ph);
      ds[i % 4] += `M${f(x + Math.cos(a) * r0)} ${f(y + Math.sin(a) * r0 * 0.8)} L${f(x + Math.cos(a1) * r1)} ${f(y + Math.sin(a1) * r1 * 0.8)} `;
    }
    g += S.path(ds[0], ln(8, '#FFFFFF', 0.8 * ramp)) + S.path(ds[1], ln(7, rainbowAt(age * 0.5), 0.75 * ramp)) + S.path(ds[2], ln(7, rainbowAt(age * 0.5 + 0.33), 0.75 * ramp)) + S.path(ds[3], ln(6, rainbowAt(age * 0.5 + 0.66), 0.75 * ramp));
    // core
    const cr = 60 + 260 * ease.in(seg(age, 0.2, dur - 0.15));
    g += S.circle(x, y, cr * 1.8, { fill: rainbowAt(age * 0.6), opacity: f(0.25 * ramp) }) + S.circle(x, y, cr, { fill: '#FFFFFF', opacity: f(0.85 * ramp) });
  }
  const white = end > 0 ? (after > 0 ? 1 - after : ease.in(end)) : 0;
  if (white > 0) g += S.rect(0, 0, W, H, 0, { fill: '#FFFFFF', opacity: f(white) });
  return g;
}
// rebirthReward({ k, out, t, x, y, s, open, key }) — "REBIRTH REWARD": gold ribbon, a gift box that pops open (open 0..1) to
// show the reward on a glowing pedestal (default Scatolino) + "Your very first brainrot" + its nameplate chips; confetti on open
function rebirthReward(o = {}) {
  const { x = 960, y = 520, s = 1, t = 0, key = 'scatolino' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1), opn = clamp(o.open ?? 1, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const inf = info(key);
  const w = 860, h = 640;
  let g = S.path(raysD(18, 760, t * 14, 0.4), { fill: '#FFE14D', opacity: f(0.2 * k) });
  g += jelly(-w / 2, -h / 2, w, h, 56, P.grape, { fill: 'url(#bkPanel)', stripe: true, lip: 16, line: 8 });
  g += S.rect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 46, { fill: 'none', stroke: P.gold, 'stroke-width': 8 });
  g += S.path(`M-380 ${-h / 2 - 34} L380 ${-h / 2 - 34} L350 ${-h / 2 + 14} L380 ${-h / 2 + 62} L-380 ${-h / 2 + 62} L-350 ${-h / 2 + 14} Z`, ol(P.gold, 8));
  g += chunky('REBIRTH REWARD', 0, -h / 2 + 40, 64, '#FFFFFF');
  // pedestal + reward
  const py = 120;
  g += S.ellipse(0, py + 40, 230, 46, { fill: P.gold, opacity: f(0.25 * opn) });
  g += S.path(`M-150 ${py} L150 ${py} L130 ${py + 60} L-130 ${py + 60} Z`, ol('#C98AF2', 6)) + S.ellipse(0, py, 150, 30, ol('#E8C8FF', 6));
  if (opn > 0.35) {
    const rk = seg(opn, 0.35, 0.8);
    g += S.path(raysD(12, 260, t * 30, 0.45), { fill: '#FFFFFF', opacity: f(0.3 * rk), transform: `translate(0 ${py - 80})` });
    g += S.g(creatureFit(key, { x: 0, y: 0, w: 220, h: 200, t, pose: 'happy' }), tr(0, py + 6 - (1 - ease.outBack(rk)) * 60, pop(rk)));
  }
  // gift box (opens: lid flies up, sides fall away)
  if (opn < 0.9) {
    const lid = ease.out(seg(opn, 0, 0.5)), fall = seg(opn, 0.3, 0.9);
    const box = S.rect(-110, -120, 220, 150, 12, ol(P.pink, 7)) + S.rect(-16, -120, 32, 150, 0, { fill: P.lemon, stroke: LINE, 'stroke-width': 5 });
    g += S.g(box, tr(0, py - 4 + fall * 200, 1, fall * 30), op(1 - fall));
    g += S.g(S.rect(-128, -34, 256, 46, 12, ol(P.pinkD, 7)) + S.rect(-18, -34, 36, 46, 0, { fill: P.lemon, stroke: LINE, 'stroke-width': 5 }) + S.path('M0 -34 Q-60 -90 -40 -40 Z M0 -34 Q60 -90 40 -40 Z', ol(P.lemon, 5)), tr(lid * -40, py - 120 - lid * 260, 1, -lid * 40), op(1 - seg(opn, 0.6, 0.9)));
  }
  g += TF('Your very first brainrot', 0, -h / 2 + 140, 44, P.pinkL, stroked(7));
  if (opn > 0.6) {
    const ck = seg(opn, 0.6, 1);
    g += S.g(rarityBadge({ rarity: inf.rarity, x: -120, y: 0, t, size: 28 }) + moneyChip(110, 0, inf.perSec, { size: 34, t }), tr(0, h / 2 - 60, pop(ck)));
    g += S.g(T(inf.name.toUpperCase(), 0, 0, 46, '#FFFFFF', stroked(8)), tr(0, h / 2 - 126, pop(ck)));
  }
  // confetti
  if (opn > 0.3 && opn < 1) {
    const ca = (opn - 0.3) / 0.7;
    let cf = '';
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + (hash(i * 3.1) - 0.5) * 2.6, v = 300 + 400 * hash(i * 1.7);
      const cx = Math.cos(a) * v * ca, cy = py - 80 + Math.sin(a) * v * ca + 700 * ca * ca;
      cf += S.rect(cx - 8, cy - 12, 16, 24, 4, { fill: RAINBOW[i % 7], transform: `rotate(${f(ca * 600 + i * 40)} ${f(cx)} ${f(cy)})` });
    }
    g += cf;
  }
  return S.g(g, tr(x, y - out * 60, s * pop(k)), out > 0 ? op(1 - out) : {});
}

// ================================================================ TV NEWS
const TICKER = ['LOCAL FRIDGE EATS OTHER FRIDGE', 'SOCK FOUND LIVING IN SOCK DRAWER, "VERY HAPPY"', 'PANCAKE PENGUIN BEATS MAYOR IN STAIR RACE', 'COIN SHORTAGE CANCELLED: TOO MANY COINS', 'EXPERTS: "WE HAVE NO IDEA"', 'PETUNIAS STILL MISSING', 'BOY SELLS TOASTER TIGER FOR $50'];
// newsFrame({ inner, t, headline, sub, ticker, live, num, channel, clock, k, x, y, w, h, tint }) — an original local-news look
// ("CHANNEL 7 · BRIGHTVALE NEWS", matching the studio set in sets_town.js): orange "7" bug + navy name plate top-left, red LIVE pill + clock top-right, a lower third (slanted orange BREAKING NEWS
// tab, white headline bar, navy sub strip) and a scrolling ticker of joke headlines. Authored for 1920×1080 and scaled into
// w × h at (x, y) (top-left), clipped — full screen, or inside a TV in a shop window. inner = svg for the 1920×1080 picture
// (or a function (t) => svg). k 0..1 animates the graphics in (lower third slides, ticker rises).
function newsFrame(o = {}) {
  const { t = 0, x = 0, y = 0, w = W, h = H, live = true, num = '7', channel = 'BRIGHTVALE', clock = '11:58 PM', headline = 'TOWN OVERRUN BY... SOMETHING', sub = 'LIVE: MAIN STREET' } = o;
  const k = clamp(o.k ?? 1, 0, 1);
  const tick = (o.ticker || TICKER).join('   ●   ') + '   ●   ';
  let g = '';
  const inner = typeof o.inner === 'function' ? o.inner(t) : (o.inner || S.rect(0, 0, W, H, 0, { fill: 'url(#bkNews)' }));
  g += inner;
  if (o.tint !== false) g += S.rect(0, 0, W, H, 0, { fill: '#0A1A4A', opacity: 0.08 });
  // bug
  const bk = ease.out(seg(k, 0, 0.4));
  const cw_ = textW(channel + ' NEWS', 30, 'F', 2) + 50;
  g += S.g(S.rect(52, -26, cw_, 52, 16, ol('#0E2A6A', 5)) + TF(channel + ' NEWS', 52 + cw_ / 2 + 8, 12, 30, '#FFFFFF', { 'letter-spacing': 2 }) + S.circle(0, 0, 50, ol(P.orange, 6)) + T(num, 0, 22, 66, '#FFFFFF', stroked(8)), tr(96, 86, bk), op(bk));
  // live + clock
  if (live) {
    const dot = mod(t * 1.5, 1) < 0.6;
    g += S.g(S.rect(-110, -28, 120, 56, 18, ol(P.red, 5)) + S.circle(-84, 0, 9, { fill: dot ? '#FFFFFF' : '#FF9AA6' }) + TF('LIVE', -34, 11, 30, '#FFFFFF', { 'letter-spacing': 2 }) + S.rect(22, -28, 170, 56, 18, ol('#0E2A6A', 5)) + TF(clock, 107, 11, 28, '#FFFFFF'), tr(W - 230, 86, bk), op(bk));
  }
  // lower third
  const lk = ease.out(seg(k, 0.15, 0.6));
  const ly = 790;
  let lt = S.path(`M0 ${ly} L420 ${ly} L460 ${ly + 64} L0 ${ly + 64} Z`, ol(P.orange, 6)) + T('BREAKING NEWS', 30, ly + 47, 46, '#FFFFFF', stroked(7, { 'text-anchor': 'start' }));
  const sh = mod(t * 0.5, 1.4) * 700 - 200;
  lt += S.path(`M${f(sh)} ${ly + 4} L${f(sh + 40)} ${ly + 4} L${f(sh + 10)} ${ly + 60} L${f(sh - 30)} ${ly + 60} Z`, { fill: '#FFFFFF', opacity: 0.35 });
  lt += S.rect(0, ly + 64, 1640, 94, 0, ol('#FFFFFF', 6));
  const hl = fitText(headline, 1560, 60, 'L', 0.6);
  lt += T(hl.text, 36, ly + 133, hl.size, '#0E2A6A', { 'text-anchor': 'start' });
  lt += S.rect(0, ly + 158, 980, 44, 0, ol('#0E2A6A', 5)) + TF(sub, 36, ly + 190, 28, '#FFE7B8', { 'text-anchor': 'start', 'letter-spacing': 2 });
  g += S.g(lt, `translate(${f(-1700 * (1 - lk))} 0)`);
  // ticker
  const tk = ease.out(seg(k, 0.3, 0.75));
  const tyy = H - 62 + 70 * (1 - tk);
  const tw = textW(tick, 34, 'F');
  const tx = 230 - mod(t * 170, tw);
  const tid = S.uid('bkTk');
  let tg = S.rect(0, tyy, W, 62, 0, { fill: '#0E2A6A', stroke: LINE, 'stroke-width': 5 });
  tg += S.clipDef(tid, S.rect(214, tyy, W - 214, 62)) + S.g(TF(tick, tx, tyy + 43, 34, '#FFFFFF', { 'text-anchor': 'start' }) + TF(tick, tx + tw, tyy + 43, 34, '#FFFFFF', { 'text-anchor': 'start' }), null, { 'clip-path': `url(#${tid})` });
  tg += S.rect(0, tyy, 214, 62, 0, ol(P.orange, 5)) + TF('CH ' + num, 107, tyy + 43, 34, '#FFFFFF', { 'letter-spacing': 1 });
  g += tg;
  if (w === W && h === H && x === 0 && y === 0) return g;
  const cid = S.uid('bkNw');
  return S.clipDef(cid, S.rect(x, y, w, h)) + S.g(S.g(g, `translate(${f(x)} ${f(y)}) scale(${f(w / W)} ${f(h / H)})`), null, { 'clip-path': `url(#${cid})` });
}

// ================================================================ SYSTEM POP-UPS
// typed reveal 0..1 following a voice line's words (L(id) object): letters of each word appear between its t0 and t1
function typedFromLine(t, line, lead = 0) {
  if (!line || !line.words || !line.words.length) return 1;
  const ws = line.words, total = ws.reduce((q, w) => q + w[0].length + 1, 0);
  let acc = 0;
  for (const [w, a, b] of ws) {
    const n = w.length + 1;
    if (t + lead < a) return acc / total;
    if (t + lead < b) return (acc + n * (t + lead - a) / Math.max(0.05, b - a)) / total;
    acc += n;
  }
  return 1;
}
// systemMsg({ text | line, k, out, t, kind: 'info'|'warn'|'event', x, y, s, typed, sub, w }) — the game's SYSTEM voice as a pop-up:
// a jelly card with a SYSTEM tab, a brain badge (warn: red "!", event: clover) and the message typed out (typed 0..1, or
// automatically with the voice when `line: L(id)` is given). info = grape/pink, warn = black + red hazard trim + shake,
// event = night panel with rainbow rim + gold text.
function systemMsg(o = {}) {
  const { x = 960, y = 150, s = 1, t = 0, kind = 'info' } = o;
  const k = clamp(o.k ?? 1, 0, 1), out = clamp(o.out || 0, 0, 1);
  if (k <= 0 || out >= 1) return '';
  const text = o.text || (o.line ? o.line.words.map((w_) => w_[0]).join(' ') : 'Rebirth complete.');
  const typed = o.typed ?? (o.line ? typedFromLine(t, o.line, 0.05) : 1);
  const size = 46;
  const lines = wrap(text, 980, size, 'F');
  const tw = Math.max(...lines.map((l_) => textW(l_, size, 'F')));
  const w = o.w || Math.max(560, tw + 210), h = 70 + lines.length * size * 1.25 + (o.sub ? 40 : 0);
  let g = '';
  const pal = kind === 'warn' ? { body: '#1A0A10', rim: P.red, tab: P.red, txt: '#FFFFFF' } : kind === 'event' ? { body: '#2A1060', rim: null, tab: P.orange, txt: 'url(#bkTxtGold)' } : { body: P.grape, rim: P.pink, tab: P.pink, txt: '#FFFFFF' };
  g += jelly(-w / 2, -h / 2, w, h, 36, pal.body, { fill: kind === 'info' ? 'url(#bkPanel)' : kind === 'event' ? 'url(#bkSkyLucky)' : pal.body, lip: 12, stripe: kind === 'info' });
  if (kind === 'event') { const rb = rainbowPaint(t, -w / 2, w / 2, 0.4); g += rb.def + S.rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 28, { fill: 'none', stroke: rb.url, 'stroke-width': 7 }); }
  else g += S.rect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 28, { fill: 'none', stroke: pal.rim, 'stroke-width': 5 });
  if (kind === 'warn') g += S.rect(-w / 2 + 16, h / 2 - 26, w - 32, 12, 6, { fill: 'url(#bkHazard)' });
  // tab
  g += jelly(-w / 2 + 30, -h / 2 - 26, 150, 38, 14, pal.tab, { lip: 5, line: 5, shadow: false, glossH: 9 }) + TF('SYSTEM', -w / 2 + 105, -h / 2 + 1, 22, '#FFFFFF', stroked(5, { 'letter-spacing': 3 }));
  // badge
  const bx = -w / 2 + 72;
  if (kind === 'warn') g += S.g(S.path('M-42 30 L0 -42 L42 30 Z', ol(mod(t * 3, 1) < 0.6 ? P.red : '#7A1020', 6)) + T('!', 0, 22, 56, '#FFFFFF', stroked(6)), tr(bx, 4));
  else if (kind === 'event') g += clover(bx, 0, 0.75, t * 40);
  else g += S.circle(bx, 0, 46, ol('#2A1650', 6)) + brainIcon(bx, 4, 0.6, { t });
  // text (typed)
  const total = lines.join(' ').length;
  let shown = Math.round(clamp(typed, 0, 1) * total), ty0 = -h / 2 + 52 + size * 0.36 + (o.sub ? 0 : 0);
  lines.forEach((l_, i) => {
    const part = l_.slice(0, Math.max(0, shown));
    shown -= l_.length + 1;
    if (part) g += TF(part, bx + 66, ty0 + i * size * 1.25, size, pal.txt, stroked(8, { 'text-anchor': 'start' }));
  });
  if (typed < 1 && mod(t * 3, 1) < 0.6) {
    let left = Math.max(0, Math.round(clamp(typed, 0, 1) * total)), li = 0;
    while (li < lines.length - 1 && left > lines[li].length) { left -= lines[li].length + 1; li++; }
    g += S.rect(bx + 70 + textW(lines[li].slice(0, Math.max(0, left)), size, 'F'), ty0 + li * size * 1.25 - size * 0.75, 6, size * 0.86, 3, { fill: P.pinkL });
  }
  if (o.sub) g += TF(o.sub, bx + 66, h / 2 - 30, 26, P.pinkL, { 'text-anchor': 'start', 'letter-spacing': 2 });
  const [sx, sy] = kind === 'warn' ? shakeXY(t, 3) : [0, 0];
  const e = pop(k);
  return S.g(g, tr(x + sx, y + sy - out * 50 - (1 - ease.out(k)) * 40, s * e), out > 0 ? op(1 - out) : {});
}

// ================================================================ THE GAME SCREEN
// a fluffy outlined cloud (centre-bottom x, y)
function cloud(x, y, s = 1, col = '#FFFFFF') {
  const bl = [[-70, -20, 42], [-20, -50, 56], [40, -36, 48], [86, -14, 34], [0, -10, 40]];
  let g = '';
  for (const [cx, cy, r] of bl) g += S.circle(cx, cy, r + 5, { fill: LINE });
  g += S.rect(-110, -12, 230, 17, 8, { fill: LINE });
  for (const [cx, cy, r] of bl) g += S.circle(cx, cy, r, { fill: col });
  g += S.rect(-106, -14, 222, 14, 7, { fill: col }) + S.path('M-50 -62 Q-30 -84 0 -80', ln(8, '#FFFFFF', 0.7));
  return S.g(g, tr(x, y, s));
}
// a pedestal (centre of its top at x, y; ps = scale): candy cylinder with a rarity band, a numbered plaque, a glow for
// Legendary+. empty: a ghost pedestal with a "+"
function pedestal(x, y, ps = 1, o = {}) {
  const { n = 1, rarity = 'common', t = 0, empty = false } = o;
  const R_ = rar(rarity), col = empty ? '#B8A8D8' : rarCol(R_, t);
  const w = 190, hh = 86;
  let g = S.ellipse(0, hh + 6, w * 0.62, 26, { fill: '#000', opacity: 0.2 });
  if (!empty && R_.rank >= 3) g += S.ellipse(0, 0, w * 0.7, 40, { fill: col, opacity: f(0.3 + 0.12 * Math.sin(t * 4)) });
  g += S.path(`M${-w / 2} 0 L${-w / 2} ${hh} A${w / 2} 22 0 0 0 ${w / 2} ${hh} L${w / 2} 0 Z`, ol(empty ? '#9A8AC0' : '#F2ECFF', 6));
  g += S.path(`M${-w / 2} 6 L${-w / 2} 30 A${w / 2} 22 0 0 0 ${w / 2} 30 L${w / 2} 6 A${w / 2} 22 0 0 1 ${-w / 2} 6 Z`, { fill: col === LINE ? '#2A1A44' : col, stroke: LINE, 'stroke-width': 4 });
  g += S.ellipse(0, 0, w / 2, 22, ol(empty ? '#C8B8E8' : '#FFFFFF', 6)) + S.ellipse(0, 0, w / 2 - 16, 13, { fill: 'none', stroke: empty ? '#9A8AC0' : '#E0D6F6', 'stroke-width': 4 });
  g += S.rect(-24, 40, 48, 40, 10, ol(empty ? '#9A8AC0' : P.grape, 4)) + T(String(n), 0, 72, 32, '#FFFFFF');
  if (empty) g += T('+', 0, -12, 60, '#FFFFFF', { opacity: 0.6 });
  return S.g(g, tr(x, y, ps));
}
const BASE_SLOTS = [[560, 600, 0.72], [830, 600, 0.72], [1100, 600, 0.72], [1370, 600, 0.72], [420, 820, 0.95], [790, 820, 0.95], [1160, 820, 0.95], [1530, 820, 0.95]];
const DEFAULT_BASE = [{ key: 'scatolino' }, { key: 'frigorifero' }, { key: 'frigorifero' }, { key: 'lampadina' }, { key: 'calzino' }, { key: 'pancakini' }, { key: 'pizzapollo' }, { key: 'tostapane' }];
// gameScreen({ t, w, h, base, cash, cashFrom, cashRoll, belt, lockTimer, event, eventSec, stolen, players, hero, cam, detail,
//   beltSpeed, rebirthBtn, title, hud, playerList }) — Brainrot Base, the in-game view (authored at 1920×1080, scaled into w × h:
//   pass it as a monitor screen function (w, h) => B.gameScreen({ t, w, h, ... }) or draw it full-screen).
//   Sky + clouds, the long conveyor out of the SPAWN portal with creatures riding it (+ price tags), the player's base: a candy
//   checker platform with 8 numbered pedestals (creatures, $/s counters, coins popping on their rhythm), the base gate (pink force
//   field while locked), chibi players; HUD: CASH counter, LOCK BASE button + timer ring, event banner, player list, REBIRTH.
//   base       [{ key, rarity?, perSec? }] in pedestal order (default: the hero's base, Scatolino on #1); null entries = empty
//   cash       number; cashFrom + cashRoll 0..1 roll it
//   belt       [{ key, x, price? }] riders at screen x 0..1920 (move x with t yourself) — default: three riders drifting by
//   lockTimer  seconds left (number) or { value, state: 'locked'|'open' } — the HUD button + the gate field
//   event      null | 'lucky' | 'luckySoon' (eventSec countdown) | 'secret' — sky, belt lights and the banner
//   stolen     0..1 or { k, what, by } — red alarm + STOLEN! banner
//   players    [{ who, i, x, y, run, carry, face, name, flip, s }] chibi avatars (feet in game coords); hero: false hides yours
//   cam        { x, y, zoom } push into the game world (HUD stays)   ·   detail 'lo' = cheaper (no coin pops) for tiny screens
//   center     true = the w × h box is centred on (0, 0) (sets_house screens) instead of starting at (0, 0) (rig/extras devices)
function gameScreen(o = {}) {
  const { t = 0, w = W, h = H, detail = 'hi' } = o;
  const lo = detail === 'lo';
  const ev = o.event || null;
  const lockV = typeof o.lockTimer === 'object' && o.lockTimer ? { value: 60, ...o.lockTimer } : { value: o.lockTimer ?? 42, state: 'locked' };
  const locked = lockV.state !== 'open';
  const stolenK = typeof o.stolen === 'object' && o.stolen ? clamp(o.stolen.k ?? 1, 0, 1) : clamp(o.stolen || 0, 0, 1);
  const base = o.base === undefined ? DEFAULT_BASE : (o.base || []);
  let wd = '';
  // sky
  wd += S.rect(-400, -400, W + 800, H + 800, 0, { fill: ev === 'lucky' || ev === 'luckySoon' ? 'url(#bkSkyLucky)' : ev === 'secret' ? 'url(#bkSkySecret)' : 'url(#bkSkyDay)' });
  if (ev === 'lucky' || ev === 'secret') { const st = []; for (let i = 0; i < 26; i++) st.push([hash(i * 3.3) * W, hash(i * 7.7) * 380, 6 + 6 * bumpK(mod(t * 0.7 + hash(i), 1.5))]); wd += twinklesSoft(st, ev === 'secret' ? '#FF8A9A' : '#FFFFFF', 0.8); }
  // far islands
  wd += S.path('M-100 330 Q200 250 420 300 Q600 240 820 310 Q1100 230 1350 300 Q1600 250 2020 320 L2020 420 L-100 420 Z', { fill: ev === 'secret' ? '#5A1028' : ev ? '#6A3AA8' : '#B7A6F0', opacity: 0.8 });
  if (!lo) for (let i = 0; i < 4; i++) { const cx = mod(hash(i * 5.1) * W + t * (12 + 8 * i), W + 400) - 200; wd += cloud(cx, 110 + i * 46 + hash(i) * 40, 0.55 + 0.25 * hash(i * 2.2), ev === 'secret' ? '#7A3A4A' : ev ? '#8A6AC8' : '#FFFFFF'); }
  // the belt + spawn portal
  const by = 400, bmode = ev === 'lucky' ? 'lucky' : ev === 'secret' ? 'secret' : 'normal';
  const riders = o.belt || [{ key: 'pancakini', x: mod(420 + t * 120, 2100) - 60 }, { key: 'tostapane', x: mod(1100 + t * 120, 2100) - 60 }, { key: 'calzino', x: mod(1700 + t * 120, 2100) - 60 }];
  wd += belt({ path: [{ x: 140, y: by }, { x: W + 120, y: by }], t, width: 92, speed: o.beltSpeed ?? 120, mode: bmode, legs: 70, glow: ev ? 1 : 0.4, radius: 10 });
  for (const it of riders) {
    if (it.x < 100 || it.x > W + 160) continue;
    const inf = info(it.key), R_ = rar(it.rarity || inf.rarity);
    const yb = by - 6 + Math.sin(t * 6 + it.x * 0.05) * 2;
    wd += S.ellipse(it.x, yb, 70, 14, { fill: rarCol(R_, t), opacity: 0.45 });
    wd += creatureFit(it.key, { x: it.x, y: yb, w: 150, h: 130, t, pose: 'belt' });
    if (!lo) {
      const price = it.price || money(Math.max(10, inf.perSec * 12), true);
      const tw = textW(price, 28, 'L') + 40;
      wd += S.g(S.rect(-tw / 2, -20, tw, 40, 14, ol('#FFE14D', 5)) + S.circle(-tw / 2 + 2, 0, 9, ol(rarCol(R_, t), 3)) + T(price, 6, 10, 28, '#2A1640'), tr(it.x, yb - 160));
    }
  }
  // portal
  const pc = ev === 'secret' ? '#FF2E4D' : ev ? rainbowAt(t * 0.3) : P.pink;
  wd += S.path('M20 470 L20 300 Q20 190 140 190 Q260 190 260 300 L260 470 Z', ol(P.grapeD, 8));
  wd += S.path('M50 470 L50 306 Q50 222 140 222 Q230 222 230 306 L230 470 Z', { fill: '#120A26' });
  for (let i = 0; i < 4; i++) { const ph = mod(t * 0.8 + i / 4, 1); wd += S.ellipse(140, 330, 80 * (1 - ph) + 6, 110 * (1 - ph) + 8, { fill: 'none', stroke: i % 2 ? pc : '#FFFFFF', 'stroke-width': 6, opacity: f(ph) }); }
  wd += S.g(S.rect(-90, -26, 180, 52, 18, ol(pc, 6)) + T('SPAWN', 0, 13, 36, '#FFFFFF', stroked(6)), tr(140, 214));
  // base platform
  wd += S.path('M300 500 L1620 500 L2080 1120 L-160 1120 Z', { fill: 'url(#bkChecker)', stroke: LINE, 'stroke-width': 8, 'stroke-linejoin': 'round' });
  wd += S.path('M300 500 L1620 500 L1640 526 L280 526 Z', { fill: '#7E4FC8', stroke: LINE, 'stroke-width': 6 });
  // back fence with the gate in the middle
  let fence = '';
  for (let i = 0; i < 12; i++) { const fx = 330 + i * 112; if (fx > 820 && fx < 1080) continue; fence += S.rect(fx, 450, 74, 62, 14, ol(i % 2 ? P.pink : P.pinkL, 5)); }
  wd += fence + S.rect(836, 430, 26, 90, 8, ol(P.grapeD, 5)) + S.rect(1062, 430, 26, 90, 8, ol(P.grapeD, 5));
  if (locked) {
    const fk = 0.5 + 0.2 * Math.sin(t * 6);
    wd += S.rect(862, 436, 200, 78, 0, { fill: '#FF5FA8', opacity: f(fk * 0.6) }) + S.rect(862, 436, 200, 78, 0, { fill: 'url(#bkStripe)' }) + S.path('M862 450 H1062 M862 476 H1062 M862 500 H1062', ln(3, '#FFFFFF', 0.7));
  } else if (mod(t * 2, 1) < 0.5) wd += S.rect(862, 500, 200, 14, 6, { fill: 'url(#bkHazardY)', stroke: LINE, 'stroke-width': 3 });
  // pedestals (back row first)
  let pedW = '', top = '';
  BASE_SLOTS.forEach(([px, py, ps], i) => {
    const it = base[i] || null;
    if (!it) { pedW += pedestal(px, py, ps, { n: i + 1, empty: true, t }); return; }
    const inf = info(it.key), R_ = rar(it.rarity || inf.rarity), v = it.perSec ?? inf.perSec;
    pedW += pedestal(px, py, ps, { n: i + 1, rarity: R_, t });
    pedW += creatureFit(it.key, { x: px, y: py + 6 * ps, w: 210 * ps, h: 190 * ps, t: t + i * 0.37, pose: 'idle', seed: i });
    const cy = py + 6 * ps - fitHeight(it.key, 210 * ps, 190 * ps) - 34 * ps;
    if (!lo) top += earner({ x: px, y: cy, t, t0: -i * 0.13, period: 1, perSec: v, s: 0.74 * ps, rarity: R_.rank >= 3 ? R_ : null, r: 22 });
    else top += perSec({ x: px, y: cy, value: v, t, s: 0.66 * ps, short: true });
  });
  wd += pedW;
  // players
  const pl = (o.players || []).slice();
  if (o.hero !== false && !pl.some((p) => p.who === 'you')) pl.push({ who: 'you', x: 960, y: 1010, s: 1.05 });
  if (!o.players && !lo) pl.push({ who: 'player', i: 3, x: mod(300 + t * 90, 1500) + 200, y: 470, run: t * 11, s: 0.62, flip: true }, { who: 'player', i: 6, x: 1760 - mod(t * 70, 600), y: 480, run: t * 10, s: 0.62 });
  pl.sort((a, b) => a.y - b.y);
  for (const p of pl) wd += chibiAvatar({ t, ...p, s: p.s ?? 0.9 });
  wd += top;
  // camera
  let world = wd;
  if (o.cam) { const c = o.cam, z = c.zoom || 1; world = S.g(wd, `translate(960 540) scale(${f(z)}) translate(${f(-(c.x ?? 960))} ${f(-(c.y ?? 540))})`); }
  // HUD
  let hud = '';
  if (o.hud !== false) {
    const total = base.reduce((q, it) => q + (it ? (it.perSec ?? info(it.key).perSec) : 0), 0);
    hud += cashCounter({ x: 36, y: 86, value: o.cash ?? 1284730, from: o.cashFrom, roll: o.cashRoll, t, s: 0.78, perSec: total, short: false });
    // lock button
    const lx = 1780, ly = 120, lr = 78;
    const lc = locked ? (lockV.value <= 5 ? P.orange : '#3BD16F') : P.red;
    hud += S.circle(lx + 4, ly + 12, lr, { fill: '#000', opacity: 0.25 }) + S.circle(lx, ly + 9, lr, ol(darker(lc, 0.34), 7)) + S.circle(lx, ly, lr, ol(lc, 7)) + S.path(`M${lx - lr * 0.6} ${ly - lr * 0.55} Q${lx} ${ly - lr * 0.95} ${lx + lr * 0.6} ${ly - lr * 0.55}`, ln(9, '#FFFFFF', 0.35));
    const fr = locked ? clamp(lockV.value / 60, 0, 1) : 0;
    hud += S.circle(lx, ly, lr - 14, ln(10, '#1B1030', 0.5));
    if (fr > 0.001) { const a1 = -Math.PI / 2 + fr * Math.PI * 2; hud += fr > 0.999 ? S.circle(lx, ly, lr - 14, ln(10, '#FFFFFF')) : S.path(`M${lx} ${ly - lr + 14} A${lr - 14} ${lr - 14} 0 ${fr > 0.5 ? 1 : 0} 1 ${f(lx + Math.cos(a1) * (lr - 14))} ${f(ly + Math.sin(a1) * (lr - 14))}`, ln(10, '#FFFFFF')); }
    hud += padlock(lx, ly - 10, 0.62, locked ? 0 : 1, locked ? P.gold : '#C9CED8');
    hud += T(locked ? timerText(lockV.value) : 'OPEN!', lx, ly + 52, 34, '#FFFFFF', stroked(7));
    hud += S.g(S.rect(-96, -22, 192, 44, 16, ol('#1B1030', 5)) + TF(locked ? 'BASE LOCKED' : 'LOCK BASE', 0, 9, 24, locked ? '#9CF7C8' : '#FF8A9A', { 'letter-spacing': 1 }), tr(lx, ly + lr + 36));
    // player list
    const plist = o.playerList || [['you', 'YOU'], ['chase', 'xX_Chase_Xx'], ['mia', 'MiaReads'], [{ i: 3 }, 'n00bSlayer']];
    let pg = jelly(0, 0, 270, 40 + plist.length * 46, 20, '#2A1650', { lip: 6, line: 5, glossOp: 0.12, fill: 'url(#bkPanel)' }) + TF('PLAYERS', 135, 30, 20, P.pinkL, { 'letter-spacing': 3 });
    plist.forEach(([who, nm], i) => { const L_ = avatarLook(typeof who === 'string' ? who : 'player', who.i || i); pg += S.rect(16, 44 + i * 46, 30, 30, 8, ol(L_.skin, 3)) + S.rect(16, 44 + i * 46, 30, 10, 4, { fill: L_.hair }) + TF(nm, 58, 66 + i * 46, 22, L_.tagCol, { 'text-anchor': 'start' }); });
    hud += S.g(pg, tr(1660, 300, 0.85));
    if (o.rebirthBtn !== false) { const rb = rainbowPaint(t, 1600, 1880, 0.4); hud += rb.def + button({ x: 1740, y: 990, w: 260, h: 74, label: 'REBIRTH', col: '#C04BFF', fill: rb.url, size: 38 }); }
    if (o.title !== false) hud += logo({ x: 300, y: 1000, s: 0.42, t });
    // events
    if (ev === 'lucky') hud += luckyHour({ x: 960, y: 140, s: 0.62, t });
    else if (ev === 'luckySoon') hud += luckyHour({ x: 960, y: 140, s: 0.62, t, countdown: o.eventSec ?? 10 });
    else if (ev === 'secret') hud += secretWarning({ x: 960, y: 150, s: 0.7, t });
    if (stolenK > 0) {
      const so = typeof o.stolen === 'object' ? o.stolen : {};
      hud += baseAlarm({ t, k: stolenK }) + stolenBanner({ x: 960, y: 300, s: 0.72, t, k: so.k ?? stolenK, what: so.what || 'frigorifero', by: so.by });
    }
  }
  const out = world + hud;
  const c0 = o.center ? `translate(${f(-w / 2)} ${f(-h / 2)}) ` : '';
  if (w === W && h === H && !c0) return out;
  return S.g(out, `${c0}scale(${f(w / W)} ${f(h / H)})`);
}

// @@EXPORTS
module.exports = {
  DEFS, W, H, LINE, P, RAR, RAR_ORDER, RAINBOW, INFO, AVATARS,
  fitHeight, rar, rarCol, rainbowAt, hsl2hex, info, money, perSecText, esc, T, TF, T6, stroked, hash, seg, clamp, lerp, ease, mod, bumpK, textW, wrap, fitText,
  jelly, button, chunky, brainIcon, logo, coin, coinFlat, twinkles, creature, creatureFit, anchor, sizeOf, chibiAvatar, avatarLook,
  raysD, rainbowPaint, glowBox, rarityBadge, moneyChip, card, nameplate, rarityLadder, syllables, chant,
  BELT_MODE, belt, beltFromScreen, beltGeom, beltPoint, beltLength, beltU, beltPart,
  timerText, padlock, lockTimer, stolenBanner, baseAlarm, laserGrid, nextSpawn, clover, luckyHour, secretWarning,
  wlStamp, tradeWindow, wOrL, rentalTag, rebirthIcon, rebirthDialog, rebirthWave, rebirthReward, TICKER, newsFrame, typedFromLine, systemMsg,
  cloud, pedestal, BASE_SLOTS, DEFAULT_BASE, gameScreen,
  perSec, cashPop, coinPop, popRhythm, rhythmBump, earner, coinFly, coinFlyPos, coinFountain, coinBurst, coinRain, coinPile, coinStack, coinFlood, coinRiver, cashCounter, richMeter, smoothD,
};
