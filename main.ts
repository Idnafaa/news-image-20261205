// news-image-20261205 entrypoint (Node 22, standard library only).
//
// The entry is the rendered front page, entry.png, sitting next to this
// file. Running the program copies it to the output directory the grader
// provides. Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Before copying, the program reads the PNG header itself and refuses to
// claim success when the picture breaks the gate limits (over 1 MiB, over
// 1024x1024, or not a PNG at all); a bad picture is still copied, but the
// failure is printed so a local run shows it before anything is submitted.

import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const here = new URL('.', import.meta.url);
const source = new URL('./entry.png', here);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

const problems = checkPicture(source);
if (problems.length > 0) {
  for (const p of problems) console.error(p);
  process.exitCode = 1;
}
copyFileSync(source, target);
console.log(`copied entry.png to ${target}`);

// Read the PNG's IHDR (width and height live at fixed offsets) and its file
// size, and list every gate limit the picture breaks. Returns [] when it is
// a PNG within the 1 MiB / 1024x1024 limits.
function checkPicture(file: URL): string[] {
  const bad: string[] = [];
  if (!existsSync(file)) return ['entry.png is missing next to main.ts'];
  const bytes = statSync(file).size;
  if (bytes > 1048576) bad.push(`picture cap: entry.png is ${bytes} bytes (max 1048576)`);
  const head = readFileSync(file).subarray(0, 32);
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!pngSig.every((v, i) => head[i] === v)) {
    bad.push('picture: entry.png does not start with a PNG signature');
    return bad;
  }
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    bad.push(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
  return bad;
}
