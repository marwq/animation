// Looks for "What If Your BRAINROTS Came to Life?", built on looks .. looks7 the way looks7 built on looks6:
//  * hair / headgear: Lulu's two "palm-tree" pigtails + bangs, Dad's short auburn cut (cowlick, sideburns), Mia's afro puffs
//    with teal scrunchies, Chase's backwards cap (strap opening + blond tufts) and his messy cap-off hair, Mr. Grubb's floppy
//    gardening hat (grey tufts, big ears), the news anchor's glossy helmet hair (comes apart with STATE8.losing), the disguise
//    headgear (pizza cap, bucket hat, knit beanie) and the crowd extras' caps / sweatband
//  * face accessories: Dad's short boxed beard + chunky brows, Grubb's bulbous nose + bushy moustache + bushy brows, Mia's
//    round tortoiseshell glasses, Chase's freckles + the UPSIDE-DOWN fake moustache, Lulu's rosy cheeks + welling tears
//  * outfits: the hero's new pajamas (navy with gold coins + tiny box-cats), Lulu's yellow raincoat (peter-pan collar, toggles,
//    hood, A-line skirt), Dad's round-bellied Nordic moose sweater, Dad's plaid flannel pajamas, Mia's mustard hoodie with a
//    kangaroo pocket (+ the tiny box-cat keychain), Chase's two-tone lightning windbreaker, the pizza polo, overalls (window
//    cleaner / plumber), Grubb's cardigan over a checked shirt, the anchor's suit + tie (loosens with STATE8.losing), the
//    delivery polo, the jogger's tank top, the mail carrier's shirt
//  * a body-part set: bendable arms (looks7 rules) with sleeve patterns, lightning stripes and gloves; legs with patterns,
//    side stripes, shorts and new shoes (light-up sneakers, high-tops, chunky sneakers, moccasin slippers, wellies, dress shoes)
// dress8(design) swaps a dress7 design's body parts for the looks8 ones (unknown tops fall back to looks7..4) and adds the new
// accessories to the side and back views. Per-draw options go through STATE8 (set by cast.js around one draw, then reset).
'use strict';

const S = require('./svg');
const C = require('./palette');
const F = require('./face');
const L = require('./looks');
const L2 = require('./looks2');
const L3 = require('./looks3');
const L5 = require('./looks5');
const L6 = require('./looks6');
const L7 = require('./looks7');
const { bentLimb } = require('./body');
const { f, clamp } = S;

const SW = C.lineW;
const LINE = C.line;
const outline = (fill, w = SW) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const lineOnly = (w = SW, color = LINE) => ({ fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const P = (p) => `${f(p[0])} ${f(p[1])}`;
const poly = (pts, r = 6) => S.roundedPath(pts, r);
const mapPoly = (fn, pts, r) => poly(pts.map(fn), r);
const ID = (p) => p;
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clipped = (d, fill, inner, w = SW) => {
  const id = S.uid('l8');
  return S.clipDef(id, S.path(d)) + S.path(d, { fill }) + (inner ? S.g(inner, null, { 'clip-path': `url(#${id})` }) : '') + (w ? S.path(d, outline('none', w)) : '');
};
const txt = (s, x, y, size, fill, extra = {}) => S.el('text', { x, y, 'font-family': 'Lilita One, sans-serif', 'font-size': size, fill, 'text-anchor': 'middle', ...extra }, s);
const hm = L5.hm;
const { puffs } = L3;
const { shadeHex, mixHex, band } = L6;
const stitch = (col, w = 3.5, dash = '8 6') => ({ fill: 'none', stroke: col, 'stroke-width': w, 'stroke-dasharray': dash, 'stroke-linecap': 'round' });
const dotD = (x, y, r) => `M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z `;
const curlMarks = (pts, r, w = 4.5, col = LINE) => S.path(pts.map(([x, y, rr = r]) => `M${f(x - rr * 0.42)} ${f(y + 3)} Q${f(x)} ${f(y - rr * 0.55)} ${f(x + rr * 0.4)} ${f(y + 5)}`).join(' '), lineOnly(w, col));
function scatter(x0, x1, y0, y1, n, seed, fn) { let o = ''; for (let i = 0; i < n; i++) o += fn(x0 + hash(seed + i * 3.7) * (x1 - x0), y0 + hash(seed * 2 + i * 7.3) * (y1 - y0), i); return o; }
// an even, jittered grid (patterns that must not clump): fn(x, y, i)
function grid(x0, x1, y0, y1, gx, gy, seed, fn) {
  let o = '', i = 0;
  for (let y = y0, r = 0; y <= y1; y += gy, r++) for (let x = x0 + (r % 2 ? gx / 2 : 0); x <= x1; x += gx, i++) o += fn(x + (hash(seed + i) - 0.5) * gx * 0.3, y + (hash(seed * 3 + i) - 0.5) * gy * 0.25, i);
  return o;
}
function ribs(x0, x1, y0, y1, gap, col, w = 3) { let d = ''; for (let x = x0; x <= x1; x += gap) d += `M${f(x)} ${f(y0)} L${f(x)} ${f(y1)} `; return S.path(d, lineOnly(w, col)); }
const hem = (B, W, col, h = 26) => S.rect(-W - 30, B - h, 2 * W + 60, h + 4, 0, { fill: col }) + S.path(`M${-W - 30} ${B - h} L${W + 30} ${B - h}`, lineOnly(4));
const quad = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

// per-draw options (set by cast.js around one draw call, then reset)
//   t: time (blinking shoe lights, swinging keychain), losing 0..1 (anchor), parmesan 0..1 (Grubb), keychain (Mia's pocket one
//   is hidden while she holds it out), tears 0..1 (Lulu's welling eyes), backpack (Chase)
const STATE8 = { t: 0, losing: 0, parmesan: 0, keychain: true, tears: 0 };

// ====================================================================== SMALL SHAPES
// a curved tapered leaf / lock of hair along a quadratic centreline b -> c -> e (w = max width)
function leaf(b, c, e, w, fill, mid, sw = 6) {
  const N = 10, Lp = [], Rp = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = quad(b, c, e, u);
    const dx = 2 * (1 - u) * (c[0] - b[0]) + 2 * u * (e[0] - c[0]), dy = 2 * (1 - u) * (c[1] - b[1]) + 2 * u * (e[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const k = u < 0.32 ? 0.62 + 0.38 * (u / 0.32) : Math.pow(Math.max(0, (1 - u) / 0.68), 0.85);
    const ww = (w * k) / 2;
    Lp.push([p[0] + nx * ww, p[1] + ny * ww]);
    Rp.push([p[0] - nx * ww, p[1] - ny * ww]);
  }
  const d = poly([...Lp, ...Rp.slice(0, -1).reverse()], 5);
  let o = S.path(d, outline(fill, sw));
  if (mid) { const m1 = quad(b, c, e, 0.08), m2 = quad(b, c, e, 0.45), m3 = quad(b, c, e, 0.78); o += S.path(`M${P(m1)} Q${P(m2)} ${P(m3)}`, lineOnly(4, mid)); }
  return o;
}
// a fluffy round puff (afro puff, bushy tuft): a ring of bumps around a centre
function puffBall(cx, cy, R, fill, n = 10, seed = 1, w = 6) {
  const cs = [[cx, cy, R * 0.74]];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + seed; const rr = R * (0.36 + 0.06 * hash(seed + i)); cs.push([cx + Math.cos(a) * (R - rr), cy + Math.sin(a) * (R - rr) * 0.96, rr]); }
  return puffs(cs, fill, w);
}
function ear8(x, y, sx, skin, inner, s = 1) {
  return S.g(S.path('M0 -40 Q32 -46 36 -4 Q38 36 4 42 Q-6 42 -6 28 L-6 -28 Q-6 -40 0 -40 Z', outline(skin, 6)) + S.path('M6 -22 Q22 -20 22 0 Q20 18 8 20', lineOnly(5, inner)), `translate(${f(x)} ${f(y)}) scale(${f(sx * s)} ${f(s)})`);
}
// a lightning bolt (logos, stripes) centred on (x, y), height h
function bolt(x, y, h, fill, rot = 0, sw = 5) {
  const k = h / 60;
  return S.path('M6 -30 L-16 4 L-2 4 L-8 30 L18 -6 L4 -6 Z', { ...outline(fill, sw / k), transform: `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(k)})` });
}
// the tiny cardboard box-cat (Scatolino motif: pajama print, Mia's keychain, Lulu's drawing)
function boxCat(x, y, s = 1, opts = {}) {
  const col = opts.col || '#D9A060', sh = opts.shade || '#B47A3E', sw = opts.sw ?? 5;
  let o = S.path('M-24 -14 L-20 -34 L-8 -18 Z M24 -14 L20 -34 L8 -18 Z', outline(col, sw)) + S.path(poly([[-26, -18], [26, -18], [26, 22], [-26, 22]], 6), outline(col, sw));
  o += S.path('M-26 -4 L26 -4', lineOnly(sw * 0.7, sh));
  if (opts.face !== false) o += S.circle(-9, 6, 3.6, { fill: LINE }) + S.circle(9, 6, 3.6, { fill: LINE }) + S.path('M-4 13 Q0 16 4 13', lineOnly(2.5));
  return S.g(o, `translate(${f(x)} ${f(y)}) scale(${f(s)})`);
}
function coinIcon(x, y, r, fill = '#FFC93C', rim = '#E09A00') {
  return S.circle(x, y, r, outline(fill, Math.max(2.5, r * 0.22))) + S.circle(x, y, r * 0.6, { fill: 'none', stroke: rim, 'stroke-width': Math.max(1.5, r * 0.16) });
}

// ====================================================================== HAIR / HEADGEAR (registered into L.HAIR)
// --- LULU: bangs + two "palm-tree" pigtails on top (locks spraying out of a pink double-bobble tie)
const LULU_LOCKS = [ // [control, end, width] relative to the tie, for the screen-right pigtail (mirrored for the left)
  [[-24, -84], [-96, -104], 40],  // up, curling inward
  [[96, -6], [138, 66], 38],      // out and drooping
  [[82, -60], [170, -50], 44],    // out
  [[60, -110], [132, -140], 44],  // up and out
  [[10, -116], [30, -186], 44],   // straight up
];
function palmTuft(x, y, sx, c, scale = 1) {
  const col = c.hair, mid = c.hairShade;
  let o = '';
  for (const [cc, e, w] of LULU_LOCKS) o += leaf([x, y - 4], [x + sx * cc[0] * scale, y + cc[1] * scale], [x + sx * e[0] * scale, y + e[1] * scale], w * scale, col, mid);
  const tie = c.tie || '#FF5FA0';
  o += S.ellipse(x, y + 10, 34 * scale, 15 * scale, outline(shadeHex(tie, 0.82), 5));
  for (const dx of [-19, 19]) o += S.circle(x + dx * scale, y + 4, 19 * scale, outline(tie, 5)) + S.circle(x + dx * scale - 6, y - 3, 5.5 * scale, { fill: '#FFFFFF', opacity: 0.85 });
  return o;
}

// --- forward caps (pizza / delivery / mail): crown + logo + brim; c.cap, c.capShade, c.capBrim, c.capPanel, logo(x, y, k)
function capEntry(logo, opts = {}) {
  const tuft = opts.tuft !== false;
  return {
    browY: -772, nametagY: -1100, fill: 'cap',
    behind(hair, feat, c) { return tuft ? S.path(mapPoly(hair, [[-160, -840], [160, -840], [172, -760], [156, -708], [-156, -708], [-172, -760]], 16), outline(c.hair)) : ''; },
    front: (hair) => mapPoly(hair, [[-166, -828], [-168, -896], [-140, -970], [-70, -1018], [0, -1028], [70, -1018], [140, -970], [168, -896], [166, -828]], 30),
    details(hair, feat, c, shade) {
      let o = '';
      if (c.capPanel) o += S.path(mapPoly(feat, [[-86, -840], [86, -840], [76, -980], [-76, -980]], 30), { fill: c.capPanel });
      o += S.path(`M${P(hair([0, -1026]))} L${P(hair([0, -990]))} M${P(hair([-90, -1000]))} Q${P(hair([-120, -930]))} ${P(hair([-120, -850]))} M${P(hair([90, -1000]))} Q${P(hair([120, -930]))} ${P(hair([120, -850]))}`, lineOnly(4, c.capShade));
      if (shade) o += S.path(`M${P(hair([-140, -930]))} Q${P(hair([-90, -1006]))} ${P(hair([-10, -1018]))}`, lineOnly(15, '#FFFFFF44'));
      const lg = feat([0, -918]);
      if (logo) o += logo(lg[0], lg[1], 1);
      return o;
    },
    over(hair, feat, c) {
      let o = '';
      if (tuft) for (const x of [-120, -92]) { const p = feat([x, -812]); o += S.path(`M${f(p[0] - 16)} ${f(p[1] - 6)} L${f(p[0] - 2)} ${f(p[1] + 26)} L${f(p[0] + 16)} ${f(p[1] - 6)} Z`, outline(c.hair, 5)); }
      o += S.path(mapPoly(hair, [[-168, -858], [168, -858], [168, -826], [-168, -826]], 8), outline(c.capShade));
      o += S.path(`M${P(hair([-182, -834]))} Q${P(feat([0, -856]))} ${P(hair([182, -834]))} Q${P(feat([0, -772]))} ${P(hair([-182, -834]))} Z`, outline(c.capBrim || c.capShade));
      o += S.path(`M${P(hair([-150, -826]))} Q${P(feat([0, -802]))} ${P(hair([150, -826]))}`, lineOnly(6, '#00000022'));
      o += S.circle(...hair([0, -1028]), 11, outline(c.capShade, 4));
      return o;
    },
    side: () => poly([[-168, -832], [-162, -924], [-100, -1002], [20, -1030], [120, -1002], [166, -924], [170, -832]], 26),
    sideOver(c) {
      let o = tuft ? S.path(poly([[30, -836], [172, -836], [186, -730], [160, -700], [110, -712], [60, -760]], 14), outline(c.hair)) : '';
      o += S.path(poly([[-170, -862], [172, -862], [172, -830], [-170, -830]], 8), outline(c.capShade));
      o += S.path(poly([[-166, -854], [-300, -844], [-316, -828], [-292, -818], [-160, -824]], 12), outline(c.capBrim || c.capShade));
      if (logo) o += logo(-96, -930, 0.75);
      return o;
    },
    back: () => poly([[-166, -828], [-168, -896], [-140, -970], [-70, -1018], [0, -1028], [70, -1018], [140, -970], [168, -896], [166, -828]], 30),
    backOver(c) {
      let o = tuft ? S.path(poly([[-150, -830], [150, -830], [160, -730], [0, -716], [-160, -730]], 18), outline(c.hair)) : '';
      o += S.path('M-60 -828 Q0 -900 60 -828 Z', outline(shadeHex(c.cap, 0.7), 5)) + S.rect(-70, -838, 140, 16, 6, outline(c.capShade, 4));
      return o;
    },
  };
}
const pizzaLogo = (x, y, k) => S.g(S.circle(0, 0, 40, outline('#FFFFFF', 6)) + S.path('M-22 -16 L22 -16 L0 30 Z', outline('#FFC24A', 4.5)) + S.path('M-22 -16 Q0 -26 22 -16', lineOnly(7, '#E8A040')) + S.circle(-6, -4, 5, { fill: '#E8453C' }) + S.circle(7, 4, 5, { fill: '#E8453C' }) + S.circle(-1, 15, 4, { fill: '#E8453C' }), `translate(${f(x)} ${f(y)}) scale(${f(k)})`);
const zoomLogo = (x, y, k) => S.g(S.circle(0, 0, 40, outline('#FFFFFF', 6)) + S.path(poly([[-16, -14], [20, -14], [20, 18], [-16, 18]], 4), outline('#D9A060', 4)) + S.path('M-16 -2 L20 -2', lineOnly(3, '#A8763C')) + S.path('M-34 -8 L-24 -8 M-36 4 L-24 4 M-32 14 L-24 14', lineOnly(4, '#1FA38A')), `translate(${f(x)} ${f(y)}) scale(${f(k)})`);
const mailLogo = (x, y, k) => S.g(S.circle(0, 0, 40, outline('#FFFFFF', 6)) + S.path(poly([[-22, -14], [22, -14], [22, 16], [-22, 16]], 4), outline('#FFFFFF', 4)) + S.path('M-22 -14 L0 4 L22 -14', lineOnly(4)) + S.path('M-30 -24 L30 -24', lineOnly(0)), `translate(${f(x)} ${f(y)}) scale(${f(k)})`);

Object.assign(L.HAIR, {
  luluPalms: {
    browY: -836, nametagY: -1160,
    behind(hair, feat, c) { return S.path(mapPoly(hair, [[-164, -880], [164, -880], [172, -724], [150, -690], [-150, -690], [-172, -724]], 26), outline(c.hairShade)); },
    front: (hair, feat) => poly([...[[-152, -736], [-162, -862], [-124, -946], [-44, -988], [44, -988], [124, -946], [162, -862], [152, -736]].map(hair),
      ...[[136, -738], [132, -798], [106, -812], [70, -804], [36, -816], [0, -806], [-36, -816], [-70, -804], [-106, -812], [-132, -798], [-136, -738]].map(feat)], 10),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-60, -822]))} Q${P(hair([-80, -900]))} ${P(hair([-98, -948]))} M${P(feat([60, -822]))} Q${P(hair([80, -900]))} ${P(hair([98, -948]))} M${P(feat([0, -820]))} Q${P(hair([0, -900]))} ${P(hair([-20, -972]))}`, lineOnly(4.5, c.hairShade));
      if (shade) o += S.path(`M${P(hair([-130, -900]))} Q${P(hair([-80, -966]))} ${P(hair([0, -976]))}`, lineOnly(14, c.hairHi));
      return o;
    },
    over(hair, feat, c) { return palmTuft(...hair([-98, -956]), -1, c) + palmTuft(...hair([98, -956]), 1, c); },
    side: () => poly([[-180, -806], [-168, -902], [-100, -974], [20, -996], [130, -962], [176, -862], [178, -704], [150, -684], [92, -690], [72, -780], [-10, -800], [-110, -800]], 16),
    sideOver: (c) => palmTuft(70, -968, 1, c, 0.92) + palmTuft(-14, -984, -1, c),
    back: () => poly([[-160, -700], [-166, -880], [-110, -962], [0, -990], [110, -962], [166, -880], [160, -700], [100, -684], [0, -690], [-100, -684]], 24),
    backOver: (c) => S.path('M-90 -720 Q-70 -840 -96 -940 M90 -720 Q70 -840 96 -940 M0 -700 L0 -960', lineOnly(4, shadeHex(c.hairShade, 0.85))) + palmTuft(-100, -952, -1, c) + palmTuft(100, -952, 1, c),
  },

  dadShort: {
    browY: -800, nametagY: -1080,
    front: (hair, feat) => poly([...[[-150, -716], [-158, -868], [-118, -946], [-40, -972], [50, -970], [124, -946], [158, -872], [150, -716]].map(hair),
      ...[[138, -716], [134, -826], [104, -852], [40, -858], [-22, -852], [-48, -866], [-92, -848], [-132, -826], [-138, -716]].map(feat)], 10),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-48, -864]))} Q${P(hair([-62, -920]))} ${P(hair([-56, -968]))} M${P(feat([30, -858]))} Q${P(hair([70, -910]))} ${P(hair([130, -930]))} M${P(feat([90, -850]))} Q${P(hair([130, -880]))} ${P(hair([152, -860]))} M${P(feat([-100, -846]))} Q${P(hair([-130, -880]))} ${P(hair([-150, -870]))}`, lineOnly(4.5, c.hairShade));
      if (shade) o += S.path(`M${P(hair([-110, -930]))} Q${P(hair([-40, -968]))} ${P(hair([40, -964]))}`, lineOnly(13, c.hairHi));
      return o;
    },
    over(hair, feat, c) {
      const b = hair([20, -966]);
      return S.path(`M${f(b[0] - 18)} ${f(b[1] + 4)} Q${f(b[0] - 14)} ${f(b[1] - 40)} ${f(b[0] + 28)} ${f(b[1] - 44)} Q${f(b[0] + 12)} ${f(b[1] - 28)} ${f(b[0] + 16)} ${f(b[1] + 2)} Z`, outline(c.hair, 5));
    },
    side: () => poly([[-170, -818], [-152, -920], [-60, -974], [60, -974], [150, -932], [172, -820], [168, -708], [130, -696], [92, -760], [52, -770], [46, -700], [16, -700], [12, -800], [-80, -822]], 14),
    sideOver: (c) => S.path('M-12 -974 Q-10 -1016 30 -1020 Q16 -1004 20 -972', outline(c.hair, 5)),
    back: () => poly([[-158, -720], [-164, -872], [-110, -952], [0, -974], [110, -952], [164, -872], [158, -720], [90, -704], [0, -712], [-90, -704]], 24),
    backOver: (c) => S.path('M-120 -740 Q-110 -840 -60 -930 M0 -720 L10 -950 M120 -740 Q110 -840 60 -930', lineOnly(4, c.hairShade)),
  },

  miaPuffs: {
    browY: -800, nametagY: -1140,
    behind(hair, feat, c) {
      let o = '';
      for (const sx of [-1, 1]) {
        const p = hair([sx * 170, -948]);
        o += puffBall(p[0], p[1], 96, c.hair, 11, sx > 0 ? 2 : 5) + curlMarks([[p[0] - 40, p[1] - 30], [p[0] + 30, p[1] - 44], [p[0] - 10, p[1] + 10], [p[0] + 44, p[1] + 20], [p[0] - 50, p[1] + 40]], 28, 4, c.hairHi);
      }
      return o;
    },
    front: (hair, feat) => poly([...[[-152, -742], [-160, -866], [-122, -946], [-44, -980], [44, -980], [122, -946], [160, -866], [152, -742]].map(hair),
      ...[[138, -744], [136, -806], [110, -838], [56, -856], [0, -862], [-56, -856], [-110, -838], [-136, -806], [-138, -744]].map(feat)], 10),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-90, -848]))} Q${P(hair([-104, -906]))} ${P(hair([-132, -934]))} M${P(feat([-30, -860]))} Q${P(hair([-50, -930]))} ${P(hair([-110, -960]))} M${P(feat([90, -848]))} Q${P(hair([104, -906]))} ${P(hair([132, -934]))} M${P(feat([30, -860]))} Q${P(hair([50, -930]))} ${P(hair([110, -960]))}`, lineOnly(4, c.hairHi));
      if (shade) o += S.path(`M${P(hair([-60, -960]))} Q${P(hair([0, -982]))} ${P(hair([60, -960]))}`, lineOnly(12, c.hairHi));
      return o;
    },
    over(hair, feat, c) {
      let o = '';
      for (const sx of [-1, 1]) {
        const p = hair([sx * 128, -912]);
        o += S.g(S.ellipse(0, 0, 34, 20, outline(c.scrunchie || '#2BB5A0', 5)) + S.path('M-20 -8 q6 8 0 16 M0 -12 q6 12 0 24 M20 -8 q-6 8 0 16', lineOnly(3.5, shadeHex(c.scrunchie || '#2BB5A0', 0.78))), `translate(${P(p)}) rotate(${sx * 40})`);
        const e = feat([sx * 132, -752]);
        o += S.path(`M${f(e[0])} ${f(e[1] - 8)} q${sx * 14} 6 ${sx * 6} 18 q${-sx * 10} 6 ${-sx * 14} -4`, lineOnly(4.5, c.hair));
      }
      return o;
    },
    side: () => poly([[-170, -812], [-152, -920], [-60, -978], [60, -978], [150, -930], [170, -820], [166, -716], [128, -704], [96, -770], [20, -800], [-80, -818]], 14),
    sideBehind: (c) => puffBall(96, -980, 98, c.hair, 11, 3) + puffBall(20, -1000, 92, shadeHex(c.hair, 0.8), 10, 7),
    sideOver: (c) => S.g(S.ellipse(0, 0, 34, 20, outline(c.scrunchie || '#2BB5A0', 5)), 'translate(46 -930) rotate(60)') + S.path('M-150 -760 q-14 6 -6 18', lineOnly(4.5, c.hair)),
    back: () => poly([[-158, -712], [-164, -872], [-110, -956], [0, -980], [110, -956], [164, -872], [158, -712], [90, -700], [0, -706], [-90, -700]], 24),
    backOver(c) {
      let o = S.path('M-120 -730 Q-120 -840 -150 -920 M0 -706 L0 -970 M120 -730 Q120 -840 150 -920', lineOnly(4, c.hairHi));
      for (const sx of [-1, 1]) o += puffBall(sx * 170, -948, 96, c.hair, 11, sx > 0 ? 2 : 5) + S.g(S.ellipse(0, 0, 34, 20, outline(c.scrunchie || '#2BB5A0', 5)), `translate(${sx * 120} -904) rotate(${-sx * 40})`);
      return o;
    },
  },

  // Chase: a backwards cap (strap opening at the forehead, the brim peeking up behind), blond tufts
  chaseBackCap: {
    browY: -778, nametagY: -1100, fill: 'cap',
    behind(hair, feat, c) {
      let o = '';
      for (const sx of [-1, 1]) o += S.path(mapPoly(hair, [[sx * 150, -840], [sx * 182, -808], [sx * 160, -800], [sx * 186, -764], [sx * 156, -764], [sx * 168, -728], [sx * 140, -740]], 4), outline(c.hair, 6));
      return o;
    },
    front: (hair, feat) => poly([...[[-160, -806], [-162, -900], [-124, -972], [-44, -1004], [44, -1004], [124, -972], [162, -900], [160, -806]].map(hair), ...[[150, -808], [100, -828], [46, -836], [-46, -836], [-100, -828], [-150, -808]].map(feat)], 16),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-48, -834]))} L${P(feat([-48, -866]))} Q${P(feat([0, -918]))} ${P(feat([48, -866]))} L${P(feat([48, -834]))} Z`, outline(c.hair, 5)) + S.path(`M${P(feat([-20, -870]))} q10 -18 24 -6 M${P(feat([6, -884]))} q12 -10 22 4`, lineOnly(4, c.hairShade));
      o += S.path(`M${P(hair([0, -1004]))} Q${P(hair([-70, -950]))} ${P(hair([-96, -836]))} M${P(hair([0, -1004]))} Q${P(hair([70, -950]))} ${P(hair([96, -836]))}`, lineOnly(4, c.capShade));
      if (shade) o += S.path(`M${P(hair([-140, -910]))} Q${P(hair([-96, -986]))} ${P(hair([-20, -1000]))}`, lineOnly(15, '#FFFFFF44'));
      return o;
    },
    over(hair, feat, c) {
      // blond fringe poking out under the cap's edge, then the snapback strap across the opening
      let o = S.path(poly([[-134, -816], [-120, -800], [-98, -824], [-76, -802], [-54, -828], [-30, -806], [-8, -832], [14, -808], [38, -832], [60, -806], [84, -826], [104, -804], [126, -818], [140, -808], [100, -834], [0, -842], [-100, -834], [-140, -808]].map(feat), 4), outline(c.hair, 5));
      o += S.path(mapPoly(feat, [[-52, -852], [52, -852], [52, -834], [-52, -834]], 6), outline(c.strap || '#2A2A35', 4)) + S.path(`M${P(feat([-30, -843]))} h0.1 M${P(feat([-10, -843]))} h0.1 M${P(feat([10, -843]))} h0.1`, lineOnly(7, '#8A8AA0'));
      o += S.circle(...hair([0, -1004]), 11, outline(c.capShade, 4));
      return o;
    },
    side: () => poly([[-172, -812], [-162, -912], [-90, -992], [30, -1012], [130, -974], [170, -880], [168, -806]], 24),
    sideOver(c) {
      let o = S.path(poly([[150, -870], [296, -858], [306, -834], [282, -824], [150, -836]], 10), outline(c.capBrim));
      o += S.path(poly([[-176, -820], [-206, -800], [-174, -792], [-196, -756], [-156, -772], [-146, -812]], 4), outline(c.hair, 5));
      o += S.path(poly([[120, -810], [178, -804], [184, -744], [156, -752], [164, -712], [120, -744]], 4), outline(c.hair, 5));
      o += S.circle(-60, -1000, 10, outline(c.capShade, 4)) + S.path('M-60 -1000 Q-130 -950 -150 -830', lineOnly(4, c.capShade));
      return o;
    },
    back: () => poly([[-160, -806], [-162, -900], [-124, -972], [-44, -1004], [44, -1004], [124, -972], [162, -900], [160, -806]], 16),
    backOver(c) {
      let o = S.path(poly([[-150, -806], [150, -806], [156, -730], [100, -740], [60, -712], [0, -736], [-60, -712], [-100, -740], [-156, -730]], 6), outline(c.hair, 6));
      o += S.path('M-176 -820 Q0 -872 176 -820 L164 -786 Q0 -830 -164 -786 Z', outline(c.capBrim, 6));
      o += S.path('M0 -1004 Q-70 -950 -96 -840 M0 -1004 Q70 -950 96 -840', lineOnly(4, c.capShade)) + bolt(0, -912, 92, c.capLogo || '#FFE14D', 8) + S.circle(0, -1004, 11, outline(c.capShade, 4));
      return o;
    },
  },

  // Chase with the cap off (the humble ending): messy blond spikes, flattened a bit on top ("cap hair")
  chaseMessy: {
    browY: -790, nametagY: -1100,
    front: (hair, feat) => poly([...[[-152, -770], [-170, -884], [-142, -926], [-150, -980], [-92, -962], [-56, -1018], [-8, -976], [40, -1026], [72, -976], [128, -1000], [124, -946], [172, -916], [160, -858], [152, -770]].map(hair),
      ...[[138, -772], [134, -830], [100, -856], [60, -846], [30, -868], [-10, -850], [-50, -866], [-90, -846], [-132, -830], [-138, -772]].map(feat)], 6),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-40, -862]))} L${P(hair([-60, -960]))} M${P(feat([30, -866]))} L${P(hair([40, -990]))} M${P(feat([100, -850]))} L${P(hair([120, -960]))}`, lineOnly(4, c.hairShade));
      if (shade) o += S.path(`M${P(hair([-120, -920]))} Q${P(hair([-60, -960]))} ${P(hair([0, -950]))}`, lineOnly(12, c.hairHi));
      return o;
    },
    side: () => poly([[-176, -820], [-198, -860], [-160, -900], [-150, -962], [-80, -950], [-40, -1018], [20, -968], [90, -1006], [110, -948], [176, -926], [160, -868], [190, -820], [170, -720], [130, -710], [90, -780], [-20, -810], [-100, -830]], 6),
    back: () => poly([[-160, -720], [-168, -880], [-140, -926], [-150, -980], [-80, -964], [-40, -1016], [10, -980], [60, -1020], [90, -966], [150, -990], [140, -930], [170, -880], [160, -720], [100, -704], [40, -724], [0, -700], [-40, -724], [-100, -704]], 6),
    backOver: (c) => S.path('M-90 -730 L-110 -900 M0 -720 L10 -960 M90 -730 L110 -900', lineOnly(4, c.hairShade)),
  },

  // Mr. Grubb: a floppy canvas gardening hat (band + seed packet + sprig), grey tufts, big ears; parmesan snow with STATE8
  grubbHat: {
    browY: -784, nametagY: -1120, fill: 'hat',
    behind(hair, feat, c) {
      let o = '';
      for (const sx of [-1, 1]) { const e = hair([sx * 146, -712]); o += ear8(e[0], e[1], sx, c.skin, c.skinShade2 || shadeHex(c.skin, 0.8)); }
      for (const sx of [-1, 1]) o += puffs([[sx * 150, -800, 26], [sx * 164, -768, 24], [sx * 152, -738, 18]].map(([x, y, r]) => [...hair([x, y]), r]), c.hair, 6);
      return o;
    },
    front: (hair) => mapPoly(hair, [[-150, -852], [-148, -932], [-118, -990], [-50, -1016], [50, -1016], [118, -990], [148, -932], [150, -852]], 24),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(hair([-160, -884]))} Q${P(hair([0, -900]))} ${P(hair([160, -884]))} L${P(hair([160, -852]))} Q${P(hair([0, -868]))} ${P(hair([-160, -852]))} Z`, { fill: c.hatBand });
      o += S.path(`M${P(hair([-130, -910]))} Q${P(hair([0, -926]))} ${P(hair([130, -910]))} M${P(hair([-110, -960]))} Q${P(hair([0, -978]))} ${P(hair([110, -960]))}`, stitch(shadeHex(c.hat, 0.78), 3));
      if (shade) o += S.path(`M${P(hair([-120, -960]))} Q${P(hair([-60, -1006]))} ${P(hair([10, -1010]))}`, lineOnly(14, '#FFFFFF55'));
      return o;
    },
    over(hair, feat, c) {
      const H = (x, y) => P(hair([x, y]));
      let o = S.path(`M${H(-252, -790)} Q${H(-180, -868)} ${H(0, -874)} Q${H(180, -868)} ${H(252, -790)} Q${H(258, -766)} ${H(232, -762)} Q${H(150, -818)} ${H(0, -822)} Q${H(-150, -818)} ${H(-232, -762)} Q${H(-258, -766)} ${H(-252, -790)} Z`, outline(c.hat, 6));
      o += S.path(`M${H(-226, -790)} Q${H(0, -856)} ${H(226, -790)}`, stitch(shadeHex(c.hat, 0.75), 3.5));
      const pk = hair([98, -898]);
      o += S.g(S.path(poly([[-20, -32], [20, -32], [20, 26], [-20, 26]], 3), outline('#FFF3DC', 4)) + S.circle(0, -6, 9, outline('#FF7FA8', 3)) + S.circle(0, -6, 3.5, { fill: '#FFD23F' }) + S.path('M0 3 L0 18', lineOnly(3, '#5DA04A')) + S.rect(-20, 14, 40, 12, 0, { fill: '#7FBF6A', opacity: 0.6 }), `translate(${P(pk)}) rotate(12)`);
      const sp = hair([-104, -900]);
      o += S.path(`M${P(sp)} q-10 -50 -34 -70 q18 26 34 70 Z M${P(sp)} q16 -46 4 -84 q-12 30 -4 84 Z`, outline('#6FAE4E', 4));
      const pk2 = STATE8.parmesan;
      if (pk2 > 0.02) {
        const n = Math.round(6 + 26 * pk2);
        o += S.path(scatter(-230, 230, -860, -790, n, 3, (x, y) => dotD(...hair([x, y - (1 - Math.abs(x) / 260) * 40]), 5 + 5 * hash(x))), { fill: '#FFFBEA', stroke: LINE, 'stroke-width': 2 });
        o += S.path(scatter(-120, 120, -1010, -900, Math.round(4 + 14 * pk2), 9, (x, y) => dotD(...hair([x, y]), 5 + 4 * hash(y))), { fill: '#FFFBEA', stroke: LINE, 'stroke-width': 2 });
        if (pk2 > 0.45) { const k = clamp((pk2 - 0.45) / 0.55, 0, 1); o += puffs([[-60, -1012, 26 * k], [0, -1024, 34 * k], [56, -1014, 26 * k], [-110, -990, 18 * k], [104, -992, 18 * k]].map(([x, y, r]) => [...hair([x, y]), r]), '#FFFBEA', 5); }
      }
      return o;
    },
    side: () => poly([[-150, -850], [-140, -940], [-80, -1004], [30, -1018], [110, -990], [150, -930], [156, -850]], 22),
    sideBehind: (c) => puffs([[110, -800, 26], [150, -770, 24], [140, -730, 18]], c.hair, 6),
    sideOver(c) {
      let o = ear8(26, -712, 1, c.skin, c.skinShade2 || shadeHex(c.skin, 0.8), 0.95);
      o += S.path('M-272 -818 Q0 -884 262 -830 Q274 -806 242 -800 Q0 -848 -242 -790 Q-282 -796 -272 -818 Z', outline(c.hat, 6));
      o += S.path('M-150 -886 Q0 -904 156 -884 L156 -856 Q0 -876 -150 -858 Z', { fill: c.hatBand });
      o += S.path('M-150 -886 q-20 -40 -50 -56 q20 30 50 56 Z', outline('#6FAE4E', 4));
      if (STATE8.parmesan > 0.02) o += S.path(scatter(-240, 230, -870, -800, Math.round(4 + 16 * STATE8.parmesan), 5, (x, y) => dotD(x, y - 10, 5 + 4 * hash(x))) + scatter(-120, 120, -1014, -960, Math.round(2 + 8 * STATE8.parmesan), 8, (x, y) => dotD(x, y, 5)), { fill: '#FFFBEA', stroke: LINE, 'stroke-width': 2 });
      return o;
    },
    back: () => poly([[-150, -852], [-148, -932], [-118, -990], [-50, -1016], [50, -1016], [118, -990], [148, -932], [150, -852]], 24),
    backOver(c) {
      let o = '';
      for (const sx of [-1, 1]) o += ear8(sx * 146, -712, sx, c.skin, c.skinShade2 || shadeHex(c.skin, 0.8), 0.9);
      o += S.path('M-160 -840 L160 -840 L168 -770 Q150 -740 128 -760 Q110 -724 80 -744 Q56 -712 24 -738 Q0 -708 -24 -738 Q-56 -712 -80 -744 Q-110 -724 -128 -760 Q-150 -740 -168 -770 Z', outline(c.hair, 6)) + S.path('M-120 -790 q10 14 4 30 M-40 -780 q10 14 4 30 M40 -780 q10 14 4 30 M120 -790 q-10 14 -4 30', lineOnly(4, c.hairShade));
      o += S.path('M-252 -790 Q-180 -868 0 -874 Q180 -868 252 -790 Q258 -766 232 -762 Q150 -818 0 -822 Q-150 -818 -232 -762 Q-258 -766 -252 -790 Z', outline(c.hat, 6)) + S.rect(-150, -886, 300, 30, 8, { fill: c.hatBand });
      return o;
    },
  },

  // the news anchor: glossy side-parted helmet hair; STATE8.losing 0..1 sends stray locks out of it
  anchorHelmet: {
    browY: -800, nametagY: -1120,
    front: (hair, feat) => poly([...[[-156, -742], [-168, -880], [-150, -984], [-90, -1046], [10, -1074], [100, -1064], [164, -1012], [182, -920], [166, -742]].map(hair),
      ...[[148, -746], [146, -840], [124, -876], [70, -888], [10, -880], [-48, -862], [-96, -852], [-134, -830], [-140, -746]].map(feat)], 14),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-48, -862]))} Q${P(hair([-60, -950]))} ${P(hair([-66, -1030]))}`, lineOnly(5, c.hairShade));
      o += S.path(`M${P(feat([-20, -872]))} Q${P(hair([-10, -990]))} ${P(hair([90, -1040]))} Q${P(hair([150, -1010]))} ${P(hair([170, -930]))} M${P(feat([40, -884]))} Q${P(hair([50, -960]))} ${P(hair([130, -990]))} M${P(hair([-80, -1030]))} Q${P(hair([-140, -980]))} ${P(hair([-156, -860]))}`, lineOnly(4.5, c.hairShade));
      if (shade) o += S.path(`M${P(hair([-30, -1030]))} Q${P(hair([60, -1066]))} ${P(hair([140, -1010]))}`, { ...lineOnly(18, '#FFFFFF'), opacity: 0.55 }) + S.path(`M${P(hair([-140, -930]))} Q${P(hair([-130, -990]))} ${P(hair([-96, -1024]))}`, { ...lineOnly(9, '#FFFFFF'), opacity: 0.45 }) + S.path(`M${P(hair([60, -966]))} Q${P(hair([110, -970]))} ${P(hair([140, -930]))}`, { ...lineOnly(8, '#FFFFFF'), opacity: 0.35 });
      return o;
    },
    over(hair, feat, c) { return strayLocks(hair, c, STATE8.losing, 'front'); },
    side: () => poly([[-184, -846], [-186, -960], [-120, -1050], [-10, -1074], [110, -1036], [166, -960], [176, -860], [170, -720], [130, -708], [92, -770], [30, -800], [-60, -830], [-120, -850]], 14),
    sideOver: (c) => S.path('M-150 -1000 Q-40 -1060 100 -1020', { ...lineOnly(14, '#FFFFFF'), opacity: 0.5 }) + strayLocks(ID, c, STATE8.losing, 'side'),
    back: () => poly([[-160, -716], [-168, -880], [-150, -984], [-90, -1046], [-10, -1074], [90, -1046], [150, -984], [168, -880], [160, -716], [90, -702], [0, -708], [-90, -702]], 24),
    backOver: (c) => S.path('M-100 -730 Q-110 -860 -40 -1030 M100 -730 Q110 -860 40 -1030', lineOnly(4.5, c.hairShade)) + strayLocks(ID, c, STATE8.losing, 'back'),
  },

  // disguises + crowd extras
  pizzaCap: capEntry(pizzaLogo),
  zoomCap: capEntry(zoomLogo),
  mailCap: capEntry(mailLogo),
  // window cleaner: a soft bucket hat (c.hat, c.hatBand)
  bucket8: {
    browY: -780, nametagY: -1100, fill: 'hat',
    behind(hair, feat, c) { return S.path(mapPoly(hair, [[-160, -840], [160, -840], [172, -760], [156, -716], [-156, -716], [-172, -760]], 16), outline(c.hair)); },
    front: (hair) => mapPoly(hair, [[-156, -846], [-150, -940], [-110, -996], [0, -1010], [110, -996], [150, -940], [156, -846]], 26),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(hair([-170, -880]))} Q${P(hair([0, -896]))} ${P(hair([170, -880]))} L${P(hair([170, -852]))} Q${P(hair([0, -866]))} ${P(hair([-170, -852]))} Z`, { fill: c.hatBand });
      if (shade) o += S.path(`M${P(hair([-110, -960]))} Q${P(hair([-50, -1000]))} ${P(hair([20, -1002]))}`, lineOnly(14, '#FFFFFF55'));
      return o;
    },
    over(hair, feat, c) {
      const H = (x, y) => P(hair([x, y]));
      return S.path(`M${H(-212, -800)} Q${H(-170, -864)} ${H(0, -866)} Q${H(170, -864)} ${H(212, -800)} Q${H(214, -780)} ${H(196, -778)} Q${H(120, -822)} ${H(0, -824)} Q${H(-120, -822)} ${H(-196, -778)} Q${H(-214, -780)} ${H(-212, -800)} Z`, outline(c.hat, 6)) + S.path(`M${H(-190, -800)} Q${H(0, -850)} ${H(190, -800)}`, stitch(shadeHex(c.hat, 0.75), 3.5));
    },
    side: () => poly([[-154, -846], [-144, -940], [-80, -998], [40, -1008], [130, -970], [156, -846]], 22),
    sideOver: (c) => S.path(poly([[40, -840], [170, -840], [182, -740], [150, -712], [96, -730]], 12), outline(c.hair)) + S.path('M-232 -816 Q0 -876 224 -820 Q232 -800 206 -796 Q0 -840 -206 -790 Q-238 -796 -232 -816 Z', outline(c.hat, 6)) + S.rect(-150, -886, 300, 28, 8, { fill: c.hatBand }),
    back: () => poly([[-156, -846], [-150, -940], [-110, -996], [0, -1010], [110, -996], [150, -940], [156, -846]], 26),
    backOver: (c) => S.path(poly([[-150, -830], [150, -830], [160, -730], [0, -716], [-160, -730]], 18), outline(c.hair)) + S.path('M-212 -800 Q-170 -864 0 -866 Q170 -864 212 -800 Q214 -780 196 -778 Q120 -822 0 -824 Q-120 -822 -196 -778 Q-214 -780 -212 -800 Z', outline(c.hat, 6)),
  },
  // plumber: a knit beanie with a folded cuff (c.hat, c.hatCuff)
  beanie8: {
    browY: -778, nametagY: -1120, fill: 'hat',
    behind(hair, feat, c) { return S.path(mapPoly(hair, [[-160, -820], [160, -820], [170, -740], [150, -716], [-150, -716], [-170, -740]], 16), outline(c.hair)); },
    front: (hair) => mapPoly(hair, [[-160, -826], [-160, -900], [-138, -966], [-80, -1010], [0, -1024], [80, -1010], [138, -966], [160, -900], [160, -826]], 22),
    details(hair, feat, c, shade) {
      let o = '';
      for (let x = -120; x <= 120; x += 30) o += S.path(`M${P(hair([x, -880]))} Q${P(hair([x * 0.85, -960]))} ${P(hair([x * 0.45, -1016]))}`, lineOnly(4, shadeHex(c.hat, 0.8)));
      if (shade) o += S.path(`M${P(hair([-110, -960]))} Q${P(hair([-40, -1010]))} ${P(hair([40, -1012]))}`, lineOnly(14, '#FFFFFF44'));
      return o;
    },
    over(hair, feat, c) {
      let o = S.path(mapPoly(hair, [[-172, -900], [172, -900], [170, -824], [-170, -824]], 16), outline(c.hatCuff || shadeHex(c.hat, 0.85)));
      let d = '';
      for (let x = -150; x <= 150; x += 20) d += `M${P(hair([x, -892]))} L${P(hair([x, -832]))} `;
      return o + S.path(d, lineOnly(3.5, shadeHex(c.hatCuff || c.hat, 0.78)));
    },
    side: () => poly([[-168, -826], [-160, -930], [-90, -1006], [40, -1020], [140, -970], [166, -826]], 22),
    sideOver: (c) => S.path(poly([[40, -830], [168, -830], [180, -740], [150, -716], [96, -740]], 12), outline(c.hair)) + S.path(poly([[-178, -900], [172, -900], [172, -826], [-178, -826]], 14), outline(c.hatCuff || shadeHex(c.hat, 0.85))),
    back: () => poly([[-160, -826], [-160, -900], [-138, -966], [-80, -1010], [0, -1024], [80, -1010], [138, -966], [160, -900], [160, -826]], 22),
    backOver: (c) => S.path(poly([[-150, -830], [150, -830], [160, -730], [0, -716], [-160, -730]], 18), outline(c.hair)) + S.path(poly([[-172, -900], [172, -900], [170, -824], [-170, -824]], 16), outline(c.hatCuff || shadeHex(c.hat, 0.85))),
  },
  // the jogger: a short crop under a terry sweatband (c.band)
  sweatband: {
    browY: -790, nametagY: -1080,
    front: (hair, feat) => poly([...[[-150, -780], [-160, -880], [-120, -950], [-40, -974], [40, -974], [120, -950], [160, -880], [150, -780]].map(hair), ...[[138, -780], [134, -846], [60, -870], [0, -866], [-60, -870], [-134, -846], [-138, -780]].map(feat)], 10),
    details(hair, feat, c, shade) { return shade ? S.path(`M${P(hair([-110, -930]))} Q${P(hair([-40, -968]))} ${P(hair([40, -964]))}`, lineOnly(12, c.hairHi || '#FFFFFF33')) : ''; },
    over(hair, feat, c) { return S.path(`M${P(hair([-166, -836]))} Q${P(feat([0, -880]))} ${P(hair([166, -836]))} L${P(hair([166, -800]))} Q${P(feat([0, -844]))} ${P(hair([-166, -800]))} Z`, outline(c.band || '#FFFFFF', 6)) + S.path(`M${P(hair([-150, -824]))} Q${P(feat([0, -864]))} ${P(hair([150, -824]))}`, lineOnly(6, c.band2 || '#FF4F8A')); },
    side: () => poly([[-168, -820], [-150, -920], [-60, -972], [60, -972], [150, -930], [172, -820], [168, -720], [130, -710], [96, -770], [20, -800], [-80, -822]], 14),
    sideOver: (c) => S.path('M-176 -846 Q0 -880 174 -840 L172 -806 Q0 -846 -176 -810 Z', outline(c.band || '#FFFFFF', 6)),
    back: () => poly([[-158, -730], [-164, -872], [-110, -952], [0, -974], [110, -952], [164, -872], [158, -730], [0, -716]], 24),
    backOver: (c) => S.path('M-170 -846 Q0 -880 170 -846 L170 -810 Q0 -846 -170 -810 Z', outline(c.band || '#FFFFFF', 6)),
  },
});

// stray locks springing out of the anchor's helmet hair (k 0..1)
const STRAYS = [[-100, -1030, -24], [-14, -1068, -4], [84, -1060, 22], [160, -980, 58], [-164, -890, -72], [176, -870, 86], [30, -1070, 8], [-150, -970, -46], [130, -1034, 36]];
function strayLocks(hair, c, k, view) {
  if (k <= 0.03) return '';
  const n = Math.min(STRAYS.length, Math.round(2 + k * 8));
  let o = '';
  for (let i = 0; i < n; i++) {
    let [x, y, a] = STRAYS[i];
    if (view === 'side') x = x * 0.9 + 10;
    const p = hair([x, y]);
    const len = 40 + 70 * k * (0.6 + 0.4 * hash(i + 3)), r = (a * Math.PI) / 180;
    const e = [p[0] + Math.sin(r) * len, p[1] - Math.cos(r) * len];
    const cc = [p[0] + Math.sin(r + 0.6) * len * 0.6, p[1] - Math.cos(r + 0.6) * len * 0.6];
    o += leaf([p[0], p[1] + 10], cc, e, 22, c.hair, c.hairShade, 5);
  }
  return o;
}

// ====================================================================== FACE ACCESSORIES
// thick brows (Dad: chunky; Grubb: bushy + tufts) — drawn by dress8 over the head (they need the face's brow offsets)
function browShape(a, b, h, col, bushy, sw = 5) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  let n = [-dy / l, dx / l];
  if (n[1] > 0) n = [-n[0], -n[1]];
  const m = [(a[0] + b[0]) / 2 + n[0] * 8, (a[1] + b[1]) / 2 + n[1] * 8];
  const at = [a[0] + n[0] * h, a[1] + n[1] * h], bt = [b[0] + n[0] * h * 0.66, b[1] + n[1] * h * 0.66], mt = [m[0] + n[0] * h * 0.92, m[1] + n[1] * h * 0.92];
  let o = S.path(`M${P(a)} Q${P(m)} ${P(b)} L${P(bt)} Q${P(mt)} ${P(at)} Z`, outline(col, sw));
  if (bushy) {
    let d = '';
    for (const u of [0.15, 0.4, 0.65, 0.88]) {
      const p = quad(at, mt, bt, u), q = [p[0] + n[0] * 14 + (b[0] - a[0]) * 0.06, p[1] + n[1] * 14 + (b[1] - a[1]) * 0.06];
      d += `M${P(lerp2(p, quad(at, mt, bt, u - 0.1), 1))} L${P(q)} L${P(quad(at, mt, bt, Math.min(1, u + 0.1)))} `;
    }
    d += `M${P(b)} L${P([b[0] + (b[0] - a[0]) * 0.22, b[1] + 10])} L${P(bt)}`;
    o += S.path(d, outline(col, sw * 0.8));
  }
  return o;
}
function brows8Front(st, face, t, H) {
  const bw = st.brow8, fr = F.resolveFace(face), m = hm(t), by = H.browY ?? -790, base = st.browBase || {};
  let o = '';
  for (const sx of [-1, 1]) {
    const kk = sx < 0 ? 'L' : 'R', b = fr.brows[kk] || [0, 0], bb = base[kk] || [0, 0];
    o += browShape(m.feat([sx * (bw.x0 ?? 20), by + b[0] * 0.8 + bb[0]]), m.feat([sx * (bw.x1 ?? 98), by + 6 + b[1] * 0.8 + bb[1]]), bw.h || 22, bw.col, bw.bushy);
  }
  return o;
}
function brows8Side(st, face, H) {
  const bw = st.brow8, fr = F.resolveFace(face), by = H.browY ?? -790, b = fr.brows.L || [0, 0], bb = (st.browBase || {}).L || [0, 0];
  return browShape([-92, by + b[0] * 0.8 + bb[0]], [-170, by + 6 + b[1] * 0.8 + bb[1]], (bw.h || 22) * 0.95, bw.col, bw.bushy);
}
// Dad's short boxed beard (front: under the eyes and the mouth — headAcc 'top')
function beardFront(hair, feat, b) {
  const H = (x, y) => P(hair([x, y])), Fe = (x, y) => P(feat([x, y]));
  const d = `M${H(-142, -732)} L${H(-142, -626)} Q${H(-138, -538)} ${H(-60, -520)} L${H(60, -520)} Q${H(138, -538)} ${H(142, -626)} L${H(142, -732)} L${Fe(126, -732)} Q${Fe(112, -668)} ${Fe(72, -654)} Q${Fe(36, -668)} ${Fe(0, -656)} Q${Fe(-36, -668)} ${Fe(-72, -654)} Q${Fe(-112, -668)} ${Fe(-126, -732)} Z`;
  const inner = S.path(`M${Fe(-64, -628)} Q${Fe(0, -642)} ${Fe(64, -628)}`, lineOnly(5, b.shade)) + S.path(`M${Fe(-90, -560)} q10 14 22 18 M${Fe(-20, -540)} q6 10 14 12 M${Fe(70, -556)} q-8 14 -20 16 M${Fe(-118, -610)} q4 16 14 24 M${Fe(118, -610)} q-4 16 -14 24`, lineOnly(4, b.shade));
  return clipped(d, b.col, inner, 6);
}
function beardSide(b) {
  const d = 'M34 -736 L44 -640 Q36 -548 -50 -522 Q-130 -512 -180 -546 L-178 -612 Q-160 -648 -122 -650 Q-96 -662 -70 -680 Q-30 -704 4 -736 Z';
  return clipped(d, b.col, S.path('M-170 -628 Q-140 -640 -100 -632 M-60 -560 q10 14 22 18 M0 -600 q8 12 18 14', lineOnly(4.5, b.shade)), 6);
}
// Grubb: a bulbous nose + a bushy drooping moustache
function noseFront(feat, col, k = 1) {
  const p = feat([0, -668]);
  return S.ellipse(p[0], p[1], 30 * k, 25, outline(col, 6)) + S.ellipse(p[0] - 9 * k, p[1] - 8, 9 * k, 6, { fill: '#FFFFFF', opacity: 0.7 }) + S.path(`M${f(p[0] - 14 * k)} ${f(p[1] + 12)} q4 4 8 2 M${f(p[0] + 6 * k)} ${f(p[1] + 14)} q4 0 8 -4`, lineOnly(3.5, shadeHex(col, 0.7)));
}
const STACHE8 = [[-72, -624, 22], [-44, -638, 26], [-14, -644, 26], [16, -644, 26], [46, -638, 26], [74, -624, 22], [-94, -602, 17], [96, -602, 17], [-104, -582, 11], [106, -582, 11]];
function stacheFront(feat, col, shade, k = 1) {
  const cs = STACHE8.map(([x, y, r]) => [...feat([x, y]), r * k]);
  return puffs(cs, col, 6) + curlMarks(cs.slice(0, 6).filter((_, i) => i % 2 === 0), 26, 4, shade);
}
function stacheSide(col, shade) {
  const cs = [[-170, -630, 22], [-142, -640, 24], [-112, -634, 22], [-182, -606, 16], [-190, -586, 11]];
  return puffs(cs, col, 6) + curlMarks(cs.slice(0, 3), 24, 4, shade);
}
// Mia's round tortoiseshell glasses (spec: { col, r, x, y })
function roundSpecsFront(feat, at, dir, sp) {
  const col = sp.col || '#7A4A2A', r0 = sp.r || 64;
  const kNear = 1 - 0.04 * at, kFar = 1 - 0.3 * at;
  const ctr = [];
  let o = '';
  for (const sx of [-1, 1]) {
    const k = (sx < 0) === (dir > 0) ? kNear : kFar;
    const [cx, cy] = feat([sx * (sp.x || 60), sp.y || -704]);
    ctr.push([cx, cy, r0 * k]);
    o += S.ellipse(cx, cy, r0 * k, r0, { fill: '#DDF4FF', 'fill-opacity': 0.18, stroke: LINE, 'stroke-width': 14 }) + S.ellipse(cx, cy, r0 * k, r0, { fill: 'none', stroke: col, 'stroke-width': 7 });
    o += S.path(`M${f(cx - r0 * k * 0.5)} ${f(cy + r0 * 0.24)} L${f(cx - r0 * k * 0.06)} ${f(cy - r0 * 0.46)}`, lineOnly(6, '#FFFFFFA0'));
  }
  const [a, b] = ctr;
  const br = `M${f(a[0] + a[2] - 2)} ${f(a[1] - 8)} Q${f((a[0] + b[0]) / 2)} ${f(a[1] - 26)} ${f(b[0] - b[2] + 2)} ${f(b[1] - 8)}`;
  o += S.path(br, lineOnly(13, LINE)) + S.path(br, lineOnly(6, col));
  o += S.path(`M${f(a[0] - a[2])} ${f(a[1] - 12)} L${f(a[0] - a[2] - 26 * (1 - at))} ${f(a[1] - 18)} M${f(b[0] + b[2])} ${f(b[1] - 12)} L${f(b[0] + b[2] + 26 * (1 - at))} ${f(b[1] - 18)}`, lineOnly(8, col));
  return o;
}
function roundSpecsSide(sp) {
  const col = sp.col || '#7A4A2A', r = (sp.r || 64) * 0.94;
  return S.path('M-150 -716 L40 -726', lineOnly(13, LINE)) + S.path('M-150 -716 L40 -726', lineOnly(6, col)) +
    S.ellipse(-152, -706, r * 0.4, r, { fill: '#DDF4FF', 'fill-opacity': 0.2, stroke: LINE, 'stroke-width': 13 }) + S.ellipse(-152, -706, r * 0.4, r, { fill: 'none', stroke: col, 'stroke-width': 6 });
}
// Chase's freckles
function freckles(feat, col) {
  let d = '';
  for (const sx of [-1, 1]) for (const [x, y] of [[62, -646], [86, -656], [104, -640], [78, -632]]) d += dotD(...feat([sx * x, y]), 4.5);
  return S.path(d, { fill: col });
}
// the plumber disguise: a fake handlebar moustache, stuck on UPSIDE DOWN (curls pointing down), a bit crooked, with tape
function fakeStache(x, y, s = 1, opts = {}) {
  const col = opts.col || '#3A2418', down = opts.upsideDown !== false;
  // the right way up: a bushy mound under the nose + thin wings that sweep out and curl UP into loops
  const wing = 'M30 -4 Q78 6 98 -18 Q110 -40 92 -50 Q76 -54 76 -38 Q78 -28 88 -30';
  let o = S.path(wing, lineOnly(19, LINE)) + S.path(wing, lineOnly(10, col)) + S.g(S.path(wing, lineOnly(19, LINE)) + S.path(wing, lineOnly(10, col)), 'scale(-1 1)');
  o += S.path('M-58 -2 Q-56 -26 -26 -24 Q-8 -24 0 -14 Q8 -24 26 -24 Q56 -26 58 -2 Q30 10 0 2 Q-30 10 -58 -2 Z', outline(col, 6)) + S.path('M-40 -12 Q-24 -18 -10 -10 M40 -12 Q24 -18 10 -10', lineOnly(4, shadeHex(col, 1.7)));
  o += S.g(S.rect(-16, -10, 32, 14, 3, { fill: '#F4EEDC', stroke: LINE, 'stroke-width': 3.5, opacity: 0.92 }), 'rotate(-8)');
  return S.g(o, `translate(${f(x)} ${f(y)}) rotate(${f(opts.rot ?? -7)}) scale(${f(s)} ${f(down ? -s : s)})`);
}
// Lulu: welling tears in the big eyes (k 0..1; > 0.6 they spill down her cheeks)
function wellingTears(feat, at, dir, k, t = 0) {
  if (k <= 0.02) return '';
  let o = '';
  for (const sx of [-1, 1]) {
    const kNear = 1 - 0.04 * at, kFar = 1 - 0.3 * at, kk = (sx < 0) === (dir > 0) ? kNear : kFar;
    const [cx, cy] = feat([sx * 64, -719]);
    const rx = 64 * kk, ry = 80, y0 = cy + ry * (0.62 - 0.42 * k);
    const id = S.uid('tw');
    o += S.clipDef(id, S.ellipse(cx, cy, rx - 3, ry - 3));
    o += S.g(S.path(`M${f(cx - rx)} ${f(y0 + 8)} Q${f(cx)} ${f(y0 - 10)} ${f(cx + rx)} ${f(y0 + 8)} L${f(cx + rx)} ${f(cy + ry)} L${f(cx - rx)} ${f(cy + ry)} Z`, { fill: '#7CCBFF', opacity: 0.55 }) +
      S.path(`M${f(cx - rx * 0.6)} ${f(y0 + 4)} Q${f(cx)} ${f(y0 - 8)} ${f(cx + rx * 0.6)} ${f(y0 + 4)}`, lineOnly(5, '#FFFFFF')), null, { 'clip-path': `url(#${id})` });
    if (k > 0.6) {
      const u = clamp((k - 0.6) / 0.4, 0, 1), x = cx + sx * rx * 0.7, len = 30 + 110 * u + 8 * Math.sin(t * 5 + sx);
      o += S.path(`M${f(x - 9)} ${f(cy + ry * 0.55)} Q${f(x - 12)} ${f(cy + ry * 0.55 + len * 0.6)} ${f(x - 4)} ${f(cy + ry * 0.55 + len)} L${f(x + 10)} ${f(cy + ry * 0.55 + len)} Q${f(x + 10)} ${f(cy + ry * 0.55 + len * 0.6)} ${f(x + 9)} ${f(cy + ry * 0.55)} Z`, { fill: '#7CCBFF', stroke: LINE, 'stroke-width': 4, opacity: 0.95 });
    }
  }
  return o;
}

const resolveLike = (style, face) => {
  const fr = F.resolveFace(face);
  const name = typeof face === 'string' ? face : face && face.name;
  const explicitMouth = face && typeof face === 'object' && face.mouth;
  if ((!name || name === 'neutral') && !explicitMouth && style.neutralMouth) fr.mouth = style.neutralMouth;
  return fr;
};

const headAcc7 = L2.headAcc;
L2.headAcc = function headAcc(style, stage, hair, feat, fx) {
  let o = headAcc7(style, stage, hair, feat, fx);
  const a = style.acc || {}, c = style.col;
  const at = Math.abs(fx) / 40, dir = fx >= 0 ? 1 : -1;
  if (stage === 'top') {
    if (a.beard8) o += beardFront(hair, feat, a.beard8);
    if (a.freckles8) o += freckles(feat, a.freckles8);
    if (a.chin8) { const ch = feat([0, -566]); o += S.path(`M${f(ch[0] - 10)} ${f(ch[1] - 14)} Q${f(ch[0])} ${f(ch[1] - 2)} ${f(ch[0] + 10)} ${f(ch[1] - 14)}`, lineOnly(4.5, c.skinShade2 || shadeHex(c.skin, 0.78))); }
  } else if (stage === 'face') {
    if (a.nose8) o += noseFront(feat, a.nose8, 1 - 0.15 * at);
    if (a.bushyStache8) o += stacheFront(feat, a.bushyStache8, c.stacheShade || '#A8A8B8', 1 - 0.1 * at);
    if (a.fakeStache8) { const p = feat([0, -642]); o += fakeStache(p[0], p[1], 1 - 0.15 * at, { col: a.fakeStache8 }); }
    if (a.roundSpecs8) o += roundSpecsFront(feat, at, dir, a.roundSpecs8);
    if (a.tears8 && STATE8.tears > 0) o += wellingTears(feat, at, dir, STATE8.tears, STATE8.t);
  }
  return o;
};
function sideAcc8(st, face) {
  const a = st.acc || {}, c = st.col, H = L.HAIR[st.hair] || L.HAIR.none;
  let o = '';
  if (a.beard8) o += beardSide(a.beard8) + F.mouth(resolveLike(st, face).mouth, -132, -600, 0.55, 1);
  if (a.freckles8) o += S.path(dotD(-120, -646, 4.5) + dotD(-96, -640, 4.5) + dotD(-108, -628, 4.5), { fill: a.freckles8 });
  if (st.brow8) o += brows8Side(st, face, H);
  if (a.nose8) o += S.ellipse(-176, -668, 26, 23, outline(a.nose8, 6)) + S.ellipse(-184, -676, 8, 6, { fill: '#FFFFFF', opacity: 0.7 });
  if (a.bushyStache8) o += stacheSide(a.bushyStache8, c.stacheShade || '#A8A8B8');
  if (a.fakeStache8) o += fakeStache(-150, -640, 0.55, { col: a.fakeStache8 });
  if (a.roundSpecs8) o += roundSpecsSide(a.roundSpecs8);
  return o;
}

// ====================================================================== HEAD-SPACE OVERLAYS (cast.js `over` layers)
// Dad's chunky black-framed glasses: pos 'up' (pushed up on his forehead — default) | 'on' (on his eyes)
function dadSpecs(view, turn = 0, pos = 'up', col = '#23232B') {
  if (!pos || pos === 'off') return '';
  const m = hm(turn);
  const y = pos === 'on' ? -712 : -862;
  const lens = { fill: '#DDF4FF', 'fill-opacity': pos === 'on' ? 0.2 : 0.45, stroke: LINE, 'stroke-width': 16 };
  const frame = { fill: 'none', stroke: col, 'stroke-width': 9 };
  if (view === 'side') {
    if (pos === 'on') return S.path(`M-110 ${y - 16} L40 ${y - 24}`, lineOnly(14, LINE)) + S.path(`M-110 ${y - 16} L40 ${y - 24}`, lineOnly(7, col)) + S.rect(-184, y - 30, 50, 56, 12, lens) + S.rect(-184, y - 30, 50, 56, 12, frame);
    return S.path(`M-120 ${y + 6} L40 ${y - 20}`, lineOnly(14, LINE)) + S.path(`M-120 ${y + 6} L40 ${y - 20}`, lineOnly(7, col)) + S.g(S.rect(-186, y - 24, 50, 50, 12, lens) + S.rect(-186, y - 24, 50, 50, 12, frame), `rotate(-16 -160 ${y})`);
  }
  if (view === 'back') return pos === 'up' ? S.path(`M-152 ${y + 14} Q0 ${y - 26} 152 ${y + 14}`, lineOnly(14, LINE)) + S.path(`M-152 ${y + 14} Q0 ${y - 26} 152 ${y + 14}`, lineOnly(7, col)) : '';
  const k = 1 - 0.15 * m.at;
  const eL = m.feat([-58, y]), eR = m.feat([58, y]);
  const w = 98 * k, h = pos === 'on' ? 70 : 58;
  let o = '';
  for (const e of [eL, eR]) {
    o += S.rect(e[0] - w / 2, e[1] - h / 2, w, h, 16, lens) + S.rect(e[0] - w / 2, e[1] - h / 2, w, h, 16, frame);
    o += S.path(`M${f(e[0] - w * 0.3)} ${f(e[1] + h * 0.18)} L${f(e[0] - w * 0.08)} ${f(e[1] - h * 0.26)}`, lineOnly(6, '#FFFFFFCC'));
  }
  const br = `M${f(eL[0] + w / 2)} ${f(y - 8)} Q${f((eL[0] + eR[0]) / 2)} ${f(y - 20)} ${f(eR[0] - w / 2)} ${f(y - 8)}`;
  o += S.path(br, lineOnly(15, LINE)) + S.path(br, lineOnly(8, col));
  for (const [e, sx] of [[eL, -1], [eR, 1]]) { const tp = `M${f(e[0] + sx * w / 2)} ${f(y - 10)} L${f(e[0] + sx * (w / 2 + 22))} ${f(y - 16)}`; o += S.path(tp, lineOnly(15, LINE)) + S.path(tp, lineOnly(8, col)); }
  return pos === 'up' ? S.g(o, `rotate(-3 ${f(m.feat([0, y])[0])} ${y})`) : o;
}
// Lulu's tea-party hat, perched on someone's head (head space; at = [x, y] of its base; default on top of the hero's bob)
function tinyHat(view, turn = 0, at = null, k = 1) {
  const m = hm(turn);
  const base = at || (view === 'side' ? [10, -1000] : view === 'back' ? [-50, -1000] : m.hair([56, -998]));
  const rot = view === 'back' ? -14 : 14;
  let o = S.ellipse(0, 0, 66, 15, outline('#FF8FC0', 6));
  o += clipped(poly([[-38, 0], [38, 0], [34, -68], [-34, -68]], 10), '#FF8FC0', S.rect(-50, -28, 100, 16, 0, { fill: '#FFFFFF' }) + S.rect(10, -70, 18, 72, 0, { fill: '#000', opacity: 0.08 }), 6);
  o += S.ellipse(0, -68, 34, 9, outline('#FFB2D6', 5));
  if (view !== 'back') {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; o += S.circle(-26 + Math.cos(a) * 11, -20 + Math.sin(a) * 11, 9, outline('#FFFFFF', 3.5)); }
    o += S.circle(-26, -20, 7, outline('#FFD23F', 3));
    o += S.path('M24 -60 Q60 -120 40 -150 Q30 -110 16 -64 Z', outline('#7FD3FF', 4)) + S.path('M24 -64 Q44 -110 38 -140', lineOnly(3, '#4AA8E0'));
  }
  return S.g(o, `translate(${P(base)}) rotate(${rot}) scale(${f(k)})`);
}
// a pajama / hoodie hood: mode 'up' (over the hair — heroHood with these colours) | 'down' (lying round the neck in front, on the back
// in side/back views — the pocket Scatolino peeks out of). Body space for 'down' (cast.js puts it in the 'mid' layer)
function hoodDown(view, turn = 0, col = '#26386E', lining = '#3E5AA8') {
  const sh = shadeHex(col, 0.85);
  if (view === 'side') return clipped('M-20 -560 Q20 -640 110 -630 Q170 -620 168 -540 Q160 -440 90 -430 Q40 -436 10 -500 Z', col, S.path('M10 -560 Q60 -610 130 -600', lineOnly(22, lining)), 6);
  if (view === 'back') return clipped('M-150 -560 Q-160 -600 0 -604 Q160 -600 150 -560 Q150 -430 0 -410 Q-150 -430 -150 -560 Z', col, S.path('M-120 -556 Q0 -590 120 -556', lineOnly(26, lining)) + S.path('M0 -540 L0 -420', lineOnly(4, sh)), 6);
  const cx = turn * 30, k = 1 - 0.12 * Math.abs(turn);
  return S.path(`M${f(cx - 140 * k)} -514 Q${f(cx - 158 * k)} -600 ${f(cx)} -610 Q${f(cx + 158 * k)} -600 ${f(cx + 140 * k)} -514 Q${f(cx)} -556 ${f(cx - 140 * k)} -514 Z`, outline(col, 6)) +
    S.path(`M${f(cx - 118 * k)} -528 Q${f(cx)} -580 ${f(cx + 118 * k)} -528`, lineOnly(10, lining));
}

// ====================================================================== PRINTS (pajamas, plaid) — local boxes, clipped by the caller
// the hero's new pajama print: little gold coins and tiny cardboard box-cats on navy
function pjPrint(x0, x1, y0, y1, seed, c, k = 1) {
  return grid(x0, x1, y0, y1, 64 * k, 58 * k, seed, (x, y, i) => (i % 2 ? coinIcon(x, y, 10.5 * k, c.pattern || '#FFC93C', c.pattern2 || '#E09A00') : boxCat(x, y, 0.4 * k, { col: c.box || '#E0A866', shade: c.boxShade || '#B47A3E', sw: 3.6, face: false })));
}
// plaid: wide light bands + thin dark lines both ways
function plaid(x0, x1, y0, y1, c, k = 1) {
  const g = 46 * k;
  let wide = '', thin = '';
  for (let x = x0 - ((x0 % g) + g) % g; x <= x1; x += g) { wide += `M${f(x)} ${f(y0)} h${f(14 * k)} V${f(y1)} h${f(-14 * k)} Z `; thin += `M${f(x + 26 * k)} ${f(y0)} V${f(y1)} `; }
  for (let y = y0 - ((y0 % g) + g) % g; y <= y1; y += g) { wide += `M${f(x0)} ${f(y)} v${f(14 * k)} H${f(x1)} v${f(-14 * k)} Z `; thin += `M${f(x0)} ${f(y + 26 * k)} H${f(x1)} `; }
  return S.path(wide, { fill: c.plaid || '#FFFFFF', opacity: 0.28 }) + S.path(thin, { fill: 'none', stroke: c.plaid2 || '#1E2A44', 'stroke-width': 3 * k, opacity: 0.5 });
}
const PATTERNS = { pj: pjPrint, plaid: (x0, x1, y0, y1, seed, c, k) => plaid(x0, x1, y0, y1, c, k) };
// a tiny moose (Dad's sweater motif): filled silhouette, facing right (flip -1 = left)
function moose(x, y, s, col, flip = 1) {
  const body = 'M-18 -2 Q-18 -12 -6 -12 L10 -12 Q18 -12 20 -6 L28 -16 L36 -14 L34 -4 L26 0 L20 6 Q18 10 10 10 L-10 10 Q-18 10 -18 2 Z';
  const ant = 'M28 -16 L24 -28 M24 -28 L18 -32 M24 -28 L30 -34 M30 -16 L34 -28 M34 -28 L40 -30';
  return S.g(S.path(body, { fill: col }) + S.path('M-12 8 L-12 22 M-4 8 L-4 22 M6 8 L6 22 M14 8 L14 22 ' + ant, lineOnly(4.5, col)), `translate(${f(x)} ${f(y)}) scale(${f(flip * s)} ${f(s)})`);
}
const zigzag = (x0, x1, y, amp, step) => { let d = `M${f(x0)} ${f(y)}`; let i = 0; for (let x = x0 + step / 2; x <= x1 + step; x += step / 2, i++) d += ` L${f(x)} ${f(y + (i % 2 ? amp : -amp))}`; return d; };
function snow(x, y, r, col) { return `M${f(x - r)} ${f(y)} L${f(x + r)} ${f(y)} M${f(x)} ${f(y - r)} L${f(x)} ${f(y + r)} M${f(x - r * 0.7)} ${f(y - r * 0.7)} L${f(x + r * 0.7)} ${f(y + r * 0.7)} M${f(x + r * 0.7)} ${f(y - r * 0.7)} L${f(x - r * 0.7)} ${f(y + r * 0.7)} `; }

// ====================================================================== OUTFITS (front, inside the torso clip)
function outfit8(style, t, shade, back, T, B, W) {
  const c = style.col;
  const at = Math.abs(t), dir = t >= 0 ? 1 : -1;
  const cx = dir * at * 30, k = 1 - 0.12 * at;
  const Wb = W - (style.taper || 0);
  let o = '';
  const neckV = (w = 30, d = 48) => S.path(`M${f(cx - w * k)} ${T - 8} L${f(cx)} ${T + d} L${f(cx + w * k)} ${T - 8} Z`, { fill: c.skin });
  const crew = (w = 38, col = c.skin) => S.path(`M${f(cx - w * k)} ${T - 6} Q${f(cx)} ${T + 28} ${f(cx + w * k)} ${T - 6} Z`, outline(col, 5));
  switch (style.top) {
    case 'pjCoins': {
      o += pjPrint(-W - 30, W + 30, T - 10, B + 40, 7, c);
      if (!back) {
        o += neckV(30, 46);
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 4)} ${T + 50} L${f(cx + sx * 54 * k)} ${T - 10} L${f(cx + sx * 78 * k)} ${T - 10} L${f(cx + sx * 64 * k)} ${T + 30} L${f(cx + sx * 34 * k)} ${T + 32} Z`, outline(c.collar || c.topShade, 4.5));
        o += S.path(`M${f(cx)} ${T + 50} L${f(cx)} ${B}`, lineOnly(5, c.piping)) + S.path(`M${f(cx)} ${T + 50} L${f(cx)} ${B}`, lineOnly(2, LINE));
        for (const y of [-440, -390, -340]) o += S.circle(cx - 10, y, 7, outline(c.button || '#FFFFFF', 3));
        o += S.path(poly([[cx + 30 * k, -470], [cx + 82 * k, -470], [cx + 80 * k, -412], [cx + 32 * k, -414]], 6), outline(c.top, 4)) + S.path(`M${f(cx + 30 * k)} -458 L${f(cx + 82 * k)} -458`, lineOnly(4, c.piping)) + boxCat(cx + 56 * k, -436, 0.42, { sw: 3.5 });
      } else o += band(`M-56 ${T - 4} Q0 ${T + 22} 56 ${T - 4}`, 8, c.collar || c.topShade);
      o += hem(B, Wb, c.topShade, 18) + S.path(`M${-W - 30} ${B - 18} L${W + 30} ${B - 18}`, lineOnly(4, c.piping));
      break;
    }
    case 'luluCoat': {
      if (!back) {
        o += S.path(`M${f(cx)} ${T + 30} L${f(cx)} ${B + 10}`, lineOnly(5, c.topShade)) + S.path(`M${f(cx + 16)} ${T + 30} L${f(cx + 16)} ${B + 10}`, stitch(c.topShade, 3, '6 5'));
        for (const y of [-466, -408, -350]) o += S.g(S.path('M-18 -2 Q-30 -12 -26 -18', lineOnly(3.5, c.toggleCord || '#2A3A6A')) + S.path(poly([[-16, -6], [16, -6], [16, 6], [-16, 6]], 6), outline(c.toggle || '#2A3A6A', 3.5)), `translate(${f(cx + 6)} ${y}) rotate(-8)`);
        // daisy patch
        const p = [cx + 56 * k, -462];
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; o += S.ellipse(p[0] + Math.cos(a) * 12, p[1] + Math.sin(a) * 12, 9, 9, outline('#FFFFFF', 3)); }
        o += S.circle(p[0], p[1], 8, outline('#FF9F3A', 3));
        // peter-pan collar
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 4)} ${T - 6} Q${f(cx + sx * 50 * k)} ${T - 16} ${f(cx + sx * 80 * k)} ${T + 4} Q${f(cx + sx * 84 * k)} ${T + 40} ${f(cx + sx * 46 * k)} ${T + 46} Q${f(cx + sx * 14 * k)} ${T + 44} ${f(cx + sx * 4)} ${T + 20} Z`, outline(c.collar, 5));
      } else {
        o += S.path(`M-70 ${T + 6} Q0 ${T + 40} 70 ${T + 6}`, lineOnly(5, c.topShade));
      }
      if (shade) o += S.rect(-W - 30, B - 24, 2 * W + 60, 30, 0, { fill: '#000', opacity: 0.06 });
      break;
    }
    case 'dadSweater': {
      const cream = c.cream || '#F2E3C4', accent = c.accent || '#C8463A', mz = c.moose || '#7A3A2A';
      o += S.rect(-W - 40, -512, 2 * W + 80, 62, 0, { fill: cream }) + S.path(zigzag(-W - 40, W + 40, -506, 6, 18) + zigzag(-W - 40, W + 40, -456, 6, 18), lineOnly(5, accent));
      if (!back) { o += moose(cx - 70 * k, -482, 0.8 * k, mz, 1) + moose(cx + 70 * k, -482, 0.8 * k, mz, -1) + S.path(snow(cx, -484, 11, mz), lineOnly(4, mz)); }
      else o += moose(-70, -482, 0.8, mz, 1) + moose(0, -482, 0.8, mz, 1) + moose(70, -482, 0.8, mz, 1);
      o += S.path(grid(-W - 20, W + 20, -420, -340, 64, 46, 3, (x, y) => snow(x + cx * 0.4, y, 7, cream)), lineOnly(3.5, cream));
      o += S.path(zigzag(-W - 60, W + 60, -312, 5, 16), lineOnly(5, cream));
      if (style.belly && !back) o += S.path(`M${f(cx - 96 * k)} -330 Q${f(cx)} -262 ${f(cx + 96 * k)} -330`, lineOnly(7, '#00000022')) + S.ellipse(cx - 40 * k, -400, 60 * k, 34, { fill: '#FFFFFF', opacity: 0.07 });
      if (!back) {
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 6)} ${T + 14} L${f(cx + sx * 40 * k)} ${T - 6} L${f(cx + sx * 34 * k)} ${T + 22} Z`, outline(c.collarShirt || '#9CC2E8', 4));
        o += band(`M${f(cx - 46 * k)} ${T - 8} Q${f(cx)} ${T + 32} ${f(cx + 46 * k)} ${T - 8}`, 14, c.topShade, 6);
      } else o += band(`M-60 ${T - 4} Q0 ${T + 16} 60 ${T - 4}`, 12, c.topShade, 6);
      o += S.path(`M${-W - 60} -296 Q0 -246 ${W + 60} -296 L${W + 60} -200 L${-W - 60} -200 Z`, { fill: c.topShade }) + S.path(`M${-W - 60} -296 Q0 -246 ${W + 60} -296`, lineOnly(4)) + ribs(-W - 40, W + 40, -300, -240, 14, shadeHex(c.topShade, 0.85), 3);
      break;
    }
    case 'dadPJ': {
      o += plaid(-W - 60, W + 60, T - 20, B + 60, c);
      if (!back) {
        o += neckV(28, 44);
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 4)} ${T + 48} L${f(cx + sx * 52 * k)} ${T - 10} L${f(cx + sx * 76 * k)} ${T - 10} L${f(cx + sx * 62 * k)} ${T + 28} L${f(cx + sx * 34 * k)} ${T + 30} Z`, outline(c.topShade, 4.5));
        o += S.path(`M${f(cx)} ${T + 48} L${f(cx)} ${B + 20}`, lineOnly(5, c.piping || '#FFFFFF'));
        for (const y of [-440, -390, -340]) o += S.circle(cx - 10, y, 7, outline('#FFFFFF', 3));
      }
      o += S.path(`M${-W - 60} -296 Q0 -250 ${W + 60} -296 L${W + 60} -200 L${-W - 60} -200 Z`, { fill: c.topShade }) + S.path(`M${-W - 60} -296 Q0 -250 ${W + 60} -296`, lineOnly(4));
      break;
    }
    case 'miaHoodie': {
      if (!back) {
        o += crew(36);
        for (const [sx, len] of [[-1, 96], [1, 110]]) { const x = cx + sx * 24 * k; o += S.path(`M${f(x)} ${T + 14} L${f(x + sx * 4)} ${T + 14 + len}`, lineOnly(9, LINE)) + S.path(`M${f(x)} ${T + 14} L${f(x + sx * 4)} ${T + 14 + len}`, lineOnly(4.5, c.cord || '#FFF6E0')) + S.rect(x + sx * 4 - 5, T + 6 + len, 10, 18, 3, outline('#C9CED8', 2.5)); }
        if (STATE8.keychain) {
          const kx = cx + 62 * k, sw = Math.sin(STATE8.t * 3) * 3;
          o += S.path(`M${f(kx + 4)} -414 Q${f(kx + 10)} -444 ${f(kx + 22)} -448`, lineOnly(4, '#9AA4B4')) + S.circle(kx + 30, -452, 9, { fill: 'none', stroke: '#9AA4B4', 'stroke-width': 4 }) + S.g(boxCat(0, 0, 0.92, { sw: 4.5 }), `translate(${f(kx)} -404) rotate(${f(-14 + sw)})`);
        }
        const pk = poly([[cx - 82 * k, -404], [cx + 82 * k, -404], [cx + 104 * k, -312], [cx - 104 * k, -312]], 8);
        o += S.path(pk, outline(c.pocket || c.top, 5)) + S.path(`M${f(cx - 70 * k)} -396 L${f(cx - 90 * k)} -320 M${f(cx + 70 * k)} -396 L${f(cx + 90 * k)} -320`, stitch(c.topShade, 3.5, '7 5'));
        if (shade) o += S.path(poly([[cx - 82 * k, -404], [cx + 82 * k, -404], [cx + 82 * k, -394], [cx - 82 * k, -394]], 2), { fill: '#000', opacity: 0.12 });
      } else o += S.path(`M-92 ${T - 6} Q-98 ${T + 130} 0 ${T + 146} Q98 ${T + 130} 92 ${T - 6} Z`, outline(c.topShade, 5)) + S.path(`M-66 ${T + 10} Q0 ${T + 84} 66 ${T + 10}`, lineOnly(4, c.top));
      break;
    }
    case 'chaseJacket': {
      const zz = zigzag(-W - 40, W + 40, -470, 20, 56);
      o += S.path(`${zz} L${W + 40} ${T - 20} L${-W - 40} ${T - 20} Z`, { fill: c.yoke });
      o += band(zz, 16, c.zig || '#FFE14D', 7);
      if (!back) {
        o += S.path(`M${f(cx)} ${T + 4} L${f(cx)} ${B + 10}`, lineOnly(9, LINE)) + S.path(`M${f(cx)} ${T + 4} L${f(cx)} ${B + 10}`, { ...lineOnly(4, '#C9CED8'), 'stroke-dasharray': '4 4' });
        o += S.path(poly([[cx - 7, -520], [cx + 7, -520], [cx + 7, -488], [cx - 7, -488]], 3), outline('#C9CED8', 3.5));
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 50 * k)} -404 L${f(cx + sx * 74 * k)} -356`, lineOnly(5)) + S.path(`M${f(cx + sx * 50 * k)} -404 L${f(cx + sx * 74 * k)} -356`, lineOnly(2, c.topShade));
        o += S.circle(cx - 56 * k, -500, 13, outline('#FFFFFF', 3.5)) + bolt(cx - 56 * k, -500, 20, c.zig || '#FFE14D', 0, 3);
      } else o += S.circle(0, -400, 52, outline(c.yoke, 6)) + bolt(0, -400, 74, c.zig || '#FFE14D', 10, 5);
      break;
    }
    case 'pizzaPolo': {
      if (!back) {
        o += S.path(`M${f(cx - 14)} ${T + 4} L${f(cx - 14)} -470 L${f(cx + 14)} -470 L${f(cx + 14)} ${T + 4} Z`, outline(c.topShade, 4)) + S.circle(cx, -496, 5, outline('#FFFFFF', 2.5)) + S.circle(cx, -480, 5, outline('#FFFFFF', 2.5));
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 6)} ${T - 6} L${f(cx + sx * 64 * k)} ${T - 8} L${f(cx + sx * 46 * k)} ${T + 30} Z`, outline(c.collar || '#FFFFFF', 4.5));
        o += S.path(poly([[cx + 24 * k, -462], [cx + 90 * k, -462], [cx + 90 * k, -430], [cx + 24 * k, -430]], 6), outline('#FFFFFF', 3.5)) + txt('PIZZA', cx + 57 * k, -438, 20, c.top);
        o += pizzaLogo(cx - 56 * k, -446, 0.62);
      } else o += txt('PIZZA', 0, -400, 64, '#FFFFFF', { stroke: LINE, 'stroke-width': 7, 'paint-order': 'stroke' });
      break;
    }
    case 'overalls8': {
      o += S.rect(-W - 40, -392, 2 * W + 80, 140, 0, { fill: c.overall }) + S.path(`M${-W - 40} -392 L${W + 40} -392`, lineOnly(5));
      if (!back) {
        o += crew(36, c.skin);
        for (const sx of [-1, 1]) o += band(`M${f(cx + sx * 66 * k)} ${T - 20} L${f(cx + sx * 58 * k)} -470`, 22, c.overall, 6);
        o += clipped(poly([[cx - 70 * k, -476], [cx + 70 * k, -476], [cx + 74 * k, -380], [cx - 74 * k, -380]], 8), c.overall, S.path(poly([[cx - 60 * k, -466], [cx + 60 * k, -466], [cx + 64 * k, -380], [cx - 64 * k, -380]], 6), stitch(c.overallStitch || '#FFE9A8', 3)), 5.5);
        o += S.path(poly([[cx - 36 * k, -456], [cx + 36 * k, -456], [cx + 36 * k, -404], [cx - 36 * k, -404]], 6), outline(c.overallShade, 4));
        if (c.pocketText) o += txt(c.pocketText, cx, -424, 15, '#FFFFFF', { stroke: LINE, 'stroke-width': 3, 'paint-order': 'stroke' });
        if (c.pocketItem === 'wrench') o += S.g(S.rect(-7, -60, 14, 64, 5, outline('#C9CED8', 3.5)) + S.path('M-16 -60 L-16 -76 Q0 -90 16 -76 L16 -60 L6 -60 L6 -72 L-6 -72 L-6 -60 Z', outline('#C9CED8', 3.5)), `translate(${f(cx + 22 * k)} -456) rotate(14)`);
        if (c.pocketItem === 'rag') o += S.path(`M${f(cx - 26 * k)} -456 Q${f(cx - 36 * k)} -490 ${f(cx - 10 * k)} -500 Q${f(cx + 6 * k)} -480 ${f(cx + 2 * k)} -456 Z`, outline('#FFE14D', 4));
        for (const sx of [-1, 1]) o += S.circle(cx + sx * 58 * k, -466, 9, outline('#FFC93C', 3.5));
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 86 * k)} -380 L${f(cx + sx * 86 * k)} -300`, lineOnly(4, c.overallShade));
      } else {
        o += band(`M-66 ${T - 20} L50 -392 M66 ${T - 20} L-50 -392`, 22, c.overall, 6);
        o += S.path(poly([[-50, -380], [50, -380], [46, -320], [-46, -320]], 6), outline(c.overallShade, 4));
      }
      break;
    }
    case 'grubbCardigan': {
      if (!back) {
        const v = poly([[cx - 48 * k, T - 14], [cx + 48 * k, T - 14], [cx + 6 * k, -404], [cx - 6 * k, -404]], 4);
        o += clipped(v, c.shirt, S.path(`M${f(cx - 60)} ${T + 10} L${f(cx + 60)} ${T + 10} M${f(cx - 60)} ${T + 40} L${f(cx + 60)} ${T + 40} M${f(cx - 60)} ${T + 70} L${f(cx + 60)} ${T + 70} M${f(cx - 30)} ${T - 20} L${f(cx - 30)} -400 M${f(cx)} ${T - 20} L${f(cx)} -400 M${f(cx + 30)} ${T - 20} L${f(cx + 30)} -400`, lineOnly(6, c.shirtCheck || '#5E8A4E')), 0);
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 4)} ${T + 2} L${f(cx + sx * 46 * k)} ${T - 12} L${f(cx + sx * 34 * k)} ${T + 26} Z`, outline(c.shirt, 4));
        for (const sx of [-1, 1]) o += S.path(poly([[cx + sx * 48 * k, T - 16], [cx + sx * 74 * k, T - 16], [cx + sx * 18 * k, -390], [cx + sx * 6 * k, -400]], 4), outline(c.topShade, 4.5));
        o += S.path(`M${f(cx)} -404 L${f(cx)} ${B + 10}`, lineOnly(5));
        for (const y of [-370, -326]) o += S.circle(cx - 14, y, 9, outline(c.button || '#6A4224', 3.5)) + S.path(`M${f(cx - 17)} ${y - 2} l6 4`, lineOnly(2.5));
        o += ribs(-W - 20, W + 20, T + 40, B, 22, c.topShade, 2.5);
      } else o += ribs(-W - 20, W + 20, T + 10, B, 22, c.topShade, 2.5);
      break;
    }
    case 'anchorSuit': {
      const kk = STATE8.losing;
      if (!back) {
        o += S.path(poly([[cx - 46 * k, T - 14], [cx + 46 * k, T - 14], [cx + 4 * k, -380], [cx - 4 * k, -380]], 4), { fill: c.shirt });
        const kx = cx + 2 * kk, ky = T + 16 + 26 * kk, rot = 9 * kk;
        o += S.g(S.path('M-10 0 L10 0 L18 150 L0 176 L-18 150 Z', outline(c.tie, 4.5)) + S.path('M-12 40 L14 22 M-14 80 L16 60 M-16 120 L18 100', lineOnly(5, c.tieStripe || '#FFD23F')) + S.path(poly([[-15, -16], [15, -16], [10, 8], [-10, 8]], 4), outline(c.tie, 4.5)), `translate(${f(kx)} ${f(ky)}) rotate(${f(rot)})`);
        for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 6)} ${T - 6} L${f(cx + sx * (42 + 20 * kk) * k)} ${T - 12} L${f(cx + sx * 30 * k)} ${T + 26 + 4 * kk} Z`, outline(c.shirt, 4));
        for (const sx of [-1, 1]) o += S.path(poly([[cx + sx * 46 * k, T - 16], [cx + sx * 80 * k, T - 16], [cx + sx * 70 * k, -470], [cx + sx * 86 * k, -452], [cx + sx * 8 * k, -378], [cx + sx * 4 * k, -390]], 3), outline(c.topShade, 4.5));
        o += S.path(`M${f(cx + 50 * k)} -440 L${f(cx + 64 * k)} -462 L${f(cx + 72 * k)} -444 L${f(cx + 84 * k)} -458 L${f(cx + 90 * k)} -440 Z`, outline('#FFFFFF', 3.5)) + S.path(`M${f(cx + 44 * k)} -440 L${f(cx + 94 * k)} -440`, lineOnly(4));
        o += S.circle(cx - 10, -350, 7, outline(c.button || '#2A2A35', 3));
      } else o += S.path(`M0 ${T + 20} L0 ${B}`, lineOnly(4, c.topShade));
      break;
    }
    case 'deliveryPolo': case 'mailShirt': {
      if (!back) {
        if (style.top === 'deliveryPolo') {
          o += S.path(`M${f(cx - 14)} ${T + 4} L${f(cx - 14)} -474 L${f(cx + 14)} -474 L${f(cx + 14)} ${T + 4} Z`, outline(c.topShade, 4)) + S.circle(cx, -494, 5, outline('#FFFFFF', 2.5));
          for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 6)} ${T - 6} L${f(cx + sx * 64 * k)} ${T - 8} L${f(cx + sx * 46 * k)} ${T + 30} Z`, outline(c.collar || c.topShade, 4.5));
          o += zoomLogo(cx + 56 * k, -446, 0.6);
        } else {
          o += neckV(26, 40);
          for (const sx of [-1, 1]) o += S.path(`M${f(cx + sx * 4)} ${T + 40} L${f(cx + sx * 46 * k)} ${T - 10} L${f(cx + sx * 40 * k)} ${T + 26} Z`, outline(c.collar || c.top, 4));
          o += S.path(`M${f(cx)} ${T + 40} L${f(cx)} ${B}`, lineOnly(4, c.topShade));
          for (const sx of [-1, 1]) o += S.path(poly([[cx + sx * 26 * k, -470], [cx + sx * 76 * k, -470], [cx + sx * 76 * k, -410], [cx + sx * 26 * k, -410]], 6), outline(c.top, 4)) + S.path(`M${f(cx + sx * 26 * k)} -456 L${f(cx + sx * 76 * k)} -456`, lineOnly(4));
          o += mailLogo(cx + 51 * k, -436, 0.42);
        }
      }
      break;
    }
    case 'joggerTank': {
      if (!back) {
        o += S.path(`M${f(cx - 44 * k)} ${T - 8} Q${f(cx)} ${T + 56} ${f(cx + 44 * k)} ${T - 8} Z`, outline(c.skin, 5));
        o += S.path(poly([[cx - 52 * k, -460], [cx + 52 * k, -460], [cx + 52 * k, -380], [cx - 52 * k, -380]], 6), outline('#FFFFFF', 4)) + txt(c.num || '26', cx, -398, 54, LINE) + S.circle(cx - 42 * k, -450, 4, { fill: '#C9CED8' }) + S.circle(cx + 42 * k, -450, 4, { fill: '#C9CED8' });
      }
      for (const sx of [-1, 1]) o += S.path(`M${sx * (W + 30)} ${T - 20} L${sx * (W - 26)} ${T - 20} Q${sx * (W - 30)} ${T + 50} ${sx * (W + 30)} ${T + 70} Z`, outline(c.skin, 5));
      o += S.path(`M${-W - 30} -340 L${W + 30} -340`, lineOnly(10, c.trim || '#FFFFFF'));
      break;
    }
    default: return null;
  }
  return o;
}
const TOPS8 = ['pjCoins', 'luluCoat', 'dadSweater', 'dadPJ', 'miaHoodie', 'chaseJacket', 'pizzaPolo', 'overalls8', 'grubbCardigan', 'anchorSuit', 'deliveryPolo', 'mailShirt', 'joggerTank'];

function outfitSide8(style, x0, x1) {
  const c = style.col;
  let o = '';
  switch (style.top) {
    case 'pjCoins': o += pjPrint(x0 - 20, x1 + 20, -540, -290, 9, c) + S.path(`M${x0 - 10} -548 L${x0 + 34} -548 L${x0 + 2} -490 Z`, outline(c.collar || c.topShade, 4)) + hem(-306, 140, c.topShade, 18); break;
    case 'luluCoat': o += S.path(`M${x0 + 16} -540 L${x0 + 16} -290`, lineOnly(5, c.topShade)) + S.path(`M${x0 - 10} -540 Q${x0 + 40} -548 ${x0 + 56} -516 Q${x0 + 40} -496 ${x0 - 10} -500 Z`, outline(c.collar, 5)) + S.g(S.path(poly([[-14, -6], [14, -6], [14, 6], [-14, 6]], 6), outline(c.toggle || '#2A3A6A', 3.5)), `translate(${x0 + 10} -420)`); break;
    case 'dadSweater': o += S.rect(x0 - 80, -512, x1 - x0 + 160, 62, 0, { fill: c.cream || '#F2E3C4' }) + S.path(zigzag(x0 - 80, x1 + 80, -506, 6, 18) + zigzag(x0 - 80, x1 + 80, -456, 6, 18), lineOnly(5, c.accent || '#C8463A')) + moose(x0 + 40, -482, 0.8, c.moose || '#7A3A2A', -1) + S.path(`M${x0 - 80} -300 Q${x0 + 20} -270 ${x1 + 40} -296 L${x1 + 40} -200 L${x0 - 80} -200 Z`, { fill: c.topShade }) + S.path(`M${x0 - 80} -300 Q${x0 + 20} -270 ${x1 + 40} -296`, lineOnly(4)); break;
    case 'dadPJ': o += plaid(x0 - 80, x1 + 40, -560, -240, c) + S.path(`M${x0 - 80} -300 Q${x0 + 20} -270 ${x1 + 40} -296 L${x1 + 40} -200 L${x0 - 80} -200 Z`, { fill: c.topShade }); break;
    case 'miaHoodie': o += S.path(poly([[x0 - 10, -404], [x0 + 56, -404], [x0 + 70, -312], [x0 - 10, -312]], 10), outline(c.pocket || c.top, 5)) + S.path(`M${x1 - 80} -548 Q${x1 + 14} -540 ${x1 + 14} -450 Q${x1 - 30} -470 ${x1 - 70} -500 Z`, outline(c.topShade, 5)) + S.path(`M${x0 + 6} -520 L${x0 + 2} -430`, lineOnly(9, LINE)) + S.path(`M${x0 + 6} -520 L${x0 + 2} -430`, lineOnly(4.5, c.cord || '#FFF6E0')); break;
    case 'chaseJacket': { const zz = zigzag(x0 - 40, x1 + 40, -470, 18, 50); o += S.path(`${zz} L${x1 + 40} -560 L${x0 - 40} -560 Z`, { fill: c.yoke }) + band(zz, 16, c.zig || '#FFE14D', 7) + S.path(`M${x0 + 4} -540 L${x0 + 4} -300`, lineOnly(9, LINE)); break; }
    case 'pizzaPolo': o += S.path(`M${x0 - 10} -548 L${x0 + 40} -548 L${x0 + 6} -500 Z`, outline(c.collar || '#FFFFFF', 4)); break;
    case 'overalls8': o += S.rect(x0 - 20, -392, x1 - x0 + 40, 120, 0, { fill: c.overall }) + S.path(`M${x0 - 20} -392 L${x1 + 20} -392`, lineOnly(5)) + S.rect(x0 - 20, -476, 36, 90, 0, { fill: c.overall }) + S.path(`M${x0 + 16} -476 L${x0 + 16} -392 M${x0 - 20} -476 L${x0 + 16} -476`, lineOnly(5)) + band(`M${x0 + 8} -470 L${x1 - 30} -545`, 20, c.overall, 6) + S.circle(x0 + 6, -466, 8, outline('#FFC93C', 3.5)); break;
    case 'grubbCardigan': o += S.path(`M${x0 - 10} -545 L${x0 + 26} -545 L${x0 + 4} -400 L${x0 - 10} -400 Z`, { fill: c.shirt }) + S.path(`M${x0 + 26} -545 L${x0 + 4} -400`, lineOnly(5)) + S.circle(x0 + 8, -370, 8, outline(c.button || '#6A4224', 3)); break;
    case 'anchorSuit': o += S.path(`M${x0 - 10} -545 L${x0 + 26} -545 L${x0 + 2} -440 L${x0 - 10} -440 Z`, { fill: c.shirt }) + S.path(`M${x0 - 10} -530 L${x0 + 4} -526 L${x0 + 2} -400 L${x0 - 12} -392 Z`, outline(c.tie, 4)) + S.path(`M${x0 + 26} -545 L${x0 + 2} -440 L${x0 + 10} -380`, lineOnly(5)); break;
    case 'deliveryPolo': o += S.path(`M${x0 - 10} -548 L${x0 + 40} -548 L${x0 + 6} -500 Z`, outline(c.collar || c.topShade, 4)); break;
    case 'mailShirt': o += S.path(`M${x0 - 10} -548 L${x0 + 34} -548 L${x0 + 2} -496 Z`, outline(c.collar || c.top, 4)) + S.path(poly([[x0 - 4, -470], [x0 + 30, -470], [x0 + 30, -414], [x0 - 4, -414]], 6), outline(c.top, 4)); break;
    case 'joggerTank': o += S.path(`M${x0 + 10} -560 L${x1 - 10} -560 Q${x1 - 20} -470 ${(x0 + x1) / 2} -460 Q${x0 + 20} -470 ${x0 + 10} -560 Z`, outline(c.skin, 5)) + S.path(`M${x0 - 20} -340 L${x1 + 20} -340`, lineOnly(10, c.trim || '#FFFFFF')); break;
    default: break;
  }
  return o;
}

// ====================================================================== LOWER GARMENTS over the legs: style.ext8 = { kind: 'aline' | 'hem' | 'coat', top, len, flare, col, shade }
function ext8Front(style, t, shade, back) {
  const e = style.ext8, c = style.col;
  if (!e) return '';
  const at = Math.abs(t), dir = t >= 0 ? 1 : -1;
  const cx = dir * at * 30, k = 1 - 0.12 * at;
  const W = (style.torsoW || 100) - (style.taper || 0);
  const y0 = e.top ?? -334, y1 = y0 + e.len, fl = e.flare || 0, wT = W + 4, wB = W + fl;
  const col = e.col || c.top, sh = e.shade || c.topShade;
  if (e.kind === 'aline') {
    const d = poly([[-wT, y0], [wT, y0], [wB, y1], [-wB, y1]], 14);
    let inner = S.rect(-wB - 20, y1 - 22, 2 * wB + 40, 30, 0, { fill: sh }) + S.path(`M${-wB - 20} ${y1 - 22} L${wB + 20} ${y1 - 22}`, lineOnly(4));
    if (!back) {
      inner += S.path(`M${f(cx)} ${y0} L${f(cx)} ${y1}`, lineOnly(5, sh)) + S.path(`M${f(cx + 16)} ${y0} L${f(cx + 16)} ${y1 - 22}`, stitch(sh, 3, '6 5'));
      inner += S.g(S.path(poly([[-16, -6], [16, -6], [16, 6], [-16, 6]], 6), outline(c.toggle || '#2A3A6A', 3.5)), `translate(${f(cx + 6)} ${y0 + 34}) rotate(-8)`);
      for (const sx of [-1, 1]) inner += S.path(poly([[cx + sx * 34 * k, y0 + 46], [cx + sx * 92 * k, y0 + 46], [cx + sx * 94 * k, y0 + 60], [cx + sx * 34 * k, y0 + 60]], 4), outline(sh, 4)) + S.circle(cx + sx * 63 * k, y0 + 56, 5, outline(c.toggle || '#2A3A6A', 2.5));
    }
    if (shade) inner += S.rect(-wB - 20, y0, 2 * wB + 40, 20, 0, { fill: '#000', opacity: 0.1 });
    return clipped(d, col, inner, 6);
  }
  if (e.kind === 'hem') {
    const d = poly([[-wT - 4, y0], [wT + 4, y0], [wB + 4, y1], [-wB - 4, y1]], 10);
    return clipped(d, col, ribs(-wB - 10, wB + 10, y0, y1, 12, shadeHex(col, 0.85), 3) + (shade ? S.rect(-wB - 20, y0, 2 * wB + 40, 12, 0, { fill: '#000', opacity: 0.12 }) : ''), 6);
  }
  // 'coat': open front panels (cardigan, suit jacket) with optional pockets (e.pockets: 'patch' | 'flap'), e.trowel
  let o = '';
  for (const sx of back ? [0] : [-1, 1]) {
    const pts = sx === 0 ? [[-wT, y0], [wT, y0], [wB, y1], [-wB, y1]]
      : sx > 0 ? [[cx + 8 * k, y0], [wT, y0], [wB, y1], [cx + (14 + fl * 0.6) * k, y1]] : [[-wT, y0], [cx - 8 * k, y0], [cx - (14 + fl * 0.6) * k, y1], [-wB, y1]];
    let inner = e.ribs ? ribs(-wB - 20, wB + 20, y0, y1, 22, sh, 2.5) : '';
    if (e.hemBand !== false) inner += S.rect(-wB - 20, y1 - 22, 2 * wB + 40, 30, 0, { fill: sh }) + S.path(`M${-wB - 20} ${y1 - 22} L${wB + 20} ${y1 - 22}`, lineOnly(4));
    if (sx && e.pockets === 'patch') inner += S.path(poly([[cx + sx * 30 * k, y0 + 24], [cx + sx * 86 * k, y0 + 24], [cx + sx * 86 * k, y0 + 80], [cx + sx * 30 * k, y0 + 80]], 8), outline(sh, 4.5));
    if (sx && e.pockets === 'flap') inner += S.path(`M${f(cx + sx * 40 * k)} ${y0 + 34} L${f(cx + sx * 92 * k)} ${y0 + 34}`, lineOnly(6)) + S.path(poly([[cx + sx * 40 * k, y0 + 34], [cx + sx * 92 * k, y0 + 34], [cx + sx * 92 * k, y0 + 48], [cx + sx * 40 * k, y0 + 48]], 3), outline(sh, 3.5));
    if (shade) inner += S.rect(-wB - 20, y0, 2 * wB + 40, 20, 0, { fill: '#000', opacity: 0.1 });
    o += clipped(poly(pts, 10), col, inner, 6);
    if (sx > 0 && e.trowel) o += S.g(S.rect(-8, -46, 16, 50, 6, outline('#B8763A', 4)) + S.path('M-14 4 L14 4 L10 40 Q0 52 -10 40 Z', outline('#C9CED8', 4)), `translate(${f(cx + 70 * k)} ${y0 + 30}) rotate(10)`);
  }
  if (!back && e.buttons) for (const y of e.buttons) o += S.circle(cx - 18 * k, y0 + y, 8, outline(c.button || '#FFFFFF', 3));
  return o;
}
function ext8Side(style, x0, x1) {
  const e = style.ext8, c = style.col;
  if (!e) return '';
  const y0 = e.top ?? -334, y1 = y0 + e.len, fl = e.flare || 0;
  const col = e.col || c.top, sh = e.shade || c.topShade;
  const d = poly([[x0 - 10, y0], [x1 + 10, y0], [x1 + fl * 0.7, y1], [x0 - fl * 0.6, y1]], 12);
  let inner = e.kind === 'hem' ? ribs(x0 - fl - 20, x1 + fl + 20, y0, y1, 12, shadeHex(col, 0.85), 3) : S.rect(x0 - fl - 20, y1 - 22, x1 - x0 + 2 * fl + 40, 30, 0, { fill: sh }) + S.path(`M${x0 - fl - 20} ${y1 - 22} L${x1 + fl + 20} ${y1 - 22}`, lineOnly(4));
  if (e.kind === 'aline') inner += S.path(`M${x0 + 16} ${y0} L${x0 + 16 - fl * 0.5} ${y1}`, lineOnly(5, sh)) + S.path(poly([[x0 + 30, y0 + 46], [x0 + 80, y0 + 46], [x0 + 80, y0 + 60], [x0 + 30, y0 + 60]], 4), outline(sh, 4));
  if (e.kind === 'coat') inner += S.path(`M${x0 + 4} ${y0} L${x0 - fl * 0.4} ${y1}`, lineOnly(5));
  return clipped(d, col, inner, 6);
}

// ====================================================================== TORSO
function torsoPath(style) {
  const W = style.torsoW || 100, Wb = W - (style.taper || 0), T = -533, B = -306;
  if (!style.belly) return poly([[-W, T], [W, T], [Wb, B], [-Wb, B]], 16);
  const bx = Wb + style.belly;
  return `M${-W + 16} ${T} L${W - 16} ${T} Q${W} ${T} ${W} ${T + 16} Q${W + 2} -468 ${bx} -404 Q${bx + 8} -338 ${bx - 10} -306 Q${bx - 40} -262 0 -258 Q${-bx + 40} -262 ${-bx + 10} -306 Q${-bx - 8} -338 ${-bx} -404 Q${-W - 2} -468 ${-W} ${T + 16} Q${-W} ${T} ${-W + 16} ${T} Z`;
}
function makeTorso8(style) {
  if (!TOPS8.includes(style.top)) return L7.makeTorso7(style);
  const c = style.col;
  const W = style.torsoW || 100, Wb = W - (style.taper || 0);
  return function torso(t, shade, back = false) {
    const at = Math.abs(t), dir = t >= 0 ? 1 : -1;
    const cx = dir * at * 30, k = 1 - 0.12 * at;
    const T = -533, B = style.belly ? -258 : -306;
    let o = '';
    if (style.ext8 && style.ext8.under) o += ext8Front(style, t, shade, back);
    const id = S.uid('t8');
    const d = torsoPath(style);
    let inner = outfit8(style, t, shade, back, T, B, W) || '';
    if (shade) {
      inner += S.rect(-Wb - 40, B - 26, 2 * Wb + 80, 30, 0, { fill: '#000', opacity: 0.1 });
      if (at > 0.02) inner += S.rect(dir > 0 ? -Wb - 50 : W + (style.belly || 0) - 34 * at - 10, T - 10, 34 * at + 60, B - T + 40, 0, { fill: '#000', opacity: 0.22 });
    }
    o += S.clipDef(id, S.path(d)) + S.path(d, { fill: c.top }) + S.g(inner, null, { 'clip-path': `url(#${id})` }) + S.path(d, outline('none'));
    // things outside the clip: hood rings / stand-up collars round the neck (the head covers their middle)
    if (style.top === 'miaHoodie' && !back) o += S.path(`M${f(cx - 134 * k)} ${T + 18} Q${f(cx - 152 * k)} ${T - 60} ${f(cx)} ${T - 68} Q${f(cx + 152 * k)} ${T - 60} ${f(cx + 134 * k)} ${T + 18} Q${f(cx)} ${T - 22} ${f(cx - 134 * k)} ${T + 18} Z`, outline(c.topShade, 5.5));
    if (style.top === 'chaseJacket' && !back) o += S.path(`M${f(cx - 70 * k)} ${T + 14} L${f(cx - 76 * k)} ${T - 40} Q${f(cx)} ${T - 58} ${f(cx + 76 * k)} ${T - 40} L${f(cx + 70 * k)} ${T + 14} Q${f(cx)} ${T - 4} ${f(cx - 70 * k)} ${T + 14} Z`, outline(c.yoke, 5.5));
    if (style.top === 'luluCoat' && back) o += clipped(`M-120 -548 Q-130 -590 0 -594 Q130 -590 120 -548 Q120 -440 0 -420 Q-120 -440 -120 -548 Z`, c.top, S.path('M-96 -546 Q0 -574 96 -546', lineOnly(20, c.collar)) + S.path('M0 -540 L0 -430', lineOnly(4, c.topShade)), 6);
    if (style.top === 'chaseJacket' && back) o += S.path(`M-74 ${T + 10} L-78 ${T - 36} Q0 ${T - 50} 78 ${T - 36} L74 ${T + 10} Z`, outline(c.yoke, 5.5));
    if (style.ext8 && !style.ext8.under) o += ext8Front(style, t, shade, back);
    return o;
  };
}
function makeTorsoSide8(style) {
  if (!TOPS8.includes(style.top)) return L7.makeTorsoSide7(style);
  const c = style.col;
  const k = (style.torsoW || 100) / 100;
  const x0 = -62 * k, x1 = 70 * k + Math.max(0, -(style.taper || 0)) * 0.6;
  return function torsoSide(shade) {
    let o = '';
    if (style.top === 'luluCoat') o += clipped(`M${x1 - 70} -548 Q${x1 - 40} -600 ${x1 + 20} -590 Q${x1 + 60} -570 ${x1 + 50} -500 Q${x1 + 30} -440 ${x1 - 10} -450 Z`, c.top, S.path(`M${x1 - 60} -550 Q${x1 - 20} -590 ${x1 + 30} -570`, lineOnly(16, c.collar)), 6);
    if (style.ext8 && style.ext8.under) o += ext8Side(style, x0, x1);
    const td = style.belly
      ? `M${x0 + 14} -535 L${x1 - 14} -535 Q${x1} -535 ${x1} -520 L${x1 + 4} -300 L${x0 + 20} -282 Q${x0 - 50 - style.belly} -300 ${x0 - 54 - style.belly} -380 Q${x0 - 50 - style.belly} -450 ${x0 - 8} -500 Q${x0} -512 ${x0} -520 Q${x0} -535 ${x0 + 14} -535 Z`
      : S.roundedPath([[x0, -535], [x1, -535], [x1 + Math.max(0, -(style.taper || 0)) * 0.4, -305], [x0 - Math.max(0, -(style.taper || 0)) * 0.6, -305]], 16);
    const tid = S.uid('ts8');
    let inner = S.rect(x0 - 18, -545, 40, 260, 0, { fill: c.topShade || c.top, opacity: 0.6 }) + outfitSide8(style, x0, x1);
    if (shade) inner += S.rect(x0 - 80, style.belly ? -300 : -330, x1 - x0 + 120, 30, 0, { fill: '#000', opacity: 0.12 });
    o += S.clipDef(tid, S.path(td)) + S.path(td, { fill: c.top }) + S.g(inner, null, { 'clip-path': `url(#${tid})` }) + S.path(td, outline('none'));
    if (style.top === 'chaseJacket') o += S.path(`M${x0 + 10} -520 L${x0 + 4} -580 L${x0 + 60} -586 L${x0 + 70} -526 Z`, outline(c.yoke, 5));
    if (style.top === 'miaHoodie') o += S.path(`M${x0 + 30} -520 Q${x1 + 30} -610 ${x1 + 16} -500 Q${x1 - 20} -520 ${x0 + 30} -520 Z`, outline(c.topShade, 5));
    if (style.ext8 && !style.ext8.under) o += ext8Side(style, x0, x1);
    return o;
  };
}

// ====================================================================== ARMS: looks7 rules (bendL/bendR) + sleeve prints, lightning stripes,
// ribbed cuffs, elbow patches (side view), wristwatch
// style: sleeve 'short'|'long'|'none', armW, sleevePat ('pj'|'plaid'), sleeveZig (colour), cuffRibs, elbowPatch (colour), watch (colour)
const EL_F = L7.EL_F, EL_S = L7.EL_S;
function armSeg(y0, y1, w0, w1, r0 = 17, r1 = 17) { return S.roundedPath([[-w0, y0, r0], [w0, y0, r0], [w1, y1, r1], [-w1, y1, r1]]); }
function makeArm8(style) {
  const c = style.col;
  const kw = style.armW || 1;
  const sc = c.sleeve || c.top;
  return function arm({ shade = true, dim = false, view = 'front', side = 1, pose = {} } = {}) {
    const sv = view === 'side';
    const hw0 = (sv ? 40 : 30) * kw, hw1 = 40 * kw, len = sv ? 248 : 268, el = sv ? EL_S : EL_F;
    const bend = clamp(+(side < 0 ? pose.bendL : pose.bendR) || 0, -175, 175);
    const sl = style.sleeve;
    const sleeveY = sl === 'long' ? (sv ? 206 : 226) : sl === 'none' ? -40 : (sv ? 100 : 112);
    const hwE = (hw0 + hw1) / 2 + 2;
    const fill = (y0, y1, wq) => {
      let inner = '';
      if (sl !== 'none' && sleeveY > y0) {
        inner += S.rect(-wq - 10, y0 - 30, 2 * wq + 20, Math.min(sleeveY, y1 + 40) - y0 + 30, 0, { fill: sc });
        const pat = PATTERNS[style.sleevePat];
        if (pat) inner += pat(-wq - 10, wq + 10, Math.max(-30, y0 - 20), Math.min(sleeveY, y1 + 40), 5 + y0, c, 0.9);
        if (style.sleeveZig) { const zz = `M${f(wq * 0.3)} ${f(Math.max(0, y0))} ` + (() => { let d = ''; let i = 0; for (let y = Math.max(0, y0) + 24; y < Math.min(sleeveY - 26, y1 + 30); y += 24, i++) d += `L${f(wq * 0.3 + (i % 2 ? 12 : -12))} ${f(y)} `; return d; })(); inner += S.path(zz, lineOnly(13, LINE)) + S.path(zz, lineOnly(7, style.sleeveZig)); }
        if (style.elbowPatch && sv && el > y0 && el < y1) inner += S.ellipse(-hwE * 0.2, el - 6, hwE * 0.62, 34, outline(style.elbowPatch, 4)) + S.ellipse(-hwE * 0.2, el - 6, hwE * 0.44, 24, stitch(shadeHex(style.elbowPatch, 1.3), 2.5, '5 4'));
        if (sl === 'long' && sleeveY - 18 < y1 + 40) {
          inner += S.rect(-wq - 10, sleeveY - 22, 2 * wq + 20, 22, 0, { fill: c.cuff || c.topShade || '#0003' }) + S.path(`M${-wq - 10} ${sleeveY - 22} L${wq + 10} ${sleeveY - 22}`, lineOnly(4.5));
          if (style.cuffRibs) inner += ribs(-wq - 6, wq + 6, sleeveY - 20, sleeveY, 10, shadeHex(c.cuff || c.topShade, 0.82), 2.5);
        }
        if (sleeveY < y1 + 30) inner += S.path(`M${-wq - 10} ${sleeveY} L${wq + 10} ${sleeveY}`, lineOnly(SW));
      }
      if (style.watch && len - 70 < y1 && len - 70 > y0 - 30) inner += S.rect(-wq - 10, len - 78, 2 * wq + 20, 16, 0, { fill: '#5A4030' }) + S.rect(-12, len - 84, 24, 26, 6, outline(style.watch, 3.5));
      if (shade) inner += S.rect((sv ? 22 : 20) * kw, y0 - 30, 24 * kw, y1 - y0 + 60, 0, { fill: '#000', opacity: 0.07 });
      if (dim) inner += S.rect(-wq - 20, y0 - 30, 2 * wq + 40, y1 - y0 + 60, 0, { fill: '#000', opacity: 0.14 });
      return inner;
    };
    if (Math.abs(bend) < 2) return clipped(armSeg(-18, len, hw0, hw1), c.skin, fill(-18, len, hw1));
    const fr = sv ? bend : -bend;
    const up = clipped(armSeg(-18, el + 30, hw0, hwE, 17, 30), c.skin, fill(-18, el + 30, hwE));
    const fore = clipped(armSeg(el - 30, len, hwE, hw1, 30, 17), c.skin, fill(el - 30, len, hw1));
    return up + S.g(fore, `rotate(${f(fr)} 0 ${el})`);
  };
}

// ====================================================================== LEGS + SHOES
// style: pantsShape 'wide'|'straight', legW, pantsPat ('pj'|'plaid'), legStripe (colour), shorts (length along the thigh),
// socks / sockStripe / sockH, boots8 { col, h } (wellies' shaft), shoe kind (see shoe8)
function legBody8(style, J, wOut, wIn, shade, dim, sideView) {
  const c = style.col;
  const Lb = bentLimb(J, wOut, wIn, 24);
  const id = S.uid('lg8');
  const wc = Math.max(wOut[2], wIn[2]) + 16, wq = Math.max(wOut[0], wIn[0]) + 16;
  const alongShin = (from, to, col, o = {}) => { const a = add2(J.ankle, mul2(Lb.u2, -from)), b = add2(J.ankle, mul2(Lb.u2, -to)); return S.path(`M${P(add2(a, mul2(Lb.n2, -wc)))} L${P(add2(a, mul2(Lb.n2, wc)))} L${P(add2(b, mul2(Lb.n2, wc)))} L${P(add2(b, mul2(Lb.n2, -wc)))} Z`, { fill: col, ...o }); };
  const alongThigh = (from, to, col) => { const a = add2(J.hip, mul2(Lb.u1, from)), b = add2(J.hip, mul2(Lb.u1, to)); return S.path(`M${P(add2(a, mul2(Lb.n1, -wq)))} L${P(add2(a, mul2(Lb.n1, wq)))} L${P(add2(b, mul2(Lb.n1, wq)))} L${P(add2(b, mul2(Lb.n1, -wq)))} Z`, { fill: col }); };
  let inner = '';
  const base = style.shorts ? c.skin : c.pants;
  if (style.shorts) inner += alongThigh(-60, style.shorts, c.pants) + (shade ? alongThigh(-60, 30, c.pantsShade) : '');
  const pat = PATTERNS[style.pantsPat];
  if (pat) inner += pat(-160, 160, -60, 320, 8, c, 0.9);
  if (style.legStripe) {
    const off = sideView ? 0 : wOut[0] - 14;
    const d = `M${P(add2(add2(J.hip, mul2(Lb.u1, -24)), mul2(Lb.n1, off)))} L${P(add2(J.knee, mul2(Lb.n1, off)))} L${P(add2(J.ankle, mul2(Lb.n2, sideView ? 0 : wOut[2] - 14)))}`;
    inner += S.path(d, lineOnly(12, style.legStripe));
  }
  if (shade && !style.shorts) { const a = add2(J.hip, mul2(Lb.u1, -40)), b = add2(J.hip, mul2(Lb.u1, 44)); inner += S.path(`M${P(add2(a, mul2(Lb.n1, -wq)))} L${P(add2(a, mul2(Lb.n1, wq)))} L${P(add2(b, mul2(Lb.n1, wq)))} L${P(add2(b, mul2(Lb.n1, -wq)))} Z`, { fill: c.pantsShade }); }
  const sockH = style.sockH || 46;
  if (style.socks) { inner += alongShin(sockH, -2, style.socks); if (style.sockStripe) for (let y = sockH - 12; y > 6; y -= 22) inner += alongShin(y, y - 9, style.sockStripe); }
  if (style.boots8) inner += alongShin(style.boots8.h, -2, style.boots8.col) + alongShin(style.boots8.h, style.boots8.h - 14, shadeHex(style.boots8.col, 0.8)) + alongShin(style.boots8.h - 30, 10, '#FFFFFF', { opacity: 0.18 });
  if (dim) inner += S.path(Lb.d, { fill: '#000', opacity: 0.25 });
  let o = S.clipDef(id, S.path(Lb.d)) + S.path(Lb.d, { fill: base }) + S.g(inner, null, { 'clip-path': `url(#${id})` });
  if (Lb.crease && !style.socks && !style.shorts) o += S.path(Lb.crease, lineOnly(5));
  o += S.path(Lb.d, outline('none'));
  const ring = (from, w = 5) => { const a = add2(J.ankle, mul2(Lb.u2, -from)); return S.path(`M${P(add2(a, mul2(Lb.n2, wOut[2] + 2)))} L${P(add2(a, mul2(Lb.n2, -wIn[2] - 2)))}`, lineOnly(w)); };
  if (style.socks) o += ring(sockH);
  if (style.boots8) o += ring(style.boots8.h, 6);
  if (style.shorts) { const a = add2(J.hip, mul2(Lb.u1, style.shorts)); o += S.path(`M${P(add2(a, mul2(Lb.n1, wOut[1] + 2)))} L${P(add2(a, mul2(Lb.n1, -wIn[1] - 2)))}`, lineOnly(5)); }
  const cid = S.uid('cf8');
  const cut = S.clipDef(cid, S.el('rect', { x: -700, y: -1400, width: 1400, height: 1408, transform: `translate(${P(J.ankle)}) rotate(${f(J.foot)})` }));
  return cut + S.g(o, null, { 'clip-path': `url(#${cid})` });
}
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul2 = (a, k) => [a[0] * k, a[1] * k];
// shoe kinds: sneaker (default) | lightup (kid velcro sneakers, blinking sole lights with STATE8.t) | hightop | chunky | moccasin |
// slipper (fuzzy) | welly | dress | boot
function shoe8(style, { x0, x1, back, dim, shade, toeCx, side, fi = 0 }) {
  const c = style.col;
  const kind = style.shoe || 'sneaker';
  const dimC = (col) => (dim ? shadeHex(col, 0.82) : col);
  const sole = dimC(c.sole || '#FFFFFF');
  let s = '';
  const toeArc = (r = 42, h = 37, col = c.toe) => (side ? `M${x0 + 8} -4 A${r + 2} ${h + 1} 0 0 1 ${x0 + 2 * r + 4} -4 Z` : `M${f(toeCx - r)} -2 A${r} ${h} 0 0 1 ${f(toeCx + r)} -2 Z`);
  if (kind === 'welly') {
    s += S.path(S.roundedPath([[x0 - 4, -20], [x1 + 6, -20], [x1 + 8, 40], [x0 - 6, 40]], 24), outline(dimC(c.welly || '#3E8E4A')));
    s += S.rect(x0 - 6, 26, x1 - x0 + 14, 16, 6, outline(dimC(shadeHex(c.welly || '#3E8E4A', 0.6)), 5));
    if (!back) s += S.path(side ? `M${x0 + 16} -8 Q${x0 + 40} -16 ${x0 + 70} -10` : `M${f(toeCx - 30)} -6 Q${f(toeCx)} -16 ${f(toeCx + 30)} -6`, lineOnly(6, '#FFFFFF55'));
    return s;
  }
  if (kind === 'moccasin' || kind === 'slipper') {
    const body = dimC(c.toe || '#8A5A3A');
    s += S.path(S.roundedPath([[x0 - 4, -18], [x1 + 4, -18], [x1 + 4, 40], [x0 - 4, 40]], 22), outline(body));
    s += S.path(`M${x0 - 2} 30 L${x1 + 2} 30`, lineOnly(8, dimC(c.soleShade || shadeHex(c.toe || '#8A5A3A', 0.7))));
    if (!back && kind === 'moccasin') s += S.path(side ? `M${x0 + 6} 4 Q${x0 + 40} -20 ${x0 + 80} 4` : `M${f(toeCx - 34)} 6 Q${f(toeCx)} -26 ${f(toeCx + 34)} 6`, stitch(dimC(c.cuffFluff || '#F2E6CC'), 4, '6 5'));
    let fl = '';
    const fx0 = side ? x0 + 90 : x0 + 4, fx1 = side ? x1 : x1;
    for (let x = fx0; x < fx1; x += 20) fl += `M${x} -16 a10 10 0 0 1 20 0 `;
    s += S.path(fl, { fill: dimC(kind === 'moccasin' ? (c.cuffFluff || '#F2E6CC') : body), stroke: LINE, 'stroke-width': 4 });
    return s;
  }
  if (kind === 'dress') {
    s += S.path(S.roundedPath([[x0, -2], [x1, -2], [x1 + 2, 34], [x0, 34]], 18), outline(dimC(c.toe || '#1E1E26')));
    s += S.rect(x0, 30, x1 - x0, 10, 3, outline(dimC('#3A2A22'), 4));
    if (!back) s += S.path(side ? `M${x0 + 14} 8 Q${x0 + 40} -2 ${x0 + 70} 6` : `M${f(toeCx - 24)} 10 Q${f(toeCx)} 0 ${f(toeCx + 24)} 10`, lineOnly(6, '#FFFFFF88'));
    return s;
  }
  if (kind === 'boot') {
    const up = side ? [[x0 + 60, -44], [x1, -44], [x1 + 4, 30], [x0 + 60, 30]] : [[x0 + 2, -44], [x0 + (x1 - x0) * 0.62, -44], [x0 + (x1 - x0) * 0.62, 30], [x0 + 2, 30]];
    s += S.path(S.roundedPath(up, 14), outline(dimC(c.toe || '#7A5A3A')));
    s += S.path(S.roundedPath([[x0 - 4, -8], [x1 + 4, -8], [x1 + 6, 30], [x0 - 6, 30]], 16), outline(dimC(c.toe || '#7A5A3A')));
    s += S.rect(x0 - 6, 24, x1 - x0 + 12, 20, 7, outline(dimC(c.soleShade || '#3A2A22'), 5));
    return s;
  }
  // sneaker family
  const chunky = kind === 'chunky';
  if (kind === 'hightop') {
    const up = side ? [[x0 + 74, -62], [x1 + 2, -62], [x1 + 2, 20], [x0 + 74, 20]] : [[x0 + 4, -62], [x0 + (x1 - x0) * 0.6, -62], [x0 + (x1 - x0) * 0.6, 20], [x0 + 4, 20]];
    s += S.path(S.roundedPath(up, 12), outline(dimC(c.shaft || c.sole)));
    const cx = side ? x0 + 130 : x0 + (x1 - x0) * 0.32;
    s += S.circle(cx, -26, 13, outline(dimC(c.toe), 3.5));
    if (!back) s += S.path(side ? `M${x0 + 80} -48 l18 6 M${x0 + 80} -30 l18 6` : `M${f(x0 + 22)} -48 l24 6 M${f(x0 + 22)} -30 l24 6`, lineOnly(5, dimC(c.lace || LINE)));
  }
  const top = chunky ? -10 : -4, bot = chunky ? 50 : 42;
  const soleD = S.roundedPath([[x0 - (chunky ? 4 : 0), top], [x1 + (chunky ? 4 : 0), top], [x1 + (chunky ? 4 : 0), bot], [x0 - (chunky ? 4 : 0), bot]], 14);
  s += S.path(soleD, outline(sole));
  if (chunky) s += S.rect(x0, 28, x1 - x0, 10, 4, { fill: dimC(c.soleBand || '#2BB5A0') }) + S.path(soleD, outline('none'));
  if (kind === 'lightup') {
    s += S.rect(x0 + 2, 24, x1 - x0 - 4, 14, 5, { fill: dimC('#FFFFFF') });
    const cols = ['#FF4FA0', '#3DF2FF', '#FFE14D', '#7ED957'];
    const xs = side ? [x0 + 20, x0 + 70, x0 + 120, x0 + 170] : [x0 + 20, x0 + 54, x0 + 88, x0 + 122].filter((x) => x < x1 - 6);
    xs.forEach((x, i) => {
      const on = (Math.floor(STATE8.t * 6) + i + fi) % 3 !== 0;
      if (on) s += S.circle(x, 31, 15, { fill: cols[i % 4], opacity: 0.35 });
      s += S.circle(x, 31, 7, { fill: on ? cols[i % 4] : '#9AA0AE', stroke: LINE, 'stroke-width': 2.5 });
    });
    s += S.path(soleD, outline('none'));
  } else if (shade) s += S.path(`M${x0 + 6} ${chunky ? 44 : 32} L${x1 - 6} ${chunky ? 44 : 32}`, lineOnly(6, dimC(c.soleShade || '#E0E0EA')));
  if (!back) {
    s += S.path(toeArc(chunky ? 46 : 42, chunky ? 42 : 37), outline(dimC(c.toe)));
    if (kind === 'lightup') s += side ? S.rect(x0 + 20, -26, 70, 16, 6, outline(dimC(c.strap || '#FFFFFF'), 4)) : S.rect(toeCx - 34, -24, 68, 16, 6, outline(dimC(c.strap || '#FFFFFF'), 4));
    else if (c.toe !== c.sole) s += S.path(side ? `M${x0 + 30} -22 Q${x0 + 50} -32 ${x0 + 70} -22` : `M${f(toeCx - 22)} -18 Q${f(toeCx)} -30 ${f(toeCx + 22)} -18`, lineOnly(4.5, '#fff'));
    if (chunky && c.swoosh) s += S.path(side ? `M${x0 + 60} 14 Q${x0 + 140} 20 ${x1 - 10} -2` : `M${f(x0 + 6)} 16 Q${f(x0 + 60)} 22 ${f(x1 - 6)} 2`, lineOnly(7, dimC(c.swoosh)));
  }
  return s;
}
function makeLeg8(style) {
  const kw = style.legW || 1;
  return function leg({ shade = true, dim = false, toeShift = 0, back = false, J, side = 1 } = {}) {
    const straight = style.pantsShape !== 'wide';
    const wOut = (straight ? [42, 46, 54] : [42, 74, 103]).map((v) => v * kw), wIn = [40, 40, 40].map((v) => v * kw);
    const o = legBody8(style, J, wOut, wIn, shade, dim, false);
    const x1 = (straight ? 94 : 107) * kw, x0 = -44 * kw;
    const s = shoe8(style, { x0, x1, back, dim, shade, toeCx: (straight ? 24 : 30) * kw + toeShift, side: false, fi: side > 0 ? 1 : 0 });
    return o + S.g(s, `translate(${P(J.ankle)}) rotate(${f(J.foot)})`);
  };
}
function makeLegSide8(style) {
  const c = style.col;
  const kw = style.legW || 1;
  return function legSide({ shade = true, dim = false, J } = {}) {
    const straight = style.pantsShape !== 'wide';
    const wOut = (straight ? [62, 64, 68] : [64, 74, 85]).map((v) => v * kw), wIn = (straight ? [56, 58, 62] : [58, 69, 80]).map((v) => v * kw);
    const o = legBody8(style, J, wOut, wIn, shade, dim, true);
    const sc = { ...style, col: { ...c, toe: c.toe === c.sole ? (dim ? c.soleShade : c.sole) : c.toe } };
    const s = shoe8(sc, { x0: -138 * kw, x1: 88 * kw, back: false, dim, shade, toeCx: -86 * kw, side: true, fi: dim ? 1 : 0 });
    return o + S.g(s, `translate(${P(J.ankle)}) rotate(${f(J.foot)})`);
  };
}

// ====================================================================== dress8()
function dress8(d) {
  const st = d.style, a = st.acc || {};
  d.torso = makeTorso8(st);
  d.torsoSide = makeTorsoSide8(st);
  d.arm = makeArm8(st);
  d.leg = makeLeg8(st);
  d.legSide = makeLegSide8(st);
  const k = st.headK;
  const H = L.HAIR[st.hair] || L.HAIR.none;
  const h0 = d.head, hs0 = d.headSide;
  if (st.brow8) d.head = (face, t, shade) => h0(face, t, shade) + L5.headScale(brows8Front(st, face, t, H), k);
  if (st.brow8 || a.beard8 || a.nose8 || a.bushyStache8 || a.roundSpecs8 || a.fakeStache8 || a.freckles8) d.headSide = (face, shade) => hs0(face, shade) + L5.headScale(sideAcc8(st, face), k);
  if (a.roundSpecs8) { const hb0 = d.headBack; d.headBack = (face, shade) => hb0(face, shade) + L5.headScale(S.path('M-176 -722 L-140 -716 M176 -722 L140 -716', lineOnly(9, a.roundSpecs8.col || '#7A4A2A')), k); }
  return d;
}

// ====================================================================== LITE CROWD HUMANS (looks7 liteHuman + afro puffs, hoodies, backpacks)
function liteHuman8(sp) {
  const base = sp.hairStyle === 'puffs' ? { ...sp, hairStyle: 'buzz' } : sp.hairStyle === 'mohawk' ? { ...sp, hairStyle: 'buzz' } : sp;
  const d = L7.liteHuman(base);
  const st = (fill, w = 7) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round' });
  const head0 = d.head, side0 = d.headSide, back0 = d.headBack, torso0 = d.torso;
  if (sp.hairStyle === 'puffs') {
    const pc = (cx, cy) => [[cx, cy, 46], [cx - 34, cy - 20, 30], [cx + 30, cy - 30, 30], [cx + 40, cy + 14, 28], [cx - 38, cy + 20, 28], [cx, cy + 40, 28], [cx - 4, cy - 44, 28]];
    const pf = (fx) => puffs([...pc(-150 + fx * 0.4, -950), ...pc(150 + fx * 0.4, -950)], sp.hair, 7);
    d.head = (fc, t) => pf((t || 0) * 40) + head0(fc, t);
    d.headSide = (fc) => puffs([[60, -990, 50], [24, -1020, 32], [96, -1016, 32], [100, -964, 30], [20, -960, 30]], sp.hair, 7) + side0(fc);
    d.headBack = (fc) => back0(fc) + pf(0);
    d.dims.top = Math.max(d.dims.top, 1020);
  }
  if (sp.hairStyle === 'mohawk') {
    const mh = (x) => S.path(`M${f(x - 30)} -880 L${f(x - 24)} -1040 L${f(x)} -1010 L${f(x + 10)} -1060 L${f(x + 30)} -880 Z`, st(sp.hair2 || sp.hair));
    d.head = (fc, t) => head0(fc, t) + mh((t || 0) * 16);
    d.headSide = (fc) => side0(fc) + S.path('M-120 -900 L-100 -1030 L-40 -990 L20 -1060 L60 -990 L130 -1010 L130 -880 Z', st(sp.hair2 || sp.hair));
    d.headBack = (fc) => back0(fc) + mh(0);
    d.dims.top = Math.max(d.dims.top, 1060);
  }
  if (sp.hoodie) {
    d.torso = (t, shade, back) => torso0(t, shade, back) + (back ? S.path('M-90 -540 Q-96 -410 0 -396 Q96 -410 90 -540 Z', st(shadeHex(sp.shirt, 0.85), 6)) : S.path(`M${f(-132 + (t || 0) * 30)} -515 Q${f(-150 + (t || 0) * 30)} -592 ${f((t || 0) * 30)} -600 Q${f(150 + (t || 0) * 30)} -592 ${f(132 + (t || 0) * 30)} -515 Q${f((t || 0) * 30)} -556 ${f(-132 + (t || 0) * 30)} -515 Z`, st(shadeHex(sp.shirt, 0.85), 6)));
  }
  return d;
}
// a lite backpack (crowd kids): front straps / the pack (body space)
function liteBag(view, turn = 0, col = '#3B82C4') {
  const st = (fill, w = 7) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round' });
  if (view === 'side') return S.path(S.roundedPath([[40, -560], [170, -540], [176, -340], [50, -330]], 30), st(col));
  if (view === 'back') return S.path(S.roundedPath([[-120, -560], [120, -560], [128, -320], [-128, -320]], 40), st(col)) + S.path(S.roundedPath([[-80, -430], [80, -430], [84, -330], [-84, -330]], 24), st(shadeHex(col, 0.82), 6));
  const cx = turn * 30;
  return S.path(`M${f(cx - 74)} -536 L${f(cx - 80)} -350 M${f(cx + 74)} -536 L${f(cx + 80)} -350`, { fill: 'none', stroke: LINE, 'stroke-width': 26, 'stroke-linecap': 'round' }) + S.path(`M${f(cx - 74)} -536 L${f(cx - 80)} -350 M${f(cx + 74)} -536 L${f(cx + 80)} -350`, { fill: 'none', stroke: shadeHex(col, 0.82), 'stroke-width': 13, 'stroke-linecap': 'round' });
}

module.exports = {
  dress8, makeTorso8, makeTorsoSide8, makeArm8, makeLeg8, makeLegSide8, outfit8, TOPS8, STATE8, PATTERNS,
  dadSpecs, tinyHat, hoodDown, fakeStache, boxCat, coinIcon, bolt, moose, leaf, puffBall, palmTuft, pizzaLogo, zoomLogo, mailLogo,
  liteHuman8, liteBag, pjPrint, plaid, ear8, beardFront, wellingTears,
};
