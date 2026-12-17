#!/usr/bin/env node
// Sound cue sheet generator for SC 12 · FINALE + OUTRO: Dad at the hero's PC ("Hey kiddo!"), the LUCKY HOUR countdown ticking
// on the monitor, the glass bulging + the room going rainbow, "DAD!" (smash), the slow-motion dive, the YANK (the plug, the
// monitor collapsing, power down) → silence, Dad sips → a blip on the dark screen, Spaghettino jumps out, SPLOOSH into the mug,
// tiny CHANT "Spaghettino.", the peek, ACHOO (parmesan), "...Can we keep this one?" (hearts) → the hero's deadpan → OUTRO: the
// cards pop in one per word, Scatolino trots out, the cursor hops, "YOU?", comment bubbles → the whisper, the padlock slams on
// "lock", the timer runs out in a blink: OPEN! alarm, xX_Chase_Xx dashes through — STOLEN! → END SCREEN (boxes, subscribe,
// Scatolino waving, Spaghettino bobbing in his mug) → fade.
// Every time comes from the voice timeline exactly like scenes/s12.js: the cut list (CUT) and the beats (BEATS) are imported
// from the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc12.js && python3 audio/validate_cues.py audio/cues/sc12.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s12');
const { L } = V;

const l = (i) => L('12.' + i);
const T0 = V.scene('SC 12').start, END = V.DURATION;                 // == main.js RANGES for SC 12

const r3 = (x) => Math.round(x * 1000) / 1000;
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(T0, t)), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s12.js)
// ---- 1. "Hey kiddo!" — Dad at the PC
add(T0, 'whoosh', -8, 0.3, 'whip in from the tea party');
add(B.hey, 'cloth', -14, -0.1, 'Dad waves at the door');
add(T0 + 0.3, 'click', -16, 0.1, 'Dad clicking about in the game');
// ---- 2. the monitor: LUCKY HOUR STARTS IN 0:0x
add(C.screen, 'zoom_in', -8, 0, 'push into the monitor');
add(C.screen + 0.05, 'ui_pop', -6, 0, 'LUCKY HOUR banner');
for (let n = Math.ceil(B.luckyAt - C.screen); n >= 0; n--) { const t = B.luckyAt - n; if (t >= C.screen && t < B.yank) add(t, 'countdown_tick', -10 + (n < 4 ? 2 : 0), 0, `STARTS IN 0:0${n}`); }
// ---- 3. "The belt thingy is glowing!" — the glass bulges, rainbow light
add(C.glow, 'portal_open', -8, 0.1, 'the glass bulges like a drop');
add(C.glow + 0.2, 'glass', -12, 0.1, 'glass ripple');
add(B.glowing, 'sparkle', -8, 0.1, 'the room goes rainbow');
add(B.glowing + 0.2, 'electric', -14, 0, 'lights flicker');
// ---- 4. "DAD!" — smash on the hero in the doorway
add(C.dad, 'boom', -2, -0.5, 'smash-zoom: the hero in the doorway (tiny hat)');
// ---- 5. "UNPLUG IT!" — the slow-motion dive + the yank
add(B.launch - 0.05, 'jump', -6, -0.6, 'he launches');
add(B.launch, 'whoosh_long', -4, -0.3, 'slow-motion dive across the room');
add(B.launch + 0.1, 'reverse_swell', -12, 0, 'slow-mo swell');
add(B.land, 'body_fall', -2, 0, 'belly-flop on the rug');
add(B.land + 0.05, 'skid', -6, 0.1, 'slides to the socket');
add(B.yank, 'pop', 0, 0.1, 'YANK: the plug pops out');
add(B.yank + 0.02, 'tv_off', -2, 0.1, 'the monitor collapses to a dot');
add(B.yank + 0.05, 'powerdown', -4, 0.1, 'the rainbow dies');
// ---- 6. silence — phew, Dad sips
add(C.relief + 0.25, 'cricket', -16, 0.3, 'silence');
add(B.sip + 0.1, 'gulp', -10, 0.3, 'Dad sips his coffee');
// ---- 7. "Spaghettino." — out of the dark screen into the mug
add(B.blip, 'blink', -8, 0.3, 'a blip on the dark glass');
add(B.blip + 0.05, 'glass', -12, 0.3, 'tiny ripple');
add(B.jump, 'jump_game', -6, 0.3, 'a tiny noodle dragon pops out');
add(B.jump + 0.05, 'whoosh_up', -12, 0.2, 'it arcs through the air');
add(B.splash, 'splash', -2, 0, 'SPLOOSH into the coffee');
add(l(2).a, 'chick_peep', -8, 0.2, 'tiny CHANT "Spaghettino."');
add(l(2).a + 0.3, 'sparkle', -10, 0.2, 'rainbow sparkles on the tiny banner');
// ---- 8. the mug close-up: peek, ACHOO, "...Can we keep this one?"
add(C.mug, 'zoom_in', -10, 0, 'close on the mug');
add(B.peek0, 'bubbles', -14, 0, 'he rises out of the coffee');
add(B.peek0 + 0.2, 'pop', -10, 0, 'peek!');
add(B.sneeze0 + 0.2, 'blush', -14, 0, 'nose wrinkles (wind-up)');
add(B.sneeze, 'poof', -2, 0, 'ACHOO! — parmesan burst');
add(B.sneeze + 0.08, 'splat', -12, 0, 'parmesan all over Dad\'s beard');
add(B.sneeze + 0.3, 'blink', -10, 0, 'Dad blinks');
add(B.keep - 0.1, 'heart_pop', -4, 0, 'heart eyes');
add(B.keep + 0.4, 'blush', -10, 0, 'delighted whisper');
// ---- 9. the hero's deadpan
add(C.deadpan, 'cricket', -10, -0.4, 'the hero\'s deadpan');
// ---- 10. OUTRO — the cards line up, Scatolino in front
add(C.outro, 'whoosh_long', -6, 0, 'whip to the outro stage');
add(C.outro + 0.2, 'ui_pop', -6, -0.6, 'Scatolino\'s card');
B.cards.slice(1).forEach((t, i) => add(t - 0.05, 'ui_pop', -6, -0.35 + i * 0.18, `card ${i + 2} pops in`));
for (let i = 0; i < 4; i++) add(C.outro + 0.4 + i * 0.45, 'squeak', -18, -0.6 + i * 0.15, 'Scatolino trots out (tiny steps)');
B.which.forEach((t, i) => add(t, 'click', -8, -0.2 + i * 0.2, 'the cursor hops card to card'));
add(B.you, 'boing', -4, 0.4, 'YOU?');
add(B.you + 0.05, 'chick_peep', -12, 0, 'Scatolino waves at the viewer');
for (let i = 0; i < 6; i++) add(B.tell + i * 0.22, 'chat_pop', -8 - (i % 2) * 2, [-0.4, 0.4, -0.2, 0.3, -0.5, 0.5][i], 'comment bubble');
add(B.tell - 0.1, 'notify', -6, 0.4, 'COMMENT! icon');
// ---- 11. "always lock your base." — the padlock, the blink-fast countdown, OPEN!, STOLEN!
add(C.whisper, 'reverse_swell', -14, 0, 'push in on Scatolino (whisper)');
add(B.lock - 0.05, 'metal_clank', -4, 0, 'the padlock slams on "lock"');
add(B.lock + 0.1, 'confirm', -10, 0, 'LOCKED 0:60');
for (let i = 0; i < 4; i++) add(l(5).b + 0.05 + i * 0.1, 'countdown_tick', -8, 0, 'the timer runs out in a blink');
add(B.open, 'alarm', -2, 0, 'OPEN!');
add(B.open + 0.02, 'buzzer_wrong', -10, 0, 'base open');
add(B.chase0, 'whoosh', -2, 0.7, 'xX_Chase_Xx dashes in');
add(B.chase0 + 0.3, 'slide_up', -4, 0, 'YOINK — he grabs a card');
add(B.stolen, 'stamp', -2, 0, 'STOLEN!');
add(B.stolen + 0.05, 'siren', -8, 0, 'stolen sirens');
// ---- 12. END SCREEN
add(C.end, 'whoosh', -6, 0, 'into the end screen');
add(C.end + 0.2, 'ui_pop', -8, -0.4, 'WATCH NEXT box');
add(C.end + 0.32, 'ui_pop', -8, 0.4, 'MORE BRAINROTS box');
add(C.end + 0.5, 'ui_pop', -6, 0, 'subscribe circle + button');
add(C.end + 0.7, 'pop', -8, 0.35, 'Scatolino hops onto his pedestal');
add(C.end + 0.75, 'pop', -10, -0.35, 'Spaghettino in his mug');
add(C.end + 1.2, 'squeak', -12, 0.35, 'Scatolino waves');
add(C.end + 3.0, 'chick_peep', -14, -0.35, 'Spaghettino bobs in his mug');
add(END - 0.6, 'chime', -10, 0, 'last chime before the fade');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: C.screen, mood: 'homey', energy: 0.4, in: 'fade', out: 'cut' },               // cosy evening, Dad at the PC
  { start: C.screen, end: C.dad, mood: 'install', energy: 0.6, in: 'cut', out: 'cut' },            // LUCKY HOUR countdown, the glass bulges
  { start: C.dad, end: B.yank, mood: 'overload', energy: 0.95, in: 'cut', out: 'tapestop' },        // "DAD! UNPLUG IT!" — the dive
  { start: B.yank, end: B.jump, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },               // silence... phew
  { start: B.jump, end: C.deadpan, mood: 'playful', energy: 0.4, in: 'cut', out: 'fade' },          // Spaghettino, ACHOO, "Can we keep this one?"
  { start: C.deadpan, end: C.outro, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },           // the hero's deadpan
  { start: C.outro, end: C.whisper, mood: 'brainrot', energy: 0.6, in: 'cut', out: 'fade' },        // the cards line up
  { start: C.whisper, end: B.open, mood: 'mystery', energy: 0.25, in: 'fade', out: 'cut' },         // the whisper
  { start: B.open, end: C.end, mood: 'heist', energy: 0.9, in: 'cut', out: 'sting' },               // OPEN! — Chase steals a card
  { start: C.end, end: END, mood: 'brainrot', energy: 0.7, in: 'swell', out: 'fade' },              // END SCREEN
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.outro, 'room', -20);          // the bedroom, evening

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(B.chase0, B.chase0 + 0.75, Math.PI / 16, 'hard', -10, 0);           // chibiAvatar run: t * 16

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 12', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc12.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
