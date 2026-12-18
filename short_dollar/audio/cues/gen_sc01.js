#!/usr/bin/env node
// Sound cue sheet generator for the Short "$1 a Second vs $1,000,000 a Second… for 60 Seconds" (SC 01, 0 … 67.95):
// the cover punch-in (cards slam, +$1 ting, the MILLION ka-ching + coin burst), the start whistle on "I'll take the box." and the
// game timer ticking every timer second (louder from 0:50, the final three beeps), Scatolino's +$1 coin every timer second and the
// dragon's +$1M showers, the SECRET portal hum, the CHANT (dramatic → orchestra hit + roar + coin burst), the candy dream, the
// chain + shades bling, SOLD! stamp, the river of gold burying the mansion (splashes, rumble), the lonely cricket under "I can't
// find my house.", the whole town cheering, Mo's Mart (door bell, coins on the counter, the register, the tag spins up to a
// million → record scratch on "ONE MILLION?!"), the giant sack avalanche + sad trombone, TIME! (end whistle, orchestra hit,
// explosion), the scoreboard pops, the climb through the seam, the NO! stamp + rimshot, "YOU PICK?" and the whoosh back to the
// cover for the loop.
// Every time comes from the voice timeline exactly like scenes/s01.js: the cut list (CUT) and the beats (BEATS) are imported from
// the scene module (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc01.js && python3 audio/validate_cues.py audio/cues/sc01.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s01');
const { RANGES } = require('../../scenes/main');
const { L } = V;

const l = (i) => L('01.' + i);
const w = (i, word, n = 0) => l(i).word(word, n).t0;
const T0 = RANGES[0].a, END = RANGES[0].b;

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 540) / 540) * 0.7, -1, 1));     // pan from the vertical frame's x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 && t < END) sfx.push([r3(t), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s01.js)
// ---- 0. the COVER / hook: "One dollar a second... or ONE MILLION dollars a second? For sixty seconds."
add(0.02, 'impact', -2, 0, 'cover: both cards punch in');
add(0.05, 'ui_pop', -6, -0.3, 'Scatolino card');
add(0.12, 'ui_pop', -6, 0.3, 'SECRET dragon card');
add(w(0, 'dollar') - 0.03, 'coin', -4, P(790), '"$1" pulses, Scatolino pops +$1');
add(w(0, 'dollar') + 0.05, 'chime', -10, P(790), '+$1 ting');
add(w(0, 'million') - 0.05, 'ka_ching', 0, 0, '"$1,000,000" slams');
add(w(0, 'million'), 'coins', -2, 0, 'coin burst out of the number');
add(w(0, 'million') + 0.05, 'impact', -6, 0, 'shake');
add(w(0, 'million') + 0.15, 'monster_roar', -12, P(780), 'the dragon on the cover roars');
add(w(0, 'sixty') - 0.1, 'ui_pop', -4, 0, '"60 SECONDS" tab pops under the timer');
add(w(0, 'sixty') + 0.1, 'countdown_tick', -6, 0, 'the timer pulses');
// ---- 1. the picks: "I'll take the box." (top) / Chase + the SECRET portal (bottom)
add(C.worlds, 'whoosh', -4, 0, 'whip into the two worlds');
add(C.worlds + 0.1, 'portal_open', -8, P(900), 'the SECRET portal spins open in the plaza');
add(B.T_A, 'whistle', -2, 0, 'start whistle — TIMER GO!');
add(B.T_A + 0.02, 'level_up', -8, P(880), '"GO!"');
add(B.tScoop, 'boing', -10, P(650), 'Scatolino hops into his arms');
add(B.tHeld, 'heart_pop', -8, P(540), 'held — a little heart');
add(B.tHeld + 0.1, 'squeak', -12, P(540), 'happy squeak');
add(B.tBox, 'giggle', -10, P(300), '"Bro took the BOX." — Chase snickers, points up');
add(B.tBox + 0.2, 'squeak', -12, P(540), 'Scatolino, offended (top)');
add(C.dragonLine, 'reverse_swell', -8, P(900), '"I\'m taking the DRAGON." — the portal grows');
add(C.dragonLine + 0.15, 'portal_open', -4, P(900), 'the portal flares');
add(B.tW, 'stamp', 0, P(810), 'the giant "W" stamp');
add(B.tW + 0.05, 'crowd_cheer', -12, 0, 'the plaza crowd');
// ---- 2. CHANT: "Spaghettone... DRAGONE!" — the dragon bursts out of the portal
add(l(3).a, 'dramatic', 0, 0, 'CHANT banner: "Spaghettone..."');
add(B.tSpag + 0.1, 'rumble', -4, P(900), 'the portal shudders');
add(B.tSpag + 0.25, 'monster_growl', -6, P(900), 'noodle coils pour out of the portal');
add(B.tSpag + 0.6, 'whoosh_up', -8, P(700), 'it rises over Chase');
add(B.tDrag - 0.02, 'orch_hit', 3, 0, 'CHANT payoff: DRAGONE! (rainbow detonation)');
add(B.tDrag + 0.02, 'monster_roar', 0, P(700), 'the dragon roars');
add(B.tDrag + 0.05, 'coins', 0, P(700), 'coin burst from its jaws');
add(B.tDrag + 0.1, 'crowd_gasp', -8, 0, 'the plaza looks up');
add(B.tDrag + 0.2, 'ka_ching', -4, P(760), '$1,000,000/s counter pops in');
add(B.tDrag + 0.1, 'shine', -10, 0, 'rainbow flash across the top world');
// ---- 3. "Ten bucks! Candy money!" (top) / the dragon loops over the plaza, coin rain (bottom)
add(C.ten, 'whoosh', -6, 0, 'cut');
add(C.ten + 0.2, 'whoosh_long', -8, 0.4, 'the dragon flies across the plaza');
add(C.ten + 0.3, 'money_counter', -10, 0, 'the bottom counter spins up');
add(B.tCandy - 0.08, 'pop', -6, P(810), 'the candy dream bubble');
add(B.tCandy + 0.05, 'heart_pop', -8, P(500), 'heart eyes');
add(B.tCandy + 0.2, 'sparkle', -12, P(810), 'candy sparkle');
// ---- 4. "Ten MILLION!" — the gold chain + shades drop on
add(C.million, 'zoom_in', -8, 0, 'push in on Chase');
add(B.tMil - 0.03, 'ka_ching', 2, 0, 'TEN MILLION — the chain drops on');
add(B.tMil + 0.05, 'shine', -6, 0, 'gold chain bling');
add(B.tMil + 0.32, 'equip', -6, 0, 'shades on');
add(B.tMil + 0.45, 'sparkle', -12, 0.2, 'bling');
// ---- 5. "I just bought a MANSION!" — SOLD!
add(C.mansion, 'whoosh', -4, -0.3, 'whip to the mansion');
add(B.tMansion - 0.05, 'stamp', 2, P(800), 'SOLD! slams across the sign');
add(B.tMansion, 'ka_ching', -2, 0, 'bought');
add(B.tMansion + 0.1, 'tada', -8, 0, 'Chase poses');
add(l(5).b + 0.3, 'whoosh_long', -10, -0.4, 'the dragon loops over the roof');
add(l(5).b + 0.4, 'coins', -10, 0, 'coins rain on the lawn');
// ---- top: calm on the bench — coin tosses for Scatolino to catch
for (const tt of B.tosses) {
  if (tt >= C.town) continue;
  add(tt + 0.1, 'swish', -14, -0.1, 'the hero tosses a coin');
  add(tt + 0.45, 'jump', -14, 0.1, 'Scatolino hops');
  add(tt + 0.8, 'coin', -8, 0.1, 'caught — on his head!');
}
// ---- 6. "Twenty seconds in, Chase's mansion was... somewhere under the coins."
add(C.bury, 'whoosh_long', -4, 0.4, 'the dragon swoops in over the mansion');
add(C.bury + 0.4, 'monster_roar', -6, 0.3, 'jaws wide');
add(B.tPour, 'coins', 0, 0.2, 'a river of gold pours out of its mouth');
add(B.tPour + 0.1, 'splash', -6, 0.2, 'gold splashes on the roof');
add(B.tPour + 0.5, 'rumble', -6, 0, 'the coin flood rises');
add(B.tPour + 0.6, 'slide_up', -10, -0.3, 'Chase is lifted by the coins');
add(B.tPour + 1.3, 'splash', -8, 0, 'splash');
add(B.tPour + 2.3, 'splash', -8, 0.1, 'splash');
add(B.tUnder, 'big_splash', -2, 0, '"under" — the mansion goes under');
add(B.tCoins6, 'coins', 2, 0, '"the coins." — only the flag sticks out');
add(B.tCoins6 + 0.05, 'impact', -6, 0, 'shake');
// ---- 7. "Bro. I can't find my house." — chest-deep in the coin mountain
add(C.stuck, 'pop', -8, 0, 'cut: Chase stuck in the coin mountain');
add(C.stuck + 0.2, 'coins', -14, 0.2, 'coins trickling down the mountain');
add(B.tFind - 0.1, 'giggle', -8, -0.2, 'the hero snickers (top close-up)');
add(l(7).b + 0.1, 'cricket', -10, 0.3, 'lonely cricket');
// ---- 8. "Coins were raining on the whole town. So EVERYBODY got rich." — neighbours shovelling coins into sacks
add(C.town, 'whoosh', -6, 0, 'cut to the drowned street');
add(C.town + 0.05, 'coins', -2, 0, 'coin rain over the whole town');
add(C.town + 0.3, 'money_counter', -10, 0, 'the counter spins');
for (let k = 0; C.town + 0.6 + k * 0.75 < B.tEvery - 0.2; k++) add(C.town + 0.6 + k * 0.75, k % 2 ? 'metal_clank' : 'swish', -14, k % 2 ? -0.2 : 0.3, 'shovels scooping coins into sacks');
add(B.tEvery - 0.05, 'crowd_cheer', 0, 0, '"EVERYBODY" — the street jumps with their sacks');
add(B.tEvery, 'tada', -4, 0, 'EVERYBODY GOT RICH! banner');
add(B.tEvery + 0.05, 'ka_ching', -6, 0, 'sacks up');
add(C.walk2, 'whoosh', -8, 0, 'top: whip ahead to Mo\'s Mart');
add(C.drag, 'whoosh', -8, 0, 'bottom: whip — Chase drags his sack');
add(C.drag + 0.2, 'cloth', -12, -0.2, 'the sack scraping through the coins');
// ---- 9. Mo's Mart: "That's a dollar fifty, kid." / "Candy bar? That'll be one million dollars."
add(C.shop, 'bell', -6, 0, 'the shop door bell');
add(C.shop + 0.05, 'door_open', -10, 0, 'inside Mo\'s Mart');
add(C.shop + 0.4, 'thud', -10, P(320), 'Chase\'s sack on the counter (bottom)');
add(B.tFifty - 0.35, 'coin', -6, P(400), 'two coins on the counter (top)');
add(B.tFifty - 0.2, 'coin', -8, P(420), 'coin');
add(B.tKid + 0.1, 'ka_ching', -4, P(700), 'the register (top)');
add(B.tKid + 0.2, 'slide_up', -10, P(500), 'the candy bar slides to him');
add(B.tKid + 0.35, 'squeak', -10, P(480), 'Scatolino hops on the counter');
add(B.tFlip1, 'ui_pop', -4, P(450), 'the tag spins: $15');
add(B.tFlip1 + 0.02, 'swish', -10, P(450), 'spin');
add(l(10).a + 1.0, 'swish', -10, P(500), 'top: a pizza box slides across');
add(l(10).a + 1.1, 'ka_ching', -10, P(700), 'top: pizza bought');
add(B.tFlip2, 'ui_pop', -2, P(450), 'the tag spins: $1,500');
add(B.tFlip2 + 0.02, 'swish', -8, P(450), 'spin');
add(B.tFlip3 - 0.03, 'dramatic', -2, P(450), 'the tag: $1,000,000');
add(B.tFlip3, 'impact', -4, 0, 'shake');
add(B.tFlip3 + 0.15, 'beep', -12, P(700), 'the register reads $1M');
// ---- 10. "ONE MILLION?!"
add(C.shock - 0.02, 'record_scratch', 0, 0, 'record scratch — the music stops');
add(C.shock + 0.02, 'zoom_in', -2, 0, 'smash zoom on Chase');
add(C.shock + 0.08, 'shock', -6, 0, 'shocked boing');
add(C.leave + 0.3, 'bell', -12, -0.3, 'top: the hero leaves with candy + pizza');
add(C.runOut, 'whoosh', -6, -0.4, 'Chase bolts out of the shop');
add(C.runOut + 0.05, 'skid', -8, -0.4, 'skid');
// ---- 11. "When everybody has a million... a million buys you a candy bar."
add(C.sack, 'whoosh', -8, 0, 'whip — Chase drags in a GIANT sack');
add(C.sack + 0.1, 'pop', -10, 0, 'top: pizza on the bench');
add(C.sack + 0.6, 'cloth', -10, -0.3, 'the giant sack scraping');
add(B.tBuys - 0.45, 'whoosh_up', -6, 0, 'he heaves it onto the counter');
add(B.tBuys, 'thud', 0, 0.1, 'THUD — "buys"');
add(B.tBuys + 0.02, 'coins', 2, 0.2, 'the sack bursts: a coin avalanche over the counter');
add(B.tBuys + 0.1, 'money_counter', -6, 0.2, 'avalanche');
add(B.tCandyBar - 0.1, 'slide_up', -6, 0.2, 'ONE candy bar slides back over the mountain');
add(B.tCandyBar + 0.4, 'ui_pop', -6, -0.1, '"x1"');
add(B.tCandyBar + 0.65, 'sad_trombone', -6, -0.1, 'Chase and his one candy bar');
add(C.sack + 1.6, 'chomp', -16, 0.1, 'Scatolino nibbles his slice (top)');
add(C.sack + 3.4, 'chomp', -16, 0.1, 'nibble');
// ---- 12. "Time!" — the timer explodes
add(B.T_B - 0.02, 'whistle', -2, 0, 'end whistle');
add(B.T_B, 'orch_hit', 3, 0, 'TIME! — the timer explodes');
add(B.T_B + 0.02, 'explosion_small', -2, 0, 'shards + coin burst over the seam');
add(B.T_B + 0.05, 'coins', -4, 0, 'coin burst');
add(B.T_B + 0.15, 'confetti', -8, 0, 'TIME! banner');
// ---- 13. the scoreboard: "Sixty dollars... and pizza with your best friend. Sixty million... and one candy bar."
add(C.score, 'whoosh', -8, 0, 'flash to the scoreboard');
add(B.tSixty, 'ka_ching', -4, -0.3, '"$60" slams');
add(B.tDollars, 'pop', -8, -0.1, 'CANDY tile');
add(B.tPizzaW, 'pop', -8, 0.15, 'PIZZA tile');
add(B.tFriend, 'heart_pop', -4, 0.4, 'BEST FRIEND tile');
add(B.tSixtyM - 0.1, 'ka_ching', -4, 0, '"$60,000,000" slams');
add(B.tSixtyM, 'money_counter', -12, 0, '…');
add(B.tBar, 'buzzer_wrong', -6, -0.2, '"1 CANDY BAR"');
add(B.tBar + 0.4, 'pop', -10, 0.3, '"HOUSE UNDER COINS"');
// ---- 14. "...Can I have a slice?" — Chase climbs up through the seam
add(C.slice - 0.1, 'whoosh_up', -6, 0.3, 'Chase scrambles up out of his half');
add(C.slice + 0.3, 'thud', -8, 0.3, 'hands slap the seam');
add(C.slice + 0.45, 'boing', -12, 0.3, 'his head pops over the ledge');
add(l(15).b - 0.1, 'blush', -10, 0.3, 'puppy eyes');
// ---- 15. "Sca-to-li-NO!"
add(C.no, 'zoom_in', -6, 0, 'smash in on Scatolino guarding the pizza');
add(C.no + 0.1, 'squeak', -10, 0, 'angry squeak');
add(B.tNo - 0.03, 'stamp', 2, 0, 'NO! stamp');
add(B.tNo + 0.05, 'fall_whistle', -6, 0.3, 'Chase lets go and drops');
add(B.tNo + 0.45, 'coins', -6, 0.3, 'splash into the coin mountain');
add(l(16).b + 0.05, 'rimshot', 0, 0, 'the button');
// ---- 16. "Which one would YOU pick?" — then whoosh back to the cover (loop)
add(C.pick, 'whoosh', -6, 0, 'whip to both worlds');
add(C.pick + 0.1, 'ui_pop', -4, 0, 'YOU PICK?');
add(B.tYou - 0.05, 'boing', -8, 0, '"YOU" — the sign bumps');
add(B.tYou + 0.3, 'sparkle', -12, 0, 'arrows up / down');
add(C.pick + 1.3, 'coin', -12, -0.2, 'Scatolino +$1 (top)');
add(C.pick + 2.2, 'coins', -12, 0.2, 'dragon coin shower (bottom)');
add(C.loop - 0.05, 'whoosh', -4, 0, 'flash back to the cover');
add(C.loop + 0.02, 'impact', -6, 0, 'the cover — loops to frame 0');

// ================================================================= the clock: timer ticks + the coin rhythm (every timer second)
// (added after the shot cues: a rhythm coin is dropped when a bigger money hit already sits within 0.25 s)
const MONEY = new Set(['coin', 'coins', 'ka_ching', 'money_counter', 'big_splash', 'orch_hit']);
const free = (t) => !sfx.some((e) => MONEY.has(e[1]) && Math.abs(e[0] - t) < 0.25);
for (let n = 1; n <= 60; n++) {
  const tn = B.tAt(n);
  if (n < 50) add(tn, 'countdown_tick', -19, 0, `timer 0:${String(n).padStart(2, '0')}`);
  else if (n < 57) add(tn, 'countdown_tick', -8, 0, `timer 0:${n} (hot)`);
  else if (n < 60) add(tn, 'countdown_final', -3, 0, `timer 0:${n} — final seconds, red pulse`);
  // Scatolino's +$1 (top) — skip the beats that already carry a big hit
  if (n < 60 && free(tn + 0.02, 'coin')) add(tn + 0.02, 'coin', -15, -0.15, `+$1 pop #${n} (top)`);
  // the dragon's +$1M shower (bottom), every other timer second once it is out
  if (tn > B.tDrag + 0.5 && n < 60 && n % 2 === 0 && free(tn + 0.05, 'coins')) add(tn + 0.05, 'coins', -16, 0.15, `+$1M shower (bottom)`);
}


// ================================================================= music (tiles [T0, END])
const music = [
  { start: T0, end: C.worlds, mood: 'brainrot', energy: 0.75, in: 'cut', out: 'sting' },            // the cover / hook
  { start: C.worlds, end: C.chant, mood: 'brainrot', energy: 0.5, in: 'cut', out: 'cut' },          // the picks (dialogue)
  { start: C.chant, end: C.ten, mood: 'secret', energy: 1, in: 'swell', out: 'sting' },              // CHANT: the dragon bursts out
  { start: C.ten, end: C.bury, mood: 'rich', energy: 0.65, in: 'cut', out: 'cut' },                  // ten bucks / ten MILLION / mansion
  { start: C.bury, end: C.stuck, mood: 'tarantella', energy: 0.75, in: 'cut', out: 'tapestop' },     // the river of gold buries it
  { start: C.stuck, end: C.town, mood: 'playful', energy: 0.3, in: 'cut', out: 'cut' },              // "I can't find my house."
  { start: C.town, end: C.shop, mood: 'rich', energy: 0.85, in: 'cut', out: 'cut' },                 // everybody got rich / the walk
  { start: C.shop, end: C.shock, mood: 'playful', energy: 0.45, in: 'cut', out: 'scratch' },         // two Mo's Marts, the tag spins
  { start: C.shock, end: C.runOut, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },              // "ONE MILLION?!"
  { start: C.runOut, end: C.sack, mood: 'chaos', energy: 0.7, in: 'cut', out: 'cut' },               // he runs for a bigger sack
  { start: C.sack, end: B.tAt(56), mood: 'homey', energy: 0.4, in: 'cut', out: 'fade' },             // "When everybody has a million..."
  { start: B.tAt(56), end: C.time, mood: 'climax', energy: 0.8, in: 'swell', out: 'sting' },         // 0:56 … 0:59
  { start: C.time, end: C.score, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                // TIME! (the hits carry it)
  { start: C.score, end: C.slice, mood: 'tender', energy: 0.4, in: 'fade', out: 'cut' },             // the scoreboard
  { start: C.slice, end: C.no, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                  // "...Can I have a slice?"
  { start: C.no, end: C.pick, mood: 'brainrot', energy: 0.6, in: 'cut', out: 'cut' },                // Sca-to-li-NO!
  { start: C.pick, end: END, mood: 'brainrot', energy: 0.8, in: 'cut', out: 'cut' },                 // YOU PICK? → loops into the hook
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= ambience beds
const amb = (start, end, name, gain_db) => ({ start: r3(Math.max(T0, start)), end: r3(Math.min(END, end)), name, gain_db });
const ambience = [
  amb(C.worlds, C.shop, 'birds', -14),               // the calm top world
  amb(C.worlds, C.ten, 'crowd', -14),                // the plaza
  amb(C.worlds, C.ten, 'portal_hum', -12),           // the SECRET portal
  amb(C.ten, C.mansion, 'crowd', -16),
  amb(C.mansion, C.stuck, 'wind', -16),
  amb(C.town, C.shop, 'town', -10),
  amb(C.shop, C.sack, 'room', -14),                  // inside Mo's Mart
  amb(C.sack, C.pick, 'town', -16),                  // the bench outside
  amb(C.sack, C.pick, 'birds', -18),
].filter((a) => a.end > a.start);

// ================================================================= footsteps (walk(ph·K) → a step every π/K s)
const steps = (start, end, K, surface, gain_db, pan) => ({ start: r3(start), end: r3(Math.min(end, END)), interval: r3(Math.PI / K), surface, gain_db, pan });
const footsteps = [
  steps(C.town, C.walk2, 7.2, 'hard', -12, -0.1),          // the hero walks to Mo's Mart (top)
  steps(C.walk2, C.shop, 7.2, 'hard', -12, -0.1),
  steps(C.drag, C.shop, 7, 'soft', -12, 0.1),              // Chase wading through coins (bottom)
  steps(C.leave, C.leave + 1.8, 7.2, 'hard', -14, -0.3),   // the hero walks out with the pizza (top)
  steps(C.runOut, C.runOut + 0.7, 14, 'hard', -10, -0.4),  // Chase runs off (bottom)
  steps(C.sack, B.tBuys - 0.45, 5, 'hard', -8, -0.2),      // heavy steps dragging the giant sack
].filter((s) => s.end > s.start);

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 01', start: r3(T0), end: r3(END), music, ambience, footsteps, sfx };
fs.writeFileSync(path.join(__dirname, 'sc01.json'), JSON.stringify(out, null, 1));
console.log(`sc01.json: ${music.length} music segments, ${ambience.length} beds, ${footsteps.length} footstep runs, ${sfx.length} sfx`);
