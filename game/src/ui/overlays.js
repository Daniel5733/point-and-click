// Panels drawn over the scene: the conversation topics, Abel's logbook page, the Esc menu,
// the title card and the ending card.

import { fillRect, glow, roundRect, vgrad } from '../art/paint.js';
import { AMBER, CREAM, FONT_SERIF, GOLD, INK } from '../art/palette.js';
import { epilogue } from '../logic/ending.js';
import { wrapText } from './speech.js';

const TOPIC_H = 31;

/** Topic rows sit over the inventory strip, growing upward. */
export function topicRect(i, n) {
  const top = 600 - 14 - Math.max(n, 4) * TOPIC_H;
  return [150, top + i * TOPIC_H, 520, TOPIC_H - 3];
}

export function topicAt(x, y, n) {
  for (let i = 0; i < n; i++) {
    const [tx, ty, w, h] = topicRect(i, n);
    if (x >= tx && x <= tx + w && y >= ty && y <= ty + h) return i;
  }
  return -1;
}

function panel(ctx, x, y, w, h, fill = '#16111c') {
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#8a6a3a';
  ctx.stroke();
}

export function drawTopics(ctx, topics, hover, who, memories = []) {
  const n = topics.length;
  const [, top] = topicRect(0, n);
  panel(ctx, 10, top - 12, 940, 600 - top + 6);
  ctx.font = `italic 15px ${FONT_SERIF}`;
  ctx.fillStyle = '#c9b48a';
  ctx.fillText(`Talking to`, 26, top + 14);
  ctx.font = `bold 19px ${FONT_SERIF}`;
  ctx.fillStyle = '#ff9f86';
  ctx.fillText(who, 26, top + 38);
  // What she remembers, in its own column.
  ctx.fillStyle = 'rgba(255,159,134,0.12)';
  roundRect(ctx, 690, top - 4, 250, 600 - top - 6, 8);
  ctx.fill();
  ctx.font = `bold 17px ${FONT_SERIF}`;
  ctx.fillStyle = '#ff9f86';
  ctx.fillText('She remembers you:', 702, top + 17);
  ctx.font = `bold italic 17px ${FONT_SERIF}`;
  ctx.fillStyle = CREAM;
  memories.slice(-4).forEach((m, i) => ctx.fillText(`· ${m}`, 702, top + 42 + i * 24));
  topics.forEach((tp, i) => {
    const [x, y, w, h] = topicRect(i, n);
    if (i === hover) {
      roundRect(ctx, x - 6, y, w, h, 6);
      ctx.fillStyle = 'rgba(242,164,60,0.22)';
      ctx.fill();
    }
    ctx.font = `bold 19px ${FONT_SERIF}`;
    ctx.fillStyle = i === hover ? GOLD : tp.fresh ? CREAM : 'rgba(244,228,193,0.55)';
    ctx.fillText(`${i + 1}.  ${tp.text}`, x, y + 21);
    if (tp.fresh) {
      ctx.beginPath();
      ctx.arc(x - 14, y + 14, 4, 0, Math.PI * 2);
      ctx.fillStyle = AMBER;
      ctx.fill();
    }
  });
}

export const LOGBOOK = {
  title: 'Keeper\'s Rules, kept by A. Mair',
  lines: [
    'I. The lamp drinks flowers, never fish. Fish oil smokes the glass black.',
    'II. Spare wick lent to Hesk for the Little Bother\'s lantern. Fetch it back.',
    'III. Light first, then wind the clockwork. A light that stands still is only a star.',
  ],
  last: 'Last entry: Fever. Off to the mainland doctor. Tamsin keeps the light. A.',
};

export function drawPage(ctx) {
  const x = 40;
  const y = 30;
  const w = 500;
  const h = 300;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(-0.015);
  ctx.translate(-(x + w / 2), -(y + h / 2));
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#f3e3bd'], [1, '#e3c995']]);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = '#3a2418';
  ctx.font = `bold italic 22px ${FONT_SERIF}`;
  ctx.fillText(LOGBOOK.title, x + 24, y + 40);
  ctx.font = `italic 18px ${FONT_SERIF}`;
  let yy = y + 76;
  for (const l of LOGBOOK.lines) {
    for (const part of wrapText(ctx, l, w - 48)) {
      ctx.fillText(part, x + 24, yy);
      yy += 23;
    }
    yy += 8;
  }
  ctx.fillStyle = '#7a3a28';
  for (const part of wrapText(ctx, LOGBOOK.last, w - 48)) {
    ctx.fillText(part, x + 24, yy);
    yy += 23;
  }
  ctx.font = `13px ${FONT_SERIF}`;
  ctx.fillStyle = 'rgba(58,36,24,0.6)';
  ctx.fillText('click or press any key to close', x + w - 196, y + h - 12);
  ctx.restore();
}

export const MENU_ITEMS = ['Resume', 'Restart', 'Sound'];

export function menuRect(i) {
  return [360, 220 + i * 52, 240, 44];
}

export function drawMenu(ctx, hover, soundOn) {
  fillRect(ctx, 0, 0, 960, 600, 'rgba(10,8,18,0.72)');
  panel(ctx, 300, 130, 360, 360);
  ctx.textAlign = 'center';
  ctx.font = `bold 30px ${FONT_SERIF}`;
  ctx.fillStyle = GOLD;
  ctx.fillText('Paused', 480, 186);
  MENU_ITEMS.forEach((m, i) => {
    const [x, y, w, h] = menuRect(i);
    roundRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = i === hover ? 'rgba(242,164,60,0.3)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.font = `bold 21px ${FONT_SERIF}`;
    ctx.fillStyle = CREAM;
    const label = m === 'Sound' ? `Sound: ${soundOn ? 'on' : 'off'} (M)` : m === 'Restart' ? 'Restart (R)' : 'Resume (Esc)';
    ctx.fillText(label, x + w / 2, y + 29);
  });
  ctx.font = `14px ${FONT_SERIF}`;
  ctx.fillStyle = '#c9b48a';
  ctx.fillText('Arrows: pick a hotspot · Enter: use · L: look', 480, 412);
  ctx.fillText('Tab: show hotspots · 1-6 / I: items', 480, 434);
  ctx.fillText('Double-click: hurry there', 480, 456);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, hasSave, t) {
  fillRect(ctx, 0, 0, 960, 600, 'rgba(14,10,26,0.55)');
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.font = `italic 22px ${FONT_SERIF}`;
  ctx.fillStyle = '#e8c9a0';
  ctx.fillText('a point and click adventure in fog and lamplight', 600, 206);
  ctx.font = `bold 52px ${FONT_SERIF}`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.fillStyle = GOLD;
  ctx.strokeText('The Keeper of', 600, 110);
  ctx.fillText('The Keeper of', 600, 110);
  ctx.strokeText('Gullmere Light', 600, 162);
  ctx.fillText('Gullmere Light', 600, 162);
  ctx.font = `bold 24px ${FONT_SERIF}`;
  ctx.fillStyle = `rgba(244,228,193,${0.7 + 0.3 * Math.sin(t * 3)})`;
  const begin = hasSave ? 'Click to continue  ·  N for a new game' : 'Click or press Enter to begin';
  ctx.lineWidth = 5;
  ctx.strokeText(begin, 600, 256);
  ctx.fillText(begin, 600, 256);
  ctx.textAlign = 'left';
}

export function drawEnding(ctx, state) {
  const e = epilogue(state);
  panel(ctx, 24, 24, 360, 452, 'rgba(18,14,30,0.86)');
  glow(ctx, 204, 60, 120, 'rgba(255,200,110,0.4)');
  ctx.font = `bold 15px ${FONT_SERIF}`;
  ctx.fillStyle = AMBER;
  ctx.fillText('THE END', 44, 58);
  ctx.font = `bold 27px ${FONT_SERIF}`;
  ctx.fillStyle = GOLD;
  let y = 92;
  for (const l of wrapText(ctx, e.title, 320)) {
    ctx.fillText(l, 44, y);
    y += 32;
  }
  ctx.font = `italic 19px ${FONT_SERIF}`;
  ctx.fillStyle = '#ff9f86';
  y += 6;
  for (const l of wrapText(ctx, `Hesk: "${e.hesk}"`, 320)) {
    ctx.fillText(l, 44, y);
    y += 25;
  }
  y += 14;
  ctx.font = `bold 16px ${FONT_SERIF}`;
  ctx.fillStyle = CREAM;
  ctx.fillText('Keeper\'s log', 44, y);
  y += 26;
  ctx.font = `16px ${FONT_SERIF}`;
  for (const l of e.log) {
    ctx.fillText(`· ${l}`, 48, y);
    y += 24;
  }
  ctx.font = `bold 19px ${FONT_SERIF}`;
  ctx.fillStyle = GOLD;
  ctx.fillText('Play again: click or press R', 44, 452);
}
