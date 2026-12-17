#!/usr/bin/env node
// Sound cue sheet generator for SC 04 · THE MORNING: the sunrise chime over the coin-drunk bedroom (snores, sleepy coin pops — they
// earn even asleep), the door knob, the door, the room emptying itself through it (avalanche of coins, Dad swept away, whip), the
// slam into the heap + the mug on his head, the penguin's syrup slide + hop (boing), the smash zoom on "HALLWAY?", the +$25 coin
// BONK (dizzy), the nameplate, the penguin's beak (Dad flinches, gulp); the kitchen: the food stream (chomps), CHOMP!, the fridge
// sucked in (slide whistle) → GULP + clank, the burp, the rex opening like a fridge door, the milk set inside, the jaw shutting,
// frost (COLD ✓), the rimshot on Dad's shrug, his sip; Lulu's room: tiny cardboard steps, the gasp, the squeal (heart pops, zoom),
// the spinning hug (REAL! stamp), Scatolino's blush + coin, the hop into the shoe-box bed, the music box on "forever", the tea
// party (pour, the coin's plink into the cup, the cup clink, the sip); "By lunchtime": the ZOOM BOX trucks (horn, engine, the
// movers' steps), the THRONE drop (impact, ka-ching, DELIVERED!), the TV slam + tv_on (999 INCH stamp), the hot tub (pop,
// bubbles) + the cannonball (big splash, rubber duck), the CASH counter rolling; the belt down the street, NEXT SPAWN 0:01 → pop,
// EVERY. SINGLE. MINUTE. (orch hits + pops + stamps), Mr. Grubb (steam), the bulb switching ON (toggle + electric + shine), the
// last petunia slurped, the bulb blinking on/off; "It's fine." (wave), the STOP THE BELT? dialog (notify, heartbeat while the
// cursor trembles), the slide to ONE MORE, the CLICK (ka-ching) and the Cactusko riding out, coin-eye shine, whip out.
// Every time comes from the voice timeline exactly like scenes/s04.js: the cut list (CUT) and the beats (BEATS) are imported from
// the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc04.js && python3 audio/validate_cues.py audio/cues/sc04.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s04');
const { L } = V;

const l = (i) => L('04.' + i);
const w = (i, word, n = 0) => l(i).word(word, n).t0;
const T0 = V.scene('SC 04').start, END = V.scene('SC 05').start;    // == main.js RANGES for SC 04

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(t, T0)), name, g, r3(pan), note]); };
// a creature's coin pops on its 1 s rhythm (t0 = its earner phase) inside [a, b)
const pops = (t0, a, b, g, pan, note, every = 1) => { for (let k = Math.ceil((a - t0) / every); t0 + k * every < b; k++) if (t0 + k * every >= a) add(t0 + k * every, 'coin', g, pan, note); };
const ph = (key) => { const v = Math.sin(key.length * 1.7 * 127.1 + 311.7) * 43758.5453; return (v - Math.floor(v)) * 0.9; };   // = E.earn's default t0

// ================================================================= SFX, shot by shot (same order as scenes/s04.js)
// ---- 1. the coin-drunk morning, everyone asleep (still earning)
add(T0, 'chime', -8, 0, 'sunrise: the coin-drunk bedroom');
add(T0 + 0.05, 'sparkle', -14, 0.3, 'coin glints in the sunbeam');
add(T0 + 0.1, 'snore', -12, -0.5, 'the hero snoring in bed (Scatolino asleep on his head)');
add(T0 + 0.5, 'snore', -18, 0.2, 'the penguin snoring on its coin heap');
pops(ph('pancakini'), T0, C.out, -16, 0.15, 'the sleeping penguin still pops coins');
pops(ph('calzino'), T0, C.out, -18, 0.6, 'the hanging sock still pops coins');
add(w(0, 'breakfast'), 'click', -10, -0.8, 'the door knob turns (O.S.)');
add(B.tDoor, 'door_open', -4, -0.8, 'Dad opens the door');
add(B.tFlood - 0.04, 'coins', 2, -0.7, 'the room empties itself through the door');
add(B.tFlood, 'whoosh_long', -4, -0.7, 'the coin wave');
add(B.tFlood + 0.05, 'rumble', -8, -0.6, 'avalanche rumble');
add(B.tFlood + 0.08, 'fall_whistle', -12, -0.8, 'Dad swept away');
// ---- 2. the hallway: Dad surfs the avalanche, the mug flies
add(C.out, 'whoosh', -6, 0.3, 'whip into the hallway');
add(C.out + 0.02, 'coins', 0, -0.2, 'coins bursting out of the bedroom door');
add(C.out + 0.05, 'money_counter', -10, 0, 'coin roar');
add(C.out + 0.1, 'whoosh_up', -12, 0.2, 'the mug tumbling through the air');
add(B.tLand, 'body_fall', -2, 0.3, 'Dad slams into the coin heap');
add(B.tLand + 0.02, 'coins', -4, 0.3, 'buried to the chest');
// ---- 3. the penguin slides out, pops up in his face; HALLWAY?!; the +$25 BONK
add(C.why + 0.04, 'pan_clang', -8, 0.3, 'the mug lands upside down on his head');
add(C.why + 0.08, 'slip', -8, -0.6, 'the penguin belly-slides out of the bedroom on syrup');
add(B.tSlideStop - 0.26, 'jump_game', -10, -0.1, 'it hops up the heap');
add(B.tSlideStop + 0.04, 'boing', -6, 0, 'pops up in Dad\'s face');
add(B.tPancakes, 'boing', -12, 0, 'the pancake stack wobbles');
add(B.tHallway - 0.04, 'zoom_in', -4, 0, 'smash zoom on "HALLWAY?"');
add(B.tHallway, 'boom', -6, 0, 'Dad screaming');
add(B.tBonkPop, 'coin', -6, -0.1, 'TING: +$25 pops out of the penguin');
add(B.tBonk, 'bonk', -2, 0.1, 'BONK! on Dad\'s forehead');
add(B.tBonk + 0.06, 'dizzy', -8, 0.1, 'swirly eyes');
// ---- 4. "Technically, he's a brainrot."
add(C.tech, 'cloth', -14, -0.4, 'the hero in his doorway, yawning');
add(B.tBrainrot - 0.02, 'ui_pop', -4, 0, 'PANCAKINI PINGUINO · RARE · $25/s nameplate');
add(B.tBrainrot + 0.05, 'robux', -10, 0, 'rarity bling');
pops(B.tBrainrot + 0.5, B.tBrainrot + 0.5, C.danger, -12, 0, 'penguin +$25');
// ---- 5. "Is it... dangerous?"
add(C.danger + 0.2, 'squeak', -14, 0.1, 'the penguin waddles closer');
add(C.danger + 0.5, 'squeak', -16, 0.1, 'waddle');
add(B.tDangerous, 'shock', -6, 0, 'the beak opens — Dad flinches');
add(B.tDangerous + 0.25, 'gulp', -8, 0.2, 'Dad gulps');
add(B.tDangerous + 0.5, 'chick_peep', -10, -0.1, 'the penguin just waves');
// ---- 6. the kitchen: "Only to food." — the food stream, then the fridge itself
add(C.food, 'whoosh', -10, 0.4, 'cut to the kitchen');
add(C.food + 0.02, 'dishes', -10, 0.5, 'the fridge rattles open');
for (let i = 0; i < 4; i++) add(C.food + 0.2 + i * 0.18, 'chomp', -8 - (i % 2) * 3, 0.1, 'the rex gobbles the fridge contents');
add(B.tFood, 'chomp', -2, 0, 'CHOMP!');
add(B.tSuck, 'blink', -8, 0.2, 'the handle-eyebrow goes up: it looks at the fridge');
add(B.tSuck1, 'slide_up', -4, 0.3, 'the whole fridge sucked into its jaw');
add(B.tSuck1 + 0.02, 'whoosh_up', -10, 0.3, 'suction');
add(B.tGulp, 'gulp', 2, 0, 'GULP!');
add(B.tGulp + 0.03, 'metal_clank', -6, 0, 'the fridge clanks down inside');
add(B.tGulp + 0.05, 'impact', -6, 0, 'camera shake');
// ---- 7. "Well." — the empty spot; the burp
add(B.tBurp, 'monster_growl', -12, -0.1, 'the rex burps (BURP cloud)');
add(B.tBurp + 0.1, 'pop', -12, -0.1, 'burp cloud pops');
// ---- 8. "It does keep the milk cold."
add(B.tReach - 0.15, 'door_open', -12, -0.1, 'the rex opens its jaw like a fridge door');
add(B.tReach, 'cloth', -14, 0.3, 'Dad reaches in with the milk');
add(B.tPlace, 'tap', -8, 0, 'the milk on the shelf');
add(B.tCold - 0.05, 'door_close', -8, 0, 'the jaw shuts');
add(B.tCold, 'magic', -10, 0, 'frost puff');
add(B.tCold + 0.05, 'ui_pop', -8, 0.1, 'COLD ✓ stamp');
add(B.tShrug, 'rimshot', -6, 0, 'Dad shrugs');
add(B.tSip, 'gulp', -16, 0.3, 'Dad sips his coffee');
pops(C.milk + 0.3, C.milk + 0.3, C.lulu, -14, -0.1, 'the rex +$2,500');
// ---- 9. Lulu's room: Scatolino toddles in
add(B.tLuluTurn + 0.1, 'shock', -10, 0.3, 'Lulu sees him ("!")');
// ---- 10. "SCATOLINO!"
add(C.squeal, 'zoom_in', -6, 0, 'smash zoom on Lulu');
add(C.squeal + 0.05, 'heart_pop', 0, 0, 'heart-burst');
add(C.squeal + 0.1, 'sparkle', -8, 0, 'heart eyes');
// ---- 11. the spinning hug
add(C.real, 'whoosh', -12, -0.2, 'scoop + spin');
add(C.real + 0.6, 'whoosh', -14, 0.2, 'spin');
add(B.tReal2, 'heart_pop', -2, 0, 'hearts burst on "REAL!"');
add(B.tReal2 + 0.02, 'stamp', -6, 0.3, 'REAL! stamp');
// ---- 12. his squeaky reply
add(C.sca + 0.05, 'blush', -10, 0, 'squished in the hug');
pops(C.sca + 0.2, C.sca + 0.2, C.love, -14, 0.1, 'Scatolino +$1');
// ---- 13. the shoe-box bed
add(B.tHop, 'jump_game', -10, 0.2, 'he hops into the shoe-box bed');
add(B.tIn, 'land', -14, 0.3, 'lands in the bed');
add(B.tIn + 0.05, 'cloth', -16, 0.3, 'tucked under the dish-towel blanket');
add(B.tForever, 'music_box', -12, 0, '"forever" (hearts)');
add(B.tForever + 0.1, 'heart_pop', -12, 0, 'hearts float up');
// ---- 14/15. the tea party
add(C.tea, 'whoosh', -12, 0, 'whip to the tea party');
add(B.tPour, 'splash', -20, -0.2, 'the (imaginary) tea pours');
add(B.tTeaCoin, 'coin', -10, 0.2, 'his coin pops …');
add(B.tTeaCoin + 0.88, 'glass', -10, 0.2, '… plink! into his teacup');
add(C.sca2 + 0.3, 'dishes', -16, 0.2, 'teacup raised (pinky out)');
add(B.tSip2, 'gulp', -18, 0.2, 'polite sip');
// ---- 16. "By lunchtime…" — trucks + movers
add(C.lunch, 'car_horn', -10, 0.6, 'ZOOM BOX trucks at the curb');
add(C.lunch + 0.1, 'engine', -16, 0.6, 'truck idling');
add(C.lunch + 0.12, 'notify', -10, -0.6, '12:00 PM chip');
// ---- 17. the THRONE
add(B.tThrone + 0.12, 'impact', -2, 0, 'the gold THRONE drops in');
add(B.tThrone + 0.15, 'tada', -8, 0, 'DELIVERED!');
add(B.tThrone + 0.2, 'ka_ching', -6, 0, 'paid');
add(B.tChairW - 0.25, 'jump', -10, 0.2, 'he jumps into it');
add(B.tChairW + 0.15, 'land', -8, 0, 'lands in the throne');
// ---- 18. the giant TV
add(B.tTV, 'whoosh_down', -6, -0.3, 'the giant TV drops onto the wall');
add(B.tTV + 0.25, 'thud', -4, -0.3, 'slam');
add(B.tTVw, 'tv_on', -4, -0.3, 'it switches on');
add(B.tTVw + 0.15, 'stamp', -8, -0.1, '999 INCH sticker');
// ---- 19. the hot tub + cannonball
add(B.tTub, 'pop', -6, -0.4, 'the hot tub squeezes in');
add(B.tTub + 0.1, 'bubbles', -12, -0.4, 'bubbling');
add(B.tJump, 'whoosh_up', -8, 0, 'cannonball!');
add(B.tSplash, 'big_splash', 0, -0.3, 'SPLASH!');
add(B.tSplash + 0.25, 'squeak', -14, -0.2, 'the rubber duck');
// ---- 20. "In your bedroom." — the CASH counter rolling
add(C.bedroom + 0.1, 'ka_ching', -8, -0.6, 'CASH counter pops in');
add(C.bedroom + 0.3, 'money_counter', -10, -0.6, 'CASH rolling');
add(C.bedroom + 1.3, 'money_counter', -12, -0.6, 'CASH rolling');
add(C.bedroom + 0.2, 'coins', -16, 0, 'light coin rain');
add(C.bedroom + 2.2, 'bubbles', -16, -0.5, 'the hot tub bubbling');
// ---- 21. the belt down the street
add(C.belt, 'whoosh', -10, 0.3, 'cut outside: the belt running down Juniper Lane');
add(C.belt + 1.0, 'pop', -16, 0.4, 'a rider bumps along');
// ---- 22. "One new brainrot." — NEXT SPAWN 0:01 → 0:00 → pop
add(B.tSpawn1 - 1.0, 'countdown_tick', -10, 0, 'NEXT SPAWN 0:01');
add(B.tSpawn1, 'beep', -8, 0, '0:00');
add(B.tSpawn1 + 0.02, 'pop', -4, 0, 'a Toaster Tiger pops out of the window');
add(B.tSpawn1 + 0.05, 'sparkle', -8, 0, 'burst');
add(B.tSpawn1 + 0.1, 'ui_pop', -10, 0.1, 'nameplate');
// ---- 23-25. EVERY. SINGLE. MINUTE.
[[B.tEvery, 'EVERY.'], [B.tSingle, 'SINGLE.'], [B.tMinute, 'MINUTE.']].forEach(([t, wd], i) => {
  add(t - 0.03, 'orch_hit', -4 - i, 0, `${wd} (smash cut)`);
  add(t, 'pop', -6, 0, 'another brainrot pops out of the window');
  add(t + 0.04, 'stamp', -8, 0.4, `${wd} stamp`);
});
// ---- 26-28. Mr. Grubb and the snail
add(C.young, 'whoosh', -12, 0.2, 'cut to Grubb at his gate');
add(l(12).a + 0.1, 'steam_hiss', -14, 0.2, 'Grubb fuming');
add(C.bulb + 0.3, 'chomp', -14, -0.3, 'the snail munching petunias');
add(B.tLight, 'toggle', -4, -0.2, 'the bulb switches ON');
add(B.tLight + 0.02, 'electric', -10, -0.2, 'buzz');
add(B.tLight + 0.05, 'shine', -8, -0.2, 'glow');
add(B.tLight + 0.12, 'ui_pop', -8, -0.2, 'LAMPADINA LUMACONA · MYTHIC nameplate');
pops(B.tLight + 0.5, B.tLight + 0.5, C.ate, -14, -0.2, 'the snail +$40K');
add(B.tPetunias, 'shock', -8, 0.2, 'Grubb: "PETUNIAS!" (red flash)');
add(B.tSlurp, 'slide_up', -8, -0.4, 'SLURP — the last petunia');
for (let i = 0; i < 4; i++) add(l(12).b + 0.2 + i * 0.2, 'toggle', -12, -0.3, 'the bulb blinks on/off at Grubb');
// ---- 29. "It's fine."
add(C.fine, 'whoosh', -12, 0, 'back in the throne');
add(C.fine + 0.3, 'swish', -12, 0.3, 'a dismissive wave');
// ---- 30/31. STOP THE BELT? → ONE MORE
add(C.off, 'notify', -4, 0, 'STOP THE BELT? dialog');
add(B.tTurn, 'tap', -14, -0.2, 'the cursor reaches TURN OFF');
add(B.tTurn + 0.3, 'heartbeat', -10, 0, 'the cursor trembles over TURN OFF');
add(B.tAfter, 'swish', -10, 0.2, 'the cursor slides to ONE MORE');
add(B.tClick, 'click', 0, 0.2, 'CLICK!');
add(B.tClick + 0.03, 'ka_ching', -6, 0.2, 'ONE MORE');
add(B.tRide - 0.1, 'portal_open', -12, 0, 'the glass ripples');
add(B.tRide, 'pop', -4, 0.1, 'a Cactusko rides out of the screen');
add(B.tRide + 0.05, 'sparkle', -8, 0.1, 'burst');
add(B.tRide + 0.12, 'ui_pop', -10, 0.1, 'CACTUSKO · EPIC nameplate');
// ---- 32. coin eyes, whip out
add(C.face + 0.15, 'shine', -6, 0, 'coin eyes');
add(END - 0.14, 'whoosh', -6, 0.5, 'whip into school');
sfx.sort((a, b) => a[0] - b[0]);

// ================================================================= music (tiles [T0, END])
const music = [
  { start: T0, end: B.tFlood, mood: 'homey', energy: 0.4, in: 'fade', out: 'scratch' },
  { start: B.tFlood, end: l(0).b, mood: 'chaos', energy: 0.85, in: 'cut', out: 'sting' },
  { start: l(0).b, end: C.tech, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },
  { start: C.tech, end: C.food, mood: 'playful', energy: 0.45, in: 'cut', out: 'cut' },
  { start: C.food, end: C.well, mood: 'tarantella', energy: 0.8, in: 'cut', out: 'sting' },
  { start: C.well, end: C.milk, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },
  { start: C.milk, end: C.lulu, mood: 'homey', energy: 0.35, in: 'cut', out: 'sting' },
  { start: C.lulu, end: C.squeal, mood: 'wonder', energy: 0.3, in: 'fade', out: 'cut' },
  { start: C.squeal, end: C.love, mood: 'brainrot', energy: 0.7, in: 'cut', out: 'fade' },
  { start: C.love, end: C.tea, mood: 'tender', energy: 0.35, in: 'fade', out: 'cut' },
  { start: C.tea, end: C.lunch, mood: 'playful', energy: 0.4, in: 'cut', out: 'sting' },
  { start: C.lunch, end: C.belt, mood: 'rich', energy: 0.9, in: 'cut', out: 'sting' },
  { start: C.belt, end: C.young, mood: 'tarantella', energy: 0.6, in: 'cut', out: 'sting' },
  { start: C.young, end: C.fine, mood: 'playful', energy: 0.45, in: 'cut', out: 'sting' },
  { start: C.fine, end: B.tClick, mood: 'mystery', energy: 0.35, in: 'fade', out: 'cut' },
  { start: B.tClick, end: END, mood: 'brainrot', energy: 0.75, in: 'cut', out: 'cut' },
].map((m) => ({ ...m, start: r3(m.start), end: r3(m.end) }));

// ================================================================= ambience
const amb = (start, end, name, gain_db) => ({ start: r3(start), end: r3(end), name, gain_db });
const ambience = [
  amb(T0, C.out, 'room', -22), amb(T0, C.out, 'conveyor', -18), amb(T0, C.out, 'birds', -22),
  amb(C.out, C.food, 'room', -24),
  amb(C.food, C.lulu, 'kitchen', -20),
  amb(C.lulu, C.lunch, 'room', -24), amb(C.lulu, C.lunch, 'birds', -26),
  amb(C.lunch, C.chair, 'town', -16), amb(C.lunch, C.chair, 'birds', -18),
  amb(C.chair, C.belt, 'room', -22), amb(C.chair, C.belt, 'conveyor', -18),
  amb(C.belt, C.fine, 'town', -16), amb(C.belt, C.fine, 'birds', -18), amb(C.belt, C.fine, 'conveyor', -16),
  amb(C.fine, END, 'room', -22), amb(C.fine, END, 'conveyor', -14),
];

// ================================================================= footsteps
const footsteps = [
  { start: r3(C.lulu + 0.05), end: r3(C.squeal - 0.1), interval: 0.217, surface: 'wood', gain_db: -20, pan: -0.4 },   // Scatolino's tiny cardboard steps (walk 2.3 Hz, two pairs)
  { start: r3(C.lunch + 0.1), end: r3(C.chair), interval: r3(Math.PI / 9), surface: 'hard', gain_db: -12, pan: 0.4 },   // the movers: walkFront((t - CUT.lunch) * 9)
];

const sheet = { scene: 'SC 04', start: r3(T0), end: r3(END), music, ambience, footsteps, sfx };
fs.writeFileSync(path.join(__dirname, 'sc04.json'), JSON.stringify(sheet, null, 1) + '\n');
console.log(`sc04.json: ${sfx.length} sfx, ${music.length} music segments, ${ambience.length} ambience beds`);
