/**
 * Re-encode the last rendered demo video at a different bitrate, from the
 * frames and narration already on disk -- no re-rendering.
 *
 *   node scripts/media/reencode.mjs <out.mp4> [videoBitsPerSecond]
 *
 * For uploads with a size cap (a 10 MB browser upload, say): at 1.4 Mbps the
 * 44-second demo comes to about 8 MB. YouTube re-encodes whatever it gets, and
 * screen content with little motion holds up well at that rate.
 */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './capture.mjs';
import { serve } from './server.mjs';
import { defragment } from './defrag.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(HERE, 'out');
const [target, bits = '1400000'] = process.argv.slice(2);
if (!target) {
  console.error('usage: node scripts/media/reencode.mjs <out.mp4> [videoBitsPerSecond]');
  process.exit(1);
}

const timeline = JSON.parse(readFileSync(join(OUT_DIR, 'timeline.json'), 'utf8'));
const frames = readdirSync(join(OUT_DIR, 'frames')).filter((f) => f.endsWith('.jpg')).length;
const PORT = 5425;
const server = await serve(PORT);
const { browser, page } = await openBrowser(9345);
try {
  await page.viewport(1920, 1080, 1);
  await page.goto(`http://127.0.0.1:${PORT}/scripts/media/encode.html`);
  const result = await page.eval(`encode(${JSON.stringify({
    frameUrl: '/scripts/media/out/frames/%d.jpg',
    frames,
    fps: timeline.fps,
    width: 1920,
    height: 1080,
    audioUrl: '/scripts/media/out/narration.wav',
    mimeType: 'video/mp4;codecs=avc1.640028,mp4a.40.2',
    bitrate: Number(bits),
  })})`);
  const size = 4 * 1024 * 1024;
  const parts = [];
  for (let i = 0; i * size < result.bytes; i++) {
    parts.push(Buffer.from(await page.eval(`videoChunk(${i}, ${size})`), 'base64'));
  }
  const out = resolve(target);
  writeFileSync(out, Buffer.concat(parts));
  const remux = defragment(out, out);
  console.log(`${out}  ${(result.bytes / 1e6).toFixed(1)} MB, ${result.skippedFrames} late frames, ${remux.seconds.toFixed(1)} s`);
} finally {
  await browser.close();
  server.close();
}
