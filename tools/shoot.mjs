// Takes the screenshots from the real game in headless Chrome: serves game/, opens each
// #shot=<name> from shots.json at 1280x800, waits for the staged frame and saves a JPEG under
// 256 KiB into screenshots/. Node 22+ standard library only (fetch and WebSocket are built in).
//   node tools/shoot.mjs [path-to-chrome]
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const PORT = 8099;
const DEBUG = 9333;
const MAX_BYTES = 256 * 1024;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(PORT)], { stdio: 'ignore' });
const profile = join(tmpdir(), `gullmere-shoot-${process.pid}`);
const browser = spawn(chrome, [
  '--headless=new', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`,
  '--window-size=1280,800', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-extensions',
  'about:blank',
], { stdio: 'ignore' });

try {
  let pages = null;
  for (let i = 0; i < 50 && !pages; i++) {
    await wait(200);
    pages = await fetch(`http://127.0.0.1:${DEBUG}/json/list`).then((r) => r.json()).catch(() => null);
  }
  const page = pages.find((p) => p.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    waiting.set(n, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  mkdirSync(join(root, 'screenshots'), { recursive: true });
  for (const shot of shots) {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?${shot.name}${shot.hash}` });
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) {
      await wait(100);
      const r = await send('Runtime.evaluate', { expression: 'document.title' }).catch(() => null);
      ready = r?.result?.value === 'ready';
    }
    if (!ready) throw new Error(`${shot.name}: the game never staged the shot`);
    await wait(300);
    let quality = 90;
    let bytes;
    for (;;) {
      const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality });
      bytes = Buffer.from(data, 'base64');
      if (bytes.length <= MAX_BYTES || quality <= 40) break;
      quality -= 5;
    }
    writeFileSync(join(root, 'screenshots', shot.name), bytes);
    console.log(`${shot.name}: ${bytes.length} bytes at quality ${quality}`);
  }
  ws.close();
} finally {
  browser.kill();
  server.kill();
  await wait(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    // Chrome may still hold the profile for a moment; the temp dir is cleaned later.
  }
}
