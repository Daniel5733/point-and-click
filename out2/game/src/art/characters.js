// The cast, drawn in code so each reads by silhouette alone: Tamsin is a tall triangle of yellow
// oilskin under a wide sou'wester with a lantern held out; Hesk is a round green lump on a crate
// with a red bobble cap and a pipe; the Bosun is a big white gull with a hooked yellow beak.
// Every function draws with its origin at the feet and faces right; pass face -1 to mirror.

import { ellipse, glow, inked, line, path, poly } from './paint.js';
import { AMBER, INK, OILSKIN, OILSKIN_DARK, RUST, SHAWL, SKIN, WOOD, WOOD_DARK } from './palette.js';

/** Head height above the feet at scale 1, for placing speech. */
export const HEIGHTS = { tamsin: 178, hesk: 150, bosun: 62 };

export function drawShadow(ctx, x, y, rx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,20,0.38)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Tamsin, the keeper's apprentice. `walk` is the stride phase in radians (0 when standing),
 * `t` the clock for the lantern's flicker and the scarf.
 */
export function drawTamsin(ctx, x, y, scale, face, walk, t, { lanternLit = true } = {}) {
  drawShadow(ctx, x, y, 34 * scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face, scale);
  const stride = Math.sin(walk);
  const bob = walk ? Math.abs(Math.cos(walk)) * 3 : Math.sin(t * 2) * 0.8;
  ctx.translate(0, -bob);

  // Legs and boots.
  const leg = (dx, swing, shade) => {
    poly(ctx, [dx - 6, -44, dx + 6, -44, dx + 6 + swing * 9, -10, dx - 6 + swing * 9, -10], shade, 2);
    poly(ctx, [dx - 8 + swing * 9, -12, dx + 9 + swing * 9, -12, dx + 15 + swing * 9, 0, dx - 8 + swing * 9, 0], INK, 0);
  };
  leg(-7, -stride, '#2a2d4a');
  leg(7, stride, '#33375a');

  // Scarf tail streaming behind.
  const flap = Math.sin(t * 5 + 1) * 4;
  poly(ctx, [-12, -128, -40, -122 + flap, -58, -112 + flap * 1.4, -50, -106 + flap, -30, -114, -10, -118], RUST, 2);

  // Oilskin coat: the signature flared triangle.
  path(ctx, [-16, -132, 16, -132, 38, -40, 28, -34, -30, -34, -38, -40]);
  inked(ctx, OILSKIN, 2.8);
  poly(ctx, [2, -128, 6, -128, 12, -38, 6, -36], OILSKIN_DARK, 0);
  poly(ctx, [-16, -100, -10, -60, -30, -40, -36, -42], OILSKIN_DARK, 0);
  for (const by of [-112, -92, -72]) ellipse(ctx, 9, by, 2.6, 2.6, '#8a5a1c', 0);

  // Back arm, and the front arm holding the hand lantern out.
  poly(ctx, [-12, -126, -4, -126, -12, -84, -20, -86], OILSKIN_DARK, 2);
  const sway = walk ? Math.sin(walk + 1) * 3 : Math.sin(t * 1.7) * 1.5;
  poly(ctx, [6, -126, 16, -124, 34 + sway, -96, 26 + sway, -90], OILSKIN, 2.2);
  ellipse(ctx, 33 + sway, -93, 5, 5, SKIN, 2);
  // Lantern on a bail.
  const lx = 36 + sway;
  const ly = -72;
  line(ctx, lx - 3, -96, lx, ly - 14, INK, 2);
  poly(ctx, [lx - 9, ly - 14, lx + 9, ly - 14, lx + 7, ly + 10, lx - 7, ly + 10], lanternLit ? '#ffe7a0' : '#5a5466', 2.2);
  poly(ctx, [lx - 11, ly - 16, lx + 11, ly - 16, lx + 7, ly - 21, lx - 7, ly - 21], '#2d2a3a', 2);
  poly(ctx, [lx - 9, ly + 10, lx + 9, ly + 10, lx + 9, ly + 14, lx - 9, ly + 14], '#2d2a3a', 2);
  if (lanternLit) {
    ellipse(ctx, lx, ly - 1, 3, 5 + Math.sin(t * 13) * 0.8, AMBER, 0);
  }

  // Head, auburn braid, face.
  poly(ctx, [-8, -150, -20, -140, -26, -118, -21, -116, -16, -136], '#7a3622', 2);
  ellipse(ctx, 2, -146, 13, 14, SKIN, 2.5);
  ellipse(ctx, 9, -147, 1.8, 2.2, INK, 0);
  line(ctx, 8, -138, 12, -139, '#9a4d3a', 1.6);
  ellipse(ctx, 6, -142, 3, 2, 'rgba(220,110,90,0.45)', 0);

  // Sou'wester: wide brim drooping at the back, round crown.
  path(ctx, [-36, -150, -22, -160, 22, -163, 32, -158, 22, -152, -10, -150, -32, -140]);
  inked(ctx, OILSKIN, 2.6);
  ctx.beginPath();
  ctx.moveTo(-14, -158);
  ctx.quadraticCurveTo(-12, -180, 4, -180);
  ctx.quadraticCurveTo(18, -178, 16, -160);
  ctx.closePath();
  inked(ctx, OILSKIN, 2.6);
  line(ctx, -13, -163, 15, -164, OILSKIN_DARK, 2.5);
  ctx.restore();
  if (lanternLit) glow(ctx, x + (36 + sway) * scale * face, y - 74 * scale, 70 * scale, 'rgba(255,190,90,0.55)', 0.85);
}

/** Old Hesk on her crate, pipe in her teeth, facing `face`. */
export function drawHesk(ctx, x, y, scale, face, t, { talking = false } = {}) {
  drawShadow(ctx, x, y, 44 * scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face, scale);
  // Crate.
  poly(ctx, [-30, -44, 30, -44, 30, 0, -30, 0], WOOD, 2.5);
  line(ctx, -30, -22, 30, -22, WOOD_DARK, 2);
  line(ctx, -26, -40, 26, -4, WOOD_DARK, 2);
  // Boots and skirt.
  poly(ctx, [8, -14, 30, -14, 36, 0, 8, 0], INK, 0);
  poly(ctx, [-24, -60, 24, -62, 30, -16, -26, -40], '#2f3346', 2.4);
  // The round body in its shawl: the silhouette is a hunched hill.
  const breathe = Math.sin(t * 1.3) * 1.2;
  ctx.beginPath();
  ctx.moveTo(-34, -48);
  ctx.bezierCurveTo(-46, -100 - breathe, -10, -134 - breathe, 18, -116 - breathe);
  ctx.bezierCurveTo(34, -104, 34, -70, 26, -52);
  ctx.closePath();
  inked(ctx, SHAWL, 2.8);
  // Shawl fringe and knitted stripes.
  for (let i = 0; i < 6; i++) line(ctx, -26 + i * 9, -52, -28 + i * 9, -44, '#2b4639', 2);
  line(ctx, -32, -80, 20, -96, '#548170', 3);
  // Arm and hand on the pipe.
  poly(ctx, [8, -98, 26, -90, 34, -104, 26, -108], '#548170', 2.2);
  ellipse(ctx, 33, -106, 5, 4.5, SKIN, 2);
  // Head, thrust forward: hooked nose, white hair.
  ellipse(ctx, 26, -124, 15, 15, SKIN, 2.5);
  poly(ctx, [36, -128, 46, -120, 37, -118], SKIN, 2);
  poly(ctx, [10, -128, 8, -112, 16, -114, 14, -126], '#e8e4dc', 1.8);
  ellipse(ctx, 32, -128, 1.8, talking ? 2.5 : 1.2, INK, 0);
  const mouth = talking ? 2 + Math.abs(Math.sin(t * 14)) * 2 : 1;
  ellipse(ctx, 34, -114, 3, mouth, '#6b2b25', 0);
  // Red bobble cap, folded brim.
  ctx.beginPath();
  ctx.moveTo(10, -128);
  ctx.quadraticCurveTo(14, -152, 30, -148);
  ctx.quadraticCurveTo(44, -144, 40, -130);
  ctx.closePath();
  inked(ctx, '#b8382c', 2.5);
  poly(ctx, [9, -131, 41, -133, 41, -126, 9, -124], '#8e2a22', 2);
  ellipse(ctx, 20, -152, 7, 7, '#e9d9c4', 2.2);
  // Clay pipe and its ember.
  line(ctx, 36, -112, 50, -108, '#e8dcc8', 3);
  poly(ctx, [48, -116, 56, -116, 55, -106, 49, -106], '#e8dcc8', 1.8);
  ellipse(ctx, 52, -116, 3, 1.4, AMBER, 0);
  ctx.restore();
  // Pipe smoke, drifting up.
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.45 + i / 4) % 1;
    const sx = x + face * (52 + Math.sin(k * 6 + i) * 8 + k * 10) * scale;
    const sy = y - (122 + k * 70) * scale;
    ctx.globalAlpha = (1 - k) * 0.45;
    ellipse(ctx, sx, sy, (5 + k * 9) * scale, (4 + k * 7) * scale, '#d9dbe2', 0);
  }
  ctx.restore();
  glow(ctx, x + face * 52 * scale, y - 116 * scale, 16 * scale, 'rgba(255,150,60,0.8)', 0.7);
}

/** The Bosun: a big gull. `pose` is 'perch' or 'flap'. */
export function drawBosun(ctx, x, y, scale, face, t, pose = 'perch') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * face, scale);
  const bob = pose === 'perch' ? Math.max(0, Math.sin(t * 2.2)) * 3 : 0;
  // Legs.
  line(ctx, -4, -14, -6, 0, '#e98a3a', 3);
  line(ctx, 6, -14, 6, 0, '#e98a3a', 3);
  // Tail and body.
  poly(ctx, [-30, -34, -46, -30, -42, -24, -26, -22], '#2a2833', 2);
  ellipse(ctx, -4, -30, 28, 17, '#f6f4ee', 2.5);
  // Wing.
  if (pose === 'flap') {
    const up = Math.sin(t * 22) * 26;
    poly(ctx, [-16, -36, 10, -38, -6, -70 - up, -40, -64 - up], '#9fa6b5', 2.4);
  } else {
    poly(ctx, [-24, -38, 12, -40, 2, -24, -36, -24], '#9fa6b5', 2.4);
    poly(ctx, [-36, -28, -22, -30, -24, -24, -42, -24], INK, 0);
  }
  // Head, eye, the great hooked beak with its red spot.
  ellipse(ctx, 18, -50 - bob, 13, 12, '#f6f4ee', 2.5);
  poly(ctx, [27, -52 - bob, 46, -48 - bob, 46, -42 - bob, 28, -44 - bob], '#f3c12f', 2);
  ellipse(ctx, 40, -44 - bob, 2.4, 2, '#d4332a', 0);
  ellipse(ctx, 21, -54 - bob, 2.4, 2.4, INK, 0);
  line(ctx, 16, -59 - bob, 25, -57 - bob, INK, 2.2); // the scowl
  ctx.restore();
}

/** The Bosun's nest of stolen shinies on top of his post; with the key while he has it. */
export function drawNest(ctx, x, y, t, withKey) {
  poly(ctx, [x - 34, y, x - 26, y - 12, x + 26, y - 12, x + 34, y, x + 20, y + 8, x - 20, y + 8], '#7b6240', 2.4);
  for (let i = 0; i < 7; i++) line(ctx, x - 30 + i * 9, y - 9, x - 22 + i * 9, y + 4, '#4e3b26', 2);
  ellipse(ctx, x - 18, y - 12, 4, 3, '#cfd6de', 1.5);
  ellipse(ctx, x + 22, y - 11, 3.5, 3, '#e9c95a', 1.5);
  if (withKey) {
    // Red ribbon hanging over the edge, brass key glinting.
    poly(ctx, [x + 4, y - 10, x + 9, y - 10, x + 14, y + 22, x + 9, y + 24], '#c8352c', 1.8);
    ctx.save();
    ctx.translate(x + 12, y + 28);
    ctx.rotate(0.35);
    ellipse(ctx, 0, 0, 6, 6, '#e3b54e', 2);
    poly(ctx, [-2, 5, 2, 5, 2, 20, -2, 20], '#e3b54e', 1.8);
    poly(ctx, [2, 14, 7, 14, 7, 18, 2, 18], '#e3b54e', 1.5);
    ctx.restore();
    const twinkle = 0.5 + 0.5 * Math.sin(t * 4);
    glow(ctx, x + 12, y + 28, 22, 'rgba(255,220,120,0.9)', 0.4 + twinkle * 0.5);
  }
}

