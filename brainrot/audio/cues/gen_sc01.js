#!/usr/bin/env node
// Sound cue sheet generator for SC 01 · COLD OPEN: the dark street (glowing eyes, coin clinks under invisible hops, the lamp
// flicker) → every lamp blazes (the reveal) → the jogger, the bat-wing shadow, the sock's dive, the wings, the stink cloud,
// CHANT "Calzino... VOLANTE!" + card → the ice-cream van, the fridge rising, the eyebrow, the stomps, the ROAR, three gulps,
// CHANT "Frigorifero... REX!" + card + the burp → the pancake penguin's syrup slide, the pop-up, the wave, the cricket, the
// SPLAT on the lens → the snail on the wires: the bite, CLICK, the street goes dark → the shop TV, the news, the bubble POP →
// four rarity panels slam in, "makes money" (every creature bursts coins), "Every. Second." (coin rain, ankle-deep, the cash
// counter) → the moon and the dragon's silhouette → the roof, Scatolino peeks out of the hood, "my fault" → record-scratch
// FREEZE → VHS rewind → the title slam → whoosh into SC 02.
// Every time comes from the voice timeline exactly like scenes/s01.js: the cut list (CUT) and the beats (BEATS) are imported
// from the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc01.js && python3 audio/validate_cues.py audio/cues/sc01.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s01');
const { L } = V;

const l = (i) => L('01.' + i);
const T0 = 0, END = V.scene('SC 02').start;                         // == main.js RANGES for SC 01

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));       // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(T0, t)), name, g, r3(pan), note]); };
// a creature's coin rhythm (one 'coin' per pop, capped)
const rhythm = (t0, t1, period, g, pan, note, max = 6) => { let n = 0; for (let t = t0; t < t1 && n < max; t += period, n++) add(t, 'coin', g, pan, note); };

// ================================================================= SFX, shot by shot (same order as scenes/s01.js)
// ---- 1. the dark street: glowing eyes, invisible hops clink the coins, the lamps flicker → every lamp blazes
add(T0 + 0.05, 'wind_gust', -16, 0, 'night street, dark');
B.hops.forEach((t, i) => add(t, 'coin', -6 - (i % 2) * 2, P(960 + 1.1 * (B.hopX(i) - 2000)), `invisible hop #${i + 1}: coins clink`));
add(0.95, 'blink', -14, -0.3, 'eyes blinking in the dark');
add(1.75, 'blink', -14, 0.4, 'eyes blinking in the dark');
add(B.flick0, 'electric', -10, 0, 'the lamps flicker on: the street is full of them');
add(B.flick1, 'toggle', -12, 0, '...and off again');
add(C.reveal - 0.05, 'toggle', -2, 0, 'CLUNK: every lamp blazes');
add(C.reveal, 'impact', 2, 0, 'the reveal: the street packed with brainrots');
add(C.reveal + 0.05, 'boing', -10, 0.1, 'the cactus freezes mid-hop ("!")');
add(C.reveal + 0.12, 'whoosh_long', -8, 0, 'fast pull-back');
add(C.reveal + 0.55, 'whoosh', -2, 0.6, 'the sock whooshes past the lens');
add(C.reveal + 0.5, 'coins', -12, 0, 'coins popping out of everything');
add(C.reveal + 0.75, 'chicken', -14, -0.5, 'a pizza-chicken clucks');
// ---- 2. the jogger; the bat-wing shadow; "A flying sock." — the dive
add(C.jog, 'whoosh', -10, -0.3, 'whip to the jogger');
add(B.shadow, 'whoosh_down', -10, 0.5, 'a bat-wing shadow sweeps over the road');
add(B.epic, 'ui_pop', -6, 0, 'EPIC badge');
add(B.dive0, 'whoosh_down', -2, 0.6, 'the sock dive-bombs');
add(B.dive1 - 0.1, 'zoom_in', -6, 0.1, 'punch-in as it reaches him');
add(B.duck, 'squeak', -6, 0, 'the jogger ducks (yelp)');
// ---- 3. "With wings." — close-up, slow-mo flaps
add(C.wings, 'swish', -8, 0, 'cut: the wings close-up');
add(B.wingsW, 'sparkle', -6, 0, 'twinkles on the wing tips');
add(B.wingsW + 0.2, 'swish', -12, -0.2, 'slow-mo flap');
add(B.wingsW + 0.9, 'swish', -12, 0.2, 'slow-mo flap');
rhythm(C.wings + 0.15, C.smell, 0.5, -12, 0, '$300/s coin pop', 3);
// ---- 4. "And a smell." — the stink cloud
add(B.smell - 0.05, 'poof', -2, -0.1, 'green stink cloud engulfs the jogger');
add(B.smell + 0.1, 'slide_down', -10, -0.1, 'the jogger gags');
add(B.smell + 0.3, 'whoosh', -8, -0.6, 'he bolts off screen holding his nose');
// ---- 5. CHANT "Calzino... VOLANTE!" — the loop-de-loop + the EPIC card
add(C.chant1, 'whoosh_long', -6, -0.3, 'the sock loops the loop');
add(l(2).a, 'dramatic', -4, 0, 'CHANT banner: "Calzino..."');
add(B.volante, 'orch_hit', 2, 0, 'VOLANTE! payoff detonation');
add(B.volante + 0.2, 'ui_pop', -4, 0.55, 'the EPIC card flies in');
rhythm(B.volante + 0.1, C.van - 0.2, 0.5, -12, -0.4, '$300/s coin pop over the sock', 4);
add(C.van - 0.35, 'whoosh', -12, 0.6, 'card out');
// ---- 6. the van; the fridge rises behind it; snap-zoom on "fridge"
add(C.van, 'whoosh', -8, 0.3, 'whip to the ice-cream van');
add(C.van + 0.05, 'music_box', -10, -0.2, 'the van\'s jingle');
add(B.rise0, 'rumble', -10, 0.3, 'something big rises behind the van');
add(B.legend, 'ui_pop', -6, 0, 'LEGENDARY badge');
add(B.snap, 'zoom_in', -4, 0, 'snap-zoom on the fridge face');
add(B.fridge + 0.1, 'blink', -8, 0, 'eyebrow (the handle) goes up');
add(B.fridge + 0.55, 'blink', -8, 0, '...and up again');
// ---- 7. "That is also a T-rex." — stomps, the ROAR, three gulps of ice cream
[B.walk0 + 0.25, B.walk0 + 0.62, B.walk1 - 0.05].forEach((t, i) => add(t, 'thud', -4, 0.2, `fridge-rex stomp #${i + 1}`));
add(B.roar, 'monster_roar', -4, 0.2, 'ROAR!');
add(B.roar + 0.02, 'boom', -6, 0, 'roar shake');
for (let j = 0; j < 3; j++) {
  add(B.eat0 + j * B.eatDur + 0.1, 'whoosh', -14, 0, `ice cream #${j + 1} flies out of the serving window`);
  add(B.eat0 + (j + 0.85) * B.eatDur, 'chomp', -4, 0.2, `gulp #${j + 1}`);
  add(B.eat0 + (j + 0.95) * B.eatDur, 'coin', -6, 0.3, '+$2,500');
}
add(B.eat0 + 3 * B.eatDur - 0.05, 'gulp', -6, 0.2, 'the van is SOLD OUT');
// ---- 8. CHANT "Frigorifero... REX!" — low hero angle, the card, the burp
add(C.chant2, 'whoosh', -8, -0.3, 'cut: low hero angle');
add(l(4).a, 'dramatic', -2, 0, 'CHANT banner: "Frigorifero..."');
add(B.rex, 'orch_hit', 3, 0, 'REX! payoff');
add(B.rex + 0.02, 'monster_roar', -6, -0.3, 'it roars with the banner');
add(B.rex + 0.3, 'ui_pop', -4, 0.55, 'the LEGENDARY card');
rhythm(B.rex + 0.3, B.burp, 0.6, -12, -0.4, '$2,500/s coin pop', 3);
add(B.burp + 0.1, 'boing', -2, -0.5, 'BURP!');
add(B.burp + 0.15, 'poof', -8, -0.5, 'burp cloud + the ice-cream stick spins out');
add(B.burp + 0.35, 'ka_ching', -6, -0.3, '+$2,500');
// ---- 9. the pancake penguin: the syrup slide, the pop-up, the wave
add(C.slide, 'slip', -6, 0.3, 'it belly-slides on syrup');
add(C.slide + 0.1, 'splat', -12, 0.3, 'syrup');
add(B.rare, 'ui_pop', -6, 0, 'RARE badge');
add(B.cakes - 0.1, 'zoom_in', -8, 0, 'push-in on the pancake stack');
add(B.stand + 0.05, 'boing', -4, 0, 'it pops up onto its feet');
add(B.penguin, 'chick_peep', -8, 0, 'the proud wave');
add(B.penguin + 0.1, 'ui_pop', -6, -0.1, 'PANCAKINI PINGUINO nameplate');
rhythm(B.penguin + 0.3, C.nobody, 0.6, -12, 0.1, '$25/s coin pop', 2);
// ---- 10. "Nobody asked for this." — the SPLAT on the lens
add(C.nobody + 0.05, 'cricket', -10, -0.2, 'deadpan: the lonely penguin waving');
add(B.drop, 'slip', -6, 0, 'it drops on its belly');
add(B.drop + 0.08, 'whoosh_up', -4, 0, '...and slides straight at the camera');
add(B.splat, 'splat', 2, 0, 'SPLAT on the lens');
add(B.splat + 0.02, 'bonk', -4, 0, 'face on the glass');
add(B.splat + 0.2, 'slide_down', -8, 0, 'it slides down the lens');
// ---- 11. the Mythic on the wires → the whole street goes dark
add(C.wires, 'whoosh', -10, 0, 'tilt up the power line');
add(C.wires + 0.3, 'electric', -16, -0.2, 'the bulb hums');
add(B.mythic, 'shine', -4, 0, 'the bulb flares on "Mythic"');
add(B.mythic + 0.05, 'ui_pop', -6, 0, 'LAMPADINA LUMACONA nameplate + MYTHIC badge');
add(B.bite, 'chomp', -6, -0.1, 'it bites the wire');
add(B.bite + 0.05, 'shock', -6, -0.1, 'sparks');
add(B.off, 'toggle', 0, 0, 'CLICK.');
add(B.off + 0.02, 'powerdown', -4, 0, 'the whole street powers down');
[0.25, 0.5, 0.8].forEach((d, i) => add(B.off + d, 'toggle', -14, -0.5 + i * 0.5, 'lamps going out down the street'));
add(B.back, 'toggle', -8, -0.3, 'the snail\'s bulb comes back on: the only light');
// ---- 12. the shop TV in the dark → the news → the bubble POP
add(C.tv, 'static', -16, 0.3, 'the shop-window TV glowing in the dark');
add(B.breaking - 0.2, 'tv_on', -10, 0, 'BREAKING NEWS graphics');
add(B.breaking, 'notify', -8, 0, 'news sting');
add(C.news - 0.15, 'whoosh', -10, 0, 'push into the TV');
add(B.overrun, 'alarm_beep', -14, -0.3, 'the town map flashes red');
add(B.by + 0.05, 'paper', -8, -0.2, 'the anchor shuffles his papers');
add(C.anchor, 'zoom_in', -10, 0, 'anchor close-up');
add(B.these - 0.35, 'boing', -6, 0.5, 'a bubblegum blob hops onto his shoulder');
add(B.these + 0.1, 'squeak', -10, 0.3, 'it lands');
add(B.are + 0.25, 'pop', -2, 0.5, 'its bubble POPS');
// ---- 13. "every single one of them" — four rarity panels slam in
B.panels.forEach((t, i) => { add(t - 0.06, 'stamp', -4, -0.6 + i * 0.4, `panel ${i + 1} slams in`); add(t + 0.2, 'coin', -10, -0.6 + i * 0.4, 'its counter pops a coin'); });
add(B.panels[3] + 0.3, 'coins', -12, 0, 'all four pop coins');
// ---- 14. "makes money." — every creature bursts coins
add(C.money, 'whoosh', -8, 0, 'whip to the street');
add(B.money, 'ka_ching', 2, 0, 'MONEY — every creature bursts');
add(B.money + 0.02, 'coins', -2, 0, 'coin bursts everywhere');
add(B.money + 0.3, 'money_counter', -8, 0, 'numbers rolling');
// ---- 15. "Every. Second." — the coin rain, ankle-deep, the cash counter
add(C.second, 'coins', 0, 0, 'EVERY. — the coin rain pours');
add(B.every2, 'punch', -6, -0.4, 'EVERY. burst');
add(B.second, 'impact', 0, 0, 'SECOND. — ankle-deep coins');
add(B.second + 0.02, 'ka_ching', -2, 0, 'the cash counter slams in');
add(B.second + 0.1, 'money_counter', -8, 0, 'counter rolling');
add(B.second + 1.1, 'money_counter', -10, 0, 'counter rolling');
add(B.second + 0.4, 'coins', -6, 0, 'jingling');
// ---- 16. the moon: the dragon's silhouette crosses it
add(C.sky, 'whoosh_long', -10, 0, 'tilt up to the moon');
add(C.sky + 0.2, 'wind_gust', -10, 0.2, 'wind high up');
add(B.there + 0.3, 'monster_growl', -12, -0.4, 'something long and noodly glides in');
add(B.rarest, 'shine', -6, 0, 'meatball eyes glint · SECRET ??? badge');
add(B.all + 0.2, 'rumble', -6, 0, 'a deep rumble');
// ---- 17. the roof: the hero + Scatolino in the hood
add(C.roof, 'wind_gust', -12, 0, 'cut: the roof');
add(B.peek + 0.1, 'squeak', -10, 0, 'Scatolino peeks out of the hood');
add(B.okay - 0.05, 'cloth', -14, 0, 'his shoulders sag');
add(C.close, 'zoom_in', -10, 0, 'front close-up');
add(B.techn, 'blink', -12, 0.3, 'Scatolino blinks at the camera');
add(B.my - 0.05, 'whoosh_long', -8, 0, 'pull back to the whole chaos');
add(B.fault + 0.2, 'whoosh', -4, -0.6, 'the sock buzzes past the lens');
add(B.my + 0.1, 'coins', -8, 0.4, 'coins burst from the streets');
// ---- 18. FREEZE → REWIND → TITLE
add(C.freeze, 'record_scratch', 0, 0, 'FREEZE');
add(C.rewind - 0.05, 'vhs_clunk', -4, 0, 'REWIND');
add(C.rewind, 'rewind', 0, 0, 'the whole cold open rewinds');
add(C.title - 0.45, 'reverse_swell', -6, 0, 'pulled back into the screen');
add(C.title, 'impact', 3, 0, 'TITLE slam');
add(C.title + 0.02, 'orch_hit', 0, 0, 'WHAT IF YOUR BRAINROTS…');
add(C.title + 0.42, 'whoosh', -6, 0, 'CAME TO LIFE? sash');
add(C.title + 0.45, 'coins', -4, 0, 'coins burst behind the title');
add(C.title + 0.5, 'sparkle', -8, 0, 'twinkles');
add(END - 0.15, 'whoosh', -8, 0.3, 'white whip into SC 02');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: C.reveal, mood: 'mystery', energy: 0.35, in: 'fade', out: 'cut' },          // the dark street, eyes, clinks
  { start: C.reveal, end: B.off, mood: 'tarantella', energy: 0.8, in: 'cut', out: 'tapestop' },   // the town overrun: sock, rex, penguin, snail
  { start: B.off, end: C.tv, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },                  // CLICK. — the dark street
  { start: C.tv, end: C.every, mood: 'news', energy: 0.45, in: 'cut', out: 'cut' },                 // the shop TV, the anchor
  { start: C.every, end: C.sky, mood: 'rich', energy: 0.85, in: 'cut', out: 'sting' },              // every one of them makes money
  { start: C.sky, end: C.roof, mood: 'secret', energy: 0.55, in: 'swell', out: 'fade' },            // the dragon over the moon
  { start: C.roof, end: C.freeze, mood: 'brainrot', energy: 0.35, in: 'fade', out: 'scratch' },     // the roof: "technically... my fault"
  { start: C.freeze, end: C.title, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },             // freeze + VHS rewind (sfx only)
  { start: C.title, end: END, mood: 'brainrot', energy: 1, in: 'cut', out: 'cut' },                  // TITLE
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.tv + 1.0, 'night', -12);          // the night street (crickets)
bed(C.news, C.every, 'room', -24);          // the news studio
bed(C.money, C.sky, 'night', -16);          // back on the street
bed(C.sky, C.freeze, 'wind', -16);          // the sky + the roof

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(C.jog, C.wings, Math.PI / B.runSpeed, 'hard', -10, -0.05);                       // jogger: run((t - CUT.jog) * 15)
st(C.smell, B.smell + 0.3, Math.PI / B.runSpeed, 'hard', -10, -0.05);
st(B.smell + 0.3, C.chant1, Math.PI / (B.runSpeed * 1.35), 'hard', -12, -0.5);     // ...bolting off (×1.35)
st(C.second, C.sky, Math.PI / 12, 'soft', -10, 0);                                   // wading through the coins: run((t - CUT.second) * 12)

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 01', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc01.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
