// Gullmere Quay at dusk. The focal point is the dark lighthouse against the setting sun, the
// goal of the whole story; the quay's own lamp and Hesk's boat lantern are the only other
// warm lights. Static layers are painted once into a cache; `paintQuayLive` adds what moves.

import { ellipse, fillRect, fogBand, glow, line, path, inked, poly, seeded, vgrad } from './paint.js';
import { drawNest } from './characters.js';
import {
  AMBER, CREAM, DUSK, INK, MAUVE, NIGHT, ROSE, RUST, SEA_DEEP, STONE, STONE_DARK, WOOD, WOOD_DARK, WOOD_LIGHT,
} from './palette.js';

const HORIZON = 236;
const QUAY_TOP = 372;

function sky(ctx) {
  fillRect(ctx, 0, 0, 960, HORIZON + 2, vgrad(ctx, 0, HORIZON, [
    [0, NIGHT], [0.42, DUSK], [0.68, MAUVE], [0.88, ROSE], [1, AMBER],
  ]));
  const rnd = seeded(7);
  ctx.fillStyle = 'rgba(255,240,210,0.8)';
  for (let i = 0; i < 40; i++) {
    const x = rnd() * 960;
    const y = rnd() * 90;
    ctx.fillRect(x, y, rnd() < 0.2 ? 2 : 1, rnd() < 0.2 ? 2 : 1);
  }
  glow(ctx, 168, HORIZON, 330, 'rgba(255,170,80,0.55)');
  ellipse(ctx, 168, HORIZON - 4, 38, 38, '#ffe39a', 0);
  // Long dusk clouds, lit from below.
  const cloud = (x, y, w, dark, lit) => {
    poly(ctx, [x, y, x + w * 0.2, y - 10, x + w * 0.55, y - 14, x + w, y - 4, x + w * 0.9, y + 6, x + 10, y + 7], dark, 0);
    poly(ctx, [x + 12, y + 3, x + w * 0.85, y + 1, x + w * 0.88, y + 6, x + 14, y + 7], lit, 0);
  };
  cloud(250, 70, 300, '#4a3d6e', '#8c5a7c');
  cloud(600, 120, 340, '#5a4474', '#b86a6c');
  cloud(-40, 150, 230, '#6a4a74', '#d98466');
  cloud(380, 175, 260, '#7a5274', '#e5946a');
}

function sea(ctx) {
  // Far headland with Gullmere's houses, and the Teeth rocks out in the water.
  poly(ctx, [600, HORIZON + 1, 660, 206, 720, 196, 790, 186, 860, 178, 960, 172, 960, HORIZON + 1], '#2c264a', 0);
  const rnd = seeded(11);
  for (let i = 0; i < 9; i++) {
    const hx = 680 + i * 30 + rnd() * 8;
    const hy = 214 - i * 3.5;
    poly(ctx, [hx, hy, hx + 9, hy - 8, hx + 18, hy, hx + 18, hy + 12, hx, hy + 12], '#3a3158', 0);
    if (rnd() < 0.7) fillRect(ctx, hx + 6, hy + 3, 4, 4, '#ffcf73');
  }
  fillRect(ctx, 0, HORIZON, 960, QUAY_TOP - HORIZON, vgrad(ctx, HORIZON, QUAY_TOP, [
    [0, '#b06a62'], [0.12, '#5a4a70'], [0.5, '#2c4a62'], [1, SEA_DEEP],
  ]));
  // The sun's road on the water.
  for (let i = 0; i < 16; i++) {
    const y = HORIZON + 4 + i * 8;
    const w = 50 - i * 2 + (i % 3) * 8;
    fillRect(ctx, 168 - w / 2 + ((i * 37) % 13) - 6, y, w, 2, `rgba(255,210,130,${0.75 - i * 0.04})`);
  }
  poly(ctx, [560, 252, 572, 238, 580, 246, 592, 232, 604, 250, 620, 242, 634, 256], '#1d1a30', 0);
  poly(ctx, [700, 248, 712, 238, 724, 250], '#1d1a30', 0);
}

function lighthouse(ctx, state) {
  // Rocks the tower stands on.
  poly(ctx, [0, 300, 30, 270, 76, 262, 210, 266, 262, 290, 290, 330, 300, 380, 0, 400], STONE_DARK, 2.5);
  poly(ctx, [20, 286, 70, 270, 120, 274, 100, 292, 40, 300], STONE, 0);
  poly(ctx, [200, 276, 250, 294, 270, 330, 236, 312], STONE, 0);
  // Tower: tapered, cream with rust bands, rim-lit on the sunset side.
  path(ctx, [84, 300, 200, 300, 182, 64, 102, 64]);
  inked(ctx, CREAM, 3);
  ctx.save();
  path(ctx, [84, 300, 200, 300, 182, 64, 102, 64]);
  ctx.clip();
  for (const [y0, y1] of [[96, 130], [176, 210], [256, 290]]) fillRect(ctx, 60, y0, 180, y1 - y0, RUST);
  fillRect(ctx, 150, 50, 60, 260, 'rgba(40,30,70,0.42)');
  fillRect(ctx, 84, 50, 14, 260, 'rgba(255,200,120,0.35)');
  ctx.restore();
  path(ctx, [84, 300, 200, 300, 182, 64, 102, 64]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  fillRect(ctx, 134, 148, 14, 22, '#2a2640');
  fillRect(ctx, 136, 228, 14, 22, '#2a2640');
  // Gallery and lantern room.
  poly(ctx, [82, 58, 202, 58, 198, 70, 86, 70], '#2a2640', 2.5);
  for (let x = 90; x <= 194; x += 13) line(ctx, x, 58, x, 46, INK, 2);
  line(ctx, 86, 46, 198, 46, INK, 2.5);
  const lit = state.flags.lampLit;
  poly(ctx, [110, 58, 174, 58, 174, 24, 110, 24], lit ? '#ffe9a8' : '#2d3a5c', 2.5);
  for (const x of [126, 142, 158]) line(ctx, x, 24, x, 58, INK, 2);
  if (!lit) line(ctx, 114, 52, 124, 30, 'rgba(255,210,160,0.35)', 3);
  ctx.beginPath();
  ctx.moveTo(104, 26);
  ctx.quadraticCurveTo(142, -6, 180, 26);
  ctx.closePath();
  inked(ctx, RUST, 2.5);
  line(ctx, 142, 6, 142, -6, INK, 3);
  // Door: arched, planked; ajar and warm inside once unlocked.
  const open = state.flags.doorUnlocked;
  ctx.beginPath();
  ctx.moveTo(114, 398);
  ctx.lineTo(114, 314);
  ctx.quadraticCurveTo(141, 280, 168, 314);
  ctx.lineTo(168, 398);
  ctx.closePath();
  inked(ctx, open ? '#ffbf6a' : WOOD, 3);
  if (open) {
    poly(ctx, [114, 398, 114, 314, 132, 300, 132, 392], WOOD_DARK, 2.5);
    glow(ctx, 150, 360, 90, 'rgba(255,170,80,0.5)');
  } else {
    for (const x of [127, 141, 155]) line(ctx, x, 302, x, 398, WOOD_DARK, 2);
    line(ctx, 116, 330, 166, 330, '#2b2433', 4);
    line(ctx, 116, 376, 166, 376, '#2b2433', 4);
    ellipse(ctx, 160, 356, 3.5, 3.5, '#d1a24a', 1.5);
  }
  // Steps down to the quay.
  poly(ctx, [104, 398, 178, 398, 186, 410, 98, 410], '#6e6a80', 2);
  poly(ctx, [96, 410, 190, 410, 198, 422, 90, 422], '#7d7890', 2);
}

function quayDeck(ctx) {
  fillRect(ctx, 0, QUAY_TOP, 960, 500 - QUAY_TOP, vgrad(ctx, QUAY_TOP, 500, [
    [0, '#4c3328'], [0.4, WOOD], [1, '#7d5238'],
  ]));
  // Planks: seams that widen toward the viewer.
  let y = QUAY_TOP + 10;
  let gap = 9;
  const rnd = seeded(3);
  while (y < 500) {
    line(ctx, 0, y, 960, y, 'rgba(30,18,16,0.55)', 1.6);
    const step = 60 + gap * 9;
    for (let x = rnd() * step; x < 960; x += step) line(ctx, x, y, x, y + gap, 'rgba(30,18,16,0.5)', 1.4);
    fillRect(ctx, 0, y + 1, 960, 1, 'rgba(255,200,150,0.06)');
    y += gap;
    gap *= 1.16;
  }
  // The deck's sea edge: a heavy beam and piles.
  poly(ctx, [0, QUAY_TOP - 8, 960, QUAY_TOP - 8, 960, QUAY_TOP + 4, 0, QUAY_TOP + 4], WOOD_DARK, 2.5);
  for (let x = 250; x < 960; x += 95) poly(ctx, [x, QUAY_TOP - 16, x + 14, QUAY_TOP - 16, x + 14, QUAY_TOP + 2, x, QUAY_TOP + 2], WOOD_LIGHT, 2);
}

function props(ctx) {
  // Lamp post on the quay.
  poly(ctx, [294, 420, 306, 420, 304, 262, 296, 262], '#2a2838', 2.5);
  poly(ctx, [284, 424, 316, 424, 312, 414, 288, 414], '#2a2838', 2);
  poly(ctx, [286, 262, 314, 262, 318, 236, 282, 236], '#ffdf96', 2.5);
  poly(ctx, [280, 238, 320, 238, 300, 222], '#2a2838', 2.5);
  // Lobster pots and crates at the back of the deck.
  poly(ctx, [566, 330, 628, 330, 628, 378, 566, 378], WOOD_LIGHT, 2.5);
  line(ctx, 566, 354, 628, 354, WOOD_DARK, 2);
  line(ctx, 572, 334, 622, 374, WOOD_DARK, 2);
  ctx.beginPath();
  ctx.moveTo(630, 378);
  ctx.quadraticCurveTo(660, 318, 690, 378);
  ctx.closePath();
  inked(ctx, '#7f6a4c', 2.5);
  for (const x of [644, 660, 676]) line(ctx, x, 340, x, 376, '#4e3e2a', 1.8);
  // Coiled rope.
  for (let r = 18; r > 4; r -= 5) ellipse(ctx, 400, 404, r, r * 0.35, r % 2 ? '#b99b68' : '#a38652', 1.8);
  // The Bosun's post.
  poly(ctx, [484, 306, 516, 306, 518, 424, 482, 424], WOOD_LIGHT, 2.8);
  fillRect(ctx, 504, 308, 10, 114, 'rgba(40,20,20,0.35)');
  for (const y of [350, 362]) line(ctx, 480, y, 520, y + 4, '#c2a46c', 4);
  fillRect(ctx, 486, 330, 3, 60, 'rgba(255,255,255,0.35)'); // gull streaks
}

function boat(ctx, state) {
  // Hesk's rowboat, the Little Bother, moored beyond the deck edge.
  poly(ctx, [880, 384, 888, 384, 886, 150, 882, 150], '#3a2a22', 2.2);
  line(ctx, 884, 236, 918, 240, '#3a2a22', 3);
  path(ctx, [812, 340, 960, 334, 960, 366, 936, 384, 836, 380]);
  inked(ctx, '#2f6d74', 3);
  line(ctx, 816, 348, 960, 344, CREAM, 3);
  ctx.font = 'italic bold 11px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText('LITTLE BOTHER', 860, 372);
  // Boat lantern on the yard: the wick Tamsin will need.
  line(ctx, 914, 240, 914, 254, INK, 2);
  poly(ctx, [906, 254, 922, 254, 920, 274, 908, 274], state.flags.gotWick ? '#4d4a5c' : '#ffe2a0', 2.2);
  poly(ctx, [904, 252, 924, 252, 914, 246], '#2a2838', 2);
}

function bucket(ctx) {
  poly(ctx, [826, 420, 866, 420, 862, 458, 830, 458], '#6f7f86', 2.5);
  line(ctx, 826, 432, 866, 432, '#4b575e', 2.5);
  line(ctx, 828, 448, 864, 448, '#4b575e', 2.5);
  // Herring tails poking out.
  poly(ctx, [836, 420, 842, 404, 848, 420], '#c8d4dc', 2);
  poly(ctx, [850, 420, 858, 400, 862, 420], '#b4c2cc', 2);
  poly(ctx, [838, 404, 834, 396, 846, 398], '#c8d4dc', 1.5);
  poly(ctx, [856, 400, 852, 392, 864, 394], '#b4c2cc', 1.5);
}

/** The still parts of the quay, painted once per state change into a cache canvas. */
export function paintQuayBackground(ctx, state) {
  sky(ctx);
  sea(ctx);
  lighthouse(ctx, state);
  quayDeck(ctx);
  props(ctx);
  boat(ctx, state);
  bucket(ctx);
}

/** What moves on the quay: glints, fog, the lost ferry's light, lamp flicker, the nest. */
export function paintQuayLive(ctx, t, state) {
  // Glints on the water.
  for (let i = 0; i < 14; i++) {
    const x = (i * 71 + t * (8 + (i % 3) * 4)) % 960;
    const y = 262 + ((i * 29) % 100);
    fillRect(ctx, x, y, 14 + (i % 4) * 6, 2, 'rgba(200,220,255,0.18)');
  }
  // The Marigold, lost: a small light that wanders in the fog.
  const fx = 470 + Math.sin(t * 0.21) * 40;
  const fy = 252 + Math.sin(t * 0.9) * 1.5;
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.6);
  ellipse(ctx, fx, fy, 2.5, 2.5, '#fff1c8', 0);
  glow(ctx, fx, fy, 18, 'rgba(255,220,150,0.8)', pulse * 0.6);
  fogBand(ctx, 250, 26, t, 9, 0.22);
  fogBand(ctx, 318, 30, t + 40, -6, 0.16);
  // The quay lamp and the boat lantern.
  const flick = 0.85 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  glow(ctx, 300, 250, 120, 'rgba(255,190,100,0.6)', flick);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ellipse(ctx, 300, 430, 120, 26, 'rgba(255,170,90,0.10)', 0);
  ctx.restore();
  if (!state.flags.gotWick) glow(ctx, 914, 264, 70, 'rgba(255,190,100,0.6)', flick);
  if (state.flags.lampLit) glow(ctx, 142, 40, 120, 'rgba(255,230,150,0.9)', 1);
  if (state.flags.doorUnlocked) glow(ctx, 141, 360, 60, 'rgba(255,170,80,0.4)', flick);
  drawNest(ctx, 500, 304, t, !state.flags.gullFed);
  // Water slapping the piles.
  for (let x = 256; x < 960; x += 95) {
    const k = Math.sin(t * 2 + x) * 2;
    line(ctx, x - 6, QUAY_TOP - 18 + k, x + 20, QUAY_TOP - 18 + k, 'rgba(210,230,255,0.35)', 2);
  }
}

export const QUAY_SPOTS = {
  hesk: { x: 762, y: 446, face: -1 },
  bosun: { x: 500, y: 300, face: 1 },
  bosunMast: { x: 884, y: 152, face: -1 },
};

