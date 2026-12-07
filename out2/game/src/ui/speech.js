// Spoken lines: big outlined text over the speaker's head, in the speaker's colour, kept
// on screen and wrapped so it reads even on a thumbnail.

import { FONT_SERIF, INK, SPEAKER_COLOURS } from '../art/palette.js';

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Draw `text` said by `who`, its last line resting just above (x, y). */
export function drawSpeech(ctx, who, text, x, y) {
  ctx.save();
  ctx.font = `bold 24px ${FONT_SERIF}`;
  const lines = wrapText(ctx, text, 440);
  const lh = 29;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const cx = Math.min(950 - w / 2, Math.max(10 + w / 2, x));
  let top = y - lines.length * lh;
  if (top < 8) top = 8;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = INK;
  ctx.fillStyle = SPEAKER_COLOURS[who] ?? '#fff';
  lines.forEach((l, i) => {
    ctx.strokeText(l, cx, top + i * lh);
    ctx.fillText(l, cx, top + i * lh);
  });
  ctx.restore();
}
