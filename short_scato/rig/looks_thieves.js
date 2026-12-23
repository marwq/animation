// Looks for the two night thieves of the Scatolino short ("NOBODY EVER STEALS THE $1 BRAINROT"), on top of looks3..looks8:
//  * SNEAK — a small cheeky thief kid: charcoal pullover hoodie with the HOOD UP (drawstrings, kangaroo pocket), a black DOMINO MASK
//    whose top edge doubles as his eyebrows (so every expression reads through it), big eyes, a gap-tooth grin as his neutral, messy
//    chestnut strands poking out of the hood, a grey-and-black striped long-sleeve peeking at the cuffs, fingerless gloves, dark
//    joggers with ribbed cuffs, soft black sneakers with white soles. Hood down = a messy chestnut mop + the hood lying round his neck.
//  * BRUTE — a huge, wide, soft-bellied thief with a soft heart: a navy watch-cap beanie with a thick rolled cuff, small kind dot eyes
//    under heavy dark brows, a big round nose, dark stubble + sideburns, a black-and-white wide-STRIPED sweater, dark work trousers
//    with knee patches, big laced work boots, thick black gloves.
//  * props: the burlap LOOT SACK (patches, a faded "$", a rope tie; closed / open with the mouth up; wiggles when something alive is
//    inside), Sneak's little loot bag + cord, his torch with a cheap pale beam.
// Registered hair entries: L.HAIR.sneakHood, L.HAIR.sneakMess, L.HAIR.bruteBeanie. Designs: TH.D.sneak, TH.D.sneakNoHood, TH.D.brute.
// Per-draw options go through STATE (set by cast.js draw.sneak / draw.brute around one draw, then reset — never draw designs directly).
// Nothing here runs for any other character (their output stays byte-identical).
'use strict';

const S = require('./svg');
const C = require('./palette');
const F = require('./face');
const L = require('./looks');
const L3 = require('./looks3');
const L4 = require('./looks4');
const L5 = require('./looks5');
const L6 = require('./looks6');
const L7 = require('./looks7');
const L8 = require('./looks8');
const { makeDesign } = require('./r6');
const { bentLimb } = require('./body');
const { f, clamp } = S;

const SW = C.lineW;
const LINE = C.line;
const outline = (fill, w = SW) => ({ fill, stroke: LINE, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const lineOnly = (w = SW, color = LINE) => ({ fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
const P = (p) => `${f(p[0])} ${f(p[1])}`;
const poly = (pts, r = 6) => S.roundedPath(pts, r);
const mapPoly = (fn, pts, r) => poly(pts.map(fn), r);
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clipped = (d, fill, inner, w = SW) => {
  const id = S.uid('th');
  return S.clipDef(id, S.path(d)) + S.path(d, { fill }) + (inner ? S.g(inner, null, { 'clip-path': `url(#${id})` }) : '') + (w ? S.path(d, outline('none', w)) : '');
};
const { shadeHex, band } = L6;
const { hm, headScale } = L5;
const { leaf, ear8 } = L8;
const stitch = (col, w = 3.5, dash = '8 6') => ({ fill: 'none', stroke: col, 'stroke-width': w, 'stroke-dasharray': dash, 'stroke-linecap': 'round' });
const dotD = (x, y, r) => `M${f(x - r)} ${f(y)} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z `;
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul2 = (a, k) => [a[0] * k, a[1] * k];
function ribs(x0, x1, y0, y1, gap, col, w = 3) { let d = ''; for (let x = x0; x <= x1; x += gap) d += `M${f(x)} ${f(y0)} L${f(x)} ${f(y1)} `; return S.path(d, lineOnly(w, col)); }

// per-draw options (cast.js sets them around one draw, then resets): t (time), face (the face being drawn: Sneak's mask brows),
// tiptoe 0..1 (heels up)
const STATE = { t: 0, face: null, tiptoe: 0 };

// ====================================================================== COLOURS
const SNEAK_COL = {
  skin: '#F7D6BE', skinShade: '#E8BC9C', skinShade2: '#C99474', hair: '#6A4230', hairShade: '#4A2C1E', hairHi: '#4C4D5A', hairHi2: '#8E6048', brow: '#4A2C1E',
  hood: '#3A3B47', hoodShade: '#2B2C36', hoodLining: '#1F2028', cord: '#E9E9F2', aglet: '#B8BEC8',
  mask: '#17171C', maskHi: '#4A4A5C',
  top: '#3A3B47', topShade: '#2B2C36', sleeve: '#3A3B47', cuff: '#2B2C36',
  under: '#A4AAB8', underStripe: '#26262E', glove: '#24242C', gloveHi: '#44444F',
  pants: '#2C3040', pantsShade: '#222532', pantsCuff: '#232634',
  sole: '#FFFFFF', soleShade: '#DADBE6', toe: '#2C2C36', upper: '#2C2C36', upperHi: '#4A4A58', lace: '#FFFFFF',
};
const BRUTE_COL = {
  skin: '#E6B08A', skinShade: '#D29872', skinShade2: '#B87C58', hair: '#30251F', hairShade: '#1E1612', hairHi: '#4A5C92', hairMark: '#4A3A30', brow: '#2A201C',
  hat: '#2C3C6C', hatShade: '#202D54', hatCuff: '#344778', hatRib: '#233160', hatLabel: '#D8BC86',
  stubble: '#3A2C26', nose: '#E8A07C',
  top: '#F3EFE6', topShade: '#DAD4C6', stripe: '#24252C', stripeShade: '#17181D', sleeve: '#F3EFE6', cuff: '#24252C',
  glove: '#1F1F26', gloveHi: '#4A4A58',
  pants: '#3B4150', pantsShade: '#2E3340', patch: '#4C5466',
  boot: '#5A3C2A', bootShade: '#3E2A1E', bootSole: '#1F1B19', bootLace: '#D8BC86', toe: '#5A3C2A', sole: '#1F1B19', soleShade: '#141110',
};
// the burlap of the loot sacks
const SACK = { burlap: '#CDA56A', shade: '#AE8650', dark: '#7A5A32', inside: '#4A3620', patch: '#E0C48E', patch2: '#B88A56', rope: '#8E6A3C', ropeHi: '#B48C5A', ink: '#7A5A32' };

// ====================================================================== SNEAK'S DOMINO MASK (front + side; its top edge = his brows)
function maskBrows(face) {
  const fr = F.resolveFace(face || 'neutral');
  return { L: fr.brows.L || [0, 0], R: fr.brows.R || [0, 0] };
}
// front: band across the eyes (drawn under the eyes), ends at ±ex (under the hood edge) or with knot tails (hood down)
function maskFront(feat, c, face, ex = 132, tails = false, t = 0) {
  const br = maskBrows(face);
  const half = (sx) => {
    const b = sx < 0 ? br.L : br.R;
    const bi = b[0] * 0.75, bo = b[1] * 0.75;
    return [[sx * 6, -748 + bi * 0.35], [sx * 22, -790 + bi], [sx * 62, -808 + (bi + bo) * 0.5], [sx * 112, -790 + bo], [sx * ex, -764 + bo * 0.5],
      [sx * (ex + 4), -700], [sx * ex, -664], [sx * 104, -632], [sx * 60, -624], [sx * 26, -640], [sx * 6, -672]];
  };
  const R = half(1), Lh = half(-1).reverse();
  const pts = [...R, ...Lh].map(feat);
  const d = poly(pts, 12);
  let o = S.path(d, outline(c.mask, 6));
  // eye holes (skin) under the 'mid' eyes: closed / happy / half-lidded eyes still read on the black mask
  const fx0 = feat([0, 0])[0], at = Math.min(1, Math.abs(fx0) / 40), dir = fx0 >= 0 ? 1 : -1;
  const kN = 1 - 0.04 * at, kF = 1 - 0.3 * at;
  for (const sx of [-1, 1]) { const e = feat([sx * 60, -704]); o += S.ellipse(e[0], e[1] + 3, 54 * (sx * dir > 0 ? kN : kF), 70, { fill: c.skin }); }
  // a little sheen on the top edge + the brow ridges as soft grey lines (read the expression through the mask)
  for (const sx of [-1, 1]) {
    const h = half(sx);
    const a = feat([h[1][0], h[1][1] + 12]), m = feat([h[2][0], h[2][1] + 13]), b = feat([h[3][0], h[3][1] + 12]);
    o += S.path(`M${P(a)} Q${P(m)} ${P(b)}`, lineOnly(6, c.maskHi));
  }
  if (tails) {
    const sw = Math.sin(t * 5) * 6;
    const k = feat([ex + 2, -716]);
    o += S.path(`M${f(k[0])} ${f(k[1] - 6)} q40 ${f(-10 + sw)} 70 ${f(10 + sw)} q-16 16 -24 6 q-14 -6 -46 6 Z M${f(k[0])} ${f(k[1] + 6)} q34 ${f(20 + sw)} 52 ${f(52 + sw)} q-14 8 -22 -2 q-12 -18 -30 -26 Z`, outline(c.mask, 5)) + S.circle(k[0] + 4, k[1], 12, outline(c.mask, 5));
  }
  return o;
}
function maskSide(c, face, back = -40) {
  const b = maskBrows(face).L;
  const bi = b[0] * 0.75, bo = b[1] * 0.75;
  const d = poly([[-176, -760 + bi * 0.5], [-160, -804 + bi], [-118, -814 + (bi + bo) * 0.5], [-78, -798 + bo], [back, -776], [back, -664], [-80, -640], [-128, -634], [-168, -650], [-180, -700]], 12);
  return S.path(d, outline(c.mask, 6)) + S.path(`M-156 ${f(-790 + bi)} Q-118 ${f(-802 + (bi + bo) * 0.5)} -82 ${f(-786 + bo)}`, lineOnly(6, c.maskHi)) + S.ellipse(-116, -712, 52, 86, { fill: c.skin });
}

// ====================================================================== HAIR / HEADGEAR (registered into L.HAIR)
// hood outlines (front: outer = hair map, opening = feat map)
const HOOD_OUT = [[-160, -566], [-184, -700], [-188, -820], [-172, -914], [-124, -984], [-50, -1016], [0, -1026], [50, -1016], [124, -984], [172, -914], [188, -820], [184, -700], [160, -566]];
const HOOD_IN = [[132, -572], [136, -760], [128, -820], [96, -846], [0, -856], [-96, -846], [-128, -820], [-136, -760], [-132, -572]];
const HOOD_BACK = [[-160, -560], [-184, -700], [-188, -820], [-172, -914], [-124, -984], [-50, -1016], [0, -1026], [50, -1016], [124, -984], [172, -914], [188, -820], [184, -700], [160, -560], [100, -544], [0, -540], [-100, -544]];
const HOOD_SIDE = [[-150, -858], [-128, -946], [-50, -1004], [56, -1014], [144, -964], [188, -860], [192, -700], [172, -592], [126, -552], [44, -548], [12, -600], [-6, -700], [-30, -800], [-100, -856]];
// chestnut strands poking out from under the hood brim
function strands(feat, c, k = 1) {
  let o = '';
  for (const [b, cc, e, w] of [[[-70, -842], [-96, -820], [-88, -776], 34], [[-24, -850], [-20, -812], [-2, -780], 38], [[30, -846], [52, -820], [70, -790], 32], [[76, -836], [100, -818], [104, -792], 24]]) {
    o += leaf(feat([b[0], b[1]]), feat([cc[0], cc[1]]), feat([e[0], e[1]]), w * k, c.hair, c.hairShade, 5);
  }
  return o;
}
function drawstring(a, sx, len = 86, t = 0) {
  const sw = Math.sin(t * 3 + sx) * 4;
  const d = `M${f(a[0])} ${f(a[1])} Q${f(a[0] + sx * 8)} ${f(a[1] + len * 0.5)} ${f(a[0] - sx * 4 + sw)} ${f(a[1] + len)}`;
  return S.path(d, lineOnly(11, LINE)) + S.path(d, lineOnly(5.5, SNEAK_COL.cord)) + S.rect(a[0] - sx * 4 + sw - 6, a[1] + len - 4, 12, 20, 4, outline(SNEAK_COL.aglet, 3));
}

Object.assign(L.HAIR, {
  // SNEAK, hood up: the hood frames the face (lining band, centre seam, a soft peak), strands poke out, drawstrings hang from the
  // opening; the domino mask is drawn here too (before the eyes) with the brows of STATE.face
  sneakHood: {
    browY: -790, nametagY: -1120, fill: 'hood',
    behind(hair, feat, c) { return S.path(mapPoly(hair, [[-150, -566], [-176, -760], [-160, -930], [-80, -1000], [80, -1000], [160, -930], [176, -760], [150, -566]], 40), { fill: c.hoodLining }); },
    front: (hair, feat) => poly([...HOOD_OUT.map(hair), ...HOOD_IN.map(feat)], 22),
    details(hair, feat, c, shade) {
      const inner = HOOD_IN.map(feat);
      let o = S.path(poly(inner, 22), { fill: 'none', stroke: c.hoodLining, 'stroke-width': 30, 'stroke-linejoin': 'round' });
      o += S.path(`M${P(feat([0, -870]))} Q${P(hair([0, -960]))} ${P(hair([0, -1036]))}`, lineOnly(4.5, c.hoodShade));
      o += S.path(`M${P(feat([-122, -870]))} Q${P(hair([-150, -760]))} ${P(hair([-150, -600]))} M${P(feat([122, -870]))} Q${P(hair([150, -760]))} ${P(hair([150, -600]))}`, stitch(c.hoodShade, 3.5, '9 7'));
      if (shade) o += S.path(`M${P(hair([-150, -930]))} Q${P(hair([-96, -1000]))} ${P(hair([-14, -1018]))}`, lineOnly(16, '#FFFFFF22')) + S.path(`M${P(hair([150, -620]))} L${P(hair([186, -760]))}`, lineOnly(18, '#00000022'));
      return o;
    },
    over(hair, feat, c) {
      let o = strands(feat, c);
      o += maskFront(feat, c, STATE.face, 134, false);
      for (const sx of [-1, 1]) o += drawstring(feat([sx * 104, -584]), sx, 92, STATE.t);
      return o;
    },
    side: () => poly(HOOD_SIDE, 22),
    sideOver(c) {
      let o = S.path('M-100 -850 Q-38 -810 -12 -700 Q0 -620 40 -554', { fill: 'none', stroke: c.hoodLining, 'stroke-width': 24, 'stroke-linecap': 'round' }) + S.path(poly(HOOD_SIDE, 22), outline('none'));
      o += S.path('M-104 -950 Q-40 -994 50 -998', lineOnly(14, '#FFFFFF22')) + S.path('M-30 -992 Q84 -994 170 -900', lineOnly(4.5, c.hoodShade));
      o += leaf([-112, -852], [-134, -834], [-142, -800], 28, c.hair, c.hairShade, 5) + leaf([-76, -848], [-82, -826], [-96, -804], 22, c.hair, c.hairShade, 5);
      o += maskSide(c, STATE.face, -20);
      o += drawstring([14, -574], -1, 92, STATE.t);
      return o;
    },
    back: () => poly(HOOD_BACK, 24),
    backOver(c) {
      return S.path('M0 -1018 Q10 -820 0 -552', lineOnly(4.5, c.hoodShade)) + S.path('M-150 -930 Q-90 -1000 -10 -1016', lineOnly(16, '#FFFFFF22')) + S.path('M-176 -566 Q0 -520 176 -566', lineOnly(5, c.hoodShade));
    },
  },
  // SNEAK, hood down: a messy chestnut mop (a cowlick, tufts every way, a fringe falling onto the mask) + the mask with its knot
  sneakMess: {
    browY: -790, nametagY: -1120,
    front: (hair, feat) => poly([...[[-150, -742], [-168, -830], [-200, -868], [-162, -904], [-186, -966], [-126, -954], [-108, -1018], [-52, -986], [-8, -1052], [34, -990], [96, -1028], [106, -966], [172, -978], [154, -924], [198, -884], [162, -846], [152, -742]].map(hair),
      ...[[138, -744], [132, -800], [112, -792], [98, -838], [72, -808], [46, -848], [20, -812], [-8, -852], [-36, -814], [-62, -844], [-88, -806], [-114, -828], [-132, -798], [-138, -744]].map(feat)], 6),
    details(hair, feat, c, shade) {
      let o = S.path(`M${P(feat([-40, -830]))} Q${P(hair([-70, -900]))} ${P(hair([-108, -1000]))} M${P(feat([30, -836]))} Q${P(hair([30, -930]))} ${P(hair([-6, -1040]))} M${P(feat([96, -830]))} Q${P(hair([120, -900]))} ${P(hair([166, -970]))} M${P(hair([-150, -840]))} L${P(hair([-190, -870]))}`, lineOnly(4.5, c.hairShade));
      if (shade) o += S.path(`M${P(hair([-130, -910]))} Q${P(hair([-60, -972]))} ${P(hair([20, -968]))}`, lineOnly(13, c.hairHi));
      return o;
    },
    over(hair, feat, c) { return maskFront(feat, c, STATE.face, 142, true, STATE.t); },
    side: () => poly([[-178, -812], [-206, -846], [-170, -886], [-176, -950], [-110, -946], [-70, -1016], [-14, -974], [44, -1034], [76, -970], [150, -990], [140, -930], [196, -900], [168, -850], [196, -796], [170, -720], [132, -706], [96, -770], [10, -800], [-90, -822]], 6),
    sideOver(c) {
      let o = S.path('M-60 -990 L-110 -870 M20 -1000 L0 -860 M110 -960 L120 -860', lineOnly(4.5, c.hairShade));
      o += maskSide(c, STATE.face, -6);
      const sw = Math.sin(STATE.t * 5) * 6;
      o += S.path(`M-6 -716 q50 ${f(-8 + sw)} 90 ${f(14 + sw)} q-14 14 -24 6 q-20 -8 -66 0 Z M-6 -704 q40 ${f(22 + sw)} 62 ${f(56 + sw)} q-14 8 -22 -2 q-14 -20 -40 -34 Z`, outline(c.mask, 5)) + S.circle(-4, -710, 13, outline(c.mask, 5));
      return o;
    },
    back: () => poly([[-160, -660], [-170, -860], [-206, -880], [-166, -918], [-150, -980], [-90, -962], [-50, -1020], [0, -982], [50, -1040], [96, -970], [156, -990], [150, -926], [198, -890], [164, -852], [160, -660], [118, -628], [84, -652], [44, -620], [0, -648], [-44, -620], [-84, -652], [-120, -628]], 6),
    backOver(c) {
      let o = S.path('M-100 -660 L-120 -900 M0 -670 L20 -980 M100 -660 L120 -910', lineOnly(4.5, c.hairShade));
      // the mask band across the back of the head + the knot
      const sw = Math.sin(STATE.t * 5) * 6;
      o += S.path('M-146 -748 Q0 -770 146 -748 L146 -716 Q0 -738 -146 -716 Z', outline(c.mask, 5));
      o += S.path(`M0 -742 q-18 ${f(40 + sw)} -40 ${f(76 + sw)} q16 6 24 -2 q10 -30 16 -70 Z M0 -742 q22 ${f(36 - sw)} 50 ${f(64 - sw)} q-12 10 -22 2 q-14 -24 -28 -62 Z`, outline(c.mask, 5)) + S.circle(0, -738, 14, outline(c.mask, 5));
      return o;
    },
  },
  // BRUTE: a navy watch-cap beanie with a thick ribbed rolled cuff (a little woven label), short dark hair + sideburns, small ears,
  // dark stubble on the jaw (drawn before the eyes / mouth)
  bruteBeanie: {
    browY: -786, nametagY: -1110, fill: 'hat',
    behind(hair, feat, c) {
      let o = '';
      for (const sx of [-1, 1]) { const e = hair([sx * 144, -708]); o += ear8(e[0], e[1], sx, c.skin, c.skinShade2, 0.86); }
      for (const sx of [-1, 1]) o += S.path(mapPoly(hair, [[sx * 136, -826], [sx * 160, -826], [sx * 164, -770], [sx * 150, -736], [sx * 136, -740]], 8), outline(c.hair, 6));
      return o;
    },
    front: (hair) => mapPoly(hair, [[-164, -850], [-166, -922], [-144, -986], [-84, -1028], [0, -1042], [84, -1028], [144, -986], [166, -922], [164, -850]], 24),
    details(hair, feat, c, shade) {
      let o = '';
      for (let x = -132; x <= 132; x += 26) o += S.path(`M${P(hair([x, -900]))} Q${P(hair([x * 0.9, -980]))} ${P(hair([x * 0.5, -1034]))}`, lineOnly(4, c.hatRib));
      if (shade) o += S.path(`M${P(hair([-118, -962]))} Q${P(hair([-56, -1018]))} ${P(hair([20, -1026]))}`, lineOnly(16, '#FFFFFF2E')) + S.path(`M${P(hair([150, -900]))} Q${P(hair([140, -970]))} ${P(hair([96, -1010]))}`, lineOnly(14, '#00000026'));
      return o;
    },
    over(hair, feat, c) {
      // stubble + sideburns first (under the cuff, eyes, nose and mouth)
      const H = (x, y) => P(hair([x, y])), Fe = (x, y) => P(feat([x, y]));
      const sd = `M${H(-138, -748)} L${H(-138, -610)} Q${H(-136, -562)} ${H(-92, -560)} L${H(92, -560)} Q${H(136, -562)} ${H(138, -610)} L${H(138, -748)} L${Fe(122, -748)} Q${Fe(118, -668)} ${Fe(86, -646)} Q${Fe(40, -628)} ${Fe(0, -650)} Q${Fe(-40, -628)} ${Fe(-86, -646)} Q${Fe(-118, -668)} ${Fe(-122, -748)} Z`;
      let o = S.path(sd, { fill: c.stubble, opacity: 0.24 });
      let dots = '';
      for (let i = 0; i < 46; i++) {
        const u = hash(i * 3.1), v = hash(i * 7.7 + 1);
        const x = -118 + u * 236, y = -640 + v * 70 + Math.abs(x) * 0.1;
        if (Math.abs(x) < 34 && y < -612) continue;
        dots += dotD(...feat([x, y]), 2.6);
      }
      o += S.path(dots, { fill: c.stubble, opacity: 0.55 });
      for (const sx of [-1, 1]) o += S.path(`M${H(sx * 139, -820)} L${H(sx * 139, -716)} Q${Fe(sx * 128, -708)} ${Fe(sx * 120, -724)} L${Fe(sx * 120, -820)} Z`, { fill: c.hair });
      // the rolled cuff
      o += S.path(mapPoly(hair, [[-178, -906], [178, -906], [176, -812], [-176, -812]], 22), outline(c.hatCuff, 6.5));
      let d = '';
      for (let x = -160; x <= 160; x += 18) d += `M${H(x, -898)} L${H(x, -820)} `;
      o += S.path(d, lineOnly(3.5, c.hatRib));
      o += S.path(`M${H(-170, -864)} Q${Fe(0, -872)} ${H(170, -864)}`, lineOnly(4, '#00000022'));
      const lb = hair([112, -862]);
      o += S.g(S.rect(-22, -15, 44, 30, 5, outline(c.hatLabel, 3.5)) + S.rect(-15, -8, 30, 16, 2, stitch(shadeHex(c.hatLabel, 0.7), 2, '4 3')), `translate(${P(lb)}) rotate(-4)`);
      return o;
    },
    side: () => poly([[-168, -846], [-164, -940], [-100, -1014], [20, -1042], [126, -1006], [170, -920], [172, -846]], 24),
    sideBehind(c) { return S.path(poly([[60, -820], [174, -820], [180, -720], [150, -690], [100, -700], [70, -760]], 14), outline(c.hair, 6)); },
    sideOver(c) {
      let o = S.path('M-60 -646 Q-100 -618 -150 -646 L-176 -626 Q-176 -560 -130 -556 L30 -556 Q44 -620 24 -700 L-4 -740 Q-16 -668 -60 -646 Z', { fill: c.stubble, opacity: 0.22 });
      let dots = '';
      for (let i = 0; i < 26; i++) dots += dotD(-150 + hash(i * 2.3) * 190, -630 + hash(i * 5.9) * 64, 2.6);
      o += S.path(dots, { fill: c.stubble, opacity: 0.55 });
      o += S.path('M-4 -822 L-4 -748 Q8 -736 22 -748 L22 -822 Z', { fill: c.hair });
      o += ear8(36, -706, 1, c.skin, c.skinShade2, 0.86);
      o += S.path(poly([[-182, -910], [176, -910], [178, -814], [-184, -814]], 22), outline(c.hatCuff, 6.5));
      let d = '';
      for (let x = -166; x <= 166; x += 18) d += `M${x} -902 L${x} -822 `;
      o += S.path(d, lineOnly(3.5, c.hatRib));
      return o;
    },
    back: () => poly([[-164, -850], [-166, -922], [-144, -986], [-84, -1028], [0, -1042], [84, -1028], [144, -986], [166, -922], [164, -850]], 24),
    backOver(c) {
      let o = '';
      for (const sx of [-1, 1]) o += ear8(sx * 144, -708, sx, c.skin, c.skinShade2, 0.8);
      o += S.path(poly([[-150, -830], [150, -830], [152, -640], [120, -622], [80, -636], [40, -620], [0, -634], [-40, -620], [-80, -636], [-120, -622], [-152, -640]], 10), outline(c.hair, 6));
      o += S.path('M-100 -740 q8 16 0 30 M-30 -720 q8 16 0 30 M40 -720 q8 16 0 30 M110 -740 q-8 16 0 30', lineOnly(4, c.hairMark));
      let d = '';
      for (let x = -132; x <= 132; x += 26) d += `M${x} -900 Q${f(x * 0.9)} -980 ${f(x * 0.5)} -1034 `;
      o += S.path(d, lineOnly(4, c.hatRib));
      o += S.path(poly([[-178, -906], [178, -906], [176, -812], [-176, -812]], 22), outline(c.hatCuff, 6.5));
      let r = '';
      for (let x = -160; x <= 160; x += 18) r += `M${x} -898 L${x} -820 `;
      return o + S.path(r, lineOnly(3.5, c.hatRib));
    },
  },
});

// ====================================================================== TORSO (front + side) — style.top 'sneakHoodie' | 'bruteStripes'
function torsoPath(style) {
  const W = style.torsoW || 100, Wb = W - (style.taper || 0), T = -533, B = -306;
  if (!style.belly) return poly([[-W, T], [W, T], [Wb, B], [-Wb, B]], 16);
  const bx = Wb + style.belly;
  return `M${-W + 16} ${T} L${W - 16} ${T} Q${W} ${T} ${W} ${T + 16} Q${W + 2} -468 ${bx} -404 Q${bx + 8} -338 ${bx - 10} -306 Q${bx - 40} -262 0 -258 Q${-bx + 40} -262 ${-bx + 10} -306 Q${-bx - 8} -338 ${-bx} -404 Q${-W - 2} -468 ${-W} ${T + 16} Q${-W} ${T} ${-W + 16} ${T} Z`;
}
// wide horizontal stripes (curved a little over a belly): fn(y) -> band path
function stripeBands(x0, x1, y0, y1, gap, bow = 0) {
  let d = '';
  for (let y = y0; y < y1; y += gap * 2) d += `M${f(x0)} ${f(y)} Q${f((x0 + x1) / 2)} ${f(y + bow)} ${f(x1)} ${f(y)} L${f(x1)} ${f(y + gap)} Q${f((x0 + x1) / 2)} ${f(y + gap + bow)} ${f(x0)} ${f(y + gap)} Z `;
  return d;
}
function hoodRing(cx, k, T, c) {
  return S.path(`M${f(cx - 138 * k)} ${T + 20} Q${f(cx - 158 * k)} ${T - 62} ${f(cx)} ${T - 70} Q${f(cx + 158 * k)} ${T - 62} ${f(cx + 138 * k)} ${T + 20} Q${f(cx)} ${T - 22} ${f(cx - 138 * k)} ${T + 20} Z`, outline(c.hoodShade, 5.5)) +
    S.path(`M${f(cx - 112 * k)} ${T + 2} Q${f(cx)} ${T - 40} ${f(cx + 112 * k)} ${T + 2}`, lineOnly(10, c.hoodLining));
}
function makeTorsoTh(style) {
  const c = style.col;
  const W = style.torsoW || 100, Wb = W - (style.taper || 0);
  const hoodDown = style.hoodDown;
  return function torso(t, shade, back = false) {
    const at = Math.abs(t), dir = t >= 0 ? 1 : -1;
    const cx = dir * at * 30, k = 1 - 0.12 * at;
    const T = -533, B = style.belly ? -258 : -306;
    const id = S.uid('tt');
    const d = torsoPath(style);
    let inner = '';
    let o = '';
    if (style.top === 'sneakHoodie') {
      if (!back) {
        const pk = poly([[cx - 76 * k, -408], [cx + 76 * k, -408], [cx + 98 * k, -330], [cx - 98 * k, -330]], 8);
        inner += S.path(pk, outline(c.topShade, 5)) + S.path(`M${f(cx - 64 * k)} -398 L${f(cx - 84 * k)} -336 M${f(cx + 64 * k)} -398 L${f(cx + 84 * k)} -336`, stitch(shadeHex(c.top, 1.35), 3, '7 6'));
        if (shade) inner += S.path(poly([[cx - 76 * k, -408], [cx + 76 * k, -408], [cx + 76 * k, -398], [cx - 76 * k, -398]], 2), { fill: '#000', opacity: 0.18 });
        // a tiny white paw-print sticker on the chest (his "tiptoe" tag)
        inner += S.g(S.ellipse(0, 4, 10, 8, { fill: '#D7DAE4' }) + S.circle(-11, -8, 4.5, { fill: '#D7DAE4' }) + S.circle(-3, -13, 4.5, { fill: '#D7DAE4' }) + S.circle(6, -12, 4.5, { fill: '#D7DAE4' }) + S.circle(13, -5, 4.5, { fill: '#D7DAE4' }), `translate(${f(cx + 52 * k)} -480)`);
      } else inner += S.path(`M-70 ${T + 16} Q0 ${T + 60} 70 ${T + 16}`, lineOnly(4.5, c.topShade));
      // ribbed hem band
      inner += S.rect(-Wb - 30, B - 34, 2 * Wb + 60, 40, 0, { fill: c.topShade }) + S.path(`M${-Wb - 30} ${B - 34} L${Wb + 30} ${B - 34}`, lineOnly(4.5)) + ribs(-Wb - 20, Wb + 20, B - 30, B, 12, shadeHex(c.topShade, 0.8), 3);
    } else if (style.top === 'bruteStripes') {
      const bx = Wb + (style.belly || 0) + 20;
      inner += S.path(stripeBands(-bx, bx, T + 26, B - 30, 34, 14), { fill: c.stripe });
      if (!back) {
        // ribbed crew neck
        inner += S.path(`M${f(cx - 64 * k)} ${T - 8} Q${f(cx)} ${T + 40} ${f(cx + 64 * k)} ${T - 8} L${f(cx + 46 * k)} ${T - 8} Q${f(cx)} ${T + 20} ${f(cx - 46 * k)} ${T - 8} Z`, outline(c.stripe, 4.5));
        if (shade) inner += S.ellipse(cx - 40 * k, -404, 70 * k, 40, { fill: '#FFFFFF', opacity: 0.1 }) + S.path(`M${f(cx - 110 * k)} -320 Q${f(cx)} -262 ${f(cx + 110 * k)} -320`, lineOnly(8, '#00000026'));
      } else inner += S.path(`M-60 ${T - 4} Q0 ${T + 18} 60 ${T - 4}`, lineOnly(14, c.stripe));
      inner += S.path(`M${-bx - 20} ${B - 26} Q0 ${B - 6} ${bx + 20} ${B - 26} L${bx + 20} ${B + 30} L${-bx - 20} ${B + 30} Z`, { fill: c.stripe }) + S.path(`M${-bx - 20} ${B - 26} Q0 ${B - 6} ${bx + 20} ${B - 26}`, lineOnly(4.5, '#000')) + ribs(-bx, bx, B - 20, B + 10, 14, c.stripeShade, 3);
    }
    if (shade) {
      inner += S.rect(-Wb - 60, B - 26, 2 * Wb + 120, 30, 0, { fill: '#000', opacity: 0.08 });
      if (at > 0.02) inner += S.rect(dir > 0 ? -Wb - (style.belly || 0) - 60 : W + (style.belly || 0) - 34 * at - 10, T - 10, 34 * at + 70, B - T + 40, 0, { fill: '#000', opacity: 0.2 });
    }
    o += S.clipDef(id, S.path(d)) + S.path(d, { fill: c.top }) + S.g(inner, null, { 'clip-path': `url(#${id})` }) + S.path(d, outline('none'));
    if (style.top === 'sneakHoodie' && hoodDown) {
      if (!back) {
        o += hoodRing(cx, k, T, c);
        for (const sx of [-1, 1]) o += drawstring([cx + sx * 30 * k, T + 6], sx, 96, STATE.t);
      } else o += clipped(`M-128 ${T - 14} Q-136 ${T - 64} 0 ${T - 70} Q136 ${T - 64} 128 ${T - 14} Q124 ${T + 110} 0 ${T + 128} Q-124 ${T + 110} -128 ${T - 14} Z`, c.hood, S.path(`M-104 ${T - 16} Q0 ${T - 50} 104 ${T - 16}`, lineOnly(20, c.hoodLining)) + S.path(`M0 ${T - 30} L0 ${T + 120}`, lineOnly(4, c.hoodShade)), 6);
    }
    return o;
  };
}
function makeTorsoSideTh(style) {
  const c = style.col;
  const k = (style.torsoW || 100) / 100;
  const x0 = -62 * k, x1 = 70 * k;
  const bl = style.belly || 0;
  return function torsoSide(shade) {
    let o = '';
    const td = bl
      ? `M${f(x0 + 14)} -535 L${f(x1 - 14)} -535 Q${f(x1)} -535 ${f(x1)} -520 L${f(x1 + 4)} -300 L${f(x0 + 20)} -282 Q${f(x0 - 50 - bl)} -300 ${f(x0 - 54 - bl)} -380 Q${f(x0 - 50 - bl)} -450 ${f(x0 - 8)} -500 Q${f(x0)} -512 ${f(x0)} -520 Q${f(x0)} -535 ${f(x0 + 14)} -535 Z`
      : poly([[x0, -535], [x1, -535], [x1, -305], [x0, -305]], 16);
    const tid = S.uid('tts');
    let inner = S.rect(x0 - 18, -545, 40, 260, 0, { fill: c.topShade, opacity: 0.6 });
    if (style.top === 'sneakHoodie') {
      inner += S.path(poly([[x0 - 10, -408], [x0 + 52, -408], [x0 + 66, -330], [x0 - 10, -330]], 10), outline(c.topShade, 5));
      inner += S.rect(x0 - 30, -340, x1 - x0 + 60, 40, 0, { fill: c.topShade }) + S.path(`M${f(x0 - 30)} -340 L${f(x1 + 30)} -340`, lineOnly(4.5)) + ribs(x0 - 20, x1 + 20, -336, -306, 12, shadeHex(c.topShade, 0.8), 3);
    } else if (style.top === 'bruteStripes') {
      inner += S.path(stripeBands(x0 - bl - 80, x1 + 20, -507, -300, 34, 8), { fill: c.stripe });
      inner += S.rect(x0 - bl - 80, -310, x1 - x0 + bl + 120, 40, 0, { fill: c.stripe }) + S.path(`M${f(x0 - bl - 80)} -310 L${f(x1 + 40)} -310`, lineOnly(4.5, '#000')) + ribs(x0 - bl - 70, x1 + 30, -306, -280, 14, c.stripeShade, 3);
      if (shade) inner += S.ellipse(x0 - bl * 0.5, -420, 50, 34, { fill: '#FFFFFF', opacity: 0.1 });
    }
    if (shade) inner += S.rect(x0 - bl - 80, bl ? -300 : -330, x1 - x0 + bl + 120, 30, 0, { fill: '#000', opacity: 0.1 });
    o += S.clipDef(tid, S.path(td)) + S.path(td, { fill: c.top }) + S.g(inner, null, { 'clip-path': `url(#${tid})` }) + S.path(td, outline('none'));
    if (style.top === 'sneakHoodie' && style.hoodDown) o += clipped(`M${f(x0 + 30)} -548 Q${f(x1 - 10)} -600 ${f(x1 + 44)} -560 Q${f(x1 + 60)} -470 ${f(x1 + 14)} -430 Q${f(x1 - 30)} -470 ${f(x0 + 30)} -520 Z`, c.hood, S.path(`M${f(x0 + 40)} -540 Q${f(x1)} -584 ${f(x1 + 36)} -548`, lineOnly(16, c.hoodLining)), 5.5) + drawstring([x0 + 10, -530], -1, 90, STATE.t);
    if (style.top === 'bruteStripes') o += S.path(`M${f(x0 + 6)} -548 Q${f((x0 + x1) / 2)} -530 ${f(x1 - 10)} -548`, lineOnly(16, c.stripe)) + S.path(`M${f(x0 + 6)} -548 Q${f((x0 + x1) / 2)} -530 ${f(x1 - 10)} -548`, lineOnly(4.5, '#000'));
    return o;
  };
}

// ====================================================================== ARMS: looks7/8 elbow rules (bendL / bendR) + Sneak's striped
// under-cuff + fingerless gloves, Brute's striped sleeves + thick black mitts
// style.arm8th = { sleeveTo: [front, side], under: { to: [front, side] } | null, glove: { kind: 'fingerless' | 'mitt', from: [f, s] },
//                  stripes: gap | 0 }
const EL_F = L7.EL_F, EL_S = L7.EL_S;
function armSeg(y0, y1, w0, w1, r0 = 17, r1 = 17) { return S.roundedPath([[-w0, y0, r0], [w0, y0, r0], [w1, y1, r1], [-w1, y1, r1]]); }
function makeArmTh(style) {
  const c = style.col;
  const kw = style.armW || 1;
  const A = style.armTh || {};
  return function arm({ shade = true, dim = false, view = 'front', side = 1, pose = {} } = {}) {
    const sv = view === 'side';
    const hw0 = (sv ? 40 : 30) * kw, hw1 = 40 * kw, len = sv ? 248 : 268, el = sv ? EL_S : EL_F;
    const bend = clamp(+(side < 0 ? pose.bendL : pose.bendR) || 0, -175, 175);
    const sleeveY = (A.sleeveTo || [226, 206])[sv ? 1 : 0];
    const underY = A.under ? A.under.to[sv ? 1 : 0] : sleeveY;
    const gloveY = A.glove ? A.glove.from[sv ? 1 : 0] : len + 50;
    const hwE = (hw0 + hw1) / 2 + 2;
    const fill = (y0, y1, wq) => {
      let inner = '';
      const X0 = -wq - 12, Wd = 2 * wq + 24;
      if (sleeveY > y0) {
        inner += S.rect(X0, y0 - 30, Wd, Math.min(sleeveY, y1 + 40) - y0 + 30, 0, { fill: c.sleeve || c.top });
        if (A.stripes) { let d = ''; for (let y = 24; y < sleeveY - 30; y += A.stripes * 2) if (y + A.stripes > y0 - 30 && y < y1 + 30) d += `M${f(X0)} ${f(y)} h${f(Wd)} v${A.stripes} h${f(-Wd)} Z `; if (d) inner += S.path(d, { fill: c.stripe }); }
        // ribbed cuff
        if (sleeveY - 26 < y1 + 40) inner += S.rect(X0, sleeveY - 26, Wd, 26, 0, { fill: c.cuff }) + S.path(`M${f(X0)} ${sleeveY - 26} L${f(X0 + Wd)} ${sleeveY - 26}`, lineOnly(4.5)) + ribs(X0 + 4, X0 + Wd - 4, sleeveY - 24, sleeveY, 10, shadeHex(c.cuff, A.stripes ? 1.6 : 0.8), 2.5);
      }
      if (A.under && underY > sleeveY && underY > y0 && sleeveY < y1 + 40) {
        inner += S.rect(X0, sleeveY, Wd, underY - sleeveY, 0, { fill: c.under });
        let d = '';
        for (let y = sleeveY + 5; y < underY; y += 12) d += `M${f(X0)} ${f(y)} h${f(Wd)} v6 h${f(-Wd)} Z `;
        inner += S.path(d, { fill: c.underStripe });
        inner += S.path(`M${f(X0)} ${underY} L${f(X0 + Wd)} ${underY}`, lineOnly(4.5));
      }
      if (A.glove && gloveY < y1 + 40) {
        const tipY = A.glove.kind === 'fingerless' ? len - 26 : len + 40;
        inner += S.rect(X0, gloveY, Wd, tipY - gloveY, 0, { fill: c.glove }) + S.path(`M${f(X0)} ${gloveY} L${f(X0 + Wd)} ${gloveY}`, lineOnly(4.5));
        if (A.glove.kind === 'fingerless') inner += S.path(`M${f(X0)} ${tipY} L${f(X0 + Wd)} ${tipY}`, lineOnly(4.5)) + S.path(`M${f(-wq * 0.3)} ${tipY - 2} L${f(-wq * 0.3)} ${tipY + 14} M${f(wq * 0.3)} ${tipY - 2} L${f(wq * 0.3)} ${tipY + 14}`, lineOnly(3.5, c.skinShade2 || c.skinShade));
        if (shade) inner += S.rect(-wq * 0.6, gloveY + 6, 8, Math.max(0, tipY - gloveY - 12), 4, { fill: c.gloveHi, opacity: 0.8 });
      }
      if (shade) inner += S.rect((sv ? 22 : 20) * kw, y0 - 30, 24 * kw, y1 - y0 + 60, 0, { fill: '#000', opacity: 0.08 });
      if (dim) inner += S.rect(-wq - 20, y0 - 30, 2 * wq + 40, y1 - y0 + 60, 0, { fill: '#000', opacity: 0.14 });
      return inner;
    };
    let body, tipTf = '';
    if (Math.abs(bend) < 2) body = clipped(armSeg(-18, len, hw0, hw1), c.skin, fill(-18, len, hw1));
    else {
      const fr = sv ? bend : -bend;
      const up = clipped(armSeg(-18, el + 30, hw0, hwE, 17, 30), c.skin, fill(-18, el + 30, hwE));
      const fore = clipped(armSeg(el - 30, len, hwE, hw1, 30, 17), c.skin, fill(el - 30, len, hw1));
      tipTf = `rotate(${f(fr)} 0 ${el})`;
      body = up + S.g(fore, tipTf);
    }
    // Brute's thick mitts: a rounded glove bigger than the wrist, a thumb, a highlight
    if (A.glove && A.glove.kind === 'mitt') {
      const fw = (sv ? 50 : 52) * kw, f0 = gloveY - 6, f1 = len + 22;
      const fd = S.roundedPath([[-fw + 4, f0], [fw - 4, f0], [fw + 4, f1 - 30], [fw - 4, f1], [-fw + 4, f1], [-fw - 4, f1 - 30]], 24);
      let tip = S.path(fd, outline(dim ? shadeHex(c.glove, 0.8) : c.glove, 6.5));
      tip += sv ? S.path(`M${f(-fw - 2)} ${f(f0 + 30)} q-24 10 -18 40 q8 16 22 8`, outline(c.glove, 6)) : S.path(`M${f(fw * 0.62)} ${f(f0 + 22)} q30 6 26 40 q-6 16 -24 8`, outline(c.glove, 6));
      if (shade) tip += S.path(`M${f(-fw * 0.5)} ${f(f0 + 20)} Q${f(-fw * 0.62)} ${f((f0 + f1) / 2)} ${f(-fw * 0.36)} ${f(f1 - 18)}`, lineOnly(9, c.gloveHi));
      tip += S.path(`M${f(-fw * 0.45)} ${f(f1 - 4)} L${f(-fw * 0.45)} ${f(f1 - 22)} M${f(fw * 0.02)} ${f(f1 - 2)} L${f(fw * 0.02)} ${f(f1 - 22)} M${f(fw * 0.45)} ${f(f1 - 4)} L${f(fw * 0.45)} ${f(f1 - 22)}`, lineOnly(4, '#000'));
      body += tipTf ? S.g(tip, tipTf) : tip;
    }
    return body;
  };
}

// ====================================================================== LEGS + SHOES
// style: legW, pantsShape 'straight', joggerCuff (ribbed ankle cuff), kneePatch (colour), shoe 'sneakShoe' | 'workBoot'
function legBodyTh(style, J, wOut, wIn, shade, dim, sideView, patch = true) {
  const c = style.col;
  const Lb = bentLimb(J, wOut, wIn, 24);
  const id = S.uid('tl');
  const wc = Math.max(wOut[2], wIn[2]) + 16, wq = Math.max(wOut[0], wIn[0]) + 16;
  const alongShin = (from, to, col, o = {}) => { const a = add2(J.ankle, mul2(Lb.u2, -from)), b = add2(J.ankle, mul2(Lb.u2, -to)); return S.path(`M${P(add2(a, mul2(Lb.n2, -wc)))} L${P(add2(a, mul2(Lb.n2, wc)))} L${P(add2(b, mul2(Lb.n2, wc)))} L${P(add2(b, mul2(Lb.n2, -wc)))} Z`, { fill: col, ...o }); };
  let inner = '';
  if (shade) { const a = add2(J.hip, mul2(Lb.u1, -40)), b = add2(J.hip, mul2(Lb.u1, 44)); inner += S.path(`M${P(add2(a, mul2(Lb.n1, -wq)))} L${P(add2(a, mul2(Lb.n1, wq)))} L${P(add2(b, mul2(Lb.n1, wq)))} L${P(add2(b, mul2(Lb.n1, -wq)))} Z`, { fill: c.pantsShade }); }
  if (style.joggerCuff) inner += alongShin(46, -2, c.pantsCuff) + S.path((() => { let d = ''; for (let i = -3; i <= 3; i++) { const a = add2(add2(J.ankle, mul2(Lb.n2, i * 12)), mul2(Lb.u2, -44)), b = add2(add2(J.ankle, mul2(Lb.n2, i * 12)), mul2(Lb.u2, -4)); d += `M${P(a)} L${P(b)} `; } return d; })(), lineOnly(3, shadeHex(c.pantsCuff, 0.75)));
  if (style.kneePatch && patch) { const k = add2(J.knee, mul2(Lb.u2, 10)); inner += S.g(S.path(poly([[-30, -30], [30, -30], [30, 32], [-30, 32]], 10), outline(style.kneePatch, 4.5)) + S.path(poly([[-22, -22], [22, -22], [22, 24], [-22, 24]], 6), stitch(shadeHex(style.kneePatch, 1.4), 2.5, '5 4')), `translate(${P(add2(k, mul2(Lb.n2, sideView ? -4 : 6)))}) rotate(${f((Math.atan2(Lb.u2[1], Lb.u2[0]) * 180) / Math.PI - 90)})`); }
  if (dim) inner += S.path(Lb.d, { fill: '#000', opacity: 0.25 });
  let o = S.clipDef(id, S.path(Lb.d)) + S.path(Lb.d, { fill: c.pants }) + S.g(inner, null, { 'clip-path': `url(#${id})` });
  if (Lb.crease) o += S.path(Lb.crease, lineOnly(5));
  o += S.path(Lb.d, outline('none'));
  if (style.joggerCuff) { const a = add2(J.ankle, mul2(Lb.u2, -46)); o += S.path(`M${P(add2(a, mul2(Lb.n2, wOut[2] + 2)))} L${P(add2(a, mul2(Lb.n2, -wIn[2] - 2)))}`, lineOnly(5)); }
  const cid = S.uid('tc');
  const cut = S.clipDef(cid, S.el('rect', { x: -700, y: -1400, width: 1400, height: 1408, transform: `translate(${P(J.ankle)}) rotate(${f(J.foot)})` }));
  return cut + S.g(o, null, { 'clip-path': `url(#${cid})` });
}
// shoes in the ankle frame (sole on y ≈ 40); side: the toe is at x0 (screen-left)
function shoeTh(style, { x0, x1, back, dim, shade, toeCx, side }) {
  const c = style.col;
  const dc = (col) => (dim ? shadeHex(col, 0.82) : col);
  let s = '';
  if (style.shoe === 'workBoot') {
    // a big laced work boot: tall upper, toe cap, thick treaded sole, pull tab
    const up = side ? [[x0 + 70, -64], [x1 + 2, -64], [x1 + 6, 30], [x0 + 70, 30]] : [[x0 + 4, -64], [x1 - 4, -64], [x1 - 2, 30], [x0 + 2, 30]];
    s += S.path(S.roundedPath(up, 14), outline(dc(c.boot)));
    s += S.path(S.roundedPath([[x0 - 6, -14], [x1 + 6, -14], [x1 + 8, 30], [x0 - 8, 30]], 20), outline(dc(c.boot)));
    if (!back) {
      s += side ? S.path(`M${x0 - 6} 30 L${x0 - 6} -4 Q${x0} -22 ${x0 + 40} -22 Q${x0 + 70} -20 ${x0 + 76} 6 L${x0 + 76} 30 Z`, outline(dc(c.bootShade), 5)) : S.path(`M${f(toeCx - 54)} 30 L${f(toeCx - 54)} 4 Q${f(toeCx - 50)} -22 ${f(toeCx)} -24 Q${f(toeCx + 50)} -22 ${f(toeCx + 54)} 4 L${f(toeCx + 54)} 30 Z`, outline(dc(c.bootShade), 5));
      if (side) s += S.path(`M${x0 + 80} -54 l26 8 M${x0 + 80} -34 l26 8 M${x0 + 80} -14 l26 8`, lineOnly(6, dc(c.bootLace)));
      else { const lx = (x0 + x1) / 2 - 4; s += S.path(`M${f(lx - 18)} -56 L${f(lx + 18)} -40 M${f(lx + 18)} -56 L${f(lx - 18)} -40 M${f(lx - 18)} -36 L${f(lx + 18)} -20 M${f(lx + 18)} -36 L${f(lx - 18)} -20`, lineOnly(5.5, dc(c.bootLace))); }
    } else s += S.path(`M${f(x0 + 30)} -64 L${f(x0 + 30)} -30 M${f(x1 - 30)} -64 L${f(x1 - 30)} -30`, lineOnly(4, dc(c.bootShade)));
    if (side) s += S.rect(x1 - 10, -76, 20, 30, 6, outline(dc(c.bootShade), 4));
    s += S.path(S.roundedPath([[x0 - 10, 22], [x1 + 10, 22], [x1 + 10, 48], [x0 - 10, 48]], 10), outline(dc(c.bootSole), 5.5));
    s += S.path((() => { let d = ''; for (let x = x0 + 4; x < x1; x += 22) d += `M${x} 40 l8 8 `; return d; })(), lineOnly(4, '#000'));
    if (shade) s += S.path(side ? `M${x0 + 90} -50 L${x0 + 90} 14` : `M${f(x0 + 14)} -50 L${f(x0 + 14)} 14`, lineOnly(7, '#FFFFFF22'));
    return s;
  }
  // Sneak's soft black sneakers with white soles
  const tip = STATE.tiptoe;
  s += S.path(S.roundedPath([[x0 - 2, -10], [x1 + 2, -10], [x1 + 2, 30], [x0 - 2, 30]], 18), outline(dc(c.upper)));
  if (side) s += S.path(`M${x1 - 34} -10 Q${x1 - 30} -36 ${x1 - 4} -34 L${x1 + 2} -6`, outline(dc(c.upper), 5));
  s += S.path(S.roundedPath([[x0 - 4, 20], [x1 + 4, 20], [x1 + 4, 42], [x0 - 4, 42]], 12), outline(dc(c.sole), 5.5));
  if (shade) s += S.path(`M${x0 + 8} 34 L${x1 - 8} 34`, lineOnly(4, dc(c.soleShade)));
  if (!back) {
    s += side ? S.path(`M${x0 + 4} 22 Q${x0 + 2} -12 ${x0 + 40} -16 Q${x0 + 66} -14 ${x0 + 70} 22 Z`, outline(dc(c.upperHi), 4.5)) : S.path(`M${f(toeCx - 40)} 20 A40 32 0 0 1 ${f(toeCx + 40)} 20 Z`, outline(dc(c.upperHi), 4.5));
    s += side ? S.path(`M${x0 + 84} -4 l22 -6 M${x0 + 92} 10 l22 -6`, lineOnly(4.5, dc(c.lace))) : S.path(`M${f(toeCx - 16)} -24 L${f(toeCx + 16)} -24 M${f(toeCx - 14)} -12 L${f(toeCx + 14)} -12`, lineOnly(4.5, dc(c.lace)));
  }
  if (tip > 0.01 && side) return S.g(s, `rotate(${f(-26 * tip)} ${x0} 40)`);
  if (tip > 0.01 && !side) return S.g(s, `translate(0 ${f(-8 * tip)}) scale(1 ${f(1 + 0.12 * tip)})`);
  return s;
}
function makeLegTh(style) {
  const kw = style.legW || 1;
  return function leg({ shade = true, dim = false, toeShift = 0, back = false, J, side = 1 } = {}) {
    const wOut = [42, 46, 54].map((v) => v * kw), wIn = [40, 40, 40].map((v) => v * kw);
    const o = legBodyTh(style, J, wOut, wIn, shade, dim, false, !back && side < 0);
    const ks = style.shoeK || kw, x1 = Math.round(94 * ks + (kw - ks) * 30), x0 = Math.round(-44 * ks - (kw - ks) * 30);
    const s = shoeTh(style, { x0, x1, back, dim, shade, toeCx: 24 * ks + toeShift, side: false });
    return o + S.g(s, `translate(${P(J.ankle)}) rotate(${f(J.foot)})`);
  };
}
function makeLegSideTh(style) {
  const kw = style.legW || 1;
  return function legSide({ shade = true, dim = false, J } = {}) {
    const wOut = [62, 64, 68].map((v) => v * kw), wIn = [56, 58, 62].map((v) => v * kw);
    const o = legBodyTh(style, J, wOut, wIn, shade, dim, true, !dim);
    const ks = style.shoeK || kw;
    const s = shoeTh(style, { x0: Math.round(-138 * ks - (kw - ks) * 20), x1: Math.round(88 * ks + (kw - ks) * 50), back: false, dim, shade, toeCx: Math.round(-86 * ks), side: true });
    return o + S.g(s, `translate(${P(J.ankle)}) rotate(${f(J.foot)})`);
  };
}

// ====================================================================== DESIGNS
const design = (style) => L8.dress8(L7.dress7(L6.dress6(L5.dress5(L4.dress4(L3.dress(makeDesign(style)))))));
function dressTh(d) {
  const st = d.style;
  d.torso = makeTorsoTh(st);
  d.torsoSide = makeTorsoSideTh(st);
  d.arm = makeArmTh(st);
  d.leg = makeLegTh(st);
  d.legSide = makeLegSideTh(st);
  return d;
}
const D = {};
const SNEAK = {
  hair: 'sneakHood', eyeStyle: 'mid', top: 'sneakHoodie', sleeve: 'long', pantsShape: 'straight', shoe: 'sneakShoe', size: 0.85, headK: 1.03,
  torsoW: 94, armW: 0.96, legW: 0.94, joggerCuff: true, brows: false, neutralMouth: 'grin', eye: { iris: '#6A4A2A', pupil: 1.02, sparkle: true },
  mouthScale: 0.84, acc: { toothGap: true }, armTh: { sleeveTo: [196, 178], under: { to: [222, 204] }, glove: { kind: 'fingerless', from: [222, 204] } }, col: SNEAK_COL,
};
D.sneak = dressTh(design(SNEAK));
D.sneakNoHood = dressTh(design({ ...SNEAK, hair: 'sneakMess', hoodDown: true, col: { ...SNEAK_COL, hairHi: SNEAK_COL.hairHi2 } }));
D.brute = dressTh(design({
  hair: 'bruteBeanie', eyeStyle: 'dot', top: 'bruteStripes', sleeve: 'long', pantsShape: 'straight', shoe: 'workBoot', size: 1.36, headK: 0.86,
  torsoW: 134, taper: -6, belly: 46, armW: 1.42, legW: 1.4, shoeK: 1.16, kneePatch: BRUTE_COL.patch, brows: false, brow8: { col: '#2A201C', h: 30, x0: 16, x1: 104 },
  browBase: { L: [8, 0], R: [8, 0] }, eye: { pupil: 0.86 }, neutralMouth: 'line', acc: { nose8: BRUTE_COL.nose },
  armTh: { sleeveTo: [214, 196], stripes: 30, glove: { kind: 'mitt', from: [214, 196] } }, col: BRUTE_COL,
}));

// ====================================================================== PROPS
// --- the LOOT SACK (burlap: patches, a faded "$", a rope tie). Local frame, hero units:
//   mode 'hang': origin = the gathered neck (the grip), the body hangs to +y (≈ 300 wide × 440 long)
//   mode 'open': origin = the centre of the open mouth (facing up / the camera), the body below (≈ 340 wide × 340 deep)
// o: { x, y, s, rot, flip, mode, t, wiggle 0..1, part: 'back' | 'front' | undefined (both), occupant: (x, y) => svg (drawn in the
//      sack's own frame at its mouth), openNeck (hang: a loose ruffled opening instead of a tied neck), w (width scale), seed,
//      mirror (the caller's space is mirrored, e.g. a flipped character: keeps the "$" readable) }
const SACK_HANG = [[22, 40], [62, 70], [116, 128], [150, 210], [162, 300], [148, 380], [96, 428], [0, 440]];
const SACK_OPEN = [[150, 0], [168, 70], [178, 160], [164, 250], [112, 316], [0, 336]];
function wiggled(half, t, wig, seed = 0, cx = 0, cy = 260, amp = 30) {
  const pts = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y]);
  if (wig <= 0.001) return pts;
  const ph = t * 4.2 + seed, ang = Math.sin(t * 2.7 + seed) * 1.6 + t * 1.9;
  return pts.map(([x, y], i) => {
    const a = Math.atan2(y - cy, x - cx), r = Math.hypot(x - cx, y - cy) || 1;
    if (y < 60) return [x, y];
    const bump = Math.pow(Math.max(0, Math.cos(a - ang)), 3) * amp + Math.pow(Math.max(0, Math.cos(a + ang * 1.3 + 2)), 4) * amp * 0.6;
    const jit = Math.sin(ph * 3.1 + i * 1.7) * 5;
    const k = (r + wig * (bump + jit)) / r;
    return [cx + (x - cx) * k, cy + (y - cy) * k];
  });
}
function sackDecor(mode, seed = 0, textFlip = false) {
  let o = '';
  // weave dashes
  let d = '';
  for (let i = 0; i < 22; i++) {
    const x = -120 + hash(i * 2.7 + seed) * 240, y = (mode === 'open' ? 40 : 110) + hash(i * 5.3 + seed) * (mode === 'open' ? 250 : 290);
    d += `M${f(x)} ${f(y)} l${hash(i) > 0.5 ? 14 : 0} ${hash(i) > 0.5 ? 0 : 14} `;
  }
  o += S.path(d, lineOnly(3.5, SACK.shade));
  // a stitched patch + the faded "$"
  const py = mode === 'open' ? 150 : 250;
  o += S.g(S.path(poly([[-36, -32], [36, -32], [36, 32], [-36, 32]], 8), outline(SACK.patch, 4.5)) + S.path(poly([[-27, -23], [27, -23], [27, 23], [-27, 23]], 5), stitch(SACK.dark, 3, '6 5')), `translate(-66 ${py}) rotate(-9)`);
  const dollar = S.el('text', { x: 40, y: py + 56, 'font-family': 'Lilita One, sans-serif', 'font-size': 112, fill: SACK.ink, opacity: 0.5, 'text-anchor': 'middle', transform: `rotate(6 40 ${py + 20})` }, '$');
  o += textFlip ? S.g(dollar, 'translate(80 0) scale(-1 1)') : dollar;
  return o;
}
function lootSack(o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0, flip = false, mode = 'hang', t = 0, wiggle = 0, part, occupant, openNeck = false, w = 1, seed = 0, mirror = false } = o;
  const tflip = !!flip !== !!mirror;
  const wig = clamp(+wiggle || 0, 0, 1);
  const jig = wig ? `rotate(${f(Math.sin(t * 7.3 + seed) * 4 * wig)} 0 ${mode === 'open' ? 160 : 40}) scale(${f(1 + 0.04 * wig * Math.sin(t * 11 + seed))} ${f(1 - 0.04 * wig * Math.sin(t * 11 + seed))})` : '';
  const tf = `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f((flip ? -1 : 1) * s * w)} ${f(s)})` + (jig ? ' ' + jig : '');
  let back = '', front = '';
  if (mode === 'open') {
    const body = poly(wiggled(SACK_OPEN, t, wig, seed, 0, 170, 26), 30);
    // inside: the dark mouth + the back rim
    back += S.ellipse(0, 0, 156, 48, outline(SACK.burlap, 6)) + S.ellipse(0, 6, 132, 34, { fill: SACK.inside }) + S.path('M-126 6 Q0 -30 126 6', lineOnly(5, '#00000044'));
    // the body + the rolled front lip
    front += clipped(body, SACK.burlap, sackDecor('open', seed, tflip) + S.path('M-200 40 Q0 70 200 40 L200 0 L-200 0 Z', { fill: SACK.shade, opacity: 0.5 }) + S.path('M60 30 Q140 140 120 300', lineOnly(20, '#00000014')), 6);
    front += S.path('M-160 2 Q-150 44 0 50 Q150 44 160 2 Q150 30 0 34 Q-150 30 -160 2 Z', outline(SACK.patch2, 5));
  } else {
    const body = poly(wiggled(SACK_HANG, t, wig, seed, 0, 260, 32), 34);
    if (openNeck) {
      back += S.path('M-52 46 Q-70 -10 -40 -34 Q0 -48 40 -34 Q70 -10 52 46 Z', outline(SACK.burlap, 6)) + S.ellipse(0, -26, 40, 12, { fill: SACK.inside });
    }
    front += clipped(body, SACK.burlap, sackDecor('hang', seed, tflip) + S.path('M70 120 Q150 220 120 410', lineOnly(22, '#00000014')), 6);
    if (openNeck) front += S.path('M-46 40 Q-58 0 -42 -22 Q-20 -6 0 -24 Q20 -6 42 -22 Q58 0 46 40 Z', outline(SACK.burlap, 5.5)) + S.path('M-30 30 L-26 -8 M0 32 L2 -10 M30 30 L26 -8', lineOnly(3.5, SACK.shade));
    else front += S.path('M-28 46 Q-44 0 -30 -30 Q-12 -46 0 -30 Q14 -48 32 -30 Q44 0 28 46 Z', outline(SACK.burlap, 5.5)) + S.path('M-14 34 L-12 -20 M10 34 L14 -20', lineOnly(3.5, SACK.shade));
    // the rope tie + its dangling end
    const sw = Math.sin(t * 3 + seed) * 8;
    front += band('M-40 40 Q0 56 40 40', 12, SACK.rope, 6) + S.path('M-40 40 Q0 56 40 40', lineOnly(3, SACK.ropeHi));
    front += band(`M30 46 Q${f(46 + sw * 0.5)} 90 ${f(36 + sw)} 130`, 9, SACK.rope, 6) + S.circle(36 + sw, 134, 9, outline(SACK.rope, 4.5));
  }
  let occ = '';
  if (typeof occupant === 'function') { occ = mode === 'open' ? occupant(0, 6, 1) : occupant(0, -20, 1); if (Math.abs(w - 1) > 0.001) occ = S.g(occ, `scale(${f(1 / w)} 1)`); }
  const g = (inner) => S.g(inner, tf);
  if (part === 'back') return g(back + occ);
  if (part === 'front') return g(front);
  return g(back + occ + front);
}
// the point a sack's occupant is drawn at (its mouth), in the caller's space
function sackMouth(o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0, flip = false, mode = 'hang', w = 1, t = 0, seed = 0 } = o;
  let lp = mode === 'open' ? [0, 6] : [0, -20];
  const wig = clamp(+o.wiggle || 0, 0, 1);
  if (wig) {
    // the same jiggle lootSack applies (scale, then rotate about the pivot)
    const k = 0.04 * wig * Math.sin(t * 11 + seed), pv = mode === 'open' ? 160 : 40, a = (Math.sin(t * 7.3 + seed) * 4 * wig * Math.PI) / 180;
    const q = [lp[0] * (1 + k), lp[1] * (1 - k) - pv];
    lp = [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a) + pv];
  }
  const r = (rot * Math.PI) / 180, fx = (flip ? -1 : 1) * s * w;
  return [x + Math.cos(r) * lp[0] * fx - Math.sin(r) * lp[1] * s, y + Math.sin(r) * lp[0] * fx + Math.cos(r) * lp[1] * s];
}

// --- Sneak's TORCH: grip at the origin, pointing along +y (rotate it with the forearm); k 0..1 = the beam (a cheap pale cone)
function torch(o = {}) {
  const { x = 0, y = 0, s = 1, rot = 0, k = 1, len = 640, spread = 16, t = 0 } = o;
  let b = '';
  if (k > 0.01) {
    const fl = 1 + 0.03 * Math.sin(t * 23) * k;
    const w1 = Math.tan((spread * Math.PI) / 180) * len * fl;
    b += S.path(`M-26 112 L${f(-w1)} ${f(112 + len)} Q0 ${f(112 + len * 1.08)} ${f(w1)} ${f(112 + len)} L26 112 Z`, { fill: '#FFF4B8', opacity: f(0.2 * k) });
    b += S.path(`M-18 112 L${f(-w1 * 0.55)} ${f(112 + len * 0.9)} Q0 ${f(112 + len * 0.96)} ${f(w1 * 0.55)} ${f(112 + len * 0.9)} L18 112 Z`, { fill: '#FFFBE0', opacity: f(0.28 * k) });
    b += S.ellipse(0, 116, 40, 16, { fill: '#FFFBE0', opacity: f(0.6 * k) });
  }
  let o2 = S.path(poly([[-15, -34], [15, -34], [15, 74], [-15, 74]], 8), outline('#FFC93C', 5));
  o2 += S.path('M-15 -10 L15 -10 M-15 6 L15 6 M-15 22 L15 22', lineOnly(4, '#B98A10'));
  o2 += S.path(poly([[-17, 70], [17, 70], [26, 112], [-26, 112]], 5), outline('#C9CED8', 5)) + S.ellipse(0, 112, 26, 9, outline(k > 0.01 ? '#FFF8D0' : '#DDE4F0', 4));
  o2 += S.rect(5, -26, 5, 90, 2, { fill: '#FFFFFF', opacity: 0.55 });
  return S.g(b + o2, `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`);
}
const torchLens = (o = {}) => { const { x = 0, y = 0, s = 1, rot = 0 } = o; const r = (rot * Math.PI) / 180; return [x - Math.sin(r) * 112 * s, y + Math.cos(r) * 112 * s]; };

// --- Sneak's little LOOT BAG on his back: a cord across his chest, the bag peeking out behind a shoulder (body space, hero units at
// his size); full: bulging, a coin and a gem peeking out of the mouth. view 'front' | 'side' | 'back'; part 'cord' | 'bag'; mirror (flipped)
function lootBag(view, turn = 0, full = false, part = 'bag', t = 0, mirror = false) {
  const kb = full ? 0.64 : 0.54;
  const cx = turn * 30;
  if (part === 'cord') {
    if (view === 'front') return band(`M${f(cx + 84)} -526 Q${f(cx + 10)} -440 ${f(cx - 82)} -340`, 10, SACK.rope, 6);
    if (view === 'side') return band('M30 -530 Q-10 -440 -40 -350', 10, SACK.rope, 6);
    return band('M-84 -526 Q-10 -440 82 -340', 10, SACK.rope, 6);
  }
  const peek = full ? L8.coinIcon(-16, -20, 16) + S.path('M14 -36 L30 -20 L14 -4 L-2 -20 Z', outline('#3DF2FF', 4)) : '';
  if (view === 'front') return S.g(peek + lootSack({ x: 0, y: 0, s: kb, mode: 'hang', t, w: full ? 1.12 : 1, seed: 3, mirror }), `translate(${f(cx + 128)} -560) rotate(-24)`);
  if (view === 'side') return S.g(peek + lootSack({ x: 0, y: 0, s: kb, mode: 'hang', t, w: full ? 1.12 : 1, seed: 3, mirror }), 'translate(96 -556) rotate(-12)');
  return S.g(peek + lootSack({ x: 0, y: 0, s: kb, mode: 'hang', t, w: full ? 1.12 : 1, seed: 3, mirror }), 'translate(-70 -560) rotate(14)');
}

module.exports = { D, STATE, SNEAK_COL, BRUTE_COL, SACK, lootSack, sackMouth, torch, torchLens, lootBag, maskFront, maskSide };
