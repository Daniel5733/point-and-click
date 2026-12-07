// Inventory icons: each item drawn at `size` around a centre, in the same inked style.

import { ellipse, inked, line, path, poly } from './paint.js';
import { drawCan } from './storeroom.js';
import { INK } from './palette.js';

function herring(ctx) {
  path(ctx, [-30, 2, -12, -12, 10, -10, 22, 0, 10, 10, -12, 12]);
  inked(ctx, '#c8d4dc', 2.5);
  poly(ctx, [20, 0, 34, -12, 32, 0, 34, 12], '#aab8c4', 2.2);
  line(ctx, -8, 0, 14, -1, '#7f93a3', 2);
  ellipse(ctx, -20, -1, 3, 3, INK, 0);
}

function key(ctx) {
  poly(ctx, [-26, -20, -18, -20, -6, 4, -12, 8], '#c8352c', 2);
  ctx.beginPath();
  ctx.arc(-12, -6, 11, 0, Math.PI * 2);
  ctx.arc(-12, -6, 5, 0, Math.PI * 2, true);
  inked(ctx, '#e3b54e', 2.2);
  poly(ctx, [-3, -2, 30, 12, 28, 17, -6, 4], '#e3b54e', 2.2);
  poly(ctx, [18, 10, 24, 12, 20, 22, 15, 20], '#e3b54e', 2);
  poly(ctx, [26, 13, 31, 15, 28, 24, 23, 22], '#e3b54e', 2);
}

function wick(ctx) {
  for (let r = 18; r > 4; r -= 4.5) ellipse(ctx, 0, 4, r, r * 0.55, r > 12 ? '#f1ead8' : '#e0d6bd', 2);
  poly(ctx, [14, 2, 30, -18, 34, -14, 18, 6], '#f1ead8', 2);
  ellipse(ctx, 32, -16, 3, 3, '#3a3240', 0);
}

export function drawItemIcon(ctx, id, x, y, size, state) {
  ctx.save();
  ctx.translate(x, y);
  const k = size / 72;
  ctx.scale(k, k);
  if (id === 'herring') herring(ctx);
  else if (id === 'key') key(ctx);
  else if (id === 'wick') wick(ctx);
  else if (id === 'can') {
    const oil = state?.flags.oil;
    drawCan(ctx, -8, 6, 0.62, oil === 'colza' ? '#e2b43c' : oil === 'fish' ? '#7d8f6a' : '#8a97a6');
    if (oil) ellipse(ctx, 22, 20, 5, 7, oil === 'colza' ? '#ffd23f' : '#a3b07a', 1.8);
  }
  ctx.restore();
}
