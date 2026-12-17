# SETS_HOUSE — the hero's family house (`scenes/sets_house.js`)

Contact sheet: `concept/sets_house.png` (`node tools/sheet_house.js`; `--only bedroom,kitchen` for some tiles, `--full DIR`
for full-size PNGs, `--noref` hides the stand-ins / anchor marks). The sheet draws the real hero (`kit.actor('you', …)`)
on every FLOOR line and seat, Lulu / Dad / Mia / Chase from `rig/cast.js` when it has them (look-alike r6 stand-ins until
then), brainrots as labelled boxes, the belt path as a dotted line, and prints elements + JS build ms + browser render ms
for every tile (the SET ALONE, all layers, no characters).

```js
const H = require('./sets_house');     // DEFS are loaded by main.js automatically (ids `sh*`)
```

A NEW family's house (nothing from earlier videos): YOUR **violet gamer bedroom** (lime chair rail, deep-violet wainscot,
oak floor, turquoise oval rug, orange bed with the lime COIN duvet, the BIG monitor the conveyor belt comes out of),
**Lulu's pastel room** (pink candy-stripe walls, lemon scallop border, mint wainscot, crayon Scatolinos, the tea-party
table, the shoe-box bed, the star night light), the **retro kitchen** (butter-cream daisy walls, tomato-red cabinets, sky
subway tiles, mint + cream checker floor, the MINT RETRO FRIDGE), the **upstairs hallway** (sage vine paper, white
wainscot, red runner, the stairs), the **front porch** (teal door 27) and **the house on the street** (butter-yellow
siding, white trim, plum roof, brick chimney + TV antenna). Flat colours, bold `#151515` outlines, simple shading.

## Two kinds of sets

**Room sets** — `bedroom, luluRoom, kitchen, hallway`. Fixed world for the 1920×1080 frame, padded to x −900…2820,
y −700…1800 (zoom-outs to ~0.55 and pans never show an edge). You apply the camera.

```js
const L = H.bedroom.layers(t, { time: 'night', coins: k });   // { bg, mid, front, coins, fg, light }
let o = view(cam, L.bg, 0.8) + view(cam, L.mid, 1);
o += view(cam, belt + brainrotsOnTheBelt, 1);                  // brkit belt: after mid, before the standing characters
o += view(cam, seated, 1);                                     // YOU in the chair: actor('you', t, H.seatPose(H.SPOTS.bedroom.chair, 1, {…}))
o += view(cam, L.front, 1);                                    // duvet, chair back, hot-tub wall, the keyboard-hole lip
o += view(cam, standing, 1);                                   // characters + brainrots on FLOOR.bedroom (990)
o += view(cam, L.coins, 1);                                    // the coin flood's FRONT band: they stand IN the coins
o += view(cam, L.fg, 1.2) + view(cam, L.light, 1);             // light LAST: night, glows, sirens tint the characters too
// H.bedroom(t, o) = all layers at k 1 (no characters)
```

| layer | what | parallax |
|---|---|---|
| `bg` | what is seen through the windows / the roof hole (sky, moon, the street) | 0.8 |
| `mid` | the room: walls, floor, furniture, props, the BACK part of the coin flood, the buried coin mountain | 1 |
| `front` | furniture FRONTS (bed duvet, the chair back, the kitchen table + cloth + meal, the tea table, the hot-tub wall, the shoe-box blanket, the front laser beams, the keyboard-hole lip) — after the seated, before the standing | 1 |
| `coins` | the FRONT band of the coin flood (`coins` > .15): draw AFTER the standing characters → knee-deep | 1 |
| `fg` | close occluders: `''` except `hallway` with `railFront: true` (the stair rail in front of a climber) | 1 (rail) |
| `light` | night darkness, moon / sun beams, lamp pools, screen glows, flicker, the siren, laser glow, flashes | 1 (draw LAST) |

**Camera sets** — `frontDoor(t, cam, o)`, `houseExterior(t, cam, o)` → svg; `.layers(t, cam, o)` → `{ bg, mid, fg, light }`
**already transformed** by `cam = { zoom, x, y, fx, fy, sx, sy }` (straight from `K.camKeys` / `K.shake`). Anchors carry
`k`: draw on them with `K.view(cam, svg, a.k)` between `L.mid` and `L.fg`; `H.toScreen(cam, a)` → `{ x, y, z, s }` = where
the anchor is on screen now (s = a.s × zoom). `String(L)` = all four layers.

```js
const L = H.houseExterior.layers(t, cam, { time: 'storm', dragonCoil: 1, roofHole: 1 });
let o = L.bg + K.view(cam, coilBackHalf, 1) + L.mid;          // the dragon's back arc behind the house
o += K.view(cam, belt + kids + coilFrontHalf, 1) + L.fg + L.light;
```

### Seated characters: `H.seatPose(spot, size, pose)`
Every seat anchor is `{ x, hip, s, turn?, rot?, view?, pose? }` = where the HIPS go. `H.seatPose(spot, size, extra)` returns
`{ x, y: hip + 306·s·size, s, …, ...spot.pose, ...extra }` — the feet for straight legs, so a big adult (Dad ~1.1) or Lulu
(~0.6) still lands on the cushion (`size` = the rig size factor from docs/CAST.md). Straight legs are hidden by the
furniture front; anchors with `pose: FROG` (legs bent 90°) are for sitting low (tea party, hot tub, bed edge).

### Options common to all sets
`time` picks the palette (every fill goes through `tone()`; colours written `'!#RRGGBB'` are emissive: screens, lit
windows, LEDs, lasers). **Gold coins are never darkened much at night** — the coins stay the stars of the colour script.
Values `0..1` animate (ease them yourself between word times). Screens take an svg centred on (0,0) of the screen box
**or** `fn(w, h)`. `t` only drives idle motion (curtains, LEDs, flicker, siren, bubbles, steam, smoke, birds, coin glints).
`coins` 0..1 on every set: 0….2 scattered coins + little stacks, from .15 a coin sea rising to `coinsDepth` (default 96 px =
knee-deep for a s .5 character on the FLOOR line; 150 ≈ waist-deep for gags).

---

## 1. `bedroom(t, o)` — YOUR gamer room (THE main set: SC02, SC03, SC04, SC06, SC08–SC10, SC12)

Violet walls with a white pixel-plus pattern over a deep-violet board wainscot (lime chair rail), RGB LED strip under the
crown moulding, oak plank floor, the **turquoise oval rug**. Off-frame LEFT (x −350…−100, pan `x −320`): the door (KEEP
OUT! · BASE sign, a box-cat sticker) + light switch. In frame, left → right: the **orange bed** (lime coin duvet, box-cat
plush, pillow) under the **BRAINROT BASE** poster, the GG pennant, the LUCKY HOUR x1000 poster, a string of party lights,
the orange hanging lamp; the **charcoal desk** (turquoise LED edge) with the **BIG MONITOR** (default: the Brainrot Base
title screen, `H.brainrotTitle`), speakers, RGB keyboard, the red digital **desk clock**, notebooks, mouse; the **figurine
shelf** above the monitor (box-cat, pancake penguin, sock, toaster tiger, bulb snail, fridge, noodle, trophy); the RGB PC
tower + the **wall socket / power strip** (SC12 unplug); the turquoise **gaming chair**; the cream **DRESSER** with the
**SOCKS** drawer, a pink piggy bank, a lava lamp, the RARITIES poster above; the big **double-hung WINDOW** (turquoise star
curtains; the house across the street, a street lamp, a branch, the moon). The backpack leans by the bed foot.

**Options**
- `time 'evening'|'night'|'morning'|'day'` (default **evening**: warm, lamp + party lights on; night: moonbeam, LED strip,
  screen glow, readable blue; morning: sunbeam + dust motes).
- **`screen`** svg|fn(w 460, h 258) — the monitor (clipped). `monitor: false|'off'` (dark screen; default on unless `empty`
  or `plug: false`). `tvScreen` for the luxury TV (default the title screen).
- **`glow`** 0..1 (screen light on YOU in the chair + the desk/floor; default 1 at night) or `[{x, y, r, k, col}]` custom
  pools; `glowCol 'blue'|'cyan'|'pink'|'red'|'gold'|'green'|'purple'|'white'|'rainbow'`.
- **`flicker`** 0..1 — midnight: each 1/13 s the lights cut (dark sheet, LEDs dim, lamp off) and the monitor flashes a
  random rainbow colour. **`alert`** 0..1 — SC08 red pulse (red wash + red monitor tint + red glow).
- **`coins`** 0..1 (+ `coinsDepth`) — the flood; the front band is `layers.coins`; its top edge = `H.SPOTS.bedroom.coinLine(k)`
  (894 at 1). Standing elsewhere? `H.coinWade(x, y, s, k)` = a little mound to draw in front of their legs.
- **`luxury`** 0..1 (or `{ tv, throne, tub }` each 0..1): the **giant TV** pops in over the bed wall (.0–.3), the gold
  **THRONE** replaces the chair (.33–.62), the **HOT TUB** squeezes in front of the bed (.66–.96, bubbles, steam, a rubber
  duck, a pink towel). With the tub the bed front moves to `mid`; the tub sitter goes before `front`.
- **`defense`** 0..1 (or `{ cans, lock, siren, lasers }`): energy-drink cans on the desk + a can pyramid (0–.25), chains + a
  **giant padlock** on the sock dresser (.25–.5), the **siren** on the dresser (.5–.75), **laser emitters + a beam grid
  across the window** + a ceiling security camera (.75–1). **`alarm`** 0..1 — the siren spins: red beams sweep the room.
- **`buried`** 0..1 — the **mountain of coins** over the desk (peak ~y 130 at 1, the monitor's right part still peeks out);
  the chair is hidden unless `chair` is given. **`dig`** 0..1 — the cave opens at the keyboard: the RGB keyboard shows
  inside, a coin lip (in `front`) lets a tiny brainrot pop out on `SPOTS.bedroom.keyboard`.
- **`empty`** — SC10 end: tidy (no mess / backpack / plush / coins), monitor dark, chair pushed in, a touch desaturated.
- **`roofHole`** 0..1 — the dragon broke the ceiling: a jagged hole down to y ~300 (plaster rim, the roof's shingle layer, a
  broken rafter, dangling laths, falling shingles, debris on the floor, the lamp swinging), the **storm sky** (purple
  clouds, stars) in `bg`; `storm: true` gives the window the storm sky too.
- `drawer` 0..1 (the SOCKS drawer slides out: a nest of colourful socks, one dangling) · **`win`** 0..1 (the lower sash
  slides up: the belt / Chase go through) · `door` 0..1 (the hallway glimpse; Lulu in the doorway) · **`plug`** (false =
  unplugged: the plug lies on the floor, PC + monitor off) · `chair 'back'|'front'|'aside'|false` · `backpack` (false when
  the fridge-rex ate it) · `lamp` 0..1 · `led` · `clock 'HH:MM'` (default 19:42 evening, 23:59 night, 7:15 morning) ·
  `mess` 0..1 (default .45) · `curtains` 0..1.

| anchor (`H.SPOTS.bedroom`) | value | notes |
|---|---|---|
| `FLOOR.bedroom` / `.stand` | 990 (s .5) | the rug centre {1000, 948} |
| **`.monitor`** | {cx 970, cy 350, w 460, h 258, x0 740, y0 221, x1 1200, y1 479, mouth {1000, 430, w 210}} | the screen; the belt comes out of `mouth` |
| **`.beltPath`** | {1000,430,w210} → {1050,586,w220} → {1196,622,w220} → {1250,838,w210} → {1470,848,w200} → {1660,742,w182} → {1745,612,w168} → {1768,470,w120,k .8} | screen → desk → down to the floor → in front of the dresser → up the ramp → window sill → out. `w` = suggested total width; brkit's belt adds ~28 px of rails, see docs/BRKIT.md (width ≈ 0.55–0.6·w reads best). Draw after `mid`, open the window (`win: 1`) |
| **`.keyboard`** | {x 970, y 582, s .5} | buried + dig: the brainrot pops out here (between mid and front) |
| `.chair` | {x 880, hip 770, s .5, view 'back', pose legs tucked} | YOU at the PC; the chair back (front layer) hides the body, the head shows |
| `.chairFront` / `.chairAside` | {880 / 470, hip 770, s .5, FROG} | chair 'front' (Dad in SC12) / 'aside' (pushed away from the belt) |
| `.head` | {880, 560} | YOUR head in the chair (glow target) |
| `.bed` | {x0 20, x1 650, top 688, floor 902, pillow {206, 652}, sit {420, hip 700, s .5}, edge {540, hip 716, s .5, FROG}, sleepers [{250,690},{420,692},{560,690}] s .5} | sit = under the duvet (before front); edge = draw AFTER front; sleepers = brainrots asleep ON the bed (before front) |
| `.hotTub` / `.tub` | {x 350, hip 1000, s .5, FROG} / {x 350, y 1084, s .95, rim 928} | YOU in the hot tub (luxury) |
| `.tv` | {cx 330, cy 300, w 560, h 315} | the giant TV screen (`tvScreen`) |
| **`.window`** | {x0 1600, y0 150, x1 1890, y1 600, sill {1745, 600}, climb {1745, 604, s .5}} | Chase climbs in at `climb` (win 1) |
| `.outside` | {x 1745, y 400, s .6, k .8} | the dragon's eye / Chase's fishing rod OUTSIDE: draw between bg and mid at k .8 |
| `.sockDrawer` | {x 1435, y 611, inside {1435, 596}} | the sock brainrot nests at `inside` (drawer 1) |
| `.plug` | {x 724, y 740, floor {654, 862}} | the wall socket left under the desk (plug false → the plug lies at `floor`); the PC tower is under the desk's right end (x 1150) |
| `.clock` {772, 564} · `.backpack` {600, 872} · `.piggy` {1374, 548} · `.lamp` {520, 170} · `.siren` {1445, 496} · `.padlock` {1435, 786} · `.lasers` {x0 1594, x1 1896, y0 190, y1 560} | | |
| `.roofHole` | {x 780, y 120, sky {780, −200}} | the dragon squeezing through / looking down |
| `.door` | {x0 −350, x1 −100, top 236, stand {−225, 790, s .46}, exit {−225, 990, s .5}} | Lulu in the doorway (cam x −320) |
| `.shelf` {x0 704, x1 1236, y 150} · `.posterA` {300, 292, 250×330} · `.posterB` {1435, 318} · `.desk` {x0 650, x1 1280, top 600} · `.dresser` {x0 1310, x1 1560, top 556} · `.rug` | | |

**Camera tips:** wide `{zoom 1}`; the cosy evening two-shot / over the shoulder `{zoom 1.8, x 10, y −110}`; the monitor
fills the frame `{zoom 4, x 10, y −190}` (Lucky Hour, REBIRTH?, the game); the belt pushing out of the screen `{zoom 2.2, x
80, y −60}`; the window + belt leaving `{zoom 2, x 760, y −120}` (Chase climbing in, the dragon's eye); the sock drawer
`{zoom 3, x 475, y 60}`; the desk clock 23:59 `{zoom 5, x −188, y 24}`; the keyboard hole `{zoom 3, x 10, y 42}`; the plug
`{zoom 3, x −236, y 200}`; Lulu in the doorway `{x −320}`; the roof hole `{zoom .8, y −120}` (or tilt up `y −300`). Night
shots: keep `glow` on so YOU read in the dark; SC03: `flicker` 1 for ~1 s then `win` 0 → 1 while the belt comes out.

## 2. `luluRoom(t, o)` — the little sister's room (SC02, SC04, SC07, SC08, SC11)

Pink candy-stripe wallpaper with a lemon scallop border, mint wainscot, honey floor, the **scalloped lemon rug**. LEFT: the
lavender door with **L U L U** bubble letters + stars (the hero stands in it in SC11). The window with pink heart curtains
(the garden, a fruit tree; rain drops when sad). CENTRE: the **crayon wall** — SCATOLINO, MY FAMLY, a rainbow, SCATO 4
EVER, TEA TIME, our house — over a shelf of plushies; the **tea-party table** on the rug (pink-dotted white cloth) with
cushions behind it (Lulu's pink one, the guest's blue one, Scatolino's stack of three). RIGHT: the **shoe-box bed** — the
cast's own prop `X.shoeboxBed` from rig/extras.js (pink SHOES box, the lid as a heart headboard, a white pillow, the blue
dotted dish-towel blanket), so it matches the box Lulu carries and bcreat's sleeping Scatolino —, the **star night light** in
the socket, Lulu's white cloud-headboard bed (lilac heart duvet, ruffle, bunny, heart pillow) under a **canopy** (gold
crown, pink tulle drapes with bows).

**Options:** `time 'day'|'evening'|'night'|'morning'` (default day) · **`tea`** (the cast's `X.teaSet` tray on the table:
teapot, cups, cookies; without it: paper + crayons) · **`empty`** (sad: the shoe box is empty — the towel lies flat —, the
room desaturated, rain on the window) · `rain` (override) · **`wiggle`** 0..1 (SC11: `occupied` — two cardboard ears peep
out from under the towel and wiggle with t) · `shoebox: false` (Lulu carries it: `X.shoeboxBed({ x, y, s })` in her hands) ·
`door` 0..1 (the hallway glimpse) · `nightLight` 0..1 (default on evening / night) · `lamp` 0..1.

| anchor (`H.SPOTS.luluRoom`) | value | notes |
|---|---|---|
| `FLOOR.luluRoom` | 990 (s .5) | |
| **`.tea`** | {x 840, y 812, top 786, x0 604, x1 1076} | the table top |
| `.tea.lulu` / `.tea.guest` | {665 / 850, hip 846 / 842, s .5, FROG} | behind the table (before front): `H.seatPose(spot, luluSize)`; YOU in the tiny hat = guest |
| `.tea.scatolino` | {x 1022, y 774} | bottom-centre on the cushion stack (before front) |
| `.tea.cups` / `.teapot` | [{730, 816}, {950, 816}] / {840, 762} | |
| **`.shoebox`** | {x 1160, y 912, s .62, sleep {1160, 882, s .62}, x0 1086, x1 1234, top 819} | `X.shoeboxBed` at s .62; the sleeper (`BR.scatolino({ pose: 'sleep', bed: false })`) goes between mid and front at `sleep` — the towel covers it |
| `.bed` | {x0 1290, x1 1890, top 690, floor 905, sit {1450, hip 704, s .5}, edge {1400, hip 716, FROG}} | SC08: Lulu sits holding the empty box |
| `.door` | {x0 40, x1 290, top 236, stand {165, 790, s .46}, enter {225, 990, s .5}} | YOU in the doorway (SC11) |
| `.nightLight` {1240, 728} · `.drawings` {x0 760, x1 1250, y0 160, y1 470, scato {830, 236}} · `.window` {380, 170, 700, 500} · `.rug` | | |

**Camera tips:** wide `{zoom 1}`; the tea party `{zoom 1.7, x −80, y 40}`; the shoe box `{zoom 3.2, x 200, y 330}` (the
empty bed, the wiggle, the ears); Lulu on her bed `{zoom 1.8, x 520, y −20}`; the crayon wall `{zoom 2.2, x 50, y −230}`;
the doorway two-shot `{zoom 1.3, x −380}`. SC08 "a little girl holding an empty box" from OUTSIDE: draw `luluRoom` (night,
empty) + `H.windowFrame(t, { which: 'lulu', cx, cy, w, h })` on top (see Props).

## 3. `kitchen(t, o)` — the retro family kitchen (SC02 dinner, SC04 the fridge, SC11)

Butter-cream walls with white daisies, tomato-red cabinets (cream knobs), sky-blue subway tiles, a cream counter, a mint +
cream checker floor. LEFT: the **arch to the hallway** (the stairs + rail glimpse). The counter run: the mint toaster, a
fruit bowl, the **sink** under the window (yellow gingham valance, a potted herb; the back garden), a knife block, the
cream **stove** (oven glows in the evening) + the red kettle. CENTRE: the **family table** — blue gingham cloth = `front`
— with 3 yellow chairs (Dad, YOU, Lulu's pink booster), the red pendant lamp, the **cat wall clock**, a calendar. RIGHT:
the **MINT RETRO FRIDGE** "COOLMAX" (Lulu's crayon Scatolino, the WORLD'S OKAYEST DAD magnet, the shopping LIST, a photo,
star + heart magnets). Off-frame right (pan `x 600`): the teal back door + the pantry shelf.

**Options:** `time 'morning'|'evening'|'day'|'night'` (default morning) · **`fridge 'normal'|'eaten'|'teethMarks'`** —
'eaten' (SC04): the fridge is gone — a cleaner patch on the wall with a dashed outline, a dust ring, the plug dangling
from the socket, Lulu's drawing + a magnet + crumbs on the floor; 'teethMarks' (SC11): back, with a scalloped BITE out of
its top-right corner + dents down the side · **`fridgeOpen`** 0..1 (the door swings open on the right hinge: shelves,
milk, a cake, eggs, a watermelon, a chicken, jars…, a cool glow) · **`food`** 0..1 (how much is inside — 0 = empty
shelves) · **`meal 'breakfast'|'dinner'|false`** (default: dinner in the evening = spaghetti + meatballs, salad, bread,
water; else breakfast = cereal bowls, milk, O-RINGS, OJ, toast, Dad's #1 DAD mug) · `coins` 0..1 · `lamp` 0..1 (default
on evening / night) · `chairs`.

| anchor (`H.SPOTS.kitchen`) | value | notes |
|---|---|---|
| `FLOOR.kitchen` | 990 (s .5) | |
| **`.seats`** | dad {790, hip 712} · you {1012, hip 712} · lulu {1232, hip 660 (booster)} — all s .48 | `H.seatPose(spot, size)`; draw before front |
| `.overShoulder` | {x 1140, y 884, s .5} | Dad standing behind YOUR chair peeking at the screen — draw him BEFORE the seated YOU (and before front) |
| `.table` / `.plates` | {x0 640, x1 1380, top 700, hem 884} / dad {796, 692} · you {1006, 692} · lulu {1232, 692} | |
| **`.fridge`** | {x0 1500, x1 1770, top 150, floor 790, cx 1635, inside {1635, 570}, handle {1738, 450}} | Dad puts the milk into the fridge-rex next to it |
| `.rex` | {x 1330, y 990, s .5} | the fridge-rex standing next to the fridge |
| `.counter` {x0 330, x1 1080, top 556, stand {700, 800, s .46}} · `.kettle` {940, 550} · `.toaster` {410, 550} · `.arch` {x0 40, x1 290, top 230, enter {165, 800, s .46}} · `.window` · `.lamp` {1010, 190} · `.clock` {1240, 220} · `.backDoor` | | |

**Camera tips:** wide `{zoom 1}`; dinner three-shot `{zoom 1.5, x 50, y −60}`; Dad over YOUR shoulder `{zoom 2.2, x 100,
y −120}`; the fridge `{zoom 1.8, x 670, y −70}`; the bite marks `{zoom 3.2, x 760, y −290}`; the empty fridge spot + Dad's
shrug `{zoom 1.5, x 500}`; the arch (someone coming from the hallway) `{zoom 1.6, x −640}`.

## 4. `hallway(t, o)` — upstairs (SC04 avalanche, SC06 the laser grid, SC07, SC09)

Sage vine wallpaper over a white panelled wainscot, honey floor with a long red zigzag **runner**. LEFT: the **stairs going
down** (the landing ends at x 420; steps descend to the lower left; white balusters, walnut handrail, the newel post).
**YOUR door** (KEEP OUT! · BASE sign, a box-cat sticker; at night the screen glow leaks under it), family photos + a small
shelf, the **bathroom door** (blue, rubber-duck BATH sign) with the **laser grid** (3 wall emitters each side + two floor
posts), the end window with orange curtains + a radiator, ceiling lights. Off-frame right (pan `x 700`): Lulu's door.

**Options:** `time 'night'|'morning'|'day'|'evening'` (default night) · **`lasers`** 0..1 (the beams shoot out from the
emitters; back beams in `mid`, the diagonals to the floor posts in `front` → whoever stands at `laserStuck` is caught
INSIDE the web) · **`alarm`** 0..1 (red flashing) · **`heroDoor`** 0..1 (opens YOUR door: the violet bedroom glimpse,
blue screen light) · **`doorCoins`** 0..1 (a solid WALL of coins fills the doorway from the floor up — the moment before
the avalanche; implies the door open) · **`coins`** 0..1 (the flood after it) · `bathDoor` 0..1 (tiles + the toilet) ·
`railFront` (copies the stair rail into `fg` for someone climbing the stairs) · `lamp` 0..1.

| anchor (`H.SPOTS.hallway`) | value | notes |
|---|---|---|
| `FLOOR.hallway` | 990 (s .5) | |
| **`.heroDoor`** | {x0 560, x1 800, top 250, base 770, cx 680, mouth {680, 690}, stand {680, 790, s .46}, front {740, 990, s .5}} | the coin avalanche bursts out of `mouth` (brkit coinFountain, docs/BRKIT.md) |
| **`.laserStuck`** | {x 1370, y 975, s .5} | Dad in pyjamas caught in the grid: draw between mid and front |
| `.lasers` | {x0 1196, x1 1544, ys [330, 470, 610], posts [{1150, 970}, {1590, 970}]} | |
| `.bathDoor` | {x0 1250, x1 1490, top 250, cx 1370, stand {1370, 790, s .46}} | |
| `.stairs` | {top {480, 990, s .5}, x 420, step(i) → {x 385 − 70i, y 770 + 46i, s .46}} | climbing up: walk the steps; `railFront: true` |
| `.luluDoor` {x0 1980, x1 2220, stand {2100, 790, s .46}} · `.window` {1610, 190, 1830, 510} · `.photos` {990, 360} · `.runner` {y0 820, y1 950} | | |

**Camera tips:** wide `{zoom 1}`; Dad in the grid `{zoom 1.9, x 410, y 0}` (with `alarm` 1); YOUR door + the coin wall
`{zoom 1.6, x −280, y −20}` then pull back to `{zoom .9}` as the avalanche hits; the stairs `{zoom 1.4, x −500, y 120}`.

## 5. `frontDoor(t, cam, o)` — the porch close (camera set: SC06 heists, SC04 deliveries, SC09 the knock)

The **teal door 27** (round window, brass handle + mail slot, a HOME sign with a heart) under the porch (white fascia at the
top, plum shingles above), butter-yellow siding, two windows with **teal shutters** + pink flower boxes, the brass lantern,
the doorbell, the house number, a bench with a pink cushion, potted plants, yellow rain boots, the **WELCOME-ISH** mat,
grey-blue porch boards, three white steps down to the path, bushes, white posts at x 110 / 1640. The clean wall ABOVE the
door is kept free for the game's **lock timer**. Right of the porch (k .78): the yard, the sidewalk, the street with the
delivery-truck spots, the neighbours.

**Options:** `time 'day'|'evening'|'night'|'morning'` (default day) · **`door`** 0..1 (opens inward: the warm hallway with
the stair rail) · **`wet`** (wet boards, puddles, rain drips, a grey sky — SC09) · **`trucks`** 0..3 (MEGA MART / TV WORLD
/ SPA KING HOT TUBS box trucks parked at the curb, k .78) · `coins` 0..1 (the porch floods; `coinsDepth` default 70) ·
`porchLight` (default on evening / night) · **`lockGlow`** 0..1 + `lockCol 'green'|'red'` (a soft glow behind the lock
sign).

| anchor (`H.SPOTS.frontDoor`, k 1 unless noted) | value | notes |
|---|---|---|
| `FLOOR.frontDoor` / `.stand` | 905 (s .5) | the porch boards (y 856…944) |
| **`.lock`** | {x 890, y 150, w 360, h 170} | brkit `B.lockTimer({ x: 890, y: 150, s: 0.84 })` inside the camera |
| `.door` | {x0 770, x1 1010, top 250, base 856, cx 890, knock {830, 816}} | Chase at the door: stand at x ~600 or ~1180 |
| **`.mat`** | {x 890, y 884, s .5, cam {zoom 2.6, x −70, y 260}} | wet Scatolino knocks here (bottom-centre on the mat); `cam` = the low close-up |
| `.bell` {1090, 610} · `.lantern` {1110, 430} · `.number` {678, 250} · `.windows` left {400, 515} right {1380, 515} · `.bench` {420, 876, sit {420, hip 792, s .5}} · `.steps` {890, 984} | | |
| `.trucks` | [{2000, 900}, {2560, 900}, {3120, 900}] s .62, **k .78** | movers walk the sidewalk at k .78 (s ~.4, y ~880) |
| `.cams` | door {zoom 1} · lock {zoom 1.6, x −70, y −250} · mat {zoom 2.6, x −70, y 260} · street {x 700} · wide {zoom .75, x 150, y −60} | |

**Camera tips:** the lock countdown `cams.lock` → `cams.door` when the bell rings; the window-cleaner / plumber gags
`cams.door` with `door` 0 → .8; SC09 the knock: `cams.mat` (`time: 'night', wet: true`), the door opens above the box.

## 6. `houseExterior(t, cam, o)` — the house on the street (camera set: SC01 / SC08 roof, establishing shots, SC04)

**The house** big at x 960 (s .72, lawn line 790): butter-yellow siding, white trim, the **plum roof** (side gable +
YOUR front gable on the right with a round attic vent), the **brick chimney** (left, smoke) and the **TV antenna** on the
ridge — YOU stand on the ridge between them; **YOUR double window** upper right (teal flower box; the belt comes out of
it), **Lulu's window** upper left (pink curtains, a star sticker), a round bathroom window, the porch with the teal door +
lantern, the living-room window with teal shutters. The lawn with a round fruit tree, the 27 mailbox, the stepping-stone
path, the hedge; the sidewalk (stand 930) + the road; neighbours left / right (k 1); back roofs + trees (k .5); the far
**town skyline** (k .2: blocks with lit windows, a domed hall, a water tower, the power plant); sky (k 0), moon / sun
(k .03), clouds (k .06), birds (k .7, by day); flower bushes peeking at the bottom (fg, k 1.25).

**Options:** `time 'night'|'day'|'evening'|'morning'|'storm'` (default night; storm = the SC08 purple storm night) ·
**`heroWindow 'off'|'lit'|'screen'|'rainbow'|'red'`** (default: night 'screen' = flickering blue, storm 'red', evening
'lit') · `luluWindow 'off'|'lit'|'night'` (pink night light) · **`coins`** 0..1 (heaps grow on the lawn, then a RIVER of
gold fills the street and climbs to the sidewalk, flowing glints) · **`roofHole`** 0..1 (a jagged hole in the roof with
broken rafters + a glow from inside) · **`dragonCoil`** 0..1 (room + stress for the dragon: the near neighbours slide away
and fade, the house creaks and shakes, shingles pop off; coil the dragon on `SPOTS.houseExterior.coil`) · `belt` (opens
YOUR window; draw the belt on `beltPath`) · `trucks` 0..3 (at the curb, k 1) · `alert` (storm: red pulse) · `stars`,
`smoke`, `birds`.

| anchor (`H.SPOTS.houseExterior`, all k 1) | value | notes |
|---|---|---|
| `FLOOR.houseExterior` / `.stand` | 930 — kids **s .22** on the sidewalk (Mia's bike) | lawn {y0 800, y1 860, s .19}; porch / door s .17 |
| **`.roof`** | {x 902, y 221, s .18} | YOU in pyjamas on the ridge (feet on the ridge line) |
| `.roofSit` | {x 1046, y 322, s .18, rot −14} | sitting on the slope next to YOUR gable |
| **`.heroWindow`** | {x 1133, y 484, sill {1133, 545}, w 130, h 122} | push-in target; the belt leaves from `sill` |
| **`.beltPath`** | {1133,545,w110} → {1236,640,w116} → {1330,800,w124} → {1470,920,w132} → {1640,1010,w140} → {2600,1030} → {3600,1030} | window → down the lawn → across the sidewalk → along the street to the right |
| `.luluWindow` | {x 766, y 488, w 101, h 108} | |
| **`.coil`** | {cx 960, cy 470, rx 640, ry 380} | the dragon's coil: upper arc between L.bg and L.mid, lower arc after L.mid |
| `.door` {845, 773, s .17} · `.porch` {758, 773} · `.mailbox` {600, 876} · `.house` {x 960, base 790, s .72, ridge 221} · `.trucks` [{1560,1060},{2080,1060},{2600,1060}] s .62 | | |
| `.cams` | establish {zoom 1} · wide {zoom .6} · window {zoom 3, x 173, y −56} · **roof {zoom 3.2, x −58, y −425}** · lulu {zoom 3, x −194, y −52} · street {zoom .8, x 700, y 60} | |

**Camera tips:** the cold open / SC08 roof: `cams.roof` (the skyline + moon behind YOU; the town at k .2 moves a little
with pans), pull back to `cams.establish` for "technically… my fault". For a CLOSE roof-over-the-town shot (YOU at s .5 on
the ridge, the whole town below) use btown's `ST.skyline` (`SPOTS.skyline.roof`, docs/SETS_TOWN.md) — same plum roof,
chimney + antenna; the far #27 facade on the street is `SPOTS.street.heroHouse` there; the belt leaving the window `cams.window` with
`heroWindow: 'rainbow'`; SC04 deliveries `{zoom .85, x 300}` with `trucks: 3, time: 'day'`; SC08 the coil `{zoom .7, y −40}`
with `time: 'storm', roofHole: 1, dragonCoil: 1, coins: 1`.

---

## Props + helpers (exported)

Screens & decor: `brainrotTitle(w, h, t, {lucky, dark})` (the Brainrot Base title screen for any screen box — logo, belt
with mystery boxes, coins, PRESS START / LUCKY HOUR) · `poster(kind, x, y, w, h, tn, {rot, col, text})` (`'base'|'rarity'|
'lucky'|'secret'|'gg'`) · `figurine(kind, x, y, s, tn)` (`'box'|'pancake'|'sock'|'bulb'|'fridge'|'noodle'|'tiger'|'trophy'`)
· `crayonSheet(kind, x, y, w, h, rot, tn)` (`'scato'|'family'|'rainbow'|'tea'|'heart'|'house'`). The set's own
`shoeBoxBed` / `teaSet` remain as fallbacks; Lulu's room uses the cast's `X.shoeboxBed` / `X.teaSet` (rig/extras.js).
Furniture: `gamingChair(part, x, y, s, tn)` / `throneChair(part, …)` (`part 'back'|'front'|'base'`) · `hotTub(x, y, s, tn,
{t, duck})` → {back, front} · `giantTV(x, y, w, h, tn, screen)` · `retroFridge(F, tn, {open, food, bite})` · `doorPanel(x0,
x1, top, base, tn, {col, knob, sign})`.
Gags: `padlock(x, y, s, tn, {open})` · `chain(ax, ay, bx, by, tn, sag)` · `siren(x, y, s, tn, on, t)` · `energyCan(x, y, s,
tn, {col, crushed, rot})` · `piggyBank(x, y, s, tn)` · `shoeBoxBed(x, y, s, tn, {empty, wiggle, t})` → {back, front} ·
`teaSet(x, y, s, tn, {t})` · `nightLight(x, y, s, tn, on)`.
Exterior: `heroHouse(x, y, s, tn, {t, night, dark, heroWin, luluWin, living, porch, roofHole, smoke, stress, open})` ·
`nbHouse(x, y, i, tn, {lit, night})` · `deliveryTruck(x, y, s, tn, {label, sub, col, cab, lights, flip, open})` ·
`skyline(x0, x1, base, tn, lit)` · `roundTree(x, y, s, tn, {col, hi, dark, sway, fruit})` · `streetLamp(x, y, tn, on, s)` ·
`shCloud(x, y, s, tn, col, shade)` · `shBird(x, y, s, tn, {flap, flip})`.
**`windowFrame(t, {which 'lulu'|'hero', time, cx, cy, w, h, rain})`** — a full-frame overlay: the house wall (siding) seen
from OUTSIDE with a big window opening; draw it over any room set for "through the window" shots (SC08 Lulu with the
empty box; Chase's fishing rod from outside YOUR window with `which: 'hero'`).
Coins: `coinFloor(k, {base, floor, x0, x1, depth, t, tn, seed})` → {back, front, line} · `coinWade(x, y, s, k, tn)` ·
`coinHeap(x, y, w, h, tn, {seed})` · `coinMountain(x0, x1, base, px, py, {tn, t, hole})`. Golds match brkit (body
#FFC93C, ring #E09A00, rim #B97A0E, heap base #D9900F).
Helpers: `toScreen(cam, a)`, `camTf(cam, k)`, `vis(cam, k)`, `mix(a, b, k)`, `tone({morn, eve, night, storm, dim, sad})`
(`tn.c(col)`, `'!#hex'` = emissive), `frameIn(svg, w, h)`, `glow(x, y, r, id, op)` (small radial glows `shGlow{Warm, Blue,
Cyan, Pink, Red, Gold, Green, Purple, Moon, White}` or the short names), `pool()`, `darkRing()`, `seatPose`, `makeSet`,
`layersOf`. Props default to the plain day tone when `tn` is omitted.

## Scales at a glance

| set | stand line | scales |
|---|---|---|
| bedroom | 990 (s .5) | chair / bed / hot tub .5 · doorway .46 · brainrots: Scatolino ~.12× the hero, giants up to the ceiling |
| luluRoom | 990 (s .5) | tea seats .5 (FROG) · doorway .46 · the shoe-box sleeper ~60–80 px tall |
| kitchen | 990 (s .5) | seats .48 · counter / arch .46 · the fridge-rex next to the fridge on 990 |
| hallway | 990 (s .5) | doorways .46 · stairs .46 |
| frontDoor | 905 (s .5) | trucks .62 at k .78, movers ~.4 |
| houseExterior | 930 (s .22) | lawn .19 · porch .17 · roof .18 · trucks .62 |

## Performance

No filters, masks or blend modes (one clip-path for the monitor, one for the roof hole); textures are `<pattern>`s in
DEFS (pixel plus, coin duvet, star curtains, candy stripes, small hearts, gingham, sky tiles, checker, daisies, vines,
runner, siding, shingles, bricks, lawn, road, porch boards, the coin sea / far sea / coin wall); light pools are small
radial gradients or stacked ellipses; the camera sets cull repeated elements to the visible range. Measured with
`tools/sheet_house.js` (set alone, all layers, JS build + browser render at 1920×1080 minus an empty-frame baseline,
median of 5; shared machine, ±15 ms):

| set | elements | build + render |
|---|---|---|
| bedroom (evening / night / flicker / coins 1 / luxury / defense + alarm / buried + dig + roofHole) | 415–570 | 36–70 ms |
| luluRoom (day tea / night empty / morning wiggle) | 270–290 | 36–48 ms |
| kitchen (evening dinner / fridgeOpen / eaten / teethMarks / night coins) | 230–240 | 34–42 ms |
| hallway (night lasers + alarm / morning avalanche) | 190–200 | 35–48 ms |
| frontDoor (day / night wet mat cam / trucks / coins) | 145–180 | 21–35 ms |
| houseExterior (night / storm + coil + coins + roofHole, any zoom .6…3.2) | 320–330 | 34–49 ms |

The quad / camera-tip tiles on the sheet are 4 sets in one frame (55–80 ms), not one set. A 2400-run fuzz over random
option mixes, times and cameras produced no throw and no NaN; the worst JS build was 9 ms.
