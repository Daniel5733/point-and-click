// The game itself, without a screen: clicks become walks and verbs, verbs become beats (lines,
// items, flags, scene changes), and beats play one after another. The browser shell draws it and
// feeds it input; tools/playtest.mjs drives the same object through the whole story in Node.

import { activeHotspots, hotspotAt, hotspotById, verbFor } from './hotspots.js';
import { INTRO, respond } from './puzzles.js';
import { addItem, removeItem, selectItem } from './inventory.js';
import { clampToFloor, stepWalk } from './walking.js';
import { ARRIVALS } from './scenes.js';
import { HESK } from './hesk.js';
import { choose, greet, topics } from './dialogue.js';
import { newState } from './savestate.js';
import { ITEMS } from './items.js';

const TALKERS = { hesk: HESK };

/** Seconds a line stays up: short lines go quickly, a click skips any line at once. */
export function lineSeconds(text) {
  return Math.min(4.2, Math.max(1.3, 0.7 + text.length * 0.042));
}

export class Game {
  constructor(state = newState(), hooks = {}) {
    this.state = state;
    this.hooks = hooks; // { sfx(name), anim(name), changed(state) }
    this.reset(state);
  }

  reset(state) {
    this.state = state;
    this.mode = state.ended ? 'ended' : 'play'; // play | talk | page | ended
    this.walkTarget = null;
    this.pending = null; // { id, verb, item } to perform on arrival
    this.queue = [];
    this.line = null; // { who, text, left }
    this.page = null;
    this.talker = null;
    this.byeAfter = false;
    this.clickMark = null; // where the last floor click landed, for the ripple
  }

  // ------------------------------------------------------------------ input

  /** A pointer press in scene coordinates. `look` is a right click; `hurry` a double click. */
  click(x, y, { look = false, hurry = false } = {}) {
    // A click during a line skips it; on the last line of a sequence it also acts at once,
    // so nobody waits for Tamsin to finish talking before walking off.
    if (this.line) {
      this.skipLine();
      if (this.queue.length) return;
    }
    if (this.mode === 'page') return this.closePage();
    if (this.mode !== 'play') return;
    const h = hotspotAt(this.state, x, y);
    if (!h) {
      const to = clampToFloor(this.state.scene, x, y);
      this.walkTarget = to;
      this.pending = null;
      this.clickMark = { x: to.x, y: to.y, t: 0 };
      return;
    }
    this.use(h.id, look ? 'look' : verbFor(h, this.state), { hurry });
  }

  /** Act on a hotspot by id: walk there (unless only looking) and perform `verb`. */
  use(id, verb, { hurry = false } = {}) {
    const h = hotspotById(this.state, id);
    if (!h || this.mode !== 'play') return false;
    const item = verb === 'item' ? this.state.selected : null;
    const p = this.state.player;
    if (verb === 'look') {
      const cx = h.rect[0] + h.rect[2] / 2;
      if (Math.abs(cx - p.x) > 4) p.face = cx > p.x ? 1 : -1;
      this.walkTarget = null;
      this.perform(h.id, verb, item);
      return true;
    }
    this.pending = { id: h.id, verb, item };
    this.walkTarget = { x: h.stand.x, y: h.stand.y, face: h.face };
    if (hurry) {
      p.x = h.stand.x;
      p.y = h.stand.y;
    }
    return true;
  }

  selectItem(id) {
    if (this.mode !== 'play') return;
    selectItem(this.state, id);
  }

  /** Begin play: a new game opens with Tamsin's own words on what must be done. */
  start() {
    if (!this.state.flags.introDone) this.queue.push(...INTRO);
  }

  /** Right click on an item: Tamsin says what it is. */
  lookItem(id) {
    if (this.mode !== 'play' || this.line) return;
    const it = ITEMS[id];
    if (it) this.queue.push({ say: 'tamsin', text: it.look(this.state) });
  }

  skipLine() {
    this.line = null;
  }

  closePage() {
    this.page = null;
    this.mode = 'play';
  }

  topics() {
    // Topics show while the last line is still up, so a quick reader can answer at once.
    return this.mode === 'talk' && this.queue.length === 0 && !this.byeAfter ? topics(this.talker, this.state) : [];
  }

  chooseTopic(id) {
    if (this.mode !== 'talk' || this.queue.length || this.byeAfter) return;
    this.line = null;
    const { beats, bye } = choose(this.talker, this.state, id);
    this.queue.push(...beats);
    this.byeAfter = bye;
  }

  // ------------------------------------------------------------------ beats

  perform(id, verb, item) {
    const beats = respond(this.state, id, verb, item);
    if (verb === 'item') this.state.selected = null;
    this.queue.push(...beats);
    this.hooks.acted?.(id, verb);
  }

  apply(b) {
    const s = this.state;
    if (b.say) {
      this.line = { who: b.say, text: b.text, left: lineSeconds(b.text) };
      this.hooks.sfx?.(`voice-${b.say}`);
    } else if (b.give) {
      addItem(s, b.give);
    } else if (b.take) {
      removeItem(s, b.take);
    } else if (b.set) {
      s.flags[b.set[0]] = b.set[1];
    } else if (b.add) {
      s.flags[b.add[0]] = (s.flags[b.add[0]] ?? 0) + b.add[1];
    } else if (b.seen) {
      s.seen[b.seen] = true;
    } else if (b.sfx) {
      this.hooks.sfx?.(b.sfx);
    } else if (b.anim) {
      this.hooks.anim?.(b.anim);
    } else if (b.goto) {
      const from = s.scene;
      s.scene = b.goto;
      const at = ARRIVALS[`${b.goto}<${from}`];
      if (at) Object.assign(s.player, at);
      this.walkTarget = null;
      this.pending = null;
    } else if (b.talk) {
      this.talker = TALKERS[b.talk];
      this.mode = 'talk';
      this.queue.push(...greet(this.talker, s));
    } else if (b.page) {
      this.page = b.page;
      this.mode = 'page';
    } else if (b.end) {
      s.ended = true;
      this.mode = 'ended';
    }
    this.hooks.changed?.(s);
  }

  // ------------------------------------------------------------------ time

  update(dt) {
    const s = this.state;
    if (!s.ended) s.playSeconds += dt;
    if (this.clickMark) {
      this.clickMark.t += dt;
      if (this.clickMark.t > 0.5) this.clickMark = null;
    }
    if (this.walkTarget) {
      const arrived = stepWalk(s.player, this.walkTarget, dt);
      if (arrived) {
        if (this.walkTarget.face) s.player.face = this.walkTarget.face;
        this.walkTarget = null;
        if (this.pending) {
          const { id, verb, item } = this.pending;
          this.pending = null;
          // The item may have been put away while walking; fall back to its plain verb.
          const still = item && !s.inventory.includes(item) ? 'use' : verb;
          if (hotspotById(s, id)) this.perform(id, still, item);
        }
      }
    }
    if (this.line) {
      this.line.left -= dt;
      if (this.line.left <= 0) this.line = null;
    }
    while (!this.line && this.mode !== 'page' && this.queue.length) this.apply(this.queue.shift());
    if (this.mode === 'talk' && !this.line && this.queue.length === 0 && this.byeAfter) {
      this.byeAfter = false;
      this.mode = 'play';
      this.talker = null;
    }
  }

  /** Finish any walk and play every queued beat at once (playtests and screenshots). */
  settle() {
    for (let i = 0; i < 2000; i++) {
      if (this.line) this.line = null;
      if (this.mode === 'page') this.closePage();
      if (!this.walkTarget && !this.queue.length && !this.byeAfter) return;
      this.update(0.25);
    }
    throw new Error('the game did not settle');
  }

  hotspots() {
    return activeHotspots(this.state);
  }
}
