// The lamp room at the top of the tower: a ring of night windows around the great beehive lens,
// which is the focal point (dark at first, blazing once lit, sweeping a beam once wound). The
// lost ferry's light shows in the right window; Gullmere's roofs in the left.

import { ellipse, fillRect, fogBand, glow, inked, line, path, poly, seeded, vgrad } from './paint.js';
import { BRASS, INK } from './palette.js';

export const LAMP_CENTRE = { x: 480, y: 220 };

function windows(ctx) {
  fillRect(ctx, 0, 0, 960, 410, vgrad(ctx, 0, 410, [[0, '#0e1230'], [0.55, '#253262'], [0.75, '#4a3f6e'], [1, '#1a2a40']]));
  const rnd = seeded(5);
  ctx.fillStyle = 'rgba(255,245,220,0.85)';
  for (let i = 0; i < 70; i++) ctx.fillRect(rnd() * 960, rnd() * 220, rnd() < 0.15 ? 2 : 1, 1);
  // The sea far below and the horizon.
  fillRect(ctx, 0, 300, 960, 110, vgrad(ctx, 300, 410, [[0, '#3a4a70'], [1, '#101e30']]));
  // Gullmere town on the left: roofs and lit windows.
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 30;
    const y = 262 + (i % 3) * 6;
    poly(ctx, [x, y, x + 13, y - 12, x + 26, y, x + 26, y + 30, x, y + 30], '#1d1a34', 0);
    if (i % 3 !== 1) fillRect(ctx, x + 9, y + 6, 6, 6, '#ffcf73');
  }
  // Mullions of the octagonal gallery, brass bars.
  for (const x of [30, 290, 670, 930]) poly(ctx, [x - 8, 0, x + 8, 0, x + 8, 410, x - 8, 410], '#3b2f2a', 2.5);
  poly(ctx, [0, 90, 960, 90, 960, 102, 0, 102], '#3b2f2a', 2.5);
  // Gallery rail outside.
  line(ctx, 0, 316, 960, 316, '#121020', 4);
  for (let x = 10; x < 960; x += 24) line(ctx, x, 316, x, 356, '#121020', 2);
}

function floor(ctx) {
  fillRect(ctx, 0, 404, 960, 96, vgrad(ctx, 404, 500, [[0, '#2b2836'], [1, '#3b3445']]));
  // Iron floor grating.
  for (let x = -300; x < 1300; x += 40) line(ctx, 480 + (x - 480) * 0.6, 404, x, 500, 'rgba(10,8,18,0.55)', 1.5);
  let y = 410;
  let gap = 10;
  while (y < 500) {
    line(ctx, 0, y, 960, y, 'rgba(10,8,18,0.55)', 1.5);
    y += gap;
    gap *= 1.2;
  }
  poly(ctx, [0, 398, 960, 398, 960, 408, 0, 408], '#4a3a2c', 2);
  // Hatch down, open, with the ladder's top rungs.
  poly(ctx, [96, 432, 236, 432, 244, 492, 88, 492], '#0d0b16', 2.5);
  poly(ctx, [96, 432, 236, 432, 224, 418, 108, 418], '#5b4330', 2.5);
  for (const yy of [448, 466, 484]) line(ctx, 130, yy, 202, yy, '#7a5638', 4);
  line(ctx, 130, 432, 126, 492, '#7a5638', 4);
  line(ctx, 202, 432, 206, 492, '#7a5638', 4);
}

function lens(ctx, state) {
  // Brass pedestal with its clockwork drum.
  poly(ctx, [420, 420, 540, 420, 528, 330, 432, 330], '#6a4a2e', 3);
  poly(ctx, [404, 430, 556, 430, 548, 416, 412, 416], BRASS, 2.5);
  ellipse(ctx, 480, 374, 26, 26, BRASS, 2.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(ctx, 480, 374, 480 + Math.cos(a) * 22, 374 + Math.sin(a) * 22, '#7a5a2a', 2);
  }
  // The beehive of glass rings.
  const lit = state.flags.lampLit;
  path(ctx, [418, 330, 542, 330, 556, 270, 552, 200, 534, 140, 504, 112, 456, 112, 426, 140, 408, 200, 404, 270]);
  inked(ctx, lit ? '#fff2c4' : '#5c7a94', 3);
  ctx.save();
  path(ctx, [418, 330, 542, 330, 556, 270, 552, 200, 534, 140, 504, 112, 456, 112, 426, 140, 408, 200, 404, 270]);
  ctx.clip();
  for (let y = 118; y < 330; y += 14) {
    fillRect(ctx, 400, y, 160, 5, lit ? 'rgba(255,255,255,0.55)' : 'rgba(200,235,255,0.28)');
    line(ctx, 400, y + 12, 560, y + 12, lit ? 'rgba(200,140,60,0.6)' : 'rgba(20,30,50,0.55)', 2);
  }
  fillRect(ctx, 404, 100, 30, 240, 'rgba(255,255,255,0.12)');
  fillRect(ctx, 520, 100, 40, 240, 'rgba(10,10,30,0.25)');
  ctx.restore();
  // Brass cap.
  poly(ctx, [450, 114, 510, 114, 496, 92, 464, 92], BRASS, 2.5);
  line(ctx, 480, 92, 480, 70, INK, 3);
  // The burner, seen through the glass.
  poly(ctx, [466, 250, 494, 250, 494, 280, 466, 280], lit ? '#fff' : '#2c3448', 2);
  if (!lit) ellipse(ctx, 480, 246, 5, 3, '#1b1b22', 0);
}

function crank(ctx) {
  poly(ctx, [642, 330, 724, 330, 724, 424, 642, 424], '#5a3e2a', 2.8);
  ellipse(ctx, 683, 368, 24, 24, BRASS, 2.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, 683 + Math.cos(a) * 25, 368 + Math.sin(a) * 25, 3.5, 3.5, BRASS, 1.5);
  }
  ellipse(ctx, 660, 406, 11, 11, '#b9883a', 2);
  // Chain to the pedestal.
  for (let i = 0; i < 9; i++) ellipse(ctx, 560 + i * 9, 390 - Math.sin(i / 3) * 5, 4, 2.5, '#8a8a98', 1.2);
}

export function paintLamproomBackground(ctx, state) {
  windows(ctx);
  floor(ctx);
  lens(ctx, state);
  crank(ctx);
}

/** The crank handle angle comes from the clock once the lens is turning. */
export function paintLamproomLive(ctx, t, state) {
  fogBand(ctx, 318, 26, t, 7, 0.28);
  fogBand(ctx, 270, 20, t + 70, -5, 0.18);
  // The lost ferry in the right window: brighter and closer once the light turns.
  const home = state.flags.lensTurning;
  const fx = home ? 820 - Math.min(t % 1000, 12) * 4 : 838 + Math.sin(t * 0.3) * 30;
  const fy = home ? 300 : 286;
  ellipse(ctx, fx, fy, home ? 4 : 2.5, home ? 4 : 2.5, '#fff1c8', 0);
  glow(ctx, fx, fy, home ? 40 : 20, 'rgba(255,220,150,0.8)', 0.6 + 0.3 * Math.sin(t * 2.6));
  // Crank handle.
  const a = home ? t * 3 : 0.6;
  line(ctx, 683, 368, 683 + Math.cos(a) * 30, 368 + Math.sin(a) * 30, INK, 6);
  line(ctx, 683, 368, 683 + Math.cos(a) * 30, 368 + Math.sin(a) * 30, BRASS, 3);
  ellipse(ctx, 683 + Math.cos(a) * 30, 368 + Math.sin(a) * 30, 6, 6, '#6a4a2e', 2);
  if (state.flags.lampLit) {
    const flick = 0.92 + Math.sin(t * 11) * 0.05;
    glow(ctx, LAMP_CENTRE.x, LAMP_CENTRE.y, 260, 'rgba(255,220,140,0.75)', flick);
    glow(ctx, LAMP_CENTRE.x, 266, 60, 'rgba(255,255,230,1)', 1);
    if (home) beam(ctx, t);
  }
}

/** The sweeping beam: a wedge of light that swings across the windows. */
function beam(ctx, t) {
  const swing = Math.sin(t * 1.1);
  const len = 620;
  const dir = swing >= 0 ? 1 : -1;
  const spread = 0.25 + 0.75 * Math.abs(swing);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(LAMP_CENTRE.x, 0, LAMP_CENTRE.x + dir * len, 0);
  g.addColorStop(0, 'rgba(255,236,170,0.55)');
  g.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = g;
  path(ctx, [LAMP_CENTRE.x, LAMP_CENTRE.y, LAMP_CENTRE.x + dir * len * spread, LAMP_CENTRE.y - 110, LAMP_CENTRE.x + dir * len * spread, LAMP_CENTRE.y + 70]);
  ctx.fill();
  ctx.restore();
}
