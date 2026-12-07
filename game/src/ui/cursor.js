// The context cursor, drawn on the canvas: it shows what a left click will do before you
// click. Walk (a ring), look (an eye), use (a hand), talk (a speech bubble), exit (an arrow)
// and use-item (the held item itself).

import { ellipse, inked, line, path, poly, roundRect } from '../art/paint.js';
import { drawItemIcon } from '../art/icons.js';
import { CREAM, GOLD, INK } from '../art/palette.js';

function ring(ctx) {
  ellipse(ctx, 0, 0, 11, 11, 'rgba(0,0,0,0)', 0);
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = CREAM;
  ctx.stroke();
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    line(ctx, dx * 14, dy * 14, dx * 20, dy * 20, INK, 6);
    line(ctx, dx * 14, dy * 14, dx * 20, dy * 20, CREAM, 3);
  }
}

function eye(ctx) {
  path(ctx, [-20, 0, -10, -10, 10, -10, 20, 0, 10, 10, -10, 10]);
  inked(ctx, CREAM, 3);
  ellipse(ctx, 0, 0, 7, 7, '#3a6a8a', 2);
  ellipse(ctx, 0, 0, 3, 3, INK, 0);
}

function hand(ctx) {
  // A pointing glove: the finger is the hot point.
  roundRect(ctx, -12, 8, 26, 24, 7);
  inked(ctx, CREAM, 3);
  roundRect(ctx, -5, -6, 9, 22, 4);
  inked(ctx, CREAM, 3);
  for (const x of [5, 11]) line(ctx, x, 10, x, 16, INK, 2);
  poly(ctx, [-12, 16, -20, 10, -22, 16, -12, 26], CREAM, 3);
}

function bubble(ctx) {
  roundRect(ctx, -20, -16, 40, 26, 10);
  inked(ctx, CREAM, 3);
  poly(ctx, [-8, 8, -14, 20, 2, 9], CREAM, 3);
  for (const x of [-9, 0, 9]) ellipse(ctx, x, -3, 2.6, 2.6, INK, 0);
}

function arrow(ctx) {
  poly(ctx, [-18, -6, 4, -6, 4, -16, 22, 0, 4, 16, 4, 6, -18, 6], GOLD, 3);
}

/**
 * Draw the cursor for `verb` at (x, y). `exitDir` rotates the exit arrow (radians);
 * `item` and `state` draw the held item for verb 'item'.
 */
export function drawCursor(ctx, verb, x, y, { item, state, exitDir = 0, t = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  const pop = 1 + Math.sin(t * 6) * 0.04;
  ctx.scale(pop, pop);
  if (verb === 'look') eye(ctx);
  else if (verb === 'use') hand(ctx);
  else if (verb === 'talk') bubble(ctx);
  else if (verb === 'exit') {
    ctx.rotate(exitDir);
    arrow(ctx);
  } else if (verb === 'item') {
    ellipse(ctx, 0, 0, 30, 30, 'rgba(23,19,31,0.55)', 2);
    drawItemIcon(ctx, item, 0, 0, 52, state);
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else ring(ctx);
  ctx.restore();
}
