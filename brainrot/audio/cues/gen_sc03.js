#!/usr/bin/env node
// Sound cue sheet generator for SC 03 · THE BELT: the desk clock flips to 00:00, LUCKY HOUR (SYSTEM pop-up, LUCK ×1000), the PC
// fan screams, the lights flicker; the game freezes (glitch, hung loading wheel), ripples on the glass, the bulge — the belt PUNCHES
// out of the monitor (portal, glass, impact), the chair rolls back, the belt races across the room and out of the window, outside
// down the street (dog bark). The headset slides off; a tiny box pops out (pop + sparkle + sniff), CHANT "Scatolino... GATTOLINO!"
// (dramatic + orch hit), his hop onto the keyboard, the smash-zoom on "REAL?", Tink! the first coin into the palm, the glint, the
// second coin, his $1/s counter; Pancakini / Calzino / Frigorifero ride out (pop, chant hits, cards, coin fountains, takeoff whoosh,
// the jelly squeeze, the THUD + sub drop, the roar of coins), the $/s counter montage (robux blings, ka-ching), the dance in the
// coin rain; the sock drawer (heart pop, dive, harp), the tongue + GULP + chomps, the BURP and paper scraps, the notebook flutter,
// the sepia "history", the TRUE! stamp (+ rimshot); counting stacks, I'm RICH (ka-ching), record scratch → the hallway light
// switch, "!" blinks of the comedic freeze, the hide whirlwind (whooshes, poofs, the drawer slam), the pig-snout reveal (still
// popping coins), the time-lapse (money counter, clock ticks), DAD · 1 MONTH (sad trombone) vs YOU · 10 MINUTES (ka-ching), the
// street + NEXT SPAWN ticks, the plug (heartbeat, the hand pulls back), the greedy face (shine) → fade.
// Every time comes from the voice timeline exactly like scenes/s03.js: the cut list (CUT) and the beats (T) are imported from the
// scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc03.js && python3 audio/validate_cues.py audio/cues/sc03.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, T: B } = require('../../scenes/s03');
const { L } = V;

const l = (i) => L('03.' + i);
const w = (i, word, n = 0) => l(i).word(word, n).t0;
const T0 = V.scene('SC 03').start, END = V.scene('SC 04').start;    // == main.js RANGES for SC 03

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(t, T0)), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s03.js)
// ---- 1. the desk clock flips to midnight
add(T0, 'riser', -12, 0, 'tension into midnight (the clock close-up)');
add(B.mid, 'alarm_beep', -6, 0, 'the desk clock flips 23:59 → 00:00');
add(B.mid + 0.02, 'electric', -8, 0.2, 'the lights start to flicker');
add(B.mid + 0.05, 'shine', -10, 0.3, 'rainbow pulse from the monitor');
// ---- 2. LUCKY HOUR on the monitor (SYSTEM types along, the LUCK ×1000 chip slams)
add(l(0).a - 0.2, 'notify', -4, 0, 'SYSTEM pop-up');
add(l(0).a + 0.05, 'typing', -16, 0, 'the SYSTEM text types along');
add(C.game, 'whoosh', -10, 0, 'whip to the monitor');
add(B.lucky + 0.1, 'magic', -6, 0, 'LUCKY HOUR banner + clovers');
{ const k0 = B.lucky - 0.1, k1 = B.thousand + 0.15; add(k0 + 0.55 * (k1 - k0) + 0.12, 'impact', -2, 0, 'LUCK ×1000 chip slams'); }
add(B.times - 0.05, 'level_up', -8, 0, 'times one thousand');
// ---- 3. the room: the PC fan screams, the lights flicker
add(C.fan, 'engine', -8, 0.25, 'PC fan screaming (WHIRRR!)');
for (let i = 0; i < 5; i++) add(C.fan + 0.15 + i * 0.47, 'electric', -14 - (i % 2) * 4, -0.3 + 0.15 * i, 'lights flicker');
add(B.thousand - 0.05, 'cloth', -12, 0, 'he cheers in his chair');
add(B.flickEnd - 0.3, 'powerdown', -10, 0.25, 'the fan winds down, the flicker stops');
// ---- 4. the game freezes; ripples on the glass; the bulge
add(B.freezeG, 'glitch', -4, 0, 'the game freezes');
add(B.freezeG + 0.2, 'loading', -14, 0, 'hung loading wheel');
add(B.ripple0, 'magic', -12, 0.05, 'ripples run over the glass like water');
add(B.kept - 4.0, 'riser_long', -6, 0, 'the glass bulges (riser into the breach)');
add(B.kept - 1.5, 'reverse_swell', -6, 0, 'into the breach');
// ---- 5. the breach
add(B.kept, 'portal_open', 2, 0, 'the belt PUNCHES out of the monitor');
add(B.kept, 'glass', -6, 0, 'the glass stretches like water');
add(B.kept + 0.02, 'impact', 0, 0, 'white flash + rainbow shock rings');
add(B.kept + 0.08, 'skid', -8, -0.5, 'his chair rolls back');
add(B.kept + 0.1, 'whoosh_long', -6, -0.4, 'the chair rolls away');
// ---- 6. across the room, up the ramp, out of the window
add(C.room, 'whoosh_long', -4, 0.3, 'the belt races across the desk and the floor');
add(C.room + 0.1, 'sparkle', -10, 0.3, 'sparkles at the front of the belt');
add(C.room + 0.62, 'slide_up', -8, 0.65, 'up the ramp to the window');
add(C.room + 0.68, 'metal_clank', -10, 0.7, 'the window sash flies up');
add(B.belt1 - 0.05, 'shine', -6, 0.7, 'flash as it leaves the window');
// ---- 7. outside
add(C.out, 'whoosh_long', -4, 0.3, 'out of the window, down the lawn, along the street');
add(C.out + 0.15, 'wind_gust', -12, 0.3, 'night air');
add(C.out + 0.5, 'dog_bark', -16, -0.6, 'a dog barks somewhere');
// ---- 8. "That's... not supposed to do that."
add(B.hsOff0, 'cloth', -12, -0.4, 'the headset slides off');
add(l(2).b + 0.1, 'gulp', -10, -0.4, 'gulp');
// ---- 9. something small rides out — CHANT Scatolino
add(B.scaIn, 'pop', -4, 0.05, 'a tiny box pops out of the screen');
add(B.scaIn + 0.05, 'sparkle', -10, 0.05, 'sparkles');
add(B.scaIn + 0.55, 'squeak', -14, 0.05, 'sniff sniff');
add(l(3).a - 0.05, 'dramatic', -4, 0, 'CHANT banner: Scatolino...');
add(w(3, 'GATTOLINO'), 'orch_hit', 0, 0, 'GATTOLINO! (syllables slam)');
add(l(3).b - 0.2, 'sparkle', -8, 0, 'the payoff detonates');
// ---- 10. "Sca-to-li-no?" — the hop onto the keyboard
add(B.scaHop, 'jump_game', -8, 0.1, 'he hops off the belt');
add(B.scaHop + 0.55, 'land', -14, -0.1, 'lands on the keyboard');
add(l(4).b - 0.35, 'pop', -12, -0.2, 'curious "?"');
// ---- 11. "You're... REAL?"
add(B.real - 0.05, 'zoom_in', -2, -0.3, 'smash-zoom on REAL');
add(B.real + 0.02, 'sparkle', -8, 0.2, 'boop on the fingertip');
add(B.real + 0.32, 'boing', -12, 0.3, 'Scatolino hops for joy');
// ---- 12.-14. the coins
add(B.c1, 'coin', -2, 0.25, 'Tink! the first real $1 coin pops');
add(B.c1 + 0.1, 'whoosh', -18, 0.1, 'it arcs over');
add(B.c1 + 1.05, 'coin', -6, 0, 'lands in his palm');
add(C.palm, 'whoosh', -14, 0, 'cut to the palm');
add(B.glint, 'shine', -4, -0.1, 'the coin glints: "A real one."');
add(w(6, 'And') + 0.1, 'squeak', -12, 0.25, 'Scatolino scrunches up');
add(B.c2, 'coin', -2, 0.25, 'Tink! another one');
add(B.c2 + 1.05, 'coins', -8, 0, 'clinks on top of the first');
add(B.c2 + 1.0, 'robux', -8, -0.1, 'coin eyes');
add(B.earnSca + 0.1, 'ui_pop', -10, 0.25, 'his $1/s counter appears');
for (let t = B.c2 + 2.0; t < C.panc; t += 1) add(t, 'coin', -12, 0.2, 'Scatolino: +$1 (every second)');
// ---- 15. "In REAL LIFE!"
add(C.money + 0.1, 'jump', -12, -0.2, 'he jumps for joy');
add(B.realLife - 0.05, 'zoom_in', -4, -0.3, 'smash-zoom, coin eyes');
add(B.realLife, 'confetti', -4, 0, 'confetti');
// ---- 16. Pancakini
add(B.pancIn + 0.05, 'pop', -4, 0.05, 'Pancakini pops out of the screen');
add(B.pancIn + 0.1, 'sparkle', -10, 0.05, 'blue ring');
add(l(8).a - 0.05, 'dramatic', -4, 0, 'CHANT: Pancakini...');
add(B.pancPay, 'orch_hit', 0, 0, 'PINGUINO!');
add(B.pancPay, 'coins', -4, 0.3, 'coin fountain');
add(B.pancPay + 0.15, 'ui_pop', -6, 0.65, 'RARE card flies in');
add(B.pancHop, 'jump_game', -10, 0.4, 'he hops off the belt');
add(B.pancLand, 'land', -12, 0.45, 'lands on the floor');
// ---- 17. Calzino
add(B.calzIn + 0.05, 'pop', -4, 0.05, 'the sock pops out');
add(B.calzFly, 'whoosh_up', -4, 0.2, 'takes off');
add(B.calzFly + 0.5, 'slide_up', -12, 0.4, 'loops over the room');
add(l(9).a - 0.05, 'dramatic', -4, 0, 'CHANT: Calzino...');
add(B.calzPay, 'orch_hit', 0, 0, 'VOLANTE!');
add(B.calzPay, 'coins', -6, 0.2, 'coins rain off the sock');
add(B.calzPay + 0.15, 'ui_pop', -6, 0.65, 'EPIC card flies in');
// ---- 18. Frigorifero
add(B.rexIn, 'glass', -10, 0, 'the glass stretches around something BIG');
add(B.rexIn + 0.1, 'boing', -8, 0, 'squeezing out like jelly');
add(l(10).a - 0.05, 'dramatic', -2, 0, 'CHANT: Frigorifero...');
add(B.rexJump, 'whoosh_up', -4, -0.2, 'it jumps out of the screen, growing');
add(B.rexLand - 0.6, 'fall_whistle', -12, -0.3, 'falling');
add(B.rexLand, 'sub_drop', 2, -0.4, 'THUD — it lands');
add(B.rexLand, 'orch_hit', 2, 0, 'REX!');
add(B.rexLand + 0.02, 'thud', -2, -0.4, 'the floor jumps');
add(B.rexLand + 0.25, 'ui_pop', -6, 0.65, 'LEGENDARY card');
add(B.roar0, 'monster_roar', -8, -0.4, 'the rex roars (softened)');
add(B.roar0 + 0.1, 'coins', -2, -0.4, 'coins fountain from its jaw');
add(B.roar0 + 0.2, 'money_counter', -10, 0, 'money rolling in');
// ---- 19.-21. "Twenty-five a second! Three hundred! Two THOUSAND FIVE HUNDRED!"
add(C.m25, 'whoosh', -10, 0.3, 'cut to Pancakini');
add(C.m25 + 0.05, 'coins', -6, 0.2, 'his fountain');
add(B.n25, 'robux', -4, 0.2, '$25/s bumps');
add(B.sec, 'robux', -8, 0.2, '$25/s bumps');
add(C.m300, 'whoosh', -6, -0.2, 'whip to the flying sock');
add(B.n300, 'robux', -4, 0, '$300/s bumps');
add(B.h300, 'coins', -8, 0, 'coins trailing off the sock');
add(C.m2500, 'monster_roar', -12, -0.4, 'the rex roars again');
add(C.m2500 + 0.05, 'coins', -2, -0.3, 'coin geyser');
add(B.thou, 'robux', -4, -0.1, '$2,500/s bump (zoom punch)');
add(B.five, 'robux', -4, -0.1, 'bump');
add(B.hund, 'ka_ching', 2, 0, 'HUNDRED — ka-ching');
// ---- 22. the dance in the coin rain
for (let t = C.dance; t < C.sock - 0.3; t += 0.95) add(t, 'coins', -8, ((t * 7) % 2) - 1, 'coin rain');
add(C.dance, 'money_counter', -8, -0.7, 'CASH counter rolling');
add(C.dance + 0.95, 'money_counter', -10, -0.7, 'CASH counter rolling');
// ---- 23.-24. the sock drawer
add(C.sock, 'whoosh', -10, -0.4, 'the sock flies in, sniffing');
add(B.found - 0.05, 'slide_up', -10, 0.3, 'the SOCKS drawer slides open');
add(B.drawer - 0.15, 'heart_pop', -6, 0.2, 'heart: the sock drawer!');
add(B.dive, 'whoosh_down', -6, 0.2, 'dives in');
add(B.inDrawer, 'poof', -12, 0.2, 'lands among the socks');
add(C.home + 0.05, 'harp_up', -8, 0, '"He was home."');
add(B.home, 'blush', -10, 0, 'happy little curl (hearts)');
// ---- 25. the homework
add(C.hw + 0.8, 'skid', -8, 0.1, 'he skids to a stop');
add(B.lick, 'slide_up', -4, -0.2, 'the rex\'s tongue lashes out');
add(B.grab, 'splat', -6, -0.1, 'it sticks to the backpack');
add(B.grab + 0.05, 'slide_down', -6, -0.3, 'pulled in');
add(B.gulp, 'gulp', 2, -0.4, 'GULP!');
for (let i = 0; i < 3; i++) add(B.gulp + 0.2 + i * 0.48, 'chomp', -6, -0.4, 'chomp');
// ---- 26. "Your Legendary ate your homework." — chomps, BURP
for (let i = 0; i < 3; i++) add(C.ate + 0.1 + i * 0.48, 'chomp', -8, -0.4, 'chomp');
add(C.ate + 0.3, 'sad_trombone', -10, 0.4, 'he clutches his head');
add(B.burp, 'monster_growl', -6, -0.3, 'BURP!');
add(B.burp + 0.2, 'paper', -6, -0.3, 'paper scraps fly');
// ---- 27. the chewed notebook — "that excuse was TRUE"
add(C.excuse, 'paper', -6, 0, 'the chewed notebook flutters down');
add(C.excuse + 0.9, 'thud', -12, 0, 'lands on the floor');
add(B.history - 0.15, 'vhs_clunk', -10, 0, 'sepia: "in history"');
add(B.excuseW - 0.1, 'pop', -10, 0.4, 'EXCUSE note');
add(B.trueW, 'stamp', 2, 0.4, 'TRUE! stamp');
add(l(14).b + 0.05, 'rimshot', -8, 0, 'ba-dum-tss');
// ---- 28. counting stacks: "I'm RICH!"
add(B.k4 - 0.15, 'coins', -6, -0.3, 'stack: $4,000');
add(B.k5 - 0.15, 'coins', -6, 0.2, 'stack: $5,000');
add(B.rich - 0.05, 'zoom_in', -4, 0, 'smash-zoom');
add(B.rich, 'ka_ching', 2, 0, "I'm RICH!");
add(B.rich + 0.05, 'coins', -2, 0, 'coins thrown in the air');
// ---- 29. the door: "Kiddo? What's that jingling?"
add(C.door, 'record_scratch', -2, 0, 'Dad! (record scratch)');
add(B.kiddo - 0.2, 'toggle', -10, -0.4, 'the hallway light switches on');
add(B.whats - 0.3, 'step_soft', -16, -0.4, 'slippers behind the door');
add(B.whats + 0.25, 'step_soft', -18, -0.4, 'slippers behind the door');
// ---- 30. FREEZE
add(C.freeze2, 'shock', -4, 0, 'everybody freezes');
[[960, 0], [1320, 0.08], [370, 0.16], [1440, 0.24], [1560, 0.32]].forEach(([x, d]) => add(C.freeze2 + 0.12 + d, 'blink', -10, P(x), '"!" pops'));
// ---- 31. the hide whirlwind: "Nothing! Piggy bank!"
add(C.hide, 'whoosh_long', -4, 0, 'the hide whirlwind');
add(C.hide + 0.1, 'poof', -10, -0.4, 'Pancakini onto a plate');
add(C.hide + 0.2, 'door_close', -10, 0.6, 'the sock drawer slams shut');
add(C.hide + 0.28, 'whoosh', -8, 0.4, 'zip');
add(B.piggy - 0.05, 'squeak', -10, 0, 'Scatolino lands on his head, holding still');
add(B.piggy, 'boing', -8, -0.1, 'the piggy bank held up');
// ---- 32. "A very... big piggy bank."
add(B.very, 'whoosh_long', -10, -0.5, 'slow pan to the corner');
add(B.bigW, 'dramatic', -6, -0.4, 'the rex in a paper pig snout');
add(B.piggy2, 'squeak', -4, -0.3, '"oink."');
{ const e = B.rexLand + 0.45; for (let t = Math.ceil(C.big - e) + e; t < C.ten; t += 1) add(t, 'coin', -12, -0.5, 'it keeps jingling (+$2,500)'); }
// ---- 33. time-lapse
add(C.ten, 'whoosh', -6, 0, 'fast-forward');
for (let t = C.ten + 0.15; t < C.compare - 0.2; t += 0.3) add(t, 'countdown_tick', -14, 0.6, 'clock ticking 00:01 … 00:10');
add(C.ten + 0.1, 'money_counter', -6, -0.6, 'money rolling');
add(C.ten + 1.0, 'money_counter', -6, -0.6, 'money rolling');
add(C.ten + 0.2, 'coins', -6, 0, 'coins piling up');
// ---- 34. DAD · 1 MONTH vs YOU · 10 MINUTES
add(C.compare, 'whoosh_long', -6, 0.3, 'YOU · 10 MINUTES card');
add(C.compare + 0.3, 'money_counter', -6, 0.3, '$1,695,600 rolling');
add(B.dadW - 0.15, 'ui_pop', -6, -0.5, 'DAD · 1 MONTH card');
add(B.dadW + 0.1, 'ka_ching', -2, 0.3, 'the counter lands');
add(B.month, 'sad_trombone', -6, -0.5, "dad's tiny stack");
// ---- 35. the street + NEXT SPAWN
add(C.street, 'whoosh_long', -8, 0.3, 'the belt down the street');
add(C.street + 0.2, 'notify', -8, 0.4, 'NEXT SPAWN 0:59');
for (let t = C.street + 1.0; t < END; t += 1) add(t, 'countdown_tick', -18, 0.5, 'NEXT SPAWN ticking');
// ---- 36. the plug
add(C.plug, 'electric', -14, -0.2, 'the plug hums');
add(B.didnt - 0.75, 'heartbeat', -8, 0.3, 'his hand reaches for the plug…');
add(B.didnt + 0.15, 'swish', -8, 0.6, '…and pulls back');
// ---- 37. "Just one more. Then I'll stop."
add(C.greedy, 'whoosh', -12, 0, 'cut to his face');
add(B.more, 'shine', -4, 0, 'coin eyes glint');
add(END - 2.2, 'reverse_swell', -10, 0, 'push into the greedy grin');
add(END - 0.3, 'shine', -10, 0, 'fade to black');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: B.freezeG, mood: 'install', energy: 0.75, in: 'swell', out: 'tapestop' },            // midnight, LUCKY HOUR, the fan
  { start: B.freezeG, end: B.kept, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                    // the game freezes, the glass ripples
  { start: B.kept, end: C.that, mood: 'wonder', energy: 0.95, in: 'cut', out: 'fade' },                    // THE BELT comes out
  { start: C.that, end: l(3).a, mood: 'mystery', energy: 0.3, in: 'fade', out: 'sting' },                  // "not supposed to do that", the box
  { start: l(3).a, end: C.scaQ, mood: 'brainrot', energy: 0.65, in: 'cut', out: 'cut' },                   // CHANT Scatolino
  { start: C.scaQ, end: l(7).a, mood: 'wonder', energy: 0.4, in: 'fade', out: 'cut' },                     // "You're real?", the first coins
  { start: l(7).a, end: C.panc, mood: 'brainrot', energy: 0.8, in: 'cut', out: 'cut' },                    // "In REAL LIFE!"
  { start: C.panc, end: l(11).a, mood: 'tarantella', energy: 0.85, in: 'cut', out: 'cut' },                // the others ride out
  { start: l(11).a, end: C.sock, mood: 'rich', energy: 0.95, in: 'cut', out: 'cut' },                      // the $/s montage + the dance
  { start: C.sock, end: C.hw, mood: 'tender', energy: 0.3, in: 'fade', out: 'cut' },                       // "He was home."
  { start: C.hw, end: C.excuse, mood: 'chaos', energy: 0.6, in: 'cut', out: 'sting' },                     // the homework
  { start: C.excuse, end: C.rich, mood: 'playful', energy: 0.4, in: 'cut', out: 'sting' },                 // the excuse was true
  { start: C.rich, end: C.door, mood: 'rich', energy: 0.75, in: 'cut', out: 'scratch' },                   // "I'm RICH!" → Dad
  { start: C.door, end: C.hide, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                       // "Kiddo?" + the freeze
  { start: C.hide, end: C.ten, mood: 'playful', energy: 0.55, in: 'cut', out: 'sting' },                   // "Piggy bank!"
  { start: C.ten, end: C.street, mood: 'rich', energy: 0.8, in: 'cut', out: 'sting' },                     // ten minutes · DAD vs YOU
  { start: C.street, end: END, mood: 'mystery', energy: 0.35, in: 'fade', out: 'fade' },                   // "You didn't." — "Just one more."
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.out, 'room', -22);
bed(C.that, C.street, 'room', -22);
bed(C.plug, END, 'room', -22);
bed(B.kept, C.out, 'conveyor', -10);           // the belt right there
bed(C.out, C.that, 'conveyor', -18);           // outside: far
bed(C.that, C.excuse, 'conveyor', -14);
bed(C.rich, C.compare, 'conveyor', -16);
bed(C.street, C.plug, 'conveyor', -18);
bed(C.plug, END, 'conveyor', -14);
bed(C.out, C.that, 'night', -14);
bed(C.street, C.plug, 'night', -14);
bed(C.street, C.plug, 'wind', -22);

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(C.hw, C.hw + 0.8, Math.PI / 16, 'wood', -8, 0.3);           // shHw: ACT.run(t * 16) — he runs in
st(C.hide, B.piggy - 0.05, Math.PI / 20, 'wood', -10, 0);       // shHide: ACT.run(t * 20) — the hide whirlwind
st(C.money, l(7).b, 0.48, 'wood', -14, -0.2);                   // shMoney: hops |sin(6.5 t)| → a landing every π/6.5 s
st(C.dance, C.sock, Math.PI / 6, 'wood', -14, 0);               // shDance: lift |sin(6 t)| — hops in the coin rain

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 03', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc03.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
