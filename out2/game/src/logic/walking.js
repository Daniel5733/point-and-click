// Walking: keep targets on the floor, move Tamsin at a brisk pace, and size her by depth.

import { SCENES } from './scenes.js';

export const WALK_SPEED = 330; // scene pixels per second: brisk, so no click waits long

export function clampToFloor(sceneId, x, y) {
  const f = SCENES[sceneId].floor;
  return { x: Math.min(f.x1, Math.max(f.x0, x)), y: Math.min(f.y1, Math.max(f.y0, y)) };
}

/** Character scale at depth `y`: further up the floor is further away and smaller. */
export function depthScale(sceneId, y) {
  const s = SCENES[sceneId];
  const t = (y - s.floor.y0) / (s.floor.y1 - s.floor.y0);
  return s.depth[0] + (s.depth[1] - s.depth[0]) * Math.min(1, Math.max(0, t));
}

/**
 * Move `player` toward `target` for `dt` seconds. Returns true once she has arrived.
 * Facing follows the horizontal direction of travel.
 */
export function stepWalk(player, target, dt) {
  const dx = target.x - player.x;
  const dy = (target.y - player.y) * 1.6; // the floor is foreshortened, so depth costs more
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) > 2) player.face = dx > 0 ? 1 : -1;
  if (dist <= step || dist < 1) {
    player.x = target.x;
    player.y = target.y;
    return true;
  }
  player.x += (dx / dist) * step;
  player.y += (dy / 1.6 / dist) * step;
  return false;
}
