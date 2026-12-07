// Scripted game states for the screenshots, opened with a URL hash such as #shot=cover. Each
// plays the real game forward through its own API (the same clicks a player makes, settled at
// once), then holds a moment: a line being spoken, the pointer on a hotspot, a fixed clock.

const POLITE_TO_OIL = [
  ['talk', 'hesk'], ['topic', 'key'], ['topic', 'herring'], ['topic', 'bye'],
  ['item', 'bosun', 'herring'], ['item', 'door', 'key'], ['use', 'door'],
  ['use', 'logbook'], ['use', 'hook'], ['item', 'barrelFlower', 'can'],
];

function run(game, steps) {
  for (const [verb, id, item] of steps) {
    if (verb === 'topic') game.chooseTopic(id);
    else {
      if (item) game.selectItem(item);
      game.use(id, verb, { hurry: true });
    }
    game.settle();
  }
}

/** Play beats until a line is up (or nothing is left), without skipping it. */
function untilLine(game) {
  for (let i = 0; i < 20 && !game.line; i++) game.update(0.01);
}

export const SHOTS = {
  // The cover: back on the quay with the key and flower oil, Hesk approving, hotspots shown.
  cover(game) {
    run(game, [...POLITE_TO_OIL, ['use', 'storeDoor']]);
    Object.assign(game.state.player, { x: 586, y: 462, face: 1 });
    game.perform('hesk', 'item', 'can');
    untilLine(game);
    return { t: 3.2, pointer: { x: 150, y: 344 }, showAll: true };
  },
  // Memory: Hesk greets the girl who took her herring to pay the gull.
  talk(game) {
    run(game, [['use', 'bucket'], ['item', 'bosun', 'herring']]);
    game.use('hesk', 'talk', { hurry: true });
    untilLine(game);
    return { t: 7.4, pointer: { x: 420, y: 0 }, topicPointer: 'sorry' };
  },
  // The oil puzzle: Abel's own rules, read at his desk, with the can in hand.
  puzzle(game) {
    run(game, POLITE_TO_OIL.slice(0, 7).concat([['use', 'hook']]));
    game.use('logbook', 'use', { hurry: true });
    game.update(0.01);
    game.closePage();
    untilLine(game);
    Object.assign(game.state.player, { x: 545, y: 462, face: -1 });
    game.selectItem('can');
    return { t: 5.1, pointer: { x: 352, y: 404 } };
  },
  // The ending: lamp lit, lens turning, the Marigold coming in.
  ending(game) {
    run(game, [
      ...POLITE_TO_OIL, ['use', 'stairs'], ['item', 'lamp', 'can'], ['use', 'lamp'],
      ['use', 'hatch'], ['use', 'storeDoor'], ['talk', 'hesk'], ['topic', 'wick'], ['topic', 'bye'],
      ['use', 'door'], ['use', 'stairs'], ['item', 'lamp', 'wick'], ['use', 'lamp'], ['use', 'crank'],
    ]);
    game.state.playSeconds = 431;
    return { t: 2.0, pointer: null };
  },
};
