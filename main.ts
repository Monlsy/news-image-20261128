// News-image entry: the picture lives in this repo as entry.png, and this
// program (Node 22, standard library only) copies it to the output folder
// the grader reads. It runs offline and writes the same bytes every time.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The picture is a 1024x1024 PNG, well under the 1 MiB gate cap. This program
// checks the size and dimensions itself and reports them on stderr, so a
// local run shows any problem before the entry is submitted.

import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SRC = new URL('./entry.png', import.meta.url);
const DEST = join(OUT_DIR, 'entry.png');

if (!existsSync(SRC)) {
  console.error('entry.png is missing from the repository');
  process.exit(1);
}

copyFileSync(SRC, DEST);

const bytes = statSync(DEST).size;
const dims = pngSize(readFileSync(DEST));
console.error(`copied entry.png (${bytes} bytes, ${dims.width}x${dims.height}) to ${DEST}`);
if (bytes > 1048576) console.error('WARNING: entry.png is over the 1 MiB gate cap');
if (dims.width > 1024 || dims.height > 1024) console.error('WARNING: entry.png is over the 1024x1024 gate cap');

// The copy must be byte-identical to the source: read both back and compare,
// so a failed or partial write is caught here instead of at the gate.
const srcBytes = readFileSync(SRC);
const dstBytes = readFileSync(DEST);
if (!srcBytes.equals(dstBytes)) {
  console.error('ERROR: the copied entry.png does not match the source');
  process.exit(1);
}
console.error('verified: output matches the source byte for byte');

/** Width and height from a PNG's IHDR chunk, read from its first bytes. */
function pngSize(head: Buffer): { width: number; height: number } {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length < 24 || !magic.every((v, i) => head[i] === v)) {
    return { width: 0, height: 0 };
  }
  const u32 = (at: number): number =>
    ((head[at]! << 24) | (head[at + 1]! << 16) | (head[at + 2]! << 8) | head[at + 3]!) >>> 0;
  return { width: u32(16), height: u32(20) };
}
