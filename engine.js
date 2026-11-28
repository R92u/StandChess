/* A local two-player variant. chess.js is responsible for orthodox move legality. */
(function (root) {
  'use strict';
  const Chess =
    root.Chess ||
    (typeof require === 'function' && require('./vendor/chess.min.js').Chess);
  const START = new Chess().fen();
  const MAX_MANA = 100;
  const MOVE_MANA = 10;
  const DEFAULT_STANDS = { w: 'crimson', b: 'world' };
  const STANDS = {
    tohth: {
      name: 'Tohth', user: 'Боинго', art: 'tohth', icon: 'book',
      cost: 100, power: 'Книга предсказаний', action: 'Прочесть будущее',
      description: 'За 100 маны Боинго открывает книгу на пять своих ходов, начиная с текущего. Книгу можно доставать снова. На снимке доски она показывает до трёх продолжений. Лучший найденный ход получает 100%, а подтверждённая жертва с матовым продолжением — знак !!.',
    },
    todo: {
      name: 'Аой Тодо', user: 'Тодо', art: 'todo-anime', icon: 'flip',
      cost: 100, power: 'Буги-вуги', action: 'Обменять фигуры',
      description: 'За 100 маны меняет местами две свои фигуры в пределах трёх клеток друг от друга. Короли не участвуют. После обмена оба короля должны быть вне шаха. Затем можно сделать обычный ход.',
    },
    megumi: {
      name: 'Мэгуми Фусигуро', user: 'Мэгуми', art: 'fushiguro-nue', icon: 'rewind',
      cost: 100, power: 'Десять теней', action: 'Связать две клетки',
      description: 'За 100 маны свяжите две пустые клетки. Каждая должна быть минимум в пяти клетках от своего короля. Обычный ход сохраняется. Своя фигура может один раз пройти через тень, если выход свободен и после перехода сопернику не будет шаха. Для короля вход и выход должны быть безопасны.',
    },
    gojo: {
      name: 'Годжо Сатору',
      user: 'Сатору',
      art: 'gojo',
      icon: 'infinity',
      cost: 50,
      power: 'Безграничность',
      action: 'Применить технику',
      description:
        'Техники стоят по 50 маны. Сначала Бесконечность защищает фигуру до её хода. Затем выберите Синий, чтобы сдвинуть чужую фигуру на клетку, или Красный, чтобы сдвинуть свою на две. Фиолетовый стирает фигуры на двух соседних вертикалях от 1-й до 8-й горизонтали. Затем цикл повторяется.',
    },
    dust: {
      name: 'Bites the Dust',
      user: 'Ёсикагэ Кира',
      art: 'dust',
      icon: 'clock',
      power: 'Третья бомба',
      action: 'Заложить бомбу',
      description:
        'Тайно пометьте свою фигуру, кроме короля, перед ходом. Три хода соперника взятие возвращает носителя и уничтожает атакующего. Король обезвреживает метку взятием.',
    },
    sticky: {
      name: 'Sticky Fingers',
      user: 'Бруно',
      art: 'sticky',
      icon: 'zip',
      power: 'Расстегнуть молнию',
      action: 'Сделать прозрачной',
      description:
        'Перед обычным ходом делает прозрачной любую фигуру, кроме короля. До конца второго хода владельца стенда фигура неподвижна, защищена от взятия и не даёт шах. Обе стороны могут ходить сквозь неё.',
    },
    wonder: {
      name: 'Wonder of U',
      user: 'Тоору',
      art: 'wonder',
      icon: 'spark',
      power: 'Поток бедствий',
      action: 'Призвать бедствие',
      description:
        'Защищает короля на три хода соперника. При первом шахе бедствие уничтожает фигуры, которые его объявили.',
    },
    enigma: {
      name: 'Enigma',
      user: 'Тэруносукэ',
      art: 'enigma',
      icon: 'flag',
      power: 'Бумажная ловушка',
      action: 'Раскрыть ловушку',
      description:
        'На следующем ходу соперника отступившая фигура попадает под выстрел. Король не может отступить в ловушку.',
    },
    gold: {
      name: 'Gold Experience',
      user: 'Джорно',
      art: 'gold',
      icon: 'spark',
      cost: 150,
      power: 'Дар жизни',
      action: 'Преобразить пешку',
      description:
        'За 150 маны превращает свою пешку в коня, слона или ладью. Заменяет ход.',
    },
    kiss: {
      name: 'Kiss',
      user: 'Эрмес',
      art: 'kiss',
      icon: 'gem',
      power: 'Двойная наклейка',
      action: 'Наклеить стикер',
      description:
        'Копирует свою пешку, коня, слона или ладью на соседнюю клетку на два своих хода. Взятие одной уничтожает обе. Наклейку можно снять досрочно.',
    },
    heaven: {
      name: 'Heaven’s Door',
      user: 'Рохан',
      art: 'heaven',
      icon: 'history',
      cost: 150,
      power: 'Переписать ход',
      action: 'Открыть книгу',
      description:
        'За 150 маны меняет способ движения своей или чужой фигуры в трёх клетках от своего короля до конца партии. Ферзь и король защищены. Заменяет ход.',
    },
    house: {
      name: 'Burning Down the House',
      user: 'Эмпорио',
      art: 'house',
      icon: 'board',
      power: 'Призрачная комната',
      action: 'Открыть комнату',
      description:
        'Открывает клетки i3, i4 и i5 для своих фигур с начала партии. Король остаётся на основной доске.',
    },
    superfly: {
      name: 'Super Fly',
      user: 'Тоёхиро',
      art: 'superfly',
      power: 'Ловушка башни',
      cost: 150,
      action: 'Замкнуть башню',
      icon: 'tower',
      description:
        'В зоне башни всегда остаётся хотя бы одна фигура. За 150 маны башня удерживает всех, кто сейчас в зоне, на три хода соперника. Внутри зоны они могут ходить. Активация сохраняет ваш ход.',
    },
    crimson: {
      name: 'King Crimson',
      user: 'Дьяволо',
      art: 'king-crimson',
      power: 'Стирание времени',
      action: 'Стереть ход',
      icon: 'rewind',
      description:
        'Стирает последний ход соперника и возвращает фигуры на место.',
    },
    world: {
      name: 'The World',
      user: 'Дио',
      art: 'the-world',
      power: 'Остановка времени',
      action: 'Остановить время',
      icon: 'clock',
      description: 'Даёт два хода подряд. Шах завершает остановку.',
    },
    echoes: {
      name: 'Echoes ACT 3',
      user: 'Коити',
      art: 'echoes',
      power: 'Three Freeze',
      action: 'Прижать фигуру',
      icon: 'gravity',
      description:
        'Прижимает фигуру на один ход соперника. Король невосприимчив. Прижатая фигура по-прежнему защищает клетки.',
    },
    diamond: {
      name: 'Crazy Diamond',
      user: 'Джоске',
      art: 'diamond',
      power: 'Восстановление',
      action: 'Вернуть фигуру',
      icon: 'gem',
      description:
        'Возвращает фигуру на её свободную стартовую клетку вместо хода. Взятие — до 3 клеток от своего короля. Ферзя вернуть нельзя.',
    },
  };
  const other = (color) => (color === 'w' ? 'b' : 'w');
  const squares = [...'abcdefgh'].flatMap((f) =>
    [...'12345678'].map((r) => f + r),
  );
  const distance = (a, b) =>
    Math.max(
      Math.abs(a.charCodeAt(0) - b.charCodeAt(0)),
      Math.abs(a[1] - b[1]),
    );
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const inTower = (tower, sq, radius = 1) =>
    Boolean(tower && distance(tower, sq) <= radius);
  function towerAllows(p, from, to) {
    return !p.towerCaptures || inTower(p.tower, to, p.towerRadius) ||
      !Object.values(p.towerCaptures).some(lock => lock.squares.includes(from));
  }
  function markTower(p, owner, squares) {
    p.towerCaptures = { ...p.towerCaptures, [owner]: { left: 3, squares: [...squares].sort() } };
  }
  function shiftTower(p, from, to) {
    if (!p.towerCaptures) return;
    for (const [owner, lock] of Object.entries(p.towerCaptures)) {
      if (!lock.squares.includes(from)) continue;
      const squares = lock.squares.filter(sq => sq !== from);
      if (to) squares.push(to);
      p.towerCaptures = { ...p.towerCaptures, [owner]: { ...lock, squares: squares.sort() } };
    }
  }
  function tickTower(p, actor) {
    const owner = other(actor), lock = p.towerCaptures?.[owner];
    if (!lock) return;
    p.towerCaptures = { ...p.towerCaptures };
    if (lock.left > 1) p.towerCaptures[owner] = { ...lock, left: lock.left - 1 };
    else delete p.towerCaptures[owner];
    if (!Object.keys(p.towerCaptures).length) p.towerCaptures = null;
  }
  const manaCap = (s, color) => STANDS[s.stands[color]].manaCap || STANDS[s.stands[color]].cost || MAX_MANA;
  function chooseTower(board, radius) {
    const occupied = squares.filter((sq) => board.get(sq));
    const candidates = squares.filter(
      (sq) =>
        !board.get(sq) && occupied.some((piece) => inTower(sq, piece, radius)),
    );
    if (!candidates.length) throw new Error('Нет свободной клетки для башни');
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  // Count all pieces after the complete move. Castling moves two pieces;
  // an en passant capture removes a pawn on a different square.
  function leavesTowerOccupied(tower, radius, count, m) {
    const inside = (sq) => Number(inTower(tower, sq, radius));
    let after = count - inside(m.from) + inside(m.to);
    if (m.captured)
      after -= inside(m.flags.includes('e') ? m.to[0] + m.from[1] : m.to);
    if (m.flags.includes('k'))
      after += inside('f' + m.from[1]) - inside('h' + m.from[1]);
    if (m.flags.includes('q'))
      after += inside('d' + m.from[1]) - inside('a' + m.from[1]);
    return after > 0;
  }

  function passTurn(fen, next) {
    const fields = fen.split(' ');
    if (fields[1] === 'b' && next === 'w')
      fields[5] = String(Number(fields[5]) + 1);
    if (fields[1] === 'w' && next === 'b')
      fields[5] = String(Math.max(1, Number(fields[5]) - 1));
    fields[1] = next;
    fields[3] = '-'; // An en passant right belongs to the player whose turn was skipped.
    return fields.join(' ');
  }

  class StandGame {
    constructor(
      fen = START,
      initialMana = 0,
      stands = DEFAULT_STANDS,
      tower = null,
      towerRadius = 1,
    ) {
      this.chess = new Chess(fen);
      const selected = { ...DEFAULT_STANDS, ...stands };
      if (!Object.values(selected).every((id) => Object.hasOwn(STANDS, id)))
        throw new Error('Неизвестный стенд');
      this.state = {
        startFen: fen,
        fen,
        stands: selected,
        tower: Object.values(selected).includes('superfly')
          ? tower || chooseTower(this.chess, towerRadius)
          : null,
        towerRadius,
        locked: { w: null, b: null },
        homes: {},
        fallen: [],
        mana: Object.fromEntries(['w','b'].map(side => [side, Math.min(initialMana, manaCap({stands:selected},side))])),
        freeze: 0,
        lastMove: null,
        events: [],
        positions: [],
      };
      for (const sq of squares) {
        const p = this.chess.get(sq);
        if (
          p &&
          selected[p.color] === 'diamond' &&
          p.type !== 'k' &&
          p.type !== 'q'
        )
          this.state.homes[sq] = sq;
      }
      this.record();
    }
    static restore(data) {
      const game = new StandGame();
      if (
        !data ||
        !game.chess.load(data.fen) ||
        !Array.isArray(data.events) ||
        !Array.isArray(data.positions) ||
        !data.positions.length ||
        ![0, 1, 2].includes(data.freeze)
      ) {
        throw new Error('Повреждённая запись партии');
      }
      game.state = copy(data);
      game.state.stands ??= { ...DEFAULT_STANDS };
      game.state.tower ??= null;
      // Games saved before the radius change must remain playable and replayable.
      game.state.towerRadius ??= game.state.tower ? 3 : 1;
      game.state.locked ??= { w: null, b: null };
      game.state.homes ??= {};
      game.state.fallen ??= [];
      if (!data.mana && data.charges) game.#migrateCharges();
      if (
        !['w', 'b'].every((side) => {
          const value = game.state.mana?.[side];
          return Number.isInteger(value) && value >= 0 && value <= manaCap(game.state, side);
        })
      )
        throw new Error('Некорректная запись маны');
      return game;
    }
    #migrateCharges() {
      const saved = this.state;
      const oldDraw = this.repeated();
      // The old journal contains every move in order, including moves later erased.
      const start = saved.positions[0].split('|')[0] + ' 0 1';
      const replay = new StandGame(start);
      for (const event of saved.events) {
        if (event.kind === 'move') {
          if (!replay.#applyMove(event.san))
            throw new Error('Некорректный ход в журнале');
        } else if (event.kind === 'ability') {
          replay.#applyAbility(event.color);
        } else if (event.kind === 'debug') {
          replay.recharge();
        }
      }
      saved.mana = replay.state.mana;
      if (saved.lastMove)
        saved.lastMove.manaEarned = replay.state.lastMove.manaEarned;
      // A draw already adjudicated under the old rules stays final.
      if (!oldDraw) saved.positions = replay.state.positions;
      delete saved.charges;
    }
    snapshot() {
      return copy(this.state);
    }
    turn() {
      return this.chess.turn();
    }
    moves(square) {
      return this.#legalMoves(this.chess, square);
    }
    towerOccupants(board = this.chess) {
      const tower = this.state.tower;
      return tower
        ? squares.filter(
            (sq) => inTower(tower, sq, this.state.towerRadius) && board.get(sq),
          )
        : [];
    }
    #legalMoves(board, square) {
      let moves = board.moves(
        square ? { square, verbose: true } : { verbose: true },
      );
      const lock = this.state.locked[board.turn()];
      if (lock)
        moves = moves.filter(
          (m) =>
            m.from !== lock &&
            !(m.flags.includes('k') && lock === 'h' + m.from[1]) &&
            !(m.flags.includes('q') && lock === 'a' + m.from[1]),
        );
      const tower = this.state.tower;
      if (tower) {
        if (this.state.towerCaptures) moves = moves.filter(m =>
          towerAllows(this.state, m.from, m.to) &&
          (!m.flags.includes('k') || towerAllows(this.state, 'h'+m.from[1], 'f'+m.from[1])) &&
          (!m.flags.includes('q') || towerAllows(this.state, 'a'+m.from[1], 'd'+m.from[1])));
        const count = this.towerOccupants(board).length;
        if (count <= 2)
          moves = moves.filter((m) =>
            leavesTowerOccupied(tower, this.state.towerRadius, count, m),
          );
      }
      return moves;
    }
    targets(color) {
      const stand = this.state.stands[color];
      if (stand === 'echoes')
        return squares.filter((sq) => {
          const p = this.chess.get(sq);
          return p?.color === other(color) && p.type !== 'k';
        });
      if (stand !== 'diamond') return [];
      return this.state.fallen
        .filter((f) => {
          if (f.color !== color || this.chess.get(f.home)) return false;
          const board = new Chess(this.chess.fen());
          board.put({ color, type: f.type }, f.home);
          return !board.in_check();
        })
        .map((f) => f.home);
    }
    #variantBefore() {
      const { locked, homes, fallen, stands } = this.state;
      return Object.values(stands).some(
        (id) => id === 'echoes' || id === 'diamond' || id === 'superfly',
      )
        ? copy({ locked, homes, fallen, towerCaptures: this.state.towerCaptures || null })
        : null;
    }
    record() {
      this.state.fen = this.chess.fen();
      const fields = this.state.fen.split(' ').slice(0, 4);
      if (fields[3] !== '-' && !this.moves().some((m) => m.flags.includes('e')))
        fields[3] = '-';
      const { mana, freeze, lastMove } = this.state;
      const rewind =
        !freeze &&
        this.state.stands[this.turn()] === 'crimson' &&
        mana[this.turn()] === MAX_MANA &&
        lastMove?.color === other(this.turn()) &&
        !new Chess(lastMove.before).in_check()
          ? lastMove.before.split(' ').slice(0, 3).join(' ') +
            ':' +
            lastMove.manaEarned
          : '';
      let key = [fields.join(' '), mana.w, mana.b, freeze, rewind].join('|');
      if (this.state.tower) key += '|tower=' + this.state.tower;
      const { stands, locked, homes, fallen } = this.state;
      if (stands.w !== DEFAULT_STANDS.w || stands.b !== DEFAULT_STANDS.b) {
        key +=
          '|' +
          JSON.stringify([
            stands.w,
            stands.b,
            locked.w,
            locked.b,
            Object.entries(homes).sort(),
            fallen.map((f) => [f.color, f.home, f.type]).sort(),
          ]);
      }
      if (this.state.towerCaptures) key += '|capture=' + JSON.stringify(this.state.towerCaptures);
      this.state.positions.push(key);
    }
    repeated() {
      const positions = this.state.positions;
      return (
        positions.filter((key) => key === positions[positions.length - 1])
          .length >= 3
      );
    }
    #rewindDefends(side) {
      const s = this.state,
        last = s.lastMove;
      if (
        s.stands[side] !== 'crimson' ||
        s.freeze ||
        s.mana[side] < MAX_MANA ||
        last?.color !== other(side) ||
        new Chess(last.before).in_check()
      )
        return false;
      const trial = StandGame.restore(this.snapshot());
      trial.#applyAbility(side);
      return !trial.chess.in_check() && !!trial.moves().length;
    }
    result() {
      const side = this.turn();
      const noMoves =
        this.state.locked[side] || this.state.towerCaptures ||
        (this.state.tower && this.towerOccupants().length <= 2)
          ? !this.moves().length
          : this.chess.in_checkmate() || this.chess.in_stalemate();
      if (
        noMoves &&
        !this.#rewindDefends(side) &&
        !(
          this.state.mana[side] === MAX_MANA &&
          this.state.stands[side] === 'diamond' &&
          this.targets(side).length
        )
      ) {
        if (this.chess.in_check())
          return side === 'w' ? 'Мат. Победа чёрных' : 'Мат. Победа белых';
        return 'Ничья · пат';
      }
      if (this.chess.insufficient_material() && !this.state.fallen.length)
        return 'Ничья · недостаточно фигур';
      if (+this.state.fen.split(' ')[4] >= 100)
        return 'Ничья · правило 50 ходов';
      if (this.repeated()) return 'Ничья · повторение позиции';
      return '';
    }
    abilityBlock(color) {
      if (this.result()) return 'Партия завершена';
      if (this.state.freeze) return 'Время остановлено';
      const cost = STANDS[this.state.stands[color]].cost || MAX_MANA;
      if (this.state.mana[color] < cost) return 'Нужно ' + cost + ' маны';
      if (this.turn() !== color)
        return color === 'w' ? 'Доступно в ход белых' : 'Доступно в ход чёрных';
      const stand = this.state.stands[color];
      if (stand === 'crimson') {
        const last = this.state.lastMove;
        if (!last || last.color !== other(color)) return 'После хода соперника';
        if (new Chess(last.before).in_check())
          return 'Нельзя стереть ответ на шах';
      }
      if (stand === 'diamond' && !this.targets(color).length)
        return 'Некого вернуть';
      if (stand === 'echoes' && !this.targets(color).length) return 'Нет цели';
      return '';
    }
    activate(color, target) {
      if (this.abilityBlock(color)) return false;
      const stand = this.state.stands[color];
      if (
        (stand === 'echoes' || stand === 'diamond') &&
        !this.targets(color).includes(target)
      )
        return false;
      this.#applyAbility(color, target);
      return true;
    }
    #applyAbility(color, target) {
      const s = this.state;
      const stand = s.stands[color],
        foe = other(color);
      s.mana[color] = 0;
      if (stand === 'superfly') {
        markTower(s, color, this.towerOccupants());
        s.events.push({kind:'ability',color,stand,text:STANDS[stand].name,detail:'Захват на три хода соперника'});
      } else if (stand === 'crimson') {
        const last = s.lastMove;
        this.chess.load(passTurn(last.before, color));
        if (last.variantBefore) Object.assign(s, copy(last.variantBefore));
        s.mana[foe] -= last.manaEarned;
        s.events[last.event].erased = true;
        s.positions.pop();
        s.events.push({
          kind: 'ability',
          color,
          text: 'King Crimson',
          detail: 'Стёрт ход ' + last.san,
        });
        s.lastMove = null;
      } else if (stand === 'world') {
        s.freeze = 2;
        s.events.push({
          kind: 'ability',
          color,
          text: 'The World',
          detail: 'Время остановлено',
        });
      } else if (stand === 'echoes') {
        s.locked[foe] = target;
        s.events.push({
          kind: 'ability',
          color,
          stand,
          text: STANDS[stand].name,
          detail: 'Фигура прижата на ' + target,
          target,
          piece: this.chess.get(target).type,
        });
      } else {
        const before = this.chess.fen(),
          variantBefore = this.#variantBefore(),
          event = s.events.length;
        const index = s.fallen.findIndex(
          (f) => f.color === color && f.home === target,
        );
        const [piece] = s.fallen.splice(index, 1);
        this.chess.put({ color, type: piece.type }, target);
        s.homes[target] = target;
        s.locked[color] = null;
        const fields = this.chess.fen().split(' ');
        fields[1] = foe;
        fields[3] = '-';
        fields[4] = '0';
        if (color === 'b') fields[5] = String(Number(fields[5]) + 1);
        this.chess.load(fields.join(' '));
        tickTower(s, color);
        s.lastMove = {
          before,
          variantBefore,
          color,
          from: null,
          to: target,
          san: 'восстановление ' + target,
          event,
          manaEarned: 0,
        };
        s.events.push({
          kind: 'ability',
          color,
          stand,
          text: STANDS[stand].name,
          detail: piece.square + ' → ' + target,
          target,
          piece: piece.type,
        });
      }
      this.record();
    }
    move(from, to, promotion) {
      if (this.result()) return null;
      if (
        (this.state.locked[this.turn()] || this.state.tower) &&
        !this.moves(from).some(
          (m) => m.to === to && (!m.promotion || m.promotion === promotion),
        )
      )
        return null;
      return this.#applyMove({ from, to, promotion });
    }
    #applyMove(input) {
      const before = this.chess.fen();
      const variantBefore = this.#variantBefore();
      const m = this.chess.move(input);
      if (!m) return null;
      const s = this.state;
      const { from, to } = m;
      const foe = other(m.color);
      const death = m.flags.includes('e') ? to[0] + from[1] : to;
      if (m.captured) {
        shiftTower(s, death);
        const home = s.homes[death];
        if (home && m.captured !== 'q') {
          const king = squares.find((sq) => {
            const p = this.chess.get(sq);
            return p?.color === foe && p.type === 'k';
          });
          if (distance(king, death) <= 3)
            s.fallen.push({
              color: foe,
              type: m.captured,
              home,
              square: death,
            });
        }
        delete s.homes[death];
        if (s.locked[foe] === death) s.locked[foe] = null;
      }
      shiftTower(s, from, to);
      if (s.homes[from]) {
        s.homes[to] = s.homes[from];
        delete s.homes[from];
      }
      if (m.flags.includes('k') || m.flags.includes('q')) {
        const short = m.flags.includes('k'),
          rook = (short ? 'h' : 'a') + from[1];
        shiftTower(s, rook, (short ? 'f' : 'd') + from[1]);
        if (s.homes[rook]) {
          s.homes[(short ? 'f' : 'd') + from[1]] = s.homes[rook];
          delete s.homes[rook];
        }
      }
      s.locked[m.color] = null;
      tickTower(s,m.color);
      const manaEarned = Math.min(MOVE_MANA, manaCap(s,m.color) - s.mana[m.color]);
      s.mana[m.color] += manaEarned;
      const event = s.events.length;
      s.events.push({
        kind: 'move',
        color: m.color,
        san: m.san,
        from,
        to,
        piece: m.piece,
        captured: m.captured,
      });
      s.lastMove = {
        before,
        color: m.color,
        from,
        to,
        san: m.san,
        event,
        manaEarned,
        ...(variantBefore ? { variantBefore } : {}),
      };
      if (s.freeze) {
        s.freeze--;
        // The opponent always gets a reply to check. Terminal positions end the effect.
        if (
          this.chess.in_check() ||
          (!this.#legalMoves(this.chess).length &&
            !(
              s.stands[foe] === 'diamond' &&
              s.mana[foe] === MAX_MANA &&
              this.targets(foe).length
            )) ||
          (this.chess.insufficient_material() && !s.fallen.length) ||
          +this.chess.fen().split(' ')[4] >= 100
        )
          s.freeze = 0;
        if (s.freeze) {
          const extra = new Chess(passTurn(this.chess.fen(), m.color));
          if (this.#legalMoves(extra).length) this.chess.load(extra.fen());
          else s.freeze = 0;
        }
      }
      this.record();
      return m;
    }
    canRecharge() {
      const { freeze, mana } = this.state;
      return !freeze && ['w','b'].some(side => mana[side] < manaCap(this.state,side));
    }
    recharge() {
      if (!this.canRecharge()) return false;
      const s = this.state;
      if (s.lastMove && s.mana[s.lastMove.color] < manaCap(s,s.lastMove.color))
        s.lastMove.manaEarned = 0;
      s.mana = { w: manaCap(s,'w'), b: manaCap(s,'b') };
      s.events.push({ kind: 'debug', text: 'Мана восстановлена' });
      this.record();
      return true;
    }
  }
  const Match = (root.createStandVariant || require('./variants'))({
    Base: StandGame, towerAllows, markTower, shiftTower, tickTower,
    other,
    distance,
    copy,
    inTower,
    STANDS,
  });
  const api = {
    StandGame: Match,
    MAX_MANA,
    STANDS,
    DEFAULT_STANDS,
    inTower,
  };
  root.StandChess = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
