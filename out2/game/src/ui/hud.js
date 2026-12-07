// The strip under the scene: the inventory slots on the left, and on the right the sentence
// line (what the cursor would do) above the keeper's four tasks as four little lamps.

import { drawItemIcon } from '../art/icons.js';
import { ellipse, fillRect, glow, line, roundRect, vgrad } from '../art/paint.js';
import { AMBER, CREAM, FONT_SERIF, GOLD, INK } from '../art/palette.js';
import { itemName } from '../logic/items.js';
import { INVENTORY_SLOTS } from '../logic/inventory.js';
import { tasks } from '../logic/savestate.js';

export const HUD_Y = 500;
const SLOT = 78;

/** The rectangle of inventory slot `i` in screen space. */
export function slotRect(i) {
  return [14 + i * (SLOT + 6), HUD_Y + 11, SLOT, SLOT];
}

export function slotAt(x, y) {
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const [sx, sy, w, h] = slotRect(i);
    if (x >= sx && x <= sx + w && y >= sy && y <= sy + h) return i;
  }
  return -1;
}

function lampIcon(ctx, x, y, lit) {
  ctx.save();
  if (lit) glow(ctx, x, y, 18, 'rgba(255,200,100,0.9)', 0.9);
  ellipse(ctx, x, y, 7, 9, lit ? GOLD : '#3a3446', 2);
  fillRect(ctx, x - 6, y - 14, 12, 4, '#5a4a3a');
  fillRect(ctx, x - 6, y + 8, 12, 4, '#5a4a3a');
  ctx.restore();
}

export function drawHud(ctx, state, { sentence, hoverSlot = -1 }) {
  fillRect(ctx, 0, HUD_Y, 960, 100, vgrad(ctx, HUD_Y, 600, [[0, '#2c2129'], [1, '#141019']]));
  line(ctx, 0, HUD_Y + 1, 960, HUD_Y + 1, '#8a6a3a', 3);
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const [x, y, w, h] = slotRect(i);
    const id = state.inventory[i];
    const held = id && state.selected === id;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = held ? '#5a4020' : i === hoverSlot && id ? '#40323a' : '#2a2128';
    ctx.fill();
    ctx.lineWidth = held ? 3.5 : 2;
    ctx.strokeStyle = held ? GOLD : '#5d4a44';
    ctx.stroke();
    ctx.font = `bold 11px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(244,228,193,0.45)';
    ctx.fillText(String(i + 1), x + 6, y + 14);
    if (id) {
      drawItemIcon(ctx, id, x + w / 2, y + h / 2 - 7, 62, state);
      ctx.font = `bold 12px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = CREAM;
      ctx.fillText(itemName(id, state), x + w / 2, y + h - 6);
      ctx.textAlign = 'left';
    }
  }
  // Sentence line.
  const rx = 530;
  ctx.font = `bold 21px ${FONT_SERIF}`;
  ctx.fillStyle = state.selected ? GOLD : CREAM;
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.strokeText(sentence, rx, HUD_Y + 34);
  ctx.fillText(sentence, rx, HUD_Y + 34);
  // The keeper's tasks as four lamps, with the next one named.
  const list = tasks(state);
  list.forEach((tk, i) => lampIcon(ctx, rx + 10 + i * 26, HUD_Y + 64, tk.done));
  const next = list.find((tk) => !tk.done);
  ctx.font = `italic 15px ${FONT_SERIF}`;
  ctx.fillStyle = next ? '#d8c8a8' : AMBER;
  ctx.fillText(next ? `Next: ${next.label}` : 'The light is turning.', rx + 112, HUD_Y + 69);
  ctx.font = `11px ${FONT_SERIF}`;
  ctx.fillStyle = 'rgba(244,228,193,0.5)';
  ctx.fillText('Right-click: look · Tab: hotspots · 1-6 / I: items · Esc: menu', rx, HUD_Y + 93);
}
