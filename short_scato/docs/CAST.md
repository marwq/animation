# CAST — the humans of "What If Your BRAINROTS Came to Life?"

Every human character key, its look, size and pose options, the crowds, every prop, the hand / head anchors and perf.
Code: `rig/cast.js` (designs, draw functions, options, anchors), `rig/looks8.js` (hair / headgear, outfits, arms, legs + shoes, face
accessories, lite crowd extras — on top of looks3..7), `rig/extras.js` (props). The brainrots are `rig/brainrots.js`
(docs/BRAINROTS.md); coins / belt / cards are `scenes/brkit.js` (docs/BRKIT.md).
Contact sheets (`node tools/concept.js [lineup|expr|turn|props|crowd|all]`; also `measure` = head tops, `perf` = timings):

| Sheet | What |
|---|---|
| `concept/cast_lineup.png` | everyone at the same scale (s 0.7) with a tag hung at each `headTop()` anchor |
| `concept/cast_expressions.png` | 8 faces + side + back per character, the story kids + extras, and the disguises / hats / headsets |
| `concept/cast_turnaround.png` | front · turn ±0.6 · side · side flipped · back for every rig character (+ pajamas, disguises, cap in hands) |
| `concept/cast_props.png` | every prop in `rig/extras.js` + **every character option** |
| `concept/cast_crowd.png` | `kid(i)` / `adult(i)` 0..23, a 40-kid cafeteria and a 96-figure night town square with the family |

## 1. Rig characters

Draw with `actor(key, t, pose, act)` from `scenes/kit.js` (auto lip-sync / blinks / gestures for `you lulu dad mia chase neighbor anchor
kid`) or directly with `require('../rig/cast').draw[key](pose)`. All the usual pose fields work (`x, y, s, view, flip, turn,
armL/armR, bendL/bendR, legL/legR, kneeL/kneeR, lean, bodyY, headRot, headY, rot, lift, sx, sy, face, props, volume, shadow`) — see
ENGINE.md. **Pass `t` (scene time)** for everything animated (Lulu's blinking shoe lights + tears, steam, the swaying keychain / fishing
line / hook, pedalling, coin spills, noodle strands).

Height = feet to the top of the head (hair / hat / pigtails / cowlick) at **s 1**, size included — the hero is 951 tall. Use the
**same `s` for everyone in a shot**: sizes are built in (Lulu is small, Dad is tall).

| key | look | height @ s 1 | size | options |
|---|---|---|---|---|
| `you` | **THE HERO — unchanged** (byte-identical output without options): orange bowl cut, white face, huge eyes, red open jacket, yellow tee, dark green pants | 951 (hood 1064, headset 1120, tinyHat 1216) | 1 | `pajamas: true` (night: **navy pyjamas printed with gold coins + tiny cardboard box-cats**, piping, a box-cat pocket, light-blue slippers — same head), `headset: true\|0..1` (gaming; a number animates putting it on), `backpack: true\|'#hex'` + **`coins: 0..1`** (coins tumble out of the pack and pile up on the floor — side view: behind him; front: past his left hip; needs `t`), `hood: 'up'\|true` (red hood over the bob; navy in pajamas) **`\| 'down'`** (lying round the neck / on his back — the cold-open hiding place: `anchor('you', pose, 'hoodPocket')`), `tinyHat: true` (Lulu's pink tea-party hat on the bob), `shovel: true\|'dig'` (+ `shovelCoins 0..1`) |
| `lulu` | little sister, 6: **SMALL** (size 0.58 with a 1.2 head ≈ 0.6 of the hero; her pigtails reach ≈ 0.75), the family's orange hair with bangs and **two "palm-tree" pigtails** (pink double bobbles), **huge** sparkly eyes, rosy cheeks, a **yellow raincoat** (peter-pan collar, navy toggles, a daisy patch, an A-line skirt with pockets, the hood on her back), lavender tights, **light-up velcro sneakers** (lights blink with `t`) | 728 (skull 560) | 0.58 | `shoebox: true` (carries Scatolino's shoe-box bed in both hands; `occupied: true\|0..1` = his ears peep out from the blanket; **`occupant: (x, y, s) => BR.scatolino({ x, y, s, … })`** puts the real one in it (called in her body space at the bed point; `blanket: false` when you draw his own `'sleep'` blanket); `anchor('lulu', pose, 'shoebox')`), `teaset: true` (teapot in her right hand — `pour: true` tilts it —, cup + saucer in the left), `drawing: true` (holds up her crayon drawing of Scatolino), `crying: true\|0..1` (big eyes **welling up**, tears spill above 0.6; a sad wobbly face unless you pass `face`) `\| 'wail'` (full crying face) |
| `dad` | **tall** (size 1.16), a **round belly** (best in side view / arms up), short auburn hair + a cowlick, a **short boxed auburn beard**, chunky brows, dot eyes, black-framed **glasses pushed up on his forehead**, a forest-green **Nordic sweater** (cream yoke with **moose** + snowflakes, a blue shirt collar), dark jeans, brown **moccasin slippers** | 1140 | 1.16 | `glasses: 'up'` (default) `\| 'on' \| 'off'`, `mug: true\|'sip'` (**WORLD'S OKAYEST DAD** mug at his chest / at his mouth; steams with `t`; `steam: 0`, `mugText`; `anchor('dad', pose, 'mugRim')` = where Spaghettino pops out), `pajamas: true` (blue plaid flannel), `headset: true\|0..1` (SC 12 gaming), **`bbqFork: true`** (the giant barbecue fork raised in one hand, the other arm flexing — "I GOT THE NOODLE!"; `noodle 0..1` = spaghetti wound on it with strands trailing to `noodleDir` (deg relative to the fork, default 60); `anchor('dad', pose, 'forkTip')`) **`\| 'pull'`** (both hands, leaning back, pulling; default `noodleDir` 8 = straight on out of the fork), `shovel: true\|'dig'` |
| `mia` | best friend: **afro puffs** with teal scrunchies, **round tortoiseshell glasses**, a dry half-lidded look (neutral mouth = flat line), a **mustard hoodie** (drawstrings, ribbed hem, **kangaroo pocket with a tiny box-cat keychain peeking out** — her secret), charcoal joggers, chunky white-and-teal sneakers | 1024 | 0.98 | **`bike: true`** (riding her bicycle — side view forced, hips on the saddle, feet on the pedals (IK), hands on the grips; pedals with `t` (`cadence`) or a fixed `pedal` angle; `flip` rides to the right; `bikeCol`; `lean` default −16), `book: true` (hugged to her chest) `\| 'open'` (reading), `keychain: true` (holds out the box-cat keychain — the pocket one disappears; sways with `t`), `shovel: true\|'dig'` |
| `chase` | the server thief: a violet **backwards cap** (snapback strap, blond fringe; the yellow brim sticks out behind in side view; a lightning logo on the back), freckles, **one brow up + a smirk**, green eyes, a two-tone **windbreaker** (royal blue, violet yoke, a yellow **lightning zigzag**, lightning stripes down the sleeves), black joggers with a white stripe, red-and-white **high-tops**, the **grappling-hook backpack** (on by default) | 1035 | 1.02 | **`disguise: 'pizza'`** (red delivery cap + red polo with a PIZZA tag + a pizza box in both hands; `boxes: n`, `open 0..1`) **`\| 'window'`** (window cleaner: sky-blue "SHINY" overalls, yellow bucket hat, a squeegee + a **fishing rod**; `fishingRod: false` = squeegee only) **`\| 'plumber'`** (navy overalls with a wrench, orange beanie, a plunger, the **UPSIDE-DOWN fake moustache** with tape on it), `fishingRod: true` (raised, line + hook swaying with `t`; `line` length; hang the catch at `anchor('chase', pose, 'rodHook')`), `skateboard: true` (standing on it: lifted 82 × s — keep `y` on the floor) `\| 'hold'` (in his hand / under his arm), `hook: true` (grappling hook raised, rope swinging with `t`), **`capInHands: true`** (the humble ending: cap off — messy blond spikes — the cap held at his chest, a small sheepish smile unless `face` is given), `backpack: false` |
| `neighbor` | **Mr. Grubb**: old and grumpy (neutral = frown, brows pulled down), a floppy canvas **gardening hat** (band, seed packet, a sprig), grey tufts, big ears, **bushy white brows**, a **bulbous pink nose**, a **bushy drooping moustache**, a brown cardigan (ribs, patch pockets with a trowel, leather elbow patches) over a green checked shirt, olive trousers, green **wellies** | 1038 | 1.04 | `can: true` (watering can, right hand) `\| 'pour'` (tilted, drops fall with `t`), `petunias: true` (a pot of petunias in both hands; `eaten 0..1` = what the snail left), `parmesan: 0..1` (parmesan snow on his hat brim + crown (a mound above 0.45), his shoulders and the petunias) |
| `anchor` | the TV **news anchor**: a glossy side-parted **helmet pompadour**, blue eyes, a TV grin (neutral mouth = grin), a cleft chin, navy suit, white shirt, red tie with gold stripes, pocket square | 1158 | 1.1 | `papers: true` (stack of papers in both hands; `shuffle 0..1`), **`losingIt: 0..1`** (stray locks spring out of the helmet hair, the tie slides down and twists; above 0.35 a sweat drop + a twitching eye; above 0.7 a wobbly mouth when he isn't talking) |
| `deliveryGuy` | ZOOM BOX delivery: teal polo + cap with the box logo, khakis, work boots | 1143 (`i: 1` 1081) | 1.1 / 1.04 | `i: 0\|1` (two guys: brown skin / ginger with stubble), `box: true\|'tv'\|'chair'\|'tub'\|'any text'` (a labelled delivery box in both hands) |
| `jogger` | sweatband, pink tank top with race number 26, black shorts, white socks, neon sneakers (SC 01: the sock dives at him) | 1032 | 1.06 | — (run with `acting.run(phase)`) |
| `mailman` | navy cap with an envelope badge, light-blue shirt with pockets, navy trousers, a messenger bag | 1101 | 1.06 | `bag: false` |
| `kid(i)` / `adult(i)` | flat lite crowd humans (§4) | kid ≈ 720–900 · adult ≈ 900–1250 | 0.76–0.88 / 1.0–1.14 | `i` (fixed look per i), `bag: false` |

`D` holds the designs: `D.you, D.youPJ, D.lulu, D.dad, D.dadPJ, D.mia, D.chase, D.chaseNoCap, D.chasePizza, D.chaseWindow, D.chasePlumber,
D.neighbor, D.anchor, D.deliveryGuy, D.deliveryGuy2, D.jogger, D.mailman` (+ `kidDesign(i)`, `adultDesign(i)`). `NAMES[key]` = display names.

**Voices** (kit.js SPEAKER): `you`→YOU, `lulu`→LULU, `dad`→DAD, `mia`→MIA, `chase`→CHASE, `neighbor`→NEIGHBOR, `anchor`→ANCHOR,
`kid`→KID (use `actor('kid', t, { i: 0, … })` — kid 0 is the hype kid; any `i` lip-syncs the KID lines). The others are silent.

### Story beats → options (suggestions)

SC 01 rooftop: `you { pajamas: true, hood: 'down' }` + Scatolino at `anchor('you', pose, 'hoodPocket')`; the jogger; the anchor `{ papers }`.
SC 02 dinner `dad { mug: true }` (glasses up by default) · Lulu with the bed `lulu { shoebox: true }` or `{ drawing: true }` · Mia in the
hallway `mia { book: true, face: 'deadpan' }` · Chase `{ face: 'smug' }` · night gaming `you { headset: true }` + `X.gamingPC`.
SC 03 `you { pajamas: true }`, coins → `face: { name: 'rich', eyes: { type: 'coin' } }`, `X.homework({ chewed: 1 })`.
SC 04 `dad { mug: true }`, `lulu { shoebox: true, occupant: … }` → `face: 'love'`, tea party `lulu { teaset: true }` + Scatolino in
`X.tinyHat`, `deliveryGuy { box: 'tv' }` ×2 (`i: 0/1`), `neighbor { petunias: true, eaten: 1, face: 'angry' }`.
SC 05 `you { backpack: true, coins: 1, view: 'side' }` walking, kids 0–2 (+ 40 lite kids), `X.pizzaSlice`, `mia { face: 'amazed' }`.
SC 06 `chase { disguise: 'pizza' }` / `'window'` (the pancake penguin on `anchor('chase', pose, 'rodHook')`) / `'plumber'`,
`chase { skateboard: true }`, `dad { pajamas: true }` in the lasers, `lulu { teaset: true }` → `{ face: 'sad' }`, the anchor `{ losingIt: 0.3 }`.
SC 07 `lulu { shoebox: true, crying: true }` → "He was OURS" `{ crying: 'wail' }`.
SC 08 `you { pajamas: true }` on the roof, `dad { pajamas: true }`, `anchor { losingIt: 0 → 1 }`, `neighbor { parmesan: 1, face: 'scream' }`,
`mia { bike: true }`, `lulu { shoebox: true, crying: 0.6 }`.
SC 09 `you/dad/mia { shovel: 'dig' }`, `chase { hook: true }`, `lulu { face: 'determined' }`.
SC 10 `dad { bbqFork: true }` → `{ bbqFork: 'pull' }`. SC 11 `chase { capInHands: true }`, `mia { keychain: true }`, `neighbor { petunias: true }`,
`you { tinyHat: true }`. SC 12 `dad { headset: true, mug: true }` + Spaghettino at `anchor('dad', pose, 'mugRim')`.

**Faces.** All the ENGINE.md expression names work. **Money eyes for this video: `{ name: 'rich', eyes: { type: 'coin' } }`** (gold
coin pupils; plain `'rich'` shows the old game-currency hexagon; dot-eyed characters — Dad, Grubb, the extras — keep dots). Lulu:
`cute`, `love`, `crying` / the `crying` option. Dad: `deadpan` for his deadpan acceptance. Mia: neutral is already dry; `sneaky` =
suspicious. Grubb: neutral is already grumpy. Chase: neutral = smirk.

## 2. Elbows, hands and anchors

* **`bendL / bendR`** (degrees) bend the elbow of every character (and the hero — his arm is swapped for an identical bendable one only
  while a bend is set). Front / back view: **+ folds the forearm up/outward**, **− folds it across the body** (arm 10–25° + bend −105…−130
  = hand in front of the chest; both arms = crossed arms). Side view: + folds forward.
  Presets: hand at chest `armR 22, bendR -128` · crossed arms `armL 10, armR 10, bendL -105, bendR -105` · flex `arm 96, bend 104` · side
  hold-in-front `armL 30, bendL 80`.
* `handAt(D.key, pose, side, grip = 236)` → grip point in **body space** (feet at 0, before size/scale). `side +1` = screen-right arm
  (`armR`); in the side view use `-1` (the near arm is `armL`).
* `handPos(key, pose, side, grip)` → the hand in **screen space** for the exact pose you draw (follows `x, y, s, size, flip, lift, bodyY,
  lean, rot`) — **option presets are applied first** (mug, bbqFork, keychain, fishingRod, hook, can, teaset, shoebox, shovel, bike…),
  so pass the same pose object you draw.
* `toScreen(key, pose, [bx, by])` → any body-space point in screen space. `forearmAngle(pose, side)` → the forearm's rotation (deg).
* **`anchor(key, pose, name)`** → named points in screen space: `('you', p, 'hoodPocket')` (where Scatolino peeks out of the hood —
  front/side/back), `('lulu', p, 'shoebox')` (the bed Lulu carries: where he lies — draw him at `s × 0.92`), `('dad', p, 'mugRim')`
  (Spaghettino's mug), `('dad', p, 'forkTip')`, `('chase', p, 'rodHook' | 'rodTip')`.
* `armPose(pose, side, [frontArm, frontBend], [sideArm, sideBend])`, `presetPose(key, pose)` (the pose a draw really uses).
* Props in your own pose: `props: [{ svg, layer }]` in body space; layers `'back'` (behind the torso), `'mid'` (after the torso, before
  the arms), `'front'` (over everything), `'top'` (outside the torso group: does not lean/bob). Body space is scaled by the character's
  size: a prop authored at the hero's scale goes in with `s = 1 / D[key].dims.size` (cast.js does this for its own options).
* Shoulders: ±`D[key].dims.shoulderX` at y −515 (body units): hero / lulu / mia / chase / jogger 100, dad 112, neighbor 104, anchor 106,
  mailman 104, delivery 108 / 114.

## 3. Head tops — where $/s counters, labels and name tags go

`headTop(key, pose)` → `{ x, y }` = **screen point at the top of the head** (hair / hat / pigtails) for that draw's pose (`x, y, s, lift,
bodyY, headY, sy`; plus `hood` / `headset` / `tinyHat` for `you`, `headset` for `dad`, `disguise` / `capInHands` / `skateboard` for
`chase`, `i` for `deliveryGuy`, `kid`, `adult`). Hang things a little above it. `HEAD_TOP` = the raw table (body units at s 1, size
included, measured with `node tools/concept.js measure`):

| key | head top | | key | head top |
|---|---|---|---|---|
| you | 951 (hood 1064, headset 1120, tinyHat 1216) | | neighbor | 1038 |
| lulu | 728 (pigtails; skull ≈ 560) | | anchor | 1158 |
| dad | 1140 (headset 1140) | | deliveryGuy | 1143 (i 1: 1081) |
| mia | 1024 | | jogger | 1032 |
| chase | 1035 (no cap 1044, pizza 1060, window 1029, plumber 1043) | | mailman | 1101 |
| kid(i) | ≈ 720–900 (per i) | | adult(i) | ≈ 900–1250 (per i) |

Screen y = `y − HEAD_TOP × s` (plus lift/bob). It ignores `rot`.

## 4. Crowds

`draw.kid(i, pose)` / `draw.adult(i, pose)` (or `actor('kid', t, { i, … })`): **flat lite humans** — no clips, no filters, ≈ 1 ms
each, every view, turn, arms, legs, face names, visemes (lip-sync) and fx. Random but fixed per `i`: skin tones, hair (crop, spiky,
buzz, bob, long, pony, pigtails, curly, afro, bun, bald, **afro puffs**, **coloured-tip mohawk**), shirts with logos / numbers / stripes,
open jackets, **hoodies**, skirts, caps / beanies / sunhats / headbands, glasses, beards (adults), **school backpacks** (kids; `bag:
false` hides it), sizes (kids 0.76–0.88, adults 1.0–1.14). A different crowd from the Stats video (new seeds, new styles).
**Story kids:** `kid 0` = the hype kid ("You're the GOAT!", "W! W! W!" — blue-tipped mohawk, orange #1 tee), `kid 1` = "How much for
the toaster tiger?!" (ginger, glasses, teal striped tee), `kid 2` = "Can it do my homework?" (afro puffs, purple hoodie, yellow backpack).
Cafeteria: 40 kids at s 0.2–0.3 ≈ 40 ms (draw the tables in front of their waists — the crowd sheet shows how). Wide town shots: sort
back to front, rows s 0.13 → 0.3; 100 figures ≈ 100 ms.

## 5. Extras: props (`rig/extras.js`)

```js
const X = require('../rig/extras');            // or require('../rig/cast').extras
X.mug(x, y, s, rot, { t, steam: 1 })           // positional ...
X.mug({ x, y, s, t, steam: 1 })                // ... or one object — every function accepts both; an explicit undefined keeps the default
```

Pure functions → SVG strings; `rot` in degrees, `s` scale, `flip: true` mirrors; **authored in the hero's body units** (pass the same
`s` as the actors, in screen space). `DEFS` (`exScreen`, `exCoffee`, `exSteel`) load automatically via scenes/main.js.

| function | anchor · size @ s 1 | options |
|---|---|---|
| **Coins** | | |
| `coin({x, y, r = 50, spin, rot})` | centre | **identical to brkit's coin** (gold disc, rim ring, "$", highlight); `spin` (rad) squashes it, with a dark edge |
| `coinSpill({from, dx, k, t, r, floor, pile, rate})` | local frame | coins tumbling from `from` (local) to the floor (`floor` y), drifting `dx`; `k 0..1` how many; a little heap where they land (`pile`) |
| **Lulu** | | |
| `shoeboxBed({occupied, part, empty, blanket, t, label})` | bottom centre · 240 × 52 (+ the lid headboard to −150) | **the same bed as brainrots.js `scatolino({ pose: 'sleep' })`** (pink box "SHOES", lid headboard with a heart, white pillow, blue dotted dish-towel). `occupied: true\|0..1` = two cardboard ears peep out (wiggle with `t`); `part: 'back'\|'front'` to put the real Scatolino in between at `X.SHOEBOX.bed` (local [0, −48]); `empty` flattens the blanket, `blanket: false` leaves it out. **Asleep:** `shoeboxBed({ …o, part: 'back' }) + BR.scatolino({ pose: 'sleep', bed: false, x: b[0], y: b[1], s }) + shoeboxBed({ …o, part: 'front', blanket: false })` with `b = X.toSpace(o, X.SHOEBOX.bed)`; **awake in it:** `BR.scatolino({ x: b[0], y: b[1], s })` and `part: 'front', empty: true` |
| `teaSet({cups})` | bottom centre · 420 wide | tray, teapot, 3 cups, cookies |
| `teapot({tilt})` | the handle grip; spout to −x | `tilt` deg pours (the tea is imaginary!) |
| `teacup({saucer, tea})` | saucer bottom · 124 wide | |
| `tinyHat()` | brim centre · 130 wide | Lulu's tea-party hat (worn: `you { tinyHat }`; put it on a brainrot yourself) |
| `crayonDrawing({back})` | centre · 300 × 230 | Scatolino in crayon + heart + sun + "SCATOLINO" |
| **Dad** | | |
| `mug({t, steam, text, empty, ink})` | centre of the body · 150 × 140; handle +x | WORLD'S OKAYEST DAD; `mugRim(o)` → the rim centre (caller space) |
| `bbqFork({noodle, noodleDir, t})` | the grip; points up (−y) · 640 | `noodle 0..1` wound spaghetti + strands to `noodleDir` (deg from the fork's axis); `bbqForkTip(o)` |
| `shovel({coins})` | the blade tip; handle up · 680 | `coins 0..1` heaps the blade |
| `homework({open, chewed, name})` | centre · 260 × 320 (open 520 × 300) | `chewed 0..1` = real bite cut-outs (the Legendary ate it) |
| **Chase** | | |
| `pizzaBox({open, n, logo})` | centre · 300 × 120 | `open 0..1` lifts the lid (pizza inside); `n` stacked boxes |
| `fishingRod({line, t, sway, bend})` | the grip / reel; rod up (−y) · 760 | line + hook sway with `t`; `rodTip(o)`, `rodHook(o)` → points in caller space |
| `plunger()` | grip near the top; the cup at +y · 400 | |
| `fakeMustache({upsideDown = true, col})` | centre | the plumber gag (curls down); `upsideDown: false` = the right way up |
| `squeegee()` | grip; blade up · 520 | |
| `grapplingHook({rope, t})` | the ring; prongs up | rope hangs `rope` long, swings with `t` |
| `hookPack(view, turn, col, col2)` | **body space** (hero units) | Chase's backpack + hook: `'front'` (straps) / `'behind'` / `'side'` / `'back'` |
| `capProp()` | centre | his cap held in his hands |
| `skateboard({view})` | bottom centre on the ground · 360 | `view: 'side'\|'front'\|'top'` |
| **Mia** | | |
| `bicycle({pedal, t, cadence, col, basket, part})` | ground under the bottom bracket; front wheel to −x · ≈ 700 long | pedals turn with `t`; `part: 'back'\|'front'`; `BIKE` geometry, `bikePedals(angle)` |
| `keychain({t, swing})` | the top of the ring (fingers) · 60 tall | the tiny cardboard box-cat |
| `book({open, col, title})` | centre · 180 × 240 (open 340 × 220) | |
| **Devices** | | |
| `gamingPC({screen, glow, t, off, tower, keyboard, mouse, sticker, shake})` | bottom centre of the monitor stand · monitor 760 wide | screen 660 × 372 (`DEVICE_SCREENS.gamingPC`; `screen` = SVG or `(w, h) => SVG`); idle = a Brainrot Base lobby; RGB tower + keyboard cycle with `t`; `shake 0..1` (Lucky Hour); **`pcAnchors(o)`** → `{ screen: {x, y, w, h}, monitorFace: {x, y}, beltExit: {x, y, w}, keyboard }` in the caller's space — where the conveyor belt slides out (brkit draws the belt: `B.beltFromScreen`) |
| `headset({view})` | bottom centre | on its own (worn: `you/dad { headset }`) |
| `phone({face, screen, glow, off, col})` | centre · 208 × 392 | screen 176 × 340; teal case, box-cat sticker on the back |
| `tablet({face, screen, landscape})` | centre · 360 × 500 | kept from older videos |
| **Town · school** | | |
| `wateringCan({pour, t})` | the top handle grip; spout −x | `pour 0..1` tilts + drops |
| `petuniaPot({eaten, parmesan})` | bottom centre · 220 × 300 | `eaten 0..1` (bitten stalks + a slime trail), `parmesan 0..1` |
| `pizzaSlice({bite, drip})` | centre; tip down · 200 × 230 | `bite` = real cut-out |
| `deliveryBox({w, h, label, fragile, flaps})` | bottom centre · 300 × 220 | label 'TV', 'HOT TUB', … |
| `papers({shuffle})` | centre · 220 × 290 | the anchor's stack |
| `mailBag(view, turn, col)` | **body space** | the mail carrier's bag |

Helpers: `A(args, …)` (argument normaliser), `toSpace(o, [x, y])` (a prop's local point → caller space), `screenBox`, `brainrotIdle(w, h)`,
`DEVICE_SCREENS`, `PC`, `SHOEBOX`, `BIKE`.

## 6. Performance (headless Chromium, 1920×1080 JPEG, 6 copies per frame, median — `node tools/concept.js perf`)

| | ms per character |
|---|---|
| s 0.5 | you 9–11 · lulu 8–9 · dad 13–14 · mia 12–13 · chase 12–13 · neighbor 17–19 · anchor 12–14 · deliveryGuy 10–12 · jogger 7–9 · mailman 10–13 |
| close-up s 1.8 with volume | 30–75 (Grubb is the heaviest) |
| close-up s 1.8 `volume: false` | 2–12 → **pass `volume: false` for big close-ups** (the filter cost grows with the on-screen area) |
| crowds | lite humans ≈ 1 ms each: 40 kids at s 0.28 ≈ 40 ms |

JS time is ≈ 0.3–1.1 ms per character. A family of four at s 0.5 ≈ 45 ms.

## 7. Gotchas

* **YOU is untouched**: `draw.you(pose)` without options (and without bends) is byte-identical to the original construction (checked on
  every deploy). His pajamas are a separate design with the same head.
* Always draw through `draw.*` / `actor()`: per-draw state (Lulu's tears and shoe lights, the anchor's hair, Grubb's parmesan, Mia's
  pocket keychain) goes through `looks8.STATE8` and is reset after each call — never call the design functions directly.
* **Option presets own their arms**: `shoebox, teaset, drawing, mug, bbqFork, book, keychain, capInHands, disguise, fishingRod, hook,
  skateboard 'hold', can, petunias, papers, box, shovel` set `armL/armR/bendL/bendR` and those WIN over the pose — auto-acting gestures
  can't pull a held prop apart; the other arm still gestures. Pass **`freeArms: true`** to animate those arms yourself (the prop follows
  the hand). Other preset fields (lean…) are only defaults.
* `mia { bike }` **forces the side view** and sets `lean, bodyY, legL/legR, kneeL/kneeR` and both arms (IK) — don't fight it; move her
  with `x`, `flip`, `t`. The bike does not lean with her. For a parked bike use `X.bicycle` with the same `s`.
* `chase { skateboard: true }` lifts him by 82 × s — keep `y` on the floor; `headTop` knows.
* `chase` without a disguise wears the hook backpack (`backpack: false` hides it); the disguises hide the backpack and the cap.
* `lulu` is size 0.58 with a 1.2 head: use the **same `s`** as everyone else; her props are already compensated. Her pigtails add
  ≈ 170 to her height: `headTop('lulu')` is the pigtail top.
* Lulu's `crying: true` draws its own welling tears — don't add the `tears` fx on top (cast.js strips it from an object face).
* Lite humans (`kid`, `adult`) are flat by design (`volume` is forced off) — use them for crowds and backgrounds.
* Hand props in the back view go to the `'back'` layer (hidden behind the body), by design.
* `rig/extras.js` requires `looks8` lazily (looks5 requires extras.js — a load-order cycle): keep it that way.

## Note for scene writers: the bedroom PC

In the hero's bedroom the conveyor belt comes out of the **house set's built-in monitor** (`H.SPOTS.bedroom.monitor` / `beltPath`, see docs/SETS_HOUSE.md and docs/BRKIT.md), not `X.gamingPC`. `X.pcAnchors` only applies where a scene draws `X.gamingPC` itself.

## Thieves (short)

The two night thieves of the Scatolino short (`script/SCRIPT.md`). Looks in `rig/looks_thieves.js` (designs, the hood / beanie /
mask, outfits, arms, legs, shoes, the loot sack, the torch), draw functions + options + anchors in `rig/cast.js`. Sheet:
`concept/thieves.png` (`node tools/thieves_sheet.js` · `measure` = head tops · `perf`). Voices: `actor('sneak', …)` lip-syncs the
SNEAK lines, `actor('brute', …)` the BRUTE lines (kit.js SPEAKER), with blinks + auto-acting like everyone else. Every pose field,
view, `turn`, `flip`, `lean`, `lift`, `sx/sy`, `rot`, `props`, `shadow`, `volume: false`, the `acting` cycles and all ENGINE.md
faces work.

| key | look | height @ s 1 | size | shoulders |
|---|---|---|---|---|
| `sneak` | small cheeky thief kid (0.94 × the hero): charcoal pullover hoodie with the **hood up** (drawstrings, kangaroo pocket, a tiny paw-print), a black **domino mask** with eye holes — its top edge *is* his brows, so every expression reads through it —, big brown eyes, **gap-tooth grin as his neutral**, chestnut strands under the hood, grey/black striped cuffs + **fingerless gloves**, slate joggers with ribbed cuffs, black sneakers with white soles | **893** (`hood: false` **905**) | 0.85 (head 1.03) | ±94 |
| `brute` | HUGE soft-bellied thief (1.39 × the hero, much wider): navy watch-cap **beanie** with a rolled cuff + label, small kind **dot eyes** under heavy dark brows (gruff neutral: flat mouth), a big round nose, dark **stubble** + sideburns, black-and-white wide-**striped sweater**, work trousers with a knee patch, big laced **work boots**, thick black **mitts** | **1323** | 1.36 (head 0.86) | ±134 |

**Sneak options**
* `hood: false` — a messy chestnut mop, the mask knot shows, the hood lies round his neck (drawstrings on the chest).
* `flashlight: true | 0..1` — a yellow torch in his **left** hand along the forearm; the number = beam strength (a cheap pale cone, no
  filters; `beamLen` body units, default 760). Aim it with the arm (`armL / bendL`); the preset arm is `armL 30, bendL 10` (side: `armL 62`).
* `sack: true | 'full'` — a little burlap loot bag on his back on a cord across the chest (`'full'`: bulging, a coin + a gem peek out).
* `carry: (x, y, s) => svg` — he holds something. Called in his **BODY space** at the thing's **bottom-centre**, `s` = the scene's scale
  (`BR.<creature>({ x, y, s })` comes out at the cast's size — multiply `s` for a smaller one; **the light-bulb snail is 2048 tall at
  s 1 → use `s * 0.08…0.12`, `shadow: false`**). `carryHold: 'hug'` (default — both arms, in front of his chest) `| 'arm'` (tucked
  under his right arm; combines with the torch).
* `tiptoe: true | 0..1` — heels up + sneaking defaults (crouch, lean, dangling hands) that your pose fields override.
  **`sneakWalk(phase, amp)`** (exported by cast.js) = a full side-view tiptoe sneaking cycle: `draw.sneak({ ...C.sneakWalk(t * 5), x, y, s })`.

**Brute options**
* `sack: 'shoulder'` (**default**; `true` = the same) — the big burlap loot sack (patches, a faded "$", a rope tie) slung over his right
  shoulder, hanging down his back (drawn behind the body; side view: on his back, the far fist behind his neck) `| 'open'` (held open in
  front of him in both hands, the mouth up; his mitts grip the rim) `| 'held'` (dangling from his right hand; side: the near hand) `| false`.
* `occupant: (x, y, s) => svg` — something inside / peeking out of the sack mouth. Called in the **sack's own frame** (it tilts and
  jiggles with the sack) at the mouth centre, `s` = the scene's scale: `occupant: (x, y, s) => BR.scatolino({ x, y: y + 40 * s, s, t })`
  peeks his ears + eyes out (`y + 0` = he sits on the rim). With `'shoulder'` / `'held'` the neck opens (a ruffle above the fist).
* `wiggle: 0..1` — the sack bulges and jiggles with `t` (something alive inside).
* A gentle **pat**: normal pose fields — side view `sack: false, lean: -26, bodyY: 40, armL: 64, bendL: 34` puts the near mitt ≈ 430
  above the floor and ≈ 360 in front of his feet (× s): right on top of a Scatolino sitting on a ~300-tall crate / pedestal. Read it
  with `anchor('brute', pose, 'handL')`, animate `armL` ±6 for the pat. (He is too big to reach the floor: put Scatolino up on something.)

**Anchors** (screen space, for the exact pose you draw — option presets are applied first; `presetPose(key, pose)` gives the arms used)
* `anchor('sneak', pose, 'carry')` (bottom-centre of the carried thing; needs `carry` in the pose), `'torch'` (the lens / beam origin;
  pass `flashlight` in the pose), `'handL'` / `'handR'`.
* `anchor('brute', pose, 'sackMouth')` (the sack mouth = where the occupant sits; follows the wiggle), `'handL'` / `'handR'`.
* `handPos('sneak' | 'brute', pose, side)` and `headTop(key, pose)` (knows `hood: false`) work as for everyone. `HEAD_TOP.sneak 893,
  sneakNoHood 905, brute 1323`.

**Option presets own their arms** (`carry`, `flashlight`, `sack` 'shoulder' / 'open' / 'held'), like the other cast props — auto-acting
gestures move only the free arm; `freeArms: true` gives them back to you. `D.sneak / D.sneakNoHood / D.brute` are the designs; per-draw
state goes through `require('../rig/looks_thieves').STATE` (the face for the mask brows, `t`, tiptoe) — always draw through `draw.*` /
`actor()`. Props on their own: `cast.thieves.lootSack({ x, y, s, mode: 'hang' | 'open', t, wiggle, occupant, openNeck })`,
`.sackMouth(o)`, `.torch({ x, y, s, rot, k })`, `.lootBag(view, turn, full, part)`.

**Perf** (headless Chromium, 6 copies per 1920×1080 frame): sneak **8–13 ms** at s 0.5 (torch / bag / carry included) · brute **15–22 ms**
at s 0.5 (he is ~2× a hero's screen area; ≈ 6 ms with `volume: false`) · close-ups at s 1.8: 33–67 ms, ≤ 22 ms with `volume: false`.

```js
actor('sneak', t, { x: 700, y: 1500, s: 0.5, carry: (x, y, s) => BR.lampadina({ x, y, s: s * 0.1, t, shadow: false }), flashlight: 0.8 });
actor('brute', t, { x: 400, y: 1500, s: 0.5, sack: 'open', wiggle: 1, occupant: (x, y, s) => BR.scatolino({ x, y: y + 40 * s, s, t }) });
actor('sneak', t, { x, y: 1500, s: 0.5, ...C.sneakWalk(t * 5), face: 'sneaky' });   // C = require('../rig/cast')
```
