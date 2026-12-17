#!/usr/bin/env node
// Sound cue sheet generator for SC 07 · THE TRADE: the spotlight CLICK, Chase's skid onto the stool, the Mythic card SLAP (+ aura),
// the nameplate over Scatolino, the smash-zoom on "SCATOLINO?", ONE tiny coin (+$1), the TRADE window slamming in, the W/L needle,
// the whole cafeteria chanting W! W! W! (cheers, chat pops, a stamp per W, the crowd's verdict), the room going quiet for Mia's
// "It's an L." (one red bubble), the Mythic panel raining coins + the counter rolling, the single plink of "+$1", the slow reach to
// ACCEPT (heartbeat), the press, READY, TRADE ACCEPTED — silence; Chase scoops Scatolino and walks off (steps); the card paying
// $40,000 a second to nobody; home: rain on Lulu's window, the card pulled out, her stomp, the box hugged, her door SLAM, true
// silence; the rental snail (slime, tag, clock, EXPIRED stamp), the hero running out, the L stamp, the giant L falling (whistle,
// BOOM, sad trombone), the memory polaroid (music box), the lonely dusk (wind, crickets).
// Every time comes from the voice timeline exactly like scenes/s07.js: the cut list (CUT) and the beats (BEATS) are imported from
// the scene module itself (built only from L(id).a/.b and .word()). When the voice changes:
//   node audio/cues/gen_sc07.js && python3 audio/validate_cues.py audio/cues/sc07.json
'use strict';

const fs = require('fs');
const path = require('path');
const V = require('../../scenes/vo');
const { CUT: C, BEATS: B } = require('../../scenes/s07');
const { L } = V;

const l = (i) => L('07.' + i);
const T0 = V.scene('SC 07').start, END = V.scene('SC 08').start;    // == main.js RANGES for SC 07

const r3 = (x) => Math.round(x * 1000) / 1000;
const clamp = (x, a, c) => Math.max(a, Math.min(c, x));
const P = (sx) => r3(clamp(((sx - 960) / 960) * 0.7, -1, 1));     // pan from screen x
const sfx = [];
const add = (t, name, g, pan, note) => { if (t >= T0 - 0.3 && t < END) sfx.push([r3(Math.max(t, T0 - 0.3)), name, g, r3(pan), note]); };

// ================================================================= SFX, shot by shot (same order as scenes/s07.js)
// ---- 1. "Trade offer." — CLICK: the spotlight; Chase skids onto the stool
add(B.tSpot, 'toggle', 0, 0, 'CLICK — the spotlight snaps on');
add(B.tSpot + 0.02, 'shine', -12, 0, 'warm light cone');
add(B.tSit + 0.1, 'skid', -4, P(1500), 'SKRRT — Chase slides onto the stool');
add(B.tSit + 0.4, 'thud', -12, P(1300), 'lands on the stool');
// ---- 2. "My Mythic... for your Scatolino." — the card SLAPS down; pointer + nameplate
add(B.tSlap - 0.25, 'whoosh_down', -8, P(1100), 'the card comes down');
add(B.tSlap, 'slap', 2, P(1100), 'SLAP! — the Mythic card hits the table');
add(B.tSlap + 0.02, 'impact', -6, P(1100), 'tray jump + shake');
add(B.tSlap + 0.1, 'shine', -6, P(1100), 'mythic aura');
add(B.tScaW - 0.05, 'pop', -8, P(700), 'jelly pointer over Scatolino');
add(B.tScaW, 'ui_pop', -6, P(700), 'SCATOLINO GATTOLINO · COMMON · $1/s');
add(B.tScaW + 0.3, 'squeak', -14, P(700), 'Scatolino, confused');
// ---- 3. "For SCATOLINO?" — smash-zoom
add(B.tSCAT - 0.05, 'shock', -4, 0, 'the hero recoils');
add(B.tSCAT + 0.1, 'zoom_in', -6, 0, 'smash-zoom + zoom lines');
// ---- 4. "He makes one dollar a second!" — ONE tiny coin
add(B.tDollar - 0.1, 'boing', -14, 0, 'Scatolino hops');
add(B.tDollar, 'coin', -6, P(1000), '+$1 (one tiny coin)');
add(B.tSecond, 'ui_pop', -12, 0, '$1/s chip');
add(B.tSecond + 0.2, 'blush', -14, 0, 'Scatolino, proud');
// ---- 5. "Exactly."
add(B.tExactly, 'cloth', -12, 0, 'Chase leans back, palms up');
// ---- 6. "W or L?" — the TRADE window; the needle swings
add(B.tW - 0.15, 'whoosh', -6, 0, 'the TRADE window flies in');
add(B.tW + 0.05, 'ui_pop', -2, 0, 'TRADE window slams over the table');
add(B.tL, 'slide_down', -10, 0, 'needle swings to L');
add(B.tL + 0.35, 'slide_up', -10, 0, 'needle swings back to W');
add(B.tL + 0.1, 'cloth', -14, 0, 'the cafeteria starts to stand');
// ---- 7. "W! W! W!" — the whole room chants
[B.tW1, B.tW2, B.tW3].forEach((t, i) => {
  add(t - 0.03, 'stamp', -2, P([960, 1450, 520][i]), `giant green W #${i + 1}`);
  add(t, 'crowd_cheer', i === 2 ? 0 : -4, 0, `W! #${i + 1}`);
});
add(B.tW1 - 0.05, 'orch_hit', -4, 0, 'the room erupts');
for (let i = 0; i < 12; i++) add(B.tW1 - 0.2 + i * 0.22, 'chat_pop', -16 - (i % 3) * 2, r3(((i * 37) % 13) / 13 * 1.2 - 0.6), 'W bubble pops up');
// ---- 8. the crowd's verdict
add(C.verdict, 'whoosh', -10, 0, 'whip to the trade window');
add(C.verdict + 0.05, 'stamp', 2, 0, 'the crowd\'s verdict: a giant W');
add(C.verdict + 0.1, 'applause', -6, 0, 'applause');
// ---- 9. "It's an L. Trust me." — quiet; one red L
add(C.mia, 'reverse_swell', -10, 0, 'the room goes quiet around Mia');
add(B.tMiaL, 'chat_pop', -4, P(600), 'one red "L" bubble');
add(B.tMiaL + 0.05, 'buzzer_wrong', -14, P(600), 'L');
add(B.tTrust - 0.1, 'cloth', -14, P(500), 'Mia pushes up her glasses');
// ---- 10. "Forty thousand dollars a second." — the Mythic pays out
add(B.tForty, 'ka_ching', -2, P(1300), '$40,000/s');
add(B.tForty + 0.05, 'coins', -4, P(1300), 'coin fountain from the Mythic panel');
add(B.tForty + 0.1, 'money_counter', -6, P(1250), 'the cash counter rolls');
add(B.tForty + 1.2, 'coins', -8, P(1400), 'coin rain');
// ---- 11. "For a box." — one plink
add(B.tBox, 'coin', -14, 0, '+$1 (tiny plink)');
add(B.tBox + 0.3, 'chick_peep', -16, 0, 'Scatolino looks up at you');
// ---- 12. "It was the easiest decision of your life." → "...Deal." — the reach, the press
for (let i = 0; i < 3; i++) add(B.tEasiest - 0.2 + i * 0.85, 'heartbeat', -10 + i * 2, 0, 'the finger drifts to ACCEPT');
add(B.tPress, 'click', 0, P(850), 'ACCEPT pressed');
add(B.tPress + 0.36, 'confirm', -4, 0, 'READY ticks on both offers');
add(B.tPress + 0.96, 'achievement', -8, 0, 'TRADE ACCEPTED! ribbon (then silence)');
// ---- 13. Chase scoops Scatolino
add(B.tScoop - 0.4, 'cloth', -12, P(1300), 'Chase stands');
add(B.tScoop - 0.15, 'whoosh_up', -12, P(1100), 'scoops Scatolino off the table');
add(B.tScoop, 'squeak', -12, P(1200), 'Scatolino, startled');
// ---- 14. "Sca... to... li... no..." — the walk away
add(B.tSca[3] + 0.6, 'harp_down', -12, 0, 'the tiny box looks back (hold)');
// ---- 15. alone with the card
for (let i = 0; i < 2; i++) add(C.alone + 0.1 + i * 0.5, 'coin', -18, P(1300), 'the card pays out — nobody looks');
// ---- 16–21. home
add(C.where, 'whoosh', -16, 0, 'cut home');
add(B.tMythic9 - 0.2, 'paper', -10, P(500), 'he pulls out the Mythic card');
add(B.tMythic9, 'shine', -10, P(500), 'mythic glint');
add(B.tMYTHIC + 0.1, 'thud', -6, 0, 'Lulu stomps');
add(C.mine + 0.05, 'cloth', -12, 0, 'she grabs the empty shoe box and hugs it');
// ---- 22. her door SLAMS — silence
add(B.tSlamDoor - 0.1, 'whoosh', -10, P(1100), 'the door swings');
add(B.tSlamDoor, 'door_close', 4, P(1100), 'SLAM');
add(B.tSlamDoor + 0.02, 'impact', -6, 0, 'the frame rattles');
// ---- 23. "And the Mythic? It was a rental. One hour."
add(C.rental + 0.2, 'bubbles', -16, P(1200), 'slime squelch: the snail glides out');
add(B.tMythicQ + 0.1, 'boing', -16, P(1300), 'eye stalks pop up');
add(B.tRental - 0.2, 'ui_pop', -6, P(1200), 'RENTAL · 1 HOUR tag swings in');
for (let i = 0; i < 4; i++) add(B.tRental + 0.2 + i * 0.4, 'countdown_tick', -14, P(1200), 'the hour drains');
add(B.tHour - 0.05, 'stamp', 0, P(1200), 'EXPIRED!');
add(B.tHour, 'buzzer_wrong', -8, P(1200), 'expired buzzer');
// ---- 24. it slides away down the street; the hero runs out
add(C.away, 'bubbles', -14, P(1300), 'slime trail squelch');
add(C.away + 0.1, 'whoosh', -12, P(1400), 'the snail glides off');
// ---- 25–26. "That's an L. That's a HUGE L."
add(B.tL1 - 0.05, 'stamp', -2, P(1440), 'red L stamp');
add(B.tL1, 'buzzer_wrong', -8, P(1440), 'L');
add(B.tHUGE - 0.3, 'fall_whistle', -2, P(1300), 'a GIANT L falls from the sky');
add(B.tHUGE + 0.12, 'boom', 4, P(1300), 'BOOM — it lands on the lawn');
add(B.tHUGE + 0.15, 'rock_drop', -6, P(1300), 'debris');
add(B.tL2 + 0.15, 'sad_trombone', -4, 0, 'HUGE L');
// ---- 27. the memory polaroid
add(B.tSister - 0.15, 'music_box', -8, P(1450), 'memory: Lulu + Scatolino at the tea party');
add(B.tSister - 0.1, 'camera_flash', -16, P(1450), 'polaroid pops');
// ---- 28. alone at dusk
add(B.tSnail, 'wind_gust', -16, 0, 'dusk wind');
add(B.tKeep + 0.5, 'cricket', -18, 0, 'crickets (fade toward midnight)');

// ================================================================= MUSIC (tiles [T0, END])
const music = [
  { start: T0, end: C.wl, mood: 'mystery', energy: 0.4, in: 'cut', out: 'cut' },                  // spotlight drama: the offer
  { start: C.wl, end: C.mia, mood: 'tarantella', energy: 0.9, in: 'cut', out: 'scratch' },         // W or L? W! W! W!
  { start: C.mia, end: C.forty, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },               // "It's an L. Trust me."
  { start: C.forty, end: B.tDeal, mood: 'rich', energy: 0.6, in: 'swell', out: 'tapestop' },       // forty thousand a second
  { start: B.tDeal, end: C.goodbye, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },           // "...Deal."
  { start: C.goodbye, end: C.where, mood: 'tender', energy: 0.3, in: 'fade', out: 'fade' },        // Sca... to... li... no...
  { start: C.where, end: B.tSlamDoor, mood: 'sad', energy: 0.3, in: 'fade', out: 'cut' },          // the empty bed; OURS
  { start: B.tSlamDoor, end: C.rental, mood: 'silence', energy: 0, in: 'cut', out: 'cut' },        // the slam — true silence
  { start: C.rental, end: C.sister, mood: 'playful', energy: 0.45, in: 'fade', out: 'sting' },     // the rental + the HUGE L
  { start: C.sister, end: END, mood: 'sad', energy: 0.3, in: 'fade', out: 'fade' },                // alone at dusk
].map((s) => ({ ...s, start: r3(s.start), end: r3(s.end) }));

// ================================================================= AMBIENCE
const amb = [];
const bed = (a, b, name, g) => { if (b > a) amb.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), name, gain_db: g }); };
bed(T0, C.mia, 'crowd', -16);             // the cafeteria
bed(C.mia, C.forty, 'crowd', -30);        // everyone holds their breath
bed(C.forty, C.where, 'crowd', -24);
bed(C.where, C.slam, 'rain', -20);        // rain on Lulu's window
bed(C.where, C.slam, 'room', -24);
bed(C.slam, C.rental, 'room', -28);
bed(C.rental, END, 'town', -24);          // the street at dusk
bed(C.keep, END, 'wind', -24);

// ================================================================= FOOTSTEPS (cycles from the scene code: steps every π/K s)
const steps = [];
const st = (a, b, iv, surface, g, pan) => { if (b > a) steps.push({ start: r3(Math.max(a, T0)), end: r3(Math.min(b, END)), interval: r3(iv), surface, gain_db: g, pan: r3(pan) }); };
st(C.goodbye, C.alone, Math.PI / 5.5, 'hard', -14, 0.3);     // shGoodbye: Chase AC.walk((t - CUT.goodbye) * 5.5)
st(C.away, C.L1, Math.PI / 11, 'hard', -12, -0.4);           // shAway: the hero AC.run(u * 11)

sfx.sort((a, b) => a[0] - b[0]);
const out = { scene: 'SC 07', start: r3(T0), end: r3(END), music, ambience: amb, footsteps: steps, sfx };
const file = path.join(__dirname, 'sc07.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('wrote', file, '—', sfx.length, 'sfx,', music.length, 'music segments,', amb.length, 'ambience beds,', steps.length, 'footstep runs');
