// Plays the whole adventure through the game logic in Node, the way a player would: walk to
// hotspots, talk, pick items, use them. It plays the polite route and the cheeky route (steal the
// herring, try the fish oil first) and checks each step, the memory and the ending.
//   node tools/playtest.mjs
import assert from 'node:assert/strict';
import { Game } from '../game/src/logic/game.js';
import { newState, tasks } from '../game/src/logic/savestate.js';
import { epilogue } from '../game/src/logic/ending.js';
import { hotspotAt, verbFor } from '../game/src/logic/hotspots.js';

function play(name, steps) {
  const lines = [];
  const game = new Game(newState(), {});
  const origApply = game.apply.bind(game);
  game.apply = (b) => {
    if (b.say) lines.push(`${b.say}: ${b.text}`);
    origApply(b);
  };
  const api = {
    game,
    lines,
    s: game.state,
    // Click the centre of a hotspot, as the mouse does: the verb comes from the context cursor.
    click(id, opts = {}) {
      const h = game.hotspots().find((x) => x.id === id);
      assert.ok(h, `${name}: hotspot ${id} is not in ${game.state.scene}`);
      const [x, y, w, hh] = h.rect;
      const at = hotspotAt(game.state, x + w / 2, y + hh / 2);
      assert.equal(at?.id, id, `${name}: ${id} is covered by ${at?.id}`);
      game.click(x + w / 2, y + hh / 2, opts);
      game.settle();
    },
    look(id) { api.click(id, { look: true }); },
    useItem(item, id) {
      game.selectItem(item);
      assert.equal(game.state.selected, item, `${name}: cannot hold ${item}`);
      const h = game.hotspots().find((x) => x.id === id);
      assert.equal(verbFor(h, game.state), 'item');
      api.click(id);
    },
    say(id) {
      const t = game.topics().find((x) => x.id === id);
      assert.ok(t, `${name}: topic ${id} not offered (offered: ${game.topics().map((x) => x.id).join(', ')})`);
      game.chooseTopic(id);
      game.settle();
    },
    expectLine(re) {
      assert.ok(lines.some((l) => re.test(l)), `${name}: no line matches ${re}`);
    },
  };
  steps(api);
  return api;
}

// The polite route: ask Hesk about the key, ask for a herring, read the log, use flower oil.
const polite = play('polite', (p) => {
  p.click('door');
  assert.equal(p.s.scene, 'quay', 'the door starts locked');
  p.click('hesk');
  assert.equal(p.game.mode, 'talk');
  p.say('ferry');
  p.say('herring');
  assert.ok(!p.s.inventory.includes('herring'), 'Hesk will not give a herring before she knows why');
  p.say('key');
  p.say('herring');
  assert.ok(p.s.inventory.includes('herring'));
  p.say('bye');
  assert.equal(p.game.mode, 'play');
  p.useItem('herring', 'bosun');
  assert.ok(p.s.inventory.includes('key') && !p.s.inventory.includes('herring'));
  p.useItem('key', 'door');
  p.click('door');
  assert.equal(p.s.scene, 'storeroom');
  p.click('logbook');
  assert.ok(p.s.flags.readLog);
  p.click('hook');
  p.useItem('can', 'barrelFlower');
  assert.equal(p.s.flags.oil, 'colza');
  p.click('stairs');
  assert.equal(p.s.scene, 'lamproom');
  p.click('crank');
  assert.ok(!p.s.flags.lensTurning, 'a dark lens does not turn');
  p.useItem('can', 'lamp');
  assert.ok(p.s.flags.lampOiled);
  p.click('lamp');
  assert.ok(p.s.flags.needWick);
  p.click('hatch');
  p.click('storeDoor');
  assert.equal(p.s.scene, 'quay');
  p.click('hesk');
  p.say('wick');
  assert.ok(p.s.inventory.includes('wick'));
  p.expectLine(/ask polite/);
  p.say('bye');
  p.click('door');
  p.click('stairs');
  p.useItem('wick', 'lamp');
  p.click('lamp');
  assert.ok(p.s.flags.lampLit);
  p.click('crank');
  assert.ok(p.s.ended && p.game.mode === 'ended');
  assert.ok(tasks(p.s).every((t) => t.done));
  assert.match(epilogue(p.s).hesk, /asked polite/);
});

// The cheeky route: grab the herring, pour fish oil first, ask for the wick too early.
const cheeky = play('cheeky', (p) => {
  p.click('bucket');
  assert.ok(p.s.flags.tookHerring);
  p.expectLine(/Oi!/);
  p.click('hesk');
  p.expectLine(/herring thief/);
  p.say('bye');
  p.useItem('herring', 'bosun');
  p.click('hesk');
  p.expectLine(/MY herring/);
  p.say('bye');
  p.useItem('key', 'door');
  p.click('door');
  p.click('logbook');
  p.click('hook');
  p.useItem('can', 'barrelFish');
  p.click('stairs');
  p.useItem('can', 'lamp');
  assert.equal(p.s.flags.fishMishaps, 1);
  assert.ok(!p.s.flags.lampOiled, 'fish oil does not fill the lamp');
  assert.equal(p.s.flags.oil, null, 'the can is emptied, so it can be refilled');
  p.click('hatch');
  p.useItem('can', 'barrelFlower');
  p.click('stairs');
  p.useItem('can', 'lamp');
  assert.ok(p.s.flags.lampOiled);
  p.click('hatch');
  p.click('storeDoor');
  p.click('hesk');
  p.expectLine(/Fish oil/);
  p.say('wick');
  p.expectLine(/without asking/);
  p.say('bye');
  p.click('door', { hurry: true });
  p.click('stairs', { hurry: true });
  p.useItem('wick', 'lamp');
  p.click('lamp');
  p.click('crank');
  assert.ok(p.s.ended);
  assert.match(epilogue(p.s).hesk, /owe me a herring/);
});

// Looking never walks, and walking on bare floor answers at once.
play('feel', (p) => {
  const before = { ...p.s.player };
  p.look('lighthouse');
  assert.equal(p.s.player.x, before.x);
  p.game.click(600, 470);
  assert.ok(p.game.walkTarget, 'a floor click starts a walk immediately');
});

console.log(`playtest ok: polite route ${polite.lines.length} lines, cheeky route ${cheeky.lines.length} lines`);
