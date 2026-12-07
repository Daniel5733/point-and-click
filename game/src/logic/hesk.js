// Old Hesk, the ferrywoman: the one person on the quay, and she forgets nothing. Her greeting
// and her answers change with what Tamsin has done: the herring she asked for or took, the
// gull she outwitted, the fish oil she spilled, the key in her pocket.

import { say } from './dialogue.js';
import { hasItem } from './inventory.js';

const H = (text) => say('hesk', text);
const T = (text) => say('tamsin', text);
const once = (key) => ({ seen: key });

/** What Hesk remembers about Tamsin, as short notes for the conversation panel. */
export function heskMemories(s) {
  const f = s.flags;
  const notes = [];
  if (f.tookHerring) notes.push(f.apologized ? 'Took her herring, said sorry' : 'Took her herring, unasked');
  if (f.askedHerring) notes.push('Asked for a herring nicely');
  if (f.gullFed) notes.push('Outwitted the Bosun');
  if (f.doorUnlocked) notes.push("Opened Abel's door");
  if (f.fishMishaps) notes.push('Smoked the lens with fish oil');
  if (f.gotWick) notes.push('Was given her lantern wick');
  return notes.length ? notes : ['Nothing yet: a stranger'];
}

export const HESK = {
  id: 'hesk',
  greetings: [
    {
      when: (s) => s.flags.fishMishaps > 0 && !s.seen['hesk:smelledFish'],
      beats: () => [once('hesk:smelledFish'), H('Phew! Fish oil. Blacked the glass, did you? Abel did that once, in the year of the big hail.')],
    },
    {
      when: (s) => s.flags.gullFed && !s.seen['hesk:sawTrade'],
      beats: (s) => [
        once('hesk:sawTrade'),
        H(s.flags.tookHerring ? 'Paid the Bosun with MY herring. Clever, and cheeky.' : 'I saw you trade with the Bosun. Abel never managed that.'),
      ],
    },
    {
      when: (s) => s.flags.tookHerring && !s.flags.apologized,
      beats: () => [{ set: ['metHesk', true] }, H('Back again, little herring thief?')],
    },
    {
      when: (s) => !s.flags.metHesk,
      beats: () => [{ set: ['metHesk', true] }, H('Evening, keeper\'s girl. Tamsin, isn\'t it? You\'ve a dark lamp and a darker sky.')],
    },
    { beats: (s) => [H(s.flags.lampWicked ? 'Go on, then. Light it.' : 'Well, keeper?')] },
  ],
  topics: [
    {
      id: 'ferry', text: 'Where is the ferry?',
      beats: () => [
        H('The Marigold\'s out past the Teeth with eleven souls aboard, my son among them.'),
        H('Without the light she\'ll never find the harbour mouth in this fog.'),
      ],
    },
    {
      id: 'key', text: 'The lighthouse is locked and the key is gone.',
      when: (s) => !s.flags.gullFed,
      beats: () => [
        { set: ['knowsGull', true] },
        H('The Bosun pinched it off Abel\'s coat. Shiny ribbon, see.'),
        H('That gull trades like a sailor. Pay him in herring and he\'ll drop anything.'),
      ],
    },
    {
      id: 'herring', text: 'Could I have a herring, please?',
      when: (s) => !s.flags.gullFed && !hasItem(s, 'herring') && !s.flags.tookHerring,
      beats: (s) =>
        s.flags.knowsGull
          ? [H('For the Bosun? Ha! Take a fat one, and mind his beak.'), { give: 'herring' }, { set: ['askedHerring', true] }, { sfx: 'pickup' }]
          : [H('What for? Gulls and cats beg herring. You\'re neither.')],
    },
    {
      id: 'sorry', text: 'Sorry I took your herring without asking.',
      when: (s) => s.flags.tookHerring && !s.flags.apologized,
      beats: () => [{ set: ['apologized', true] }, H('Hmph. Manners cost nothing, keeper. Ask next time and I\'ll give twice.')],
    },
    {
      id: 'oil', text: 'Which oil does the lamp burn?',
      when: (s) => s.flags.doorUnlocked && !s.flags.lampOiled,
      beats: () => [H('Abel\'s rule, he said it every night: the lamp drinks flowers, never fish.')],
    },
    {
      id: 'wick', text: 'Abel\'s log says you have the spare wick.',
      when: (s) => (s.flags.needWick || s.flags.readLog) && !s.flags.gotWick,
      beats: (s) => {
        if (!hasItem(s, 'key') && !s.flags.doorUnlocked) {
          return [H('My lantern wick? For a girl who can\'t get into her own lighthouse? Show me you\'re keeper first.')];
        }
        const memory = s.flags.tookHerring && !s.flags.apologized
          ? H('You took my bait without asking. But the Marigold comes first. Here.')
          : s.flags.askedHerring || s.flags.apologized
            ? H('You ask polite and you get things done. Abel would like you. Here.')
            : H('Abel\'s key, and you got it back yourself. Here.');
        return [memory, { give: 'wick' }, { set: ['gotWick', true] }, { sfx: 'pickup' }, H('My lantern can go dark one night. Yours can\'t.')];
      },
    },
    {
      id: 'bye', text: 'I\'d better get to work.', bye: true,
      beats: (s) => [H(s.flags.lampWicked ? 'Strike it, girl!' : 'Mind the fog. It eats the stairs.')],
    },
  ],
};
