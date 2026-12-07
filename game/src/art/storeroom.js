// The oil store at the foot of the tower: round stone walls, a hanging lamp over the two
// barrels (the focal point, since choosing between them is the puzzle), Abel's desk and his
// logbook, and the spiral stair climbing out of sight.

import { ellipse, fillRect, glow, inked, line, path, poly, roundRect, seeded, vgrad } from './paint.js';
import { AMBER, BRASS, CREAM, INK, STONE_DARK, WOOD, WOOD_DARK, WOOD_LIGHT } from './palette.js';

function walls(ctx) {
  fillRect(ctx, 0, 0, 960, 410, vgrad(ctx, 0, 410, [[0, '#211d33'], [0.6, '#3a3452'], [1, '#4a4060']]));
  // Curved stone courses: the room is round.
  const rnd = seeded(21);
  for (let row = 0; row < 14; row++) {
    const y = 18 + row * 30;
    ctx.beginPath();
    ctx.moveTo(0, y + 10);
    ctx.quadraticCurveTo(480, y - 12, 960, y + 10);
    ctx.strokeStyle = 'rgba(15,12,25,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let x = (row % 2) * 40 + rnd() * 20; x < 960; x += 70 + rnd() * 30) {
      const yy = y + 10 - 22 * (1 - ((x - 480) / 480) ** 2);
      line(ctx, x, yy, x, yy + 28, 'rgba(15,12,25,0.45)', 2);
      fillRect(ctx, x + 4, yy + 3, 30, 2, 'rgba(255,220,180,0.05)');
    }
  }
}

function floor(ctx) {
  fillRect(ctx, 0, 404, 960, 96, vgrad(ctx, 404, 500, [[0, '#2c2638'], [1, '#463b4a']]));
  let y = 412;
  let gap = 12;
  while (y < 500) {
    line(ctx, 0, y, 960, y, 'rgba(10,8,18,0.6)', 1.5);
    y += gap;
    gap *= 1.25;
  }
  for (let x = -400; x < 1400; x += 90) line(ctx, 480 + (x - 480) * 0.55, 404, x, 500, 'rgba(10,8,18,0.5)', 1.5);
  poly(ctx, [0, 398, 960, 398, 960, 408, 0, 408], '#2a2434', 0);
}

function door(ctx) {
  ctx.beginPath();
  ctx.moveTo(32, 414);
  ctx.lineTo(32, 262);
  ctx.quadraticCurveTo(76, 196, 120, 262);
  ctx.lineTo(120, 414);
  ctx.closePath();
  inked(ctx, '#27365a', 3);
  ctx.save();
  ctx.clip();
  fillRect(ctx, 30, 200, 92, 220, vgrad(ctx, 200, 414, [[0, '#2b3462'], [1, '#6d4a6a']]));
  ellipse(ctx, 70, 300, 30, 6, 'rgba(200,210,220,0.3)', 0);
  ctx.restore();
  poly(ctx, [120, 414, 120, 262, 140, 250, 140, 420], WOOD, 2.5);
  line(ctx, 130, 280, 130, 410, WOOD_DARK, 2);
}

function hookAndCoat(ctx, state) {
  // Abel's coat on its peg: he left in a hurry.
  line(ctx, 168, 150, 176, 150, INK, 4);
  poly(ctx, [158, 152, 186, 152, 196, 262, 150, 262], '#2e4a72', 2.5);
  poly(ctx, [168, 152, 176, 152, 172, 200], '#1f3354', 0);
  // The oil can's hook.
  line(ctx, 228, 196, 228, 212, INK, 3);
  ctx.beginPath();
  ctx.arc(232, 214, 5, Math.PI, Math.PI * 2.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!state.flags.tookCan) drawCan(ctx, 228, 248);
}

/** The oil can, also used by the inventory icon. */
export function drawCan(ctx, x, y, s = 1, fill = '#8a97a6') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  poly(ctx, [-18, -22, 18, -22, 20, 30, -20, 30], fill, 2.5);
  ellipse(ctx, 0, -22, 18, 6, '#a9b5c2', 2.2);
  poly(ctx, [16, -2, 46, -30, 50, -26, 20, 10], fill, 2.2);
  ctx.beginPath();
  ctx.arc(-4, -32, 12, Math.PI, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  line(ctx, -16, 4, 16, 4, 'rgba(20,20,30,0.4)', 3);
  ctx.restore();
}

function barrel(ctx, cx, emblem, label) {
  const top = 296;
  const bot = 428;
  path(ctx, [cx - 42, top + 10, cx + 42, top + 10, cx + 48, (top + bot) / 2, cx + 42, bot - 6, cx - 42, bot - 6, cx - 48, (top + bot) / 2]);
  inked(ctx, WOOD_LIGHT, 3);
  for (const dx of [-26, -9, 9, 26]) line(ctx, cx + dx, top + 12, cx + dx * 1.1, bot - 8, WOOD, 2);
  for (const y of [top + 26, bot - 24]) line(ctx, cx - 45, y, cx + 45, y, '#3b3036', 5);
  ellipse(ctx, cx, top + 10, 42, 10, '#7a5236', 2.5);
  // Painted emblem on a cream roundel.
  ellipse(ctx, cx, 360, 26, 26, CREAM, 2.5);
  emblem(ctx, cx, 360);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.fillText(label, cx, 404);
  ctx.textAlign = 'left';
  // A tap.
  poly(ctx, [cx - 6, bot - 22, cx + 6, bot - 22, cx + 6, bot - 10, cx - 6, bot - 10], BRASS, 2);
}

const flower = (ctx, x, y) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 10, y + Math.sin(a) * 10, 7, 7, '#f6c63a', 1.8);
  }
  ellipse(ctx, x, y, 6, 6, '#c9711f', 1.8);
};

const fish = (ctx, x, y) => {
  path(ctx, [x - 18, y, x - 4, y - 10, x + 10, y - 6, x + 16, y, x + 10, y + 6, x - 4, y + 10]);
  inked(ctx, '#6d8fa6', 2);
  poly(ctx, [x + 14, y, x + 24, y - 9, x + 24, y + 9], '#6d8fa6', 2);
  ellipse(ctx, x - 9, y - 2, 2, 2, INK, 0);
};

function desk(ctx) {
  poly(ctx, [566, 344, 728, 344, 728, 356, 566, 356], WOOD_LIGHT, 2.5);
  poly(ctx, [576, 356, 588, 356, 588, 426, 576, 426], WOOD, 2.2);
  poly(ctx, [706, 356, 718, 356, 718, 426, 706, 426], WOOD, 2.2);
  // The open logbook.
  poly(ctx, [592, 342, 646, 334, 650, 342, 596, 348], CREAM, 2);
  poly(ctx, [650, 342, 700, 330, 706, 338, 654, 348], '#efdcb4', 2);
  for (let i = 0; i < 4; i++) {
    line(ctx, 600 + i * 2, 340 - i * 1.2 + 1, 638 + i * 2, 335 - i * 1.2 + 1, 'rgba(40,30,30,0.5)', 1);
    line(ctx, 660 + i * 2, 340 - i * 2.2, 696 + i * 2, 332 - i * 2.2, 'rgba(40,30,30,0.5)', 1);
  }
  // Candle stub.
  poly(ctx, [710, 318, 720, 318, 720, 344, 710, 344], CREAM, 2);
  ellipse(ctx, 715, 312, 3, 6, AMBER, 0);
}

function windowPane(ctx) {
  ctx.beginPath();
  ctx.moveTo(604, 228);
  ctx.lineTo(604, 150);
  ctx.quadraticCurveTo(646, 100, 688, 150);
  ctx.lineTo(688, 228);
  ctx.closePath();
  ctx.save();
  inked(ctx, '#2a3a66', 3);
  ctx.clip();
  fillRect(ctx, 600, 100, 92, 130, vgrad(ctx, 110, 228, [[0, '#2d2f63'], [0.6, '#6d4a72'], [1, '#c27a62']]));
  poly(ctx, [604, 210, 688, 204, 688, 230, 604, 230], '#1d3346', 0);
  ctx.restore();
  line(ctx, 646, 120, 646, 228, INK, 3);
  line(ctx, 604, 176, 688, 176, INK, 3);
  poly(ctx, [598, 226, 694, 226, 698, 236, 594, 236], '#6e6a80', 2);
}

function stairs(ctx) {
  // A stone newel and wooden wedge steps spiralling up out of the frame.
  poly(ctx, [880, 0, 914, 0, 914, 420, 880, 420], STONE_DARK, 2.5);
  for (let i = 0; i < 11; i++) {
    const y = 412 - i * 32;
    const x = 770 + Math.sin(i * 0.55) * 30;
    poly(ctx, [x, y, 880, y - 8, 880, y + 6, x + 4, y + 14], i % 2 ? WOOD_LIGHT : '#a77548', 2.2);
    poly(ctx, [x + 4, y + 14, 880, y + 6, 880, y + 14, x + 8, y + 22], WOOD_DARK, 0);
  }
  line(ctx, 776, 420, 790, 60, '#3a2a22', 4);
  for (let i = 0; i < 8; i++) line(ctx, 778 + i * 1.6, 410 - i * 46, 800, 400 - i * 46, '#3a2a22', 2);
}

function shelf(ctx) {
  poly(ctx, [300, 150, 500, 150, 500, 160, 300, 160], WOOD, 2.2);
  const jars = [[318, '#6f8f6a'], [346, '#a98a4a'], [372, '#5f7a9a'], [450, '#8a5a4a']];
  for (const [x, c] of jars) {
    roundRect(ctx, x - 10, 118, 20, 32, 4);
    inked(ctx, c, 2);
  }
  // A spare lens prism, gleaming.
  poly(ctx, [404, 150, 418, 118, 432, 150], '#bfe3ef', 2);
}

export function paintStoreroomBackground(ctx, state) {
  walls(ctx);
  floor(ctx);
  door(ctx);
  windowPane(ctx);
  shelf(ctx);
  hookAndCoat(ctx, state);
  barrel(ctx, 334, flower, 'COLZA');
  barrel(ctx, 446, fish, 'FISH');
  desk(ctx);
  stairs(ctx);
  // Hanging lamp over the barrels.
  line(ctx, 390, 0, 390, 186, INK, 2.5);
  poly(ctx, [376, 186, 404, 186, 400, 212, 380, 212], '#ffe39a', 2.5);
  poly(ctx, [372, 188, 408, 188, 390, 176], '#2a2838', 2);
}

export function paintStoreroomLive(ctx, t) {
  const flick = 0.9 + Math.sin(t * 7) * 0.05 + Math.sin(t * 19) * 0.04;
  glow(ctx, 390, 200, 260, 'rgba(255,170,80,0.55)', flick);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ellipse(ctx, 390, 430, 190, 30, 'rgba(255,170,90,0.12)', 0);
  ctx.restore();
  glow(ctx, 715, 312, 50, 'rgba(255,180,90,0.7)', flick);
}

