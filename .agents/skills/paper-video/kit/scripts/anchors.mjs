// timeline.anchors (phrases the speaker says) → timeline.marks (seconds). Run after voice.py and after editing anchors,
// then run scripts/sync.mjs. Picture (C.bt('mark')) and sound (sfx "at": "mark") then share one clock: the voice.
//   "anchors": { "hook": "context", "flow_in": { "say": "first we map", "after": 4, "edge": "end", "shift": -0.1 } }
//   say    phrase from docs/transcript.md (case, Arabic diacritics and punctuation are ignored)
//   after  only match at or after this second (for phrases that repeat)
//   edge   "start" (default) or "end" of the phrase · shift: seconds added after matching
import fs from 'node:fs';

const TL = JSON.parse(fs.readFileSync('timeline.json', 'utf8'));
const W = fs.existsSync('audio/words.json') ? JSON.parse(fs.readFileSync('audio/words.json', 'utf8')) : [];
const norm = (s) => s.toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]+/gu, '');
const NW = W.map((w) => norm(w.w));
const marks = { ...(TL.marks || {}) };
let bad = 0;
for (const [name, def] of Object.entries(TL.anchors || {})) {
  const d = typeof def === 'string' ? { say: def } : def;
  const q = d.say.split(/\s+/).map(norm).filter(Boolean);
  let hit = -1;
  for (let i = 0; i < NW.length && hit < 0; i++) {
    if (W[i].s < (d.after || 0)) continue;
    if (q.every((w, j) => NW[i + j] === w)) hit = i;
  }
  if (hit < 0) { console.error(`anchor "${name}": "${d.say}" not found after ${d.after || 0}s`); bad++; continue; }
  const t = (d.edge === 'end' ? W[hit + q.length - 1].e : W[hit].s) + (d.shift || 0);
  marks[name] = +t.toFixed(3);
}
TL.marks = marks;
fs.writeFileSync('timeline.json', JSON.stringify(TL, null, 2));
console.log(`anchors: ${Object.keys(TL.anchors || {}).length - bad} resolved${bad ? `, ${bad} MISSING (fix the phrase)` : ''} → timeline.marks`);
if (bad) process.exit(1);
