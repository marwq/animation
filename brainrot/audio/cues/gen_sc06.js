#!/usr/bin/env node
// Sound cue sheet generator for SC 06 · THE HEISTS: the pixel wipe onto the house + the GAME RULES card, the BASE force field,
// the lock sign (LOCKED 0:60 → fast-forward → 0:03 · 0:02 · 0:01 · OPEN! → DING-DONG), heist #1 (pizza: the box opens, the
// fridge-rex's stomach growls, the street chase, CHOMP, the burp), heist #2 (the squeegee squeaks, the hook drops in, tink,
// YOINK, STOLEN! + alarm, the zip down the ladder), heist #3 (the plumber's plunger, the deadpan silence, the moustache twist,
// SLAM), the defence montage (laser grid, siren, the giant padlock CLUNK, the trampoline BOING — a ka-ching + BOUGHT! stamp and
// the cash counter rolling down on every purchase), the sleepless 4:00 AM (can crunch), Dad tripping the bathroom lasers (ZAP +
// alarm), "Security!" (door), Lulu's tea set, her quiet exit, the padlocks on every brainrot, the TV switching to the news and the
// snail's OFF / ON / OFF (power-down, toggles), the studio going dark, the TV switching off.
// Every time comes from the voice timeline exactly like scenes/s06.js: the cut list (CUT) and the beats (BEATS) are imported from
// the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc06.js && python3 audio/validate_cues.py audio/cues/sc06.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s06');
const { L } = V;

const l = (i) => L('06.' + i);
const w = (i, word, n = 0) => l(i).word(word, n).t0;
const T0 = V.scene('SC 06').start, END = V.scene('SC 07').start;    // == main.js RANGES for SC 06

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(t, T0 - 0.3)), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s06.js)
// ---- 1. the rules: pixel wipe out of the cafeteria, the GAME RULES card, three rules tick in
add(T0, 'pixel_wipe', -2, 0, 'game pixel wipe onto the house');
add(T0 + 0.25, 'ui_pop', -6, P(1440), 'GAME RULES card slides in');
add(B.tRules + 0.1, 'tap', -8, P(1440), 'rule 1: YOUR HOUSE = A BASE');
add(B.tGame, 'tap', -8, P(1440), 'rule 2: LOCK LASTS 60 SECONDS');
add(B.tThem - 0.1, 'tap', -8, P(1440), 'rule 3: OPEN BASE = FREE LOOT');
add(T0 + 0.9, 'coin', -16, P(1500), 'the fridge-rex earns on the lawn');
add(T0 + 1.6, 'coin', -18, P(700), 'the penguin earns');
// ---- 2. "Your house was a base now." — the force field slams down + YOUR BASE plate
add(B.tBase - 0.2, 'forcefield', -2, 0, 'the pink BASE dome rises over the house');
add(B.tBase + 0.2, 'impact', -6, 0, 'the dome locks on (white flash, shake)');
add(B.tNow - 0.1, 'ui_pop', -6, 0, 'YOUR BASE plate pops');
add(B.tNow + 0.1, 'robux', -10, 0, '$2,826/s chip');
// ---- 3. the lock sign: 0:60 → fast-forward → 0:03 0:02 0:01 → OPEN! → DING-DONG
add(C.lock + 0.3, 'squeak', -14, P(330), 'the penguin pops up in the left window');
add(C.lock + 0.7, 'thud', -16, P(1600), 'the fridge-rex peeks in the right window');
add(B.tLockPop, 'ui_pop', -4, 0, 'LOCKED 0:60 sign pops over the door');
add(B.tLockPop + 0.1, 'metal_clank', -10, 0, 'padlock clicks shut');
add(B.tSixty, 'beep', -12, 0, '0:60 pulse');
add(B.tRoll0 - 0.05, 'rewind', -8, P(1660), 'time-lapse ×20 fast-forward');
for (let i = 0; i < 3; i++) add(B.tRoll1 + i * B.TICK, 'countdown_tick', -4, 0, `0:0${3 - i}`);
add(B.tOpen, 'countdown_final', -2, 0, 'OPEN! (red flash, shake)');
add(B.tOpen + 0.05, 'alarm_beep', -10, 0, 'the lock sign blinks OPEN');
add(B.tDing, 'bell', 0, P(1450), 'DING-');
add(B.tDing + 0.28, 'bell', -3, P(1450), '-DONG');
// ---- 4. "Pizza delivery!" — the door opens
add(C.pizza, 'door_open', -4, P(780), 'the hero opens the door');
add(w(1, 'delivery') - 0.1, 'jump', -12, P(1350), 'Chase hops (fake polite)');
// ---- 5. "For... your Legendary." — the box opens, the smell, the fridge-rex rises behind the hero
add(B.tFor + 0.15, 'paper', -10, P(1300), 'pizza box lid opens');
add(B.tFor + 0.35, 'magic', -16, P(1000), 'the pizza smell drifts into the house');
add(B.tLegend - 0.2, 'monster_growl', -6, P(850), 'the fridge-rex\'s stomach growls in the doorway');
add(B.tLegend + 0.15, 'shock', -8, P(850), 'the hero looks up (zoom lines)');
// ---- 6. "Get back here!" — the street chase; the fridge eats the pizza; BURP
add(B.tRun0, 'whoosh', -4, 0, 'cut: the chase down the street');
B.runSteps.forEach((t, i) => add(t, 'thud', -8 - (i % 2) * 2, P(500 + 150 * i), `fridge-rex stomp #${i + 1}`));
add(B.tChomp - 0.35, 'whoosh', -10, P(1100), 'the fridge-rex overtakes Chase');
add(B.tChomp, 'chomp', 0, P(1200), 'CHOMP! — the pizza box gone');
add(B.tChomp + 0.15, 'gulp', -6, P(1300), 'gulp');
add(B.tChomp + 0.1, 'skid', -8, P(1150), 'Chase skids to a stop, empty hands');
add(B.tBurp, 'monster_growl', -4, P(1300), 'BURP! (the fridge-rex, satisfied)');
add(B.tBurp + 0.3, 'pop', -12, P(1300), 'burp bubble');
add(B.tBurp + 0.2, 'crowd_laugh', -18, P(600), 'heist #1 failed');
// ---- 7. "Window cleaning!" — the squeegee on the upstairs window
for (let i = 0; i < 4; i++) add(C.window + 0.15 + i * 0.35, 'squeak', -8 - (i % 2) * 3, P(820), `squeegee squeak ${i + 1}`);
add(B.tWipe, 'shine', -8, P(820), 'SQUEAK! — sparkling glass');
// ---- 8. "And pancake fishing." — inside: the hook drops in, snags the butter hat, YOINK, STOLEN!
add(C.fish, 'swish', -8, P(1300), 'the fishing line drops through the open sash');
add(B.tSnag, 'tap', -4, P(900), 'tink! — the hook catches the butter hat');
add(B.tSnag + 0.05, 'chick_peep', -10, P(900), 'the penguin squeaks');
add(B.tYank, 'whoosh_up', 0, P(1300), 'YOINK! — yanked out of the window');
add(B.tYank + 0.1, 'coins', -6, P(1000), 'coins spill out of him');
add(B.tYank + 0.05, 'alarm', -4, 0, 'base alarm');
add(B.tYank + 0.1, 'impact', -4, 0, 'STOLEN! banner slams in');
// ---- 9. reel in, slide down the ladder, run
add(C.reel + 0.1, 'swish', -10, P(1100), 'Chase reels the penguin in');
add(C.reel + 0.4, 'chick_peep', -14, P(1100), 'the penguin dangling on the hook');
add(B.tSlide, 'slide_down', -4, P(1200), 'ZIIIP! — down the ladder');
add(B.tSlide + 0.25, 'land', -8, P(1250), 'lands on the lawn');
add(B.tSlide + 0.3, 'whoosh', -10, P(1500), 'runs off with the penguin');
// ---- 10–11. the plumber
add(B.tPlumber - 0.05, 'squeak', -8, P(1350), 'plunger taps the porch');
add(B.tLeg4, 'boing', -14, P(1200), 'eyebrow wiggle on "Legendary"');
// ---- 12–13. the deadpan beat: the moustache — he turns it the right way up... SLAM
add(C.flat + 0.6, 'cricket', -16, 0, 'deadpan silence');
add(B.tStache - 0.05, 'blink', -10, 0, 'the "?" ring around the moustache');
add(B.tUpside, 'shock', -12, 0, 'Chase looks down at it');
add(B.tTwist, 'squeak', -6, 0, 'he twists the moustache 180°');
add(B.tTwisted, 'sparkle', -8, 0, 'fixed! (proud beam)');
add(B.tSlam, 'door_close', 2, -0.4, 'SLAM! — the door in his face');
add(B.tSlam + 0.02, 'impact', -4, 0, 'shake');
// ---- 14–17. the defence montage (ka-ching + BOUGHT! + the counter rolling down)
add(C.lasers, 'whoosh', -6, 0, 'whip into the montage');
add(C.lasers + 0.1, 'money_counter', -14, P(200), 'cash counter appears');
add(B.tLasers - 0.2, 'laser_shot', -2, P(1500), 'night-vision lasers shoot across the hall');
add(B.tLasers + 0.1, 'laser_sweep', -10, P(1500), 'beams sweep');
add(C.alarms, 'whoosh', -8, 0, 'whip');
add(B.tAlarms - 0.05, 'pop', -8, P(1200), 'the siren pops onto the dresser');
add(B.tAlarms + 0.1, 'siren', -6, P(1200), 'ALARMS — red beams sweep the room');
add(C.biglock, 'whoosh', -8, 0, 'whip');
add(B.tBigger - 0.1, 'fall_whistle', -6, 0, 'a padlock bigger than the door drops');
add(B.tLock, 'metal_hit', 2, 0, 'CLUNK!');
add(B.tLock + 0.02, 'boom', -6, 0, 'shake + dust');
add(B.tLock + 0.1, 'metal_clank', -6, 0, 'chains wrap the door');
add(C.tramp, 'step_soft', -12, P(800), 'Chase sneaks onto the lawn');
add(B.tBoing, 'boing', 0, P(1000), 'BOING! — the trampoline trap');
add(B.tBoing + 0.05, 'whoosh_up', -6, P(1100), 'Chase flies into the sky');
add(B.tBoing + 0.45, 'sparkle', -10, P(1300), 'twinkle — gone');
for (const [tb, nm] of [[B.tLasers, 'LASER GRID −$50,000'], [B.tAlarms, 'ALARMS −$80,000'], [B.tLock, 'MEGA LOCK −$250,000'], [B.tBoing, 'TRAMPOLINE TRAP −$9,999']]) {
  add(tb + 0.05, 'ka_ching', -4, P(900), nm);
  add(tb + 0.21, 'stamp', -8, P(1050), 'BOUGHT! stamp');
  add(tb + 0.1, 'slide_down', -16, P(250), 'the cash counter rolls down');
}
// ---- 18. "You stopped sleeping." — 3:59 AM, sip, 4:00, can crunch
add(C.sleep, 'whoosh', -10, 0, 'whip into the sleepless close-up');
for (let i = 0; i < 2; i++) add(C.sleep + 0.4 + i, 'countdown_tick', -22, P(1300), 'the desk clock ticks');
add(C.sleep + 1.2, 'gulp', -8, 0, 'sip of the energy drink');
add(B.tFour, 'beep', -8, P(1300), '3:59 → 4:00 AM');
add(B.tFour + 0.02, 'metal_clank', -4, 0, 'crunch — the can crushed in his fist');
// ---- 19. Dad in the bathroom laser grid
add(C.dad + 0.1, 'snore', -18, P(500), 'Dad yawns, shuffling');
add(B.tTrip, 'laser_zap', 0, P(960), 'ZAP! — Dad walks into the grid');
add(B.tTrip + 0.02, 'shock', -6, P(960), 'Dad freezes, starfish');
add(B.tTrip + 0.08, 'alarm', -4, 0, 'the alarm goes off');
add(B.tBath + 0.1, 'impact', -10, 0, 'smash zoom on "BATHROOM"');
// ---- 20. "Security!"
add(C.security, 'door_open', -8, P(300), 'the hero\'s door cracks open');
add(l(8).b + 0.3, 'door_close', -8, P(300), 'and shuts again');
add(l(8).b + 0.6, 'cricket', -18, P(1000), 'Dad, stuck, sighs (deadpan)');
// ---- 21–23. Lulu: tea set, "Not now", she leaves; Scatolino looks back
add(C.lulu + 0.2, 'dishes', -18, P(300), 'tea cups clink on the tray');
add(B.tSca9, 'squeak', -10, P(600), 'Scatolino waves from her head (tea hat)');
add(l(10).a - 0.05, 'swish', -12, P(700), 'palm up: "not now"');
add(l(10).a + 0.2, 'typing', -16, 0, 'he keeps clicking at the screens');
add(B.tTurn - 0.4, 'dishes', -20, 0, 'the teapot lowers');
add(B.tTurn + 0.4, 'harp_down', -12, 0, 'Scatolino looks back (hold)');
// ---- 24. "One more thing to protect" — a new spawn; padlocks on everything
add(l(11).a + 0.15, 'pop', -8, P(700), 'NEXT SPAWN 0:00 — a new brainrot on the bed');
add(l(11).a + 0.2, 'sparkle', -12, P(700), 'spawn sparkle');
B.tProt.forEach((t, i) => add(t, 'metal_clank', -8 - i, P([380, 540, 700, 1500][i]), `padlock #${i + 1} snaps on`));
add(l(11).a + 1.4, 'coin', -18, P(1500), 'the fridge-rex still earns');
// ---- 25. "And one more thing to lose." — the empty doorway, the teacup; the TV clicks off
add(C.news - 0.3, 'tv_off', -6, 0, 'cut to the news (TV switch)');
// ---- 26–31. the news: OFF / ON / OFF
add(C.news, 'tv_on', -4, 0, 'CHANNEL 7 · UPDATE');
add(C.news + 0.1, 'dramatic', -8, 0, 'news sting');
add(C.plant, 'whoosh', -12, 0, 'live picture: the power plant');
add(B.tOff - 0.02, 'toggle', 0, P(1300), 'the snail flips the city OFF');
add(B.tOff, 'powerdown', -2, 0, 'every light dies (darkness spreads)');
add(B.tOff + 0.05, 'electric', -6, P(1300), 'the snail\'s bulb blazes');
add(B.tOn - 0.02, 'toggle', 0, 0, 'ON');
add(B.tOn, 'shine', -6, 0, 'the whole town lights up (flash)');
add(B.tOff2 - 0.02, 'toggle', 0, P(1300), 'OFF again');
add(B.tOff2, 'powerdown', -4, 0, 'dark again');
add(B.tOff2 + 0.05, 'electric', -8, P(1300), 'the smug snail glows');
add(B.tDark, 'powerdown', -6, 0, 'the studio lights die too');
add(B.tDark + 0.55, 'toggle', -6, 0, 'flicker on (hair sprung)');
add(B.tDark + 0.95, 'toggle', -8, 0, 'off again');
add(END - 0.45, 'tv_off', -4, 0, 'the picture collapses to a line → black');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: C.lock, mood: 'brainrot', energy: 0.5, in: 'swell', out: 'cut' },          // the game's rules came with them
  { start: C.lock, end: B.tOpen, mood: 'heist', energy: 0.45, in: 'cut', out: 'sting' },          // LOCKED 0:60 → OPEN!
  { start: B.tOpen, end: C.chase, mood: 'heist', energy: 0.55, in: 'cut', out: 'cut' },           // pizza delivery
  { start: C.chase, end: C.window, mood: 'chase', energy: 0.85, in: 'cut', out: 'sting' },        // the street chase → BURP
  { start: C.window, end: C.flat, mood: 'heist', energy: 0.6, in: 'cut', out: 'scratch' },        // window cleaning · the plumber
  { start: C.flat, end: C.lasers, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },            // the deadpan moustache beat → SLAM
  { start: C.lasers, end: C.sleep, mood: 'montage', energy: 0.9, in: 'cut', out: 'tapestop' },    // the defence montage
  { start: C.sleep, end: C.dad, mood: 'cold', energy: 0.3, in: 'cut', out: 'cut' },               // 3:59 AM
  { start: C.dad, end: C.lulu, mood: 'chaos', energy: 0.6, in: 'cut', out: 'cut' },               // the laser grid in the BATHROOM
  { start: C.lulu, end: C.leave, mood: 'homey', energy: 0.3, in: 'fade', out: 'fade' },           // tea party?
  { start: C.leave, end: C.news, mood: 'tender', energy: 0.3, in: 'fade', out: 'cut' },           // she leaves; one more thing to lose
  { start: C.news, end: B.tDark, mood: 'news', energy: 0.5, in: 'cut', out: 'cut' },              // the snail on the power plant
  { start: B.tDark, end: END, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                // the studio goes dark
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.chase, 'birds', -12);           // the house by day
bed(C.chase, C.window, 'town', -12);      // the street chase
bed(C.window, C.fish, 'birds', -14);
bed(C.fish, C.reel, 'room', -18);         // the bedroom
bed(C.reel, C.lasers, 'birds', -14);      // the yard, the porch
bed(C.lasers, C.alarms, 'laser_hum', -14);
bed(C.alarms, C.tramp, 'room', -20);
bed(C.tramp, C.sleep, 'night', -16);
bed(C.sleep, C.dad, 'room', -20);
bed(C.dad, C.lulu, 'laser_hum', -16);     // the hallway grid
bed(C.dad, C.lulu, 'night', -22);
bed(C.lulu, C.news, 'room', -20);
bed(C.news, C.plant, 'room', -26);        // the studio
bed(C.plant, C.on, 'night', -16);
bed(C.on, C.off2, 'town', -20);
bed(C.off2, C.studio, 'night', -16);
bed(C.studio, END, 'room', -28);

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(B.tRun0, B.tChomp + 0.3, Math.PI / 13, 'hard', -8, 0.25);            // shChase: Chase AC.run((t - tRun0) * 13)
st(B.tRun0, B.tRun0 + 1.75, Math.PI / 13, 'hard', -10, -0.35);          // the hero runs after him (same cycle)
st(B.tSlide + 0.25, C.plumber, Math.PI / 13, 'soft', -12, 0.4);          // shReel: Chase runs off across the lawn
st(C.tramp, B.tBoing, Math.PI / 10, 'soft', -16, -0.1);                  // shTramp: AC.walk((t - CUT.tramp) * 10) — sneaking
st(B.tDad0, B.tTrip, Math.PI / 7, 'soft', -14, 0.1);                     // shDad: AC.walk((t - tDad0) * 7) — slippers
st(B.tWalk, C.protect, Math.PI / 6, 'wood', -18, 0);                     // shLeave: walkFront((t - tWalk) * 6) — Lulu walks away

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 06', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc06.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
