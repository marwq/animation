#!/usr/bin/env node
// Sound cue sheet generator for SC 08 · the SECRET: midnight — the desk clock flips, the Lucky Hour game glitches RED, the SYSTEM
// warning types along (alarm), the hero bolts up in bed, sirens + the hazard band, the house hums, the belt shudders; the monitor
// glass bulges and the dragon squeezes out on "Spaghettone..." (growl, cracking ceiling) → the roof EXPLODES on "DRAGONEEEE!"
// (orchestra hit, explosion, debris, thunder) → the roar + parmesan breath at the moon → the head lowers through the roof hole
// ("A Secret.") → the SECRET card slam ("A REAL Secret.") → $1,000,000/s (ka-ching, coin fountain, coin rain, the cash counter
// spinning) → the head at the window, a stomach rumble, CHOMP → Dad in the humming hallway, the noodle tail sliding past the window
// (SLUUURP) → the news: TV sting, the dragon whooshing over town breathing parmesan, landing on City Hall (BOOM, crowd gasp) → the
// anchor (hearts, napkin, fork + knife clink) → Mr. Grubb + the parmesan blast → the roof (wind, the shadow across the moon) → the
// coin river (splashes, the fridge chomping, the sock, the penguin), Mia's bike rolling in + the skid → "...Rebirth." (sub drop,
// silence) → the lose montage (whips, ✗ stamps + buzzers, the counter rolling down to $0, power-down) → the ghost "JUST ONE MORE!"
// → ten brainrots popping out of the window (×10 hit) → quiet: rain on Lulu's window → the dragon snoring coiled round the house
// → the coin mountain in the dark bedroom (coins trickling, brainrots snoring).
// Every time comes from the voice timeline exactly like scenes/s08.js: the cut list (CUT) and the beats (BEATS) are imported from
// the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc08.js && python3 audio/validate_cues.py audio/cues/sc08.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s08');
const { L } = V;

const l = (i) => L('08.' + i);
const w = (i, word, n = 0) => l(i).word(word, n).t0;
const w1 = (i, word, n = 0) => l(i).word(word, n).t1;
const T0 = V.scene('SC 08').start, END = V.scene('SC 09').start;    // == main.js RANGES for SC 08

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const lerp = (a, b, u) => a + (b - a) * u;
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(t), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s08.js)
// ---- 1. 00:00 — the clock flips, the Lucky Hour screen glitches red, the SYSTEM warning
add(B.tFlip, 'click', -8, P(560), 'the desk clock flips 23:59 -> 00:00');
add(l(0).a - 0.2, 'error', -4, 0, 'SYSTEM warn pop-up slams in');
add(w(0, 'Warning'), 'alarm', -4, 0, 'WARNING alarm starts');
add(B.tRed, 'glitch', -4, 0.1, 'the game screen glitches RED');
add(l(0).a + 0.05, 'typing', -14, 0, 'the warning types along');
// ---- 2. "Secret brainrot spawning." — the band, sirens, the hero bolts up, the house hums
add(C.warn, 'impact', -2, 0, 'hazard band WARNING! slams across');
add(C.warn + 0.05, 'siren', -4, 0, 'red siren beams sweep');
add(C.warn + 0.1, 'rumble', -6, 0, 'the whole house hums');
add(B.tWake, 'shock', -6, P(420), 'the hero bolts up in bed');
add(B.tWake + 0.05, 'boing', -12, P(420), 'squash');
add(B.tWake + 0.25, 'squeak', -12, P(1240), 'the brainrots in the room cower');
add(w(0, 'spawning'), 'alarm_beep', -10, 0.2, 'the belt shudders red');
// ---- 3. "Spaghettone..." — the monitor bulges, the dragon squeezes out, the ceiling cracks
add(C.squeeze, 'glass', -4, 0, 'the monitor glass bulges + shards');
add(C.squeeze + 0.05, 'portal_open', -6, 0, 'something huge pushes through the screen');
add(l(1).a, 'dramatic', 0, 0, 'CHANT banner: "Spaghettone..."');
add(l(1).a + 0.45, 'monster_growl', -4, -0.1, 'meatball eyes, noodle coils churning out');
add(B.tCrack, 'stone', -4, -0.2, 'the ceiling cracks');
add(B.tCrack + 0.1, 'rock_drop', -10, -0.2, 'plaster dust');
// ---- 4. "DRAGONEEEE!" — the roof explodes, the dragon erupts
add(w(1, 'DRAGONEEEE') - 0.02, 'orch_hit', 3, 0, 'CHANT payoff: DRAGONEEEE! (rainbow detonation)');
add(B.tBurst, 'explosion', 2, 0, 'the roof bursts open');
add(B.tBurst + 0.15, 'rock_drop', -6, -0.2, 'shingles + planks fly');
add(B.tBurst + 0.4, 'monster_roar', -4, -0.2, 'the dragon rises out of the house');
add(B.tBurst + 0.9, 'rock_drop', -10, 0.3, 'debris lands');
add(B.tBolt, 'thunder', -2, P(1500), 'lightning');
// ---- 5. (beat) — the roar + parmesan breath at the moon
add(C.roar + 0.1, 'riser', -10, 0, 'it rears back');
add(B.tRoar + 0.1, 'monster_roar', 2, -0.2, 'ROOOAR!');
add(B.tRoar + 0.2, 'sizzle', -6, -0.4, 'a cloud of parmesan snow');
add(B.tBolt2, 'thunder', -4, P(420), 'lightning');
add(B.tRoar + 0.6, 'wind_gust', -10, -0.3, 'parmesan wind');
// ---- 6. "A Secret." — the head lowers through the roof hole
add(B.tPeek, 'whoosh_down', -10, -0.1, 'the head lowers through the hole');
add(B.tPeek + 0.9, 'monster_growl', -16, -0.1, 'a curious purr');
add(B.tPeek + 0.3, 'sparkle', -12, 0, 'awe');
// ---- 7. "A REAL Secret." — the SECRET card slams in, star eyes
add(B.tCard - 0.02, 'level_up', -2, P(1450), 'SECRET card slams in');
add(B.tCard + 0.05, 'shine', -8, P(1450), 'rainbow rim');
add(B.tCard + 0.1, 'sparkle', -10, -0.1, 'star eyes');
// ---- 8. "One million dollars a second." — the counter, the fountain, the cash counter spinning
add(C.million, 'whoosh', -10, 0, 'cut outside');
add(B.tMil - 0.1, 'ka_ching', 0, P(1180), '$1,000,000/s counter pops');
add(B.tMil + 0.1, 'coins', -6, P(560), 'coin fountain out of its mouth');
add(C.million + 0.15, 'money_counter', -6, P(1700), 'the cash counter spins like crazy');
for (let k = 0; B.tSec - 0.05 + k < C.hungry; k++) add(B.tSec - 0.05 + k, 'coin', -8, P(1180), `+$1M pop #${k + 1}`);
add(B.tMil + 0.6, 'coins', -12, 0, 'coin rain over the neighbourhood');
// ---- 9. "And it was hungry." — the head at the window, CHOMP
add(C.hungry + 0.05, 'whoosh', -8, 0.6, 'the head slides into the window');
add(B.tHungry, 'monster_growl', -4, 0.5, 'hungry');
add(B.tHungry + 0.25, 'rumble', -6, 0, 'GRRRMBL... stomach rumble');
add(B.tChomp - 0.2, 'riser', -12, 0.5, 'the jaw opens wide');
add(B.tChomp, 'chomp', 2, 0.5, 'CHOMP!');
add(B.tChomp + 0.03, 'glass', -12, 0.5, 'the window rattles');
add(B.tChomp + 0.1, 'shock', -10, -0.1, 'the hero flinches');
// ---- 10–11. Dad in the hallway: the house hums, the noodle tail slides past the window — SLUUURP
add(C.dad + 0.1, 'rumble', -14, -0.3, 'the hallway hums, plaster dust');
add(C.dad + 1.2, 'steam_hiss', -18, 0, 'his mug steaming');
add(B.tSlurp - 0.25, 'whoosh_long', -8, 0.6, 'the noodle tail slides past outside');
add(B.tSlurp, 'bubbles', -6, 0.6, 'SLUUURP!');
add(B.tSlurp + 0.2, 'slide_down', -12, 0.6, 'noodle squelch');
add(B.tSlurp + 0.35, 'gulp', -10, -0.2, 'Dad gulps');
// ---- 12. the news: live sky footage — the dragon flies across the moon breathing parmesan
add(C.sky - 0.05, 'tv_on', -4, 0, 'NEWS: Channel 7 graphics in');
add(C.sky + 0.1, 'whoosh_long', -6, -0.6, 'the dragon flies across the moon');
add(C.sky + 0.6, 'sizzle', -10, 0, 'parmesan breath');
add(C.sky + 1.6, 'wind_gust', -12, 0.4, 'parmesan snow over town');
// ---- 13. "sitting on City Hall." — it lands on the dome
add(C.land, 'whoosh_down', -6, 0, 'it drops onto the dome');
add(B.tLand, 'boom', 0, 0, 'THUMP — landed on City Hall');
add(B.tLand + 0.05, 'rock_drop', -8, 0, 'parmesan puff');
add(B.tLand + 0.12, 'crowd_gasp', -6, 0, 'the plaza crowd looks up');
add(B.tLand + 0.5, 'monster_roar', -10, 0, 'happy roar');
add(B.tLand + 0.8, 'coins', -12, 0, 'the fountain spouts coins');
// ---- 14–15. the studio: "Experts say it smells... delicious."
add(C.experts, 'whoosh', -12, 0, 'cut to the studio');
add(B.tSmell, 'magic', -14, -0.2, 'he sniffs');
add(B.tDel, 'heart_pop', -6, -0.2, 'heart eyes');
add(B.tNapkin, 'cloth', -8, -0.2, 'tucks in a napkin');
add(B.tFork, 'metal_clank', -8, -0.2, 'fork + knife raised');
// ---- 16. "MY PETUNIAS ARE COVERED IN PARMESAN!" — Mr. Grubb + the parmesan blast
add(C.petunias, 'splash', -10, -0.4, 'a car floats past in the coin river');
add(B.tParm - 0.1, 'wind_gust', -4, 0.2, 'the parmesan blast from above');
add(B.tParm, 'sizzle', -6, 0.2, 'PARMESAN!');
add(B.tParm + 0.15, 'zoom_in', -10, 0, 'smash zoom on Grubb');
// ---- 17. "You had all the money in the world." — the roof, wind, the shadow across the moon
add(C.world + 0.4, 'whoosh_long', -14, 0.4, 'the dragon shadow crosses the moon');
add(C.world + 0.2, 'coins', -18, 0, 'a few coins rain on the roof');
// ---- 18. "And the whole town was drowning in it." — the coin river; Mia bikes in
add(C.drown, 'splash', -8, 0, 'the coin river rushing');
add(C.drown + 0.5, 'chomp', -10, 0.5, 'the fridge-rex chomping in the river');
add(C.drown + 1.4, 'chomp', -12, 0.4, 'chomp');
add(C.drown + 0.9, 'whoosh', -12, 0.2, 'the sock dives');
add(C.drown + 1.2, 'slide_up', -12, -0.3, 'the penguin surfing the river');
add(C.drown + 0.4, 'skate_roll', -10, 0.5, "Mia's bike rolling in");
add(B.tMiaStop - 0.15, 'skid', -6, 0.2, 'Mia brakes under the house');
add(C.drown + 2.2, 'splash', -12, -0.3, 'a bin bobbing');
for (let k = 0; B.EARN.rex + k * B.EARN.period < C.shut; k++) add(B.EARN.rex + k * B.EARN.period, 'coin', -12, 0.5, `fridge-rex +$2,000 pop #${k + 1}`);
for (let k = 0; B.EARN.sock + k * B.EARN.period < C.shut; k += 2) add(B.EARN.sock + k * B.EARN.period, 'coin', -14, 0.2, `sock +$240 pop`);
// ---- 19–20. Mia: "You have to shut it down! How do you stop the belt in the game?"
add(w(8, 'belt') - 0.05, 'blink', -14, -0.1, 'the belt highlighted');
// ---- 21. "...Rebirth." — dread
add(l(9).a - 0.05, 'sub_drop', -2, 0, 'the realization');
add(l(9).a + 0.1, 'reverse_swell', -10, 0.4, 'the rainbow rebirth icon turns behind him');
// ---- 22–23. "Rebirth?" / "You lose everything."
add(l(10).a + 0.1, 'blink', -14, 0.3, "Mia's ?");
// ---- 24. "The money." — the $847,000,000 plaque — ✗
add(C.money, 'whoosh', -8, 0, 'whip');
add(C.money + 0.08, 'ka_ching', -8, 0, '$847,000,000');
add(B.tMoneyX, 'stamp', -4, 0, '✗');
add(B.tMoneyX + 0.02, 'buzzer_wrong', -8, 0, '✗');
// ---- 25. "The base." — the lock sign — ✗
add(C.base, 'whoosh', -8, 0, 'whip');
add(C.base + 0.1, 'click', -10, 0, 'YOUR BASE lock sign');
add(B.tBaseX, 'stamp', -4, 0, '✗');
add(B.tBaseX + 0.02, 'buzzer_wrong', -8, 0, '✗');
// ---- 26. "Every single brainrot." — the card fan greys out one by one
add(C.every, 'whoosh', -8, 0, 'whip');
add(C.every + 0.05, 'paper', -8, -0.3, 'the cards fan in');
add(C.every + 0.25, 'paper', -10, 0.3, 'the cards fan in');
for (let i = 0; i < B.FAN_N; i++) { const tg = lerp(B.tSingle, B.tBrEnd - 0.2, i / (B.FAN_N - 1)); add(tg, 'stamp', -7 - (i % 2) * 2, r3(((i - (B.FAN_N - 1) / 2) * 290) / 960 * 0.7), `card ${i + 1} greys out ✗`); }
// ---- 27. "Back to zero." — the plaque rolls down to $0
add(C.zero + 0.1, 'money_counter', -6, 0, 'the counter rolls down');
add(B.tZero + 0.2, 'powerdown', -4, 0, '$0');
add(B.tZero + 0.22, 'impact', -8, 0, '$0 lands');
// ---- 28. "Every time I said 'one more'..." — the ghost bubble
add(B.tOne - 0.1, 'chat_pop', -10, 0.4, 'the ghost of "JUST ONE MORE!"');
add(B.tOne, 'reverse_swell', -14, 0.4, 'memory');
// ---- 29. "...there were ten more." — ten brainrots pop out of the window
add(C.ten, 'whoosh', -10, 0, 'cut to the window');
for (let i = 0; i < 10; i += 2) add(B.TEN0 + 0.18 + i * 0.11, 'pop', -10, 0.05 + i * 0.03, `brainrots #${i + 1}-${i + 2} ride out`);
add(B.TEN0 + 0.3, 'coins', -12, 0.1, 'coins with them');
add(B.tTen, 'impact', -4, 0.4, '×10');
// ---- 30–31. Lulu: quiet, rain on her window
add(C.girl + 0.3, 'music_box', -16, 0, 'a tiny music-box note');
// ---- 32. "And the computer was buried" — the dragon snoring, coiled round the house
add(C.coil + 0.25, 'snore', -6, 0, 'the dragon snoring around the house');
add(C.coil + 0.9, 'rumble', -14, 0, 'the house creaks under the coil');
// ---- 33. "under a mountain of money." — the dark bedroom, the mountain settling, brainrots asleep
add(C.buried + 0.3, 'coins', -12, 0, 'the coin mountain settles');
add(C.buried + 1.4, 'snore', -14, 0.1, 'brainrots asleep on the mountain');
add(C.buried + 2.6, 'coin', -16, 0.3, 'one coin slides down');
for (let k = 0; B.EARN.pancake + k < END; k++) add(B.EARN.pancake + k, 'coin', -18, 0, 'the sleeping penguin still earns +$25');
add(C.buried + 3.6, 'snore', -16, 0.2, 'snore');

// ================================================================= music (tiles [T0, END])
const silenceEnd = l(9).b + 0.25;
const music = [
  { start: T0, end: C.squeeze, mood: 'secret', energy: 0.6, in: 'cut', out: 'cut' },                 // the warning: alarm tension
  { start: C.squeeze, end: C.awe, mood: 'secret', energy: 1, in: 'swell', out: 'fade' },              // the squeeze, the eruption, the roar
  { start: C.awe, end: C.hungry, mood: 'wonder', energy: 0.55, in: 'fade', out: 'sting' },            // "A REAL Secret." / one million a second
  { start: C.hungry, end: C.dad, mood: 'secret', energy: 0.5, in: 'cut', out: 'cut' },                // hungry … CHOMP
  { start: C.dad, end: C.sky, mood: 'homey', energy: 0.3, in: 'cut', out: 'cut' },                    // Dad, sleepy
  { start: C.sky, end: C.petunias, mood: 'news', energy: 0.55, in: 'cut', out: 'sting' },             // the news
  { start: C.petunias, end: C.world, mood: 'tarantella', energy: 0.8, in: 'cut', out: 'cut' },        // Grubb, parmesan chaos
  { start: C.world, end: C.shut, mood: 'chaos', energy: 0.65, in: 'fade', out: 'cut' },               // the roof, the drowning town
  { start: C.shut, end: C.rebirth, mood: 'quest', energy: 0.5, in: 'cut', out: 'cut' },               // Mia: shut it down!
  { start: C.rebirth, end: silenceEnd, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },           // "...Rebirth." — dread
  { start: silenceEnd, end: C.door, mood: 'sad', energy: 0.4, in: 'fade', out: 'fade' },              // you lose everything / one more
  { start: C.door, end: C.coil, mood: 'tender', energy: 0.3, in: 'fade', out: 'fade' },               // Lulu with the empty box
  { start: C.coil, end: END, mood: 'secret', energy: 0.35, in: 'fade', out: 'fade' },                 // the coil, the buried computer
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= ambience beds
const amb = (start, end, name, gain_db) => ({ start: r3(Math.max(T0, start)), end: r3(Math.min(END, end)), name, gain_db });
const ambience = [
  amb(T0, C.burst, 'room', -12),
  amb(T0, C.burst, 'conveyor', -6),                 // the belt shuddering in the bedroom
  amb(C.burst, C.awe, 'wind', -8),
  amb(C.burst, C.awe, 'night', -14),
  amb(C.awe, C.million, 'room', -14),
  amb(C.awe, C.million, 'conveyor', -14),
  amb(C.million, C.hungry, 'wind', -10),
  amb(C.million, C.hungry, 'night', -14),
  amb(C.hungry, C.dad, 'room', -14),
  amb(C.hungry, C.dad, 'wind', -16),
  amb(C.dad, C.sky, 'room', -16),
  amb(C.sky, C.land, 'wind', -10),
  amb(C.land, C.experts, 'crowd', -10),
  amb(C.experts, C.petunias, 'room', -18),
  amb(C.petunias, C.world, 'town', -12),
  amb(C.world, C.drown, 'wind', -10),
  amb(C.world, C.drown, 'night', -14),
  amb(C.drown, C.rebirth, 'town', -12),
  amb(C.drown, C.rebirth, 'conveyor', -16),
  amb(C.rebirth, C.money, 'wind', -12),
  amb(C.rebirth, C.money, 'night', -16),
  amb(C.ten, C.door, 'conveyor', -10),
  amb(C.oneMore, C.coil, 'night', -14),
  amb(C.door, C.coil, 'rain', -10),
  amb(C.coil, END, 'wind', -14),
  amb(C.buried, END, 'room', -16),
].filter((a) => a.end > a.start);

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 08', start: r3(T0), end: r3(END), music, ambience, footsteps: [], sfx };
fs.writeFileSync(path.join(__dirname, 'sc08.json'), JSON.stringify(out, null, 1));
console.log(`wrote sc08.json: ${music.length} music, ${ambience.length} ambience, ${sfx.length} sfx`);
