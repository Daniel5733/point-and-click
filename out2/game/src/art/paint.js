// Small painting helpers shared by every scene: gradients, glows, inked shapes and a seeded
// random so hand-placed scatter (stones, planks, stars) is the same every frame.

import { INK } from './palette.js';

export function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([at, c]) => g.addColorStop(at, c));
  return g;
}

export function fillRect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

/** A soft round light: additive-looking glow from colour to transparent. */
export function glow(ctx, x, y, r, colour, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Trace a polygon from a flat list of x, y pairs. */
export function path(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

/** Fill a shape and outline it in ink: the house style. */
export function inked(ctx, fill, width = 2.5) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function poly(ctx, pts, fill, width = 2.5) {
  path(ctx, pts);
  if (width > 0) inked(ctx, fill, width);
  else {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill, width = 2.5) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
  if (width > 0) inked(ctx, fill, width);
  else {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function line(ctx, x0, y0, x1, y1, colour = INK, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A deterministic random stream: the same seed paints the same stones. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A drifting band of fog across the scene. */
export function fogBand(ctx, y, h, t, speed, alpha, colour = '169,188,192') {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const x = ((t * speed + i * 330) % 1320) - 180;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 260);
    g.addColorStop(0, `rgba(${colour},${alpha})`);
    g.addColorStop(1, `rgba(${colour},0)`);
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, h / 260);
    ctx.translate(-x, -y);
    ctx.fillRect(x - 260, y - 260, 520, 520);
    ctx.restore();
  }
  ctx.restore();
}
