// What every hotspot answers to every verb: look, use, talk and "use item on". The three
// story puzzles live here: the Bosun's trade (Hesk tells you he takes herring), the right oil
// (Abel's log and Hesk both say flowers, never fish) and the wick (Abel lent it to Hesk, who
// gives it only to someone she believes is keeper).

import { say } from './dialogue.js';
import { hasItem } from './inventory.js';

const T = (text) => say('tamsin', text);
const H = (text) => say('hesk', text);
const B = (text) => say('bosun', text);
const set = (name, value = true) => ({ set: [name, value] });

/** The beats for `verb` on hotspot `id` (with `item` in hand for verb 'item'). */
export function respond(state, id, verb, item) {
  const table = RESPONSES[id];
  if (!table) return [T('Nothing to do there.')];
  if (verb === 'item') {
    const fn = table.items?.[item] ?? table.anyItem;
    return fn ? fn(state) : [T(NO_USE[(id.length + item.length) % NO_USE.length])];
  }
  if (verb === 'exit') verb = 'use';
  const fn = table[verb] ?? (verb === 'talk' ? null : table.use);
  if (fn) return fn(state);
  if (verb === 'talk') return [T('It\'s not much of a talker.')];
  return [T('I can\'t do much with that.')];
}

/** Tamsin's opening lines on a new game: who she is, what is wrong, what she must do. */
export const INTRO = [
  set('introDone'),
  T("Abel's off to the mainland with his fever, the ferry's lost in the fog... and the light is dark."),
  T('My first night as keeper. Right, Tamsin. Get that lamp lit.'),
];

const READ_LOG = [
  { page: 'logbook' }, set('readLog'),
  T('Flowers, never fish. And Hesk has the spare wick.'),
];

const NO_USE = [
  'That won\'t help here.',
  'I don\'t think Abel would do that.',
  'No. Think, Tamsin.',
];

const f = (s, name) => Boolean(s.flags[name]);

export const RESPONSES = {
  // ---------------------------------------------------------------- the quay
  hesk: {
    look: () => [T('Old Hesk. She\'s rowed this harbour for forty years and knows every rock by name.')],
    talk: () => [{ talk: 'hesk' }],
    items: {
      herring: () => [H('Giving it back? Keep it. Somebody\'s hungrier than me.')],
      key: (s) => [
        H('Abel\'s key, ribbon and all! So the Bosun traded.'),
        ...(s.flags.tookHerring && !s.flags.apologized ? [H('With my herring, mind. I\'ve not forgotten.')] : []),
      ],
      can: (s) =>
        s.flags.oil === 'colza'
          ? [H('Flower oil, gold as honey. You read his book, keeper.')]
          : s.flags.oil === 'fish'
            ? [H('Fish oil?! Pour that in Abel\'s lamp and you\'ll smoke the glass black.')]
            : [H('Empty can, empty lamp. The barrels are in the store, under the stairs.')],
      wick: () => [H('Keep it dry. Fog gets into everything.')],
    },
  },
  bucket: {
    look: () => [T('Hesk\'s bait bucket. Herring, silver and cold.')],
    use: (s) => {
      if (hasItem(s, 'herring')) return [T('One herring is plenty.')];
      if (f(s, 'gullFed')) return [T('The Bosun is fed. No more bait needed.')];
      if (f(s, 'tookHerring')) return [T('I\'ve taken one already. Hesk is watching me.')];
      return [
        { give: 'herring' }, set('tookHerring'), { sfx: 'pickup' },
        H('Oi! That\'s my bait, keeper\'s girl. Ask first!'),
        T('Sorry! It\'s... an emergency herring.'),
      ];
    },
  },
  bosun: {
    look: () => [T('The Bosun: biggest gull in Gullmere and a famous thief. Something brass glints in his nest.')],
    use: (s) => [
      { sfx: 'gull' }, B('KYAAK!'),
      T(f(s, 'knowsGull') ? 'He wants paying first. Herring, Hesk said.' : 'He snaps at my fingers. That\'s Abel\'s key in his nest!'),
    ],
    talk: () => [T('Evening, Bosun. Could I have that key?'), { sfx: 'gull' }, B('KYAK. KYAK.'), T('I\'ll take that as "make me an offer".')],
    items: {
      herring: () => [
        { take: 'herring' }, { sfx: 'gull' }, set('gullFed'), { anim: 'gullTrade' },
        B('KYAAAK!'), { give: 'key' }, { sfx: 'key' },
        T('A fair trade! Abel\'s key, red ribbon and all.'),
      ],
    },
    anyItem: () => [{ sfx: 'gull' }, B('KYAK!'), T('He only trades for fish.')],
  },
  bosunMast: {
    look: () => [T('The Bosun, sulking on Hesk\'s mast with herring breath.')],
    use: () => [{ sfx: 'gull' }, B('KYAK!'), T('We\'re square, Bosun.')],
  },
  door: {
    look: (s) => [T(f(s, 'doorUnlocked') ? 'The lighthouse door, open. Oil and salt and stone inside.' : 'The lighthouse door. Locked, and the nail where the key hangs is bare.')],
    use: (s) => (f(s, 'doorUnlocked')
      ? [{ sfx: 'door' }, { goto: 'storeroom' }]
      : [{ sfx: 'rattle' }, T('Locked tight. Abel\'s key should be hanging on its nail.')]),
    items: {
      key: (s) => (f(s, 'doorUnlocked')
        ? [T('It\'s already open.')]
        : [{ sfx: 'unlock' }, set('doorUnlocked'), T('It turns as if it was waiting for me. Abel\'s light, my light.')]),
    },
  },
  boat: {
    look: (s) => [T(f(s, 'gotWick') ? 'The Little Bother. Her lantern\'s dark now: Hesk gave me its wick.' : 'Hesk\'s rowboat, the Little Bother. Her lantern burns with a fat cotton wick.')],
    use: () => [T('Row out into that? I\'d only make two boats lost instead of one.')],
  },
  lighthouse: {
    look: (s) => [T(f(s, 'lensTurning') ? 'Gullmere Light, turning at last.' : 'Gullmere Light. Dark for the first night in sixty years, and it\'s my first night.')],
    use: () => [T('The way in is the door at the bottom.')],
  },
  sea: {
    look: () => [T('Fog, thick as wool. Somewhere out there the Marigold is feeling for the harbour mouth.')],
    use: () => [T('I can\'t fix the fog. I can give it a light to see through.')],
  },

  // ---------------------------------------------------------------- the oil store
  logbook: {
    look: () => READ_LOG,
    use: () => READ_LOG,
  },
  hook: {
    look: () => [T('An oil can on its hook, long spout and all.')],
    use: () => [{ give: 'can' }, set('tookCan'), { sfx: 'pickup' }, T('Empty. The lamp won\'t fill itself.')],
  },
  barrelFlower: {
    look: () => [T('A barrel painted with a yellow flower. Colza oil, pressed from rapeseed.')],
    use: () => [T('I need something to carry it up in.')],
    items: {
      can: (s) => (s.flags.oil
        ? [T('The can\'s already full.')]
        : [{ sfx: 'pour' }, set('oil', 'colza'), T('Flower oil, clear and gold.')]),
    },
  },
  barrelFish: {
    look: () => [T('A barrel painted with a fish. Fish oil. It reeks.')],
    use: () => [T('I need something to carry it in. Holding my nose.')],
    items: {
      can: (s) => (s.flags.oil
        ? [T('The can\'s already full.')]
        : [{ sfx: 'pour' }, set('oil', 'fish'), T('Fish oil. Cheap, and it smells like it.')]),
    },
  },
  window: {
    look: (s) => [T(f(s, 'gullFed') ? 'The quay. The Bosun has moved to Hesk\'s mast to sulk.' : 'The quay, and the Bosun on his post, guarding his treasures.')],
  },
  stairs: {
    look: () => [T('A hundred and twelve steps up to the lamp.')],
    use: () => [{ sfx: 'steps' }, { goto: 'lamproom' }],
  },
  storeDoor: {
    look: () => [T('Back out to the quay.')],
    use: () => [{ sfx: 'door' }, { goto: 'quay' }],
  },

  // ---------------------------------------------------------------- the lamp room
  lamp: {
    look: (s) => {
      if (f(s, 'lampLit')) return [T('Burning bright behind four hundred prisms.')];
      const needs = [];
      if (!f(s, 'lampOiled')) needs.push('oil');
      if (!f(s, 'lampWicked')) needs.push('a wick');
      return [T(`The great lamp, ringed by its glass prisms. It needs ${needs.join(' and ') || 'only a spark'}.`)];
    },
    use: (s) => {
      if (!f(s, 'lampOiled')) return [T('The oil well is bone dry.')];
      if (!f(s, 'lampWicked')) return [set('needWick'), T('The old wick is burnt to a stub. Abel lent the spare to Hesk, didn\'t he?')];
      if (f(s, 'lampLit')) return [T('It\'s burning. Now it has to turn.')];
      return [{ sfx: 'flame' }, set('lampLit'), T('Strike... and there! Light!'), T('But a light standing still is just a star. Abel\'s clockwork turns it.')];
    },
    items: {
      can: (s) => {
        if (f(s, 'lampOiled')) return [T('It\'s full already.')];
        if (s.flags.oil === 'fish') {
          return [
            { sfx: 'pour' }, { sfx: 'sizzle' }, { anim: 'smoke' }, set('oil', null), { add: ['fishMishaps', 1] },
            T('It spits and smokes, and the glass goes black! Ugh!'),
            T('I wipe it clean and empty it out. Flowers, never fish. I\'ll remember.'),
          ];
        }
        if (s.flags.oil === 'colza') return [{ sfx: 'pour' }, set('oil', null), set('lampOiled'), T('Flower oil, right to the brim.')];
        return [T('The can is empty. The barrels are downstairs.')];
      },
      wick: (s) => [{ take: 'wick' }, { sfx: 'click' }, set('lampWicked'), set('needWick', false), T(f(s, 'lampOiled') ? 'A fresh wick, drinking up the oil.' : 'A fresh wick. Now it needs something to drink.')],
      herring: () => [T('It\'s a lamp, not a frying pan.')],
    },
  },
  crank: {
    look: () => [T('The clockwork crank that turns the lens. Abel wound it every dusk.')],
    use: (s) => (f(s, 'lampLit')
      ? [{ sfx: 'crank' }, set('lensTurning'), { anim: 'beam' }, T('Round she goes!'), { sfx: 'horn' }, say('ferry', 'HOOOONNN!'), T('The Marigold! She sees it!'), { end: true }]
      : [T('No point turning a dark lens.')]),
  },
  ferry: {
    look: (s) => [T(f(s, 'lampLit') ? 'The Marigold\'s little light. Hold on, I\'m coming.' : 'A pinprick of light, wandering. The Marigold, lost in the fog.')],
    use: () => [T('I can\'t reach her from here. I can show her the way.')],
  },
  town: {
    look: () => [T('Gullmere\'s roofs, and every window watching the dark lighthouse.')],
  },
  hatch: {
    look: () => [T('The hatch down to the oil store.')],
    use: () => [{ sfx: 'steps' }, { goto: 'storeroom' }],
  },
};
