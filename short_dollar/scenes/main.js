// VERTICAL Short (1080x1920) "$1 a Second vs $1,000,000 a Second… for 60 Seconds": one scene module (s01), captions + frame finish.
// Usage: node scenes/main.js out.mp4 [fps=60] [from=0] [to=end]
'use strict';

const path = require('path');
const C = require('./common');
const V = require('./vo');
const ST = require('../rig/style');
const { renderVideo } = require('../tools/render');

// scene modules register by id; missing ones show a placeholder card so the whole timeline always renders
const MODS = { 'SC 01': 's01' };
const ORDER = Object.keys(MODS);
const RANGES = ORDER.map((id, i) => ({ id, a: i === 0 ? 0 : V.TL.scenes[id].start, b: i + 1 < ORDER.length ? V.TL.scenes[ORDER[i + 1]].start : V.DURATION }));
const loaded = {};
function mod(id) {
  if (!(id in loaded)) {
    try { loaded[id] = require('./' + MODS[id]); } catch (e) {
      if (e.code !== 'MODULE_NOT_FOUND' || !String(e.message).includes(MODS[id])) throw e;
      loaded[id] = null;
    }
  }
  return loaded[id];
}

function placeholder(id, t) {
  return `<rect x="0" y="0" width="1080" height="1920" fill="#2A1640"/>` +
    `<text x="540" y="940" font-family="Lilita One" font-size="90" fill="#FFD21F" text-anchor="middle">${id}</text>` +
    `<text x="540" y="1020" font-family="Fredoka" font-weight="600" font-size="40" fill="#FFFFFF" text-anchor="middle">${t.toFixed(2)}s</text>`;
}

const optDefs = (m) => { try { return require(m).DEFS || ''; } catch (e) { if (e.code === 'MODULE_NOT_FOUND') return ''; throw e; } };
const STATIC_DEFS = ST.DEFS + ST.FRAME_DEFS + (require('./env').DEFS || '') + ['./sets_house', './sets_town', './brkit', './respawn', './gameui', '../rig/extras', '../rig/brainrots'].map(optDefs).join('') + ORDER.map((id) => (mod(id) && mod(id).DEFS) || '').join('');

function frame(t) {
  const r = RANGES.find((x) => t >= x.a && t < x.b) || RANGES[RANGES.length - 1];
  const m = mod(r.id);
  let o = m ? m.scene(t) : placeholder(r.id, t);
  const look = m && m.look ? m.look(t) : {};
  // the shared grade + vignette are authored for 1920x1080: stretch them over the vertical frame
  o += `<g transform="scale(0.5625 1.77778)">${ST.finish(t, look)}</g>`;
  // captions: the shared renderer centres them at x 960 — shift to the vertical centre (x 540), slightly smaller
  if (!(m && m.noCaptions && m.noCaptions(t))) {
    const cy = m && m.captionY ? m.captionY(t) : 1240;
    o += `<g transform="translate(540 ${cy}) scale(0.86) translate(-960 ${-cy})">${C.captionAt(V.TRACK.caps, t, cy)}</g>`;
  }
  if (m && m.overlay) o += m.overlay(t);
  return o;
}

if (require.main === module) {
  const out = process.argv[2] || path.join(__dirname, '..', 'out', 'short_full.mp4');
  const fps = Number(process.argv[3] || 60);
  const from = Number(process.argv[4] || 0), to = Number(process.argv[5] || V.DURATION);
  renderVideo(frame, { w: 1080, h: 1920, fps, duration: to - from, start: from, out, crf: 19, staticDefs: STATIC_DEFS })
    .catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { frame, RANGES, STATIC_DEFS };
