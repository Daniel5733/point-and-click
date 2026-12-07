// Boots the game in the page: the canvas, the renderer, sound, the save, input, and the frame
// loop. With a #shot=<name> hash it stages a screenshot instead (see ui/shots.js).

import { Game } from './logic/game.js';
import { clearStorage, loadFromStorage, newState, saveToStorage } from './logic/savestate.js';
import { Renderer } from './ui/renderer.js';
import { Audio } from './ui/audio.js';
import { Controls } from './ui/controls.js';
import { listen } from './ui/input.js';
import { SHOTS } from './ui/shots.js';
import { topicRect } from './ui/overlays.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = new Renderer(canvas);
const audio = new Audio();
const anims = {};
let clock = 0;

const hooks = {
  sfx: (name) => audio.play(name),
  anim: (name) => {
    anims[name === 'gullTrade' ? 'gullTrade' : name] = clock;
  },
  changed: (state) => saveToStorage(state),
};

const saved = loadFromStorage();
const app = {
  game: new Game(saved ?? newState(), hooks),
  audio,
  ui: { title: true, menu: false, showAll: false, soundOn: true, hasSave: Boolean(saved && !saved.ended) },
  startFromTitle(fresh) {
    if (fresh || this.game.state.ended) this.restart();
    this.ui.title = false;
    this.game.start();
  },
  restart() {
    clearStorage();
    this.game = new Game(newState(), hooks);
    this.ui.menu = false;
    this.ui.title = false;
    for (const k of Object.keys(anims)) delete anims[k];
    this.game.start();
  },
};
const controls = new Controls(app);

// Screenshot staging: #shot=cover|talk|puzzle|ending.
const shotName = new URLSearchParams(location.hash.slice(1)).get('shot');
let shot = null;
if (shotName && SHOTS[shotName]) {
  app.game = new Game(newState(), {});
  app.ui.title = false;
  shot = SHOTS[shotName](app.game);
  clock = shot.t;
  if (shot.topicPointer) {
    const i = app.game.topics().findIndex((tp) => tp.id === shot.topicPointer);
    const [x, y, w, h] = topicRect(i, app.game.topics().length);
    shot.pointer = { x: x + w - 30, y: y + h / 2 };
  }
  controls.pointer = shot.pointer;
  app.ui.showAll = Boolean(shot.showAll);
}

renderer.resize();
if (!shot) listen(canvas, renderer, controls);

let lastLine = '';
let then = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - then) / 1000);
  then = now;
  if (!shot) {
    clock += dt;
    if (!app.ui.title && !app.ui.menu) app.game.update(dt);
  }
  const d = controls.describe();
  renderer.draw({
    game: app.game,
    t: clock,
    anims,
    pointer: controls.pointer,
    ...d,
    showAll: app.ui.showAll,
    title: app.ui.title,
    hasSave: app.ui.hasSave,
    menu: app.ui.menu,
    soundOn: app.ui.soundOn,
  });
  const said = app.game.line ? `${app.game.line.who}: ${app.game.line.text}` : '';
  if (said !== lastLine) {
    lastLine = said;
    if (said) status.textContent = said;
  }
  if (shot) document.title = 'ready';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
