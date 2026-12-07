// What Tamsin carries and which item, if any, is in her hand.

export const INVENTORY_SLOTS = 6;

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((it) => it !== id);
  if (state.selected === id) state.selected = null;
}

/** Pick up an item to use it on something; picking the held item again puts it away. */
export function selectItem(state, id) {
  state.selected = state.selected === id || !hasItem(state, id) ? null : id;
}

/** The item in the slot at `index`, or null. */
export function itemInSlot(state, index) {
  return state.inventory[index] ?? null;
}
