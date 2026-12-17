#!/usr/bin/env node
// Sound cue sheet generator for SC 02 · MEET EVERYONE: out of SC 01's white — the chair spin + freeze-frame (camera shutter,
// PLAYER 1, the hero's card), the push into the monitor + BRAINROT BASE logo slam, the dive into the game; the SPAWN portal + the
// belt (conveyor bed, nameplate pops), BUY (click, ka-ching, the creature flies onto pedestal 7), the base popping coins on
// "money / Every / second" + the CASH counter push; the rarity ladder (one card pop + hit per spoken rarity, SECRET orch hit +
// rainbow), GLOBAL STATS: 0 (cricket); the 300-day time-lapse (money counter, strobe ticks) → "Still no Secret" (sad trombone,
// rain cloud); "a catch" (record scratch), the thief sneaking (soft steps), YOINK + STOLEN! (siren), LOCK BASE (click, force-field,
// BONK), LOCKED 0:60 → fast-forward ticks → OPEN! (alarm beep), three thieves tiptoe in; the base pan (arrows, chips), the silence
// before "there's him", the CHANT (dramatic, syllable hits, orch hit) + his card; the blueprint theories (paper, pops, UNCONFIRMED
// stamps), the "+$1" coins, the DAY 1 polaroid (harp, achievement), SELL? → KEEP (clicks, heart). Kitchen: Dad's freeze card,
// UNDERSTANDING 0% (buzzer), the thought bubble (pop per item, swish arrows), the tablet ROAR, the deadpan sip (rimshot), the sepia
// 1991 stick (film projector = static, cheers, LEGENDARY card); Lulu's freeze card, AGE 6, #1 FAN, her sung syllables, the shoe-box
// bed arrows; school: Mia's card, the SNAP of her book, the banana keychain, the locker (keychains jingle, ×11, the card flip) →
// SLAM; Chase skates in (skate roll, skid) → WANTED (stamp); the open gate → chibi Chase steals a Legendary (siren, alarm, gift,
// W stamp), the silent scream, the voice call (chat pops, HA HA, L buzzers, the HUGE L), "first one!", SELL → CALL ENDED; the
// night house, the desk clock, LUCKY HOUR (harp, achievement, clovers) and "Tonight... I'm getting a Secret." (headset, shine).
// Every time comes from the voice timeline exactly like scenes/s02.js: the cut list (C) is imported from the scene module itself
// (built only from L(id).a/.b and .word()), the beats are re-derived here with the same word expressions. When the voice changes:
//   node audio/cues/gen_sc02.js && python3 audio/validate_cues.py audio/cues/sc02.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { C } = require('../../scenes/s02');
const { L } = V;

const a = Array.from({ length: 12 }, (_, i) => L('02a.' + i));
const b = Array.from({ length: 15 }, (_, i) => L('02b.' + i));
const w = (l, word, n = 0) => l.word(word, n).t0;
const w1 = (l, word, n = 0) => l.word(word, n).t1;
const T0 = V.scene('SC 02').start, END = V.scene('SC 03').start;    // == main.js RANGES for SC 02

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(t, T0)), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s02.js)
// ---- 1. "This is you." — the chair spin, the wave, FREEZE (snapshot + card)
const tSpin = w(a[0], 'you') - 0.2;
add(T0, 'whoosh', -10, 0, 'out of the white: the evening bedroom');
add(tSpin, 'whoosh', -4, 0, 'the gaming chair spins round');
add(tSpin + 0.06, 'squeak', -10, -0.1, 'chair squeak');
add(tSpin + 0.1, 'boing', -12, -0.1, 'squash + wave');
add(C.youFreeze, 'camera_flash', -2, 0, 'FREEZE: the snapshot');
add(C.youFreeze + 0.05, 'record_scratch', -10, 0, 'freeze-frame');
add(C.youFreeze + 0.1, 'ui_pop', -6, 0.1, 'PLAYER 1 banner');
add(C.youFreeze + 0.2, 'whoosh_up', -8, 0.5, 'his card flies in (YOU · COMMON)');
add(C.youFreeze + 0.45, 'sparkle', -12, 0.5, 'card sheen');
add(C.youThaw, 'whoosh', -6, 0, 'unfreeze');
// ---- 2. "And this is your favorite game..." — push into the monitor, the logo slam, the dive
add(C.monitor, 'whoosh', -8, -0.2, 'he spins back to the PC');
add(C.monitor + 0.2, 'zoom_in', -10, 0, 'push into the monitor');
add(w(a[0], 'Brainrot') - 0.05, 'impact', -4, 0, 'BRAINROT BASE logo slams (rays)');
add(w(a[0], 'Brainrot'), 'tada', -8, 0, 'title fanfare');
add(w(a[0], 'Base'), 'boing', -12, 0, 'the logo bounces');
add(C.game - 0.35, 'whoosh_long', -6, 0, 'dive through the screen');
add(C.game - 0.05, 'pixel_wipe', -10, 0, 'into the game (white)');
// ---- 3. the belt: SPAWN portal, the weirdos, nameplates
add(C.game + 0.1, 'portal_open', -10, -0.6, 'the SPAWN portal hums');
add(w(a[1], 'brings') - 0.2, 'pop', -6, -0.5, 'the umbrella-flamingo pops out of the portal');
add(w(a[1], 'brings') - 0.15, 'sparkle', -12, -0.5, 'spawn flash');
add(w(a[1], 'weirdest') - 0.1, 'ui_pop', -8, -0.4, 'OMBRELLINO FENICOTTERO plate');
add(w(a[1], 'creatures') - 0.1, 'ui_pop', -8, 0.1, 'CACTUSKO plate');
add(w(a[1], 'ever') - 0.1, 'ui_pop', -8, 0.4, 'GOMMARELLO plate');
add(w(a[1], 'ever') + 0.3, 'boing', -14, 0.4, 'the bubblegum blob bounces');
// ---- 4. "You buy them." — BUY, click, the creature flies to pedestal 7
const tBuy = w(a[1], 'buy'), tFly0 = tBuy + 0.22, tFly1 = tBuy + 0.75;
add(C.buy, 'ui_pop', -6, -0.05, 'BUY $180 button');
add(tBuy, 'click', -2, 0, 'click!');
add(tBuy + 0.03, 'ka_ching', -2, 0, 'purchase — SOLD!');
add(tFly0, 'whoosh_up', -8, 0, 'the pizza-chicken flies off the belt');
add(tFly1, 'land', -8, 0.2, 'lands on pedestal 7');
add(tFly1 + 0.02, 'coins', -8, 0.2, 'coin burst');
add(tFly1 + 0.05, 'level_up', -12, 0.2, '+1 BRAINROT!');
// ---- 5. "And they make you money. Every second." — every pedestal pops; EVERY. SECOND.; push into CASH
add(w(a[1], 'money'), 'coins', -4, 0, 'the whole base pops coins');
add(w(a[1], 'money') + 0.05, 'robux', -10, 0, 'counters bling');
add(w(a[1], 'Every') - 0.03, 'impact', -8, -0.3, 'EVERY. slams');
add(w(a[1], 'Every'), 'coins', -8, -0.2, 'coin pops');
add(w(a[1], 'second') - 0.02, 'impact', -6, 0.3, 'SECOND. slams');
add(w(a[1], 'second'), 'coin', -6, 0.3, 'coin pops');
for (let i = 1; i < 4; i++) add(C.money + i, 'coin', -14, -0.3, 'the CASH counter ticks +$45,361');
add(a[1].b - 0.05, 'zoom_in', -8, -0.5, 'push into the CASH counter');
add(a[1].b, 'money_counter', -8, -0.5, 'CASH rolls');
add(a[1].b + 0.1, 'ka_ching', -8, -0.4, '+$45,361');
// ---- 6. the rarity ladder, synced to his words
const LAD = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'SECRET'].map((x) => w(a[2], x));
add(C.ladder, 'whoosh', -6, 0, 'whip to the ladder');
add(C.ladder + 0.1, 'ui_pop', -12, -0.8, 'facecam ● LIVE');
LAD.slice(0, 5).forEach((t, i) => { add(t - 0.1, 'swish', -10, P(560 + i * 230), `${['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'][i]} tile flies in`); add(t, 'ui_pop', -6 + i, P(560 + i * 230), 'card pop'); });
add(LAD[3] + 0.05, 'shine', -10, 0.2, 'Legendary glow');
add(LAD[4] + 0.05, 'chime', -10, 0.4, 'Mythic glow');
add(LAD[5] - 0.1, 'reverse_swell', -12, 0.6, 'into SECRET');
add(LAD[5], 'orch_hit', 2, 0.6, 'SECRET — rainbow flash, shake');
add(LAD[5] + 0.05, 'magic', -8, 0.6, 'rainbow shimmer');
add(LAD[5] + 0.45, 'stamp', -6, 0.7, '0 OWNERS sticker');
// ---- 7. "Nobody has ever gotten a Secret." — GLOBAL STATS: 0
add(C.secret + 0.05, 'whoosh', -10, 0.4, 'push onto the SECRET tile');
add(C.secret + 0.45, 'ui_pop', -8, 0.4, 'GLOBAL STATS board');
add(w(a[2], 'gotten'), 'error', -10, 0.4, 'SECRETS FOUND: 0 blinks');
add(w(a[2], 'Secret', 1) + 0.3, 'cricket', -10, 0.3, 'awkward silence');
// ---- 8. "Three hundred days of playing. Still no Secret." — the time-lapse
const tL0 = a[3].a + 0.05, tL1 = w(a[3], 'playing') + 0.35, tStill = w(a[3], 'Still'), tSecD = w(a[3], 'Secret');
add(C.days, 'ui_pop', -8, -0.4, 'DAYS PLAYED plaque');
add(tL0, 'rewind', -10, 0, 'time-lapse x10000 (day/night strobe)');
for (let t = tL0; t < tL1 - 0.1; t += 0.5) add(t, 'money_counter', -12, -0.4, 'DAYS rolling 1 → 300');
for (let i = 0; i < 7; i++) add(tL0 + (i + 0.5) * (tL1 - tL0) / 8, 'metal_clank', -18, 0.5, `energy can #${i + 1} lands on the desk`);
add(tL1, 'ka_ching', -8, -0.4, 'DAY 300');
add(tStill - 0.05, 'slide_down', -8, 0, 'he deflates');
add(tSecD - 0.05, 'ui_pop', -10, -0.4, 'SECRETS: 0 chip');
add(tStill + 0.3, 'sad_trombone', -8, 0, 'still no Secret');
add(tStill + 0.3, 'thunder', -22, 0, 'the tiny rain cloud');
// ---- 9. "But there's a catch. Other players can steal your brainrots." — the thief
const tC = w(a[4], 'catch'), tG = w(a[4], 'steal'), tB = w(a[4], 'brainrots');
add(tC - 0.02, 'record_scratch', -2, 0, 'the game freezes: A CATCH!');
add(tC + 0.05, 'dramatic', -8, 0, '"A CATCH!"');
add(w(a[4], 'Other') + 0.3, 'step_soft', -16, 0.6, 'the thief tiptoes in');
add(tG, 'whoosh_up', -6, -0.1, 'YOINK! — the penguin over his head');
add(tG + 0.02, 'slide_up', -8, -0.1, 'YOINK!');
add(tG + 0.1, 'shock', -14, 0.3, 'your avatar: shock');
add(tB - 0.1, 'siren', -6, 0, 'STOLEN! banner + alarm');
add(tB, 'orch_hit', -6, 0, 'STOLEN! slams');
add(tG + 0.3, 'whoosh', -10, 0.7, 'the thief runs off');
// ---- 10. "So you lock your base. For sixty seconds. Then it opens again."
const tLk = w(a[4], 'lock'), tB0 = tLk + 0.32, tSix = w(a[4], 'sixty'), tFF0 = w(a[4], 'Then') - 0.3, tOpen = w(a[4], 'opens');
add(tLk - 0.15, 'whoosh', -14, 0.6, 'the cursor flies to LOCK BASE');
add(tLk, 'click', -2, 0.8, 'LOCK BASE');
add(tLk + 0.03, 'forcefield', -2, 0, 'the pink force-field dome');
add(tLk - 0.2, 'step', -16, -0.7, 'the next thief sprints in');
add(tB0, 'bonk', 0, -0.6, 'BONK! off the dome');
add(tB0 + 0.05, 'boing', -6, -0.6, 'flung away');
add(tB0 + 0.15, 'fall_whistle', -12, -0.7, 'spinning away');
add(tSix - 0.25, 'ui_pop', -4, 0, 'LOCKED 0:60');
add(tSix + 0.3, 'countdown_tick', -10, 0, '0:60');
for (let t = tFF0; t < tOpen - 0.05; t += 0.12) add(t, 'countdown_tick', -14, 0, 'fast-forward ticks');
add(tFF0, 'rewind', -14, 0.4, '▶▶ FAST');
add(tOpen, 'alarm_beep', -2, 0, 'OPEN!');
add(tOpen + 0.03, 'glass', -6, 0, 'the dome shatters');
for (let i = 0; i < 3; i++) add(a[4].b + 0.15 + i * 0.35, 'step_soft', -12, [-0.6, 0.6, 0.4][i], `thief #${i + 1} tiptoes in`);
add(a[4].b + 0.4, 'gulp', -12, 0, 'uh-oh');
// ---- 11. the base pan: "Two Legendaries. One Mythic. And then... there's him."
add(C.base, 'whoosh', -12, 0.4, 'pan across the base');
add(w(a[5], 'Two') + 0.05, 'pop', -8, -0.1, 'arrow over pedestal 2');
add(w(a[5], 'Two') + 0.25, 'pop', -8, 0.1, 'arrow over pedestal 3');
add(w(a[5], 'Legendaries'), 'shine', -6, 0, 'LEGENDARY ×2 chip');
add(w(a[5], 'One') + 0.1, 'pop', -8, 0.4, 'arrow over the Mythic');
add(w(a[5], 'Mythic'), 'chime', -6, 0.4, 'MYTHIC chip');
add(w(a[5], 'And'), 'whoosh_long', -12, -0.3, 'slow pan to pedestal 1');
add(w(a[5], "there's") - 0.1, 'reverse_swell', -14, -0.3, 'the spotlight on pedestal 1');
// ---- 12. "Scatolino... GATTOLINO!" — the CHANT stage + his card
const l6 = a[6], tPay = w(l6, 'GATTOLINO');
add(C.chant, 'drumroll', -8, 0, 'drumroll into the chant');
add(l6.a, 'dramatic', -4, 0, 'CHANT banner: "Scatolino..."');
add(l6.a + 0.05, 'whoosh', -10, -0.3, 'the dark ribbon');
for (let i = 0; i < 3; i++) add(lerpT(tPay, w1(l6, 'GATTOLINO'), i / 4), 'punch', -10, 0, `syllable slam ${['GAT', 'TO', 'LI'][i]}`);
add(lerpT(tPay, w1(l6, 'GATTOLINO'), 0.75), 'orch_hit', 2, 0, 'NO! — the payoff detonates (shake)');
add(tPay - 0.1, 'jump_game', -8, -0.3, 'he hops on the pedestal');
add(tPay + 0.5, 'land', -10, -0.3, 'lands');
add(tPay + 0.75, 'whoosh_up', -8, 0.5, 'his card flies in');
add(tPay + 1.15, 'ui_pop', -6, 0.5, 'SCATOLINO GATTOLINO · COMMON · $1/s · ABILITY ???');
// ---- 13. "Scatolino." close-up; the theory blueprints
add(C.theory, 'zoom_in', -8, -0.2, 'smash close-up');
add(C.theory + 0.3, 'blink', -8, -0.2, 'he blinks');
add(C.theory + 0.25, 'robux', -12, 0.6, '$1/s chip');
add(C.board, 'whoosh', -6, 0, 'whip to the blueprints');
add(w(a[7], 'box') - 0.2, 'paper', -6, -0.5, 'THEORY A pops up');
add(w(a[7], 'box') - 0.1, 'pop', -8, -0.5, 'THEORY A');
add(w(a[7], 'cat', 1) - 0.25, 'paper', -6, 0.5, 'THEORY B pops up');
add(w(a[7], 'cat', 1) - 0.15, 'pop', -8, 0.5, 'THEORY B');
add(w(a[7], 'Nobody') + 0.05, 'stamp', -2, -0.5, 'UNCONFIRMED');
add(w(a[7], 'knows') - 0.05, 'stamp', -2, 0.5, 'UNCONFIRMED');
add(w(a[7], 'Nobody') + 0.2, 'squeak', -10, 0, 'Scatolino: "?"');
// ---- 14. "He makes one dollar a second." — "+$1"
add(C.dollar, 'whoosh', -10, 0, 'whip back to the stage');
add(w(a[8], 'dollar'), 'coin', -2, -0.2, '+$1 (tiny)');
add(w(a[8], 'dollar') + 0.05, 'zoom_in', -10, -0.2, 'push in on the tiny coin');
add(w(a[8], 'second'), 'coin', -2, -0.2, '+$1 again');
add(w(a[8], 'second') + 0.15, 'ui_pop', -10, 0.6, 'NEXT DOOR: $40,000/s');
// ---- 15. "He was your very first brainrot." — DAY 1 polaroid
add(C.first, 'camera_flash', -8, 0, 'the DAY 1 polaroid slides in');
add(C.first + 0.05, 'harp_up', -8, 0, 'warm memory');
add(w(a[8], 'first'), 'achievement', -8, 0.5, 'FIRST BRAINROT!');
// ---- 16. "And you never sold him." — SELL? → KEEP
add(C.never, 'ui_pop', -6, 0.4, 'SELL SCATOLINO? menu');
add(C.never + 0.2, 'tap', -14, 0.3, 'hover SELL');
add(w(a[8], 'never'), 'swish', -10, 0.5, 'the cursor slides to KEEP');
add(w(a[8], 'sold'), 'click', -4, 0.5, 'KEEP');
add(w(a[8], 'sold') + 0.35, 'heart_pop', -6, -0.2, 'a heart over Scatolino');
add(w(a[8], 'sold') + 0.4, 'ui_close', -12, 0.4, 'the menu closes');
// ---- 17. "There's Dad." — freeze card; "At all." — UNDERSTANDING 0%
add(C.dad, 'whoosh', -8, 0, 'whip to the kitchen');
add(C.dadFreeze, 'camera_flash', -2, 0, 'FREEZE: Dad');
add(C.dadFreeze + 0.1, 'ui_pop', -6, 0, 'NEW CHARACTER!');
add(C.dadFreeze + 0.2, 'whoosh_up', -8, 0.5, 'DAD · RARE · DAD JOKES');
add(C.dadThaw, 'whoosh', -8, 0, 'unfreeze');
add(w(a[9], 'all') - 0.05, 'buzzer_wrong', -8, -0.1, 'UNDERSTANDING: 0%');
// ---- 18. Dad's thought bubble: money → fake shark → fake money → more fake sharks
const l10 = a[10];
add(C.shark + 0.05, 'pop', -8, 0.4, 'the thought bubble');
add(w(l10, 'money') - 0.15, 'coin', -8, 0.1, 'money');
add(w(l10, 'shark') - 0.15, 'pop', -6, 0.5, 'a shark');
add(w(l10, 'shark') - 0.1, 'swish', -12, 0.4, 'arrow');
add(w(l10, 'fake', 1) - 0.1, 'pop', -6, 0.7, 'FAKE money');
add(w(l10, 'fake', 1) - 0.05, 'swish', -12, 0.6, 'arrow');
for (let i = 0; i < 3; i++) add(w(l10, 'more') + i * 0.12, 'pop', -8 - i, 0.3 + i * 0.1, `more sharks #${i + 1}`);
add(w(l10, 'sharks') + 0.1, 'swish', -12, 0.2, 'the loop closes');
// ---- 19–20. "It's not a shark, Dad. It's a fridge that's a dinosaur."
add(C.notShark + 0.1, 'cloth', -12, -0.1, 'he turns, holds the tablet up');
add(C.tablet, 'whoosh', -8, 0, 'into the tablet screen');
add(w(a[11], 'fridge') - 0.05, 'ui_pop', -6, 0.5, 'FRIGORIFERO REX card');
add(w(a[11], 'fridge'), 'metal_clank', -10, -0.2, 'the fridge door-jaw creaks open');
add(w(a[11], 'dinosaur') - 0.05, 'monster_roar', -6, -0.2, 'ROAR! (shake)');
// ---- 21. "Oh. That's much better." — deadpan; the sip
add(C.better, 'zoom_in', -12, -0.2, 'Dad close-up');
add(w(b[0], 'better') + 0.35, 'gulp', -10, -0.2, 'a slow sip of coffee');
add(b[0].b + 0.15, 'rimshot', -10, 0, 'ba-dum-tss');
// ---- 22. "In my day, a game was a stick. And we LOVED the stick." — sepia 1991
add(C.stick, 'vhs_clunk', -6, 0, 'film-burn into the 1991 flashback');
add(C.stick + 0.05, 'static', -22, 0, 'old film crackle');
add(w(b[1], 'stick') - 0.2, 'whoosh_up', -8, -0.1, 'mini-Dad raises the stick');
add(w(b[1], 'stick'), 'shine', -8, -0.1, 'the stick glints');
add(w(b[1], 'LOVED') - 0.05, 'crowd_cheer', -10, 0, 'the kids cheer');
add(w(b[1], 'LOVED'), 'heart_pop', -6, 0, 'hearts');
add(w(b[1], 'stick', 1) - 0.25, 'whoosh_up', -8, 0.6, 'the STICK card');
add(w(b[1], 'stick', 1), 'achievement', -6, 0.6, 'LEGENDARY STICK');
add(C.back, 'record_scratch', -6, 0, 'back to the kitchen');
add(C.back + 0.2, 'giggle', -10, 0.4, 'Lulu giggles');
// ---- 24. Lulu: freeze card, AGE 6, #1 FAN
add(C.lulu, 'whoosh', -8, -0.3, 'whip to Lulu\'s room');
add(w(b[2], 'Lulu') - 0.35, 'boing', -6, -0.4, 'she hops into the frame');
add(C.luluFreeze, 'camera_flash', -2, 0, 'FREEZE: Lulu');
add(C.luluFreeze + 0.1, 'ui_pop', -6, 0, 'NEW CHARACTER!');
add(C.luluFreeze + 0.2, 'whoosh_up', -8, 0.5, 'LULU · MYTHIC · #1 FAN');
add(C.luluThaw, 'whoosh', -8, 0, 'unfreeze');
add(w(b[2], 'Six') - 0.05, 'pop', -6, 0.3, 'AGE 6 badge');
add(w(b[2], 'Six') + 0.05, 'chime', -12, 0.3, 'the candle');
add(w(b[2], 'one') - 0.05, 'tada', -8, 0.5, '#1 FAN rosette');
add(w(b[2], 'one'), 'heart_pop', -10, -0.3, 'heart eyes');
// ---- 25. "Sca-to-li-no! Sca-to-li-NO!" — syllable bubbles
for (const [, t0, t1] of b[3].words) for (let i = 0; i < 4; i++) add(t0 + (t1 - t0) * (i / 4) * (i === 3 ? 0.92 : 1), 'chat_pop', -12 + (i === 3 ? 4 : 0), r3(-0.3 + i * 0.15), 'syllable bubble');
add(b[3].words[1][1] + 0.05, 'zoom_in', -12, -0.3, 'push in for the second round');
add(b[3].b - 0.3, 'sparkle', -8, -0.2, 'NO!! — star eyes');
// ---- 26. "She made him a little bed. Out of a box. For a box."
add(C.bed, 'music_box', -12, 0, 'the shoe-box bed');
add(w(b[4], 'Out') - 0.05, 'pop', -6, -0.5, 'BOX → arrow');
add(w(b[4], 'For') - 0.05, 'pop', -6, 0.5, 'BOX → arrow');
add(b[4].b + 0.2, 'blush', -8, 0.6, 'Lulu peeks in, heart eyes');
// ---- 27. school: Mia
add(C.school, 'whoosh', -8, 0, 'to school');
add(C.school + 0.4, 'bell', -18, 0.5, 'school bell (far)');
add(C.miaFreeze, 'camera_flash', -2, 0, 'FREEZE: Mia');
add(C.miaFreeze + 0.1, 'ui_pop', -6, 0, 'NEW CHARACTER!');
add(C.miaFreeze + 0.2, 'whoosh_up', -8, 0.5, 'MIA · EPIC · HATES BRAINROTS');
add(C.miaThaw, 'whoosh', -8, 0, 'unfreeze');
add(w(b[5], 'dumbest') - 0.05, 'swish', -10, -0.4, 'Mia rolls her eyes');
add(w(b[5], 'invented'), 'slap', -6, -0.4, 'SNAP! — the book shuts');
// ---- 28. "A banana with legs is not a personality."
add(C.banana, 'whoosh', -8, 0, 'smash to the banana-with-legs');
add(C.banana + 0.15, 'sparkle', -8, -0.2, 'BANANINI GAMBINI');
add(C.banana + 0.3, 'squeak', -14, -0.2, 'the keychain swings');
add(C.miaCU, 'zoom_in', -10, -0.3, 'Mia deadpan close-up');
add(b[6].b + 0.15, 'blink', -8, -0.3, 'her eyes slide to the locker');
// ---- 29. "She has eleven of them. She'd never admit it."
add(w(b[7], 'has') - 0.2, 'door_open', -6, 0, 'the locker creaks open');
add(w(b[7], 'has') + 0.1, 'coins', -16, 0, 'eleven keychains jingle');
add(w(b[7], 'eleven') - 0.1, 'money_counter', -12, 0.6, '×1 → ×11');
add(w(b[7], 'eleven'), 'swish', -8, -0.6, 'her card flips');
add(w(b[7], 'eleven') + 0.3, 'level_up', -10, -0.6, 'OWNS 11 — NEW!');
add(C.slam + 0.08, 'door_close', 2, 0, 'SLAM!');
add(C.slam + 0.1, 'metal_hit', -4, 0, 'locker metal');
add(w(b[7], 'admit'), 'cricket', -12, 0.4, 'she stares at us');
// ---- 30. Chase skates in → WANTED
add(C.chase, 'skate_roll', -4, 0.6, 'Chase skates in');
add(w(b[8], 'Chase') - 0.1, 'skid', -4, 0.1, 'skid stop');
add(C.chaseFreeze, 'camera_flash', -2, 0, 'FREEZE: Chase');
add(C.chaseFreeze + 0.15, 'whoosh_down', -6, 0.5, 'the WANTED poster slams');
add(C.chaseFreeze + 0.4, 'thud', -8, 0.5, 'nailed to the wall');
add(w(b[8], 'every') - 0.05, 'stamp', -2, 0.5, 'EVERY SERVER');
add(C.chaseThaw, 'whoosh', -8, 0, 'unfreeze');
// ---- 31. "If your base isn't locked... it's his."
add(C.open, 'whoosh', -8, 0, 'into the game: the open gate');
add(w(b[8], 'locked') - 0.2, 'alarm_beep', -6, 0, 'OPEN!');
add(w(b[8], 'his') - 0.6, 'step', -14, 0.6, 'chibi Chase dashes in');
add(w(b[8], 'his'), 'dramatic', -4, 0.3, "it's his. (red flash)");
// ---- 32. "Your base was open, bro. That's not stealing. That's a gift. W."
add(C.stolen, 'siren', -4, 0, 'YOUR BASE IS BEING STOLEN!');
add(C.stolen + 0.05, 'alarm', -8, 0, 'base alarm');
add(C.stolen + 0.45, 'whoosh_up', -8, 0.1, 'he grabs a Legendary (the fridge-rex) over his head');
add(C.stolen + 0.5, 'metal_clank', -12, 0.1, 'the fridge rattles');
add(w(b[9], "That's") - 0.05, 'skid', -10, 0, 'stops at the gate, turns');
add(w(b[9], 'gift') - 0.1, 'pop', -6, 0, 'a gift bow');
add(w(b[9], 'gift'), 'sparkle', -10, 0, 'gift sparkle');
add(w(b[9], 'W') - 0.05, 'impact', 2, 0.3, 'W stamp (shake)');
add(w(b[9], 'W'), 'crowd_cheer', -18, 0.3, 'the server cheers');
add(w(b[9], 'W') + 0.45, 'whoosh', -10, 0, 'Chase vanishes through the gate');
// ---- 33. the silent scream
add(C.noo + 0.1, 'shock', -6, 0, 'the hero: silent scream');
add(C.noo + 0.15, 'boom', -4, 0, 'NOOO!');
// ---- 34. the voice call
const l10b = b[10];
add(C.call - 0.05, 'pixel_wipe', -10, 0, 'into the split-screen call');
add(C.call + 0.1, 'notify', -8, 0, 'VOICE CHAT connects');
add(w(l10b, 'Scatolino') - 0.05, 'chat_pop', -6, 0.5, 'SCATOLINO GATTOLINO plate');
add(w(l10b, 'Scatolino') + 0.3, 'boing', -12, 0.8, '?');
for (let i = 0; i < 3; i++) add(w(l10b, 'One') + 0.45 + i * 0.18, 'pop', -10, r3(0.2 + i * 0.25), `HA #${i + 1}`);
add(w(l10b, 'One') + 0.45, 'kids_laugh', -12, 0.5, 'Chase laughs');
add(w(l10b, 'L') - 0.05, 'buzzer_wrong', -4, -0.3, 'L stamp');
add(w(l10b, 'L', 1) - 0.05, 'impact', 2, 0, 'the HUGE L crushes everything');
add(w(l10b, 'L', 1), 'sad_trombone', -8, 0, 'huge L');
// ---- 35. "He was my first one!"
add(C.firstOne, 'zoom_in', -6, -0.1, 'punch-in');
add(w(b[11], 'first') + 0.05, 'zoom_in', -6, -0.1, 'punch-in again');
add(w(b[11], 'first'), 'slap', -10, 0, 'he slams the desk');
// ---- 36. "Exactly. Sell him." → CALL ENDED
add(C.sell, 'whoosh', -10, 0.4, 'Chase close-up');
add(w(b[12], 'Sell'), 'ui_pop', -4, 0.6, 'SELL button');
add(b[12].b - 0.06, 'tv_off', -4, 0, 'CALL ENDED');
// ---- 37. night: the house, the desk clock, the monitor
add(C.night + 0.2, 'wind_gust', -18, 0, 'the house at night');
add(C.night + 0.6, 'dog_bark', -24, -0.6, 'a dog far away');
add(C.clock, 'beep', -10, -0.4, 'desk clock 23:41');
add(w(b[13], 'midnight'), 'ui_pop', -10, 0.3, 'MIDNIGHT = 00:00');
add(C.event, 'whoosh', -10, 0, 'push into the monitor');
add(C.event + 0.1, 'notify', -10, 0, 'LUCKY HOUR STARTS IN 19:00');
// ---- 38. "Lucky Hour. A thousand times more luck."
const tLu = w(b[13], 'Lucky'), tTh = w(b[13], 'thousand'), tLk2 = w(b[13], 'luck');
add(tLu - 0.1, 'impact', 0, 0, 'LUCKY HOUR slams');
add(tLu - 0.05, 'harp_up', -6, 0, 'magic');
add(tTh - 0.1, 'whoosh_up', -6, 0, 'LUCK ×1000 chip');
add(tTh, 'achievement', -4, 0, 'LUCK ×1000');
add(tTh + 0.2, 'sparkle', -8, 0, 'clovers rain');
add(tLk2, 'magic', -8, 0, 'rainbow burst');
// ---- 39–40. "Tonight... I'm getting a Secret." → the back of his head at the monitor
add(C.tonight, 'whoosh', -10, 0, 'cut to the hero in pajamas');
add(w(b[14], 'Tonight') + 0.1, 'equip', -6, -0.1, 'the headset goes on');
add(w(b[14], "I'm"), 'riser', -12, 0, 'push into his eyes');
add(w(b[14], 'Secret') + 0.05, 'shine', -4, -0.1, 'rainbow glint in his eyes');
add(C.end + 0.1, 'typing', -16, 0, 'he starts playing');
add(C.end + 1.2, 'countdown_tick', -18, 0, 'the clock ticks to 23:59');

function lerpT(t0, t1, u) { return t0 + (t1 - t0) * u; }

// ================================================================= MUSIC (tiles [T0, END])
const tLad5 = LAD[5], tStill2 = w(a[3], 'Still'), tAnd5 = w(a[5], 'And'), tOh = b[0].a, tThats = w(b[0], "That's");
const music = [
  { start: T0, end: C.game, mood: 'brainrot', energy: 0.55, in: 'cut', out: 'cut' },              // "This is you." — the main theme, calmer than the title
  { start: C.game, end: C.ladder, mood: 'explainer', energy: 0.55, in: 'cut', out: 'sting' },     // how the game works: belt, buy, money every second
  { start: C.ladder, end: tLad5, mood: 'brainrot', energy: 0.85, in: 'cut', out: 'sting' },       // the rattled rarity ladder
  { start: tLad5, end: C.days, mood: 'secret', energy: 0.45, in: 'swell', out: 'fade' },           // SECRET · nobody has one
  { start: C.days, end: tStill2, mood: 'montage', energy: 0.8, in: 'cut', out: 'tapestop' },      // 300 days time-lapse
  { start: tStill2, end: C.catch, mood: 'sad', energy: 0.3, in: 'cut', out: 'cut' },               // still no Secret
  { start: C.catch, end: C.base, mood: 'heist', energy: 0.6, in: 'cut', out: 'cut' },              // a catch: thieves, lock, 0:60, OPEN!
  { start: C.base, end: tAnd5, mood: 'brainrot', energy: 0.5, in: 'cut', out: 'fade' },           // the base pan
  { start: tAnd5, end: C.chant, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },               // "And then... there's him."
  { start: C.chant, end: C.theory, mood: 'brainrot', energy: 1, in: 'cut', out: 'sting' },        // the CHANT
  { start: C.theory, end: C.dollar, mood: 'playful', energy: 0.45, in: 'cut', out: 'fade' },       // box or cat? nobody knows
  { start: C.dollar, end: C.dad, mood: 'tender', energy: 0.35, in: 'fade', out: 'cut' },           // $1/s · his first · never sold
  { start: C.dad, end: tOh, mood: 'homey', energy: 0.45, in: 'cut', out: 'cut' },                  // Dad at dinner
  { start: tOh, end: tThats, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                  // "Oh."
  { start: tThats, end: C.stick, mood: 'homey', energy: 0.4, in: 'cut', out: 'cut' },              // "That's much better."
  { start: C.stick, end: C.back, mood: 'warm', energy: 0.5, in: 'cut', out: 'scratch' },           // sepia 1991: the stick
  { start: C.back, end: C.lulu, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },               // deadpan stare
  { start: C.lulu, end: C.school, mood: 'homey', energy: 0.5, in: 'cut', out: 'cut' },             // Lulu, her song, the shoe-box bed
  { start: C.school, end: C.slam, mood: 'quest', energy: 0.5, in: 'cut', out: 'cut' },             // school: Mia, the banana, the locker
  { start: C.slam, end: C.chase, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },              // SLAM — she'd never admit it
  { start: C.chase, end: C.stolen, mood: 'heist', energy: 0.7, in: 'cut', out: 'cut' },            // Chase: WANTED, the open gate
  { start: C.stolen, end: C.noo, mood: 'chaos', energy: 0.85, in: 'cut', out: 'sting' },           // YOUR BASE IS BEING STOLEN! · W
  { start: C.noo, end: C.call, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                // the silent scream
  { start: C.call, end: C.night, mood: 'cold', energy: 0.45, in: 'cut', out: 'tapestop' },         // the call: L, HUGE L, sell him
  { start: C.night, end: C.lucky, mood: 'mystery', energy: 0.35, in: 'fade', out: 'cut' },         // tonight, at midnight...
  { start: C.lucky, end: C.tonight, mood: 'install', energy: 0.85, in: 'swell', out: 'cut' },      // LUCKY HOUR · LUCK ×1000
  { start: C.tonight, end: END, mood: 'install', energy: 0.5, in: 'cut', out: 'fade' },            // "Tonight... I'm getting a Secret." → SC 03
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (x0, x1, name, g) => { if (x1 > x0) amb.push({ start: r3(Math.max(x0, T0)), end: r3(Math.min(x1, END)), name, gain_db: g }); };
bed(T0, C.game, 'room', -22);                 // the evening bedroom
bed(C.game, C.ladder, 'conveyor', -20);       // the game's belt
bed(C.days, C.catch, 'room', -22);
bed(C.catch, C.chant, 'conveyor', -24);
bed(C.dad, C.stick, 'kitchen', -18);
bed(C.stick, C.back, 'birds', -16);           // 1991 backyard
bed(C.back, C.lulu, 'kitchen', -18);
bed(C.lulu, C.school, 'room', -24);
bed(C.school, C.open, 'crowd', -16);          // the hallway
bed(C.open, C.noo, 'conveyor', -24);
bed(C.noo, C.night, 'room', -22);
bed(C.night, C.clock, 'night', -14);
bed(C.clock, END, 'room', -24);
bed(C.clock, END, 'night', -20);

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (x0, x1, iv, surface, g, pan) => { if (x1 > x0) steps.push({ start: r3(Math.max(x0, T0)), end: r3(Math.min(x1, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(w(a[4], 'Other') - 0.1, tG, Math.PI / 9, 'soft', -18, 0.4);             // shCatch: chibi thief sneaking, run: t * 9
st(tG + 0.15, a[4].b - 0.35, Math.PI / 15, 'hard', -14, 0.6);              // the thief runs off, run: t * 15
st(tLk - 0.3, tB0, Math.PI / 15, 'hard', -14, -0.6);                       // shLock: the second thief sprints in
st(C.school, C.mia, Math.PI / 8, 'hard', -16, -0.3);                       // shSchool: kids walking, AC.walk((t + i) * 8)
st(C.miaThaw, C.banana, Math.PI / 9, 'hard', -14, 0.4);                    // drawMia: the dancing kids, AC.walk(t * 9)
st(w(b[8], 'his') - 0.6, w(b[8], 'his'), Math.PI / 15, 'hard', -14, 0.6);  // shOpen: chibi Chase dashes in
st(C.stolen + 0.1, w(b[9], "That's") - 0.05, Math.PI / 15, 'hard', -12, 0.2); // shStolen: run: t * 15

sfx.sort((x, y) => x[0] - y[0]);
const out = { scene: 'SC 02', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc02.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
