// A tiny headless-Chrome driver over the DevTools protocol, with Node's built-in fetch and
// WebSocket: start the static server and Chrome, send commands, collect page errors, stop.
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DEFAULT_CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function openBrowser({ chrome = DEFAULT_CHROME, port = 8099, debug = 9333 } = {}) {
  const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(port)], { stdio: 'ignore' });
  const profile = join(tmpdir(), `gullmere-cdp-${process.pid}`);
  const browser = spawn(chrome, [
    '--headless=new', `--remote-debugging-port=${debug}`, `--user-data-dir=${profile}`,
    '--window-size=1280,800', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-extensions',
    'about:blank',
  ], { stdio: 'ignore' });
  let pages = null;
  for (let i = 0; i < 50 && !pages; i++) {
    await wait(200);
    pages = await fetch(`http://127.0.0.1:${debug}/json/list`).then((r) => r.json()).catch(() => null);
  }
  if (!pages) throw new Error('Chrome did not start');
  const ws = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const waiting = new Map();
  const errors = [];
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) {
      waiting.get(msg.id)(msg);
      waiting.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      errors.push(msg.params.entry.text);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    waiting.set(n, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    errors,
    url: (path) => `http://127.0.0.1:${port}/${path}`,
    async evaluate(expression) {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true });
      return r?.result?.value;
    },
    async close() {
      ws.close();
      browser.kill();
      server.kill();
      await wait(500);
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {
        // Chrome may hold the profile a moment longer; it is only a temp dir.
      }
    },
  };
}
