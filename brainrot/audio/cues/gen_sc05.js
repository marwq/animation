#!/usr/bin/env node
// Sound cue sheet generator for SC 05 · RICH: the swagger walk down the school hallway (steps, coins tumbling out of the backpack,
// the ducklings' squeaks + coin pops), "…rich." (shine, ka-ching, the kids gasp, the RICH METER overflows, RICH. stamp, coin
// fountain); the cafeteria: the ceiling hatches clank open, pizzas rain (whooshes + splats, PIZZA PARTY!), the cheer on "On me!",
// the hype kid's GOAT! (orch hit), the chanting room (cheer, applause, chat bubbles, thrown coins); the hallway stall: bills
// rustling, the $50 tag, the bill flies, SOLD! (ka-ching), "Next!" whip; the homework sheet, "No." (vine boom), the eyebrow, CHOMP
// (the sheet into the toaster, rattle), homework toast pops up (boing), SOLD! again; the 2ND PERIOD bell, the split-screen divider
// slam, the chips, coin pops on the HAVE half, the WANT half gasps; the queue + rolling CASH; Mia's table: +$25 coins landing on
// her notebook every second, sparkle on "incredible", the glasses swish, the coin fountain on "best part", the gulp; the cutaways
// (whip, the belt out of the window, the whoosh pull-back over the belt tangle); SNAP!, the riser into the DISASTER timer (alarm +
// ticks), the hero's gulp, the coin rolling off the table → across the cafeteria → tap on Chase's sneaker, the pick-up, the bite
// (chomp + ting), the OPEN! base sign (alarm beep), the heartbeat → "stolen" (dramatic + sub drop), the coin flip spinning into
// the lens (impact) — gold-out into SC 06.
// Every time comes from the voice timeline exactly like scenes/s05.js: the cut list (CUT) and the beats (BEATS) are imported from
// the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc05.js && python3 audio/validate_cues.py audio/cues/sc05.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s05');
const { L } = V;

const l = (i) => L('05.' + i);
const w = (i, word, n = 0) => l(i).word(word, n).t0;
const T0 = V.scene('SC 05').start, END = V.scene('SC 06').start;    // == main.js RANGES for SC 05

const r3 = (x) => Math.round(x * 1000) / 1000;
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(t, T0)), name, g, r3(pan), note]); };
const pops = (t0, a, b, g, pan, note, every = 1) => { for (let k = Math.ceil((a - t0) / every); t0 + k * every < b; k++) if (t0 + k * every >= a) add(t0 + k * every, 'coin', g, pan, note); };

// ================================================================= SFX, shot by shot (same order as scenes/s05.js)
// ---- 1. the walk: coin trail + brainrot ducklings
add(T0, 'whoosh', -8, -0.4, 'in from the whip: the school hallway');
add(T0 + 0.15, 'coins', -12, 0.2, 'coins tumbling out of his backpack');
for (let i = 0; i < 4; i++) add(T0 + 0.35 + i * 0.36, 'coin', -18, 0.3, 'a coin drops on the floor (trail)');
add(T0 + 0.3, 'squeak', -16, 0.4, 'the pancake penguin waddling behind');
add(T0 + 0.8, 'chick_peep', -16, 0.6, 'the pizza chicken');
pops(T0, T0, C.rich, -16, 0.4, 'duckling +$25');
pops(T0 + 0.42, T0, C.rich, -18, 0.6, 'duckling +$2');
// ---- 2. "…rich."
add(B.tRich - 0.05, 'shine', -2, 0, 'coin eyes');
add(B.tRich, 'ka_ching', -4, 0, '"rich."');
add(B.tRich + 0.03, 'stamp', -8, -0.4, 'RICH. stamp');
add(B.tRich + 0.06, 'crowd_gasp', -10, 0, 'the kids gasp');
add(B.tRich + 0.3, 'alarm_beep', -12, 0.7, 'RICH METER overflows: TOO RICH!');
add(B.tRich + 0.1, 'coins', -10, -0.1, 'coin fountain');
// ---- 3. "Pizza for EVERYBODY! On me!"
add(C.pizza, 'whoosh', -10, 0, 'cut to the cafeteria');
add(B.tEvery - 0.1, 'metal_clank', -6, 0, 'the ceiling hatches clank open');
add(B.tEvery, 'whoosh_down', -8, 0, 'pizzas rain');
add(B.tEvery + 0.05, 'tada', -8, 0.4, 'PIZZA PARTY!');
for (let i = 0; i < 6; i++) add(B.tEvery + 0.87 + i * 0.48, 'splat', -14 - (i % 2) * 4, -0.5 + 0.2 * i, 'a pizza lands on a table');
add(B.tOnMe, 'crowd_cheer', -6, 0, '"On me!"');
// ---- 4. "You're the GOAT!"
add(C.goat, 'zoom_in', -8, 0.2, 'the hype kid');
add(C.goat + 0.15, 'splat', -12, 0.2, 'he catches a slice');
add(B.tGoat, 'orch_hit', -6, 0.3, 'GOAT!');
add(B.tGoat + 0.02, 'stamp', -8, 0.4, 'GOAT! stamp');
// ---- 5. the chanting room
add(C.chant, 'crowd_cheer', 0, 0, 'the whole cafeteria chants');
add(C.chant + 0.3, 'applause', -8, 0, 'applause');
add(C.chant + 0.1, 'coins', -6, 0, 'he throws coins into the crowd');
add(C.chant + 1.2, 'coins', -10, 0, 'more coins');
for (let i = 0; i < 5; i++) add(C.chant + 0.2 + i * 0.55, 'chat_pop', -14, -0.6 + 0.3 * i, 'GOAT! / LEGEND / W bubbles');
// ---- 6. the stall
add(C.stall, 'whoosh', -10, 0.3, 'cut to the hallway stall');
add(C.stall + 0.2, 'paper', -16, 0.5, 'the queue waving dollar bills');
add(C.stall + 0.4, 'kids_laugh', -18, 0.5, 'excited queue');
// ---- 7. "For you? Fifty bucks. Next!"
add(B.tFifty, 'stamp', -4, 0.3, '$50 tag');
add(B.tBill - 0.05, 'swish', -10, 0.4, 'the bill flies to the table');
add(B.tBill + 0.3, 'paper', -10, 0.1, 'the bill lands');
add(B.tSold, 'ka_ching', 0, 0.2, 'SOLD!');
add(B.tSold + 0.02, 'stamp', -4, 0.4, 'SOLD! stamp');
add(B.tSold + 0.05, 'whoosh_up', -12, 0.4, 'the toaster tiger handed over');
add(B.tNext, 'whoosh', -6, 0.6, '"Next!" — kid 1 swept out, whip');
// ---- 8. "Can it do my homework?"
add(C.hw + 0.1, 'paper', -10, 0.4, 'the homework sheet held up');
// ---- 9. "No."
add(B.tNo + 0.05, 'boom', -8, 0, '"No."');
add(B.tBut, 'swish', -14, 0, 'one eyebrow up');
// ---- 10. "…EAT your homework."
add(B.tEat - 0.1, 'paper', -8, 0.4, 'the sheet snatched');
add(B.tEat, 'chomp', 0, 0.3, 'CHOMP! into the toaster slots');
add(B.tEat + 0.1, 'metal_clank', -12, 0.3, 'the toaster rattles');
add(B.tToast, 'boing', -4, 0.3, 'homework toast pops up');
add(B.tToast + 0.35, 'ka_ching', -4, 0.4, 'sold again');
add(B.tToast + 0.37, 'stamp', -6, 0.5, 'SOLD! stamp');
// ---- 11. the split screen
add(B.tPeriod - 0.1, 'bell', -4, 0, '2ND PERIOD bell');
add(B.tHalf, 'stamp', -4, 0, 'the divider slams down the middle');
add(B.tHalf + 0.02, 'whoosh_down', -8, 0, 'divider');
add(B.tHad, 'ui_pop', -8, -0.5, 'HALF: HAS ONE ✓');
pops(C.half, C.half + 0.5, C.queue, -16, -0.5, 'the HAVE half pops coins');
add(B.tOther - 0.1, 'ui_pop', -10, 0.5, 'the grey lifts off the other half');
add(B.tWanted, 'ui_pop', -6, 0.5, 'OTHER HALF: WANTS ONE');
add(B.tWanted + 0.1, 'crowd_gasp', -12, 0.5, 'they reach for the brainrots');
// ---- 12. the queue + CASH
add(C.queue, 'whoosh_long', -10, 0, 'pull back down the hall');
add(C.queue + 0.1, 'ka_ching', -8, -0.6, 'CASH counter');
add(C.queue + 0.3, 'money_counter', -10, -0.6, 'CASH rolling');
add(C.queue + 0.4, 'kids_laugh', -18, 0.3, 'the queue');
// ---- 13. Mia: +$25 coins landing on her notebook
add(C.mia, 'whoosh', -12, 0, 'back to the cafeteria table');
{ const t0 = C.mia + 0.2; for (let k = 0; t0 + k < B.tPlan; k++) add(t0 + k + 0.85, 'coin', -12 - (k % 2) * 3, 0.15, '+$25 lands on her notebook'); }
add(B.tIncredible, 'sparkle', -8, 0.2, '"incredible" — her eyes go wide');
// ---- 14. "where do they come from?"
add(l(9).a + 0.1, 'swish', -14, 0.2, 'she pushes her glasses up');
// ---- 15. "It doesn't stop!"
add(l(10).a, 'cloth', -14, -0.2, 'arms wide');
add(B.tBest - 0.3, 'coins', -6, 0.1, 'coin fountain');
add(B.tBest, 'robux', -10, 0, '"best part"');
// ---- 16. "Did you check where the belt goes?"
add(l(11).b - 0.2, 'gulp', -10, -0.3, 'his grin freezes');
// ---- 17. "Out the window." / 18. "kind of everywhere."
add(C.window, 'whoosh', -8, -0.5, 'cutaway: the hero\'s window');
add(B.tWin, 'pop', -10, 0.1, 'a rider comes out of the window');
add(C.everywhere, 'whoosh_long', -6, 0, 'pull back: belts everywhere');
add(B.tEverywhere - 0.1, 'chick_peep', -16, 0.4, 'brainrots everywhere');
add(B.tEverywhere + 0.2, 'squeak', -18, -0.4, 'brainrots everywhere');
// ---- 19. "That's not a business plan."
add(C.plan, 'whoosh', -12, 0.3, 'back to Mia');
add(B.tPlan, 'slap', -8, 0.3, 'SNAP!');
// ---- 20. "That's a disaster with a timer."
add(B.tTimer - 2.0, 'riser', -10, 0, 'into the DISASTER timer');
add(B.tTimer, 'alarm_beep', -4, -0.1, 'DISASTER IN 0:59 slams down');
add(B.tTimer + 1.0, 'countdown_tick', -10, -0.1, '0:58');
add(B.tTimer + 0.3, 'gulp', -8, -0.2, 'his grin melts');
add(B.tRoll, 'coin', -12, 0.3, 'a coin rolls off the table');
// ---- 21. Chase
add(C.chase, 'whoosh', -10, 0.5, 'across the cafeteria');
add(B.tBump, 'tap', -12, 0.3, 'the coin bumps his sneaker');
add(B.tBump + 0.05, 'coin', -14, 0.3, 'it falls flat');
add(B.tPick, 'cloth', -14, 0.3, 'he picks it up');
add(B.tBite, 'chomp', -8, 0.3, 'he bites the coin');
add(B.tBite + 0.05, 'shine', -4, 0.4, 'ting!');
// ---- 22. "You have a base now."
add(B.tBase - 0.1, 'ui_pop', -6, 0.5, 'the base sign pops up');
add(B.tBase + 0.05, 'alarm_beep', -10, 0.5, 'OPEN!');
// ---- 23. "And bases… can be stolen."
add(B.tBases, 'heartbeat', -8, 0, 'extreme close-up');
add(B.tStolenW, 'dramatic', -2, 0, '"stolen."');
add(B.tStolenW + 0.02, 'sub_drop', -6, 0, 'red slam');
// ---- 24. the coin flip into the lens
add(B.tToss, 'whoosh_up', -8, 0.2, 'he flips the coin');
add(B.tToss + 0.05, 'shine', -10, 0.2, 'coin glint');
add(B.tToss + 0.6, 'coin', -6, 0, 'the coin spinning toward the lens');
add(END - 0.14, 'impact', -4, 0, 'gold-out into SC 06');
sfx.sort((a, b) => a[0] - b[0]);

// ================================================================= music (tiles [T0, END])
const music = [
  { start: T0, end: C.pizza, mood: 'rich', energy: 0.8, in: 'cut', out: 'sting' },
  { start: C.pizza, end: C.stall, mood: 'brainrot', energy: 0.85, in: 'cut', out: 'cut' },
  { start: C.stall, end: C.half, mood: 'tycoon', energy: 0.55, in: 'cut', out: 'sting' },
  { start: C.half, end: C.mia, mood: 'montage', energy: 0.8, in: 'cut', out: 'fade' },
  { start: C.mia, end: C.window, mood: 'playful', energy: 0.4, in: 'fade', out: 'cut' },
  { start: C.window, end: C.plan, mood: 'tarantella', energy: 0.7, in: 'cut', out: 'scratch' },
  { start: C.plan, end: C.timer, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },
  { start: C.timer, end: C.chase, mood: 'glitch_build', energy: 0.5, in: 'cut', out: 'cut' },
  { start: C.chase, end: END, mood: 'heist', energy: 0.5, in: 'fade', out: 'sting' },
].map((m) => ({ ...m, start: r3(m.start), end: r3(m.end) }));

// ================================================================= ambience
const amb = (start, end, name, gain_db) => ({ start: r3(start), end: r3(end), name, gain_db });
const ambience = [
  amb(T0, C.pizza, 'crowd', -22),
  amb(C.pizza, C.stall, 'crowd', -12),
  amb(C.stall, C.mia, 'crowd', -20),
  amb(C.mia, C.window, 'crowd', -20),
  amb(C.window, C.plan, 'town', -16), amb(C.window, C.plan, 'conveyor', -16), amb(C.window, C.plan, 'birds', -20),
  amb(C.plan, END, 'crowd', -22),
];

// ================================================================= footsteps
const footsteps = [
  { start: r3(T0), end: r3(C.rich), interval: r3(Math.PI / 9), surface: 'hard', gain_db: -10, pan: 0 },        // AC.walk((t - T0) * 9)
  { start: r3(C.rich), end: r3(C.pizza), interval: r3(Math.PI / 5), surface: 'hard', gain_db: -10, pan: 0 },   // AC.walkFront((t - CUT.rich) * 5)
];

const sheet = { scene: 'SC 05', start: r3(T0), end: r3(END), music, ambience, footsteps, sfx };
fs.writeFileSync(path.join(__dirname, 'sc05.json'), JSON.stringify(sheet, null, 1) + '\n');
console.log(`sc05.json: ${sfx.length} sfx, ${music.length} music segments, ${ambience.length} ambience beds`);
