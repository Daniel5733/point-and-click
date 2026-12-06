// The four things Tamsin can carry. Names and descriptions may depend on the save state
// (the oil can reads differently empty, full of flower oil or full of fish oil).

export const ITEMS = {
  herring: {
    name: () => 'Herring',
    look: () => 'A silver herring from Hesk\'s bucket. Cold, and staring at me.',
  },
  key: {
    name: () => 'Brass Key',
    look: () => 'Abel\'s lighthouse key, still on its red ribbon. It smells of gull.',
  },
  can: {
    name: (s) => (s.flags.oil === 'colza' ? 'Flower Oil' : s.flags.oil === 'fish' ? 'Fish Oil' : 'Oil Can'),
    look: (s) =>
      s.flags.oil === 'colza'
        ? 'The can is full of colza oil, pressed from yellow flowers. Clear as honey.'
        : s.flags.oil === 'fish'
          ? 'Fish oil. It smells like the bottom of Hesk\'s bucket.'
          : 'An empty oil can with a long spout.',
  },
  wick: {
    name: () => 'Lamp Wick',
    look: () => 'A fat cotton wick from Hesk\'s boat lantern. Dry, thank goodness.',
  },
};

/** The display name of an item in the current state. */
export function itemName(id, state) {
  return ITEMS[id] ? ITEMS[id].name(state) : id;
}
