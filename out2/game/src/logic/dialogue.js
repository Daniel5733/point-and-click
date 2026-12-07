// The conversation engine: a talker has a greeting that depends on what the player has done
// and a list of topics, each shown only while its `when` holds. Choosing a topic returns the
// beats to play (lines, items, flags), then the topics come back until one says `bye`.

/** Build a line beat. */
export const say = (who, text) => ({ say: who, text });

export function greet(tree, state) {
  const variant = tree.greetings.find((g) => !g.when || g.when(state));
  return variant ? variant.beats(state) : [];
}

export function topics(tree, state) {
  return tree.topics
    .filter((t) => (!t.when || t.when(state)) && !(t.once && state.seen[`${tree.id}:${t.id}`]))
    .map((t) => ({ id: t.id, text: typeof t.text === 'function' ? t.text(state) : t.text, fresh: !state.seen[`${tree.id}:${t.id}`] }));
}

/** The beats for choosing topic `id`, and whether the conversation closes after them. */
export function choose(tree, state, id) {
  const topic = tree.topics.find((t) => t.id === id);
  if (!topic) return { beats: [], bye: false };
  const beats = [{ seen: `${tree.id}:${topic.id}` }, ...topic.beats(state)];
  return { beats, bye: Boolean(topic.bye) };
}
