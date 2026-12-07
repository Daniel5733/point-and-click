// Checks an output directory the way the gate's rows read it: game_files, references,
// screenshots and dossier_matches. Run main.ts first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts && node tools/gate-check.mjs out
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { buildDossier, sourceImports } from '../vendor/makefun-game.ts';

const out = process.argv[2] ?? 'out';
const rows = [];
const row = (name, ok, detail) => rows.push({ name, ok, detail });

// ---- game_files
const files = [];
let entries = 0;
let bytes = 0;
let links = 0;
let longPaths = 0;
(function walk(rel) {
  for (const e of readdirSync(join(out, 'game', rel), { withFileTypes: true })) {
    const p = rel ? `${rel}/${e.name}` : e.name;
    entries++;
    if (Buffer.byteLength(p) > 1000) longPaths++;
    const st = lstatSync(join(out, 'game', p));
    if (st.isSymbolicLink()) links++;
    else if (st.isDirectory()) walk(p);
    else {
      files.push(p);
      bytes += st.size;
    }
  }
})('');
const indexBytes = lstatSync(join(out, 'game', 'index.html')).size;
row('game_files', entries <= 993 && bytes <= 48 * 1024 * 1024 && !links && !longPaths && indexBytes <= 1024 * 1024,
  `${entries} entries, ${bytes} bytes, index.html ${indexBytes} bytes, ${links} links`);

// ---- references: index.html's scripts and links, then every reachable module's imports.
const html = readFileSync(join(out, 'game', 'index.html'), 'utf8');
const refs = [...html.matchAll(/<(?:script|link|img|source|audio|video|iframe)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const bad = [];
const reachable = new Set();
const queue = [];
for (const r of refs) {
  if (r.startsWith('data:')) continue;
  const p = posix.normalize(r.replace(/^\.\//, ''));
  if (!files.includes(p)) bad.push(`index.html -> ${r}`);
  else if (p.endsWith('.js')) queue.push(p);
}
while (queue.length) {
  const p = queue.shift();
  if (reachable.has(p)) continue;
  reachable.add(p);
  const src = readFileSync(join(out, 'game', p), 'utf8');
  for (const spec of sourceImports(src)) {
    if (spec.startsWith('data:')) continue;
    const target = posix.normalize(posix.join(posix.dirname(p), spec));
    if (!spec.startsWith('.') || target.startsWith('..') || !files.includes(target)) bad.push(`${p} -> ${spec}`);
    else queue.push(target);
  }
  if (/\bhttps?:\/\//.test(src) || /['"`]\/\/[a-z]/i.test(src)) bad.push(`${p} names a network URL`);
}
row('references', bad.length === 0, bad.length ? bad.join('; ') : `${reachable.size} modules reachable, all inside game/`);

// ---- screenshots
function size(buf) {
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}
const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
const shotProblems = [];
for (const n of shots) {
  const buf = readFileSync(join(out, 'screenshots', n));
  const wh = size(buf);
  if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(n)) shotProblems.push(`${n}: bad name`);
  if (buf.length > 262144) shotProblems.push(`${n}: ${buf.length} bytes`);
  if (!wh) shotProblems.push(`${n}: not a PNG or JPEG`);
  else if (Math.max(...wh) > 1280 || Math.min(...wh) < 480) shotProblems.push(`${n}: ${wh.join('x')}`);
}
row('screenshots', shots.length >= 3 && shots.length <= 4 && !shotProblems.length,
  shotProblems.length ? shotProblems.join('; ') : `${shots.length} images: ${shots.map((n) => `${n} ${size(readFileSync(join(out, 'screenshots', n))).join('x')}`).join(', ')}`);

// ---- dossier_matches
const written = readFileSync(join(out, 'dossier.json'));
const rebuilt = Buffer.from(buildDossier(out, {
  text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000,
}));
row('dossier_matches', written.equals(rebuilt) && written.length <= 1.5 * 1024 * 1024, `${written.length} bytes, ${written.equals(rebuilt) ? 'identical to a fresh build' : 'DIFFERS from a fresh build'}`);

for (const r of rows) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name.padEnd(16)} ${r.detail}`);
if (rows.some((r) => !r.ok)) process.exitCode = 1;
