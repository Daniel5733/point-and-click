// What each click and key does, screen by screen: title, menu, logbook page, conversation,
// ending and plain play. Keyboard play mirrors the mouse: arrows pick a hotspot, Enter uses
// it, L looks, number keys pick items or topics.

import { hotspotAt, verbFor, sentenceFor } from '../logic/hotspots.js';
import { itemName } from '../logic/items.js';
import { itemInSlot } from '../logic/inventory.js';
import { slotAt, HUD_Y } from './hud.js';
import { menuRect, MENU_ITEMS, topicAt } from './overlays.js';

export class Controls {
  constructor(app) {
    this.app = app; // { game, audio, restart(), newGame(), ui: { title, menu, showAll } }
    this.pointer = null;
    this.focusedId = null; // the hotspot the arrow keys last picked
  }

  get game() {
    return this.app.game;
  }

  /** The hotspot, cursor verb, sentence and hovered slot/topic for the current pointer. */
  describe() {
    const g = this.game;
    const ui = this.app.ui;
    const out = { hover: null, cursorVerb: 'walk', sentence: 'Walk', hoverSlot: -1, topicHover: -1, menuHover: -1 };
    const p = this.pointer;
    if (!p) return { ...out, sentence: g.state.selected ? `Use ${itemName(g.state.selected, g.state)} on ...` : 'Walk' };
    if (ui.menu) {
      out.menuHover = MENU_ITEMS.findIndex((_, i) => inRect(p, menuRect(i)));
      out.cursorVerb = 'use';
      return out;
    }
    const topics = g.topics();
    if (topics.length) {
      out.topicHover = topicAt(p.x, p.y, topics.length);
      out.cursorVerb = out.topicHover >= 0 ? 'talk' : 'walk';
      out.sentence = 'Talk to Old Hesk';
      return out;
    }
    if (p.y >= HUD_Y) {
      const i = slotAt(p.x, p.y);
      const id = i >= 0 ? itemInSlot(g.state, i) : null;
      out.hoverSlot = i;
      out.cursorVerb = id ? 'use' : 'walk';
      out.sentence = id ? (g.state.selected === id ? `Put away ${itemName(id, g.state)}` : `Pick up ${itemName(id, g.state)} (right-click: look)`) : out.sentence;
      return out;
    }
    const h = hotspotAt(g.state, p.x, p.y);
    out.hover = h;
    out.cursorVerb = verbFor(h, g.state);
    out.sentence = sentenceFor(h, out.cursorVerb, g.state);
    return out;
  }

  move(p) {
    this.pointer = p;
    this.focusedId = null;
  }

  leave() {
    this.pointer = null;
  }

  press(p, { look, hurry }) {
    this.pointer = p;
    const { app, game: g } = this;
    app.audio.unlock();
    if (app.ui.title) return app.startFromTitle(false);
    if (app.ui.menu) {
      const i = MENU_ITEMS.findIndex((_, k) => inRect(p, menuRect(k)));
      if (i >= 0) this.menuChoice(MENU_ITEMS[i]);
      return;
    }
    if (g.mode === 'ended') return app.restart();
    const topics = g.topics();
    if (topics.length) {
      const i = topicAt(p.x, p.y, topics.length);
      if (i >= 0) {
        app.audio.play('ui');
        g.chooseTopic(topics[i].id);
      } else if (g.line) g.skipLine();
      return;
    }
    if (p.y >= HUD_Y) {
      if (g.line) return g.skipLine();
      const id = itemInSlot(g.state, slotAt(p.x, p.y));
      if (!id) return;
      if (look) g.lookItem(id);
      else {
        app.audio.play('ui');
        g.selectItem(id);
      }
      return;
    }
    // Right click with an item in hand puts it away, as in the classics.
    if (look && g.state.selected && !hotspotAt(g.state, p.x, p.y)) {
      g.selectItem(g.state.selected);
      return;
    }
    g.click(p.x, p.y, { look, hurry });
  }

  menuChoice(name) {
    const app = this.app;
    if (name === 'Resume') app.ui.menu = false;
    else if (name === 'Restart') app.restart();
    else if (name === 'Sound') app.ui.soundOn = app.audio.toggle();
  }

  key(k, down, repeat) {
    const { app, game: g } = this;
    if (k === 'Tab') {
      app.ui.showAll = down;
      return;
    }
    if (!down) return;
    app.audio.unlock();
    const lower = k.toLowerCase();
    if (app.ui.title) {
      if (lower === 'n') app.startFromTitle(true);
      else if (k === 'Enter' || k === ' ') app.startFromTitle(false);
      return;
    }
    if (k === 'Escape') {
      if (g.mode === 'page') g.closePage();
      else app.ui.menu = !app.ui.menu;
      return;
    }
    if (app.ui.menu) {
      if (lower === 'r') app.restart();
      if (lower === 'm') app.ui.soundOn = app.audio.toggle();
      return;
    }
    if (lower === 'm') {
      app.ui.soundOn = app.audio.toggle();
      return;
    }
    if (g.mode === 'ended') {
      if (lower === 'r' || k === 'Enter') app.restart();
      return;
    }
    if (g.mode === 'page') return g.closePage();
    if (repeat) return;
    const topics = g.topics();
    if (topics.length) {
      const n = Number(k);
      if (n >= 1 && n <= topics.length) g.chooseTopic(topics[n - 1].id);
      else if (g.line && (k === 'Enter' || k === ' ')) g.skipLine();
      return;
    }
    if (g.line && (k === 'Enter' || k === ' ' || k === '.')) return g.skipLine();
    const n = Number(k);
    if (n >= 1 && n <= 6) {
      const id = itemInSlot(g.state, n - 1);
      if (id) g.selectItem(id);
      return;
    }
    if (lower === 'i') {
      // Cycle the item in hand through the inventory, then back to empty hands.
      const inv = g.state.inventory;
      const i = g.state.selected ? inv.indexOf(g.state.selected) + 1 : 0;
      if (i < inv.length) g.selectItem(inv[i]);
      else if (g.state.selected) g.selectItem(g.state.selected);
      return;
    }
    const spots = g.hotspots();
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      const order = [...spots].sort((a, b) => a.rect[0] - b.rect[0]);
      const cur = order.findIndex((h) => h.id === this.focusedId);
      const next = k === 'ArrowRight' ? cur + 1 : cur <= 0 ? order.length - 1 : cur - 1;
      const h = order[next % order.length];
      this.focusedId = h.id;
      this.pointer = { x: h.rect[0] + h.rect[2] / 2, y: h.rect[1] + h.rect[3] / 2 };
      return;
    }
    if ((k === 'Enter' || k === ' ' || lower === 'l') && this.pointer) {
      const h = hotspotAt(g.state, this.pointer.x, this.pointer.y);
      if (h) g.use(h.id, lower === 'l' ? 'look' : verbFor(h, g.state));
    }
  }
}

function inRect(p, [x, y, w, h]) {
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}
