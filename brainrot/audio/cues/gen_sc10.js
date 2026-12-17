#!/usr/bin/env node
// Sound cue sheet generator for SC 10 · REBIRTH: the noodle tail slithering in, Dad's barbecue fork stab + twirl ("I got the
// noodle!"), the yank (Dad lifted, kicking — "I GOT THE NOODLE!"), the dive into the coins, the tunnel (rattling coins,
// squeezes), the pop on the keyboard; the REBIRTH? dialog (warn pop-up typing), the list montage synced to the words (the
// CASH counter rolling, the loss-row stamps, the SECRET plate, the #1 ribbon), "Gone." (silence); the paw, "just one more"
// (memory cards chimes), NEXT SPAWN ticking -> "+1 MORE"; "Do it, buddy."; the riser, the jump, ENTER (impact); "Rebirth
// complete." (the anthem swells): the monitor drinks the mountain (reverse swell, coins), the noodle slips off the fork, Dad
// drops, the dragon is slurped (slurp whoosh + rewind, the CHANT echo), the coil unwinds off the house; the belt rolling
// backward all over town (conveyor, whooshes, the penguin, the sock, the fridge's BURP, sparkles); every last "one more" pops
// into the screen; Scatolino rises out of Lulu's arms (magic), the belt carries him; "Bye, buddy."; the wave, the pull
// (portal + whoosh), WHITE (impact), the monitor dies (tv_off, powerdown); "SCATOLINO!"; ~2 s TRUE silence; the night
// house, $0/s; very, very quiet; fade out.
// Every time comes from the voice timeline exactly like scenes/s10.js: the cut list + beats are times(V) from the scene module
// (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc10.js && python3 audio/validate_cues.py audio/cues/sc10.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { C, B, START: T0, END } = require('../../scenes/s10').times(V);    // == main.js RANGES for SC 10
const { L } = V;

const r3 = (x) => Math.round(x * 1000) / 1000;
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(t), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s10.js)
// ---- 1. "I got the noodle!"
add(T0, 'slide_down', -8, 0.1, 'the noodle tail slithers down from the roof hole for the computer');
add(T0 + 0.05, 'whoosh', -6, -0.5, 'Dad lunges with the giant barbecue fork');
add(B.stab, 'metal_hit', -4, -0.2, 'STAB');
add(B.stab + 0.05, 'splat', -8, -0.2, 'into the noodle');
add(B.twirl - 0.15, 'swish', -6, -0.2, 'twirl...');
add(B.twirl + 0.1, 'swish', -6, -0.2, '...twirl, like spaghetti');
// ---- 2. "I GOT THE NOODLE!" — yanked off his feet
add(B.yank - 0.05, 'monster_growl', -6, 0.5, 'the dragon yanks back');
add(B.yank, 'whoosh_up', -4, -0.3, 'Dad flies off his feet');
add(B.got - 0.05, 'zoom_in', -6, 0, 'smash zoom on "GOT"');
add(B.yank + 0.5, 'cloth', -12, -0.3, 'legs kicking');
// ---- 3. the dive
add(C.dive, 'whoosh', -12, 0, 'cut low');
add(B.dive - 0.3, 'squeak', -10, 0.1, 'a determined little nod');
add(B.dive, 'jump_game', -8, 0.2, 'he dives head first');
add(B.dive + 0.22, 'coins', -4, 0.2, 'into the coin mountain (splash)');
// ---- 4. the tunnel cutaway
add(C.tunnel, 'whoosh_up', -10, 0, 'the cutaway');
add(C.tunnel + 0.1, 'coins', -12, -0.4, 'rattling through the coins');
add(C.tunnel + 0.35, 'paper', -10, 0, 'folds flat through a narrow gap');
add(C.tunnel + 0.6, 'paper', -12, 0.3, 'another squeeze');
// ---- 5. the pop on the keyboard
add(B.pop, 'pop', -2, 0, 'pops up out of the coins');
add(B.pop + 0.02, 'coins', -10, 0, 'coin spray');
add(B.pop + 0.1, 'click', -6, 0, 'lands on the keys — the RGB lights up');
add(B.pop + 0.2, 'tv_on', -8, 0, 'the buried screen wakes');
// ---- 6. "Rebirth? You will lose everything."
add(C.dialog - 0.1, 'notify', -6, 0, 'SYSTEM pop-up');
add(C.dialog, 'ui_pop', -4, 0, 'REBIRTH? dialog');
add(L('10.1').a, 'typing', -16, 0, 'the SYSTEM text types along');
add(B.every, 'ui_pop', -8, 0, 'the loss rows drop in');
// ---- 7-10. the list montage
add(C.money, 'whoosh', -10, -0.3, 'tilt up the money mountain');
add(B.eight, 'money_counter', -6, 0, 'CASH rolling...');
add(B.eight + 1.0, 'money_counter', -8, 0, '...to $847,000,000');
add(B.dollars, 'stamp', -2, 0, '✗ $847,000,000');
add(C.secret, 'whoosh', -10, 0.4, 'cut to the window');
add(B.secret - 0.25, 'orch_hit', -4, 0.4, 'SPAGHETTONE DRAGONE · SECRET plate');
add(B.secret + 0.1, 'stamp', -4, 0, '✗ 1 SECRET');
add(C.base, 'whoosh', -10, -0.3, 'cut into the game');
add(B.best - 0.1, 'tada', -10, 0, '#1 BASE · ALL SERVERS');
add(B.server, 'stamp', -4, 0, '✗ BEST BASE ON ANY SERVER');
add(C.gone, 'whoosh', -12, 0, 'back on the dialog');
add(B.gone + 0.05, 'sub_drop', -6, 0, '"Gone."');
// ---- 11. the paw over the key, the look back
add(C.paw + 0.3, 'blink', -10, 0, 'he looks back over his shoulder');
// ---- 12. "just one more"
for (let i = 0; i < 4; i++) add(B.just - 0.2 + i * 0.35, 'chime', -16, -0.4 + 0.27 * i, 'a memory card drifts in');
// ---- 13. "There's always one more."
add(C.always, 'whoosh', -12, 0, 'cut into the game');
for (let s = 3; s >= 1; s--) add(B.spawn - s, 'countdown_tick', -10, 0, `NEXT SPAWN 0:0${s}`);
add(B.spawn, 'pop', -6, 0, 'another one rides out');
add(B.spawn + 0.05, 'ui_pop', -6, 0, '+1 MORE');
// ---- 14. "Do it, buddy."
add(B.nod + 0.35, 'squeak', -12, 0.2, 'he nods back');
// ---- 15. the jump: ENTER
add(B.press - 2.0, 'riser', -8, 0, 'riser into the jump');
add(B.crouch, 'squeak', -12, 0, 'crouch');
add(B.leap, 'whoosh_up', -6, 0, 'the leap');
add(B.press, 'impact', 2, 0, 'SLAM — ENTER');
add(B.press + 0.02, 'click', 0, 0, 'the key');
add(B.press + 0.05, 'glitch', -8, 0, 'the screen whites out');
// ---- 16. "Rebirth complete."
add(C.complete - 0.05, 'reverse_swell', -6, 0, 'everything pulls toward the screen');
add(C.complete + 0.1, 'portal_open', -4, 0, 'the rainbow rings');
add(L('10.5').a - 0.2, 'notify', -8, 0, 'SYSTEM: Rebirth complete.');
add(C.complete + 0.3, 'coins', -6, 0, 'the coin mountain streams into the monitor');
add(C.complete + 0.8, 'money_counter', -10, 0, 'coins flowing');
for (let i = 0; i < 5; i++) add(C.complete + 0.15 + i * 0.12, 'whoosh', -16, -0.3 + 0.15 * i, 'a sleeping brainrot sucked in');
add(B.release, 'slide_down', -6, -0.4, 'the noodle slips off the fork');
add(B.release + 0.35, 'thud', -4, -0.4, 'Dad drops on his butt');
add(B.release + 0.4, 'dizzy', -12, -0.4, 'dizzy Dad');
// ---- 17. "Spaghettone... Dragone..." — slurped
add(C.slurp, 'whoosh_long', -6, 0, 'the dragon slurped through the roof hole');
add(B.slurp0, 'rewind', -8, 0, '...like one long noodle (rewind)');
add(L('10.6').a, 'dramatic', -12, 0, 'CHANT echo (soft)');
// ---- 18. outside: the coil unwinds off the house
add(C.slurpExt, 'whoosh_long', -6, 0.3, 'the coil unwinds into the window');
add(C.slurpExt + 0.5, 'monster_growl', -14, 0.3, 'a surprised little growl');
// ---- 19-22. all over town, the belt rolled backward
add(C.allTown, 'reverse_swell', -10, 0, '"All over town"');
add(C.allTown + 0.2, 'whoosh', -8, 0.5, 'riders rush past');
add(C.belt, 'whoosh', -6, 0.6, 'the belt rushing backward');
add(C.belt + 0.3, 'chick_peep', -10, 0.2, 'the penguin waves goodbye');
add(C.belt + 0.8, 'slide_up', -8, 0.4, 'the sock spinning round');
add(C.every1, 'whoosh', -8, 0.6, '"Every brainrot."');
add(B.burp, 'chomp', -10, 0.2, '');
add(B.burp + 0.15, 'boing', -4, 0.2, 'the fridge-rex BURPS an ice cream');
add(C.coin, 'sparkle', -6, 0, '"Every coin." — the river rises as sparkles');
add(B.coin, 'magic', -6, -0.3, 'sparkles streaming home');
// ---- 23. every single "one more"
add(C.oneMoreBelt, 'whoosh', -10, 0, 'cut to the bedroom');
add(B.one, 'pop', -6, 0, '+1 into the screen');
add(B.more, 'pop', -6, 0, '+1 into the screen');
add(B.more + 0.6, 'pop', -8, 0, '+1');
// ---- 24-25. the last thing on the belt
add(B.glow, 'magic', -6, 0.4, 'Scatolino glows, rises out of Lulu\'s arms');
add(B.slip, 'whoosh', -10, 0.3, 'set down on the belt, carried away');
add(B.slip + 0.15, 'cloth', -10, 0.5, 'Lulu lunges');
add(C.reach + 0.2, 'heartbeat', -12, 0.3, 'her hand misses');
// ---- 26-27. "Bye, buddy. Thanks for coming home." — the wave, the pull, white
add(C.wave + 0.2, 'music_box', -10, 0, 'he turns and waves at the screen\'s edge');
add(B.into - 0.35, 'portal_enter', -4, 0, 'pulled into the screen');
add(B.into + 0.2, 'whoosh_up', -8, 0, '');
add(B.white - 0.1, 'impact', -2, 0, 'WHITE');
// ---- 28. the monitor dark: "SCATOLINO!"
add(C.dark + 0.05, 'tv_off', -4, 0, 'the monitor goes dark');
add(C.dark + 0.15, 'powerdown', -6, 0, 'the room powers down — tidy, empty');
// ---- 29. true silence — nothing
// ---- 30. the house at night, $0/s
add(B.zero, 'ui_pop', -12, 0, '$0/s pops over the house (no coin)');
// ---- 31. very, very quiet — fade out
add(B.fade + 0.2, 'cricket', -18, 0, 'one lonely cricket in the quiet');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: C.dive, mood: 'tarantella', energy: 0.9, in: 'cut', out: 'cut' },          // Dad vs the noodle
  { start: C.dive, end: C.dialog, mood: 'action', energy: 0.75, in: 'cut', out: 'sting' },      // the dive + tunnel + pop
  { start: C.dialog, end: C.gone, mood: 'epic', energy: 0.4, in: 'fade', out: 'fade' },         // REBIRTH? the list montage
  { start: C.gone, end: C.paw, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },              // "Gone."
  { start: C.paw, end: C.jump, mood: 'tender', energy: 0.35, in: 'fade', out: 'cut' },          // the paw, "just one more", "Do it, buddy."
  { start: C.jump, end: C.complete, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },         // the jump (riser) — ENTER
  { start: C.complete, end: C.bye, mood: 'anthem', energy: 0.9, in: 'swell', out: 'fade' },      // REBIRTH: the belt rolls backward
  { start: C.bye, end: C.dark, mood: 'tender', energy: 0.4, in: 'fade', out: 'sting' },          // "Bye, buddy." — the pull, white
  { start: C.dark, end: C.empty, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },            // "SCATOLINO!" + ~2 s TRUE silence
  { start: C.empty, end: END, mood: 'sad', energy: 0.22, in: 'fade', out: 'fade' },              // the empty base, very quiet
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE (none during the true silence)
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.complete, 'room', -18);
bed(T0, C.slurpExt, 'wind', -20);            // the storm through the roof hole
bed(C.complete, C.dark, 'conveyor', -14);    // the belt running backward
bed(C.complete, C.slurpExt, 'portal_hum', -18);
bed(C.slurpExt, C.oneMoreBelt, 'night', -18);
bed(C.oneMoreBelt, C.dark, 'room', -20);
bed(C.empty, C.quiet, 'night', -20);         // the calm house
bed(C.quiet, END, 'room', -24);

// ================================================================= FOOTSTEPS
const steps = [];

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 10', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc10.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
