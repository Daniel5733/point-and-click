// Draws one frame: the cached painted background, what moves, the cast in depth order, hotspot
// highlights, the spoken line, the inventory strip, any panel, and the context cursor last.

import { paintQuayBackground, paintQuayLive, QUAY_SPOTS } from '../art/quay.js';
import { paintStoreroomBackground, paintStoreroomLive } from '../art/storeroom.js';
import { paintLamproomBackground, paintLamproomLive } from '../art/lamproom.js';
import { drawBosun, drawHesk, drawTamsin, HEIGHTS } from '../art/characters.js';
import { ellipse, roundRect } from '../art/paint.js';
import { CREAM, FONT_SERIF, GOLD, INK } from '../art/palette.js';
import { depthScale } from '../logic/walking.js';
import { sentenceFor } from '../logic/hotspots.js';
import { heskMemories } from '../logic/hesk.js';
import { drawSpeech } from './speech.js';
import { drawHud } from './hud.js';
import { drawCursor } from './cursor.js';
import { drawEnding, drawMenu, drawPage, drawTitle, drawTopics } from './overlays.js';

const PAINTERS = {
  quay: [paintQuayBackground, paintQuayLive],
  storeroom: [paintStoreroomBackground, paintStoreroomLive],
  lamproom: [paintLamproomBackground, paintLamproomLive],
};

const EXIT_DIRS = { door: -Math.PI / 2, stairs: -Math.PI / 2, storeDoor: Math.PI, hatch: Math.PI / 2 };

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cache = null;
    this.cacheKey = '';
    this.walkPhase = 0;
    this.last = null;
    this.scale = 1;
    this.ox = 0;
    this.oy = 0;
  }

  /** Fit the 960x600 stage in the window, letterboxed, at device resolution. */
  resize() {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const w = globalThis.innerWidth;
    const h = globalThis.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.scale = Math.min(w / 960, h / 600) * dpr;
    this.ox = (this.canvas.width - 960 * this.scale) / 2;
    this.oy = (this.canvas.height - 600 * this.scale) / 2;
  }

  toStage(clientX, clientY) {
    const dpr = this.canvas.width / globalThis.innerWidth;
    return { x: (clientX * dpr - this.ox) / this.scale, y: (clientY * dpr - this.oy) / this.scale };
  }

  background(state) {
    const key = `${state.scene}|${state.flags.doorUnlocked}|${state.flags.lampLit}|${state.flags.tookCan}|${state.flags.gotWick}`;
    if (key !== this.cacheKey) {
      this.cache ??= document.createElement('canvas');
      this.cache.width = 960;
      this.cache.height = 500;
      const c = this.cache.getContext('2d');
      c.clearRect(0, 0, 960, 500);
      PAINTERS[state.scene][0](c, state);
      this.cacheKey = key;
    }
    return this.cache;
  }

  /** Where the Bosun is now: on his post, flying to the mast after the trade, or on the mast. */
  bosunAt(state, t, anims) {
    if (!state.flags.gullFed) return { ...QUAY_SPOTS.bosun, pose: 'perch' };
    const k = anims.gullTrade != null ? (t - anims.gullTrade) / 0.9 : 1;
    if (k >= 1) return { ...QUAY_SPOTS.bosunMast, pose: 'perch' };
    const a = QUAY_SPOTS.bosun;
    const b = QUAY_SPOTS.bosunMast;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 60, face: 1, pose: 'flap' };
  }

  speakerAnchor(who, state, t, anims) {
    const p = state.player;
    if (who === 'tamsin') return { x: p.x, y: p.y - HEIGHTS.tamsin * depthScale(state.scene, p.y) - 12 };
    if (who === 'hesk') return { x: QUAY_SPOTS.hesk.x, y: QUAY_SPOTS.hesk.y - HEIGHTS.hesk - 14 };
    if (who === 'bosun') {
      const b = this.bosunAt(state, t, anims);
      return { x: b.x, y: b.y - HEIGHTS.bosun - 12 };
    }
    return { x: 700, y: 120 };
  }

  draw(view) {
    const { game, t } = view;
    const state = game.state;
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b0910';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.scale, 0, 0, this.scale, this.ox, this.oy);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 960, 500);
    ctx.clip();
    ctx.drawImage(this.background(state), 0, 0);
    PAINTERS[state.scene][1](ctx, t, state);
    this.drawCast(ctx, view);
    if (view.anims.smoke != null && t - view.anims.smoke < 2) this.drawSmoke(ctx, t - view.anims.smoke);
    if (game.clickMark) {
      const m = game.clickMark;
      ctx.globalAlpha = 1 - m.t / 0.5;
      ellipse(ctx, m.x, m.y, 8 + m.t * 40, (8 + m.t * 40) * 0.3, 'rgba(0,0,0,0)', 0);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (!view.title && game.mode !== 'ended') this.drawHotspots(ctx, view);
    // Vignette.
    const g = ctx.createRadialGradient(480, 250, 300, 480, 250, 640);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(8,5,16,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 960, 500);
    if (game.line && !view.title) {
      const a = this.speakerAnchor(game.line.who, state, t, view.anims);
      drawSpeech(ctx, game.line.who, game.line.text, a.x, a.y);
    }
    ctx.restore();

    drawHud(ctx, state, { sentence: view.sentence, hoverSlot: view.hoverSlot });
    const topics = game.topics();
    if (topics.length) drawTopics(ctx, topics, view.topicHover, 'Old Hesk', heskMemories(state));
    if (game.mode === 'page') drawPage(ctx);
    if (game.mode === 'ended') drawEnding(ctx, state);
    if (view.title) drawTitle(ctx, view.hasSave, t);
    if (view.menu) drawMenu(ctx, view.menuHover, view.soundOn);
    if (view.pointer) {
      drawCursor(ctx, view.cursorVerb, view.pointer.x, view.pointer.y, {
        item: state.selected, state, exitDir: EXIT_DIRS[view.hover?.id] ?? 0, t,
      });
    }
  }

  drawCast(ctx, view) {
    const { game, t, anims } = view;
    const s = game.state;
    const p = s.player;
    if (this.last && this.last.scene === s.scene) {
      const moved = Math.hypot(p.x - this.last.x, p.y - this.last.y);
      this.walkPhase = moved > 0.1 ? this.walkPhase + moved * 0.09 : 0;
    }
    this.last = { x: p.x, y: p.y, scene: s.scene };
    const cast = [{
      y: p.y,
      draw: () => drawTamsin(ctx, p.x, p.y, depthScale(s.scene, p.y), p.face, this.walkPhase, t, {}),
    }];
    if (s.scene === 'quay') {
      const h = QUAY_SPOTS.hesk;
      cast.push({ y: h.y, draw: () => drawHesk(ctx, h.x, h.y, 1, h.face, t, { talking: game.line?.who === 'hesk' }) });
      const b = this.bosunAt(s, t, anims);
      cast.push({ y: 0, draw: () => drawBosun(ctx, b.x, b.y, 1.05, b.face, t, b.pose) });
    }
    cast.sort((a, b) => a.y - b.y).forEach((c) => c.draw());
  }

  drawSmoke(ctx, k) {
    ctx.save();
    for (let i = 0; i < 9; i++) {
      ctx.globalAlpha = Math.max(0, 0.7 - k * 0.35);
      ellipse(ctx, 440 + i * 10 + Math.sin(i + k * 3) * 14, 240 - k * 60 - i * 12, 34 + k * 20, 26 + k * 14, '#1d1a22', 0);
    }
    ctx.restore();
  }

  /** Corner brackets on the hovered hotspot (and every one while Tab is held), with a label. */
  drawHotspots(ctx, view) {
    const { game, hover, showAll, cursorVerb } = view;
    const list = showAll ? game.hotspots().filter((h) => !h.scenery || h === hover) : hover ? [hover] : [];
    for (const h of list) {
      const hot = hover && h.id === hover.id;
      const [x, y, w, hh] = h.rect;
      const c = 12;
      ctx.lineWidth = hot ? 4 : 3;
      ctx.lineCap = 'round';
      for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + hh, 1, -1], [x + w, y + hh, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * c, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * c);
        ctx.strokeStyle = INK;
        ctx.lineWidth = hot ? 7 : 5.5;
        ctx.stroke();
        ctx.strokeStyle = hot ? GOLD : 'rgba(255,215,122,0.85)';
        ctx.lineWidth = hot ? 3.5 : 2.5;
        ctx.stroke();
      }
      const text = hot ? sentenceFor(h, cursorVerb, game.state) : h.name;
      ctx.font = `bold ${hot ? 18 : 15}px ${FONT_SERIF}`;
      const tw = ctx.measureText(text).width + 20;
      const [lx, ly] = h.label;
      const bx = Math.min(950 - tw, Math.max(10, lx - tw / 2));
      const by = Math.max(4, ly - 16);
      roundRect(ctx, bx, by, tw, hot ? 28 : 24, 12);
      ctx.fillStyle = hot ? 'rgba(242,164,60,0.95)' : 'rgba(23,19,31,0.86)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = hot ? INK : 'rgba(255,215,122,0.8)';
      ctx.stroke();
      ctx.fillStyle = hot ? INK : CREAM;
      ctx.fillText(text, bx + 10, by + (hot ? 20 : 17));
    }
  }
}

