#!/usr/bin/env node
// Sound cue sheet generator for SC 09 · THE WAY HOME: the blinking night town (the sock flaps past, coins rain), Chase's
// garage base (his game clicking), the tiny box in the cage — cardboard folding flat, slipping through the bars, the "pop" as
// he unfolds, zip-hop-hop past the gaming thief, pancaking under the sash; "Wait." (record scratch, the music stops), the
// empty cage "?", the POV through the window, Chase's soft change; then the JOURNEY march: the river of gold on the pancake
// penguin ($25/s pops vs his one coin on "money"), the fridge-rex's stomps (a giant foot slams down on "rare"), the sock's
// dive whooshing over him ("strong"), the brave little silhouette in the rain (a harp on "home"), the raindrop splat,
// lightning over the coiled dragon (snoring), the porch. At home: Dad's "Okay, team!" + the OPERATION banner slams, the
// shovels, the avalanche sliding back; the window sash + flashlight click + storm wind, Chase's landing, the PRO tag
// sparkle; the tossed shovel; Lulu's steps + her spade twinkle; five shovels... a tiny knock (music out, freeze); the porch:
// knock-knock, the door opens; the reunion (soft tender), the hug hearts, the card flying in, flipping ??? -> FITS ANYWHERE
// (achievement); thunder, the dragon wakes (growl, rumble), the meatball eye blinks at the window.
// Every time comes from the voice timeline exactly like scenes/s09.js: the cut list + beats are times(V) from the scene module
// (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc09.js && python3 audio/validate_cues.py audio/cues/sc09.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { C, B, START: T0, END } = require('../../scenes/s09').times(V);    // == main.js RANGES for SC 09

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(t), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s09.js)
// ---- 1. "Across town," — the night town: the sock flaps past, coins rain, the snail's bulb flickers
add(T0, 'whoosh_long', -8, 0, 'cut across town (from the buried bedroom)');
add(T0 + 0.3, 'slide_up', -12, -0.5, 'the sock flaps across the moon');
add(T0 + 0.6, 'electric', -16, 0.5, "the snail's bulb flickering on the power plant");
add(T0 + 0.9, 'coins', -16, 0.2, 'coins raining over the town');
// ---- 2. Chase's garage: his game clicking
add(C.garage, 'whoosh', -10, 0.3, 'whip into Chase\'s base');
add(C.garage + 0.2, 'typing', -18, 0.5, 'Chase gaming at his desk (back to the room)');
add(C.garage + 0.8, 'coin', -18, -0.1, 'a caged brainrot pops a coin');
// ---- 3. the cage close-up: "somebody very small"
add(C.cage, 'whoosh', -14, 0, 'cut into the cage');
add(B.small + 0.1, 'blink', -12, 0, 'the tiny box blinks up at the moon');
// ---- 4. "decided to go home." — fold flat, slip between the bars, pop out
add(B.decide, 'squeak', -12, 0, 'a determined little nod');
add(B.fold, 'paper', -4, 0, 'cardboard folding FLAT (accordion)');
add(B.through, 'swish', -8, 0, 'sliding between the bars');
add(B.out, 'pop', -4, 0, 'pops out in front of the cage and unfolds');
add(B.out + 0.3, 'squeak', -12, 0, 'shakes himself like a cat');
// ---- 5. the escape past the gaming thief
add(C.escape, 'whoosh', -12, 0.2, 'cut wide');
add(B.hop1, 'jump_game', -10, 0.3, 'hop up onto the desk');
add(B.hop2, 'jump_game', -10, 0.4, 'hop onto the window sill');
add(B.sash, 'paper', -8, 0.5, 'pancakes himself under the window sash');
add(B.gone - 0.1, 'wind_gust', -18, 0.5, 'the night air through the gap');
// ---- 6. "Wait." — Chase stops, turns round
add(B.wait - 0.05, 'record_scratch', -6, 0.3, '"Wait." — the game stops');
add(B.turn, 'cloth', -10, 0.3, 'Chase turns round');
// ---- 7. "Where's the box?" — the empty spot, the "?" pops, pan to the open window
add(B.box, 'ui_pop', -10, 0, 'a "?" pops over the empty spot');
add(C.empty + 0.5, 'whoosh_long', -18, 0.3, 'pan along the tiny cardboard prints to the window');
// ---- 8. POV through the window
add(C.pov + 0.3, 'thud', -18, 0.6, 'the fridge-rex stomping far away');
add(C.pov + 0.6, 'slide_up', -20, 0.4, 'the sock far away');
// ---- 9. "He's going home." — the soft change
add(B.soft - 0.1, 'harp_up', -16, 0.3, "Chase's smirk softens");
// ---- 10. the river of gold on the penguin's back
add(C.river, 'whoosh', -10, -0.4, 'cut to the journey');
add(C.river + 0.05, 'splash', -8, -0.3, 'the penguin slides into the river of coins');
for (let k = 0; k < 3; k++) { const t = C.river - 0.3 + 0.8 * (k + 1); add(t, 'coin', -12, -0.1 + 0.15 * k, "the penguin's $25/s coin pop"); }
add(B.money - 0.45, 'ui_pop', -14, 0.1, 'his tiny $1/s chip');
add(B.money, 'coin', -6, 0.1, 'ONE coin, on "money"');
add(C.river + 0.9, 'splash', -14, 0.2, 'coin splashes');
// ---- 11. "He wasn't rare." — the LEGENDARY fridge-rex stomps; the foot slams down
add(C.fridge, 'whoosh', -12, 0, 'cut');
for (let k = Math.ceil((C.fridge * 0.9 - 0.25) / 0.5); ; k++) { const t = (0.25 + 0.5 * k) / 0.9; if (t >= C.sock) break; if (t > C.fridge) add(t, 'thud', -6, 0.5, 'fridge-rex footstep'); }
add(C.fridge + 0.15, 'ui_pop', -10, 0.6, 'LEGENDARY chip');
add(B.rare, 'boom', -2, 0.1, 'a giant foot slams down right next to him');
add(B.rare + 0.02, 'coins', -8, 0.1, 'coins splash up');
add(B.rare + 0.05, 'squeak', -10, -0.1, 'he flinches');
add(B.rare + 0.08, 'ui_pop', -12, -0.1, 'COMMON chip');
// ---- 12. "He wasn't strong." — the sock dives over him
add(C.sock, 'whoosh', -12, 0, 'cut');
add(B.strong - 0.45, 'whoosh_down', -4, 0.6, 'the sock dives in');
add(B.strong - 0.2, 'squeak', -10, 0, 'he ducks FLAT');
add(B.strong + 0.05, 'whoosh', -6, -0.5, 'the bat wing whooshes over him');
add(B.strong + 0.4, 'boing', -10, 0, 'pops back up');
// ---- 13. "But he knew the way home." — the brave silhouette, the house wrapped in the dragon
add(C.brave, 'whoosh', -14, -0.2, 'cut');
add(B.home - 0.1, 'harp_up', -8, 0.2, 'he stops and looks up at his house, the window glows');
add(C.brave + 0.5, 'snore', -16, 0.2, 'the coiled dragon snoring');
// ---- 14. the raindrop
add(C.rain, 'whoosh', -14, -0.2, 'cut');
add(B.drop, 'splat', -4, 0, 'a fat raindrop on his head — squish');
add(B.drop + 0.35, 'squeak', -10, 0, 'he shakes it off');
// ---- 15. the porch at last
add(B.bolt, 'thunder', -4, 0, 'lightning over the coiled dragon');
add(C.team - 0.3, 'thud', -18, 0, 'he sits down on the mat, exhausted');
// ---- 16. "Okay, team!"
add(C.team, 'whoosh', -10, 0.3, 'whip into the bedroom');
add(B.team - 0.2, 'cloth', -8, -0.5, 'Dad raises his shovel like a flag');
// ---- 17. "Operation: Dig To The Computer!"
add(B.op.op - 0.1, 'orch_hit', -2, 0, 'OPERATION banner slams in');
add(B.op.dig, 'punch', -8, -0.3, '"DIG"');
add(B.op.to, 'punch', -10, 0, '"TO THE"');
add(B.op.comp, 'punch', -6, 0.3, '"COMPUTER!"');
add(B.op.comp + 0.35, 'coins', -8, 0, 'the shovels bite in');
// ---- 18. the dig... and the avalanche back
for (let k = 0; k < 4; k++) add(C.slide + 0.1 + k * 0.38, 'coins', -12, -0.4 + 0.25 * k, 'shovelfuls flying');
add(B.avalanche - 0.15, 'rumble', -6, 0, 'the mountain shifts');
add(B.avalanche, 'coins', 0, 0, 'AVALANCHE — it slides right back over their feet');
add(B.avalanche + 0.1, 'money_counter', -10, 0, 'coins pouring');
add(B.avalanche + 0.6, 'sad_trombone', -12, 0, "Dad's deadpan");
// ---- 19. "Need help getting into a base?" — the window, the flashlight
add(B.win, 'stone', -10, 0.7, 'the window sash slides up');
add(B.win + 0.1, 'wind_gust', -10, 0.7, 'storm air');
add(C.chase + 0.08, 'click', -6, 0.6, 'flashlight on');
add(B.rise - 0.2, 'cloth', -12, 0.5, 'Chase rises onto the sill');
// ---- 20. "...a professional."
add(B.hopDown + 0.38, 'land', -6, 0.5, 'he hops down from the sill');
add(B.hopDown + 0.4, 'coins', -12, 0.5, 'coins puff');
add(B.pro - 0.05, 'ui_pop', -8, 0.4, 'PRO THIEF tag');
add(B.pro, 'shine', -8, 0.4, 'sparkle');
// ---- 21. "...Get in here."
add(C.getIn, 'whoosh', -12, -0.3, 'cut');
add(B.toss, 'whoosh', -8, 0.4, 'a spare shovel tossed to Chase');
add(B.toss + 0.55, 'metal_clank', -10, 0.7, 'caught (off-screen)');
// ---- 22-23. Lulu
add(C.lulu, 'whoosh', -12, -0.5, 'whip to the doorway');
add(B.town - 0.05, 'sparkle', -6, -0.3, 'the toy spade raised: "For the town."');
// ---- 24. five shovels... the knock
for (let k = 0; k < 3; k++) add(C.teamDig + 0.1 + k * 0.38, 'coins', -12, -0.2 + 0.2 * k, 'everybody digging');
add(B.knock1, 'door_knock', -8, -0.6, 'a tiny knock-knock from downstairs');
add(B.knock1 + 0.1, 'gulp', -14, 0, 'everybody freezes');
// ---- 25. the porch: knock-knock, the door opens
add(C.mat, 'whoosh', -16, 0, 'cut to the porch');
add(B.knock2, 'door_knock', -4, 0, 'knock-knock (tiny paw)');
add(B.door, 'door_open', -6, 0, 'the door opens, warm light spills out');
add(B.door + 0.4, 'step_wood', -14, -0.1, 'slippers in the doorway');
// ---- 26-27. the reunion + the hug
add(B.kneel - 0.1, 'cloth', -14, -0.1, 'the hero kneels');
add(B.traded, 'heartbeat', -14, 0, '"...traded you."');
add(C.hug + 0.3, 'heart_pop', -8, 0, 'Lulu hugs him: hearts');
add(C.hug + 0.6, 'blush', -12, 0, 'his love face');
// ---- 28. the card: ABILITY ??? -> FITS ANYWHERE
add(B.cardIn, 'ui_pop', -4, 0.4, 'his card flies up');
add(B.cardIn + 0.05, 'swish', -10, 0.4, '');
add(B.ask, 'chime', -10, 0.4, '"ability?" — the ??? row');
add(B.flip, 'swish', -6, 0.4, 'the ability row flips over');
add(B.anywhere - 0.05, 'achievement', -2, 0.4, 'FITS ANYWHERE · NEW!');
add(B.anywhere + 0.1, 'sparkle', -8, 0.4, 'sparkles');
// ---- 29. the house: the dragon wakes
add(C.house, 'thunder', -4, 0, 'lightning — the house in the storm');
add(C.house + 0.2, 'monster_growl', -8, 0.2, 'the dragon wakes, eyes glowing');
add(C.house + 0.3, 'rumble', -8, 0, 'the house creaks');
// ---- 30. the meatball eye at the window
add(C.eye, 'monster_growl', -4, 0.7, 'a giant meatball eye fills the window');
add(C.eye + 0.1, 'gulp', -12, -0.2, 'everybody freezes');
add(B.blink, 'blink', -2, 0.7, 'the eye BLINKS (comedic)');
add(C.eye + 0.4, 'slide_down', -12, -0.1, 'the noodle tail slides in through the roof hole');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: C.slip, mood: 'tender', energy: 0.35, in: 'fade', out: 'cut' },         // across town, the tiny box in the cage
  { start: C.slip, end: C.wait, mood: 'heist', energy: 0.5, in: 'cut', out: 'scratch' },    // fold flat, slip out, zip past the thief
  { start: C.wait, end: C.river, mood: 'mystery', energy: 0.3, in: 'fade', out: 'cut' },    // "Wait." · the empty cage · "He's going home."
  { start: C.river, end: C.team, mood: 'journey', energy: 0.75, in: 'swell', out: 'fade' }, // the walk home: river, rex, sock, rain, porch
  { start: C.team, end: C.chase, mood: 'playful', energy: 0.6, in: 'cut', out: 'sting' },   // Operation: Dig To The Computer! (avalanche)
  { start: C.chase, end: C.getIn, mood: 'heist', energy: 0.45, in: 'cut', out: 'cut' },     // the thief climbs in: "a professional."
  { start: C.getIn, end: C.teamDig, mood: 'homey', energy: 0.45, in: 'fade', out: 'cut' },  // "Get in here." · Lulu: "For the town."
  { start: C.teamDig, end: B.knock1, mood: 'playful', energy: 0.6, in: 'cut', out: 'cut' }, // five shovels
  { start: B.knock1, end: B.door, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },       // the knock — everybody freezes
  { start: B.door, end: C.card, mood: 'tender', energy: 0.4, in: 'fade', out: 'cut' },       // the reunion, "That's his ability."
  { start: C.card, end: C.house, mood: 'wonder', energy: 0.5, in: 'swell', out: 'sting' },   // FITS ANYWHERE
  { start: C.house, end: END, mood: 'secret', energy: 0.7, in: 'swell', out: 'cut' },        // the dragon wakes — the eye at the window
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.garage, 'night', -14);
bed(T0, C.garage, 'wind', -20);
bed(C.garage, C.river, 'room', -20);           // Chase's garage
bed(C.pov, C.soft, 'night', -20);              // through the window
bed(C.river, C.team, 'rain', -14);             // the walk home in the rain
bed(C.river, C.team, 'night', -20);
bed(C.team, B.knock1, 'room', -18);            // the buried bedroom
bed(C.team, B.knock1, 'wind', -24);            // the storm through the roof hole
bed(B.knock1, C.house, 'rain', -18);           // the porch
bed(C.house, C.eye, 'rain', -14);
bed(C.house, END, 'wind', -16);
bed(C.eye, END, 'room', -18);

// ================================================================= FOOTSTEPS (Scatolino walk: 2.3 Hz cycle, diagonal pairs -> a step every 1 / 4.6 s; tiny)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(C.escape, B.hop1, 1 / 4.6, 'hard', -20, 0.1);                 // the zip across the garage floor
st(C.fridge, B.rare - 0.05, 1 / 4.6, 'hard', -20, -0.3);          // walking on the coin ground
st(B.rare + 0.32, C.sock, 1 / 4.6, 'hard', -18, 0.2);             // scurrying under the fridge
st(C.sock, B.strong - 0.25, 1 / 4.6, 'hard', -20, -0.1);
st(C.brave, B.home - 0.15, 1 / 4.6, 'soft', -18, -0.2);            // the wet pavement
st(C.rain, B.drop - 0.05, 1 / 4.6, 'soft', -16, 0);
st(B.drop + 0.6, C.arrive, 1 / 4.6, 'soft', -16, 0);
st(C.lulu + 0.15, C.lulu + 1.1, Math.PI / 12, 'wood', -12, -0.6); // Lulu: walkFront(t * 12) -> a step every π/12 s

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 09', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc09.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
