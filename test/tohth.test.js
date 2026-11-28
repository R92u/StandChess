'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { StandGame } = require('../engine');
const { forecast } = require('../analysis');

test('Tohth costs 100 and lasts exactly five moves for each reader independently', () => {
  let game = new StandGame(undefined, 100, { w: 'tohth', b: 'tohth' });
  game.state.mana.w = 90;
  assert.equal(game.activate('w'), false);
  assert.deepEqual(forecast(game.snapshot()), []);
  game.state.mana.w = 100;
  assert.ok(game.activate('w'));
  assert.equal(game.turn(), 'w');
  assert.equal(game.state.mana.w, 0);
  assert.equal(game.activate('w'), false);
  for (let i = 0; i < 5; i++) {
    const file = 'abcde'[i];
    assert.equal(game.p.prophecy.w, 5 - i);
    assert.ok(game.move(file + '2', file + '3'));
    if (!i) {
      assert.deepEqual(forecast(game.snapshot()), []);
      assert.ok(game.activate('b'));
    }
    assert.equal(game.p.prophecy.b, 5 - i);
    assert.equal(game.p.prophecy.w || 0, 4 - i);
    assert.ok(game.move(file + '7', file + '6'));
    game = StandGame.restore(game.snapshot());
  }
  assert.equal(game.p.prophecy, undefined);
  assert.deepEqual(forecast(game.snapshot()), []);
  game.state.mana.w = 100;
  assert.ok(game.activate('w'));
});

test('the book ranks legal moves and tests a brilliant sacrifice against the opposing stand', () => {
  for (const mana of [0, 100]) {
    const game = new StandGame('5r1k/6pp/7N/3Q4/8/8/8/7K w - - 0 1', 100,
      { w: 'tohth', b: 'crimson' });
    game.state.mana.b = mana;
    assert.ok(game.activate('w'));
    const snapshot = game.snapshot(), rows = forecast(snapshot);
    assert.equal(rows.length, 3);
    assert.equal(rows[0].quality, 100);
    assert.deepEqual(rows.map(r => r.quality), rows.map(r => r.quality).sort((a, b) => b - a));
    for (const row of rows)
      assert.ok(game.moves().some(m => m.from === row.from && m.to === row.to));
    if (mana) assert.ok(rows.every(r => !r.brilliant));
    else assert.deepEqual([rows[0].from, rows[0].to, rows[0].brilliant], ['d5', 'g8', true]);
    assert.deepEqual(game.snapshot(), snapshot);
    snapshot.legalMoves = game.moves().filter(m => m.from === 'd5' && m.to === 'c5');
    assert.deepEqual(forecast(snapshot).map(r => [r.name, r.quality]), [['d5–c5', 100]]);
  }
});
