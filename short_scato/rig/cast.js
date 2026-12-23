// The cast of "What If Your BRAINROTS Came to Life?" — all built on the R6 rig.
// YOU is the channel hero: the default r6.js construction (BASE_STYLE) with his jacket/T-shirt/pants colours only — never redesign.
// The family: Lulu (6, little sister: palm-tree pigtails, yellow raincoat, light-up sneakers), Dad (tall, round belly, short beard,
// glasses pushed up, Nordic moose sweater, moccasins); school: Mia (best friend: afro puffs, round glasses, mustard hoodie), Chase (the
// server thief: backwards cap, lightning windbreaker, hook backpack, skateboard + his disguises); town: Mr. Grubb (the neighbour:
// gardening hat, moustache, cardigan, wellies), the TV news anchor, the delivery guys, a jogger, the mail carrier; cheap flat crowds:
// kid(i) / adult(i). Looks live in rig/looks8.js (on top of looks3..7), props in rig/extras.js.
// Reference: docs/CAST.md (keys, heights, options, hand anchors, head tops, perf).
'use strict';

const S = require('./svg');
const { makeDesign, makeStyle } = require('./r6');
const { drawCharacter, BASE_DEFAULTS } = require('./body');
const L3 = require('./looks3');
const L4 = require('./looks4');
const L5 = require('./looks5');
const L6 = require('./looks6');
const L7 = require('./looks7');
const L8 = require('./looks8');
const X = require('./extras');
const TH = require('./looks_thieves');   // the Scatolino short's thieves: SNEAK + BRUTE (designs, sack, torch)
const { f, clamp } = S;

const D = {};
const design = (style) => L8.dress8(L7.dress7(L6.dress6(L5.dress5(L4.dress4(L3.dress(makeDesign(style)))))));

// ---------------------------------------------------------------- YOU (the hero) — DO NOT REDESIGN: only these colours
const HERO_COL = { jacket: '#D8262E', jacketLine: '#B01D24', shirt: '#F2D04A', shirtShade: '#D9B73A', pants: '#1F3B2A', pantsShade: '#162C1F' };
D.you = makeDesign({ col: HERO_COL });
// his arm drawn by the bendable looks7 arm (same look) — only used when a pose bends an elbow, so plain poses stay byte-identical
const heroBentArm = L7.makeArm7(makeStyle({ sleeve: 'short', col: { skin: '#FFFFFF', skinShade: '#E7E8F0', sleeve: HERO_COL.jacket } }));
// pajamas (night): the same head (bob), navy pyjamas printed with little gold coins + tiny cardboard box-cats, light-blue slippers
const PJ_COL = {
  top: '#24376E', topShade: '#1B2A56', sleeve: '#24376E', cuff: '#1B2A56', collar: '#1B2A56', piping: '#8FB8FF', button: '#FFFFFF',
  pattern: '#FFC93C', pattern2: '#E09A00', box: '#E0A866', boxShade: '#B47A3E',
  pants: '#24376E', pantsShade: '#1B2A56', sole: '#6E9AE0', soleShade: '#4E76B8', toe: '#7FA8E8',
};
D.youPJ = design({ top: 'pjCoins', sleeve: 'long', sleevePat: 'pj', pantsShape: 'wide', pantsPat: 'pj', shoe: 'slipper', col: PJ_COL });

// ================================================================= THE FAMILY
// LULU — 6: SMALL (size 0.58, a 1.2 head), the family's orange hair in two "palm-tree" pigtails with pink bobbles + bangs, HUGE eyes,
// rosy cheeks, a yellow raincoat (peter-pan collar, navy toggles, daisy patch, A-line skirt, hood), lavender tights, light-up sneakers
const LULU_COL = {
  skin: '#FFF4EC', skinShade: '#F0DED2', hair: '#D2601E', hairShade: '#A84A12', hairHi: '#F08A3A', brow: '#5A2208', tie: '#FF5FA0',
  top: '#FFCF2E', topShade: '#E8AE14', sleeve: '#FFCF2E', cuff: '#E8AE14', collar: '#FFF1A8', toggle: '#2A3A6A', toggleCord: '#2A3A6A',
  pants: '#9A7AE0', pantsShade: '#7E5EC8', sole: '#FFFFFF', soleShade: '#E0E0EA', toe: '#FF6FAE', strap: '#FFFFFF',
};
D.lulu = design({
  hair: 'luluPalms', eyeStyle: 'big', top: 'luluCoat', sleeve: 'long', pantsShape: 'straight', shoe: 'lightup', size: 0.58, headK: 1.2, torsoW: 100,
  blush: true, eye: { pupil: 1.22, sparkle: true }, brows: { L: [6, 4], R: [6, 4] }, neutralMouth: 'smile',
  acc: { tears8: true }, ext8: { kind: 'aline', top: -334, len: 112, flare: 30 }, col: LULU_COL,
});

// DAD — tall (size 1.16), a round belly, short auburn hair with a cowlick, a short boxed beard, chunky brows, black-framed glasses
// pushed up on his forehead, a forest-green Nordic sweater (cream yoke with moose + snowflakes, a shirt collar peeking out), dark
// jeans, brown moccasin slippers
const DAD_COL = {
  skin: '#F7D2B6', skinShade: '#E8B898', skinShade2: '#C98E70', hair: '#A8501E', hairShade: '#7E3812', hairHi: '#C87038', brow: '#7E3812',
  top: '#2F6E58', topShade: '#245747', sleeve: '#2F6E58', cuff: '#245747', cream: '#F2E3C4', accent: '#C8463A', moose: '#7A3A2A', collarShirt: '#9CC2E8',
  pants: '#3E4E72', pantsShade: '#323F5E', sole: '#8A5A3A', soleShade: '#5A3A22', toe: '#8A5A3A', cuffFluff: '#F2E6CC',
};
const DAD = {
  hair: 'dadShort', eyeStyle: 'dot', top: 'dadSweater', sleeve: 'long', cuffRibs: true, pantsShape: 'straight', shoe: 'moccasin', size: 1.16, headK: 0.94,
  torsoW: 112, belly: 40, armW: 1.08, legW: 1.1, brows: false, brow8: { col: '#7E3812', h: 22 }, eye: { pupil: 1.05 }, neutralMouth: 'smile',
  acc: { beard8: { col: '#A8501E', shade: '#7E3812' } }, col: DAD_COL,
};
D.dad = design(DAD);
// Dad's pajamas: blue plaid flannel (same head, moccasins)
D.dadPJ = design({ ...DAD, top: 'dadPJ', sleevePat: 'plaid', pantsPat: 'plaid', cuffRibs: false, col: { ...DAD_COL, top: '#5576AA', topShade: '#405E8E', sleeve: '#5576AA', cuff: '#405E8E', plaid: '#FFFFFF', plaid2: '#1E2A44', piping: '#FFFFFF', pants: '#5576AA', pantsShade: '#405E8E' } });

// ================================================================= SCHOOL
// MIA — best friend: afro puffs with teal scrunchies, round tortoiseshell glasses, a dry half-lidded look, a mustard hoodie (kangaroo
// pocket with the tiny box-cat keychain peeking out, drawstrings, ribbed hem), charcoal joggers, chunky white-and-teal sneakers
const MIA_COL = {
  skin: '#8D5A3B', skinShade: '#784A30', hair: '#2A1C18', hairShade: '#1A100C', hairHi: '#5A4036', brow: '#1E1410', scrunchie: '#2BB5A0',
  top: '#E8A82E', topShade: '#C98A1E', sleeve: '#E8A82E', cuff: '#C98A1E', cord: '#FFF6E0', pocket: '#E8A82E',
  pants: '#34384A', pantsShade: '#282B3A', sole: '#FFFFFF', soleShade: '#E0E0EA', toe: '#FFFFFF', soleBand: '#2BB5A0', swoosh: '#2BB5A0',
};
D.mia = design({
  hair: 'miaPuffs', eyeStyle: 'mid', top: 'miaHoodie', sleeve: 'long', cuffRibs: true, pantsShape: 'straight', shoe: 'chunky', size: 0.98, torsoW: 98,
  eye: { iris: '#5A3422', pupil: 1.0, upper: 0.16 }, brows: { L: [4, 0], R: [4, 0] }, neutralMouth: 'line',
  acc: { roundSpecs8: { col: '#8A5230', r: 60 } }, ext8: { kind: 'hem', top: -322, len: 40 }, col: MIA_COL,
});

// CHASE — "the number one thief on every server": a violet backwards cap (strap opening, yellow brim peeking up), blond tufts,
// freckles, one brow up + a smirk, a two-tone windbreaker (royal blue, violet yoke, yellow lightning zigzag, lightning down the
// sleeves), black joggers with a white stripe, red-and-white high-tops, the grappling-hook backpack
const CHASE_COL = {
  skin: '#F2C8A4', skinShade: '#E0AE88', hair: '#E8B84A', hairShade: '#B88A26', hairHi: '#FFD878', brow: '#A87A20',
  cap: '#6B3CFF', capShade: '#4E26C8', capBrim: '#FFE14D', capLogo: '#FFE14D', strap: '#2A2A35',
  top: '#2E5BFF', topShade: '#2246CC', yoke: '#7B3CFF', zig: '#FFE14D', sleeve: '#2E5BFF', cuff: '#7B3CFF',
  pants: '#24252E', pantsShade: '#1A1B22', sole: '#FFFFFF', soleShade: '#E0E0EA', toe: '#E8453C', shaft: '#FFFFFF', lace: '#151515',
};
const CHASE = {
  hair: 'chaseBackCap', eyeStyle: 'mid', top: 'chaseJacket', sleeve: 'long', sleeveZig: '#FFE14D', pantsShape: 'straight', legStripe: '#FFFFFF', shoe: 'hightop',
  size: 1.02, torsoW: 100, eye: { iris: '#3A8A5A', upper: 0.14 }, brows: { L: [-16, -16], R: [6, 2] }, neutralMouth: 'smirk',
  acc: { freckles8: '#D9895A' }, ext8: { kind: 'hem', top: -322, len: 34, col: '#7B3CFF' }, col: CHASE_COL,
};
D.chase = design(CHASE);
D.chaseNoCap = design({ ...CHASE, hair: 'chaseMessy' });
// disguises: the pizza guy (red polo + cap), the window cleaner (sky-blue overalls + bucket hat), the plumber (navy overalls, orange
// beanie, a fake moustache stuck on UPSIDE DOWN)
D.chasePizza = design({ ...CHASE, hair: 'pizzaCap', top: 'pizzaPolo', sleeve: 'short', sleeveZig: null, ext8: null, col: { ...CHASE_COL, cap: '#E8453C', capShade: '#B82626', capBrim: '#B82626', capPanel: '#FFFFFF', top: '#E8453C', topShade: '#C23630', sleeve: '#E8453C', collar: '#FFFFFF' } });
D.chaseWindow = design({ ...CHASE, hair: 'bucket8', top: 'overalls8', sleeve: 'short', sleeveZig: null, legStripe: null, ext8: null, col: { ...CHASE_COL, hat: '#FFE14D', hatBand: '#2E5BFF', top: '#FFFFFF', topShade: '#E4E4EC', sleeve: '#FFFFFF', overall: '#5AB4E8', overallShade: '#3E94C8', overallStitch: '#FFFFFF', pocketText: 'SHINY', pocketItem: 'rag', pants: '#5AB4E8', pantsShade: '#3E94C8' } });
D.chasePlumber = design({ ...CHASE, hair: 'beanie8', top: 'overalls8', sleeve: 'short', sleeveZig: null, legStripe: null, ext8: null, acc: { freckles8: '#D9895A', fakeStache8: '#3A2418' }, col: { ...CHASE_COL, hat: '#FF8A2A', hatCuff: '#E06A10', top: '#E8DCC0', topShade: '#CFC2A4', sleeve: '#E8DCC0', overall: '#34508A', overallShade: '#26406E', pocketItem: 'wrench', pants: '#34508A', pantsShade: '#26406E' } });

// ================================================================= TOWN
// MR. GRUBB — the grumpy neighbour: a floppy canvas gardening hat (band, seed packet, sprig), grey tufts, big ears, bushy grey brows,
// a bulbous pink nose, a bushy drooping moustache, a brown cardigan (patch pockets, a trowel, leather elbow patches) over a green
// checked shirt, olive trousers, green wellies
const GRUBB_COL = {
  skin: '#F4C6AA', skinShade: '#E2AE90', skinShade2: '#C98A6E', hair: '#E4E4EC', hairShade: '#B8B8C8', hairHi: '#FFFFFF', hat: '#C9B888', hatBand: '#6A7A4A', stacheShade: '#A8A8B8',
  top: '#9C6B3A', topShade: '#7E5428', sleeve: '#9C6B3A', cuff: '#7E5428', shirt: '#C4E0AA', shirtCheck: '#6E9A58', button: '#5A3A1E',
  pants: '#6A7448', pantsShade: '#545C38', sole: '#2E5E34', soleShade: '#22472A', toe: '#3E8E4A', welly: '#3E8E4A',
};
D.neighbor = design({
  hair: 'grubbHat', eyeStyle: 'dot', top: 'grubbCardigan', sleeve: 'long', cuffRibs: true, elbowPatch: '#6A4224', pantsShape: 'straight', shoe: 'welly', boots8: { col: '#3E8E4A', h: 128 },
  size: 1.04, headK: 0.96, torsoW: 104, taper: -4, brows: false, brow8: { col: '#E4E4EC', h: 26, bushy: true, x0: 16, x1: 104 }, browBase: { L: [14, -4], R: [14, -4] },
  eye: { pupil: 0.92 }, neutralMouth: 'frown', acc: { nose8: '#F29A8A', bushyStache8: '#E4E4EC' },
  ext8: { kind: 'coat', top: -334, len: 104, flare: 10, ribs: true, pockets: 'patch', trowel: true }, col: GRUBB_COL,
});
// the TV NEWS ANCHOR: perfect glossy helmet hair, a TV smile, a navy suit, white shirt, red tie with gold stripes, pocket square
const ANCHOR_COL = {
  skin: '#F2C29A', skinShade: '#E0A880', hair: '#3A2418', hairShade: '#24140C', hairHi: '#6A4A36', brow: '#24140C',
  top: '#24305A', topShade: '#1A2444', sleeve: '#24305A', cuff: '#FFFFFF', shirt: '#FFFFFF', tie: '#D7263D', tieStripe: '#FFD23F', button: '#151A2E',
  pants: '#24305A', pantsShade: '#1A2444', toe: '#1E1E26', sole: '#1E1E26', soleShade: '#101014',
};
D.anchor = design({
  hair: 'anchorHelmet', eyeStyle: 'mid', top: 'anchorSuit', sleeve: 'long', pantsShape: 'straight', shoe: 'dress', size: 1.1, headK: 0.96, torsoW: 106,
  eye: { iris: '#3A6AB8', pupil: 0.95 }, brows: { L: [-10, 0], R: [-10, 0] }, neutralMouth: 'grin', acc: { chin8: true },
  ext8: { kind: 'coat', top: -334, len: 66, flare: 6, pockets: 'flap', hemBand: false }, col: ANCHOR_COL,
});
// the delivery guys (SC 04: the giant TV, the gaming chair, the hot tub): teal ZOOM-BOX polo + cap, khakis, work boots; i: 0 | 1
const DELIV = { hair: 'zoomCap', eyeStyle: 'dot', top: 'deliveryPolo', sleeve: 'short', pantsShape: 'straight', shoe: 'boot', size: 1.1, torsoW: 108, armW: 1.1, legW: 1.06, brows: { L: [0, 0], R: [0, 0] }, neutralMouth: 'smile' };
const DELIV_COL = { cap: '#1FA38A', capShade: '#167A66', capBrim: '#167A66', top: '#1FA38A', topShade: '#167A66', sleeve: '#1FA38A', collar: '#FFFFFF', pants: '#C8B48A', pantsShade: '#A8946A', toe: '#7A5A3A', soleShade: '#3A2A22' };
D.deliveryGuy = design({ ...DELIV, col: { ...DELIV_COL, skin: '#C98D6A', skinShade: '#B0754F', hair: '#2A1E1A', hairShade: '#1A1210', brow: '#2A1E1A' } });
D.deliveryGuy2 = design({ ...DELIV, size: 1.04, torsoW: 114, acc: { stubble: '#5A3A22' }, col: { ...DELIV_COL, skin: '#F2C9A0', skinShade: '#E0B088', hair: '#C2452D', hairShade: '#962E1A', brow: '#962E1A' } });
// the jogger (SC 01: the flying sock dives at him): sweatband, pink tank top with a race number, black shorts, neon sneakers
D.jogger = design({
  hair: 'sweatband', eyeStyle: 'dot', top: 'joggerTank', sleeve: 'none', pantsShape: 'straight', shorts: 92, socks: '#FFFFFF', sockH: 60, shoe: 'chunky', size: 1.06, torsoW: 100,
  brows: { L: [0, 0], R: [0, 0] }, neutralMouth: 'smile',
  col: { skin: '#E8B48C', skinShade: '#D49C74', hair: '#5A3A22', hairShade: '#3A2414', brow: '#3A2414', band: '#FFFFFF', band2: '#FF4F8A', top: '#FF4F8A', topShade: '#E0306A', trim: '#FFFFFF', num: '26', pants: '#24252E', pantsShade: '#1A1B22', sole: '#FFFFFF', soleShade: '#E0E0EA', toe: '#3DF2FF', soleBand: '#FF4F8A', swoosh: '#FF4F8A' },
});
// the mail carrier: navy cap, light-blue shirt with pockets + badge, navy trousers, a messenger bag
D.mailman = design({
  hair: 'mailCap', eyeStyle: 'dot', top: 'mailShirt', sleeve: 'short', pantsShape: 'straight', shoe: 'dress', size: 1.06, torsoW: 104,
  brows: { L: [0, 0], R: [0, 0] }, neutralMouth: 'smile',
  col: { skin: '#E0A878', skinShade: '#C98D6A', hair: '#3A2414', hairShade: '#24140C', brow: '#3A2414', cap: '#2E4A7A', capShade: '#1E3460', capBrim: '#1E3460', top: '#8EC0E8', topShade: '#6EA0CC', sleeve: '#8EC0E8', collar: '#8EC0E8', pants: '#2E4A7A', pantsShade: '#1E3460', toe: '#1E1E26', sole: '#1E1E26', soleShade: '#101014' },
});

// ================================================================= THE THIEVES (the Scatolino short) — looks in rig/looks_thieves.js
// SNEAK — the small cheeky thief kid: charcoal hoodie with the hood up, a black domino mask (its top edge = his brows), big eyes, a
// gap-tooth grin as his neutral, chestnut strands, striped cuffs + fingerless gloves, joggers, black sneakers with white soles.
// BRUTE — the huge gruff thief with a soft heart: navy watch-cap beanie, small kind dot eyes under heavy brows, a big round nose,
// stubble, a black-and-white striped sweater over a soft belly, work trousers with a knee patch, work boots, thick black mitts.
D.sneak = TH.D.sneak;
D.sneakNoHood = TH.D.sneakNoHood;
D.brute = TH.D.brute;

// ================================================================= CROWDS: flat lite humans (no clips, no filters)
const hashK = (i, k) => { const v = Math.sin((i + 1) * 57.3 + k * 17.9) * 43758.5453; return v - Math.floor(v); };
const pickK = (i, arr, k) => arr[Math.floor(hashK(i, k) * arr.length) % arr.length];
const PAL = ['#FF6B6B', '#4ECDC4', '#FFD166', '#9B5DE5', '#1982C4', '#8AC926', '#FF924C', '#F15BB5', '#00BBF9', '#F94144', '#43AA8B', '#3A86FF', '#FFB703', '#06D6A0', '#EF476F', '#7B2CBF', '#2BB5A0', '#E8A82E'];
const SKINS = ['#FFE3CF', '#F8D9C0', '#F2C9A0', '#E9B38B', '#E0A878', '#C98D6A', '#B07450', '#8D5A3B', '#6B4430'];
const HAIRC = ['#1E1A1C', '#3A2A22', '#5A3A22', '#7A4A2A', '#B86A2A', '#E0A23A', '#F2D06A', '#C2452D', '#2A2230'];
const OLDHAIR = ['#F4F2F8', '#C9C4D8', '#9A9AA8', '#E8E4F0'];
const PANTS = ['#2E3A55', '#5A6070', '#3A6A9A', '#2B2B33', '#6E7891', '#4A5A3A', '#8A6A4A', '#3E5C8A'];
const BAGS = ['#3B82C4', '#E8453C', '#2BB5A0', '#9B5DE5', '#FFB703', '#43AA8B', '#F15BB5'];
// kid i: story kids at fixed indices (docs/CAST.md): 0 = the hype kid ("You're the GOAT!" / "W! W! W!" — the KID voice: blue-tipped
// mohawk, orange #1 tee), 1 = the toaster-tiger buyer (glasses, striped tee), 2 = "Can it do my homework?" (afro puffs, purple
// hoodie, backpack)
const KID_SPECIAL = {
  0: { skin: '#E0A878', hair: '#2A1E1A', hair2: '#3DA8FF', hairStyle: 'mohawk', shirt: '#FF924C', pants: '#2E3A55', logo: 'num', num: '1', logoCol: '#FFFFFF', size: 0.84, mouth: 'grin', blush: true, brows: true },
  1: { skin: '#FFE3CF', hair: '#B86A2A', hairStyle: 'crop', shirt: '#4ECDC4', sleeve: '#4ECDC4', pants: '#3A6A9A', logo: 'stripe', logoCol: '#FFFFFF', size: 0.8, glasses: true, mouth: 'smallSmile', brows: true },
  2: { skin: '#8D5A3B', hair: '#1E1A1C', hairStyle: 'puffs', shirt: '#9B5DE5', sleeve: '#9B5DE5', longSleeve: true, hoodie: true, bag: '#FFB703', pants: '#2B2B33', size: 0.78, mouth: 'smile', blush: true, brows: true },
};
function kidSpec(i) {
  if (KID_SPECIAL[i]) return KID_SPECIAL[i];
  const girl = hashK(i, 1) > 0.5;
  const shirt = pickK(i, PAL, 2);
  return {
    skin: pickK(i, SKINS, 3), hair: pickK(i, HAIRC, 4), hairStyle: girl ? pickK(i, ['pony', 'pigtails', 'bob', 'long', 'curly', 'bun', 'puffs'], 5) : pickK(i, ['crop', 'spiky', 'buzz', 'curly', 'afro', 'crop', 'mohawk'], 5),
    hair2: pickK(i, ['#3DA8FF', '#FF4FA0', '#7ED957', '#FFE14D'], 26),
    shirt, sleeve: hashK(i, 6) > 0.6 ? pickK(i, PAL, 7) : shirt, pants: pickK(i, PANTS, 8), logo: pickK(i, ['star', 'heart', 'stripe', 'num', '', 'dot'], 9), num: String(1 + Math.floor(hashK(i, 10) * 30)), logoCol: hashK(i, 11) > 0.5 ? '#FFFFFF' : pickK(i, PAL, 12),
    jacket: hashK(i, 13) > 0.82 ? pickK(i, PAL, 14) : null, skirt: girl && hashK(i, 15) > 0.6 ? pickK(i, PAL, 16) : null, skirtLen: -180,
    hat: hashK(i, 17) > 0.86 ? pickK(i, ['cap', 'beanie', 'headband'], 18) : null, hatCol: pickK(i, PAL, 19), glasses: hashK(i, 20) > 0.84,
    hoodie: hashK(i, 27) > 0.72, bag: hashK(i, 28) > 0.55 ? pickK(i, BAGS, 29) : null,
    size: 0.76 + hashK(i, 21) * 0.12, mouth: pickK(i, ['smile', 'smallSmile', 'smile', 'grin', 'line'], 22), blush: hashK(i, 23) > 0.6, brows: hashK(i, 24) > 0.5, longSleeve: hashK(i, 25) > 0.7,
  };
}
function adultSpec(i) {
  const woman = hashK(i, 31) > 0.5, old = hashK(i, 32) > 0.78;
  const shirt = pickK(i, PAL, 33);
  return {
    skin: pickK(i, SKINS, 34), hair: old ? pickK(i, OLDHAIR, 35) : pickK(i, HAIRC, 35),
    hairStyle: woman ? pickK(i, ['long', 'bob', 'pony', 'bun', 'curly', 'afro', 'puffs'], 36) : pickK(i, ['crop', 'buzz', 'bald', 'curly', 'crop', 'spiky'], 36),
    shirt, sleeve: shirt, pants: pickK(i, PANTS, 37), logo: pickK(i, ['', 'stripe', '', 'star', 'dot', ''], 38), logoCol: '#FFFFFF',
    jacket: hashK(i, 39) > 0.55 ? pickK(i, ['#3A4A6A', '#7A4A2A', '#4A5A3A', '#8A2A3A', '#2A2A33', '#C98A3A'], 40) : null,
    skirt: woman && hashK(i, 41) > 0.55 ? pickK(i, PAL, 42) : null, skirtLen: -130, longSleeve: hashK(i, 43) > 0.4,
    hat: hashK(i, 44) > 0.78 ? pickK(i, ['cap', 'sunhat', 'beanie', 'sunhat'], 45) : null, hatCol: pickK(i, PAL, 46), glasses: hashK(i, 47) > 0.7,
    beard: !woman && hashK(i, 48) > 0.72, size: 1.0 + hashK(i, 49) * 0.14, mouth: pickK(i, ['smile', 'smallSmile', 'line', 'smile'], 50), blush: woman && hashK(i, 51) > 0.5, brows: true,
  };
}
const kidCache = {}, adultCache = {};
const kidDesign = (i) => (kidCache[i] = kidCache[i] || L8.liteHuman8(kidSpec(i)));
const adultDesign = (i) => (adultCache[i] = adultCache[i] || L8.liteHuman8(adultSpec(i)));

// ================================================================= helpers: hands, props, overlays
const rad = (d) => (d * Math.PI) / 180;
// grip point of a hand in BODY space for the pose's arm angle AND elbow bend; side +1 = screen-right arm (armR), −1 = armL
function handAt(dsg, pose, side, grip = 236) {
  const view = pose.view || 'front';
  const a = side < 0 ? (pose.armL ?? 9) : (pose.armR ?? 9);
  const B = (side < 0 ? pose.bendL : pose.bendR) || 0;
  const dims = dsg.dims || {};
  const el = view === 'side' ? L7.EL_S : L7.EL_F;
  let lx = 0, ly = grip;
  if (Math.abs(B) >= 2 && grip > el) { const L = grip - el, r = rad(B); lx = (view === 'side' ? -1 : 1) * Math.sin(r) * L; ly = el + Math.cos(r) * L; }
  const ra = rad(a);
  if (view === 'side') {
    const [sx, sy] = dims.sideShoulder || [4, -505];
    return [sx + lx * Math.cos(ra) - ly * Math.sin(ra), sy + lx * Math.sin(ra) + ly * Math.cos(ra)];
  }
  const W = dims.shoulderX || 100, Y = dims.shoulderY || -515;
  const t = view === 'back' ? 0 : clamp(pose.turn || 0, -1, 1), at = Math.abs(t), dir = t >= 0 ? 1 : -1;
  const far = at > 0.35 && dir === side;
  const ax = side * W + (far ? -side * 30 * at : 8 * at * dir);
  return [ax + side * (lx * Math.cos(ra) + ly * Math.sin(ra)), Y + (-lx * Math.sin(ra) + ly * Math.cos(ra))];
}
// body-space point -> screen space for a draw call's pose (x, y, s, size, flip, lift, bodyY, lean, rot); torso: the point moves with
// the torso (lean / bodyY)
function toScreen(key, pose, pt, torso = true) {
  const dsg = D[key] || D.you;
  const p = { ...BASE_DEFAULTS, ...pose };
  const Z = (dsg.dims && dsg.dims.size) || 1, fs = p.flip ? -1 : 1, s = p.s * Z;
  let [hx, hy] = pt;
  if (torso) { const rl = rad(p.lean || 0), dy = hy + 306; [hx, hy] = [hx * Math.cos(rl) - dy * Math.sin(rl), hx * Math.sin(rl) + dy * Math.cos(rl) - 306 + (p.bodyY || 0)]; }
  if (p.rot) { const rr = rad(p.rot), ry = hy - p.rotY; [hx, hy] = [hx * Math.cos(rr) - ry * Math.sin(rr), hx * Math.sin(rr) + ry * Math.cos(rr) + p.rotY]; }
  return [p.x + fs * s * hx * (p.sx ?? 1), p.y - (p.lift || 0) + s * hy * (p.sy ?? 1)];
}
// the same hand in SCREEN space for a draw call's pose: handPos('dad', { x, y, s, armR: 22, bendR: -128 }, 1) -> [x, y]
// (option presets that set the arms — mug, bbqFork, keychain, fishingRod, can... — are applied first, see presetPose)
function handPos(key, pose = {}, side = 1, grip = 236) {
  const p = presetPose(key, pose);
  return toScreen(key, p, handAt(D[key] || D.you, p, side, grip));
}
// the forearm's direction (deg, 0 = pointing down the screen, + = clockwise) — to rotate held props with the hand
function forearmAngle(pose, side) {
  const view = pose.view || 'front';
  const a = side < 0 ? (pose.armL ?? 9) : (pose.armR ?? 9);
  const B = (side < 0 ? pose.bendL : pose.bendR) || 0;
  return view === 'side' ? a + B : -side * (a + B);
}
const withProps = (pose, extra) => ({ ...pose, props: [...(pose.props || []), ...extra.filter((q) => q && q.svg)] });
// add an extra `over` layer (head space, follows headRot/headY) to a design for one draw
function withOver(dsg, fn) {
  const k = dsg.style && dsg.style.headK;
  const o0 = dsg.over;
  return { ...dsg, over: (face, t, shade, view) => (o0 ? o0(face, t, shade, view) : '') + L5.headScale(fn(face, t, shade, view) || '', k) };
}
function withUnder(dsg, fn) {
  const u0 = dsg.under;
  return { ...dsg, under: (face, t, shade, view) => (u0 ? u0(face, t, shade, view) : '') + (fn(face, t, shade, view) || '') };
}
const viewOf = (p) => p.view || 'front';
const turnOf = (p) => (viewOf(p) === 'front' ? clamp(p.turn || 0, -1, 1) : 0);
const faceWith = (face, extra) => (typeof face === 'object' && face ? { ...face, ...extra, eyes: { ...(face.eyes || {}), ...(extra.eyes || {}) } } : { name: face || 'neutral', ...extra });
const layerFor = (view, front = 'front') => (view === 'back' ? 'back' : front);
function drawWith(dsg, pose, props) {
  const p = { ...pose, nametag: null };
  return drawCharacter(dsg, props && props.length ? withProps(p, props) : p);
}
// run a draw with looks8 / looks7 per-draw state (reset afterwards even if the draw throws)
function withState(st, fn) {
  const p8 = { ...L8.STATE8 }, p7 = { ...L7.STATE };
  Object.assign(L8.STATE8, st);
  L7.STATE.t = st.t || 0;
  try { return fn(); } finally { Object.assign(L8.STATE8, p8); Object.assign(L7.STATE, p7); }
}
// a prop held at a hand: fn(x, y) -> svg, in body space; layer by view
function held(dsg, p, side, fn, grip = 236, layer) {
  const h = handAt(dsg, p, side, grip);
  return { svg: fn(h[0], h[1]), layer: layer || layerFor(viewOf(p)) };
}
const bentArms = (p) => !!(p.bendL || p.bendR);
// option presets: arm fields (armL/armR/bendL/bendR) of a preset WIN over the pose (so auto-acting gestures can't pull a held prop
// apart) unless the pose has freeArms: true; every other preset field is just a default (explicit pose fields win)
const ARM_FIELDS = ['armL', 'armR', 'bendL', 'bendR'];
function keep(p, preset) {
  const out = { ...preset, ...p };
  if (!p.freeArms) for (const k of ARM_FIELDS) if (k in preset) out[k] = preset[k];
  return out;
}
// default arm angle + elbow bend for a held prop: front / back view use `side` (+1 = armR); the side view uses the near arm (armL)
function armPose(p, side, front, sideView) {
  if (viewOf(p) === 'side') return sideView ? keep(p, { armL: sideView[0], bendL: sideView[1] }) : p;
  return side < 0 ? keep(p, { armL: front[0], bendL: front[1] }) : keep(p, { armR: front[0], bendR: front[1] });
}
const handSide = (p, side) => (viewOf(p) === 'side' ? -1 : side);
const sizeOf = (key) => (D[key] && D[key].dims && D[key].dims.size) || 1;
// a world-sized prop inside a character's body space: compensate the character's size (props are authored at the hero's scale)
const inv = (dsg) => 1 / ((dsg.dims && dsg.dims.size) || 1);
// props that must not lean / bob with the torso (bike under a rider, skateboard, coins on the floor): undo the torso transform
const unTorso = (p, svg) => S.g(svg, `rotate(${f(-(p.lean || 0))} 0 -306) translate(0 ${f(-(p.bodyY || 0))})`);

// ---------------------------------------------------------------- shared option: a shovel (you / dad / mia)
// shovel: true | 'hold' (across the body in both hands) | 'dig' (blade down in front, digging), shovelCoins 0..1
const SHOVEL_ARMS = {
  side: { hold: { armL: 40, bendL: 50, armR: 70, bendR: 30 }, dig: { armL: 34, bendL: 40, armR: 50, bendR: 20 } },
  front: { hold: { armL: 52, bendL: -118, armR: 26, bendR: -36 }, dig: { armL: 30, bendL: -86, armR: 14, bendR: -30 } },
};
function shovelPreset(dsg, p, mode) {
  const view = viewOf(p);
  const dig = mode === 'dig';
  p = keep(p, { ...SHOVEL_ARMS[view === 'side' ? 'side' : 'front'][dig ? 'dig' : 'hold'], ...(dig && view === 'side' ? { lean: p.lean ?? -6 } : {}) });
  const a = handAt(dsg, p, -1, 236), b = handAt(dsg, p, 1, 236);
  const up = a[1] < b[1] ? a : b, lo = a[1] < b[1] ? b : a;
  let vx = up[0] - lo[0], vy = up[1] - lo[1];
  const l = Math.hypot(vx, vy) || 1;
  vx /= l; vy /= l;
  const k = inv(dsg);
  const grip = 470 * k;
  const tip = [up[0] - vx * grip, up[1] - vy * grip];
  const rot = (Math.atan2(vx, -vy) * 180) / Math.PI;
  return { p, prop: { svg: X.shovel({ x: tip[0], y: tip[1], s: k, rot, coins: p.shovelCoins || 0 }), layer: view === 'back' ? 'back' : 'front' } };
}

// ================================================================= draw functions + options
const draw = {};

// YOU — the hero. Options: pajamas: true (night: navy coin + box-cat pyjamas, slippers), headset: true|0..1 (gaming; a number animates
// putting it on), backpack: true|'#hex' (+ coins: 0..1 spilling out of it, with t), hood: 'up'|true (red hood over the bob; navy in
// pajamas) | 'down' (lying round the neck / on his back — Scatolino's hiding place: hoodPocket()), tinyHat: true (Lulu's tea-party hat),
// shovel: true|'dig' (+ shovelCoins). Elbows bend with bendL / bendR (all characters).
draw.you = (pose = {}) => {
  const view = viewOf(pose);
  let d = pose.pajamas ? D.youPJ : D.you, p = pose;
  if (!pose.pajamas && (bentArms(p) || pose.shovel)) d = { ...d, arm: (o) => ((o.side < 0 ? o.pose.bendL : o.pose.bendR) ? heroBentArm(o) : D.you.arm(o)) };
  const overs = [];
  const hood = pose.hood === true ? 'up' : pose.hood;
  if (hood === 'up') overs.push((face, t, shade, v) => (pose.pajamas ? L6.heroHood(v, t, '#24376E', '#3E5AA8') : L6.heroHood(v, t)));
  if (pose.headset) overs.push((face, t, shade, v) => L6.gamingHeadset(v, t, { earX: 222, top: -1120, k: pose.headset === true ? 1 : +pose.headset }));
  if (pose.tinyHat) overs.push((face, t, shade, v) => L8.tinyHat(v, t, null, hood === 'up' ? 1.5 : 1.35));
  if (overs.length) d = withOver(d, (face, t, shade, v) => overs.map((fn) => fn(face, t, shade, v)).join(''));
  const props = [];
  if (hood === 'down') props.push({ svg: pose.pajamas ? L8.hoodDown(view, turnOf(p)) : L8.hoodDown(view, turnOf(p), '#D8262E', '#9E1A20'), layer: 'mid' });
  if (pose.backpack) {
    const col = typeof pose.backpack === 'string' ? pose.backpack : '#3B82C4';
    if (view === 'front') props.push({ svg: L7.backpackBehind(turnOf(p), col), layer: 'back' }, { svg: L7.backpack('front', turnOf(p), col), layer: 'mid' });
    else if (view === 'side') props.push({ svg: L7.backpack('side', 0, col), layer: 'back' });
    else props.push({ svg: L7.backpack('back', 0, col), layer: 'mid' });
    if (pose.coins) {
      const k = clamp(+pose.coins, 0, 1), t = pose.t || 0;
      const sp = view === 'side' ? { from: [150, -560], dx: 260 } : view === 'back' ? { from: [110, -320], dx: 90 } : { from: [-128, -560], dx: -130 };
      props.push({ svg: unTorso(p, X.coinSpill({ ...sp, k, t, r: 22, floor: 0 })), layer: view === 'back' ? 'front' : 'back' });
    }
  }
  if (pose.shovel) { const r = shovelPreset(d, p, pose.shovel); p = r.p; props.push(r.prop); }
  return withState({ t: pose.t || 0 }, () => drawWith(d, p, props));
};
// where Scatolino peeks out of the hero's hood ('down'): screen point at the hood opening for the same pose
function hoodPocket(pose = {}) {
  const v = viewOf(pose);
  return toScreen('you', pose, v === 'side' ? [80, -606] : v === 'back' ? [0, -590] : [turnOf(pose) * 30 - 110, -600]);
}

// LULU — options: shoebox: true (carries Scatolino's shoe-box bed in both hands; occupied: true|0..1 shows his ears, or occupant:
// (x, y, s) => BR.scatolino({ x, y, s, ... }) puts the real one in it — blanket: false for his own 'sleep' blanket), teaset: true
// (teapot in her right hand — pour: true tilts it —, a cup + saucer in her left), drawing: true (holds up her crayon drawing of
// Scatolino), crying: true|0..1 (teary-eyed: welling tears that spill; a face is chosen unless given) | 'wail' (full crying face),
// t (blinking shoe lights, tears)
draw.lulu = (pose = {}) => {
  const view = viewOf(pose);
  const d = D.lulu, k = inv(d);
  let p = pose;
  let tears = 0;
  if (pose.crying) {
    tears = pose.crying === true || pose.crying === 'wail' ? 1 : clamp(+pose.crying, 0, 1);
    if (pose.face === undefined) p = { ...p, face: pose.crying === 'wail' ? { name: 'crying' } : { name: 'sad', eyes: { upper: 0.06, pupil: 1.3, sparkle: true, look: [0, 0.25], tilt: -14 }, mouth: 'wavy', fx: [] } };
    else if (typeof pose.face === 'object' && pose.crying !== 'wail') p = { ...p, face: faceWith(pose.face, { fx: (pose.face.fx || []).filter((x) => x !== 'tears') }) };
    if (pose.crying === 'wail') tears = 0;
  }
  const props = [];
  if (pose.shoebox) {
    p = view === 'side' ? keep(p, { armL: 34, bendL: 60 }) : keep(p, { armL: 24, armR: 24, bendL: -96, bendR: -96 });
    const bx = view === 'side' ? -150 : turnOf(p) * 40;
    const bo = { x: bx, y: -250, s: k * 0.92, occupied: pose.occupied ?? false, t: pose.t || 0 };
    let box;
    if (typeof pose.occupant === 'function') {
      // a real Scatolino (rig/brainrots.js) in the box: occupant(x, y, s) is called in Lulu's BODY space at the bed point
      const b = X.toSpace(bo, X.SHOEBOX.bed);
      box = X.shoeboxBed({ ...bo, part: 'back' }) + pose.occupant(b[0], b[1], bo.s) + X.shoeboxBed({ ...bo, part: 'front', occupied: false, empty: true, blanket: pose.blanket ?? true });
    } else box = X.shoeboxBed(bo);
    props.push({ svg: box, layer: layerFor(view) });
  }
  if (pose.teaset) {
    p = armPose(p, 1, [62, -40], [70, 10]);
    if (view !== 'side') p = keep(p, { armL: 26, bendL: -100 });
    props.push(held(d, p, handSide(p, 1), (x, y) => X.teapot({ x, y, s: k * 0.9, tilt: pose.pour ? 34 : 6, flip: view !== 'side' }), 236, view === 'back' ? 'back' : 'front'));
    if (view !== 'side') props.push(held(d, p, -1, (x, y) => X.teacup({ x: x + 20, y: y + 14, s: k * 0.82 }), 236, view === 'back' ? 'back' : 'front'));
  }
  if (pose.drawing) {
    p = view === 'side' ? keep(p, { armL: 70, bendL: 40 }) : keep(p, { armL: 34, armR: 34, bendL: -94, bendR: -94 });
    props.push({ svg: X.crayonDrawing({ x: view === 'side' ? -220 : turnOf(p) * 40, y: -470, s: k * 0.86, rot: view === 'side' ? -6 : 3, back: view === 'back' }), layer: view === 'back' ? 'mid' : 'front' });
  }
  return withState({ t: pose.t || 0, tears }, () => drawWith(d, p, props));
};

// DAD — options: glasses: 'up' (default — on his forehead) | 'on' | 'off', mug: true|'sip' (WORLD'S OKAYEST DAD mug at his chest /
// raised to his mouth; steams with t; mugText), pajamas: true (blue plaid flannel), headset: true|0..1 (gaming at the end), bbqFork:
// true (the giant barbecue fork raised like a hero — "I GOT THE NOODLE!"; noodle 0..1 winds spaghetti on it, noodleDir) | 'pull'
// (both hands, leaning back, pulling), shovel: true|'dig'
const FORK_ARMS = {
  side: { up: { armL: 166, bendL: 0, armR: 120, bendR: 40 }, pull: { armL: 78, bendL: 26, armR: 64, bendR: 44 } },
  front: { up: { armR: 164, bendR: 0, armL: 66, bendL: 88 }, pull: { armR: 30, bendR: -104, armL: 128, bendL: -26 } },
};
function forkPose(p, mode) {
  const sv = viewOf(p) === 'side', pull = mode === 'pull';
  return keep(p, { ...FORK_ARMS[sv ? 'side' : 'front'][pull ? 'pull' : 'up'], ...(pull ? { lean: p.lean ?? (sv ? 8 : 5) } : {}) });
}
// where the fork goes: 'up' = gripped in one raised hand pointing up; 'pull' = along the line through both hands
function forkPlace(d, p, mode) {
  const view = viewOf(p), k = inv(d);
  if (mode === 'pull') {
    const a = handAt(d, p, -1, 236), b = handAt(d, p, 1, 236);
    const sv = view === 'side';
    const lo = sv ? (a[0] > b[0] ? a : b) : b, hi = sv ? (a[0] > b[0] ? b : a) : a;
    let vx = hi[0] - lo[0], vy = hi[1] - lo[1];
    const l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l;
    return { x: lo[0] - vx * 60 * k, y: lo[1] - vy * 60 * k, rot: (Math.atan2(vx, -vy) * 180) / Math.PI, s: 1.25 * k };
  }
  const h = handAt(d, p, view === 'side' ? -1 : 1, 236);
  return { x: h[0], y: h[1] + 40 * k, rot: view === 'side' ? -14 : 12, s: 0.9 * k };
}
draw.dad = (pose = {}) => {
  const view = viewOf(pose);
  let d = pose.pajamas ? D.dadPJ : D.dad, p = pose;
  const k = inv(d);
  const gl = pose.glasses === undefined ? 'up' : pose.glasses;
  const overs = [];
  if (gl && gl !== 'off') overs.push((face, t, shade, v) => L8.dadSpecs(v, t, gl));
  if (pose.headset) overs.push((face, t, shade, v) => L6.gamingHeadset(v, t, { earX: 172, top: -1010, k: pose.headset === true ? 1 : +pose.headset }));
  if (overs.length) d = withOver(d, (face, t, shade, v) => overs.map((fn) => fn(face, t, shade, v)).join(''));
  const props = [];
  if (pose.mug) {
    const sip = pose.mug === 'sip';
    p = sip ? armPose(p, 1, [140, 176], [120, 120]) : armPose(p, 1, [22, -126], [30, 80]);
    props.push(held(d, p, handSide(p, 1), (x, y) => X.mug({ x: x + (sip ? -14 : 0), y: y - 50 * k, s: 0.66 * k, t: pose.t || 0, steam: pose.steam ?? 1, text: pose.mugText || undefined, flip: viewOf(p) === 'side' }), 250));
  }
  if (pose.bbqFork) {
    p = forkPose(p, pose.bbqFork);
    const fp = forkPlace(d, p, pose.bbqFork);
    props.push({ svg: X.bbqFork({ ...fp, noodle: pose.noodle ?? 0.8, noodleDir: pose.noodleDir ?? (pose.bbqFork === 'pull' ? 8 : 60), t: pose.t || 0 }), layer: layerFor(view) });
  }
  if (pose.shovel) { const r = shovelPreset(d, p, pose.shovel); p = r.p; props.push(r.prop); }
  return withState({ t: pose.t || 0 }, () => drawWith(d, p, props));
};

// MIA — options: bike: true (riding her bicycle: side view, pedalling with t or pedal; flip to ride right; bikeCol) — X.bicycle is the
// same bike parked, book: true (a book hugged to her chest) | 'open' (reading it, both hands), keychain: true (holds out the tiny
// box-cat keychain — the one in her pocket disappears; t sways it), shovel: true|'dig'
draw.mia = (pose = {}) => {
  const d = D.mia, k = inv(d);
  let p = pose;
  const props = [];
  let keychain = true;
  if (pose.bike) { const r = bikeRide(d, p); p = r.p; props.push(...r.props); }
  const view = viewOf(p);
  if (pose.book) {
    const open = pose.book === 'open';
    if (open) p = view === 'side' ? keep(p, { armL: 60, bendL: 50 }) : keep(p, { armL: 30, armR: 30, bendL: -100, bendR: -100, headRot: p.headRot ?? 4 });
    else p = view === 'side' ? keep(p, { armL: 30, bendL: 70 }) : keep(p, { armL: 18, bendL: -120 });
    const bx = view === 'side' ? -120 : open ? turnOf(p) * 40 : turnOf(p) * 30 - 40;
    props.push({ svg: X.book({ x: bx, y: open ? -420 : -430, s: k * 0.62, rot: open ? 0 : -8, open, col: pose.bookCol || '#2E6B9A' }), layer: view === 'back' ? 'back' : 'front' });
  }
  if (pose.keychain) {
    keychain = false;
    p = armPose(p, 1, [70, -60], [86, 10]);
    props.push(held(d, p, handSide(p, 1), (x, y) => X.keychain({ x, y: y - 16, s: k * 2.2, t: pose.t || 0 }), 240, view === 'back' ? 'back' : 'front'));
  }
  if (pose.shovel) { const r = shovelPreset(d, p, pose.shovel); p = r.p; props.push(r.prop); }
  return withState({ t: pose.t || 0, keychain }, () => drawWith(d, p, props));
};
// riding a bike: legs on the pedals (2-bone IK), hips on the saddle, hands on the grips (arm IK), the bike in the 'back' layer
// (over the far leg, under the torso and the near leg), not affected by lean / bodyY
function legIK(T, L1, L2) {
  const d = clamp(Math.hypot(T[0], T[1]), 20, L1 + L2 - 0.5);
  const kb = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  const knee = 180 - (kb * 180) / Math.PI;
  const th = (Math.atan2(-T[0], T[1]) * 180) / Math.PI;
  const beta = (Math.asin(clamp((L2 * Math.sin(Math.PI - kb)) / d, -1, 1)) * 180) / Math.PI;
  return { angle: th + beta, knee };
}
function armIK(target, shoulder, el = 124, grip = 236) {
  const L2 = grip - el, v = [target[0] - shoulder[0], target[1] - shoulder[1]];
  const dd = clamp(Math.hypot(v[0], v[1]), Math.abs(el - L2) + 1, el + L2 - 0.5);
  const cB = clamp((dd * dd - el * el - L2 * L2) / (2 * el * L2), -1, 1), B = Math.acos(cB);
  const h = [-Math.sin(B) * L2, el + Math.cos(B) * L2];
  const a = Math.atan2(v[1], v[0]) - Math.atan2(h[1], h[0]);
  return { arm: (a * 180) / Math.PI, bend: (B * 180) / Math.PI };
}
function bikeRide(dsg, pose) {
  const Z = (dsg.dims && dsg.dims.size) || 1, k = 1 / Z;
  const pedal = pose.pedal ?? -(pose.t || 0) * Math.PI * 2 * (pose.cadence ?? 1);
  const lean = pose.lean ?? -16;
  const B = X.BIKE, [p1, p2] = X.bikePedals(pedal);
  const bx = 4 - B.saddle[0] * k;   // the bike's origin in body space so the saddle sits under the hip joint (x 4)
  const W = (pt) => [bx + pt[0] * k, pt[1] * k];
  const hip = W(B.saddle);
  const bodyY = hip[1] + 306 - 8;
  const hipJ = [4, -306 + bodyY];
  const legs = [p1, p2].map((pp) => { const a = W(pp); return legIK([a[0] - hipJ[0], a[1] - 34 - hipJ[1]], dsg.dims.sideThigh || 136, dsg.dims.sideShin || 124); });
  // arm IK in the torso frame (rotated by lean around the hip, shifted by bodyY)
  const g = W(B.grips);
  const r = rad(-lean), rel = [g[0], g[1] - bodyY + 306];
  const gt = [rel[0] * Math.cos(r) - rel[1] * Math.sin(r), rel[0] * Math.sin(r) + rel[1] * Math.cos(r) - 306];
  const sh = (dsg.dims && dsg.dims.sideShoulder) || [4, -505];
  const ik = armIK(gt, sh);
  // the near leg (legL) pushes pedal 1, the far leg (legR) pedal 2
  const p = keep({ ...pose, view: 'side', lean, bodyY, legL: legs[0].angle, kneeL: legs[0].knee, legR: legs[1].angle, kneeR: legs[1].knee }, { armL: ik.arm, bendL: ik.bend, armR: ik.arm + 6, bendR: ik.bend - 4 });
  const bike = X.bicycle({ x: bx, y: 0, s: k, pedal, col: pose.bikeCol || '#2BB5A0' });
  return { p, props: [{ svg: unTorso(p, bike), layer: 'back' }] };
}

// CHASE — options: disguise: 'pizza' (delivery cap + red polo + a pizza box in his hands; boxes, open) | 'window' (window-cleaner
// overalls + bucket hat + squeegee + fishing rod) | 'plumber' (overalls, beanie, plunger, the UPSIDE-DOWN fake moustache);
// fishingRod: true (rod raised, line + hook swaying with t: anchor('chase', pose, 'rodHook')), skateboard: true (standing on it) |
// 'hold' (under his arm), hook: true (swinging the grappling hook, rope down; t), capInHands: true (cap off, held at his chest — the
// humble ending; face defaults to a small sheepish smile), backpack: false (hide the hook backpack — on by default without a disguise)
draw.chase = (pose = {}) => {
  const view = viewOf(pose);
  const dg = pose.disguise;
  const d = dg === 'pizza' ? D.chasePizza : dg === 'window' ? D.chaseWindow : dg === 'plumber' ? D.chasePlumber : pose.capInHands ? D.chaseNoCap : D.chase;
  let p = pose;
  const k = inv(d), t = pose.t || 0;
  const props = [];
  if (!dg && pose.backpack !== false) {
    if (view === 'front') props.push({ svg: X.hookPack('behind', turnOf(p)), layer: 'back' }, { svg: X.hookPack('front', turnOf(p)), layer: 'mid' });
    else props.push({ svg: X.hookPack(view, 0), layer: view === 'back' ? 'mid' : 'back' });
  }
  if (pose.capInHands) {
    p = view === 'side' ? keep(p, { armL: 40, bendL: 60 }) : keep(p, { armL: 20, armR: 20, bendL: -112, bendR: -112 });
    if (pose.face === undefined) p.face = { name: 'sad', mouth: 'smallSmile', eyes: { look: [0.1, 0.45], upper: 0.22 }, brows: { L: [-40, 6], R: [-40, 6] } };
    props.push({ svg: X.capProp({ x: view === 'side' ? -130 : turnOf(p) * 40, y: -400, s: 0.8 * k, rot: view === 'side' ? -70 : 0 }), layer: view === 'back' ? 'back' : 'front' });
  }
  if (dg === 'pizza') {
    p = view === 'side' ? keep(p, { armL: 70, bendL: 26 }) : keep(p, { armL: 30, armR: 30, bendL: -88, bendR: -88 });
    props.push({ svg: X.pizzaBox({ x: view === 'side' ? -200 : turnOf(p) * 40, y: -400, s: 0.8 * k, n: pose.boxes || 1, open: pose.open || 0 }), layer: view === 'back' ? 'back' : 'front' });
  }
  if (dg === 'plumber') {
    p = armPose(p, 1, [40, 70], [80, 70]);
    props.push(held(d, p, handSide(p, 1), (x, y) => X.plunger({ x, y, s: 0.8 * k, rot: view === 'side' ? 150 : -160 }), 236));
  }
  const rod = pose.fishingRod || (dg === 'window' && pose.fishingRod !== false);
  if (dg === 'window') {
    p = armPose(p, -1, [20, -20], [30, 20]);
    if (!rod || view !== 'side') props.push(held(d, p, handSide(p, -1), (x, y) => X.squeegee({ x, y, s: 0.8 * k, rot: view === 'side' ? -20 : -14 }), 236));
  }
  if (rod) {
    p = view === 'side' ? keep(p, { armL: 100, bendL: 20, armR: 80, bendR: 40 }) : keep(p, ROD_ARMS);
    const side = view === 'side' ? -1 : 1;
    const h = handAt(d, p, side, 236);
    props.push({ svg: X.fishingRod({ ...rodOpts(d, p, view), x: h[0], y: h[1] }), layer: view === 'back' ? 'back' : 'front' });
  }
  if (pose.hook) {
    p = armPose(p, 1, [150, 20], [150, 10]);
    props.push(held(d, p, handSide(p, 1), (x, y) => X.grapplingHook({ x, y, s: 0.8 * k, rot: Math.sin(t * 6) * 30, rope: 300, t }), 236, view === 'back' ? 'back' : 'front'));
  }
  if (pose.skateboard === 'hold') {
    if (view === 'side') { p = keep(p, { armL: 14, bendL: 30 }); props.push({ svg: X.skateboard({ x: 30, y: -300, s: 0.85 * k, rot: -8 }), layer: 'mid' }); }
    else { p = keep(p, { armR: 16, bendR: 6 }); const h = handAt(d, p, 1, 236); props.push({ svg: X.skateboard({ x: h[0] + 30 * k, y: h[1] + 120 * k, s: 0.85 * k, rot: -86 }), layer: layerFor(view) }); }
  } else if (pose.skateboard) {
    p = { ...p, lift: (p.lift || 0) + SKATE_H * (p.s ?? 1) };
    props.push({ svg: X.skateboard({ x: 0, y: SKATE_H * k, s: k, view: view === 'side' ? 'side' : 'front' }), layer: 'top' });
  }
  return withState({ t }, () => drawWith(d, p, props));
};
const SKATE_H = 82; // deck top above the ground (hero units): standing on the board lifts him by this
const ROD_ARMS = { armR: 120, bendR: -10, armL: 40, bendL: -70 };
function rodOpts(d, p, view) {
  const k = inv(d);
  return { s: 0.86 * k, rot: view === 'side' ? -38 : 26, line: (p.line ?? 320) / 0.86, t: p.t || 0, sway: 1 };
}
// the rod tip / hook point (screen space) for draw.chase({ fishingRod: true, ... }) with the same pose — hang the catch there
function rodTipAt(pose = {}, which = 'hook') {
  const p0 = presetPose('chase', pose), view = viewOf(p0);
  const d = D.chase, side = view === 'side' ? -1 : 1;
  const h = handAt(d, p0, side, 236);
  const o = { ...rodOpts(d, p0, view), x: h[0], y: h[1] };
  return toScreen('chase', p0, which === 'tip' ? X.rodTip(o) : X.rodHook(o));
}

// MR. GRUBB — options: can: true (watering can in his right hand) | 'pour' (tilted, pouring with t), petunias: true (a pot of petunias in
// both hands; eaten 0..1 = what the snail left), parmesan: 0..1 (parmesan snow on his hat, shoulders and petunias)
draw.neighbor = (pose = {}) => {
  const view = viewOf(pose);
  const d = D.neighbor, k = inv(d);
  let p = pose;
  const props = [];
  const pm = clamp(+pose.parmesan || 0, 0, 1);
  if (pose.can) {
    const pour = pose.can === 'pour';
    p = armPose(p, 1, pour ? [64, -10] : [12, 0], pour ? [70, 0] : [16, 0]);
    props.push(held(d, p, handSide(p, 1), (x, y) => X.wateringCan({ x, y: y + 10, s: 0.62 * k, pour: pour ? 1 : 0, t: pose.t || 0, flip: view !== 'side' }), 236));
  }
  if (pose.petunias) {
    p = view === 'side' ? keep(p, { armL: 40, bendL: 54 }) : keep(p, { armL: 22, armR: 22, bendL: -96, bendR: -96 });
    props.push({ svg: X.petuniaPot({ x: view === 'side' ? -160 : turnOf(p) * 40, y: -270, s: 0.62 * k, eaten: pose.eaten || 0, parmesan: pm }), layer: layerFor(view) });
  }
  if (pm > 0.02) {
    const n = Math.round(4 + 18 * pm);
    let flakes = '';
    for (let i = 0; i < n; i++) { const u = Math.sin(i * 91.7) * 0.5 + 0.5; flakes += `M${f(-110 + u * 220 - 5)} ${f(-540 - (i % 3) * 8)} a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 Z `; }
    props.push({ svg: S.path(flakes, { fill: '#FFFBEA', stroke: '#151515', 'stroke-width': 2 }) + (pm > 0.4 && view !== 'side' ? L3.puffs([[-96, -536, 18 * pm], [-70, -540, 14 * pm], [96, -536, 18 * pm], [72, -540, 14 * pm]], '#FFFBEA', 4) : ''), layer: 'front' });
  }
  return withState({ t: pose.t || 0, parmesan: pm }, () => drawWith(d, p, props));
};

// the NEWS ANCHOR — options: papers: true (a stack of papers in both hands; shuffle 0..1), losingIt: 0..1 (stray locks spring out of the
// helmet hair, the tie loosens and slides, a sweat drop + a twitching eye + a wobbly smile when he isn't talking)
draw.anchor = (pose = {}) => {
  const view = viewOf(pose);
  const d = D.anchor, k = inv(d);
  let p = pose;
  const lose = clamp(+pose.losingIt || 0, 0, 1);
  if (lose > 0.35) {
    const fo = typeof p.face === 'object' && p.face ? p.face : { name: p.face || 'happy' };
    const fx = [...(fo.fx || []), 'sweat'];
    p = { ...p, face: { ...fo, fx, eyeR: { upper: 0.1 + 0.3 * lose, ...(fo.eyeR || {}) }, ...(fo.mouth ? {} : { mouth: lose > 0.7 ? 'wavy' : 'grin' }) } };
  }
  const props = [];
  if (pose.papers) {
    p = view === 'side' ? keep(p, { armL: 50, bendL: 50 }) : keep(p, { armL: 26, armR: 26, bendL: -96, bendR: -96 });
    props.push({ svg: X.papers({ x: view === 'side' ? -150 : turnOf(p) * 40, y: -360, s: 0.6 * k, rot: view === 'side' ? -70 : -4, shuffle: pose.shuffle || 0 }), layer: layerFor(view) });
  }
  return withState({ t: pose.t || 0, losing: lose }, () => drawWith(d, p, props));
};

// crowd extras with props — deliveryGuy: i 0|1, box: true|'tv'|'chair'|'tub' (carrying a labelled delivery box in both hands) ·
// jogger (run with acting.run()) · mailman: bag: false hides the messenger bag
draw.deliveryGuy = (pose = {}) => {
  const view = viewOf(pose);
  const d = pose.i ? D.deliveryGuy2 : D.deliveryGuy, k = inv(d);
  let p = pose;
  const props = [];
  if (pose.box) {
    p = view === 'side' ? keep(p, { armL: 60, bendL: 40 }) : keep(p, { armL: 36, armR: 36, bendL: -60, bendR: -60 });
    const lbl = typeof pose.box === 'string' ? { tv: 'TV', chair: 'CHAIR', tub: 'HOT TUB' }[pose.box] || pose.box : '';
    props.push({ svg: X.deliveryBox({ x: view === 'side' ? -170 : turnOf(p) * 40, y: -250, s: 0.9 * k, w: 300, h: 220, label: lbl }), layer: layerFor(view) });
  }
  return drawWith(d, p, props);
};
draw.jogger = (pose = {}) => drawWith(D.jogger, pose);
draw.mailman = (pose = {}) => {
  const view = viewOf(pose);
  const props = pose.bag === false ? [] : [{ svg: X.mailBag(view, turnOf(pose)), layer: view === 'side' ? 'front' : 'mid' }];
  return drawWith(D.mailman, pose, props);
};

// crowds: kid(i, pose) / adult(i, pose), or actor('kid', t, { i, ... }) (the KID voice lip-syncs). Flat lite humans.
function lite(dsgFn, specFn) {
  return (i, pose) => {
    if (typeof i === 'object' && i) { pose = i; i = i.i ?? i.seed ?? 0; }
    const sp = specFn(i), view = (pose && pose.view) || 'front';
    const props = sp.bag && (!pose || pose.bag !== false) ? [{ svg: L8.liteBag(view, (pose && pose.turn) || 0, sp.bag), layer: view === 'side' ? 'back' : 'mid' }] : [];
    return drawCharacter(dsgFn(i), { ...(pose || {}), nametag: null, props: [...((pose && pose.props) || []), ...props] });
  };
}
draw.kid = lite(kidDesign, kidSpec);
draw.adult = lite(adultDesign, adultSpec);

// ================================================================= THE THIEVES: draw functions, options, anchors
// a body-space layer drawn BEHIND the whole character (a sack on the back in every view) in the torso frame of the same pose
function behindLayer(dsg, pose, svg) {
  const p = { ...BASE_DEFAULTS, ...(dsg.defaults || {}), ...pose };
  const Z = (dsg.dims && dsg.dims.size) || 1, fs = p.flip ? -1 : 1;
  const tf = `translate(${f(p.x)} ${f(p.y - p.lift)}) scale(${f(fs * p.s * Z)} ${f(p.s * Z)}) rotate(${f(p.rot)} 0 ${f(p.rotY)}) scale(${f(p.sx)} ${f(p.sy)})`;
  return S.g(S.g(svg, `translate(0 ${f(p.bodyY)}) rotate(${f(p.lean)} 0 -306)`), tf);
}
// the floor shadow exactly as body.js draws it (drawn first, then whatever goes behind the body, then the body without its shadow)
function floorShadow(dsg, pose) {
  const p = { ...BASE_DEFAULTS, ...(dsg.defaults || {}), ...pose };
  if (!p.shadow) return '';
  const Z = (dsg.dims && dsg.dims.size) || 1, r = (dsg.dims && dsg.dims.shadowR) || 175, k = Math.max(0.35, 1 - p.lift / 900);
  return S.ellipse(p.x, p.y, r * p.s * Z * k * Math.max(p.sx, 0.6), 24 * p.s * Z * k, { fill: 'rgba(0,0,0,0.16)' });
}
const withTH = (st, fn) => { const p0 = { ...TH.STATE }; Object.assign(TH.STATE, st); try { return fn(); } finally { Object.assign(TH.STATE, p0); } };

// ---------------------------------------------------------------- SNEAK
// options: hood: false (messy chestnut mop, the hood lies round his neck), flashlight: true|0..1 (a torch in his left hand along the
// forearm; the number = beam strength; beamLen), sack: true|'full' (a little loot bag on his back, cord across the chest), carry:
// (x, y, s) => svg (holds something — called in his BODY space at its bottom-centre with s = the scene's scale; carryHold: 'hug'
// (default: in both arms in front of his chest) | 'arm' (tucked under his right arm)), tiptoe: true|0..1 (on
// his toes; default lean / crouch / dangling hands that your pose overrides — sneakWalk(phase) is a full sneaking cycle), t
const SNEAK_CARRY = {
  front: { hug: { armL: 24, armR: 24, bendL: -104, bendR: -104 }, arm: { armR: 10, bendR: -30 } },
  side: { hug: { armL: 22, bendL: 76, armR: 30, bendR: 64 }, arm: { armL: 6, bendL: -20 } },
};
const TORCH_ARMS = { front: { armL: 30, bendL: 10 }, side: { armL: 62, bendL: 12 }, far: { armR: 70, bendR: 10 } };
const TIPTOE = { front: { bodyY: 20, armL: 40, bendL: -116, armR: 40, bendR: -116, headY: 6 }, side: { lean: -12, bodyY: 28, armL: 78, bendL: -104, armR: 64, bendR: -96 } };
const carryHold = (p) => (typeof p.carry === 'function' ? (p.carryHold === 'arm' ? 'arm' : 'hug') : null);
const torchSide = (p) => (viewOf(p) === 'side' && carryHold(p) ? 1 : -1);
function sneakPose(pose = {}) {
  const view = viewOf(pose), sv = view === 'side';
  let p = pose;
  if (pose.tiptoe) p = { ...TIPTOE[sv ? 'side' : 'front'], ...p };
  const cm = carryHold(pose);
  if (cm) p = keep(p, SNEAK_CARRY[sv ? 'side' : 'front'][cm]);
  if (pose.flashlight !== undefined && pose.flashlight !== false && !(cm === 'hug' && !sv)) p = keep(p, sv ? (cm ? TORCH_ARMS.far : TORCH_ARMS.side) : TORCH_ARMS.front);
  return p;
}
// where the carried thing goes (body space): its bottom-centre + the layer
function carrySpot(d, p) {
  const view = viewOf(p), sv = view === 'side', cm = carryHold(p);
  const a = handAt(d, p, -1), b = handAt(d, p, 1);
  if (cm === 'arm') return sv ? { x: 26, y: -292, layer: 'mid' } : { x: (d.dims.shoulderX || 100) + 30, y: -290, layer: view === 'back' ? 'back' : 'mid' };
  return sv ? { x: a[0] - 34, y: a[1] + 34, layer: 'front' } : { x: (a[0] + b[0]) / 2, y: Math.max(a[1], b[1]) + 22, layer: view === 'back' ? 'back' : 'front' };
}
function torchOpts(d, p) {
  const side = torchSide(p), k = inv(d);
  const h = handAt(d, p, side, 232);
  const beam = p.flashlight === true ? 1 : clamp(+p.flashlight || 0, 0, 1);
  return { side, o: { x: h[0], y: h[1], s: 0.72 * k, rot: forearmAngle(p, side), k: beam, len: (p.beamLen ?? 760) / 0.72, t: p.t || 0 } };
}
draw.sneak = (pose = {}) => {
  const view = viewOf(pose), sv = view === 'side';
  const d = pose.hood === false ? D.sneakNoHood : D.sneak, k = inv(d), t = pose.t || 0;
  const p = sneakPose(pose);
  const props = [];
  let behind = '';
  if (pose.sack) {
    const full = pose.sack === 'full';
    const mir = !!p.flip;
    if (view === 'front') props.push({ svg: TH.lootBag('front', turnOf(p), full, 'bag', t, mir), layer: 'back' }, { svg: TH.lootBag('front', turnOf(p), full, 'cord', t), layer: 'mid' });
    else if (sv) { behind = TH.lootBag('side', 0, full, 'bag', t, mir); props.push({ svg: TH.lootBag('side', 0, full, 'cord', t), layer: 'mid' }); }
    else props.push({ svg: TH.lootBag('back', 0, full, 'cord', t), layer: 'mid' }, { svg: TH.lootBag('back', 0, full, 'bag', t, mir), layer: 'mid' });
  }
  if (carryHold(p)) { const c = carrySpot(d, p); props.push({ svg: p.carry(c.x, c.y, k), layer: c.layer }); }
  if (pose.flashlight !== undefined && pose.flashlight !== false) {
    const { side, o } = torchOpts(d, p);
    props.push({ svg: TH.torch(o), layer: view === 'back' || (sv && side > 0) ? 'back' : 'front' });
  }
  return withState({ t }, () => withTH({ t, face: p.face || 'neutral', tiptoe: pose.tiptoe === true ? 1 : clamp(+pose.tiptoe || 0, 0, 1) }, () =>
    (behind ? floorShadow(d, p) + behindLayer(d, p, behind) + drawWith(d, { ...p, shadow: false }, props) : drawWith(d, p, props))));
};
// a side-view sneaking cycle on tiptoe (spread it into a sneak pose; phase in radians, like acting.walk)
function sneakWalk(ph, amp = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return {
    view: 'side', tiptoe: true, lean: -10, bodyY: 22 + 6 * Math.abs(c) * amp,
    legL: 22 * amp * s, kneeL: 14 + 30 * Math.max(0, -s) * amp, legR: -22 * amp * s, kneeR: 14 + 30 * Math.max(0, s) * amp,
    armL: 78 + 6 * s * amp, bendL: -104, armR: 64 - 6 * s * amp, bendR: -96, headY: 3 * Math.abs(c),
  };
}

// ---------------------------------------------------------------- BRUTE
// options: sack: 'shoulder' (default — the loot sack slung over his right shoulder, behind his back) | 'open' (held open in front of
// him in both hands, the mouth up) | 'held' (dangling from his right hand) | false; occupant: (x, y, s) => svg (something in / peeking
// out of the sack mouth: called in the SACK's frame at the mouth centre, s = the scene's scale — e.g. (x, y, s) => BR.scatolino({ x,
// y: y + 40 * s, s, t })); wiggle: 0..1 (the sack bulges and jiggles with t: something alive inside); t
const SACK_ARMS = {
  front: { shoulder: { armR: 92, bendR: 100 }, open: { armL: 24, armR: 24, bendL: -66, bendR: -66 }, held: { armR: 12, bendR: 0 } },
  side: { shoulder: { armR: -140, bendR: 110 }, open: { armL: 46, bendL: 36, armR: 54, bendR: 30 }, held: { armL: 22, bendL: 8 } },
};
const sackMode = (p) => (p.sack === false ? null : p.sack === undefined || p.sack === true ? 'shoulder' : p.sack);
function brutePose(pose = {}) {
  const m = sackMode(pose);
  return m && SACK_ARMS.front[m] ? keep(pose, SACK_ARMS[viewOf(pose) === 'side' ? 'side' : 'front'][m]) : pose;
}
// the sack's placement (body space) for a pose that already has its preset applied: { o: lootSack options, layer }
function sackPlace(d, p) {
  const view = viewOf(p), sv = view === 'side', m = sackMode(p), k = inv(d), t = p.t || 0;
  const base = { t, wiggle: p.wiggle || 0, seed: 1.7 };
  if (m === 'open') {
    const a = handAt(d, p, -1), b = handAt(d, p, 1);
    if (sv) return { o: { ...base, mode: 'open', x: Math.min(a[0], b[0]) - 40 * k, y: Math.min(a[1], b[1]) + 10, s: 1.15 * k }, layer: 'front' };
    return { o: { ...base, mode: 'open', x: (a[0] + b[0]) / 2, y: Math.min(a[1], b[1]) + 6, s: 1.2 * k, w: Math.max(0.8, Math.min(1.15, Math.abs(b[0] - a[0]) / (300 * k * 1.2))) }, layer: view === 'back' ? 'back' : 'front' };
  }
  const side = sv && m === 'held' ? -1 : 1;
  const h = handAt(d, p, side, 236);
  if (m === 'held') {
    const sway = Math.sin(t * 2.2) * 5;
    return { o: { ...base, mode: 'hang', x: h[0], y: h[1] + 10 * k, s: 0.95 * k, rot: forearmAngle(p, side) * 0.25 + sway, openNeck: !!p.occupant }, layer: view === 'back' ? 'back' : 'front' };
  }
  // shoulder: the neck pokes up out of the fist, the body hangs down his back (behind him)
  const rot = sv ? -12 : view === 'back' ? 14 : 14, r = rad(rot);
  const up = (p.occupant ? 96 : 46) * k;
  return { o: { ...base, mode: 'hang', x: h[0] + Math.sin(r) * up, y: h[1] - Math.cos(r) * up, s: 1.4 * k, rot, flip: view === 'back', openNeck: !!p.occupant }, layer: view === 'back' ? 'mid' : 'behind' };
}
// the sack's mouth (where the occupant sits) in body space
function sackMouthAt(d, p) { const sp = sackPlace(d, p); return TH.sackMouth(sp.o); }
draw.brute = (pose = {}) => {
  const d = D.brute, t = pose.t || 0;
  const p = brutePose(pose);
  const props = [];
  let behind = '';
  const m = sackMode(p);
  if (m) {
    const sp = sackPlace(d, p);
    const occ = typeof p.occupant === 'function' ? (x, y) => p.occupant(x, y, 1 / (sp.o.s / inv(d))) : undefined;
    const svg = TH.lootSack({ ...sp.o, occupant: occ, mirror: !!p.flip });
    if (sp.layer === 'behind') behind = svg; else props.push({ svg, layer: sp.layer });
    // open: the mitts grip the rim over the sack's front lip
    if (m === 'open' && viewOf(p) !== 'back') {
      for (const sd of viewOf(p) === 'side' ? [-1] : [-1, 1]) { const h = handAt(d, p, sd, 250); props.push({ svg: S.g(S.path('M-40 -26 Q0 -40 40 -26 Q52 6 30 30 Q0 40 -30 30 Q-52 6 -40 -26 Z', { fill: TH.BRUTE_COL.glove, stroke: '#151515', 'stroke-width': 6.5, 'stroke-linejoin': 'round' }) + S.path('M-18 -18 Q-26 0 -14 20', { fill: 'none', stroke: TH.BRUTE_COL.gloveHi, 'stroke-width': 8, 'stroke-linecap': 'round' }), `translate(${f(h[0])} ${f(h[1])}) scale(${f(inv(d) * 1.2)})`), layer: 'front' }); }
    }
  }
  return withState({ t }, () => withTH({ t, face: p.face || 'neutral' }, () =>
    (behind ? floorShadow(d, p) + behindLayer(d, p, behind) + drawWith(d, { ...p, shadow: false }, props) : drawWith(d, p, props))));
};

const NAMES = {
  you: 'YOU', lulu: 'Lulu', dad: 'Dad', mia: 'Mia', chase: 'Chase', neighbor: 'Mr. Grubb', anchor: 'News anchor',
  deliveryGuy: 'Delivery guy', jogger: 'Jogger', mailman: 'Mail carrier', kid: 'Kid', adult: 'Adult',
};
NAMES.sneak = 'Sneak';
NAMES.brute = 'Brute';

// the pose a draw function really uses for its options (arm presets etc.) — for anchors (handPos, rodTipAt)
function presetPose(key, pose = {}) {
  if (key === 'sneak') return sneakPose(pose);
  if (key === 'brute') return brutePose(pose);
  const pr = { ...pose };
  const view = viewOf(pose);
  if (key === 'dad' && pose.mug) return pose.mug === 'sip' ? armPose(pr, 1, [140, 176], [120, 120]) : armPose(pr, 1, [22, -126], [30, 80]);
  if (key === 'dad' && pose.bbqFork) return forkPose(pr, pose.bbqFork);
  if (key === 'mia' && pose.bike) return bikeRide(D.mia, pr).p;
  if (key === 'mia' && pose.keychain) return armPose(pr, 1, [70, -60], [86, 10]);
  if (key === 'chase' && (pose.fishingRod || (pose.disguise === 'window' && pose.fishingRod !== false))) return view === 'side' ? keep(pr, { armL: 100, bendL: 20, armR: 80, bendR: 40 }) : keep(pr, ROD_ARMS);
  if (key === 'chase' && pose.hook) return armPose(pr, 1, [150, 20], [150, 10]);
  if (key === 'chase' && pose.skateboard && pose.skateboard !== 'hold') return { ...pr, lift: (pr.lift || 0) + SKATE_H * (pr.s ?? 1) };
  if (key === 'neighbor' && pose.can) return armPose(pr, 1, pose.can === 'pour' ? [64, -10] : [12, 0], pose.can === 'pour' ? [70, 0] : [16, 0]);
  if (key === 'lulu' && pose.teaset) { const q = armPose(pr, 1, [62, -40], [70, 10]); return view !== 'side' ? keep(q, { armL: 26, bendL: -100 }) : q; }
  if (key === 'lulu' && pose.shoebox) return view === 'side' ? keep(pr, { armL: 34, bendL: 60 }) : keep(pr, { armL: 24, armR: 24, bendL: -96, bendR: -96 });
  if (pose.shovel && ['you', 'dad', 'mia'].includes(key)) return shovelPreset(D[key], pr, pose.shovel).p;
  return pr;
}
// named anchors in SCREEN space for a draw call's pose: anchor('dad', pose, 'mugRim' | 'forkTip'), anchor('chase', pose, 'rodTip' |
// 'rodHook'), anchor('you', pose, 'hoodPocket'), anchor('lulu', pose, 'shoebox') (the bed where Scatolino lies)
function anchor(key, pose = {}, name) {
  const p = presetPose(key, pose), view = viewOf(p);
  const dsg = D[key] || D.you, k = inv(dsg);
  if ((key === 'sneak' || key === 'brute') && (name === 'handL' || name === 'handR')) return toScreen(key, p, handAt(key === 'sneak' && pose.hood === false ? D.sneakNoHood : dsg, p, name === 'handL' ? -1 : 1));
  if (key === 'sneak' && name === 'carry') { if (!carryHold(p)) throw new Error('cast.anchor: sneak.carry needs a carry function in the pose'); const c = carrySpot(dsg, p); return toScreen(key, p, [c.x, c.y]); }
  if (key === 'sneak' && name === 'torch') return toScreen(key, p, TH.torchLens(torchOpts(dsg, { ...p, flashlight: p.flashlight ?? true }).o));
  if (key === 'brute' && name === 'sackMouth') { if (!sackMode(p)) throw new Error('cast.anchor: brute.sackMouth needs a sack'); return toScreen(key, p, sackMouthAt(dsg, p)); }
  if (key === 'you' && name === 'hoodPocket') return hoodPocket(pose);
  if (key === 'chase' && (name === 'rodTip' || name === 'rodHook')) return rodTipAt(pose, name === 'rodTip' ? 'tip' : 'hook');
  if (key === 'dad' && name === 'mugRim') { const sip = pose.mug === 'sip', h = handAt(dsg, p, handSide(p, 1), 250); return toScreen('dad', p, X.mugRim({ x: h[0] + (sip ? -14 : 0), y: h[1] - 50 * k, s: 0.66 * k })); }
  if (key === 'dad' && name === 'forkTip') return toScreen('dad', p, X.bbqForkTip(forkPlace(dsg, p, pose.bbqFork)));
  if (key === 'lulu' && name === 'shoebox') { const bx = view === 'side' ? -150 : turnOf(p) * 40; return toScreen('lulu', p, [bx + X.SHOEBOX.bed[0] * k * 0.92, -250 + X.SHOEBOX.bed[1] * k * 0.92]); }
  throw new Error(`cast.anchor: unknown anchor ${key}.${name}`);
}

// ================================================================= head tops (for floating labels, $/s counters, name tags)
// body units at s 1, size already applied, from the feet to the highest point of the head (hair / hat / pigtails), default options
// (measured with `node tools/concept.js measure` — re-measure after changing a design)
const HEAD_TOP = {
  you: 951, youHood: 1064, youHeadset: 1120, youTinyHat: 1216,
  lulu: 728, dad: 1140, dadHeadset: 1140, mia: 1024, chase: 1035, chaseNoCap: 1044, chasePizza: 1060, chaseWindow: 1029, chasePlumber: 1043,
  neighbor: 1038, anchor: 1158, deliveryGuy: 1143, deliveryGuy2: 1081, jogger: 1032, mailman: 1101, kid: 840, adult: 1080,
};
Object.assign(HEAD_TOP, { sneak: 893, sneakNoHood: 905, brute: 1323 });   // the thieves (measured: node tools/thieves_sheet.js measure)
function headTop(key, pose = {}) {
  const s = pose.s ?? 1;
  let top = HEAD_TOP[key] ?? 951;
  if (key === 'you' && pose.hood && pose.hood !== 'down') top = HEAD_TOP.youHood;
  if (key === 'you' && pose.tinyHat) top = Math.max(top, HEAD_TOP.youTinyHat);
  if (key === 'you' && pose.headset) top = HEAD_TOP.youHeadset;
  if (key === 'dad' && pose.headset) top = HEAD_TOP.dadHeadset;
  if (key === 'chase' && pose.disguise) top = HEAD_TOP['chase' + pose.disguise[0].toUpperCase() + pose.disguise.slice(1)] || top;
  else if (key === 'chase' && pose.capInHands) top = HEAD_TOP.chaseNoCap;
  if (key === 'deliveryGuy' && pose.i) top = HEAD_TOP.deliveryGuy2;
  if (key === 'sneak' && pose.hood === false) top = HEAD_TOP.sneakNoHood;
  if (key === 'kid' || key === 'adult') { const dd = (key === 'kid' ? kidDesign : adultDesign)(pose.i || 0); top = dd.dims.top * dd.dims.size; }
  const Z = key === 'kid' || key === 'adult' ? 1 : sizeOf(key);
  const bob = ((pose.bodyY || 0) + (pose.headY || 0)) * Z;
  const lift = (pose.lift || 0) + (key === 'chase' && pose.skateboard && pose.skateboard !== 'hold' ? SKATE_H * s : 0);
  return { x: pose.x || 0, y: (pose.y || 0) - lift - (top - bob) * s * (pose.sy ?? 1) };
}

module.exports = {
  D, draw, NAMES, kidDesign, adultDesign, kidSpec, adultSpec, handAt, handPos, toScreen, forearmAngle, armPose, presetPose, anchor, hoodPocket, rodTipAt,
  headTop, HEAD_TOP, withOver, withUnder, extras: X, looks: L8,
  sneakWalk, sneakPose, brutePose, thieves: TH,
};
