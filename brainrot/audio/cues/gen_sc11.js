#!/usr/bin/env node
// Sound cue sheet generator for SC 11 · AFTER (the warm resolution): from SC 10's silence the sun comes up (birds, a harp), the
// bitten fridge, Dad's memory bubble + a fond sip; the street: Grubb pops up ("Young man." — the music drops for the gulp), the
// enormous petunias sparkle, the parmesan puff; school: the phone (CASH $0 buzzer, BROKE stamp, the tumbleweed's wind), the
// SECRET badge crossed out, the soft "Total L.", the keychain (pocket rustle, jingle, it lands in his palm), Chase's footsteps,
// the SECRET smash, the L | W split (stamps); evening: pixel wipe, REBIRTH REWARD (notify, drumroll, the gift pops, tada),
// he drops onto pedestal #1 (+$1); Lulu's room: the rustle, ears, peek, "Sca-to-li-NO!" hop, Lulu's leap and hug (hearts),
// the hero skids into the doorway; $1/s + the coin that plinks into the teacup; the golden balance tips (clank); the tea party:
// the knock, the heart on "one more", the tiny hat pops on, a sip, the soft W.
// Every time comes from the voice timeline exactly like scenes/s11.js: the cut list (C) and the beats (B) come from
// scenes/s11_env.js times(), built only from L(id).a/.b and .word(). When the voice changes:
//   node audio/cues/gen_sc11.js && python3 audio/validate_cues.py audio/cues/sc11.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { times } = require('../../scenes/s11_env');
const { L } = V;

const { START: T0, END, C, B } = times(V);              // == main.js RANGES for SC 11
const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(T0, t)), name, g, r3(pan), note]); };
const w = (id, word, n = 0) => L(id).word(word, n).t0;

// ================================================================= SFX, shot by shot (same order as scenes/s11.js)
// ---- 1. morning: black -> sun on the house; the bitten fridge; Dad's memory bubble + sip
add(T0 + 0.05, 'harp_up', -10, 0.3, 'fade up from black: the sun comes up on a town that is fine');
add(T0 + 0.6, 'chime', -16, 0.6, 'sun rays sparkle');
add(C.bite, 'whoosh', -14, -0.3, 'whip to the fridge');
add(C.bite + 0.25, 'chomp', -14, 0.2, 'echo of the bite (the tooth marks)');
add(C.dad, 'whoosh', -14, 0.3, 'whip to Dad');
add(B.memory, 'harp_up', -8, -0.4, 'memory bubble: the fridge-rex');
add(B.memory + 0.15, 'magic', -12, -0.4, 'bubble shimmer');
add(B.memory + 0.35, 'chomp', -16, -0.4, 'the rex in the bubble chomps');
add(B.memory + 0.4, 'heart_pop', -14, 0.1, 'little hearts over Dad');
add(B.dadSip + 0.1, 'gulp', -10, 0.05, 'Dad: a fond sip');
// ---- 2. the street: Grubb pops up, the gulp, the enormous petunias, the parmesan puff
add(C.street, 'whoosh', -12, 0.4, 'whip to the street');
add(B.popUp, 'boing', -8, 0.2, 'Grubb pops up over his petunias');
add(B.freeze, 'shock', -8, -0.1, 'the hero freezes ("!")');
add(B.freeze + 0.25, 'gulp', -10, -0.1, 'gulp');
add(C.petunias, 'whoosh_up', -10, 0, 'low on the petunias, tilt up to Grubb');
add(B.better - 0.05, 'sparkle', -6, 0, 'the enormous blooms sparkle');
add(B.better + 0.1, 'shine', -10, 0.2, 'shine');
add(C.parm, 'whoosh', -12, 0.3, 'two-shot');
add(B.sniff - 0.35, 'blink', -14, 0.2, 'Grubb sniffs a bloom');
add(B.sniff, 'poof', -6, 0.2, 'a puff of parmesan out of the flower');
add(B.sniff + 0.3, 'sizzle', -18, 0.2, 'parmesan flakes falling');
add(B.thumb, 'chime', -10, -0.4, 'relief: the hero grins and waves');
// ---- 3. school: the phone, the SECRET badge, "Total L.", the keychain, Chase, the split
add(C.school, 'whoosh', -10, 0.4, 'whip to the school hallway');
add(C.phone, 'tap', -10, 0, 'the phone fills the frame');
add(B.zero, 'buzzer_wrong', -8, -0.5, 'CASH $0 ringed in red');
add(B.dollars, 'stamp', -6, -0.4, 'BROKE stamp');
add(B.noBase, 'wind_gust', -8, -0.3, 'the camera glides over the empty pedestals');
add(B.noBase + 0.15, 'cricket', -16, 0.3, 'nothing here');
add(B.noBase + 0.2, 'swish', -14, -0.2, 'a tumbleweed rolls across the base');
add(B.noSecret - 0.25, 'ui_pop', -8, 0.5, 'SECRET badge pops behind Mia');
add(B.noSecret + 0.25, 'error', -8, 0.5, 'red X over it');
add(B.totalL - 0.05, 'stamp', -10, -0.6, 'a soft red L stamp');
add(B.totalL + 0.1, 'sad_trombone', -14, -0.5, '"Total L."');
add(B.reach, 'cloth', -12, -0.3, 'Mia digs in her hoodie pocket');
add(B.offer, 'chime', -10, -0.1, 'the box-cat keychain jingles out');
add(C.palm, 'whoosh', -16, 0, 'insert: hands');
add(B.drop + 0.4, 'tap', -8, 0.1, 'it lands in his palm');
add(B.drop + 0.42, 'sparkle', -10, 0.1, 'tiny sparkle');
add(C.touched + 0.7, 'heart_pop', -12, 0.1, 'a little heart');
add(C.chase, 'whoosh', -12, 0.6, 'Chase walks up');
add(B.stop, 'skid', -14, 0.4, 'Chase stops, cap in his hands');
add(C.secret, 'whoosh', -12, 0.2, 'close on Chase');
add(B.chaseSecret - 0.04, 'zoom_in', -6, 0.2, 'smash-zoom');
add(B.chaseSecret, 'orch_hit', -2, 0.2, 'SECRET!? rainbow burst');
add(B.chaseSecret + 0.05, 'shine', -8, 0.6, 'SECRET badge');
add(C.split, 'whoosh', -12, -0.2, 'Chase between L and W');
add(B.bigL - 0.15, 'slide_down', -12, -0.5, 'the left half goes red');
add(B.bigL, 'stamp', -4, -0.5, 'the biggest L');
add(B.bigL + 0.1, 'buzzer_wrong', -12, -0.5, 'L');
add(B.history - 0.05, 'ui_pop', -10, -0.5, 'BIGGEST L IN HISTORY plaque');
add(B.or, 'slide_up', -12, 0.5, 'the right half goes green');
add(B.chaseW, 'stamp', -2, 0.5, 'the biggest W');
add(B.chaseW + 0.08, 'level_up', -6, 0.5, 'W!');
add(B.chaseW + 0.3, 'sparkle', -8, 0.5, 'sparkles');
// ---- 4. evening: the reward
add(C.evening - 0.25, 'pixel_wipe', -6, 0, 'pixel wipe -> the bedroom, evening');
add(B.reward, 'notify', -6, 0, 'SYSTEM: Rebirth reward.');
add(B.reward + 0.1, 'ui_pop', -8, 0, 'REBIRTH REWARD card on the monitor');
add(C.monitor, 'zoom_in', -10, 0, 'the monitor fills the frame');
add(B.open - 0.6, 'drumroll', -10, 0, 'the gift box shakes');
add(B.open, 'pop', -4, 0, 'the gift box pops open');
add(B.open + 0.05, 'confetti', -6, 0, 'confetti');
add(B.open + 0.4, 'tada', -6, 0, 'Scatolino revealed');
add(C.pedestal, 'whoosh_down', -8, 0, 'he drops onto pedestal #1');
add(B.land, 'land', -6, 0, 'lands');
add(B.land + 0.05, 'sparkle', -8, 0, 'landing sparkle ring');
add(B.land + 0.1, 'ui_pop', -8, 0, 'SCATOLINO · COMMON · $1/s');
add(B.firstCoin, 'coin', -8, 0.05, '+$1, CASH $0 -> $1');
// ---- 5. Lulu's room: he stayed
add(C.luluRoom, 'whoosh', -14, -0.3, 'whip to Lulu\'s room');
add(B.rustle, 'cloth', -6, -0.2, 'shk — the towel twitches');
add(B.rustle + 0.12, 'paper', -10, -0.1, 'shk');
add(B.ears, 'blink', -10, 0.1, 'two cardboard ears pop up');
add(B.peek, 'squeak', -14, 0.1, 'his eyes peek over the towel');
add(B.sitUp, 'cloth', -10, 0.1, 'he sits up, the towel slides off');
add(B.sitUp + 0.05, 'sparkle', -10, 0.1, 'sparkles');
add(B.hopOut, 'boing', -8, 0, '"...NO!" he hops out of bed');
add(B.hopOut + 0.55, 'land', -12, -0.1, 'lands on the rug');
add(B.hopOut + 0.6, 'heart_pop', -10, -0.1, 'hearts');
add(B.gasp, 'crowd_gasp', -18, 0.3, 'Lulu gasps (tiny)');
add(B.gasp + 0.3, 'paper', -12, 0.4, 'the crayon drawing flutters down');
add(B.leap, 'whoosh_up', -8, 0.2, 'she leaps off the bed');
add(B.leap + 0.55, 'land', -10, 0.1, 'lands');
add(C.hug, 'heart_pop', -6, 0.1, 'she scoops him up');
add(w('11.8', 'STAYED') - 0.05, 'sparkle', -8, 0.1, 'the twirl');
add(w('11.8', 'STAYED') + 0.3, 'blush', -12, 0.1, 'hug');
add(C.door, 'whoosh', -12, -0.5, 'the hero runs into the doorway');
add(B.arrive - 0.15, 'skid', -10, -0.6, 'he skids to a stop in the doorway');
// ---- 6. "He wasn't rare..."
add(w('11.9', 'rare') - 0.15, 'ui_pop', -10, 0.4, 'COMMON badge');
add(C.dollar + 0.1, 'robux', -8, 0.5, '$1/s counter');
add(B.coin, 'coin', -6, 0.3, 'one coin pops out of him');
add(B.coin + 1.0, 'splash', -10, -0.1, 'plink! into the teacup');
add(B.coin + 1.05, 'chime', -14, -0.1, 'plink');
add(B.coin + 1.4, 'giggle', -12, 0.3, 'Lulu giggles');
add(C.scale, 'shine', -6, 0, 'the golden balance');
add(C.scale + 0.1, 'harp_up', -10, 0, '');
add(B.tip, 'metal_clank', -6, 0.2, 'it tips toward the tiny box');
add(B.tip + 0.05, 'whoosh', -10, 0, 'the beam swings');
add(B.tip + 0.15, 'coins', -10, -0.4, 'coins fly off the gold pan');
add(B.all, 'heart_pop', -6, 0.4, 'hearts on "all of it"');
add(B.all + 0.1, 'magic', -10, 0.4, 'warm glow');
// ---- 7. the tea party
add(C.tea, 'whoosh', -14, -0.3, 'the tea party');
add(C.tea + 0.07, 'door_knock', -8, -0.6, 'knock');
add(C.tea + 0.36, 'door_knock', -10, -0.6, 'knock');
add(B.oneMore + 0.1, 'heart_pop', -10, 0.2, 'a soft pink heart on "one more"');
add(B.consider + 0.2, 'blink', -14, -0.2, 'Lulu considers');
add(B.hat - 0.1, 'sparkle', -8, 0.1, 'she holds up the tiny hat');
add(C.sip, 'whoosh', -14, 0, 'the tea party, three of them');
add(B.hatOn, 'pop', -6, 0, 'the tiny hat pops onto his head');
add(B.hatOn + 0.05, 'sparkle', -10, 0, '');
add(B.teaSip, 'gulp', -12, 0, 'a sip of imaginary tea');
add(C.sip + 0.5, 'music_box', -14, 0.3, 'Scatolino purrs');
add(B.finalW - 0.05, 'level_up', -6, 0.5, 'a soft green W');
add(B.finalW + 0.1, 'sparkle', -8, 0.5, '');
add(B.finalW + 0.3, 'heart_pop', -12, 0.3, 'hearts');
add(C.pull + 0.1, 'harp_up', -12, 0, 'crane back over the tea party');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: B.freeze, mood: 'homey', energy: 0.4, in: 'swell', out: 'cut' },                    // the morning after
  { start: B.freeze, end: C.petunias, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },               // "Young man." (gulp)
  { start: C.petunias, end: C.school, mood: 'playful', energy: 0.45, in: 'cut', out: 'cut' },            // the enormous petunias
  { start: C.school, end: C.give, mood: 'sad', energy: 0.25, in: 'cut', out: 'fade' },                  // $0, no base, no Secret, Total L
  { start: C.give, end: C.chase, mood: 'tender', energy: 0.3, in: 'fade', out: 'cut' },                  // the keychain
  { start: C.chase, end: C.split, mood: 'playful', energy: 0.45, in: 'cut', out: 'cut' },                // Chase, cap in his hands
  { start: C.split, end: C.evening, mood: 'brainrot', energy: 0.6, in: 'cut', out: 'sting' },            // the biggest L... or W
  { start: C.evening, end: C.luluRoom, mood: 'levelup', energy: 0.5, in: 'cut', out: 'fade' },            // the REBIRTH REWARD
  { start: C.luluRoom, end: C.box, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                  // the rustle
  { start: C.box, end: C.lulu, mood: 'wonder', energy: 0.35, in: 'cut', out: 'cut' },                    // ears... "Sca-to-li-NO!"
  { start: C.lulu, end: C.rare, mood: 'brainrot', energy: 0.65, in: 'swell', out: 'fade' },             // "He stayed! He STAYED!"
  { start: C.rare, end: C.tea, mood: 'tender', energy: 0.4, in: 'fade', out: 'cut' },                    // he wasn't rare...
  { start: C.tea, end: END, mood: 'homey', energy: 0.4, in: 'fade', out: 'fade' },                       // the tea party, Biggest W ever
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.bite, 'birds', -14);
bed(C.bite, C.street, 'kitchen', -20);
bed(C.bite, C.street, 'birds', -22);
bed(C.street, C.school, 'town', -16);
bed(C.street, C.school, 'birds', -14);
bed(C.school, C.evening, 'crowd', -18);
bed(C.evening, C.luluRoom, 'room', -20);
bed(C.luluRoom, END, 'room', -22);

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(C.street, B.freeze, Math.PI / 7.5, 'hard', -12, -0.2);                  // heroWalking: AC.walk((t - C.street) * 7.5)
st(C.chase, B.stop, Math.PI / 6.5, 'hard', -10, 0.4);                      // chase(): AC.walk((t - C.chase) * 6.5)
st(B.leap + 0.55, C.hug, Math.PI / 14, 'soft', -14, 0.1);                  // Lulu runs to him: AC.run((t - leap - .55) * 14)
st(C.door, C.door + 0.45, Math.PI / 14, 'wood', -10, -0.5);                // heroDoor: AC.run((t - C.door) * 14)

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 11', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc11.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
