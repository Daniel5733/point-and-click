// Plays the opening in the real page with real mouse and keyboard events: dismiss the title,
// grab the herring, pay the Bosun, open and close the menu, and check the save and that the page
// never threw.
//   node tools/smoke.mjs [path-to-chrome]
import assert from 'node:assert/strict';
import { openBrowser, wait } from './cdp.mjs';

const K = 1280 / 960; // stage to screen at 1280x800
const b = await openBrowser({ chrome: process.argv[2] });
const save = async () => JSON.parse((await b.evaluate("localStorage.getItem('gullmere-light-save-v1')")) ?? 'null');
async function click(x, y, button = 'left') {
  const p = { x: x * K, y: y * K, button, clickCount: 1 };
  await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p });
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p });
}
async function key(k, code = k) {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code });
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
}

try {
  await b.send('Page.navigate', { url: b.url('') });
  await wait(800);
  await b.evaluate('localStorage.clear()');
  await b.send('Page.reload');
  await wait(800);
  await click(480, 300); // title
  await wait(300);
  await key(' ', 'Space'); // skip Tamsin's two opening lines
  await wait(100);
  await key(' ', 'Space');
  await wait(100);
  await click(846, 432); // bait bucket
  await wait(6000);
  let s = await save();
  assert.ok(s?.inventory.includes('herring'), 'the herring was taken');
  await key('1', 'Digit1');
  await click(500, 330); // the Bosun
  await wait(5000);
  s = await save();
  assert.ok(s.inventory.includes('key'), `the Bosun traded the key: ${JSON.stringify(s)}`);
  await key('Escape');
  await key('Escape');
  await key('Tab');
  await click(140, 340, 'right'); // look at the door
  await wait(300);
  await key('ArrowRight');
  await key('ArrowRight');
  await key('l', 'KeyL'); // keyboard look at the picked hotspot
  await wait(300);
  await key('i', 'KeyI'); // the key in hand
  await key('ArrowLeft');
  await key('Enter');
  await wait(2500);
  await wait(400);
  assert.deepEqual(b.errors, [], 'the page threw');
  console.log('smoke ok: real input took the herring and the key, no page errors');
} finally {
  await b.close();
}
