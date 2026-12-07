// The ending: the Marigold comes home, and Hesk's last word depends on how Tamsin played.

import { tasks } from './savestate.js';

export function epilogue(state) {
  const f = state.flags;
  let hesk;
  if (f.tookHerring && !f.apologized) hesk = 'You owe me a herring, keeper. Come and pay it at the ferry, every Sunday.';
  else if (f.fishMishaps > 0) hesk = 'Fish oil and all, you lit it. Abel took three nights to learn what you learned in one.';
  else if (f.askedHerring) hesk = 'You asked polite and you lit it true. Gullmere has a keeper again.';
  else hesk = 'Eleven souls home and my boy among them. Gullmere has a keeper again.';
  const minutes = Math.floor(state.playSeconds / 60);
  const seconds = Math.floor(state.playSeconds % 60);
  return {
    title: 'The Marigold Comes Home',
    hesk,
    log: [
      `Tasks done: ${tasks(state).filter((t) => t.done).length} of 4`,
      `The herring: ${f.askedHerring ? 'asked for politely' : f.apologized ? 'borrowed, then apologised' : 'borrowed without asking'}`,
      `Fish-oil mishaps: ${f.fishMishaps ?? 0}`,
      `Time on watch: ${minutes}m ${String(seconds).padStart(2, '0')}s`,
    ],
  };
}
