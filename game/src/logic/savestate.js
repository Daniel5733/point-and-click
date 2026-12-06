// The save state: everything that makes one playthrough differ from another, small enough to
// keep in localStorage and to rebuild for a screenshot.

const SAVE_KEY = 'gullmere-light-save-v1';

export function newState() {
  return {
    scene: 'quay',
    player: { x: 330, y: 450, face: 1 },
    inventory: [],
    selected: null,
    // Story memory: what Tamsin has done and what she has been told.
    flags: {
      oil: null, // what the can holds: null, 'colza' or 'fish'
      fishMishaps: 0,
    },
    seen: {}, // dialogue lines and hints already used, so Hesk does not repeat herself
    startedAt: 0,
    playSeconds: 0,
    ended: false,
  };
}

export function flag(state, name) {
  return Boolean(state.flags[name]);
}

export function setFlag(state, name, value = true) {
  state.flags[name] = value;
}

/** The keeper's four tasks, for the progress lamp in the corner and the ending. */
export function tasks(state) {
  const f = state.flags;
  return [
    { label: 'Get into the lighthouse', done: Boolean(f.doorUnlocked) },
    { label: 'Fill the lamp with the right oil', done: Boolean(f.lampOiled) },
    { label: 'Fit a dry wick', done: Boolean(f.lampWicked) },
    { label: 'Light the lamp and set it turning', done: Boolean(f.lensTurning) },
  ];
}

export function serialize(state) {
  return JSON.stringify(state);
}

export function restore(text) {
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || !Array.isArray(data.inventory)) return null;
    return Object.assign(newState(), data);
  } catch {
    return null;
  }
}

export function saveToStorage(state) {
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, serialize(state));
  } catch {
    // Private mode or storage full: the game still plays, it just will not remember.
  }
}

export function loadFromStorage() {
  try {
    const text = globalThis.localStorage?.getItem(SAVE_KEY);
    return text ? restore(text) : null;
  } catch {
    return null;
  }
}

export function clearStorage() {
  try {
    globalThis.localStorage?.removeItem(SAVE_KEY);
  } catch {
    // nothing to clear
  }
}
