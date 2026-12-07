// Takes the screenshots from the real game in headless Chrome: opens each #shot=<name> from
// shots.json at 1280x800, waits for the staged frame and saves a JPEG under 256 KiB into
// screenshots/. Fails if the page throws.
//   node tools/shoot.mjs [path-to-chrome]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openBrowser, root, wait } from './cdp.mjs';

const MAX_BYTES = 256 * 1024;
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const b = await openBrowser({ chrome: process.argv[2] });
try {
  mkdirSync(join(root, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    await b.send('Page.navigate', { url: b.url(`?${shot.name}${shot.hash}`) });
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) {
      await wait(100);
      ready = (await b.evaluate('document.title').catch(() => null)) === 'ready';
    }
    if (!ready) throw new Error(`${shot.name}: the game never staged the shot`);
    await wait(300);
    let quality = 90;
    let bytes;
    for (;;) {
      const { data } = await b.send('Page.captureScreenshot', { format: 'jpeg', quality });
      bytes = Buffer.from(data, 'base64');
      if (bytes.length <= MAX_BYTES || quality <= 40) break;
      quality -= 5;
    }
    writeFileSync(join(root, 'screenshots', shot.name), bytes);
    console.log(`${shot.name}: ${bytes.length} bytes at quality ${quality}`);
  }
  if (b.errors.length) throw new Error(`page errors:\n${b.errors.join('\n')}`);
} finally {
  await b.close();
}
