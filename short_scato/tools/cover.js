// Clean cover frames (no captions): node tools/cover.js out_prefix t1 t2 ...  -> out_prefix_<t>.png (1080x1920)
'use strict';
const S = require('../rig/svg');
const { openRenderer } = require('./render');
const fs = require('fs');
(async () => {
  const pre = process.argv[2];
  const M = require('../scenes/main');
  const s01 = require('../scenes/s01');
  s01.noCaptions = () => true;
  const r = await openRenderer(1080, 1920, { staticDefs: M.STATIC_DEFS });
  for (const t of process.argv.slice(3).map(Number)) {
    S.resetIds();
    fs.writeFileSync(`${pre}_${t.toFixed(2)}.png`, await r.render(M.frame(t)));
  }
  await r.close();
})().catch((e) => { console.error(e); process.exit(1); });
