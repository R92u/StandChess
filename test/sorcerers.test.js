'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { StandGame } = require('../engine');
const { apply } = require('../analysis');
const game = (w, fen, b = 'world', mana = 100) => new StandGame(fen, mana, { w, b });

const archivedShadows = fen => new StandGame(fen, 100, {w:'megumi', b:'world'}, undefined, undefined, 2, 2, 1);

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
  const g = game('megumi','4k3/ppp2p1p/8/4P3/8/8/P7/4K3 w - - 0 1');
  const start = g.snapshot();
  for (const [a,b] of [['a1','c4'],['a4','a4'],['a4','i4']]) assert.equal(g.activate('w',a,b),false);
  assert.deepEqual(g.snapshot(),start);
  assert.ok(g.activate('w','h6','e6'));
  assert.equal(g.turn(),'w');
  assert.equal(g.state.mana.w,0);
  assert.deepEqual(g.p.shadows.w,['e6','h6']);
  const m = g.move('e5','e6');
  assert.equal(m.exit,'h6');
  assert.equal(g.p.units.h6.type,'p');
  assert.equal(g.p.units.e6,undefined);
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
  const g = game('megumi','4k3/1p6/8/4P3/2p5/8/7P/4K3 w - - 0 1','megumi');
  assert.ok(g.activate('w','e6','b6'));
  assert.ok(g.move('h2','h3'));
  assert.ok(g.activate('b','a3','c3'));
  assert.ok(g.move('b7','b6'));
  const h = StandGame.restore(g.snapshot());
  assert.equal(h.move('e5','e6').exit,undefined);
  assert.equal(h.p.units.e6.type,'p');
  assert.deepEqual(h.p.shadows.w,['b6','e6']);
  assert.equal(h.move('c4','c3').exit,'a3');
  assert.deepEqual(h.p.shadows,{w:['b6','e6']});
});

test('a king can travel through shadows only if its entry and exit are both safe', () => {
  for (const [fen,allowed] of [
    ['3r3k/8/8/8/8/8/7P/4K3 w - - 0 1',false],
    ['r6k/8/8/8/8/8/7P/4K3 w - - 0 1',false],
    ['6rk/8/8/8/8/8/7P/4K3 w - - 0 1',true],
  ]) {
    const old = archivedShadows(fen);
    assert.ok(old.activate('w','d2','a4'));
    const g = StandGame.restore(old.snapshot());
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
  assert.deepEqual(g.moves('d5').filter(m=>m.to==='e6').map(m=>m.promotion).sort(),['b','n']);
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
  assert.ok(g.activate('w','f3','a6'));
  assert.ok(g.move('h2','f3'));
  assert.equal(g.p.units.a6.type,'n');
});

test('castling through a shadow moves the rook normally and checks the royal exit', () => {
  const old = archivedShadows('7k/8/8/8/8/8/7P/4K2R w K - 0 1');
  assert.ok(old.activate('w','g1','a4'));
  const g = StandGame.restore(old.snapshot());
  assert.equal(g.move('e1','g1').exit,'a4');
  assert.equal(g.p.units.f1.type,'r');
  assert.equal(g.p.units.a4.type,'k');
});

test('a spent shadow passage can be recovered by rewinding its move', () => {
  const g=game('megumi','4k3/ppp2p1p/8/4P3/8/8/P7/4K3 w - - 0 1','crimson');
  assert.ok(g.activate('w','e6','h6'));
  assert.ok(g.move('e5','e6'));
  assert.ok(g.activate('b'));
  assert.deepEqual(g.p.shadows.w,['e6','h6']);
  assert.equal(g.p.units.e5.type,'p');
  assert.equal(g.p.units.h6,undefined);
});

test('both shadows must be at least five king steps from the caster, for either side', () => {
  for (const [side, king, edge, diagonal, far, next] of [
    ['w','b2','b6','f6','g2','g7'],
    ['b','g7','g3','c3','b7','b2'],
  ]) {
    const fen = side === 'w' ? '7k/8/8/8/8/P7/1K6/8 w - - 0 1' : '8/6k1/7p/8/8/8/8/K7 b - - 0 1';
    const g = new StandGame(fen, 100, { w:'megumi', b:'megumi' });
    const before = g.snapshot(), targets = g.targets(side);
    for (const blocked of [king, edge, diagonal]) {
      assert.ok(!targets.includes(blocked));
      assert.equal(g.activate(side, blocked, far), false);
      assert.equal(g.activate(side, far, blocked), false);
    }
    assert.deepEqual(g.snapshot(), before);
    assert.ok(targets.includes(far) && targets.includes(next));
    assert.ok(g.activate(side, far, next));
    assert.equal(g.state.mana[side], 0);
  }
  const center = game('megumi','7k/8/8/8/3K4/8/1P6/8 w - - 0 1');
  assert.deepEqual(center.choices('w'), []);
  assert.equal(center.result(), '');
});

test('a shadow cannot deliver direct check or mate and ordinary checking moves remain legal', () => {
  for (const [fen, side, enter, exit, rook, regular, mate] of [
    ['7k/7p/8/R7/8/8/8/1K6 w - - 0 1','w','a6','b8','a5','a8',false],
    ['7k/6pp/8/R7/8/8/8/1K6 w - - 0 1','w','a6','b8','a5','a8',true],
    ['1k6/8/8/8/r7/8/6PP/7K b - - 0 1','b','a3','b1','a4','a1',true],
  ]) {
    const g = new StandGame(fen,100,{w:'megumi',b:'megumi'});
    assert.ok(g.activate(side, exit, enter));
    const before = g.snapshot();
    assert.ok(!g.moves(rook).some(m => m.to === enter));
    assert.equal(g.move(rook, enter), null);
    assert.deepEqual(g.snapshot(), before);
    assert.ok(g.move(rook, regular));
    assert.ok(g.chess.in_check());
    assert.equal(g.result().startsWith('Мат'), mate);
  }
});

test('a shadow rejects discovered check and historical moves replay under their original rules', () => {
  const fen = 'R3N2k/8/8/8/8/8/8/K7 w - - 0 1';
  const old = archivedShadows(fen);
  const start = old.snapshot();
  assert.ok(old.activate('w','f6','b7'));
  const boundary = old.snapshot();
  assert.ok(old.move('e8','f6'));
  assert.ok(old.chess.in_check());
  const replay = StandGame.restore(start, true);
  for (const event of old.state.events) assert.ok(apply(replay, event));
  assert.deepEqual(replay.snapshot(),old.snapshot());
  const current = StandGame.restore(boundary);
  assert.equal(current.state.shadowRulesFrom,1);
  assert.equal(current.move('e8','f6'),null);
  assert.ok(current.move('e8','g7'));
  assert.ok(current.chess.in_check());
});
