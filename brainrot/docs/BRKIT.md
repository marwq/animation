# Brainrot Base kit — `scenes/brkit.js`

The game + money device of "What If Your BRAINROTS Came to Life?": the in-game **Brainrot Base** screen, brainrot **cards**
and **rarities**, the **name chant** banner, **$/s counters** and every kind of **coin** (pops, flights, fountains, rain, piles,
floods, rivers, the big cash counter), the real-world **conveyor belt** (also coming out of the monitor), the base **lock
timer**, **STOLEN!**, alarms and lasers, **NEXT SPAWN**, **LUCKY HOUR**, the **Secret warning**, the **trade** window with
"W or L?", the **rental** tag, the **REBIRTH** dialog / wave / reward, the **TV news** frame and the game's **SYSTEM** pop-ups.

Pure functions returning SVG strings, deterministic in their inputs (all randomness = `hash(seed)`).

```js
const B = require('./brkit');            // DEFS (ids bk*) are loaded by scenes/main.js automatically
const BR = require('../rig/brainrots');  // the creatures themselves (docs/BRAINROTS.md) — B draws them through BR
```

Contact sheets (look at them first): `concept/brkit.png` (four in-context shots) and `concept/brkit_belt.png`,
`brkit_money.png`, `brkit_cards.png`, `brkit_chant.png` (a time strip of the chant), `brkit_game.png`, `brkit_base.png`,
`brkit_deal.png` (trade · rental · rebirth · news). Rebuild: see the end.

## Ground rules

- **The look: "candy jelly".** Every panel / button / chip is a chunky jelly: a darker **lip** under it (3D base), a white
  **gloss** band at the top, a thick ink outline (`#151515`, 5–8 px), often candy **stripes** (`url(#bkStripe)`). Brand colours
  (`B.P`): bubble-gum **pink** `#FF5FA8` + **grape** purple `#5A2EA6` (panels use the `bkPanel` gradient), **lime/green**
  money (`#2FBF4F` chips, `url(#bkTxtGreen)` numbers), **gold** coins `#FFC93C`. Titles in Lilita One with an ink drop
  (`B.chunky`), UI in Fredoka 700. It is deliberately unlike the older kits (Cube City navy glass, Reality HUD holo glass).
- **Rarities** (`B.RAR`, keep them everywhere): Common `#B8BEC8` · Rare `#3D8BFF` · Epic `#A24BFF` · Legendary `#FFB020` ·
  Mythic `#FF3D6E` · **SECRET = animated rainbow on black** (`B.rarCol(r, t)` gives the cycling colour, `B.rainbowAt(u)`).
  Any helper takes `rarity` as `'common' | 'Common' | 'COMMON' | …`. Legendary and up get a pulsing aura on cards/pedestals.
- **Creatures.** `B.INFO[key]` = `{ name, rarity, perSec, ability }` (mirrors `BR.ALL`): `scatolino` Common $1 · `pancakini`
  Rare $25 · `calzino` Epic $300 · `frigorifero` Legendary $2,500 · `lampadina` Mythic $40,000 · `spaghettone` SECRET $1,000,000 ·
  `spaghettino` · crowd `tostapane gommarello pizzapollo ombrellino cactusko`. `B.info(key)` merges both tables.
  B draws them with **`B.creature(key, { x, y, s, t, pose })`** (= `BR.draw`, feet at x, y, actor scale) and
  **`B.creatureFit(key, { x, y, w, h, t })`** (= `BR.fit`, fitted into a box: centre x, bottom y). `B.fitHeight(key, w, h)` =
  how tall the fitted creature really is (put counters right above it). `B.anchor(key, pose, 'coin'|'head'|'card'|'mouth'|'belt')`
  = `BR.anchor` (where coins pop, where a card/label goes). If `rig/brainrots.js` fails to load, simple placeholders are drawn.
- **Units.** Plain screen px at `s: 1` for the 1920×1080 frame. Draw screen-space UI (system pop-ups, banners, alarm, wave,
  news) **outside** your camera `view()`; draw world things (belt, coins, piles, floods, counters over creatures, nameplates,
  lock sign over the door) **inside** it at world coordinates so they move/zoom with the camera.
- **Time.** Animated helpers take `k` (0..1 pop-in, overshoot built in), `out` (0..1 leave), `age` (seconds since an event)
  and/or `t` (the clock: bobbing, shimmer, chase lights, rhythms). Derive them from the voice — never hard-code seconds:
  `k: seg(t, L(id).a - 0.3, L(id).a)`, `age: t - L(id).word('dollar').t0`.
- **Money text.** `B.money(2500)` → `$2,500`, `B.money(40000, true)` → `$40K`, `B.money(847e6, true)` → `$847M`;
  `B.perSecText(25)` → `$25/s`.
- **Cost.** No filters, masks or blend modes. Coins are `<use>` clones of one symbol (`#bkCoin`, 4 shapes; `#bkCoinS` LOD
  for r < 13) — 100 coins ≈ 17 ms of Chromium. Coin heaps / floods are a **pattern** (`#bkCoinPat`) + a few loose coins.
  Every coin system caps itself at ≤ 120 drawn coins. Perf table at the end.

---

## 1. The game screen

### `B.gameScreen({ t, w, h, base, cash, cashFrom, cashRoll, belt, lockTimer, event, eventSec, stolen, players, hero, cam, detail, center, hud, rebirthBtn, title, playerList, beltSpeed })`
Brainrot Base, the in-game view. Authored at 1920×1080 and scaled into `w × h` — use it full-screen, or as a **monitor
screen function**:
```js
X.gamingPC({ x, y, s, t, screen: (w, h) => B.gameScreen({ t, w, h, detail: 'lo' }) })          // rig/extras devices: box at (0,0)
H.bedroom(t, { screen: (w, h) => B.gameScreen({ t, w, h, detail: 'lo', center: true }) })      // sets_house screens: centred box
```
What's in it: sky (day / Lucky-Hour night / Secret red) + drifting clouds, the long **conveyor** out of a **SPAWN** portal with
creatures riding it (rarity glow + yellow price tags), the player's **base**: a candy-checker platform with **8 numbered
pedestals** (back row 1–4, front row 5–8; creature on each, its **$/s counter**, coins popping on a 1 s rhythm), the base
**gate** (pink force field while locked, hazard stripe when open), chibi players walking about, YOUR avatar in front, and the
HUD: **CASH** counter (+ total $/s), **LOCK BASE** button with the timer ring (`0:42`; orange under 5 s, red **OPEN!**),
**PLAYERS** list, a rainbow **REBIRTH** button, the logo, and the event banner.

| option | meaning |
|---|---|
| `base` | `[{ key, rarity?, perSec? }]` in pedestal order; `null` entries = empty "+" pedestals. Default = the hero's base: Scatolino on **#1**, 2 Legendaries, 1 Mythic, an Epic, a Rare, 2 Commons. After REBIRTH: `[{ key: 'scatolino' }, null, null, null, null, null, null, null]` |
| `cash` / `cashFrom` + `cashRoll` | the CASH number; roll it with `cashRoll` 0..1 |
| `belt` | riders `[{ key, x, price? }]` at screen x 0..1920 — move `x` with t yourself (`x: (t - t0) * 120 + 150`). Default: three riders drifting by |
| `lockTimer` | seconds left (number) or `{ value, state: 'locked' \| 'open' }` |
| `event` | `null` · `'lucky'` (night sky, rainbow belt, LUCKY HOUR banner) · `'luckySoon'` (+ `eventSec` → "STARTS IN 0:10", SC12) · `'secret'` (red sky, red belt, WARNING banner) |
| `stolen` | 0..1 or `{ k, what, by }` → red alarm (`baseAlarm`) + `stolenBanner` |
| `players` | `[{ who, i, x, y, run, carry, face, name, flip, s }]` chibi avatars in game coords (feet). Chase stealing: `{ who: 'chase', x, y: 700, run: t * 12, carry: 'pancakini', face: 'smug' }`. Passing `players` turns off the two default walkers. `hero: false` hides your avatar |
| `cam` | `{ x, y, zoom }` — push into the game world (HUD stays). Pedestal #1 close-up: `{ x: 560, y: 520, zoom: 2.2 }` |
| `detail` | `'lo'` for small screens: no coin pops / price tags / clouds (≈ 23 ms instead of 52) |
| `hud: false`, `rebirthBtn: false`, `title: false` | hide parts |

`B.BASE_SLOTS` = the 8 pedestal positions `[x, y, scale]` (game coords) if you want to draw your own thing on one.
Building blocks: `B.pedestal(x, y, ps, { n, rarity, t, empty })`, `B.cloud(x, y, s)`, `B.logo({ x, y, s, t, k })`,
`B.brainIcon(x, y, s, { face, crown, t })`.

### `B.chibiAvatar({ x, y, s, t, who, i, run, carry, face, name, tag, flip, look, wave, sneak })`
A blocky chibi **game avatar** (≈ 230 px tall at s 1, feet at x, y) — for in-game players, not the real cast.
`who`: `'you'` (orange bowl cut, red jacket) · `'chase'` (backwards cap, lightning windbreaker, nametag **xX_Chase_Xx**) ·
`'mia'` (puffs, glasses) · `'dad'` (beard, glasses up) · `'lulu'` (palm-tree pigtails) · `'player'` + `i` (random stable
looks/names) · or a colour object `{ skin, hair, top, shirt, legs, hairStyle, name, tagCol }`. `run` = leg phase (`t * 12`) or
null; `carry` = creature key held over the head (arms up); `face` `'happy' | 'smug' | 'sneaky' | 'shock'`; `sneak` 0..1 crouch;
`wave` 0..1; `tag: false` hides the nametag.

---

## 2. Cards & rarities

### `B.card({ key, name, rarity, perSec, ability, abilityNew, flip, k, out, back, x, y, s, rot, t, art, no, shine, glow, seed })`
The brainrot card, **400 × 560 at s 1**, centre (x, y): rarity jelly frame (stripes), a portrait window with spinning rays and
the creature (`art` = your own svg instead), the rarity **ribbon**, the NAME (two lines when long), the green **$/s chip**, the
**ABILITY** row and a "No. 001" footer + a sheen sweeping every ~3.5 s.
- `flip` 0..1 — the ability row flips over (cos squash): **"???" → `abilityNew`** ("FITS ANYWHERE" for Scatolino) with a
  white flash, a gold glow, sparkles and a red **NEW!** star. Run it over ~0.6 s on "He fits... anywhere" (SC09).
- `k` 0..1 — flies up from below, rotates, overshoots, white flash (~0.5 s). `out` flies it away. `back` 1 → 0 = the card
  turns over from its back (pink brain + "?"); good for a reveal.
- Legendary / Mythic / SECRET get a pulsing aura + rays behind (`glow` 0..1 overrides). SECRET = black card, rainbow rim and
  letters, twinkles.

### `B.nameplate({ key, name, rarity, perSec, x, y, s, k, out, t, tail })`
The compact **in-world card** over a creature — "CALZINO VOLANTE · EPIC · $300/s": name on a grape pill with a rarity rim,
a rarity chip + $/s chip hanging under it, a tail pointing down to (x, y). Put it at the creature's
`B.anchor(key, pose, 'card')`. Slams in with overshoot + white flash.

### `B.rarityBadge({ rarity, x, y, s, t, size, text })` · `B.moneyChip(x, y, value, { size, t, short, suffix })`
The small rarity chip (SECRET: black + rainbow letters) and the green coin + "$300/s" chip (value may be a string).

### `B.rarityLadder({ k, t, x, y, s, at, hi, keys })`
Common → Rare → Epic → Legendary → Mythic → **SECRET**: six tiles (≈ 1830 px wide at s 1) fly in one by one with chevrons
between them; each shows its creature, rarity name and 1–5 stars; the SECRET tile is black with a rainbow rim, a "?"
silhouette and a red **0 OWNERS** sticker. `k` 0..1 over all six, or **`at: [t0..t5]`** absolute times to sync each tile to
the spoken word (SC02 `02a.2`). `hi` = index to lift + glow.

---

## 3. The name chant

### `B.chant({ line | text, rarity, t, t0, t1, words, x, y, s, rot, style, hold, out, fade, rays })`
The dramatic announcer banner: the first word(s) on a dark ribbon, the **payoff word HUGE** in the rarity colour on a slanted
striped sash; **each syllable slams in** (2.6× → 1 with a white ring and a shake) on its own beat; the last syllable
**detonates** (shockwave ring in the rarity colour, sparkle burst, sunburst). Holds `hold` s (1.1) after the last word, then
pops away (or drive `out` 0..1). Default position: centre top (`x 960, y 330`, `rot -4`).
- **Timing — best: `line: L('03.3')`** (CHANT line; its words are matched to the banner words, syllables spread over each
  word's t0..t1). Or `words: [L(id).word('Scatolino'), L(id).word('GATTOLINO')]` ({t0, t1} per banner word). Or `t0..t1`
  (spread by letters). Text defaults to the line's text.
- Syllables: `B.syllables('GATTOLINO!')` → `GAT-TO-LI-NO!` (Italian-ish rules).
- `style: 'echo'` — **the fading end** (SC10 "Spaghettone... Dragone..."): soft fade-ins, echo copies drifting outward,
  colours washed out, no detonation; `fade` 0..1 dims it further.
- `style: 'tiny'` — the squeaky little hop-in for **"Spaghettino."** (SC12): place it with `x, y, s` near the mug.
- `rays: false` drops the full-frame sunburst (busy shots).

CHANT lines: `01.2` Calzino (epic) · `01.4` Frigorifero (legendary) · `02a.6` / `03.3` Scatolino (common) · `03.8` Pancakini
(rare) · `03.9` Calzino · `03.10` Frigorifero · `08.1` Spaghettone (secret) · `10.6` Spaghettone (secret, **echo**) ·
`12.2` Spaghettino (secret, **tiny**).

---

## 4. Money

| helper | what |
|---|---|
| `B.coin(x, y, r, spin, rot, lod)` | one gold "$" coin (a `<use>` clone). `spin` (rad) narrows it + shows its dark edge. `B.coinFlat(x, y, r)` = a coin lying flat |
| `B.perSec({ x, y, value, k, t, s, bump, out, short, rarity, text, bob })` | floating **"$25/s"** counter: green jelly pill, coin badge, white numbers; `bump` 0..1 = pop + yellow flash; `rarity` adds a rarity rim; centre at (x, y) |
| `B.coinPop({ x, y, age, value, s, r, seed, dir, land, text, label })` | a coin pops out of (x, y) with a "ting" ring, rises spinning, **"+$1"** pops beside it; hovers + fades (~1.15 s). **`land: [x, y]`** = it arcs into that point and settles there (the hero's palm) |
| `B.popRhythm({ x, y, t, t0, period, value, n, ... })` / `B.rhythmBump(t, t0, period)` | one coinPop every `period` s from `t0` (draws the last n) / the 0..1 pulse to feed `perSec({ bump })` |
| `B.earner({ x, y, t, perSec, t0, period, s, k, rarity, counter, pops, short, land })` | **everything a money-making creature shows**: the $/s counter at (x, y) + coins popping out of it on its rhythm (value = perSec·period, "+$40K"). Put it at `B.anchor(key, pose, 'card')` |
| `B.cashPop({ x, y, age, text \| value, s, size, rise, life })` | "+$2,500" income text alone |
| `B.coinFly({ from, to, age, dur, n, stagger, arc, r, s, seed, spread, trail })` | n coins in arcs from → to (staggered), ghost trail, sparkle on arrival (into the CASH counter, a pocket, a pile). `B.coinFlyPos(from, to, u, arc)` for your own drawing |
| `B.coinFountain({ x, y, t, n, power, spread, r, s, gravity, floorY, seed, k })` | continuous fountain from (x, y) down to `floorY`; `k` = how many are active. With **`age`** instead of `t` = a one-shot burst (`B.coinBurst({ x, y, age })`) |
| `B.coinRain({ t, density, rect, r, s, seed, speed, wind })` | falling spinning coins, `density` 0..1 → ≤ 120 coins; far ones smaller/slower |
| `B.coinPile({ x, y, w, h, fill, s, t, seed, top, sparkle, slide, back })` | a heap on the floor, (x, y) = base centre. `fill` 0..1 grows it, `slide` 0..1 = coins sliding down (avalanche), `back` = darker far heap. Tall + narrow = a money mountain |
| `B.coinStack({ x, y, n, r, s, lean, k })` | a neat stack of n coins (counting stacks) |
| `B.coinFlood({ level \| fill, t, rect, flow, s, seed, wave, coins, glints, layers })` | a **sea of coins**: up to 3 wavy bands (back darker), bobbing surface coins, glints. `level` = surface y (or `fill` 0..1 of `rect`). **`flow`** px/s scrolls it sideways = a river of gold down a street. Draw it twice around a character (back bands before, `layers: 1` front band after) → **knee-deep** |
| `B.coinRiver({ path, width, t, flow, s, seed, coins })` | a river of gold along any path (round corners, down a hill): coin-textured band, current glints flowing along it, coins riding |
| `B.cashCounter({ x, y, value, roll, from, k, t, s, bump, perSec, label, anchor, size })` | the big plaque **"$847,000,000"**: grape jelly, coin-stack badge, lime odometer digits while `roll` < 1, pink CASH tab, "+$2,826/s" chip. `anchor` 'left' \| 'right' \| 'center' = which edge x is |
| `B.richMeter({ x, y, value, k, t, s, h, label, tiers })` | vertical **RICH METER** (BROKE · COMFY · RICH · LOADED · TOO RICH); `value > 1` overflows: coins spurt, "TOO RICH!" flashes |

---

## 5. The real-world conveyor belt

### `B.belt({ path, t, speed, width, depth, mode, glow, reverse, rush, items, legs, radius, s, k, lightSpeed, geo })`
A glowing candy conveyor along **any path** in screen/world px: ink-outlined pink rails with **chasing edge lights**, a dark
rubber top with moving slats + direction dashes, a front side with turning rollers, a soft halo, a floor shadow.
- `path` — `[{ x, y, w? }, …]` (corners rounded by `radius`, 90). Per-point **`w`** = a width factor → perspective: the belt
  narrows into the distance (drawn in ~44 px chunks; translucent layers stay one path). Items shrink with it.
- `width` (90) = surface width px at w 1 (rails add ≈ 28 px), `depth` (0.28) = front-side height as a fraction of width.
- `mode` — `'normal'` (cyan chase lights) · **`'lucky'`** (rainbow chase lights running fast + rainbow halo) · **`'secret'`**
  (red/black blinking lights, red halo, the whole belt shudders) · `'off'` (dead, grey). `glow` 0..1 = halo strength.
- `speed` px/s (150); **`reverse: true`** runs everything backwards; **`rush`** 0..1 adds white speed streaks (REBIRTH).
- `items` — riders `[{ key, u, s, pose, flip, svg, lift }]` at arc fraction `u` 0..1 (feet on the belt top, little bob).
  `s` = actor scale (default 0.5 × the local w), `pose` default `'belt'`; `svg` = your own drawing (feet at 0,0, or a function
  of the point). Move them with `B.beltU(geo, t, t0, speed)` = u of a rider that entered at t0.
- `legs` — px down to the floor: support posts every ~240 px (table / room belts).
- `k` 0..1 — only the first part of the path exists (extruding).
- Geometry helpers: `B.beltGeom(path, radius)` → `{ d, pts, cum, len }` (cached), `B.beltPoint(geo, u)` → `{ x, y, ang, w }`,
  `B.beltLength(path)`, `B.beltPart(geo, k)`.

### `B.beltFromScreen({ screenRect, exit, path, t, k, glass, width, mode, ...belt options })`
The game's belt **pushing out through the monitor glass like water**: while `k` rises from 0 the glass **bulges** like a
drop around the exit (0–0.3), **ripples** run over the screen (faster while it pushes), stretched pixels are pulled toward
the breach, glass-pixel droplets **splash** out; a dark mouth with a glowing rim stays where the belt pierces the screen and
a meniscus line hugs it. Then the belt runs along `path` (its first point = the exit). `screenRect = { x, y, w, h }` (screen
area for the ripple clip), `exit = { x, y }`. `glass` 0..1 scales the water effect (keep ~0.4 once it's out).
- With **rig/extras**: `const A = X.pcAnchors(pcOpts)` → `screenRect: A.screen, exit: A.beltExit`.
- With **sets_house bedroom**: `const M = H.SPOTS.bedroom.monitor` → `screenRect: { x: M.x0, y: M.y0, w: M.w, h: M.h }`,
  `exit: M.mouth`, `path: H.SPOTS.bedroom.beltPath.map(p => ({ x: p.x, y: p.y, w: p.w / 210 }))`, `width: 110–130`.
  Draw it after the bedroom's `L.mid` (it passes in front of the desk / dresser) and before standing characters; open the window
  with the set option `win: 1`. The set's `w` values are its suggested total widths — the belt adds ≈ 28 px of rails to `width`.
- **House exterior** (camera set): `H.SPOTS.houseExterior.beltPath` (w 110…140) → `path: …map(p => ({ x: p.x, y: p.y, w: p.w / 140 })), width: 100`,
  drawn with `K.view(cam, svg, 1)` between `L.mid` and `L.fg` — out of YOUR window, down the lawn, along the street.
- **Hallway avalanche**: `B.coinFountain({ x: 680, y: 690, t, k, power: 1300, spread: 0.5 })` at `H.SPOTS.hallway.heroDoor.mouth`.
- With **sets_town street**: `SPOTS.street.beltPath` points carry `s` (character scale at that depth) →
  `path: beltPath.map(p => ({ x: p.x, y: p.y, w: p.s / 0.34 })), width: 100` (draw it in the street's `road` slot).

---

## 6. Base mechanics

| helper | what |
|---|---|
| `B.lockTimer({ x, y, value, state, k, t, s, max, change, label })` | the base lock sign over the house door: padlock in a countdown ring + **"LOCKED 0:60"** on a mint jelly plaque; **≤ 5 s** turns orange, the digits pulse + it shakes; `state: 'open'` = red **OPEN!** blinking, shackle popped, hazard trim. `change` 0..1 right after a state switch = flash + wobble. `B.timerText(sec)` → `0:60`. Front door: `H.SPOTS.frontDoor.lock = { x: 890, y: 150, w: 360 }` → `B.lockTimer({ x: 890, y: 150, s: 0.84, … })` inside `view(cam, …, 1)` (set option `lockGlow`, `lockCol: 'green'\|'red'` adds a glow behind it) |
| `B.stolenBanner({ k, out, t, what, by, x, y, s })` | **STOLEN!** — red banner with hazard trim slams in (from 2.2×, shake), sirens spin on both sides, the creature's icon in a ring, "<NAME> was stolen!", "by xX_Chase_Xx". `what` = key or text |
| `B.baseAlarm({ t, k, beams })` | full-frame red alarm light: pulsing red frame edges + two siren beams sweeping from the top corners (screen space, draw last) |
| `B.laserGrid({ rect: [x, y, w, h], t, on, col, n, trip, move, pattern, emitters })` | security lasers: emitters on both sides, level + criss-cross beams (glow, core, white centre). `on` 0..1 shoots them across; `trip` 0..1 = flash white + thicken (Dad in the bathroom); `move` sweeps them; `col: '#3DFF7A'` = the night-vision montage look; `pattern: 'level'` = no diagonals |
| `B.nextSpawn({ x, y, sec, k, t, s, label, max })` | "NEXT SPAWN 0:59" pill with a mini belt icon and a rainbow progress bar |
| `B.luckyHour({ t, k, out, x, y, s, mult, sub, countdown })` | **LUCKY HOUR** event banner: rainbow-rimmed night panel, gold title, spinning clovers, pink "MIDNIGHT EVENT" tab, the green **LUCK ×1000** chip slams in late; `countdown` (s) → "STARTS IN 0:10" (SC12) |
| `B.secretWarning({ t, k, out, x, y, s, text, sub })` | **WARNING! · SECRET BRAINROT SPAWNING**: a full-width red/black hazard band scrolling across the frame, blinking red warning, a glitching rainbow "?" card; shakes. Pass the frame centre `x` (it spans the whole width) |
| `B.padlock(x, y, s, open)`, `B.clover(x, y, s, rot)` | the drawings alone |

---

## 7. Trade

| helper | what |
|---|---|
| `B.tradeWindow({ left, right, k, out, t, verdict, vk, accept, meter, x, y, s, leftName, rightName, title })` | the trading UI (1280 × 700 at s 1): TRADE header, two offer panels (creature on a rarity-lit plate, rarity badge, name, **$1/s** vs **$40,000/s**), swap arrows, a **W/L meter** (needle from the value ratio or `meter` 0..1), ACCEPT (glowing) / DECLINE. **`accept`** 0..1: ACCEPT pressed (0–0.3) → green READY ticks (0.3–0.7) → "TRADE ACCEPTED!" ribbon. **`verdict: 'W' \| 'L'`** + `vk` 0..1 slams a giant W (green, sparkles) or L (red, cracked) over it. `left/right = { key, perSec? }` |
| `B.wOrL({ x, y, t, t0, votes, rate, spread, life, rise, s, seed, max })` | the crowd's **chat bubbles**: "W", "W!!", "HUGE W", "W TRADE", the odd "L" / "ratio", popping up over `spread` px around (x, y) at `rate`/s from `t0` and floating up. `votes` = W share 0..1 (0.9) or an array of strings to cycle |
| `B.wlStamp(letter, k, t, size)` | the W / L stamp alone (centre 0,0) — "That's an L. A HUGE L." |
| `B.rentalTag({ x, y, k, out, t, s, expired, left, hours })` | a swinging yellow price tag on a string ((x, y) = the string's top): **RENTAL · 1 HOUR** with a clock and a draining bar (`left` 0..1); `expired` 0..1 slams a red **EXPIRED** stamp across it and greys it out |

---

## 8. Rebirth

| helper | what |
|---|---|
| `B.rebirthDialog({ k, out, t, press, lose, list, x, y, s, dim })` | **REBIRTH?** — big grape modal with the rainbow rebirth icon, "You will lose EVERYTHING:", red-✗ rows (`lose`, default `['$847,000,000', '1 SECRET', '3 MYTHIC', '12 LEGENDARY', 'YOUR WHOLE BASE']`; `list` 0..1 reveals them one by one, rows with $ get a coin, rarity rows a rarity dot), a HUGE rainbow **REBIRTH** button (pulsing glow) + small CANCEL. `press` 0..1 pushes the button and whites the dialog out at the end. `dim` 0..1 darkens everything behind it (drawn ±2400 px, also fine inside a monitor clip) |
| `B.rebirthWave({ age, x, y, dur, swirl })` | the whole screen **pulled back into rainbow light**: rainbow rings and streaks rush INTO (x, y) with a swirl, a white core grows, everything whites out at `dur` − 0.15 (2.4) and the white fades over 0.6 s. Screen space |
| `B.rebirthReward({ k, out, t, x, y, s, open, key })` | **REBIRTH REWARD** card: gold ribbon, "Your very first brainrot", a pink gift box that pops open (`open` 0..1: lid flies, sides fall, confetti) to reveal the creature (default Scatolino) on a pedestal + its name, rarity and $/s chips |
| `B.rebirthIcon(x, y, s, t)` | the rainbow circular arrow |

---

## 9. TV news

### `B.newsFrame({ inner, t, headline, sub, ticker, live, num, channel, clock, k, x, y, w, h, tint })`
An original local-news look that matches the studio set in `sets_town.js` — **CHANNEL 7 · BRIGHTVALE NEWS**: an orange round
"7" bug + navy name plate (top-left), a red **LIVE** pill with a blinking dot + clock (top-right), the lower third (slanted
orange **BREAKING NEWS** tab with a sheen, white headline bar, navy sub strip) and a scrolling **ticker** of joke headlines
(`B.TICKER`: "LOCAL FRIDGE EATS OTHER FRIDGE", "SOCK FOUND LIVING IN SOCK DRAWER, "VERY HAPPY"", …).
- `inner` = the picture behind the graphics, authored at 1920×1080 (svg or `(t) => svg`): the studio + anchor, a street shot…
- Full screen: `B.newsFrame({ t, inner, headline })`. **Inside a TV** (shop window): `x, y, w, h` = the screen rect (top-left
  + size) — it is scaled into it and clipped. Town shop TV: `B.newsFrame({ t, x: 3270, y: 446, w: 206, h: 116, inner, headline })`
  inside `view(cam, …, 1)` after the set (`SPOTS.street.shopTV`).
- `k` 0..1 animates the graphics in (bug pops, lower third slides in, ticker rises).

---

## 10. SYSTEM pop-ups

### `B.systemMsg({ text | line, k, out, t, kind, x, y, s, typed, sub, w })`
The game's SYSTEM voice as a jelly pop-up with a **SYSTEM** tab: `kind: 'info'` (grape + pink rim, brain badge) · `'warn'`
(black, red rim, hazard trim, blinking red "!", shakes) · `'event'` (night panel, rainbow rim, gold text, clover). With
**`line: L(id)`** the text is the line's words and it **types along with the voice** (`B.typedFromLine(t, line)`); else
`typed` 0..1. Long text wraps (≈ 980 px). Default `x 960, y 150`.

SYSTEM lines: `03.0` "Lucky Hour has begun…" (event) · `08.0` "Warning. Secret brainrot spawning." (warn) · `10.1` "Rebirth?
You will lose everything." (info/warn) · `10.5` "Rebirth complete." (event) · `11.6` "Rebirth reward. Your very first
brainrot." (event).

---

## 11. Small shared pieces
`B.jelly(x, y, w, h, r, col, { lip, line, gloss, dark, shadow, stripe, fill })` (the candy panel) ·
`B.button({ x, y, w, h, label, col, press, size, icon, glow, fill, stripe })` · `B.chunky(str, x, y, size, fill, { font, drop, anchor, ls })` ·
`B.twinkles([[x, y, r, rot]…])` · `B.raysD(n, r, rot)` (sunburst path) · `B.rainbowPaint(t, x0, x1)` → `{ def, url }` (a moving
rainbow gradient for fills/strokes) · `B.glowBox(...)` · `B.T / B.TF` (escaped text) · `B.hash`, `B.seg`, `B.textW`, `B.fitText`.

---

## Recipes

**The belt comes out of the monitor (SC03 `03.0`–`03.2`).**
```js
const l0 = L('03.0'), l1 = L('03.1');
const M = H.SPOTS.bedroom.monitor, path = H.SPOTS.bedroom.beltPath.map((p) => ({ x: p.x, y: p.y, w: p.w / 210 }));
// on the monitor: the game, Lucky Hour starting on the SYSTEM line
const screen = (w, h) => B.gameScreen({ t, w, h, center: true, detail: 'lo', event: t > l0.a ? 'lucky' : null });
// the game freezes, then the belt pushes out on "kept going"
const k = seg(t, l1.word('kept').t0, l1.b + 1.2);
w += B.beltFromScreen({ screenRect: { x: M.x0, y: M.y0, w: M.w, h: M.h }, exit: M.mouth, path, t, k: ease.inOut(k), width: 120, mode: 'lucky', glass: 1 - 0.6 * seg(t, l1.b + 1.2, l1.b + 2.5) });
o += B.systemMsg({ line: l0, kind: 'event', t, k: seg(t, l0.a - 0.25, l0.a + 0.1), out: seg(t, l0.b + 1, l0.b + 1.3) });
o += B.luckyHour({ t, x: 960, y: 220, s: 0.8, k: seg(t, l0.word('Lucky').t0, l0.word('begun').t1), out: seg(t, l0.b + 1.2, l0.b + 1.5) });
```

**Scatolino rides out + his first coin (SC03 `03.3`–`03.7`).**
```js
const geo = B.beltGeom(path, 70), l3 = L('03.3'), l6 = L('03.6');
const u = clamp(B.beltU(geo, t, l3.a - 1.5, 90), 0, 0.3);                    // rides out, stops at u .3
w += B.beltFromScreen({ ..., items: [{ key: 'scatolino', u, s: 0.6, pose: 'belt' }] });
o += B.chant({ line: l3, rarity: 'common', t });                               // screen space, synced to the CHANT words
const P = B.beltPoint(geo, u), a = B.anchor('scatolino', { x: P.x, y: P.y, s: 0.6, t }, 'coin');
w += B.coinPop({ x: a.x, y: a.y, age: t - l6.word('dollar').t0, land: heroPalm, value: 1, s: 1.2 });       // "One dollar."
w += B.coinPop({ x: a.x, y: a.y, age: t - l6.word('another').t0, land: heroPalm, value: 1, s: 1.2, seed: 2 });  // "...another one."
// from then on he earns on his rhythm: B.earner({ ...B.anchor('scatolino', pose, 'card'), t, perSec: 1, t0: l6.b })
// the next three ride out behind him, each with its card + chant: B.nameplate({ key: 'pancakini', ...anchor, k: seg(t, L('03.8').a, L('03.8').a + 0.4) })
// "Twenty-five a second! Three hundred!..." (03.11): B.perSec bumps on each number word + B.coinFountain per creature
```

**The coin-drunk bedroom (SC04).**
```js
const L_ = H.bedroom.layers(t, { time: 'morning', coins: 1 });
let w = L_.bg + L_.mid;
w += B.coinPile({ x: 1500, y: 930, w: 560, h: 300, t, slide: 0.5 }) + B.coinPile({ x: 260, y: 960, w: 420, h: 170, t, seed: 4 });
w += actor('you', t, { x: 820, y: 990, s: 0.5, face: 'rich' });
w += L_.coins;                                                       // the set's knee-deep front band (or B.coinFlood({ layers: 1 }))
for (const c of creatures) w += BR.draw(c.key, c.pose) + B.earner({ ...B.anchor(c.key, c.pose, 'card'), t, perSec: B.info(c.key).perSec, t0: c.t0 });
w += B.coinRain({ t, density: 0.2 });
// Dad opens the door -> avalanche: B.coinFountain({ x: doorX, y: doorY, t, k: 1, power: 1300, spread: 0.5, floorY }) for ~1 s,
// then a coinPile({ fill: seg(t, a, a + 0.8), slide: 1 }) in the hallway that buries his slippers
o += B.cashCounter({ x: 40, y: 90, value: 4321980, t, perSec: 2826, s: 0.8 }) + B.richMeter({ x: 1800, y: 420, value: 1.1, t, s: 0.55 });
```

**The chant synced to CHANT words (any CHANT line).**
```js
o += B.chant({ line: L('01.4'), rarity: 'legendary', t });                                  // "Frigorifero... REX!"
o += B.chant({ line: L('08.1'), rarity: 'secret', t, y: 300 });                             // rainbow DRAGONEEEE + big shake
o += B.chant({ line: L('10.6'), rarity: 'secret', t, style: 'echo', fade: seg(t, L('10.6').a, L('10.6').b + 1) });   // fading end
w += B.chant({ line: L('12.2'), rarity: 'secret', t, style: 'tiny', x: mugX, y: mugY - 160, s: 0.7 });              // "Spaghettino."
// pair the payoff with a camera shake: K.shake(t, L(id).words[1][1] + 0.1, 0.4, 16)  and a card or nameplate popping 0.2 s later
```

**The lock-timer heist (SC06 `06.0`–`06.5`).**
```js
const l = L('06.0'), lockStart = l.word('locked').t0 - 57;           // so it reads 0:03 … 0:01 … OPEN as Chase rings
const left = 60 - (t - lockStart), open = left <= 0;
w += B.lockTimer({ x: doorX, y: doorTop - 120, value: Math.max(0, left), state: open ? 'open' : 'locked', t, change: open ? seg(t, lockStart + 60, lockStart + 60.5) : 1, k: seg(t, l.a, l.a + 0.4) });
// window fishing (06.3): o += B.stolenBanner({ what: 'pancakini', t, k: seg(t, L('06.3').word('fishing').t0, L('06.3').word('fishing').t0 + 0.5), out: seg(t, L('06.3').b + 1.2, L('06.3').b + 1.5) })
// the montage (06.6): B.laserGrid({ rect, t, col: '#3DFF7A', move: 1 }) · bigger B.padlock · B.baseAlarm({ t, k }) ; Dad (06.7): laserGrid({ trip: bump(t, a, a + .4) }) + baseAlarm
```

**The W-or-L trade (SC07 `07.0`–`07.6`).**
```js
w += B.card({ key: 'lampadina', x: tableX, y: tableY - 160, s: 0.55, t, k: seg(t, L('07.0').word('Mythic').t0 - 0.2, L('07.0').word('Mythic').t0 + 0.3), rot: -6 });
o += B.tradeWindow({ t, x: 960, y: 420, s: 0.8, left: { key: 'scatolino' }, right: { key: 'lampadina' }, k: seg(t, L('07.2').a, L('07.2').a + 0.5), accept: seg(t, L('07.6').a, L('07.6').b + 1.4) });
o += B.wOrL({ x: 960, y: 980, t, t0: L('07.3').a, rate: 8, votes: 0.97 });           // "W! W! W!" — bubbles over the crowd
// Mia (07.4): one red "L" bubble near her: B.wOrL({ x: miaX, y: miaHeadY, t, t0: L('07.4').a, rate: 0.5, votes: ['It\'s an L.'] })
```

**The rental reveal (SC07 `07.11`–`07.12`).**
```js
const l = L('07.11');
w += BR.draw('lampadina', snailPose) + B.rentalTag({ ...B.anchor('lampadina', snailPose, 'card'), t, s: 0.8, k: seg(t, l.word('rental').t0 - 0.2, l.word('rental').t0 + 0.3), left: 1 - seg(t, l.word('rental').t0, l.word('hour').t1), expired: seg(t, l.word('hour').t1, l.word('hour').t1 + 0.4) });
o += S.g(B.wlStamp('L', seg(t, L('07.12').word('HUGE').t0, L('07.12').word('HUGE').t0 + 0.45), t, 260), 'translate(1500 380) rotate(-8)');
```

**The Secret warning (SC08 `08.0`–`08.1`).**
```js
const l = L('08.0');
o += B.secretWarning({ t, k: seg(t, l.a - 0.2, l.a + 0.4), out: seg(t, L('08.1').a - 0.2, L('08.1').a) });
o += B.baseAlarm({ t, k: seg(t, l.a, l.a + 0.3) * (1 - seg(t, L('08.1').b, L('08.1').b + 1)) });
w += B.beltFromScreen({ ..., mode: 'secret', glass: 1, t });          // the belt shakes + glows red; the monitor in gameScreen({ event: 'secret' })
o += B.chant({ line: L('08.1'), rarity: 'secret', t });
// 08.3 "One million dollars a second": B.perSec({ value: 1e6, rarity: 'secret', s: 1.6 }) over the dragon + B.coinRain({ density: .6 })
// the streets (08.5/08.7): B.coinFlood({ rect: street, level, flow: 180, t }) / B.coinRiver({ path: streetPath, width: 260, t })
```

**The rebirth sequence + reward (SC10 `10.1`–`10.10`, SC11 `11.6`).**
```js
const l1 = L('10.1'), l2 = L('10.2'), l4 = L('10.4'), l5 = L('10.5');
// on the monitor (or full screen when we push into it):
const dlg = B.rebirthDialog({ t, k: seg(t, l1.a - 0.3, l1.a + 0.2), list: seg(t, l2.a, l2.word('Gone').t0), press: seg(t, tJump, tJump + 0.35), dim: 1,
  lose: ['$847,000,000', '1 SECRET', 'THE BEST BASE ON ANY SERVER', '12 LEGENDARY', 'EVERY BRAINROT'] });
o += B.systemMsg({ line: l1, kind: 'warn', t, y: 140, k: seg(t, l1.a - 0.2, l1.a), out: seg(t, l1.b + 1.5, l1.b + 1.8) });
// tJump = when Scatolino lands on the key (after 10.4). Then:
o += B.systemMsg({ line: l5, kind: 'event', t, k: seg(t, l5.a - 0.2, l5.a) });
w += B.belt({ path, t, mode: 'lucky', reverse: true, rush: seg(t, l5.b, l5.b + 0.6), speed: 600, items: ridersGoingHome });   // everything rides back
o += B.chant({ line: L('10.6'), rarity: 'secret', t, style: 'echo', fade: seg(t, L('10.6').a, L('10.6').b + 0.8) });
o += B.rebirthWave({ age: t - (L('10.8').b + 0.5), x: monitorX, y: monitorY, dur: 2.2 });   // the last pull + white-out -> black silence
// SC11 11.6 "Rebirth reward": on the hero's screen
const scr = (w, h) => B.gameScreen({ t, w, h, center: true, base: [{ key: 'scatolino' }, null, null, null, null, null, null, null], cash: 0 });
o += B.rebirthReward({ t, k: seg(t, L('11.6').a - 0.2, L('11.6').a + 0.3), open: seg(t, L('11.6').word('first').t0, L('11.6').b + 0.3) });
```

**News gag (SC01 `01.7`, SC06 `06.12`, SC08 `08.5`).**
```js
// full screen, the anchor in the studio set as `inner`:
o += B.newsFrame({ t, inner: studioSvg, headline: 'TOWN OVERRUN BY... WE HONESTLY DON\'T KNOW', sub: 'LIVE: MAIN STREET', k: seg(t, L('01.7').a - 0.4, L('01.7').a + 0.4) });
// SC06 lights gag: swap the headline on each word: L('06.12').word('on').t0 -> 'LIGHTS: ON', word('off', 1) -> 'LIGHTS: OFF AGAIN'
// SC08: headline 'A GIANT SPAGHETTI DRAGON IS NOW SITTING ON CITY HALL', sub 'EXPERTS: "IT SMELLS DELICIOUS"' on "Experts"
// the shop-window TV (cold open): inside view(cam, …, 1) after the street set:
w += B.newsFrame({ t, x: 3270, y: 446, w: 206, h: 116, inner: B.gameScreen({ t, hud: false }), headline: 'BREAKING: ???' });
```

**Over every creature on screen (the rule "money sells every joke").**
```js
const pose = { x, y, s, t };
w += BR.draw(key, pose);
w += B.earner({ ...B.anchor(key, pose, 'card'), t, perSec: B.info(key).perSec, t0: hash(i) * 0.9, s: 0.8, rarity: B.info(key).rarity });
```

## Timing tips

| effect | sweet spot |
|---|---|
| card / nameplate `k` | 0.4–0.5 s, landing on the creature's name word or the chant payoff + 0.2 s |
| card `flip` (ability) | 0.6 s; the gold glow + NEW! stay |
| chant | automatic from `line`; syllables slam 0.18 s each, payoff detonation 0.6 s, holds 1.1 s, out 0.3 s |
| coinPop | 1.15 s (land: 1.05 s); pops every 1 s for "$/second" creatures, 0.5 s for "rich" shots (`period`) |
| earner bump | auto (`rhythmBump`) — 0.45 s pop per coin |
| coinFly | 0.6–0.8 s per coin, stagger 0.04–0.08 s |
| coinFountain avalanche | `k` 0 → 1 in 0.2 s, hold 1–2 s, back to 0 |
| coinPile `fill` | 0.6–1 s grow; `slide` 1 while it grows |
| cashCounter `roll` | 0.8–2 s (ease-out built in); `bump` 0.45 s on single increments |
| beltFromScreen `k` | 1.5–3 s to extrude across a room (ease it); `glass` 1 → 0.4 after |
| lockTimer last 3 s | let `value` run in real time; `change` 0 → 1 over 0.5 s at OPEN |
| stolenBanner | k 0.35 s in, hold 1.5 s, out 0.3 s |
| luckyHour / secretWarning | k 0.6–0.8 s (title, then the chip / subtitle), hold ≥ 1.5 s |
| tradeWindow `accept` | 1.2–1.6 s over "...Deal." |
| wOrL | rate 6–10 /s for a chanting room, life 1.8 s |
| rentalTag `expired` | 0.4 s slam |
| rebirthDialog `list` | over the NARRATOR's list (10.2), `press` 0.35 s |
| rebirthWave | dur 2–2.6 s, white peak at dur − 0.1, fades 0.6 s |
| rebirthReward `open` | 0.8–1.2 s |
| systemMsg | k 0.2 s before the first word; types with the voice; out 0.3 s, 1–1.5 s after the line |

## Performance (`node tools/brkit_sheet.js --perf`)

Each helper alone on a flat frame: JS = build time per call; svg = Chromium render minus the empty frame (≈ 33 ms; the
screenshot timer ticks in ~16 ms steps, so 0–17 means "below one tick"). Creatures are rig/brainrots.js drawings at the time
of measuring (still being finished).

| helper | elems | JS ms | svg ms |
|---|---:|---:|---:|
| coin ×100 (use clones) | 159 | 0.09 | 17 |
| perSec / earner (counter + 2 pops) | 7 / 8 | 0.05 | 0–2 |
| coinFountain 40 | 62 | 0.14 | 17 |
| coinRain density 1 (120 coins) | 184 | 0.23 | 22 |
| coinPile w 600 + slide | 42 | 0.14 | 15 |
| coinFlood 3 layers full width | 46 | 0.37 | 17 |
| coinRiver | 27 | 0.03 | 18 |
| cashCounter rolling | 33 | 0.08 | 0 |
| card (mythic) | 90 | 0.30 | 17 |
| nameplate | 18 | 0.05 | 0 |
| rarityLadder | 393 | 1.47 | 18 |
| chant (mid-slam) | 28 | 0.19 | 17 |
| belt straight + 2 riders | 174 | 0.47 | 0 |
| belt perspective (chunks) | 99 | 0.20 | 6 |
| beltFromScreen | 56 | 0.12 | 0 |
| lockTimer / laserGrid / secretWarning | 15 / 24 / 14 | 0.03–0.05 | 0–1 |
| stolenBanner / baseAlarm / luckyHour | 117 / 11 / 40 | 0.02–0.23 | 18–19 |
| tradeWindow | 223 | 0.64 | 22 |
| wOrL (28 bubbles) / rentalTag | 40 / 19 | 0.06–0.09 | 0–1 |
| rebirthDialog / rebirthWave / rebirthReward | 71 / 14 / 118 | 0.19–0.32 | 17–26 |
| newsFrame / systemMsg | 24 / 37 | 0.06 | 12–15 |
| chibiAvatar (carrying) | 118 | 0.23 | 14 |
| gameScreen full (hi) / on a monitor (lo) | 970 / 839 | 2.8 / 2.3 | 52 / 23 |
| **composed: SC03 bedroom set + belt from screen + hero + chant + coin pop** | | 14 | **155 total** |
| **composed: coin-drunk morning (set coins + 2 piles + rain + 2 earners + counter)** | | 4 | **138 total** |
| **composed: full-screen gameScreen (lucky)** | | 4 | **96 total** |
| **composed: street + river flood + perspective belt + 3 riders** | | 2 | **69 total** |

Budget hints: a `gameScreen` inside a monitor costs ≈ 23 ms (`detail: 'lo'`) — mostly its 8–11 creatures; if a shot already
has many creatures, pass a shorter `base`. Coin rain above density 0.6 and two full floods in one frame start to add up
(≈ 20 ms each). Big `chant` / `luckyHour` sunbursts are single paths (cheap).

## Contact sheets

```bash
node tools/brkit_sheet.js                          # all sheets -> concept/brkit.png + concept/brkit_<sheet>.png
node tools/brkit_sheet.js --sheet belt,money       # only some (overview belt money cards chant game base deal)
node tools/brkit_sheet.js --out /tmp/x             # write them somewhere else
node tools/brkit_sheet.js --perf                   # the perf table above
```
