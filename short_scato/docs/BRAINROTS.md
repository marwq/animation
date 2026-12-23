# The brainrots — `rig/brainrots.js`

The stars of "What If Your BRAINROTS Came to Life?": original absurd creatures from the hero's (fictional) Roblox game
Brainrot Base, drawn in the rig's cut-out style (bold `#151515` outlines, flat colours, simple shading, no filters).
Pure functions that return SVG strings; every idle motion (bob, blink, flap, wobble, breathing) is driven by `t` —
deterministic, no randomness.

```js
const BR = require('../rig/brainrots');
BR.scatolino({ x: 960, y: 900, s: 0.5, t, pose: 'walk', face: 'determined', wet: 0.6 });
BR.draw('frigorifero', { x, y, s, t, open: 0.7 });       // same thing by key
```

Contact sheets (look at them first): `concept/brainrots_lineup.png` (everything at the same scale next to YOU),
`brainrots_expressions.png` (Scatolino's faces, poses, states), `brainrots_poses.png` (every other creature's poses and
states, crowd fodder), `brainrots_dragon.png` (the dragon's big states). Rebuild: `node tools/brainrots_sheet.js`
(`--sheet lineup,dragon`, `--out DIR`, `--perf`).

## Conventions (all creatures)

- **Call forms:** `BR.<key>({ x, y, s, t, ...opts })` or `BR.<key>(x, y, s, opts)` or `BR.draw(key, opts)`.
- **`(x, y)` = the feet / bottom-centre on the ground** (exceptions are listed per pose: the flying sock hovers above it,
  the dragon's big poses use the body centre, a ring centre, a roof top or a screen centre).
- **`s` = the same `s` as the actors** (`actor('you', t, { s })`: the hero is ≈ 950 tall at s 1, 475 px at s 0.5), so
  every creature has its true size next to the cast. Heights below are in hero units at s 1.
- **`t`** = absolute video seconds (or any clock) — drives every idle. Give two copies of the same creature a different
  `seed` (or offset `t`) so they don't blink in unison.
- **`flip: true`** mirrors the facing direction. Default facing: screen-left (like the rig's side view).
- **`pose`**: any string is accepted — unknown poses fall back to the creature's idle (never throws). The kit's generic
  poses work everywhere: `'idle'`, `'card'` (portrait), `'belt'` (riding the conveyor belt), `'held'` (carried over
  someone's head: shocked face, no shadow; Scatolino's legs dangle), `'scared'`, `'happy'` (idle + that face).
- **`shadow: false`** removes the floor shadow; **`lod: 0`** forces the cheap version (each creature switches to it by
  itself below a small `s`).
- Static gradients: none (`BR.DEFS` is empty) — everything is inline flat colour.

## Registry, sizes, anchors

| key | name (`BR.ALL[key].name`) | rarity | $/s | height (s 1) | × hero | bbox w |
|---|---|---|---:|---:|---:|---:|
| `scatolino` | Scatolino Gattolino | Common | 1 | 114 | 0.12 | 103 |
| `pancakini` | Pancakini Pinguino | Rare | 25 | 293 | 0.31 | 260 |
| `calzino` | Calzino Volante | Epic | 300 | 285 (wing tips) | 0.30 | 441 |
| `frigorifero` | Frigorifero Rex | Legendary | 2,500 | 1500 | 1.58 | 1390 (incl. tail) |
| `lampadina` | Lampadina Lumacona | Mythic | 40,000 | 2048 | 2.16 | 2517 |
| `spaghettone` | Spaghettone Dragone | SECRET | 1,000,000 | 2741 (sitting) | 2.89 | 2840 |
| `spaghettino` | Spaghettino (baby dragon) | SECRET | 1 | 149 | 0.16 | 125 |
| `tostapane` | Tostapane Tigrino | Common | 5 | 208 | 0.22 | 300 |
| `gommarello` | Gommarello | Common | 2 | 186 | 0.20 | 160 |
| `pizzapollo` | Pizzapollo | Rare | 15 | 213 | 0.22 | 372 |
| `ombrellino` | Ombrellino Fenicottero | Rare | 40 | 420 | 0.44 | 298 |
| `cactusko` | Cactusko | Epic | 150 | 309 | 0.33 | 227 |

- `BR.ALL[key]` (= `BR.INFO`) → `{ key, name, chant, rarity, perSec, h, w, height (× hero), cx, bbox, color }`;
  `BR.KEYS`, `BR.CROWD` (the five fodder keys), `BR.RARITY` (`Common #B8BEC8 · Rare #3D8BFF · Epic #A24BFF ·
  Legendary #FFB020 · Mythic #FF3D6E · SECRET #151515`), `BR.RAINBOW` (SECRET trim colours). The kit (`scenes/brkit.js`,
  docs/BRKIT.md) uses the same colours and draws cards / chant banners / counters / belts through this rig.
- `BR.SIZE[key]` → `{ w, h, cx, bbox }`, `BR.BBOX[key]` → `[x0, y0, x1, y1]` at s 1 relative to the feet (measured; the
  fridge's tail and the dragon's head make them off-centre).
- `BR.fit(key, { x, y, w, h, t, ...opts })` draws the creature fitted and centred in a box whose bottom-centre is (x, y)
  (pose `'card'` unless you pass one; `scale` extra factor). `BR.fitScale(key, w, h)` returns that s.
- **Anchors** — `BR.anchor(key, opts, which)` → `{ x, y }` in the same space as `opts.x/opts.y` (pass the same opts you
  draw with; pose / s / flip / hop matter), `BR.anchors(key, opts)` → all of them:
  - `'coin'` — where coins pop out (just above the head) · `'head'` — top of the head (ears, butter pat, bulb top,
    the fork crest…) · `'card'` — a spot for a card / name plate / `$/s` counter above · `'mouth'` · `'belt'` — the
    contact point on a belt surface (= (x, y)) · `'center'`.
  - per pose where it matters: the sock's `'hang'` (coin above the bar, mouth at the bottom), the dragon's `'fly'`,
    `'coil'`, `'perch'`, the penguin's `'slide'`, Spaghettino in the `'mug'`.

## Scatolino Gattolino — the heart of the story

`BR.scatolino({ x, y, s, t, pose, face, look, turn, flip, flat, flatAxis, wet, dusty, crumple, hat, squeak, talk, ears, tail, blink, lean, hop, bed, blanket, peek, lod, shadow, seed })`

A tiny, slightly crumpled cardboard box-cat: the front face is his face (big glossy eyes, ω mouth, pink nose, marker
whiskers, blush), the front flaps are cut into cat ears, a tape strip across the top (with a tab over his "forehead"), a
red **MEOW** stamp and THIS-SIDE-UP arrows on the sides, four stubby legs with mitten paws, a folded cardboard-strip tail.
Drawn as a real 3/4 box (`turn`), so he can turn continuously. **≈ 114 tall, 103 wide at s 1 — 0.12 of the hero: he
fits in a hood.** For close-ups use a big s (s 3 ≈ 340 px tall); below s 0.32 he switches to the cheap LOD (bean eyes).

- **pose:** `'stand'` (default; breathing, ear twitch, tail sway) · `'walk'` (t drives a diagonal-pair walk cycle, box
  bob + roll; faces screen-left, `flip` → right; **move him ≈ 38·s px/s** to keep the feet planted — faster is fine for
  comedy) · `'hop'` (`hop` 0..1 = one jump: crouch → air (rises ≈ 60·s) → squash landing; without `hop` it loops from t)
  · `'sit'` (box down, front paws peeking, tail curled round the front) · `'wave'` (the near front paw up, waving with t)
  · `'belt'` (riding the belt: turns and looks around) · `'card'` · `'held'` (legs dangle) · `'sleep'` (below).
- **face:** `happy` (default) `neutral joy curious sad crying tired determined proud sleepy asleep shocked scared love
  excited polite smug grumpy confused squish` — or an object `{ name, eye: { type, pupil, upper, lower, tilt, look, gloss },
  mouth, brows: 'sad'|'firm'|pathD, blush 0..1, ears: [angL, foldL, angR, foldR, stretch], fx: ['tears','sweat',
  'bags','zzz','sparkles','hearts','anger','question','exclaim'] }`. Eye types `open happy closed heart star squeeze x`;
  mouths `w smile open o O frown wobble flat pant yawn smug none`. `BR.SCA_FACE` has the table.
- `look: [x, y]` (−1..1) eye direction · `turn` −1..1 (yaw; − faces screen-left; default −0.32) · `lean` degrees ·
  `ears`: number 0..1 (droop) or the array above · `tail: false` · `blink` 0..1 override (default: automatic).
- **`flat` 0..1** — folds flat like cardboard: `flatAxis: 'x'` (default) = a thin vertical sheet that slips between
  cage bars (accordion creases, squished `><` face that bulges over the edges); `'y'` = pancaked to slide under a door.
- **`wet` 0..1** — soggy darker cardboard, absorbed-water band, droopy ears, drips falling from the corners, a puddle;
  **`dusty` 0..1** — grey smudges (+ dust puffs at the feet while walking); `crumple` 0..1 (dents, default 0.35).
- **`hat`:** `'tea'` (pink tea-party hat with a daisy + feather) · `'top'` · `'party'` · `'crown'`.
- **Speaking.** By default (`talk: true`) his mouth follows SCATOLINO's voice lines by itself (`BR.speaking`), and while
  he speaks an unset `face` comes from the line's tag (curious / joy / polite / sad / tired). Pass `squeak` 0..1 to
  drive the mouth yourself, `talk: false` to keep it shut. His lines: `03.4` "Sca-to-li-no?" (curious), `04.6` (happy),
  `04.9` (polite), `07.7` "Sca... to... li... no..." (sad), `09.8` (tired), `11.7` (happy).
- **`pose: 'sleep'`** = Lulu's shoe-box bed (`BR.scatolinoBed(opts)` is the same): pink box with white "SHOES", lid propped
  as a headboard (white heart), pillow, a blue dotted dish-towel blanket; he sleeps under it at his true size with only
  his ears out (zzz, breathing). ≈ 240 wide at s 1 — the same box (size + look) as `X.shoeboxBed` in `rig/extras.js`,
  the one Lulu carries. `peek` 0..1 lifts his eyes over the blanket (face `'sleepy'` → `'happy'`). `bed: false` → only
  him + the blanket over him (≈ 170 wide); add `blanket: false` → only him. In Lulu's box (docs/CAST.md):
  `X.shoeboxBed({ x, y, s, part: 'back' })` + `BR.scatolino({ pose: 'sleep', bed: false, x: b[0], y: b[1], s, t })` +
  `X.shoeboxBed({ x, y, s, part: 'front', blanket: false })` with `b = X.toSpace({ x, y, s }, X.SHOEBOX.bed)`.

### `BR.speaking(t, speaker = 'SCATOLINO')` → 0..1

Mouth opening from the voice timeline (`scenes/vo.js` — the same track that lip-syncs the cast). Words like
"Sca-to-li-NO!" are split into syllables (the last one held longer, shouted syllables open wider); each syllable opens
and closes the mouth once; 0 outside his lines. Use it for anything that should "talk" with him (`BR.scatolinoFace(t)`
gives the line's tag face). Any speaker works, e.g. a creature that should flap along with the CHANT.

## Pancakini Pinguino (Rare)

`BR.pancakini({ x, y, s, t, pose, face, look, flip, wobble, beak, speaker, syrup, lod, shadow })`

A penguin made of eight stacked pancakes in an egg profile (they sway one after another like a jelly tower), a
whipped-cream belly, a maple-syrup glaze = his dark cap (V between the eyes) with drips down both flanks, blueberry
eyes, an orange beak, pancake flippers, a melting butter-pat hat. ≈ 293 tall (0.31 × hero).
- pose `'stand'` · `'waddle'` (`'walk'` works too; side-to-side rocking, feet lift; ≈ 90·s px/s looks right) · `'wave'`
  (right flipper) · `'slide'` (belly-slide head-first, facing screen-left, (x, y) = belly on the ground; lay a trail
  behind him with **`BR.syrupTrail(points, { w = 60, s, k })`** — points in screen space, `k` 0..1 how much is laid).
- face `happy` (default) `joy excited shocked scared sad sleepy proud`; `beak` 0..1 opens the beak (or `speaker: 'X'` to
  flap with a voice), `wobble` amplitude (default 1), `syrup: false`.

## Calzino Volante (Epic)

`BR.calzino({ x, y, s, t, pose, face, flip, flap, stink, mouth, bar, lod, shadow })`

A purple/mint striped tube sock worn like a puppet: the coral toe is the head (the jaw opens, two little fangs, rattling
googly eyes on top), bat wings sprout from the heel, the open cuff at the back puffs the green stink like an exhaust.
≈ 441 × 285 at s 1 (body ≈ 300 long).
- pose `'fly'` (default; (x, y) = the ground point under it, the body hovers ≈ 40–150 above; wings flap 2.4 Hz from t)
  · `'dive'` (nose-down swoop, wings swept back, speed lines) · `'hang'` (upside down like a bat, the cuff folded over a
  bar — **(x, y) = the bar**; wings wrapped round like a cloak, dozing zzz; `bar: false` hides the drawn bar) ·
  `'curl'` (curled up happily on the ground, hearts — put **`BR.plainSock({ x, y, s, rot, col, stripe, curl })`**
  around him for the sock drawer) · `'belt'` · `'card'`.
- face `happy` (default) `grin joy sleepy shocked sneaky love`; `mouth` 0..1; `flap` = wing phase override (radians);
  **`stink` 0..1** (default 0.6) green puffs + wavy lines.

## Frigorifero Rex (Legendary)

`BR.frigorifero({ x, y, s, t, pose, face, turn, flip, open, chomp, eat, food, burp, brow, look, magnets, interior, lod, shadow })`

A retro mint fridge on thick T-rex legs. The freezer door is the head (big eyes, vent nostrils, a REX badge) and **the
chrome handle is his eyebrow**; **the main door is the jaw** — hinged at the bottom it drops open like a mouth: ice-cube
teeth top and bottom, a pink tongue on the bottom shelf, lit shelves of food (milk, cheese, jelly, a drumstick, eggs,
soda). Fridge magnets are his scales; tiny T-rex arms, dorsal plates, a tail that ends in the power cord + plug.
≈ 1500 tall (1.58 × hero), 3/4 view facing screen-left (`turn` −1..1, `flip`).
- pose `'stand'` (default; breathing, arms twiddle, drool) · `'stomp'` (`'walk'` works; heavy walk cycle, ≈ 240·s px/s)
  · `'roar'` (jaw wide open, angry) · `'belt'` · `'card'`.
- **`open` 0..1** opens the jaw · `chomp: true` chomps from t · **`eat` 0..1 + `food: svg`** (authored around 0,0 at
  hero scale): the item flies in from the side, the jaw opens wide, the item shrinks into the mouth and the jaw snaps shut
  at 1 (face → `'satisfied'`) · **`burp` 0..1**: cloud + "BURP!" + an ice-cream stick spinning out.
- face `hungry` (default) `happy satisfied angry chomp shocked sleepy sad`; `brow` −1..1 raises the handle-eyebrow;
  `magnets` = shuffle the magnet set (int); `interior: false` skips the food.
- **`BR.toothMarks({ x, y, s, w, rot, col, n })`** — bite marks for an ordinary fridge (SC 11): a darker bitten edge
  with U-shaped dents along an arc; `w` = bite width, `col` = that fridge's colour.

## Lampadina Lumacona (Mythic)

`BR.lampadina({ x, y, s, t, pose, face, glow, flip, look, munch, flower, pool, lod, shadow })`

A giant sleepy periwinkle snail whose shell is a light bulb screwed into its back (the snail is the socket); inside the
glass the filament is coiled like a snail shell. Eyes on long stalks, lazy lids. **≈ 2048 tall to the bulb top (2.16 ×
hero), ≈ 2500 long.** Faces screen-left.
- **`glow` 0..1** switches the bulb on: warm yellow glass, white-hot spiral filament, a stack of four translucent halo
  rings (cheap glow — no filters), a warm patch on its back; `pool: true` adds a light pool on the ground. Flicker it by
  animating `glow` (e.g. `glow: Math.floor(t * 6) % 2`).
- pose `'glide'` (default; ripple along the sole, head bob, stalks sway — slide it ≈ 60·s px/s) · `'stand'` · `'card'`.
- face `sleepy` (default) `happy munch surprised asleep smug`; `munch` 0..1 override, `flower: true` = a petunia
  sticking out of its mouth while munching.
- **`BR.slimeTrail(points, { w = 200, s, k, glow })`** — glossy translucent trail on the ground behind it.

## Spaghettone Dragone (SECRET) + Spaghettino

`BR.spaghettone({ x, y, s, t, pose, face, breath, jaw, flip, wings, wingScale, silhouette, eyeGlow, layer, lod, thick, headScale, ... })`

A huge serpentine dragon made of a bundle of spaghetti: noodle strands along the body, tomato-sauce splotches and
meatball chunks, loose noodle loops, **meatball eyes** (a painted eye on each), a **fork stuck in its head as a crest**,
**basil-leaf wings**, long single-noodle whiskers, a sauce splat on its head, parmesan specks, the tail twirled round a
fork. Body ≈ 340 thick at s 1 (a third of the hero); the head ≈ 900 long. Lines get thicker automatically at tiny s.

| pose | (x, y) is | notes |
|---|---|---|
| `'sit'` (default, = `'card'`) | ground centre | one big loop on the ground, the body rises in an S to the head; ≈ 2840 × 2741 |
| `'fly'` | body centre | serpentine flight, travelling wave from t, wings flap; ≈ 5000 long; `amp` wave size; `flip` → flies right |
| `'coil'` | centre of the ring | wraps a house: `ring: { rx: 1150, ry: 300, turns: 1.6, rise: 700 }` (local units); head above the roof, tail hangs to the ground. Draw `layer: 'back'` BEFORE the house and `layer: 'front'` AFTER it |
| `'perch'` | roof top centre | two loops on the roof, neck up (head ≈ 2000 above), tail hanging down the facade `hang` (default 1100); `layer` to tuck the far side of the loops behind a spire |
| `'squeeze'` | screen centre | pushing out of a monitor: `squeeze` 0..1, `screen: { w, h }` in local units (= screen px / s) — the noodle mass churning inside is clipped to the screen; the head grows as it comes out. Draw the monitor frame first, the dragon after |
| `'slurp'` | the screen point it is sucked into | `slurp` 0..1; `path: [[x, y], …]` the curve it lies along from the screen outward (local units; default an S up-left); the tail goes in first and thins, the free end whips, the head goes in last (face `'surprised'`) |
| `'peek'` | head centre | just the head + a thick neck going off to the right (a meatball eye at the window); `headAng` degrees |
| any, with `spine: [[x, y], …]` | — | your own spine, head → tail (local units); `z: [...]` per point (≥ 0 front) for layering |

- `face`: `grin` (default) `roar hungry happy surprised sleepy sneeze angry`; `jaw` 0..1 override.
- **`breath` 0..1** — parmesan snow: puffs + ~40 tumbling flakes streaming from the mouth (face → `'roar'`).
- **`silhouette: true | '#colour'`** — one flat dark shape (default `#1A1030`) with glowing meatball eyes — for the moon
  shot (`eyeGlow` 0..1 also lights the eyes in colour).
- `layer: 'back' | 'front' | 'all'`; `wings: false`, `wingScale` (default 1.45, 1.9 in flight), `thick` (body radius ×),
  `headScale` (default 1.5).

`BR.spaghettino({ x, y, s, t, pose, face, mug, mugText, pop, sneeze, flip, lod, shadow })` — the baby: a chubby noodle
hatchling, huge meatball eyes, a three-prong fork crest, little basil wings, a tail that curls up. ≈ 149 tall (0.16 ×).
- pose `'sit'` (default) · **`'mug'`** — in a coffee mug ((x, y) = the mug's bottom; the mug is ≈ 75 tall at s 1 and
  reads "WORLD'S OKAYEST DAD" — `mugText`; `mug: false` = no mug, then (x, y) = the coffee surface): **`pop` 0..1**
  rises out of the coffee (overshoot + coffee drops), noodle arms on the rim · `'fly'` · `'card'`.
- **`sneeze` 0..1** — wind-up (head back, `><`) → ACHOO! (0.4–0.55) → a parmesan burst flying forward → happy.
- face `happy` (default) `curious joy sleepy shocked`.

## Crowd fodder (a town overrun by hundreds)

`BR.tostapane / gommarello / pizzapollo / ombrellino / cactusko({ x, y, s, t, pose: 'idle' | 'walk', flip, col, seed, lod, shadow })`

- **Tostapane Tigrino** — a striped orange toaster-tiger; two toast slices for ears that pop up now and then, a striped
  power-cord tail, four stubby feet.
- **Gommarello** — a bouncing bubblegum blob blowing a bubble that grows and pops (walk = bigger hops).
- **Pizzapollo** — a chubby chicken flapping pizza-slice wings (pepperoni).
- **Ombrellino Fenicottero** — a pink umbrella-flamingo: the canopy is its body, the shaft its one long leg (the other
  tucked), an S-neck with a black-tipped beak (walk = one-leg hops).
- **Cactusko** — a cactus in an ushanka (flaps bounce) hopping in its terracotta pot, a pink flower on one arm.
- `lod` defaults to 0 below s 0.35 (a handful of shapes). Walking speed: anything ≈ 80–160·s px/s.
- **`BR.crowd(i, { x, y, s, t, pose, flip })`** — the i-th crowd creature: type = i % 5, colour variant
  (`BR.CROWD_COLS`) and phase from i — deterministic, so a crowd is a simple loop:
  `for (let i = 0; i < 120; i++) o += BR.crowd(i, { x: …, y: …, s: 0.25, t, pose: i % 3 ? 'walk' : 'idle', flip: i % 2 === 0 });`

## Performance (`node tools/brainrots_sheet.js --perf`: browser render time minus an empty frame, 1920×1080)

| case | JS build | render |
|---|---:|---:|
| Scatolino close-up (s 4) / walking wet (s 1) | 0.6 / 0.4 ms | ≈ 4 / ≈ 2 ms |
| Pancakini (s 1.5) | 0.4 ms | ≈ 10 ms |
| Calzino (s 1.5) | 0.3 ms | ≈ 11–14 ms |
| Frigorifero open (s 0.6, ≈ 900 px tall) | 0.6–0.9 ms | ≈ 12–16 ms |
| Lampadina glowing + pool (s 0.45) | 0.4 ms | ≈ 16 ms (big translucent halo areas) |
| Spaghettone sit / coil both layers (s 0.4) | 1.6 / 2.2 ms | ≈ 27 / 28 ms |
| Spaghettone fly + breath (s 0.35) / head close-up (s 1.2) | 1.1 / 1.0 ms | ≈ 18 / 22 ms |
| Spaghettino in the mug, sneezing (s 3) | 0.3 ms | ≈ 11 ms |
| crowd fodder at s 0.25 (lod 0), per creature | 0.03 ms | ≈ 0.45 ms |
| crowd fodder at s 0.8 (full detail), per creature | 0.05 ms | ≈ 1.5 ms |

(The numbers wobble by a few ms between runs.) No filters, masks or blend modes; a few small clipPaths per creature
(eyes, the fridge interior, the dragon's body runs). Big glows are stacked translucent shapes — the snail's halo is the
most expensive thing here; don't stack several glowing snails at full size.

## Recipes

**Scatolino's walk home (SC 09).** Tiny and stubborn through the chaos: walk him across with `pose: 'walk'`, rising
`wet`/`dusty`, `face: 'determined'` (or `'tired'` near the end), and keep him small against the giants (same s as them).
```js
const k = K.seg(t, a, b);                                   // a..b from L('09.x').a / .b
o += BR.frigorifero({ x: 1100, y: 980, s: 0.45, t, pose: 'stomp' });
o += BR.scatolino({ x: lerp(1700, 300, k), y: 990, s: 0.45, t, pose: 'walk', face: 'determined', wet: k, dusty: 0.5 * k });
```
Under the fridge's legs: draw the fridge, then him (he is ≈ 52 px at s 0.45 — push in with the camera rather than
scaling him alone). Across the coin river on the penguin's back: draw `BR.pancakini({ pose: 'slide' })`, then Scatolino
`pose: 'sit'` on top of him at (x + 40·s, y − 220·s). The knock at the door: `pose: 'sit'`, `wet: 1`,
`face: 'tired'` — his line `09.8` animates the mouth by itself. Through the cage bars: animate `flat` 0 → 1 → 0 while
moving him across the bars (`flatAxis: 'x'`).

**The fridge eating a fridge (SC 04).** Draw the kitchen fridge as the `food` (authored around 0,0 at hero scale — the
item is scaled with the creature and shrinks into the mouth), drive `eat` from the words, then burp:
```js
const k = K.seg(t, L('04.x').word('…').t0, L('04.x').word('…').t0 + 1.4);
o += BR.frigorifero({ x: 700, y: 1000, s: 0.5, t, eat: k, food: S.g(kitchenFridgeSvg, 'scale(0.6)') });
// afterwards: BR.frigorifero({ ..., burp: K.seg(t, b0, b0 + 1.2) }) — then Dad puts the milk in: open: 0.6, face: 'happy'
```
SC 11's leftover: `BR.toothMarks({ x, y, s, w: 160, rot: -90, col: '#E9EEF4' })` on the edge of the ordinary fridge.

**The sock in the sock drawer (SC 03).** Inside the open drawer (house set), lay a few `BR.plainSock`s and the sock with
`pose: 'curl'` (hearts, closed happy eyes, `stink: 0.3`); before that it flies in (`pose: 'fly'`) and dives
(`pose: 'dive'`). SC 04 morning: `pose: 'hang'` from the curtain rod (`bar: false` if the set draws the rod).

**The snail switching the street lights (SC 01 / 06).** Flip `glow` on the beats of the line and switch the set's
lamps / windows in sync:
```js
const w = ['off', 'on', 'off'].map((x, i) => L('06.x').word(x).t0);   // pick the real words / repeats (word(w, n))
const on = t < w[0] ? 1 : t < w[1] ? 0 : t < w[2] ? 1 : 0;
o += BR.lampadina({ x, y, s: 0.3, t, glow: on * (0.85 + 0.15 * Math.sin(t * 40)), pool: true, face: on ? 'happy' : 'sleepy' });
```
Leave a `BR.slimeTrail` behind it; SC 04's petunias: `face: 'munch', flower: true`.

**The dragon on City Hall (SC 08).** `pose: 'perch'` with (x, y) = the roof's top centre, `hang` = how far the tail hangs
down the facade, `breath` for the parmesan snow; if a spire/dome stands in front of the far side of the loops, draw
`layer: 'back'` before it and `layer: 'front'` after it.
```js
o += BR.spaghettone({ x: hall.roofX, y: hall.roofY, s: 0.16, t, pose: 'perch', hang: 900, breath: K.bump(t, a, b) });
```
Across the moon (SC 01): `pose: 'fly', silhouette: true` at a small s, moving x with t. Coiled round the house (SC 08):
`pose: 'coil'` back layer → house → front layer. Out of the monitor (SC 08): `pose: 'squeeze', squeeze: k, screen: { w:
screenW / s, h: screenH / s }` — then it breaks through the roof. Rebirth (SC 10): `pose: 'slurp', slurp: k` with a
`path` from the screen up into the sky (local units); at `slurp` 1 nothing is left. The finale (SC 12):
`BR.spaghettino({ pose: 'mug', pop, sneeze })` in Dad's mug.

## Files

- `rig/brainrots.js` — the creatures (this doc). Shared helpers are exported too: `boxCam` (3/4 box projection used by
  Scatolino and the fridge), `spineFrom` / `tubeEdges` / `tubePath` (tubes: the sock, the noodles), `blinkAt`, `POSES`.
- `tools/brainrots_sheet.js` — the concept sheets + `--perf` (`BR_DEV=path` draws from a development copy).
- `concept/brainrots_lineup.png`, `brainrots_expressions.png`, `brainrots_poses.png`, `brainrots_dragon.png`.
