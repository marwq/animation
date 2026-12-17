# Town + school sets — `scenes/sets_town.js`

**BRIGHTVALE.** A cosy pastel suburb (clapboard houses, puffy round trees, white picket fences, teal shepherd's-crook
lamps, wooden power poles), a warm-brick downtown with the mint-domed **CITY HALL**, the **POWER PLANT**, and
**BRIGHTVALE MIDDLE SCHOOL** (the Comets: teal + tangerine lockers, coral stripe, terrazzo floor, comet logo). Night
versions are deep indigo with amber windows, lamp pools and a big moon. Contact sheet: `concept/sets_town.png`
(`node tools/sheet_town.js`; the hero stands at the recommended `s` on the stand lines; `--only key1,key2`, `--full DIR`
for full-size tiles, `--noref` hides the hero; it prints per-tile ms).

```js
const ST = require('./sets_town');          // DEFS are loaded by main.js automatically (ids prefixed `stn`)
const { FLOOR, SPOTS } = ST;
```

## Conventions

- Every set is drawn in **world space** for the 1920×1080 frame (camera at rest = the frame), padded far past the edges
  (pans of several thousand px on the long sets, zoom-outs to ~.5). `t` only drives idle motion (clouds, flags, crowd
  bob/walk, fountain, smoke, river flow, blinking bulbs, keychains swinging). **Pass a constant `t` to freeze it.**
- **Camera sets** (`street`, `townSquare`, `skyline`, `schoolHall`) take the camera: `set(t, cam, o)` → svg;
  `set.layers(t, cam, o)` → layers **already transformed** (parallax inside; `String(layers)` = the whole picture);
  `set.compose(t, cam, o, slots)` slots **world-space (k 1)** svg into the depth order. `slots` = `{ back, after }`
  (street: `{ yard, back, road, after }`); a plain string = `back`. Draw your own world extras with `K.view(cam, svg, 1)`.
- **Room sets** (`cafeteria`, `chaseHouse`, `newsStudio`): `set(t, o, cam?)`; `set.layers(t, o)` →
  `{ bg, mid, frontRows, front, fg, light }`; `set.compose(t, o, between, after, cam)`: `between` = svg or an array, one
  per front row (drawn just **before** `frontRows[i]`), `after` = FLOOR-line people. With `cam`, bg goes at parallax .6.
- `FLOOR[set]` = feet y of the main stand line; `SPOTS[set]` = anchors `{x, y, s}` (world, k 1 unless a `k` is given —
  then draw with `K.view(cam, svg, k)`); `scaleAt(y)` where depth matters; `SPOTS[set].cams` = framings `{x, y, zoom}`
  for `K.camKeys` / `K.view`.
- Helpers: `camAt(x, y, zoom, sx = 960, sy = 540)` → cam putting world (x, y) at screen (sx, sy); `toScreen(cam, x, y, k)`
  → `[sx, sy, zoom]` (put HUD/cards over world anchors); `viewRect(cam, k, pad)`; `camTf(cam, k)` (= `K.E.camTf`).
- **Time of day** (outdoor sets): `time: 'day' | 'evening' | 'night'` — every flat colour goes through `painter(time)`
  (evening = warm, night = indigo), outlines stay `#151515`; lit windows/lamps are drawn un-tinted so they pop.
- **Light patterns (the snail gag):** `lamps` / `windows` / `lights` accept a number **or** a function `(x, y, i) → 0..1`.
  `ST.blink(t, { mode: 'wave'|'flash'|'random', period, speed, width })` → a dark band sweeping the city / everything
  on-off / flicker. `ST.wave(t, t0, { x0, speed, from, to })` → one sweep starting at `t0` (lights go off as the snail
  passes). Sync `t0` to the voice (`L('06.x').word('off').t0`).
- **Coins helpers:** `ST.coinFeet(x, y, s, seed, tint)` buries a character's feet (draw it AFTER the character);
  `ST.coinPile(x0, x1, baseY, h)`; `ST.riverLip(x, waterlineY, width, t, tint, depth)` = the river's gold waterline over a
  floating thing (draw AFTER it); `ST.coinBatch([[x, y, r, standing]])` cheap batched coins. `tint` ≈ .15 at night.
- Cheap crowds: `ST.crowd(list, { t, zoom, pc, cheer, dim })`, `ST.crowdRow(x0, x1, y, s, opts)` — R6 block people, one
  silhouette path + colour buckets per depth row, LOD by on-screen scale (`zoom`). Kids ≈ the hero's height at the same s.

```
FLOOR: street 980 · townSquare 960 · skyline 880 (the roof ridge) · schoolHall 960 · cafeteria 1010 (hero seated,
       bodyY 150) · cafeteriaTrade 990 · chaseHouse 1000 · newsStudio 1060 (anchor behind the desk)
```

---

## 1. `street(t, cam, o)` — Juniper Lane (SC01, SC03, SC04, SC07, SC08, SC09, SC11)

Side view **across** the street. Depth by `scaleAt(y) = .5 (y − 330) / 650`:
house row base 600 (s .208) · yards 600…690 · **far sidewalk** 692…732 (`lines.back` y 712, s .294) · far curb 744 ·
**road** 744…930 (far parking lane ≈ 772, centre dashes 838, `lines.nearLane` 880 s .423) · near curb 930 ·
**near sidewalk** 946…1110 (**main line y 980, s .5**, `lines.front` 1050 s .554) · grass verge.
World x −4300 … 7600.

| x | what |
|---|---|
| 150…910 | **the hero's house #27** (far facade, matches `sets_house`: butter siding, plum roof, LEFT chimney, antenna, teal door + porch, Lulu's window left with pink curtains + star, the hero's double window in the right gable with a teal flower box; it **opens and glows rainbow** with `belt`), round tree on the left, low hedge, teal 27 mailbox |
| 1000…1960 | **Mr. Grubb's cottage #29** (soft green, brown roof, dormer, red round door) + garden: picket fence y 684 (gate 1395…1475), petunia strip in front of the fence, petunia bed along the house, window boxes, gnome, KEEP OFF THE GRASS |
| 2050…2690 | aqua house |
| 2290…3070 | **MR. SWIRL ice-cream van** at the NEAR curb (serving window faces us, giant swirl cone on the roof) |
| 3200…4100 | **MO'S MART** corner shop: teal sign + striped awning, OPEN neon, snack shelves, BRAINROT BASE GIFT CARDS poster, **the TV in the window** |
| 4300…4880 | side street (perspective, tiny houses at its end), crosswalk, stop sign + JUNIPER LN sign |
| elsewhere | 7 more pastel houses (hip/gable, garages, chimneys), trees, bins, hydrants, parked cars at the far curb |

Lamps x −3100 −1480 170 1830 3120 5050 6650 (`SPOTS.street.lamps[i].head`); power poles x −3900 −2300 −650 1080 2650
4220 5850 with 3 sagging wires: **`SPOTS.street.wireY(i, x)`** = y of wire i (0 top … 2 lowest) at x — put the snail on
them. Parallax: sky k .03 · moon/sun/stars .04 · clouds .08 · far town (with the City Hall dome + power-plant chimneys) .25
· tree row .55 · street 1 · fg (near lamp posts x −2600/5200 + bushes) 1.25.

**Order / slots:** `bg` · `mid` (houses, yards, sidewalks, road) · **[yard]** (people in front yards, behind fences) ·
`fence` (fences, flower strips, mailbox, lamps, poles, wires, far pedestrians) · **[back]** (far sidewalk) · `street`
(far-curb cars, bins, gutter + ankle coins, debris) · `river` · **[road]** (lanes, floating things, **the belt**) ·
`riverFront` (wave crest) · `front` (near curb, van, near bins, coin dunes) · **[after]** (main line) · `fg` · `light`.

```js
o += ST.street.compose(t, cam, { time: 'night', coins: 1, chaos: 1 }, { back: grubb, road: floaters + belt, after: hero });
```

**Options:** `time` · `lamps` (default night 1, evening .8, day 0; number | fn) · `windows` (night .9, evening .45) ·
`coins` 0..1 (0–.33 coins in both gutters + scattered; .33–.66 the **coin ground** fades in (ankle-deep — hold **.66**);
.66–1 the road becomes a **golden river** flowing right (+ coin dunes on the sidewalks, parked cars sink to the wheels,
near bins float) — hold **1**) · `flow` (river px/s, default 260) · `chaos` 0..1 (tipped bins + spilled trash, broken
fence pickets, knocked gnome/sign/mailbox, flying papers, cones, syrup puddles, a bike on its side, a car with blinking
hazards) · `belt` (reserves the far parking lane: no parked cars/bins there; opens the hero's window) · `petunias`
`'full'|'eaten'|'parmesan'|'regrown'` (eaten = stems + slime trail; regrown = bigger, more colours, sparkles) ·
`parmesan` 0..1 (cream caps on roofs/awnings/cars, heaps on the sidewalks, falling flakes; picks petunias 'parmesan' when
not given) · `van` (default true) · `vanEaten` 0..1 (cone bitten → gone, SOLD OUT sign) · `crowd` 0..1 (pedestrians) ·
`tvOff` · `fg` (default true) · `farLights`.

| SPOTS.street | value |
|---|---|
| `lines` | yard 650 s .246 · back 712 .294 · farLane 790 .354 · nearLane 880 .423 · **main 980 .5** · front 1050 .554 |
| `heroHouse` | x 150…910; `door` (410, 600) s .208; `porch` (420, 598); **`window`** centre (755, 430), rect (680, 330, 150×100); `luluWindow` (268, 392); `roofRidge` x 150…640 y 202; `mailbox` (520, 690) |
| `grubb` | `gate` (1435, 712) s .294 (Mr. Grubb shouting) · `yard` (1300, 652) s .248 (draw in the `yard` slot) · `door` (1435, 602) · `fence` x 1000…1960 y 684 (top 620) · `petunias` strip x 1008…1952 y 694 (beds split at the gate), house beds y 612 · `snail` (1250, 712) s .294 |
| `van` | (2680, 940) s .61, x 2290…3070; `window` (2741, 748); `roof` (2680, 647); `cone` (2680, 476); `rexBehind` (2800, 830) s .385 (road slot, looming over the roof); `rexFront` (2620, 1010) s .523 |
| **`shopTV`** | screen rect **x 3270, y 446, w 206, h 116** (16:9), centre (3373, 504) — draw the kit's `B.newsFrame` there, after the set |
| `shop` | x 3200…4100, `door` (3925, 712) s .294, `window` (3236, 418, 560×168) |
| `corner` | (4590, 712); `stop` (4950, 700); `sideStreet` x 4590, y 470…744 |
| **`beltPath`** | `[{x, y, s}]`: (755, 438, .21) hero's window → (860, 470) → (948, 556) down the right wall → (975, 640) lawn → (1000, 700) far sidewalk → (1080, 768, .33) → along the far parking lane **y 772 (s .34)** to x 7600 |
| `river` | band y 722…936; `lanes` y 800 / 850 / 900 (s .362 / .4 / .438); `flow` 260; **`floatAt(t, x0, lane 0..1, t0, flow)`** → `{x, y (waterline), s, rot}` |
| `ground` | houseBase 600 · sidewalk [692, 732] · curb 744 · road [744, 930] · centre 838 · nearSidewalk [946, 1110] |
| `walk` | x −4000…7300, y 980, s .5 |

cams: `wide` · `long` camAt(1000, 520, .6) · `establish` camAt(1300, 420, .78) · `heroHouse` camAt(560, 470, 1.25) ·
`window` camAt(755, 400, 2.2) · `belt` camAt(1250, 560, .85) · `grubb` camAt(1460, 560, 1.3) · `petunias` camAt(1200, 640,
2.4) · `van` camAt(2680, 640, 1.05) · `vanClose` · `shop` camAt(3650, 480, 1.2) · **`shopTV`** camAt(3373, 514, 3.4) ·
`wires` camAt(1100, 240, .8) (the snail on the wires) · `sky` · `river` camAt(1500, 820, 1.15) · `low` camAt(960, 860,
1.3) (Scatolino-level) · `corner` · `pan` [x −1200 → 2600].

Floating things: `const p = ST.street.floatAt(t, 900, 0.3, L('08.x').a); svg = car(p.x, p.y + 50, p.s * 2.3, …) +
ST.riverLip(p.x, p.y, w, t, .1)` in the `road` slot (`ST.car`, `ST.bin` are exported).

## 2. `townSquare(t, cam, o)` — CITY HALL plaza (SC06, SC08)

BRIGHTVALE CITY HALL (x 560…1360): cream stone, 6 columns, CITY HALL frieze, pediment with a "B" medallion, a drum with
the **big clock** and the **mint-copper dome** (top y 30) + lantern + teal flag. The paved plaza (rings around the
fountain) runs to the camera; the round **fountain** at (960, 880) spouts water — or **gold coins** when `coins ≥ .4`.
Shops at the same base: HOTEL, PIZZA PALACE, BANK, BAKERY (left) · CINEMA (marquee with chasing bulbs), TOYS & GAMES
(brainrot plushies in the window), DINER, OFFICES (right). Downtown towers (k .3, lit windows) and the **POWER PLANT**
chimneys behind the right-hand shops (k .35). `scaleAt(y) = .5 (y − 400) / 560`. Default `time` = night.

**Order:** `bg` · `mid` (buildings, plaza, back crowd rows y 712/790) · **[back]** (y < 840) · `front` (fountain, front
crowd row y 1040, coin dunes) · **[after]** · `fg` (plaza lamps k 1.25, parmesan flakes) · `light`.

**Options:** `time` (default 'night') · `lights` (every window + the lamps; number | fn — `ST.blink(t)`) · `lamps` ·
`coins` 0..1 (scattered → coin ground → flood with flow streaks + dunes; the fountain spouts coins ≥ .4) · `parmesan`
0..1 (dome cap, cornices, awnings, heaps, flakes) · `crowd` 0..1 (default .6; some walk) · `look: 'up'` (everyone looks up:
arms up, O mouths) · `fountain` · `clock` ('12:00') · `marquee` ('NOW: SPAGHETTI 2') · `flag`.
`townSquare.crowdAt(t, o)` returns the crowd list (for plates/reaction bubbles).

| SPOTS.townSquare | value |
|---|---|
| **`dome`** | top (960, 30), base y 196, rx 160, **`perch` (960, 40)** — the spaghetti dragon sits/wraps here; `s` .214 (hall depth); `lantern` (960, −6); `flag` (960, −150) |
| `clock` | (960, 236) r 44 |
| `cityHall` | x 560…1360; `door` (960, 652) s .225; `steps` x 650…1270 y 680 s .25; roof y 350; pediment (960, 296) |
| `fountain` | (960, 880) rx 260 ry 58; spout `top` (960, 644); `rim` y 860 s .429; `behind` y 820 s .375 |
| `power` | **k .35** layer: roof (1900, 520), `chimneys` (1780, 208) / (1864, 268) |
| `lines` | steps 664 s .236 · back 712 .279 · mid 790 .348 · **main 960 .5** · front 1040 .571 |
| `shops` | `{hotel, pizzapalace, bank, bakery, cinema, toysgames, diner, offices}` → x0…x1, door y 652 |
| `lamps` | x 420, 1500, −600, 2500 at y 700 |

cams: `wide` · `establish` camAt(960, 330, .72) · **`dragon`** camAt(960, 160, .55) (whole hall + sky for the giant) ·
`dome` camAt(960, 140, 1.6) · `clock` camAt(960, 250, 2.6) · `hall` · `fountain` camAt(960, 760, 1.5) · `plaza` · `crowd` ·
`cinema` · `bank` · `power` {700, −300, 1.2} (tilt up: the chimneys over the cinema) · `pan` [−1500 → 1700].

## 3. `skyline(t, cam, o)` — the night town under a big moon (SC01, SC06, SC08)

Back → front: sky k .03 · stars .04 · **MOON** (centre 1250, 236, r 200, **k .04**) · clouds .08 · hills + far city .15 ·
downtown + CITY HALL dome (x 900) .3 · mid city .5 · suburb rooftops + tree row + **the POWER PLANT** (x 1650) **k .7** ·
**the hero's roof** k 1 (plum shingles `#5E4C92`, ridge cap `#3A2E63`, brick chimney x 120 on the LEFT with smoke, silver
TV antenna x 1240 — matches `sets_house`). Lots of lit windows in every layer.

- **The dragon's shadow over the moon:** draw it inside the moon layer with the static clip:
  `K.view(cam, S.g(shadow, null, { 'clip-path': 'url(#stnMoonClip)' }), 0.04)` (coordinates of that layer; the clip is the
  moon disc). `cams.moon` tilts up so the roof drops out of frame.
- **Blinking city:** `lights: ST.blink(t)` (wave), `ST.blink(t, { mode: 'flash' })` (whole city on/off),
  `ST.wave(t, t0)` (one sweep). The power plant's windows + warning lamps follow `lights` too.

**Order:** `bg` (everything but the roof) · **[back]** (k 1, behind the roof — e.g. a dragon passing low) · `mid` (roof) ·
**[after]** (the hero on the ridge) · `fg` (parmesan flakes).
**Options:** `time` (default night) · `lights` · `moon` · `clouds` · `roof` · `power` · `smoke` · `parmesan` 0..1 ·
`coins` 0..1 (gold in the streets + coins on the roof).

| SPOTS.skyline | value |
|---|---|
| `roof` | ridge **y 880**, hero (640, 880) **s .5**; walkable x 260…1100 (between chimney x 120, top 604, and antenna x 1240, top 510) |
| `sit` | (700, 910) s .5 — sitting on the ridge (`bodyY` ≈ 150) |
| `moon` | (1250, 236) r 200, **k .04**, clip `stnMoonClip` |
| `power` | **k .7**: roof (1650, 675), `s` .375 (a creature standing on it), `chimneys` (1500, 285) / (1605, 360) — the snail sits here (SC06) |
| `cityHall` | dome top (900, 400), k .3 |

cams: `wide` · `hero` camAt(660, 620, 1.6) · `heroLow` · **`moon`** {380, −520, 1.15} · **`power`** {986, 86, 1.6}
(the plant centred, roof edge at the bottom) · `city` {0, −120, .8} · `pan`.

## 4. `schoolHall(t, cam, o)` — BRIGHTVALE MIDDLE hallway (SC02, SC05, SC11)

Side view of the locker wall; pan along x (world −3200…5800). Ceiling tiles with round dome lights and a teal beam, sky-blue
wall with a coral + gold stripe, tall **TEAL / TANGERINE lockers** (y 460…800, 110 px columns; stickers: comets, hearts,
a "W"), terrazzo floor with a teal border stripe (junction y 800). `scaleAt(y) = .5 (y + 140) / 1100`.

| x | what |
|---|---|
| −2880…−1720 | courtyard window (bg k .5: lawn, trees, bench, bike rack) + bench |
| −1520 / −160 / 2140 | ROOM 101 SCIENCE · ART ROOM · ROOM 107 MATH (doors, `doorOpen` for 101) |
| −860 | bulletin board: LOST: CALCULATOR, CHESS CLUB, BOOK FAIR |
| −480 | GO COMETS! comet logo |
| 420 / 1000 | **BRAINROT BASE CLUB · THURS · RM 14 · NO STEALING!** poster / **LOCK YOUR LOCKER!** poster |
| **600…710** | **MIA'S LOCKER** (tangerine, MIA tag + comet sticker) |
| 1260 / 1390…1960 | bottle filler / HALL OF FAME trophy case (cups, robot, stars, golden sneaker, A+) |
| 2640 / 3020 | NO TRADING IN CLASS! (W / L crossed out) / SPRING DANCE |
| 3600…3920 | CAFETERIA double doors (portholes) + sign, clock |
| 4320 / 4760 / 5300 | SCIENCE FAIR / LOST: RETAINER / STAIRS + EXIT |

**`lockerOpen` 0..1:** the door swings left (outer face → edge → inner face). Inside: books (MIA), a cork board packed
with **6 keychains** (spaghetti, banana with legs, toaster tiger, gum, cactus in an ushanka, flamingo umbrella), the MATH
binder; on the door's inside: a mirror, a photo and **5 more** (Scatolino box-cat, pancake penguin, winged sock, fridge,
bulb snail) — **11** in all, swinging. Slam it shut by animating 1 → 0. (`ST.keychain(kind, x, y, s, swing)`,
`ST.KEYCHAINS` — the tiny box-with-ears charm Mia gives the hero in SC11 is `keychain('scatolino', …)`.)

**Order:** `bg` · `mid` (wall, lockers, doors, floor, floor coins, cheap crowd at the lockers) · **[back]** · `front` ('')
· **[after]** · `fg` (GO COMETS bunting k 1.1; recycling bins + coral planters k 1.3).
**Options:** `crowd` 0..1 (kids at the lockers, ~40 % walking) · `coins` 0..1 (coins on the floor → drifts against the
lockers > .6 — the hero's trail) · `lockerOpen` · `clock` ('8:10') · `doorOpen` · `fg`.
`schoolHall.crowdAt(t, o)`.

| SPOTS.schoolHall | value |
|---|---|
| `lines` | back 850 s .45 (along the lockers) · **main 960 .5** · front 1050 .541 |
| `miaLocker` | column x 600…710 (centre 655), top 460, bottom 784; `mia` (460, 860) s .455 — Mia standing at it; `keychains` focus (560, 640) |
| `walkers[7]`, `walk` | ready positions (y 880 / 960) / walk line x −3000…5600 |
| `doors` | science −1520 · art −160 · math 2140 · cafeteria 3760 · stairs 5300 (y 812, s .433) |
| `posters` | brainrotClub (420, 290) · lockYourLocker (1000, 300) · noTrading (2640, 290) · scienceFair (4320, 290) |
| `trophy` / `fountain` / `bench.seats[3]` | (1675, 400) x 1390…1960 / (1230, 840) / x −2460…−2140, y 858, s .44 |

cams: `wide` · `mia` camAt(640, 600, 1.6) · `locker` camAt(610, 640, 2.8) · **`keychains`** camAt(590, 650, 3.6) · `club`
camAt(420, 300, 2.2) · `trophy` · `cafDoors` · `long` camAt(900, 560, .62) · `low` · `window` · `pan` [−1400 → 2600].

## 5. `cafeteria(t, o)` — the COMET CAFÉ (SC05, SC07)

**`view: 'wide'`** (default): butter-yellow walls over mint tiles, three tall windows (bg k .6), the COMET CAFÉ mural,
clock + EAT YOUR VEGGIES!, ceiling tiles with **three pizza hatches** (x 400 / 1000 / 1600) and orange dome lamps; the
lunch line on the right (kitchen pass-through, TODAY: PIZZA DAY! board, steel counter with pizza / tacos / salad / jello
pans, sneeze guard, tray stack, register). Three long teal tables (full front panels hide seated legs): **A** top 640
(s .34) · **B** top 770 (s .42) · **C** top 910 (s .5 — **the hero + Mia**), and the near orange bench of C (Chase sits on
it opposite the hero, back to us).

Order: `bg` · `mid` (room, wall crowd, table-A crowd) · **between[0]** (your table-A people) · `frontRows[0]` (table A +
table-B crowd) · **between[1]** (table-B people / aisle y 840) · `frontRows[1]` (table B + table-C crowd) · **between[2]**
(**hero + Mia**) · `frontRows[2]` (table C + trays) · **between[3]** (**Chase opposite**) · `frontRows[3]` (near bench) ·
**after** · `light` (spotlight).

```js
const F = ST.SPOTS.cafeteria;
o += ST.cafeteria.compose(t, { spotlight: k }, ['', '', actor('you', t, { ...F.hero, ...F.seatPose }) + actor('mia', t, { ...F.mia, ...F.seatPose }),
  actor('chase', t, { ...F.chaseOpp, ...F.chaseOpp.pose })], '', cam);
```

**`view: 'trade'`**: a close two-shot across a short teal table: the hero on the left stool (faces right), Chase on the
right stool (faces left), **the card spot on the table**, **the trade-window spot above it**, Mia standing behind the hero,
the cafeteria crowd behind (stands + chants with `chant`). Order: `bg` · `mid` (room + crowd) · **between[0]** (Mia, people
behind) · `frontRows[0]` (stools) · **between[1]** (hero + Chase, seated) · `frontRows[1]` (the table, trays) · after · light.

**Options:** `view` · `crowd` 0..1 (default .8) · `stand` 0..1 (the seated crowd stands up; extra standing line at the
wall) · **`chant` 0..1** (arms pump, O mouths — "W! W! W!") · **`spotlight` 0..1** (room dims via even-odd rings, a warm
cone on the hero's table / trade table) · `pizza` 0..1 (pizza-party mess: boxes, cheese strings on the lamps, a slice on
the wall, sauce splats; opens the hatches) · `hatches` 0..1 · `menu` · `clock` ('12:15') · `trays`.

| SPOTS.cafeteria | value |
|---|---|
| `hero` / `mia` | (700, 1010) / (940, 1010) s .5 — seated behind table C with **`seatPose` `{bodyY: 150}`** (front view) |
| `heroStand` / `miaStand` | y 1060 — standing up behind the table (no bodyY) |
| `chaseOpp` | (470, 1150) s .58 `view: 'back'`, pose `{bodyY: 150}` — on the near bench, over-the-shoulder |
| `chaseFar` | (1330, 712) s .228 — "across the cafeteria", full body at the end of table A (the coin rolls to his sneaker) |
| `tables.A/B/C` | top, s, x0…x1, `seatY` (rig, bodyY 150), `standY` |
| `rowB[2]` | (600 / 700, 854) s .42 — free seats at table B |
| `lines` | wall 712 s .228 · aisle 840 s .328 · front 1060 s .5 |
| `lunchLine[5]` | x 1500…2300, y 800, s .297, `view: 'side', flip: true` (facing the register at 2760); `server` (2100, 640) s .34 |
| **`ceiling`** | y 118; `hatches[3]` (400 / 1000 / 1600, 90) — pizzas drop from there to `dropTo.y` 900 |
| `tray` / `miaTray` / `table` / `spotlight` | (700, 918) / (960, 918) / (820, 910) / (820, 760) |
| **`trade`** | `hero` (610, 990) s .52 side+flip, `chase` (1310, 990) s .52 side — both with pose `{legL 90, legR 90, kneeL 90, kneeR 90, bodyY 150}` (seated on the stools, top y 944); `mia` (330, 960) s .48; **`card` (960, 846)**; **`window` (960, 360)**; `table` x 670…1250 top 866 |

cams: `wide` · `room` {300, −40, .8} · `table` camAt(820, 700, 1.6) · `hero` / `mia` (zoom 2.2) · `chaseOpp` · `line` ·
`ceiling` camAt(1000, 260, 1.2) · `chaseFar` camAt(1330, 560, 2) · trade: `trade` · `tradeHero` / `tradeChase` (1.8) ·
`card` camAt(960, 840, 2.6).

## 6. `chaseHouse(t, o)` — Chase's garage "base" (SC09)

Dark slate garage walls with purple + green LED strips, a garage-door opener and a bare bulb, the spray-painted
**CHASE'S BASE · KEEP OUT · NO REFUNDS** banner, a pink neon **W**, RANK #1 THIEF poster, a pegboard with his hook-backpack,
flashlight and rope, **three shelves of STOLEN · W slots** (4 per shelf — put stolen brainrots there; a cup, a "W" mug, a
ball, LOOT box already on them), the **carrier cage** on the floor, a gaming desk with BRAINROT BASE · CHASE · $40,000/s
on the monitor, a red gaming chair, a skateboard, a toolbox and cables in front, and **the window** (x 1300…1720, y 200…520)
looking out at the town (bg k .6): at night the chaos — the dragon's silhouette drifting past the moon, gold river,
blinking windows, a flashing snail-light glow, parmesan snow; by day calm.

Order: `bg` (the town) · `mid` (garage, shelves, desk, cage interior) · **between[0]** (**inside the cage**: the brainrots,
Scatolino) · `frontRows[0]` (**cage bars**, handle, latch, STOLEN · W tag) · **after** (Chase, creatures outside) · `fg`
(toolbox, cables) · `light`.
**Options:** `time` 'night' (default) | 'day' · `escaped` (a cardboard scrap left in the cage, tiny cardboard prints to the
window wall, the window ajar, curtain blowing) · `chaos` 0..1 (what's outside; default 1 at night).

| SPOTS.chaseHouse | value |
|---|---|
| **`cage`** | x 700…1120, top 560, bottom 800; `inside` (910, 770) s .26; `bars` x = 730, 760 … 1090 (30 px apart, **gap 22 px** — Scatolino folds flat and slips through); `out` (1180, 800) s .26 |
| `shelf[12]` | slots x 120 / 270 / 420 / 570 on shelves y 330 / 480 / 630 (feet on the board), s .2 |
| `window` | x 1300, y 200, 420×320, centre (1510, 360), bg k .6 |
| `chase` / `chaseWindow` | (1000, 1000) s .5 / (1240, 960) s .48 side+flip — looking out of the window |
| `desk` / `monitor` / `hookBag` | (1580, 620) / (1580, 568) / (1900, 560) |

cams: `wide` · `cage` camAt(910, 660, 2) · `bars` camAt(980, 680, 3.2) · `shelves` camAt(360, 480, 1.6) · `window`
camAt(1510, 360, 2.2) · `chase`.

## 7. `newsStudio(t, o)` — CHANNEL 7 · BRIGHTVALE NEWS (SC01, SC06, SC08)

Navy studio with a curved backdrop: the glowing **town map** (river, street grid, pins for CITY HALL, SCHOOL, POWER, JUNIPER
LN), the **BREAKING NEWS monitor** (right), the orange **"7"** + navy **BRIGHTVALE NEWS** logo (same branding as the
kit's `B.newsFrame`), studio lights, and the curved desk (white top, navy front, orange stripe, "7" badge, a mug + papers).
The kit's lower-third / ticker goes on top (y > 820).

Order: `mid` · **between[0]** (the anchor) · `frontRows[0]` (desk) · after · `light`.
**Options:** `alert` 0..1 (map pulses red with "!" markers, monitor border flashes) · `screen` (svg drawn inside the
monitor, clipped by `#stnNewsClip`) · `screenTitle` ('BREAKING NEWS') · `mapPins`.

| SPOTS.newsStudio | value |
|---|---|
| `anchor` | (760, 1060) **s .75** — behind the desk (top y 760): head ≈ 350…600, torso visible down to the desk |
| `screen` | x 1190, y 150, 640×360 (16:9) |
| `map` / `pins` | x 90, y 120, 980×560 / cityHall (510, 350) · school (740, 240) · power (950, 590) · juniper (270, 590) |
| `lowerThird` | y0 820 (keep clear) |

cams: `wide` · `anchor` camAt(760, 520, 1.5) · `screen` camAt(1510, 330, 2.4) · `map` camAt(580, 400, 1.6).

---

## Shot guide (script → set)

- **SC01** cold open: `street` night (`lamps` flicker via `ST.blink(t, {mode: 'random'})`), sock dive on the jogger
  (`lines.main`), fridge-rex at the van (`van.rexBehind/rexFront`, `vanEaten` 0 → 1), pancake penguin sliding on the road
  (`lines.nearLane`), the snail on the wires (`cams.wires`, `wireY`) → `lamps`/`windows` → 0 with `ST.wave`, the shop TV
  (`cams.shopTV` + `SPOTS.street.shopTV`), `coins` .33 → .66 (ankle-deep, `coinFeet`); the dragon's shadow across the moon
  (`skyline`, `cams.moon`, `#stnMoonClip`); the hero on the roof in pajamas (`skyline` `roof`, `cams.hero`).
- **SC02** `schoolHall` (`crowd` .8; Mia at `miaLocker.mia`, `lockerOpen` 0 → 1 → 0, `cams.keychains`).
- **SC03** `street` night `belt: true` (bkit's belt along `beltPath`; NEXT SPAWN sign near (1250, 700)).
- **SC04** `street` day `belt: true`, `petunias: 'eaten'` (snail at `grubb.snail`, Mr. Grubb at `grubb.gate`).
- **SC05** `schoolHall` `coins` trail + brainrots in a line; `cafeteria` `pizza` 1 + `hatches`, `chant`, lunch line,
  Mia's table, `chaseFar`.
- **SC06** `skyline` `cams.power` (snail on `SPOTS.skyline.power`, k .7) with `lights: ST.blink(t, {mode: 'flash'})`;
  `newsStudio` (anchor update).
- **SC07** `cafeteria` `view: 'trade'` (`chant` → "W! W! W!", `spotlight`), card + trade window spots; `street` evening
  (the snail crawling back to Chase on `lines.nearLane`).
- **SC08** `townSquare` night `coins: 1, parmesan: 1, look: 'up'`, dragon on `dome.perch` (`cams.dragon`); `street` night
  `coins: 1, chaos: 1, petunias: 'parmesan'` (floating cars/bins via `floatAt` + `riverLip`); `skyline` roof; Mia's bike
  on the street's main line.
- **SC09** `chaseHouse` night (cage → `escaped`), `street` night chaos river for Scatolino's walk (`cams.low`, `river.lanes`).
- **SC11** `street` day `petunias: 'regrown'`; `schoolHall` (`cams.mia`).

## Performance (1920×1080, set only, headless Chromium; `node tools/sheet_town.js --noref`)

Measured on a machine shared with other render jobs (numbers vary ±20 ms run to run):

| set / config | build ms | render ms |
|---|---|---|
| street day / night / evening, wide | 3–6 | 25–50 |
| street night, coins 1 + chaos 1 + parmesan 1 + crowd 1, `cams.river` (worst case) | 8–12 | 60–80 |
| street `cams.long` (zoom .6), coins .6, crowd, chaos | 4–5 | ~50 |
| townSquare night / day | 3–7 | 35–55 |
| townSquare `cams.dragon` (zoom .55) coins 1 + parmesan 1 + crowd 1 (worst case) | 8–9 | 55–75 |
| skyline (blink, parmesan, coins) | 2–4 | 20–40 |
| schoolHall (crowd 1, coins 1, lockerOpen) | 2–4 | 30–55 |
| cafeteria wide (chant, pizza, spotlight) / trade | 2–4 | 25–45 |
| chaseHouse | ~1 | 10–30 |
| newsStudio | <1 | 5–25 |

Every set (all layers, crowds included) stays under 90 ms built + rendered; characters (~20 ms each at s .5) come on top.
No filters, masks, blend modes or radial gradients: glows are stacked translucent ellipses, the spotlight is even-odd
rings, skies are flat colour bands, textures (siding, shingles, bricks, stone, paving, asphalt, grass, coins, terrazzo,
lockers, ceiling tiles, café floor, pegboard, concrete, map grid) are `<pattern>`s in DEFS (coin ground switches to a
bigger tile below zoom .8). Every long set culls to the camera's view rect; crowds are one silhouette + a few colour
buckets per depth row with LOD. Avoid partial `coins` values (.34–.65 / .67–.77) for long holds: the fades use opacity.
