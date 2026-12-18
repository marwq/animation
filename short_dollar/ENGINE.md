# "What If Your BRAINROTS Came to Life?" — how to write a scene

Project: `/home/user/animation/brainrot`. 1920×1080, rendered at 30 fps (frames are SVG strings rendered by headless Chromium, `tools/render.js`). The video is about **13:00–13:30** long. Story and shot list: `script/SCRIPT.md` (Russian shot notes 🎬/💥/⏱ + the English voice lines).

**The real ElevenLabs voice exists** — `scenes/timeline.json` is built from the real takes by `voice/timeline.py` (with extra silent animation room after some lines, `AFTER` in that file). Time animation **only through the voice API** (`L(id).a/.b`, `L(id).word(...)`) — never hard-code absolute seconds — so small re-timings stay safe.

The hero of the channel is **YOU** (`actor('you', …)`): orange bowl-cut hair, white face, huge round eyes, red open jacket, yellow T-shirt, dark green pants (pajamas at night). He is in almost every scene; keep him on model. The NARRATOR talks to the viewer as "you" (second person); the hero has his own lines as YOU.

**The stars of this video are the BRAINROTS** — original absurd creatures from the hero's favourite (fictional) Roblox game **Brainrot Base**: Scatolino Gattolino (tiny cardboard box-cat, Common, $1/s — the heart of the story), Pancakini Pinguino (pancake-stack penguin, Rare), Calzino Volante (flying bat-winged sock, Epic), Frigorifero Rex (fridge T-rex, Legendary), Lampadina Lumacona (giant light-bulb snail, Mythic), Spaghettone Dragone (giant spaghetti dragon, SECRET) + baby Spaghettino and crowd fodder. They come out of the monitor on a real glowing **conveyor belt**, and **every one of them makes real money every second** — coins pop, fly, pile up, flood the streets.

**The visual device:** brainrot **cards** (name · rarity colour · $/s), the dramatic **name chant** banner (CHANT voice), floating **$/s counters** and **coin pops / fountains / rain / piles**, the game's **base lock timer** on the house door, **STOLEN!** banners, the **trade window** ("W or L?"), **NEXT SPAWN** timers, the **LUCKY HOUR** event, the **REBIRTH** dialog, TV **news** frames. All in `scenes/brkit.js`.

Quality references (same engine, earlier videos — study the level of dynamics and polish, **don't copy content**): `/home/user/animation/stats/scenes/s03.js`, `s05.js`, `s10.js` and `/home/user/animation/parents/scenes/s05.js`.

## Reference docs (read the ones you need)

| Doc | What |
|---|---|
| `docs/CAST.md` | human characters: YOU, lulu (6, little sister), dad, mia (best friend), chase (the thief), neighbor (Mr. Grubb), anchor (TV news), kids/adults crowds — `rig/cast.js`, props in `rig/extras.js` — sheets `concept/cast_*.png` |
| `docs/BRAINROTS.md` | `rig/brainrots.js`: every brainrot creature, poses, expressions, sizes, money-making anchors — sheets `concept/brainrots_*.png` |
| `docs/BRKIT.md` | `scenes/brkit.js`: the Brainrot Base game screen, cards & rarities, name-chant banners, $/s counters, coins (pop, fly, fountain, rain, piles, floods), the real-world conveyor belt, base lock timer, STOLEN, trade window, LUCKY HOUR, NEXT SPAWN, REBIRTH dialog, news TV frame — sheets `concept/brkit*.png`. Older kits are also available: `scenes/gameui.js` (`/home/user/animation/parents/docs/GAMEUI.md`), `scenes/respawn.js` (`/home/user/animation/respawn/docs/FX.md`) |
| `docs/SETS_HOUSE.md` | `scenes/sets_house.js`: the hero's family house — hero's bedroom (PC + belt), Lulu's room, kitchen, hallway/front door, house exterior + roof at night |
| `docs/SETS_TOWN.md` | `scenes/sets_town.js`: the street/neighbourhood (day/night, the belt running through it), Mr. Grubb's garden, school (hallway, cafeteria), Chase's house, City Hall + town square, TV news studio |

## Files you may and may not touch

- **Write only** your own scene module(s) `scenes/sNN.js`, plus optional private helpers in `scenes/sNN_env.js`.
- **Read-only shared files:** `scenes/kit.js`, `scenes/brkit.js`, `scenes/gameui.js`, `scenes/respawn.js`, `scenes/vo.js`, `scenes/common.js`, `scenes/env.js`, `scenes/main.js`, `scenes/sets_house.js`, `scenes/sets_town.js`, `rig/*`, `voice/*`. If you need something different, copy it into your own file.
- `scenes/main.js` loads `sNN.js` by scene id and gives it time `t` in **absolute video seconds**. Your scene owns `[its first take start (or 0) … next scene's take start)`: get the range with `node -e "console.log(require('./scenes/main').RANGES)"`.

## Module contract

```js
'use strict';
const K = require('./kit');
const B = require('./brkit');     // the Brainrot Base kit (docs/BRKIT.md)
const BR = require('../rig/brainrots'); // the creatures (docs/BRAINROTS.md)
const { S, f, clamp, lerp, ease, seg, bump, hash, ol, ln, T, TF, camKeys, view, actor } = K;
const { L } = K.V;              // L('03.4') → line; .a/.b = speech start/end; .word('REX').t0/.t1
module.exports = {
  scene(t) { return '<svg elements…>'; },         // required: full 1920×1080 frame, without captions
  look(t) { return { grade: 'warm' }; },           // optional: 'warm' | 'cool' | 'night' | null, vignette 0..1
  DEFS: '<defs>…</defs>',                           // optional: static gradients/patterns with UNIQUE ids (prefix sNN)
  captionY(t) { return 1010; },                     // optional: move captions when they cover something
  noCaptions(t) { return false; },                  // optional
};
```

## Timing from the voice

- List a scene's lines: `node -e "const V=require('./scenes/vo');for(const l of V.TL.lines.filter(l=>l.scene==='SC 05'))console.log(l.id,l.speaker,l.speechStart.toFixed(2),l.speechEnd.toFixed(2),l.text)"`.
- Line ids are `take.index`, e.g. `05.3`; takes are 01, 02a, 02b, 03 … 12 (SC 02 has two takes).
- `L(id).a` / `L(id).b` = speech start/end; `L(id).word('REX').t0`; `.word(w, n)` for the n-th repeat.
- **Captions, lip-sync and blinks are automatic** for rig characters: `actor()` moves the mouth whenever that character speaks (YOU, LULU, DAD, MIA, CHASE, NEIGHBOR, ANCHOR, KID). Brainrots: Scatolino "talks" (SCATOLINO lines) — use the speaking helper from `rig/brainrots.js` (docs/BRAINROTS.md). SYSTEM = the game's voice (show it as game pop-ups); CHANT = the dramatic brainrot name announcer (show the name-chant banner from brkit, synced to the words).
- Silent beats from the script (⏱) are already in the timeline as gaps after lines (`line.beatAfter`).

## Drawing characters

`actor(name, t, pose, act)` draws a rig character — the keys, sizes and options are in `docs/CAST.md`. Pose fields (all rig characters):

| Field | Meaning |
|---|---|
| `x, y` | Feet position in world/screen px |
| `s` | Scale: 0.5 ≈ 475 px tall for the hero |
| `view` | `'front'` (default), `'side'` (faces screen-left), `'back'` |
| `flip` | Mirror (side view then faces right) |
| `turn` | −1..1, three-quarter turn in front view |
| `armL, armR` | Front view: degrees outward from hanging. 0 = down, 90 = horizontal, 180 = up. Side view: rotation, + = forward/up. `bendL/bendR` bend elbows |
| `legL, legR, kneeL, kneeR` | Thigh angle and knee bend. Cycles from `require('./acting')`: `run(phase)`, `walk(phase)`, `walkFront(phase)`; spread them into the pose |
| `lean`, `bodyY`, `headRot`, `headY`, `rot`, `rotY`, `lift`, `sx`, `sy`, `shadow` | tilt, bob, head, whole-body rotation, jump height, squash/stretch, floor shadow |
| `props` | `[{svg, layer:'front'\|'back'\|'mid'\|'top'}]` in BODY space: feet at 0,0, head ≈ y −560…−980, shoulders ±100/−515 |
| `face` | Expression name or object |

Faces: `neutral happy talkHappy joy excited amazed shocked scared scream angry determined sad crying smug deadpan nervous confused sneaky yuck dizzy rich love oof sleepy cute`; object form `{ name, mouth, eyes:{type, look:[x,y], pupil, upper}, fx:[...] }` with mouths `line smile smallSmile frown smirk wavy cat grin bigGrin o O scream wail yawn teeth tongue uh`, eye types `closed happy star heart robux swirl x`, fx `sweat sweat2 blush tears question exclaim anger sparkles zzz redface steam eyebags hearts`.

Auto-acting (`act`): while a character speaks, the face comes from the line's `[tags]`, with gestures, head bob and blinks. `act = {energy:0..2, arms:false (keep your arm pose), face:'name'}`. An explicit `pose.face` wins; lip-sync stays on.

Performance: a character ≈ 20 ms at s 0.5; giant close-ups of rig characters are expensive → pass `volume: false` for huge close-ups. Crowds: `K.draw.kid(i, pose)` / `K.draw.adult(i, pose)`.

## Kit (`scenes/kit.js`)

- Camera: `camKeys(t, [[t0,{zoom,x,y,rot}],…])`, `view(cam, svg, k)` (parallax k), `K.shake(t, t0, dur, amp)`, `K.shaken(...)`, `K.E.camTf(cam, k)`.
- `K.tv(x, y, s, inner, ticker, t)`, `K.phone(...)`, `K.popup(...)`, `K.badge(...)`, `K.rain`, `K.confetti`, `K.sparkles`, `K.rays`, `K.bang(text, x, y, k, size, rot, col)`, `K.sky(top, bottom, id)`.
- Common (`K.C`): `C.whiteFlash(k)`, `C.pixelWipe(p, 'cover'|'reveal')`, `C.vhs(t, label)`, `C.staticNoise(t, k)`, `C.speedLines(...)`, `C.dust(...)`, `C.burst(...)`.

## Visual language of this video

- **Colour script:** cold-open night town (deep blue, the snail's yellow light, green sock stink, gold coins everywhere) → the cosy evening bedroom + the game's candy colours → the magical midnight belt (rainbow glow in a dark room) → the coin-drunk morning (golden, sunny, ridiculous) → school, rich and loud (bright) → the heist montage (playful, night-vision greens for the lasers) → the trade (cafeteria spotlight, then grey sad house) → the SECRET night (storm purple, red alarm light, parmesan snow, rivers of gold) → Scatolino's walk home (small figure, big chaos, soft rain-light) → REBIRTH (everything rushing back into the screen in rainbow light, then black silence) → morning after (soft, clean, warm) → finale gag (cosy evening).
- **Rarity colours (keep them consistent everywhere):** Common grey `#B8BEC8`, Rare blue `#3D8BFF`, Epic purple `#A24BFF`, Legendary gold `#FFB020`, Mythic red/pink `#FF3D6E`, SECRET rainbow/black.
- **Money sells every joke:** every brainrot on screen should visibly make money — $/s counters, coin pops on a rhythm, coins hitting the floor, numbers rolling. Escalate: coins → piles → avalanches → rivers.
- **Recurring gags:** "Just one more", "W or L?", the CHANT announcer, Dad's deadpan acceptance, Mia's "she'd never admit it", the sock being home in the sock drawer, the fridge eating food (and fridges), the snail switching lights.
- **Dynamic, never static:** cut or move the camera about every 3–4 s (~17 cuts/min): wides, close-ups, push-ins, pans, whip-pans (0.1 s white flash), smash-zooms on punchlines, split-screens, montages synced to words. Characters always move: gestures, reactions, squash and stretch, jumps, real walk cycles. Brainrots always have idle animation (bob, wobble, blink, flap).
- **Sync hits to words** with `L(id).word('X').t0`; give each line's payoff an accent.
- **Leave room for captions** at the bottom (y > 950) or move them with `captionY`.
- **Copy nothing** from the competitor channel (Skylox Story), from real meme brainrot characters, or from our previous videos' scenes.

## Performance

A frame must render in under ~250 ms. Avoid CSS blend modes, SVG filters (other than the built-in body volume), masks, big radial gradients (≈ 220 ms per full frame) and thousands of tiny elements. Use `<pattern>` in `DEFS` for repeated textures. Coins: use the kit's cheap batched coin helpers; keep individual particles under ~120.

## Checking your work

```bash
cd /home/user/animation/brainrot
node tools/stills.js /tmp/<scratch>/check.png 61.0 62.5 64.0 …   # 3-column contact sheet of exact times; view it with Read
```

Render stills densely: at least one every ~1.5 s across your whole range, plus every important beat. Fix anything off-frame, overlapping the captions, or broken. A scene module must not throw for any `t` inside its range.
