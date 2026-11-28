'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { StandGame } = require('../engine');
const { apply } = require('../analysis');
const game = (w, fen, b = 'world', mana = 100) => new StandGame(fen, mana, { w, b });

test('Boogie Woogie swaps allies within three squares, preserves the turn and revokes rook rights', () => {
  const g = game('todo', '7k/5pp1/8/8/2B5/8/PP6/R3K3 w Q - 0 1');
  const start = g.snapshot();
  for (const [a,b] of [['a1','g7'],['a1','e1'],['c4','c4'],['a2','h8'],['a1','h3']])
    assert.equal(g.activate('w', a, b), false);
  assert.deepEqual(g.snapshot(), start);
  assert.ok(g.activate('w', 'a1', 'c4'));
  assert.equal(g.state.mana.w, 0);
  assert.equal(g.turn(), 'w');
  assert.equal(g.p.units.c4.type, 'r');
  assert.equal(g.p.units.a1.type, 'b');
  assert.equal(g.p.rights, '');
  assert.ok(g.move('c4', 'c5'));
  assert.equal(g.state.mana.w, 10);
  const replay = StandGame.restore(start);
  for (const event of g.state.events) assert.ok(apply(replay, event));
  assert.deepEqual(replay.p, g.p);
});

test('Todo rejects check on either king, distant allies, immobilized pieces and insufficient mana', () => {
  const check = game('todo','7k/8/8/8/8/8/5R1N/K7 w - - 0 1');
  assert.equal(check.activate('w','f2','h2'), false);
  const exposed = game('todo','r6k/8/8/8/8/8/5R1N/K7 w - - 0 1');
  assert.equal(exposed.activate('w','f2','h2'), false);
  const regular = game('todo');
  assert.equal(regular.activate('w','a1','h1'),false);
  const frozen = game('todo',undefined,'sticky');
  frozen.p.units.a2.transparent = { caster:'b', turns:2 };
  assert.equal(frozen.activate('w','a2','b2'),false);
  const low = game('todo',undefined,'world',99);
  assert.equal(low.activate('w','a1','b1'),false);
  assert.equal(low.state.mana.w,99);
});

test('Ten Shadows places two empty squares, debits once and teleports on a normal move', () => {
  const g = game('megumi');
  const start = g.snapshot();
  for (const [a,b] of [['a1','c4'],['a4','a4'],['a4','i4']]) assert.equal(g.activate('w',a,b),false);
  assert.deepEqual(g.snapshot(),start);
  assert.ok(g.activate('w','h6','e4'));
  assert.equal(g.turn(),'w');
  assert.equal(g.state.mana.w,0);
  assert.deepEqual(g.p.shadows.w,['e4','h6']);
  const m = g.move('e2','e4');
  assert.equal(m.exit,'h6');
  assert.equal(g.p.units.h6.type,'p');
  assert.equal(g.p.units.e4,undefined);
  assert.equal(g.p.ep,null);
  assert.equal(g.p.shadows,undefined);
  assert.equal(g.state.lastMove.to,'h6');
  assert.equal(g.state.mana.w,10);
  assert.match(m.san,/h6/);
  const replay = StandGame.restore(start);
  for (const e of g.state.events) assert.ok(apply(replay,e));
  assert.deepEqual(replay.snapshot(),g.snapshot());
});

test('enemy moves leave shadows in place; an occupied exit permits a normal landing', () => {
  const g = game('megumi',undefined,'megumi');
  assert.ok(g.activate('w','e4','b6'));
  assert.ok(g.move('h2','h3'));
  assert.ok(g.activate('b','a3','a6'));
  assert.ok(g.move('b7','b6'));
  const h = StandGame.restore(g.snapshot());
  assert.equal(h.move('e2','e4').exit,undefined);
  assert.equal(h.p.units.e4.type,'p');
  assert.deepEqual(h.p.shadows.w,['b6','e4']);
  assert.equal(h.move('a7','a6').exit,'a3');
  assert.deepEqual(h.p.shadows,{w:['b6','e4']});
});

test('a king can travel through shadows only if its entry and exit are both safe', () => {
  for (const [fen,allowed] of [
    ['3r3k/8/8/8/8/8/7P/4K3 w - - 0 1',false],
    ['r6k/8/8/8/8/8/7P/4K3 w - - 0 1',false],
    ['6rk/8/8/8/8/8/7P/4K3 w - - 0 1',true],
  ]) {
    const g = game('megumi',fen);
    assert.ok(g.activate('w','d2','a4'));
    assert.equal(!!g.move('e1','d2'),allowed);
    if (allowed) assert.equal(g.p.units.a4.type,'k');
    else assert.deepEqual(g.p.shadows.w,['a4','d2']);
  }
});

test('a portal capture and promotion use the entry victim and final rank', () => {
  const g = game('megumi','7k/5r2/8/3P4/8/8/8/K7 w - - 0 1');
  assert.ok(g.activate('w','e6','b8'));
  assert.ok(g.move('a1','a2'));
  assert.ok(g.move('f7','e7'));
  assert.ok(g.move('a2','a1'));
  assert.ok(g.move('e7','e6'));
  assert.deepEqual(g.moves('d5').filter(m=>m.to==='e6').map(m=>m.promotion).sort(),['b','n','q','r']);
  const m=g.move('d5','e6','n');
  assert.equal(m.captured,'r');
  assert.deepEqual(g.p.units.b8,{color:'w',type:'n'});
  assert.equal(g.p.units.e6,undefined);
});

test('a shadow can save a king by interposition even when no ordinary move escapes', () => {
  const fen = 'rr5k/8/8/8/8/8/7N/K7 w - - 0 1';
  const low = game('megumi', fen, 'world', 90);
  assert.match(low.result(), /^Мат/);
  const g = game('megumi', fen);
  assert.equal(g.moves().length, 0);
  assert.equal(g.result(), '');
  assert.equal(g.activate('w','d4','e4'), false);
  assert.ok(g.activate('w','f3','a2'));
  assert.ok(g.move('h2','f3'));
  assert.equal(g.p.units.a2.type,'n');
});

test('castling through a shadow moves the rook normally and checks the royal exit', () => {
  const g = game('megumi', '7k/8/8/8/8/8/7P/4K2R w K - 0 1');
  assert.ok(g.activate('w','g1','a4'));
  assert.equal(g.move('e1','g1').exit,'a4');
  assert.equal(g.p.units.f1.type,'r');
  assert.equal(g.p.units.a4.type,'k');
});

test('a spent shadow passage can be recovered by rewinding its move', () => {
  const g=game('megumi',undefined,'crimson');
  assert.ok(g.activate('w','e4','h6'));
  assert.ok(g.move('e2','e4'));
  assert.ok(g.activate('b'));
  assert.deepEqual(g.p.shadows.w,['e4','h6']);
  assert.equal(g.p.units.e2.type,'p');
  assert.equal(g.p.units.h6,undefined);
});
