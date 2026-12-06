// Finding the hotspot under the pointer and deciding what clicking it means: the verb the
// context cursor shows before the click is the verb the click performs.

import { SCENES } from './scenes.js';
import { itemName } from './items.js';

export function activeHotspots(state, sceneId = state.scene) {
  return SCENES[sceneId].hotspots.filter((h) => !h.when || h.when(state));
}

export function hotspotById(state, id) {
  return activeHotspots(state).find((h) => h.id === id) ?? null;
}

export function contains(h, x, y) {
  const [hx, hy, hw, hh] = h.rect;
  return x >= hx && x <= hx + hw && y >= hy && y <= hy + hh;
}

export function hotspotAt(state, x, y) {
  return activeHotspots(state).find((h) => contains(h, x, y)) ?? null;
}

/**
 * The verb a left click performs: 'item' with an item in hand, 'talk' for people,
 * 'exit' for ways out, 'use' for things, 'walk' on bare floor.
 */
export function verbFor(h, state) {
  if (!h) return 'walk';
  if (state.selected) return 'item';
  if (h.kind === 'npc') return 'talk';
  if (h.kind === 'exit') return 'exit';
  return 'use';
}

/** The sentence line under the scene: "Use Brass Key on Lighthouse Door", "Talk to Old Hesk"... */
export function sentenceFor(h, verb, state) {
  const held = state.selected ? itemName(state.selected, state) : '';
  if (!h) return held ? `Use ${held} on ...` : 'Walk';
  switch (verb) {
    case 'item': return `Use ${held} on ${h.name}`;
    case 'talk': return `Talk to ${h.name}`;
    case 'exit': return h.name.startsWith('Out') || h.name.includes('Up') || h.name.includes('Down') ? h.name : `Go through ${h.name}`;
    case 'look': return `Look at ${h.name}`;
    default: return `Use ${h.name}`;
  }
}
