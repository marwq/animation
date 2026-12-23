#!/usr/bin/env node
// Sound cue sheet generator for the Short "Nobody Ever Steals The $1 Brainrot… 💔📦" (SC 01, 0 … end).
// Night base (crickets + hum, sneaky heist pizzicato): the glove hovers over Scatolino and passes him (hopeful squeak → a sad
// little sigh), the lasers glitch off, tiptoe steps, flashlight clicks + sweeps, the money rhythm of the glowing ones (coin pops),
// "they skip HIM" (music drops to a lonely sad bed). NIGHT 1: the snail YOINK (game pick-up pop + sparkle), the snicker. NIGHT 2:
// BRUTE's heavy steps, the sack set down, the idea "!", the hop into the sack (boing + rustle), the wiggle, the "?", the gentle
// lift, the pats. NIGHT 3: marker squeaks, spaghetti slurp, "HA HA!", a noodle slides off. MORNING (birds): plaque polish squeaks,
// the whip to the box, "Toss it." — flick whoosh, the arc, the bin CLANG + lid rattle. RAIN: rain bed + distant thunder, puddle
// splashes as the thieves run past, the whisper, a single tear plink; footsteps in puddles; the dragon's eye in the window; the
// kneel (cloth), "I came for you" (warm swell, heart pop), tucked in (cloth + heart). ALERT: siren + alarm, the pop-up, the
// running splashes; Chase's scream, the dragon blinks, record scratch on "BOX?" + the STOLEN slam. YOUR tiny base (cosy room):
// fairy lights chime, +$1 coins (soft, every second), the coin landing in his palm, "Best deal EVER" ka-ching, "Sca-to-li-YES!"
// boing + heart pops, the question card + arrow.
// Every time comes from the voice timeline exactly like scenes/s01.js (CUT / BEATS are imported from it, the rest is re-derived
// from L(id).a/.b and .word()). When the voice changes:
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
// ---- HOOK: the glove hovers over him... and passes him
add(0.0, 'whoosh', -10, 0.5, 'the gloved hand glides in over the row');
add(0.15, 'squeak', -10, P(700), 'Scatolino perks up — hopeful squeak');
add(0.35, 'sparkle', -14, P(700), 'his eyes shine');
add(0.85, 'swish', -8, -0.2, 'the hand passes him… sweeps away to the glowing ones');
add(1.15, 'sad_trombone', -18, P(700), 'tiny deflate — ears droop');
add(1.2, 'blink', -12, P(700), 'the little wobble');
add(1.0, 'glass', -16, 0.4, 'the broken heart in the title cracks');
// ---- the break-in
add(C.gate, 'whoosh', -6, 0, 'whip to the laser gate');
add(w(0, 'break'), 'laser_zap', -4, 0.4, 'the lasers glitch');
add(w(0, 'break') + 0.12, 'electric', -8, 0.4, 'sparks off the emitters');
add(w(0, 'break') + 0.35, 'powerdown', -6, 0.4, 'the lasers die — gate OPEN');
add(w(0, 'into') - 0.2, 'click', -10, 0.2, 'SNEAK clicks his flashlight on');
// ---- "And every night... they skip HIM."
add(C.sweep, 'whoosh_long', -10, -0.2, 'the camera glides along the glowing row');
add(C.sweep + 0.1, 'laser_sweep', -16, -0.3, 'flashlight beams sweep over the pedestals');
add(C.sweep + 0.4, 'shine', -14, -0.4, 'the SECRET dragon glitters');
add(C.sweep + 1.2, 'coin', -12, -0.3, 'the snail pops +$40K');
add(C.sweep + 1.7, 'coin', -12, 0.1, 'the fridge-rex pops +$2,500');
add(w(0, 'skip') - 0.2, 'swish', -10, 0.4, 'a beam flicks over the crate');
add(w(0, 'skip'), 'squeak', -12, P(800), 'hopeful squeak');
add(B.tHim - 0.04, 'zoom_in', -6, 0, 'smash-zoom on his face');
add(B.tHim + 0.05, 'impact', -10, 0, '"HIM." — accent');
add(B.tHim + 0.3, 'blink', -14, 0, 'ears droop, wobble');
// ---- NIGHT 1
add(C.n1, 'ui_pop', -6, -0.7, 'NIGHT 1 plaque');
add(C.n1 + 0.05, 'step_soft', -10, 0.1, 'tiptoe');
add(C.n1 + 0.45, 'pop', -2, 0, 'YOINK! — the game pick-up');
add(C.n1 + 0.48, 'sparkle', -8, 0, 'the snail shrinks into his arms');
add(C.n1 + 0.55, 'powerdown', -12, 0, 'the snail pedestal goes dark');
add(C.tag, 'click', -10, -0.3, 'flashlight on the tag');
add(C.tag + 0.2, 'paper', -14, 0.2, 'the $1/s tag swings');
add(w(1, 'second') + 0.05, 'boing', -12, P(800), 'Scatolino bounces — pick me!');
add(w(1, 'second') + 0.65, 'boing', -14, P(800), 'bounce');
add(C.nah, 'zoom_in', -8, 0, 'smash-zoom: SNEAK');
add(B.tNah + 0.25, 'giggle', -8, 0, 'heh heh');
add(C.droop1 + 0.1, 'blink', -12, 0, 'Scatolino droops');
// ---- NIGHT 2
add(C.n2, 'ui_pop', -6, -0.7, 'NIGHT 2 plaque');
add(C.n2 + 1.35, 'cloth', -8, 0, 'BRUTE holds the sack open');
add(B.tIdea, 'pop', -6, P(800), 'the "!" — an idea (a tiny glowing bulb)');
add(B.tIdea + 0.05, 'chime', -12, P(800), 'idea ting');
add(B.tHop.a, 'jump', -6, P(800), 'he hops off the crate');
add(B.tHop.a + 0.05, 'whoosh_up', -12, P(700), 'arc into the sack');
add(B.tHop.b, 'cloth', -2, P(520), 'plop — into the sack');
add(B.tHop.b + 0.05, 'boing', -10, P(520), 'landed');
add(B.tHimself - 0.05, 'cloth', -4, P(520), 'the sack wiggles');
add(B.tHimself + 0.25, 'cloth', -8, P(520), 'wiggle');
add(B.tHimself + 0.5, 'squeak', -10, P(520), 'muffled happy squeak inside');
add(C.peek + 0.3, 'cloth', -8, 0, 'BRUTE lifts the sack');
add(C.peek + 0.55, 'blink', -8, 0, 'he peeks in');
add(C.peek + 0.6, 'ui_pop', -10, 0.4, '"?"');
add(B.tLift, 'cloth', -8, -0.2, 'lifted out between finger and thumb');
add(B.tLift + 0.1, 'squeak', -12, -0.2, 'dangling squeak');
add(B.tSet, 'tap', -8, P(700), 'set back on the crate');
add(B.tPat, 'tap', -10, P(700), 'pat');
add(B.tPat + 0.28, 'tap', -12, P(700), 'pat');
add(B.tPat + 0.62, 'step', -8, -0.3, 'BRUTE walks off');
// ---- NIGHT 3
add(C.n3, 'ui_pop', -6, -0.7, 'NIGHT 3 plaque');
add(C.n3 - 0.15, 'squeak', -12, 0.1, 'marker squeak S-E-C');
add(C.n3 + 0.2, 'squeak', -12, 0.1, 'marker squeak R-E-T');
add(C.n3 + 0.55, 'sparkle', -8, 0, 'SECRET! — proud pose');
add(C.n3 + 0.6, 'ui_pop', -8, 0, 'the black SECRET tag pops');
add(C.nice - 0.2, 'step', -10, -0.5, 'SNEAK runs in');
add(C.boxHit - 0.02, 'zoom_in', -6, 0, 'smash-zoom');
add(C.boxHit + 0.05, 'kids_laugh', -8, 0, '"HA HA!"');
add(C.slump + 0.15, 'slide_down', -10, 0.1, 'a noodle slides off, the fork tips');
add(C.slump + 0.2, 'whoosh', -12, 0.5, 'SNEAK runs off');
// ---- MORNING
add(C.morn, 'whoosh', -6, 0, 'cut to morning');
add(C.morn + 0.05, 'ui_pop', -8, -0.7, 'MORNING plaque');
add(C.morn + 0.2, 'squeak', -12, -0.2, 'polishing the dragon\'s plaque');
add(C.morn + 0.45, 'shine', -10, -0.2, 'the plaque gleams');
add(C.who, 'whoosh', -6, 0.3, 'whip-pan to the box');
add(C.who + 0.12, 'squeak', -8, 0.2, 'Scatolino waves — noticed!');
add(C.who + 0.5, 'coin', -14, 0.2, '+$1');
add(C.toss, 'zoom_in', -8, 0, 'smash-zoom: Chase');
add(B.tToss - 0.15, 'cloth', -10, 0.1, 'Chase picks him up by the flap');
add(B.tToss, 'whoosh', -2, 0.6, '"Toss it." — the flick');
add(B.tToss + 0.1, 'squeak', -8, 0.6, 'a surprised squeak');
add(C.fly, 'whoosh_long', -6, -0.3, 'he arcs over the gate');
add(B.tBin - 0.02, 'pan_clang', 0, 0.6, 'CLANG! — into the bin');
add(B.tBin + 0.15, 'metal_clank', -6, 0.6, 'the lid rattles');
add(B.tBin + 0.45, 'metal_hit', -12, 0.6, 'lid settles');
// ---- RAIN
add(C.rain, 'thunder', -6, -0.3, 'rain night — distant thunder');
add(C.pass + 0.3, 'splash', -8, 0.4, 'SNEAK splashes past');
add(C.pass + 0.7, 'splash', -10, -0.2, 'splash');
add(C.pass + 1.15, 'splash', -6, 0.5, 'BRUTE splashes past');
add(C.pass + 1.6, 'splash', -8, -0.1, 'splash');
add(C.pass + 0.4, 'squeak', -14, 0, 'Scatolino hopes…');
add(C.whisper + 0.1, 'zoom_in', -14, 0, 'slow push-in on the wet box');
add(l(7).a + 0.5, 'bubbles', -20, -0.2, 'a single tear (soft plink)');
add(l(7).b + 0.6, 'thunder', -12, 0.3, 'far thunder');
add(C.walkby - 0.05, 'whoosh', -12, 0, 'cut: the red jacket walks past the windows');
add(C.walkby + 0.4, 'monster_growl', -24, -0.5, 'the dragon in the window turns its eye (soft)');
add(C.hey - 0.05, 'cloth', -8, 0, 'he kneels on the wet street');
add(C.hey + 0.2, 'sparkle', -10, P(700), 'Scatolino looks up — eyes shining');
add(B.tDragonWord - 0.4, 'swish', -12, -0.4, 'thumb over the shoulder at the dragon');
add(B.tDragonWord, 'blink', -12, -0.6, 'the dragon blinks in the window');
add(C.you, 'harp_up', -8, 0, '"I came for you." — the warmest moment');
add(B.tYouWord + 0.1, 'heart_pop', -6, 0, 'a heart');
add(C.tuck, 'cloth', -6, 0, 'tucked into the jacket');
add(C.tuck + 0.5, 'heart_pop', -10, 0, 'hearts');
add(C.tuck + 0.55, 'squeak', -12, 0, 'happy squeak from the jacket');
// ---- ALERT!
add(C.alarm, 'alarm', 0, 0, 'the base alarm');
add(B.tAlert - 0.05, 'notify', -2, 0, 'the ALERT pop-up slams');
add(B.tAlert, 'siren', -4, 0.3, 'siren');
add(B.tAlert + 0.1, 'laser_zap', -10, 0.3, 'the gate lasers flash red');
add(w(10, 'a'), 'typing', -12, 0, 'the alert types');
add(C.run, 'whoosh', -6, -0.4, 'whip: the run');
add(C.run + 0.3, 'splash', -8, 0.3, 'running through puddles');
add(C.run + 1.1, 'splash', -8, 0, 'splash');
add(C.run + 1.9, 'splash', -8, -0.3, 'splash');
add(B.tStolen, 'alarm_beep', -6, 0, '"STOLEN!"');
add(C.run + 0.5, 'squeak', -12, 0, 'Scatolino giggles in the jacket');
// ---- Chase
add(C.dragonQ, 'door_open', -4, 0.5, 'Chase bursts in');
add(w(11, 'dragon'), 'crowd_gasp', -10, 0, 'MY DRAGON?! (scream accent)');
add(C.blink, 'whoosh', -8, -0.4, 'whip to the dragon');
add(C.blink + 0.25, 'blink', -6, -0.2, 'blink');
add(C.blink + 0.55, 'blink', -6, -0.2, 'blink');
add(w(11, 'wait'), 'cricket', -12, 0, '"...Wait."');
add(C.boxQ, 'record_scratch', -2, 0, '"They took the BOX?"');
add(C.boxQ + 0.05, 'zoom_in', -6, 0, 'smash-zoom on the empty crate');
add(C.boxQ + 0.15, 'stamp', -2, 0, 'STOLEN! banner slams');
add(C.boxQ + 0.3, 'ui_pop', -10, -0.3, '"?"');
add(C.boxQ + 0.45, 'ui_pop', -10, 0.3, '"?"');
// ---- YOUR tiny base
add(C.home, 'magic', -6, 0, 'warm flash — your tiny base');
add(C.home + 0.2, 'chime', -10, 0.1, 'fairy lights twinkle');
add(C.home + 1.5, 'music_box', -16, 0.1, 'cosy');
add(C.deal + 0.9, 'coin', -6, -0.2, 'a coin lands in his palm');
add(w(13, 'best') - 0.05, 'whoosh_up', -10, -0.2, 'arms up');
add(B.tEver - 0.05, 'ka_ching', 0, 0, 'BEST DEAL EVER!');
add(B.tEver + 0.05, 'sparkle', -8, 0, 'rays');
add(C.yes, 'zoom_in', -8, 0, 'close on Scatolino');
add(l(14).a + 0.12, 'boing', -6, 0, 'he bounces');
add(l(14).a + 0.15, 'whoosh_up', -10, 0.4, 'the blanket flies off');
add(l(14).a + 0.4, 'heart_pop', -8, -0.2, 'hearts');
add(l(14).a + 0.8, 'heart_pop', -10, 0.2, 'hearts');
add(l(14).b - 0.15, 'boing', -8, 0, 'bounce');
add(l(14).b + 0.1, 'tada', -6, 0, 'pure joy');
add(B.tQ - 0.1, 'ui_pop', -2, 0, '"Would YOU steal him?" card');
add(B.tQ + 0.6, 'pop', -6, 0, 'the arrow → comments');

// ================================================================= the money rhythm (soft +$1 / big pops on the shots that show earners)
// coin pops every second while a money-making creature is on screen (t0 offsets as in s01.js: 0.2 + hash·0.6 ≈ every 1 s)
const MONEY = new Set(['coin', 'coins', 'ka_ching', 'money_counter']);
const free = (t) => !sfx.some((e) => MONEY.has(e[1]) && Math.abs(e[0] - t) < 0.3);
const onBase = (t) => (t < C.fly && !(t >= C.droop1 && t < C.n2) && !(t >= C.slump && t < C.morn)) || (t >= C.dragonQ && t < C.home);
for (let n = 1; n < END; n++) {
  const tn = n + 0.45;
  if (tn < END && onBase(tn) && free(tn)) add(tn, 'coin', -18, n % 2 ? -0.2 : 0.2, 'money rhythm (the glowing ones)');
  const th = C.home + 0.5 + (n - 1);
  if (th > C.home + 0.4 && th < END - 0.2 && free(th)) add(th, 'coin', -14, 0.1, `Scatolino's +$1 (#${n})`);
}

// ================================================================= music (tiles [T0, END])
const tSkipM = B.tHim - 0.05;
const music = [
  { start: T0, end: tSkipM, mood: 'heist', energy: 0.5, in: 'cut', out: 'cut' },                   // hook + break-in + sweep
  { start: tSkipM, end: C.n1, mood: 'sad', energy: 0.3, in: 'cut', out: 'cut' },                    // "...they skip HIM."
  { start: C.n1, end: C.droop1, mood: 'heist', energy: 0.55, in: 'cut', out: 'sting' },             // NIGHT 1
  { start: C.droop1, end: C.n2, mood: 'sad', energy: 0.25, in: 'fade', out: 'cut' },                // droop
  { start: C.n2, end: C.peek, mood: 'heist', energy: 0.6, in: 'cut', out: 'cut' },                  // NIGHT 2: the sack
  { start: C.peek, end: C.n3, mood: 'tender', energy: 0.35, in: 'fade', out: 'cut' },               // the gentle giant
  { start: C.n3, end: C.slump, mood: 'heist', energy: 0.6, in: 'cut', out: 'sting' },               // NIGHT 3: SECRET cosplay
  { start: C.slump, end: C.morn, mood: 'sad', energy: 0.25, in: 'cut', out: 'cut' },
  { start: C.morn, end: C.fly, mood: 'playful', energy: 0.45, in: 'cut', out: 'sting' },            // MORNING: "Toss it."
  { start: C.fly, end: C.rain, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                 // the arc + CLANG in silence
  { start: C.rain, end: C.walkby, mood: 'sad', energy: 0.4, in: 'fade', out: 'cut', gain_db: -3.5 },               // RAIN: FREE…
  { start: C.walkby, end: C.alarm, mood: 'tender', energy: 0.45, in: 'swell', out: 'cut' },         // the red jacket… "I came for you."
  { start: C.alarm, end: C.dragonQ, mood: 'chase', energy: 0.9, in: 'cut', out: 'cut' },            // ALERT! the run
  { start: C.dragonQ, end: C.boxQ, mood: 'chaos', energy: 0.55, in: 'cut', out: 'scratch' },        // "My DRAGON?! ...Wait."
  { start: C.boxQ, end: C.home, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                // "They took the BOX?"
  { start: C.home, end: C.yes, mood: 'homey', energy: 0.5, in: 'swell', out: 'cut' },               // your tiny base
  { start: C.yes, end: END, mood: 'warm', energy: 0.65, in: 'cut', out: 'fade' },                   // Sca-to-li-YES! → the question
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= ambience beds
const amb = (start, end, name, gain_db) => ({ start: r3(Math.max(T0, start)), end: r3(Math.min(END, end)), name, gain_db });
const ambience = [
  amb(T0, C.morn, 'night', -12),                     // the base at night (crickets + hum)
  amb(C.gate, C.sweep, 'laser_hum', -16),            // the laser gate
  amb(C.morn, C.fly, 'birds', -14),                  // morning
  amb(C.fly, C.rain, 'town', -16),                   // the street, morning
  amb(C.rain, C.dragonQ, 'rain', -6),                // the rain night
  amb(C.walkby, C.alarm, 'wind', -22),
  amb(C.dragonQ, C.home, 'night', -16),              // back in the base (alarm on top)
  amb(C.home, END, 'room', -14),                     // your cosy base
].filter((a) => a.end > a.start);

// ================================================================= footsteps (walk(ph·K) → a step every π/K s)
const steps = (start, end, K, surface, gain_db, pan) => ({ start: r3(start), end: r3(Math.min(end, END)), interval: r3(Math.PI / K), surface, gain_db, pan });
const tin = w(0, 'into') - 0.35;
const footsteps = [
  steps(tin, C.sweep, 6.5, 'soft', -14, 0.3),                 // SNEAK tiptoes in (sneakWalk(·6.5))
  steps(tin + 0.4, C.sweep, 5.2, 'hard', -10, 0.4),           // BRUTE's heavy steps (walk(·5.2))
  steps(C.n2, C.n2 + 1.4, 5.2, 'hard', -10, 0.4),             // BRUTE walks in with the sack
  steps(B.tPat + 0.62, C.n3, 5, 'hard', -12, -0.3),           // BRUTE walks off
  steps(C.nice - 0.25, C.nice + 0.5, 13, 'hard', -12, -0.4),  // SNEAK runs in
  steps(C.pass + 0.05, C.pass + 2.3, 12, 'soft', -10, 0),     // thieves splash past (wet)
  steps(C.feet - 0.2, C.hey - 0.1, 7.4, 'soft', -6, 0),       // footsteps in puddles (the hero)
  steps(C.run, C.dragonQ, 13, 'soft', -8, 0),                 // the run (wet)
].filter((s) => s.end > s.start);

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 01', start: r3(T0), end: r3(END), music, ambience, footsteps, sfx };
fs.writeFileSync(path.join(__dirname, 'sc01.json'), JSON.stringify(out, null, 1));
console.log(`sc01.json: ${music.length} music segments, ${ambience.length} beds, ${footsteps.length} footstep runs, ${sfx.length} sfx`);
