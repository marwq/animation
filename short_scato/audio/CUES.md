# Sound cue sheets

One JSON file per scene: `audio/cues/scNN.json` (`sc01.json` … `sc06b.json` … `sc13.json`). Times are ABSOLUTE video seconds
(the same global seconds the scene modules use, e.g. `inv(347.1, 347.25, t)`).

```json
{
  "scene": "SC 06",
  "start": 341.4,
  "end": 414.0,
  "music": [
    { "start": 341.4, "end": 362.0, "mood": "chase", "energy": 0.8, "in": "cut", "out": "sting" },
    { "start": 362.0, "end": 414.0, "mood": "game",  "energy": 0.6, "in": "fade", "out": "fade" }
  ],
  "ambience": [
    { "start": 341.4, "end": 414.0, "name": "birds", "gain_db": -6 }
  ],
  "footsteps": [
    { "start": 345.2, "end": 348.0, "interval": 0.22, "surface": "hard", "gain_db": -8, "pan": 0.2 }
  ],
  "sfx": [
    [347.1, "whoosh", 0, -0.3, "Speedy zooms past"],
    [354.1, "slide_up", -2, 0.5, "YOINK! egg snatched"]
  ]
}
```

- **music**: segments must tile `[start, end]` exactly with no gaps. Moods are in `vocab.json`.
  - `energy` is 0..1: how busy and loud the music is (0.3 = sparse bed, 1 = full).
  - `in` is `cut`, `fade` or `swell`.
  - `out` is one of:
    - `cut`;
    - `fade`;
    - `sting` (ends on a button hit);
    - `scratch` (record-scratch stop);
    - `tapestop` (slows down to a stop).
  - Make a new segment wherever the mood clearly changes. A scene can also have short music
    drop-outs (`silence`) for comedic beats, typically 0.5–3 s.
- **ambience**: continuous background beds. They may overlap each other.
- **footsteps**: the mixer generates alternating steps every `interval` seconds.
  - Run cycles in code look like `run(t * K)`: steps land every `π / K` seconds.
  - Walk cycles look like `walk(t * K)`: steps also land every `π / K` seconds.
  - `walkFront(t * K)`: steps land every `π / K` seconds as well.
- **sfx**: `[time, name, gain_db, pan, note]`.
  - `gain_db` 0 = normal level. Use +2…+4 for the biggest hits and −6…−14 for subtle background
    details.
  - `pan` runs −1 (left) to +1 (right); derive it from screen x: `(x − 960) / 960 × 0.7`.
  - `note` is free text describing what happens.

Validate with `python3 audio/validate_cues.py audio/cues/scNN.json`.

## Brainrot video specifics

- The REAL voice is in place (`scenes/timeline.json` from the ElevenLabs takes); the voice is mixed loud on top with music ducking under it. Plan the music as if the voice were there: `energy` 0.35–0.6 under dialogue, 0.8–1 for montages and wordless action.
- Moods written for this video (all built on one original cheeky sing-song main theme): `brainrot` (MAIN: titles, brainrot intros, happy chaos, outro), `tarantella` (fast brainrot chaos), `rich` (money montage), `journey` (Scatolino walking home), `secret` (the spaghetti dragon); and on the same theme `homey` (family), `tender` (goodbyes, tears), `anthem` (REBIRTH, the belt rolling back), `install` (midnight Lucky Hour), plus `heist`, `quest`, `cold`, `overload`, `mystery`, `wonder`, `playful`, `sad`, `chaos` from `vocab.json`. Use `silence` drop-outs for comedic and emotional beats ("...Deal.", the door slam, the empty room after REBIRTH — ~2 s true silence).
- Every visual hit in the scene code needs a sound. Signature recipes:
  - **Money:** `coin` for every coin pop (soft, −8…−12, panned by x; don't fire more than ~6 per second — for showers use `coins` / `money_counter`), `ka_ching` for big purchases and cash milestones, `coins` + `money_counter` for coin showers/avalanches, `robux`/`chime` for $/s counters ticking up, `splash` (pitched) for the coin river.
  - **Brainrots:** `pop` + `sparkle` when one rides out of the screen, `orch_hit`/`dramatic` under each CHANT name banner, `squeak` / `chick_peep` / `blush` for Scatolino's tiny noises (his voice lines are voiced), `slide_up`/`whoosh` for the flying sock, `chomp`/`gulp` for the fridge-rex eating, `thud`/`stomp`-like `impact` for its steps, `electric` / `toggle` / `tv_off` for the snail switching lights, `monster_roar` (softened) + `rumble` for the dragon, `sizzle` for parmesan breath.
  - **The belt:** `conveyor` ambience while it runs (louder close, softer far), `portal_open` + `glass` (soft) when it pushes out of the monitor, `reverse_swell` + `rewind` + `whoosh_long` for REBIRTH pulling everything back, `powerdown` + `tv_off` when it ends.
  - **Game UI:** `ui_pop` for cards, `notify` for system pop-ups, `alarm`/`siren` for STOLEN and the Secret warning, `countdown_tick` for the lock timer, `confirm` for ACCEPT/trade, `buzzer_wrong` for "L", `level_up`/`achievement` for rewards.
  - **Heists:** `step_soft` sneaking, `door_knock`, `door_open`, `laser_zap`/`laser_hum` for the grid, `boing` for the trampoline trap, `swish` for the fishing line.
  - **People:** `kids_laugh`, `crowd_cheer` / `applause` (cafeteria "W! W! W!"), `door_close` (Lulu's slam), `rimshot` after Dad's jokes (sparingly), `dog_bark` (soft, far).
  - **Ambiences:** `night` + `wind` (cold open / roof), `room` (bedroom), `kitchen`, `crowd` (school/cafeteria), `town` (street day), `rain` (Scatolino's walk home, soft), `conveyor` (whenever the belt runs nearby).
- A scene sheet covers exactly the scene's range from `scenes/main.js` RANGES (`start` = a, `end` = b). Generate the sheet from the scene code's own `L(id)` / `.word()` expressions with a small script kept next to it as `audio/cues/gen_scNN.js` (see `/home/user/animation/stats/audio/cues/gen_sc05.js` for the pattern).

## Parents video specifics

- The REAL voice is in place (scenes/timeline.json from the ElevenLabs takes); the voice is mixed loud on top with music ducking under it. Plan the music as if the voice were there: `energy` 0.35–0.6 under dialogue, 0.8–1 for montages and wordless action.
- Moods written for this video (all built on one original main theme): `family` (MAIN theme: warm bouncy pop), `lobby` (chill Cube City groove), `arena` (arena rock: Mom's fights), `tycoon` (Granny's money montage), `boss` (the Block King), `anthem` (JUMP DAD JUMP → VICTORY), plus `tender` / `sad` (bedroom talk), `playful`, `chaos`, `mystery`, `wonder`, `warm`, `epic`, `climax` from `vocab.json`. Use `silence` drop-outs for awkward beats (the whole server staring, the cereal falling, the slammed laptop).
- Every visual hit in the scene code needs a sound. Signature recipes:
  - **Typing / chat:** `typing` while letters appear (Dad's caps lock: slower, heavier `click`s), `chat_pop` when a bubble pops, `notify` for join toasts ("joined the server"), chat flood = many soft `chat_pop`s panned around.
  - **Spawning / game feel:** `respawn` or `teleport` + `sparkle` when an avatar spawns, `jump_game` for jumps, `land`, `splash`/`big_splash` when Dad falls into the water, `level_up`/`achievement` for ranks, `ui_pop`/`click` in the avatar editor, `ka_ching`/`coins`/`money_counter` for purchases and Granny's money.
  - **Combat:** `swish` / `whoosh` for swings, `punch` / `slap` / `impact` for hits, `boing` + `whoosh_up` + `sparkle` for a player flying out of the arena, `crowd_cheer` / `applause` for the stands, `orch_hit` for a big KO.
  - **Granny's empire:** `pop` for each block appearing, `rumble` + `riser` as the skyscraper grows, `stamp` for SOLD, a lone `squeak` / `cricket` for the 12 coins.
  - **Dad:** `rimshot` after his jokes, `kids_laugh`/`giggle` for the players laughing, `crowd_cheer` for "DAD!", `heart_pop` for the kid's "be my dad too".
  - **Emotional:** almost nothing under the bedroom talk (room ambience, soft `tender` music); `door_close` slam; `alarm`/`siren` + `sub_drop` for the Block King alert.
  - **Boss:** `monster_roar` (softened), `rumble`, `boom`/`explosion` for smashes, `stone`/`rock_drop` debris, `forcefield` for the shield dome, `glass` + `shine` + `reverse_swell` for the crystal, `explosion` + `confetti` + `tada` for VICTORY, `achievement` for MVP.
  - **Real life:** `kitchen`/`room`/`night` ambiences, `dishes`, `paper` (newspaper), `typing`, `tv_on`.
- A scene sheet covers exactly the scene's range from `scenes/main.js` RANGES (`start` = a, `end` = b). Generate the sheet from the scene code's own `L(id)` / `.word()` expressions with a small script kept next to it as `audio/cues/gen_scNN.js` (see `/home/user/animation/respawn/audio/cues/gen_sc05.js` for the pattern).
