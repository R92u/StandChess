(() => {
  'use strict';
  const { StandGame, MAX_MANA, STANDS, inTower } = window.StandChess;
  const $ = (id) => document.getElementById(id);
  const icons = {
    book: '<path d="M12 5C9 3 6 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/>',
    trophy:
      '<path d="M7 3h10v5a5 5 0 0 1-10 0zM7 5H3v2c0 3 2 4 5 4m9-6h4v2c0 3-2 4-5 4M12 13v5m-5 3h10l-1-3H8z"/>',
    home: '<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>',
    bell: '<path d="M4 17c2-2 2-4 2-7a6 6 0 1 1 12 0c0 3 0 5 2 7H4zm6 3a2 2 0 0 0 4 0"/>',
    infinity:
      '<path d="M12 12C9 7 8 6 6 6c-5 0-5 12 0 12 3 0 5-4 6-6s4-6 7-6c5 0 5 12 0 12-3 0-5-3-7-6Z"/>',
    menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
    options:
      '<path d="M9 5h12M9 12h12M9 19h12"/><circle cx="3" cy="5" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="19" r="1"/>',
    settings:
      '<path d="m9 3 1-2h4l1 2 2 1 2-.2 2 3.4-1.2 1.9v3l1.2 2-2 3.5-2-.1-2 1-1 2h-4l-1-2-2-1-2 .1-2-3.5 1.2-2v-3L3 7.2l2-3.4 2 .2z" transform="translate(0 1)" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="4" fill="#0b1c30" stroke="none"/>',
    zip: '<path d="M9 2v7m6-7v7M9 3h3m0 2h3M9 7h3m-2 7L5 21m9-7 5 7"/><path d="m9 9 3-2 3 2v3l-3 3-3-3z"/><path d="M12 10v2"/>',
    tower:
      '<path d="m12 2-2 4h4zM10.5 6 6 22m7.5-16L18 22M4 22h5m6 0h5M6 7h12l2 2h-4M6 7 4 9h4m-3 2h14l2 2h-5m-11-2-2 2h5m1.4-.8 5.9 4.8m-1.9-4.8L8.2 17m-.5 2.4 8.8-2.1M9 17l8 4"/>',
    gravity:
      '<path d="M6 3v10l-3-3m3 3 3-3m8-7v10l-3-3m3 3 3-3M3 17h18M5 21h14"/>',
    gem: '<path d="m2 9 5-6h10l5 6-10 12zM2 9h20M7 3l5 18 5-18"/>',
    swords:
      '<path d="m4 3 4 1 8 9-3 3-9-9zM14 16l5 5m-5-3 4-4M20 3l-4 1-3 4m-5 5-3 3m-2 4 5-5m-3-1 5 5"/>',
    plus: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7v10M7 12h10"/>',
    board:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/><path fill="currentColor" stroke="none" d="M4 4h5v5H4zm5 5h6v6H9zm6 6h5v5h-5zm0-11h5v5h-5zM4 15h5v5H4z"/>',
    sound:
      '<path d="m4 9 4 0 5-4v14l-5-4H4zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="m3 9 4 0 5-4v14l-5-4H3zm13 0 5 6m0-6-5 6"/>',
    players:
      '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3.1 3.1 0 0 1 0 6m2 3a5.5 5.5 0 0 1 3 5"/>',
    restart: '<path d="M4 4v6h6M4 10a8 8 0 1 1 .8 7"/>',
    flip: '<path d="m4 7 3-3m-3 3 3 3M4 7h12a3 3 0 0 1 3 3m1 7-3 3m3-3-3-3m3 3H8a3 3 0 0 1-3-3"/>',
    spark:
      '<path d="m12 2 2.4 6.7L21 11l-6.6 2.4L12 20l-2.3-6.6L3 11l6.7-2.3zM20 2v4m-2-2h4"/>',
    rewind: '<path d="m12 6-8 6 8 6zm8 0-8 6 8 6z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    zap: '<path d="M14 2 5 14h6l-1 8 9-12h-6z"/>',
    history: '<path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 .7 7M12 7v5l3 2"/>',
    undo: '<path d="m3 9 5-5M3 9l5 5m-5-5h11a6 6 0 0 1 0 12"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    flag: '<path d="M5 21V4c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
  };
  const icon = (name) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name] +
    '</svg>';
  document
    .querySelectorAll('[data-icon]')
    .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  const pieces = {
    p: 'пешка',
    n: 'конь',
    b: 'слон',
    r: 'ладья',
    q: 'ферзь',
    k: 'король',
  };
  const sides = { w: 'Белые', b: 'Чёрные' };
  const clip = {
    w: new Audio('assets/audio/king-crimson.mp3'),
    b: new Audio('assets/audio/the-world.mp3'),
    echoes: new Audio('assets/audio/echoes.mp3'),
    diamond: new Audio('assets/audio/diamond.mp3'),
  };
  const extraStands = [
    'todo', 'megumi', 'tohth',
    'enigma',
    'gold',
    'kiss',
    'heaven',
    'house',
    'superfly',
    'wonder',
    'dust',
    'sticky',
  ];
  for (const id of extraStands) {
    const version = id === 'todo' || id === 'megumi' ? '?v=2' : '';
    clip[id] = new Audio('assets/audio/' + id + '.mp3' + version);
  }
  for (const id of [
    'enigma-shot',
    'megumi-travel',
    'diavolo',
    'world-call',
    'calamity',
    'dust-trigger',
    'gojo-infinity',
    'gojo-blue',
    'gojo-red',
    'gojo-purple',
  ])
    clip[id] = new Audio('assets/audio/' + id + '.mp3');
  for (const audio of Object.values(clip)) {
    audio.preload = 'none';
    audio.volume = 0.62;
  }
  const storage = {
    read(key) {
      try {
        return localStorage.getItem('stand-chess.v1.' + key);
      } catch {
        return null;
      }
    },
    write(key, value) {
      try {
        localStorage.setItem('stand-chess.v1.' + key, value);
      } catch {}
    },
  };
  let mainGame;
  try {
    const saved = JSON.parse(storage.read('match'));
    mainGame = StandGame.restore(saved);
    if (!saved.mana)
      storage.write('match', JSON.stringify(mainGame.snapshot()));
  } catch {
    mainGame = new StandGame();
  }
  let game = mainGame,
    selected = null,
    candidates = [],
    flipped = storage.read('flipped') === 'yes';
  let sound = storage.read('sound') !== 'off',
    promote = null,
    toastTimer,
    synth;
  let focusSquare = 'e2',
    targeting = null;
  let targetOrigin = null;
  let gojoMode = null,
    purpleEnd = null;
  const cellOf = (key) => key?.slice(0, 2);
  const techniqueNames = {
    infinity: 'Бесконечность',
    blue: 'Синий',
    red: 'Красный',
    purple: 'Фиолетовый',
  };
  let gesture = null,
    suppressDragClick = false;
  let showTowerZone = true;
  const boardElement = $('board');
  const motion = window.BoardMotion;
  function pieceImage(color, type) {
    return 'assets/mobile/' + color + type.toLowerCase() + '.png';
  }
  const online = new window.StandRoom(applyRoomState, roomConnectionChanged);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && online.tournament) online.poll(true);
  });
  const roomParam = () => new URL(location.href).searchParams.get('room');
  const invitedRoom = () =>
    /^[0-9a-f]{24}$/.test(roomParam() || '') ? roomParam() : null;
  let enteringRoom = false;
  let review = null;
  const displayed = () => review || game;
  function replayStart() {
    const s = game.state,
      key = s.positions[0];
    let fen = s.startFen,
      mana;
    if (s.position) {
      const [[units, side, rights, ep], banks] = JSON.parse(key);
      if (!fen) {
        const pieces = new Map(
          units.map(([sq, c, t]) => [sq, c === 'w' ? t.toUpperCase() : t]),
        );
        const rows = [...'87654321'].map((r) =>
          [...'abcdefgh']
            .map((f) => pieces.get(f + r) || '1')
            .join('')
            .replace(/1+/g, (m) => m.length),
        );
        fen = [rows.join('/'), side, rights || '-', ep || '-', 0, 1].join(' ');
      }
      mana = Math.max(banks.w, banks.b);
    } else {
      const [position, w] = key.split('|');
      fen ||= position + ' 0 1';
      mana = Number(w);
    }
    return new StandGame(
      fen,
      mana,
      s.stands,
      s.tower,
      s.towerRadius,
      s.stickyRulesFrom > 0 ? 1 : 2,
      s.techniqueRulesFrom > 0 ? 1 : 2,
      s.shadowRulesFrom === 0 ? 2 : 1,
    );
  }
  const visibleEvents = (g) =>
    g.state.events.filter((e) => e.kind !== 'ability' || e.stand !== 'dust');
  let seekVersion = 0;
  let checkpointOwner;
  const checkpoints = new Map();
  async function seek(index) {
    window.GojoFX.stop();
    const version = ++seekVersion;
    const events = game.state.events;
    const visible = visibleEvents(game);
    const fromIndex = visibleEvents(displayed()).length;
    const step =
      Math.abs(fromIndex - index) === 1
        ? visible[Math.max(fromIndex, index) - 1]
        : null;
    resetSelection();
    stopAudio();
    window.StandEffects.stop();
    if (index >= visible.length) review = null;
    else if (online.id && Object.values(game.state.stands).includes('dust')) {
      const room = online.id;
      try {
        const data = await online.request(
          room,
          online.key,
          '',
          null,
          undefined,
          index,
        );
        if (version !== seekVersion || room !== online.id) return;
        review = StandGame.restore(data.state);
      } catch {
        if (version === seekVersion) toast('Не удалось загрузить позицию');
        return;
      }
    } else {
      if (checkpointOwner !== game) {
        checkpoints.clear();
        checkpointOwner = game;
      }
      let replay = review && fromIndex <= index ? review : null;
      let nearest = replay ? fromIndex : -1;
      for (const at of checkpoints.keys())
        if (at <= index && at > nearest) nearest = at;
      if (nearest >= 0 && (!replay || nearest !== fromIndex))
        replay = StandGame.restore(checkpoints.get(nearest), true);
      replay ||= replayStart();
      let at = visibleEvents(replay).length;
      let remaining = index - at;
      for (const e of events.slice(replay.state.events.length)) {
        if (!remaining) break;
        const isVisible = e.kind !== 'ability' || e.stand !== 'dust';
        if (isVisible) remaining--;
        // Old games can have recorded moves or captures of transparent pieces.
        if (
          replay.state.position?.stickyRules === 1 &&
          replay.state.events.length === game.state.stickyRulesFrom
        )
          replay.useCurrentStickyRules();
        if (replay.state.events.length === game.state.shadowRulesFrom) replay.useCurrentShadowRules?.();
        if (replay.state.events.length === game.state.techniqueRulesFrom) replay.useCurrentTechniques?.();
        const ok = StandAnalysis.apply(replay, e);
        if (!ok) {
          review = null;
          render();
          toast('Не удалось восстановить этот ход');
          return;
        }
        if (e.calamity)
          replay.state.events.at(-1).calamity = e.calamity.map((hit) => ({
            ...hit,
          }));
        if (isVisible && ++at % 16 === 0 && !checkpoints.has(at)) {
          if (checkpoints.size >= 12)
            checkpoints.delete(checkpoints.keys().next().value);
          checkpoints.set(at, replay.snapshot());
        }
      }
      review = replay;
    }
    render();
    motion.play(step, index < fromIndex);
  }
  $('replay-first').onclick = () => seek(0);
  $('replay-prev').onclick = () =>
    seek(Math.max(0, visibleEvents(displayed()).length - 1));
  $('replay-next').onclick = () => seek(visibleEvents(displayed()).length + 1);
  $('replay-last').onclick = () => seek(visibleEvents(game).length);
  for (const arrow of [$('replay-prev'), $('replay-next')]) {
    arrow.addEventListener('click', () => {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        arrow.animate(
          [
            { backgroundColor: '#bcd7ef35' },
            { backgroundColor: 'transparent' },
          ],
          { duration: 210, easing: 'ease-out' },
        );
    });
  }
  const strip = $('phone-moves');
  const track = document.createElement('div');
  track.className = 'move-track';
  strip.append(track);
  const beginning = node('span', 'strip-start', 'Начало партии');
  track.append(beginning);
  let stripOwner,
    stripNumber,
    stripCount = 0,
    activeToken;
  function centerToken(animate) {
    if (!activeToken) return;
    track.classList.toggle('scroll-moves', animate);
    track.style.transform =
      'translate3d(' +
      -(activeToken.offsetLeft + activeToken.offsetWidth / 2) +
      'px,0,0)';
  }
  new ResizeObserver(() => centerToken(false)).observe(strip);
  function renderReplay() {
    const events = visibleEvents(game);
    const index = review ? visibleEvents(review).length : events.length;
    $('replay-first').disabled = $('replay-prev').disabled = index === 0;
    $('replay-last').disabled = $('replay-next').disabled = !review;
    $('replay-status').textContent = review
      ? 'Просмотр · ' + index + ' / ' + events.length
      : 'Текущая позиция';
    const owner = online.id || game;
    const reset = owner !== stripOwner || events.length < stripCount;
    if (reset) {
      track.replaceChildren(beginning);
      stripOwner = owner;
      stripCount = 0;
      stripNumber = Number(game.state.startFen?.split(' ')[5]) || 1;
      activeToken = null;
    }
    const oldCount = stripCount;
    for (; stripCount < events.length; stripCount++) {
      const e = events[stripCount];
      const prev = events[stripCount - 1];
      if (!prev || prev.color === 'b' || prev.color === e.color) {
        track.append(
          node(
            'span',
            'strip-number',
            stripNumber + (e.color === 'b' ? '…' : '.'),
          ),
        );
      }
      const token = node('button', '', e.san || e.text || 'Стенд');
      token.type = 'button';
      token.dataset.ply = stripCount + 1;
      track.append(token);
      if (
        e.color === 'b' && !e.keepsTurn &&
        (e.kind === 'move' ||
          ['sticky', 'diamond', 'gold', 'kiss', 'heaven'].includes(e.stand) ||
          (e.stand === 'gojo' && e.choice !== 'infinity'))
      )
        stripNumber++;
    }
    if (activeToken?.dataset.ply === String(index) && oldCount === stripCount)
      return;
    activeToken?.classList.remove('strip-active');
    activeToken?.removeAttribute('aria-current');
    beginning.hidden = index !== 0;
    activeToken = index
      ? track.querySelector('[data-ply="' + index + '"]')
      : beginning;
    activeToken.classList.add('strip-active');
    activeToken.setAttribute('aria-current', 'step');
    centerToken(!reset && index !== 0 && oldCount !== 0);
  }
  track.addEventListener('click', (e) => {
    const token = e.target.closest('[data-ply]');
    if (token) seek(Number(token.dataset.ply));
  });
  const mayPlay = () =>
    !review &&
    (!online.id ||
      (online.ready &&
        online.connected &&
        !online.busy &&
        online.side === game.turn()));
  const stone = (color) =>
    '<span class="side-stone ' +
    (color === 'w' ? 'white' : 'black') +
    '"></span>';
  function toast(msg) {
    $('toast').textContent = msg;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2200);
  }
  function stopAudio() {
    Object.values(clip).forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
  }
  function playClip(color) {
    if (!sound) return;
    stopAudio();
    clip[color].play().catch((err) => {
      if (err.name !== 'AbortError') toast('Не удалось воспроизвести запись.');
    });
  }
  function moveSound(capture) {
    if (!sound || !(window.AudioContext || window.webkitAudioContext)) return;
    try {
      synth ||= new (window.AudioContext || window.webkitAudioContext)();
      if (synth.state === 'suspended') synth.resume().catch(() => {});
      const tone = synth.createOscillator(),
        gain = synth.createGain(),
        now = synth.currentTime;
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(capture ? 290 : 410, now);
      tone.frequency.exponentialRampToValueAtTime(90, now + 0.065);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      tone.connect(gain).connect(synth.destination);
      tone.start(now);
      tone.stop(now + 0.08);
    } catch {}
  }
  function resetSelection() {
    targeting = null;
    targetOrigin = null;
    gojoMode = purpleEnd = null;
    releaseGesture();
    selected = null;
    candidates = [];
    promote = null;
  }
  function changed(move, pose) {
    if (!window.GojoFX.firing) window.GojoFX.stop();
    review = null;
    resetSelection();
    if (!online.id) storage.write('match', JSON.stringify(game.state));
    render();
    motion.play(move, false, pose);
  }
  function selectablePiece(game, square, piece) {
    return (
      piece?.color === game.turn() &&
      (!piece.transparent || game.state.position?.stickyRules === 1) &&
      game.state.locked[piece.color] !== square
    );
  }
  let lastMate = '';
  const crown =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m2 6 5 4 5-7 5 7 5-4-3 12H5zm4 14h12v2H6z"/></svg>';
  $('mate-marks').firstElementChild.innerHTML = crown;
  function finishMarks(g, files, ranks, verdict) {
    const marks = $('mate-marks'),
      mate = verdict.startsWith('Мат');
    marks.hidden = !mate;
    if (!mate) {
      if (!review) lastMate = '';
      return;
    }
    const key = g.state.fen + '|' + g.state.events.length;
    const fresh = !review && key !== lastMate;
    if (!review) lastMate = key;
    marks.style.gridTemplateColumns = 'repeat(' + files.length + ',1fr)';
    for (const [col, file] of files.entries())
      for (const [row, rank] of ranks.entries()) {
        const piece = g.chess.get(file + rank);
        if (piece?.type !== 'k') continue;
        const badge =
          piece.color === g.turn()
            ? marks.lastElementChild
            : marks.firstElementChild;
        badge.style.gridColumn = col + 1;
        badge.style.gridRow = row + 1;
      }
    if (fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      boardElement
        .querySelector('.mated-king img')
        ?.animate(
          [
            { transform: 'rotate(0)', offset: 0 },
            { transform: 'rotate(0)', offset: 0.25 },
            { transform: 'rotate(-22deg) translateY(3%)' },
          ],
          { duration: 550, easing: 'ease-out' },
        );
      for (const badge of marks.children)
        badge.animate(
          [
            { transform: 'translateY(-40%) scale(.3)', opacity: 0 },
            {
              transform: 'translateY(1%) scale(1.12)',
              offset: 0.64,
              opacity: 1,
            },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 610, easing: 'ease-out' },
        );
    }
  }
  let boardLayout = '';
  function renderBoard(
    game = displayed(),
    verdict = game.result(),
    inCheck = game.chess.in_check(),
  ) {
    const hasRoom = Object.values(game.state.stands).includes('house');
    const files = [...(hasRoom ? 'abcdefghi' : 'abcdefgh')];
    if (flipped) files.reverse();
    const ranks = Array.from(flipped ? '12345678' : '87654321');
    const board = $('board'),
      fragment = document.createDocumentFragment(),
      playing = !verdict && mayPlay();
    board.classList.toggle('house-board', hasRoom);
    board.classList.toggle('flipped', flipped);
    $('card-w').dataset.edge = flipped ? 'top' : 'bottom';
    $('card-b').dataset.edge = flipped ? 'bottom' : 'top';
    const abilityTargets = targeting
      ? gojoMode
        ? gojoMode === 'purple'
          ? gojoOptions().map((o) => o.target)
          : gojoOptions()
              .filter((o) => !targetOrigin || o.target === targetOrigin)
              .map((o) =>
                targetOrigin ? o.choice.split(':')[1] : cellOf(o.target),
              )
        : targetOrigin
          ? game
              .choices(targeting)
              .filter((o) => o.target === targetOrigin)
              .map((o) => cellOf(o.choice))
          : game.targets(targeting).map(cellOf)
      : [];
    const shadows = game.state.position?.shadows;
    const tower = game.state.tower;
    const purpleCells = purpleEnd
      ? StandGame.purpleBand(targetOrigin, purpleEnd)
      : [];
    const occupants = game.towerOccupants();
    const lastInZone = occupants.length === 1 ? occupants[0] : null;
    $('tower-info').hidden = !tower;
    if (tower) {
      const count = occupants.length;
      $('tower-info').lastElementChild.textContent =
        'Башня ' +
        tower +
        (game.state.towerRadius === 3
          ? ' · радиус 3 клетки · '
          : ' · радиус 1 клетка · ') +
        (lastInZone
          ? 'Последняя фигура на ' + lastInZone
          : 'В зоне ' +
            count +
            ' ' +
            plural(count, 'фигура', 'фигуры', 'фигур'));
    }
    const layout = files.join('');
    const rebuild = boardLayout !== layout;
    boardLayout = layout;
    const hadFocus = board.contains(document.activeElement);
    const plain =
      !tower &&
      !targeting &&
      !inCheck &&
      !verdict.startsWith('Мат') &&
      !game.state.position?.links.length &&
      !game.state.position?.gojo && !shadows;
    let index = 0;
    for (const rank of ranks)
      for (const file of files) {
        const square = file + rank,
          piece = game.chess.get(square);
        const existing = rebuild ? null : board.children[index];
        index++;

        if (file === 'i' && !'345'.includes(rank)) {
          if (rebuild) fragment.append(node('span', 'room-void', ''));
          continue;
        }
        const target = candidates.find((m) => m.to === square);
        const key =
          plain &&
          !piece?.transparent &&
          !piece?.walk &&
          !(piece && game.state.locked[piece.color] === square)
            ? piece
              ? piece.color + piece.type
              : '-'
            : null;
        if (key && existing?.pieceKey === key) {
          existing.classList.toggle(
            'last',
            game.state.lastMove?.from === square ||
              game.state.lastMove?.to === square,
          );
          existing.classList.toggle(
            'movable',
            Boolean(playing && piece?.color === game.turn()),
          );
          existing.classList.toggle('selected', square === selected);
          existing.classList.toggle('legal', Boolean(target && !piece));
          existing.classList.toggle('capture', Boolean(target && piece));
          existing.classList.toggle('enigma-risk', Boolean(target?.shot));
          if (existing.tabIndex !== (square === focusSquare ? 0 : -1))
            existing.tabIndex = square === focusSquare ? 0 : -1;
          const pressed = String(square === selected);
          if (existing.getAttribute('aria-pressed') !== pressed)
            existing.setAttribute('aria-pressed', pressed);
          continue;
        }
        const cell = document.createElement('button');
        cell.pieceKey = key;
        cell.type = 'button';
        cell.dataset.square = square;
        cell.className = 'sq';
        if (file === 'i') cell.classList.add('room-square');
        for (const [side, pair] of Object.entries(shadows || {})) {
          if (!pair.includes(square)) continue;
          cell.classList.add('shadow-' + side);
          cell.append(node('span', 'shadow-mark shadow-' + side, ''));
        }
        if (square === cellOf(targetOrigin)) cell.classList.add('selected');
        if (purpleCells.includes(square)) cell.classList.add('purple-area');
        if (candidates.some((m) => m.to === square && m.shot))
          cell.classList.add('enigma-risk');
        if (tower && Object.values((game.state.position || game.state).towerCaptures || {})
          .some(lock => lock.squares.some(key => cellOf(key) === square))) {
          cell.classList.add('tower-captive');
          cell.append(node('span', 'tower-captive-mark', ''));
        }
        if (tower && inTower(tower, square, game.state.towerRadius)) {
          if (showTowerZone) {
            const field = node('span', 'tower-field', '');
            const col = files.indexOf(file),
              row = ranks.indexOf(rank);
            for (const [edge, f, r] of [
              ['left', col - 1, row],
              ['right', col + 1, row],
              ['top', col, row - 1],
              ['bottom', col, row + 1],
            ]) {
              if (
                !files[f] ||
                !ranks[r] ||
                !inTower(tower, files[f] + ranks[r], game.state.towerRadius)
              )
                field.classList.add('edge-' + edge);
            }
            cell.append(field);
          }
          if (square === tower) {
            const marker = node(
              'span',
              'tower-marker' + (piece ? ' shared' : ''),
              '',
            );
            marker.innerHTML = icon('tower');
            cell.append(marker);
          }
          if (square === lastInZone && showTowerZone)
            cell.classList.add('tower-last');
        }
        const locked = piece && game.state.locked[piece.color] === square;
        if (locked) cell.classList.add('gravity-lock');
        const abilityTarget = abilityTargets.includes(square);
        if (abilityTarget && gojoMode === 'purple')
          cell.classList.add('gojo-aim-point');
        else if (abilityTarget)
          cell.classList.add('stand-target', game.state.stands[targeting]);
        cell.tabIndex = square === focusSquare ? 0 : -1;
        if ((file.charCodeAt(0) - 97 + Number(rank)) % 2 === 1)
          cell.classList.add('dark');
        if (
          [game.state.lastMove?.from, game.state.lastMove?.to].includes(square)
        )
          cell.classList.add('last');
        if (square === cellOf(selected)) cell.classList.add('selected');
        if (target) cell.classList.add(target.captured ? 'capture' : 'legal');
        if (inCheck && piece?.type === 'k' && piece.color === game.turn())
          cell.classList.add('check');
        if (
          verdict.startsWith('Мат') &&
          piece?.type === 'k' &&
          piece.color === game.turn()
        )
          cell.classList.add('mated-king');
        const transparency = piece?.transparent;
        const transparencyLabel = transparency
          ? 'Sticky Fingers · ' +
            (game.state.position?.stickyRules === 1
              ? 'фигура может ходить, и её можно взять.'
              : 'фигура неподвижна, защищена от взятия и не даёт шах.') +
            ' Сквозь неё можно пройти. Осталось ' +
            transparency.turns +
            ' ' +
            plural(transparency.turns, 'ход', 'хода', 'ходов') +
            (transparency.caster === 'w' ? ' белых.' : ' чёрных.')
          : '';
        const label =
          square +
          (piece
            ? ', ' + sides[piece.color] + ', ' + pieces[piece.type]
            : ', пусто') +
          (target ? ', доступный ход' : '') +
          (locked ? ', под действием Three Freeze' : '') +
          (transparency ? ', прозрачная фигура, ' + transparencyLabel : '') +
          (square === tower ? ', башня Super Fly' : '') +
          (cell.classList.contains('tower-captive') ? ', удерживается башней' : '') +
          (square === lastInZone ? ', последняя фигура в зоне башни' : '') +
          (cell.classList.contains('shadow-w') ? ', тень белых' : '') +
          (cell.classList.contains('shadow-b') ? ', тень чёрных' : '') +
          (target?.exit ? ', переход на ' + target.exit : '') +
          (abilityTarget ? ', цель стенда' : '');
        cell.setAttribute('aria-label', label);
        cell.setAttribute('aria-pressed', String(square === cellOf(selected)));
        if (file === (flipped ? 'h' : 'a'))
          cell.append(node('span', 'coord rank', rank));
        if (file === 'i') cell.append(node('span', 'coord rank', square));
        if (rank === ranks[7]) cell.append(node('span', 'coord file', file));
        if (piece) {
          if (playing && !targeting && selectablePiece(game, square, piece))
            cell.classList.add('movable');
          const img = document.createElement('img');
          if (transparency) {
            img.classList.add('piece', 'sticky-transparent');
            cell.title = transparencyLabel;
          }
          img.src = pieceImage(piece.color, piece.walk || piece.type);
          img.alt = '';
          img.draggable = false;
          cell.append(img);
          if (game.state.position?.gojo) {
            const keys = game.pieceKeys(square);
            if (keys.some((key) => key.length > 2)) {
              cell.classList.add('infinity-square');
              cell.classList.toggle('shared-square', keys.length > 1);
              const labels = [];
              for (const [i, key] of keys.entries()) {
                const unit = game.state.position.units[key];
                const sprite = i ? document.createElement('img') : img;
                sprite.src = pieceImage(unit.color, unit.walk || unit.type);
                sprite.dataset.unit = key;
                sprite.classList.toggle('infinity-piece', key.length > 2);
                sprite.draggable = false;
                sprite.alt = '';
                if (i) cell.append(sprite);
                labels.push(
                  sides[unit.color] +
                    ' · ' +
                    pieces[unit.type] +
                    (key.length > 2 ? ' под Бесконечностью' : ''),
                );
              }
              cell.classList.toggle(
                'movable',
                playing &&
                  !targeting &&
                  keys.some((key) =>
                    selectablePiece(game, key, game.p.units[key]),
                  ),
              );
              cell.setAttribute(
                'aria-label',
                square + ', ' + labels.join(', '),
              );
              cell.title = labels.join(' / ');
            }
          }
          const link = game.state.position?.links.find(
            (l) => l.clone === square || l.original === square,
          );
          if (link) {
            const badge = node(
              'span',
              'unit-badge kiss',
              link.clone === square ? 'Ⅱ' : 'Ⅰ',
            );
            badge.title =
              (link.clone === square ? 'Копия' : 'Оригинал') +
              ' · осталось ходов: ' +
              link.left;
            cell.append(badge);
            cell.setAttribute('aria-label', label + ', ' + badge.title);
          }
          if (piece.walk) {
            const badge = node(
              'span',
              'walk-badge',
              { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' }[piece.type],
            );
            badge.title =
              'Исходная фигура — ' +
              pieces[piece.type] +
              '. Ходит как ' +
              pieces[piece.walk];
            cell.title = [cell.title, badge.title].filter(Boolean).join(' · ');
            cell.append(badge);
            cell.setAttribute(
              'aria-label',
              cell.getAttribute('aria-label') + ', ' + badge.title,
            );
          }
        } else if (
          abilityTarget &&
          game.state.stands[targeting] === 'diamond'
        ) {
          const f = game.state.fallen.find(
            (f) => f.home === square && f.color === targeting,
          );
          const ghost = document.createElement('img');
          ghost.src = pieceImage(targeting, f.type);
          ghost.alt = '';
          ghost.className = 'revive-ghost';
          ghost.draggable = false;
          cell.append(ghost);
          cell.setAttribute(
            'aria-label',
            square + ', восстановить: ' + pieces[f.type],
          );
        }
        if (existing) existing.replaceWith(cell);
        else fragment.append(cell);
      }
    if (rebuild) board.replaceChildren(fragment);
    motion.sync();
    finishMarks(game, files, ranks, verdict);
    window.PieceEffects.sync();
    window.BoardStandFX.sync();
    const reader = game.turn();
    const canRead = !review && !verdict && game.state.position?.prophecy?.[reader] &&
      (!online.id || (online.ready && online.connected && online.side === reader));
    window.TohthBook.sync(canRead ? game : null, flipped);
    if (hadFocus) {
      const focus = board.querySelector('[tabindex="0"]');
      if (focus !== document.activeElement)
        focus?.focus({ preventScroll: true });
    }
  }
  function node(tag, cls, value) {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = value;
    return el;
  }
  function renderLog() {
    const log = $('journal-list'),
      events = visibleEvents(game);
    const count = events.filter(
      (e) =>
        (e.kind === 'move' ||
          (e.kind === 'ability' &&
            ((e.stand === 'gojo' && e.choice !== 'infinity') ||
              ['diamond', 'gold', 'heaven', 'kiss', 'sticky'].includes(
                e.stand,
              )))) &&
        !e.erased && !e.keepsTurn,
    ).length;
    $('event-count').textContent =
      count + ' ' + plural(count, 'ход', 'хода', 'ходов');
    const fragment = document.createDocumentFragment();
    const first = node('div', 'entry empty', '');
    const flag = node('i', '', '');
    flag.innerHTML = icon('flag');
    first.append(flag, node('span', '', 'Партия началась'));
    fragment.append(first);
    for (const [i, e] of events.entries()) {
      const row = node('div', 'entry' + (e.erased ? ' erased' : ''), '');
      row.append(node('small', '', String(i + 1).padStart(2, '0')));
      if (e.kind === 'move') {
        const side = node(
          'span',
          'side-stone ' + (e.color === 'w' ? 'white' : 'black'),
          '',
        );
        side.title = sides[e.color];
        row.append(
          side,
          node('span', 'move-san', e.san),
          node(
            'span',
            'detail',
            cellOf(e.from) +
              ' → ' +
              e.to +
              (e.detonation
                ? ' · Bites the Dust уничтожил атакующую фигуру'
                : '') +
              (e.shot ? ' · Enigma уничтожила фигуру' : '') +
              (e.erased ? ' · стёрт' : ''),
          ),
        );
      } else {
        row.append(
          node(
            'span',
            'ability-event ' + (game.state.stands[e.color] || ''),
            e.text,
          ),
        );
        if (e.stand === 'sticky') {
          const duration =
            e.color === 'w' ? 'два хода белых' : 'два хода чёрных';
          row.append(
            node(
              'span',
              'detail',
              (pieces[e.piece] || 'фигура') +
                ' ' +
                e.target +
                ' · прозрачность на ' +
                duration,
            ),
          );
        } else if (e.detail) row.append(node('span', 'detail', e.detail));
      }
      for (const hit of e.calamity || []) {
        const accident = [
          'Упала вывеска',
          'Налетела тележка',
          'Прорвало трубу',
        ][hit.variant];
        row.append(
          node(
            'span',
            'detail',
            accident + ' · ' + pieces[hit.type] + ' ' + hit.square,
          ),
        );
      }
      fragment.append(row);
    }
    log.replaceChildren(fragment);
    log.scrollTop = log.scrollHeight;
  }
  function plural(n, one, few, many) {
    return n % 10 === 1 && n % 100 !== 11
      ? one
      : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
        ? few
        : many;
  }
  function renderSound() {
    const btn = $('sound-toggle');
    btn.querySelector('span').textContent = sound ? 'Звук вкл.' : 'Звук выкл.';
    btn.querySelector('i').innerHTML = icon(sound ? 'sound' : 'mute');
    btn.setAttribute('aria-pressed', String(sound));
    btn.setAttribute('aria-label', sound ? 'Выключить звук' : 'Включить звук');
    btn.title = btn.getAttribute('aria-label');
  }
  const grades = {
    Бриллиантовый: ['!!', 'brilliant'],
    Сильный: ['!', 'great'],
    Книжный: ['▤', 'book'],
    Лучший: ['★', 'best'],
    Отличный: ['✓', 'excellent'],
    Хороший: ['+', 'good'],
    Неточность: ['?!', 'inaccuracy'],
    Ошибка: ['?', 'mistake'],
    'Упущенный шанс': ['×', 'miss'],
    Зевок: ['??', 'blunder'],
    Стёрт: ['↶', 'special'],
    Ловушка: ['◇', 'special'],
    'По правилам стенда': ['✦', 'special'],
  };
  function gradeBadge(tag) {
    const [mark, type] = grades[tag];
    const badge = node('span', 'grade-badge grade-' + type, mark);
    badge.setAttribute('aria-hidden', 'true');
    return badge;
  }
  let reportOwner = null,
    reportKey = '',
    analysisRun = 0,
    openingTimer;
  function showReport() {
    if (document.documentElement.dataset.view === 'home') return;
    if (document.querySelector('.purple-night')) {
      openingTimer = setTimeout(showReport, 300);
      return;
    }
    if (game.result() && !$('review-dialog').open)
      $('review-dialog').showModal();
  }
  $('open-report').onclick = showReport;
  async function showReportMove(index) {
    $('phone-history').close();
    $('review-dialog').close();
    await seek(index);
    $('board').scrollIntoView({ block: 'center' });
  }
  $('walk-report').onclick = () => {
    const first = $('analysis-rows').firstElementChild;
    if (first) showReportMove(Number(first.dataset.index));
    else $('review-dialog').close();
  };
  function renderAssessment(g, finished = game.result()) {
    const key = finished ? game.state.events.length + '|' + game.state.fen : '';
    $('match-review').hidden = !finished;
    if (reportOwner !== game || reportKey !== key) {
      analysisRun++;
      reportOwner = game;
      reportKey = key;
      clearTimeout(openingTimer);
      $('review-dialog').close();
      $('analysis-rows').replaceChildren();
      const connecting =
        invitedRoom() ||
        ['duel', 'cup'].some((p) => new URL(location.href).searchParams.has(p));
      if (finished && (!connecting || online.id)) {
        const mate = finished.startsWith('Мат');
        const timeout = online.tournament?.clock?.ended?.reason === 'timeout';
        const winner = timeout
          ? online.tournament.clock.ended.winner
          : mate
            ? game.turn() === 'w'
              ? 'b'
              : 'w'
            : '';
        $('review-heading').textContent = winner
          ? 'Победа ' + (winner === 'w' ? 'белых' : 'чёрных')
          : 'Ничья';
        $('review-result').textContent = winner
          ? (timeout ? 'По времени' : 'Мат') +
            '  ·  ' +
            (winner === 'w' ? '1 – 0' : '0 – 1')
          : finished.replace(/^Ничья[ ·]*/, '') + '  ·  ½ – ½';
        $('report-players').replaceChildren();
        for (const c of ['w', 'b']) {
          const stand = STANDS[game.state.stands[c]];
          const card = node(
            'div',
            'report-player ' + (c === 'w' ? 'white-player' : 'black-player'),
            '',
          );
          const avatar = document.createElement('img');
          avatar.src = 'assets/art/' + stand.art + '-avatar.webp';
          avatar.alt = '';
          const color = node(
            'small',
            'report-side',
            c === 'w' ? 'Белые' : 'Чёрные',
          );
          const accuracy = node('b', 'report-accuracy', '—');
          accuracy.id = 'accuracy-' + c;
          const metric = node('div', 'report-metric', '');
          metric.append(accuracy, node('small', '', 'точность'));
          card.append(
            avatar,
            color,
            node('strong', 'report-name', stand.user),
            metric,
          );
          $('report-players').append(card);
        }
        openingTimer = setTimeout(showReport, mate ? 750 : 0);
        analyseMatch();
      }
    }
    if (!finished) {
      $('selected-note').textContent = '';
      return;
    }
    const index = visibleEvents(g).length;
    let note = '';
    boardElement.querySelector('.review-square-grade')?.remove();
    for (const row of $('analysis-rows').children) {
      const active = Number(row.dataset.index) === index;
      row.setAttribute('aria-current', String(active));
      if (active) {
        note = row.dataset.note;
        const sq = row.dataset.square;
        if (sq && /^[a-i][1-8]$/.test(sq)) {
          const badge = gradeBadge(row.dataset.grade);
          badge.classList.add('review-square-grade');
          boardElement
            .querySelector('[data-square="' + sq + '"]')
            ?.append(badge);
        }
      }
    }
    $('selected-note').textContent = note;
  }
  function reportRow(event, index, row, scoreText) {
    const button = node('button', 'analysis-row', '');
    button.type = 'button';
    button.dataset.index = index;
    button.dataset.square = event.to || event.target || '';
    button.dataset.grade = row.tag;
    button.dataset.note =
      row.played + ' · ' + row.tag + (row.note ? '. ' + row.note : '');
    button.append(
      node('span', 'analysis-number', String(index)),
      node('i', 'side-stone ' + (event.color === 'w' ? 'white' : 'black'), ''),
    );
    const move = node('span', 'analysis-action', row.played);
    if (
      row.best &&
      row.best !== row.played &&
      ['Неточность', 'Ошибка', 'Зевок', 'Упущенный шанс'].includes(row.tag)
    )
      move.append(node('small', '', 'Лучше сыграть ' + row.best));
    const tag = node('span', 'move-grade', row.tag);
    tag.prepend(gradeBadge(row.tag));
    button.append(move, tag, node('b', '', scoreText));
    button.onclick = () => showReportMove(index);
    return button;
  }
  function drawReport(scores, rows) {
    const points = scores.map((score, i) =>
      [
        scores.length > 1 ? (400 * i) / (scores.length - 1) : 0,
        61 - 60 * StandAnalysis.share(score),
      ]
        .map((n) => n.toFixed(2))
        .join(' '),
    );
    if (points.length === 1) points.push('400 ' + points[0].split(' ')[1]);
    const curve = 'M' + points.join(' L');
    $('chart-line').setAttribute('d', curve);
    $('chart-fill').setAttribute('d', curve + ' L400 62 L0 62 Z');
    const totals = $('grade-counts');
    totals.replaceChildren();
    for (const [tag, [, type]] of Object.entries(grades)) {
      const matches = rows.filter((r) => r.tag === tag);
      if (!matches.length && type === 'special') continue;
      const tr = document.createElement('tr');
      const title = node('th', '', tag);
      title.scope = 'row';
      title.prepend(gradeBadge(tag));
      tr.append(title);
      for (const side of ['w', 'b']) {
        const found = matches.filter((r) => r.color === side);
        const cell = document.createElement('td');
        if (found.length) {
          const jump = node('button', 'grade-jump', String(found.length));
          jump.setAttribute(
            'aria-label',
            (side === 'w' ? 'Белые' : 'Чёрные') +
              ', ' +
              tag +
              ', ' +
              found.length +
              '. Перейти к ходу',
          );
          jump.onclick = () => showReportMove(found[0].index);
          cell.append(jump);
        } else cell.textContent = '0';
        tr.append(cell);
      }
      totals.append(tr);
    }
  }
  $('retry-report').onclick = () => analyseMatch();
  async function analyseMatch() {
    const current = ++analysisRun,
      live = game,
      events = live.state.events,
      room = online.id;
    const remote = room && Object.values(live.state.stands).includes('dust');
    const counts = { w: [], b: [] };
    const list = $('analysis-rows'),
      status = $('analysis-status'),
      btn = $('walk-report');
    const scores = [],
      rows = [];
    btn.disabled = true;
    $('retry-report').hidden = true;
    $('grade-counts').replaceChildren();
    for (const id of ['chart-line', 'chart-fill']) $(id).removeAttribute('d');
    list.replaceChildren();
    const total = visibleEvents(live).length;
    let worker = null;
    try {
      if (location.protocol !== 'file:' && typeof Worker !== 'undefined')
        worker = new Worker('analysis-worker.js?v=10');
      async function analyse(before, after, event) {
        if (worker) {
          try {
            return await new Promise((resolve, reject) => {
              worker.onmessage = ({ data }) =>
                data.error ? reject(Error()) : resolve(data.row);
              worker.onerror = reject;
              worker.postMessage({ before, after, event });
            });
          } catch {
            worker.terminate();
            worker = null;
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        return StandAnalysis.grade(before, after, event);
      }
      const frame = async (i) =>
        StandGame.restore(
          (await online.request(room, online.key, '', null, undefined, i))
            .state,
        );
      status.textContent = 'Разбор · 0 / ' + total;
      let position = remote ? await frame(0) : replayStart(),
        index = 0;
      scores.push(StandAnalysis.balance(position));
      for (const event of events) {
        if (current !== analysisRun) return;
        if (
          position.state.position?.stickyRules === 1 &&
          position.state.events.length === live.state.stickyRulesFrom
        )
          position.useCurrentStickyRules();
        if (position.state.events.length === live.state.shadowRulesFrom) position.useCurrentShadowRules?.();
        if (position.state.events.length === live.state.techniqueRulesFrom) position.useCurrentTechniques?.();
        const before = position.snapshot();
        if (remote) position = await frame(index + 1);
        else if (!StandAnalysis.apply(position, event)) throw Error('history');
        if (event.kind === 'ability' && event.stand === 'dust') continue;
        index++;
        if (event.kind === 'debug') continue;
        let row = await analyse(before, position.snapshot(), event);
        if (current !== analysisRun) return;
        if (event.erased) row = { ...row, tag: 'Стёрт', accuracy: null };
        if (row.accuracy !== null) counts[event.color].push(row.accuracy);
        const score = StandAnalysis.balance(position);
        scores.push(score);
        rows.push({ tag: row.tag, color: event.color, index });
        list.append(
          reportRow(
            event,
            index,
            row,
            StandAnalysis.label(score, position.result()),
          ),
        );
        status.textContent = 'Разбор · ' + index + ' / ' + total;
      }
      if (current !== analysisRun) return;
      for (const c of ['w', 'b']) {
        const scores = counts[c];
        $('accuracy-' + c).textContent = scores.length
          ? (scores.reduce((a, b) => a + b, 0) / scores.length).toLocaleString(
              'ru-RU',
              { maximumFractionDigits: 1 },
            ) + '%'
          : '—';
      }
      drawReport(scores, rows);
      btn.disabled = false;
      btn.textContent = rows.length ? 'Смотреть ходы' : 'К доске';
      status.textContent = '';
      renderAssessment(displayed());
    } catch {
      if (current === analysisRun) {
        status.textContent =
          'Не удалось завершить разбор. Можно попробовать ещё раз.';
        $('retry-report').hidden = false;
      }
    } finally {
      worker?.terminate();
    }
  }
  function render(game = displayed()) {
    renderReplay();
    const s = game.state,
      result = game.result(),
      color = game.turn(),
      check = game.chess.in_check();
    renderBoard(game, result, check);
    if ($('phone-history').open) renderLog();
    renderSound();
    renderAssessment(game, review ? undefined : result);
    let turnLabel =
      result ||
      (s.freeze
        ? s.freeze === 2
          ? (color === 'w' ? 'Ход белых' : 'Ход чёрных') + ' · первый ход'
          : (color === 'w' ? 'Ход белых' : 'Ход чёрных') + ' · второй ход'
        : (check ? 'Шах · ' : '') +
          (color === 'w' ? 'Ход белых' : 'Ход чёрных'));
    if (review) turnLabel = 'Просмотр · ' + turnLabel;
    else if (online.id && !result) {
      if (!online.connected) turnLabel = 'Восстанавливаем связь…';
      else if (!online.ready)
        turnLabel = online.tournament
          ? 'Ожидаем соперника в лобби'
          : 'Ожидаем друга';
      else turnLabel += online.side === color ? ' · ваш ход' : ' · ход друга';
    }
    $('turn').innerHTML =
      (result ? '<i>' + icon('flag') + '</i>' : stone(color)) + '<span></span>';
    $('turn').lastElementChild.textContent = turnLabel;
    if (!review) {
      const position = online.id
        ? 'Онлайн · ' + turnLabel
        : s.events.length
          ? turnLabel + ' · ход ' + s.fen.split(' ')[5]
          : 'Начальная позиция';
      window.StandHome.position(
        position,
        Boolean(s.events.length || online.id),
        result,
      );
    }
    $('turn').classList.toggle('in-check', check);
    $('turn').classList.toggle('frozen', Boolean(s.freeze) && !result);
    $('turn').classList.toggle('finished', Boolean(result));
    document.body.dataset.timeStopped = String(Boolean(s.freeze) && !result);
    $('move-number').textContent = 'Ход ' + s.fen.split(' ')[5];
    renderPowers(game, result);
    $('leave-match').hidden = !online.id;
    $('cup-clocks').hidden = !online.tournament;
    $('cup-report-link').hidden = !online.tournament;
    document.querySelector('[data-command="leave-match"]').hidden = !online.id;
    document.querySelector('[data-command="open-report"]').hidden =
      $('match-review').hidden;
    $('setting-sound').checked = sound;
    $('match-type').textContent = online.id
      ? 'Онлайн · вы играете за ' + (online.side === 'w' ? 'белых' : 'чёрных')
      : 'Локальная партия';
    $('new-game').disabled = Boolean(online.id);
    $('choose-stands').hidden = Boolean(online.id || game.state.events.length);
    $('online-open').classList.toggle('active', Boolean(online.id));
    $('online-open').setAttribute('aria-pressed', String(Boolean(online.id)));
    if ($('online').open) renderRoomDialog();
    const trapped = s.position?.snared[color];
    $('target-hint').hidden = !targeting && !trapped;
    if (trapped)
      $('target-hint').textContent =
        'Enigma · отступление уничтожит фигуру. Опасные ходы отмечены красным.';
    if (targeting)
      $('target-hint').textContent = {
        gojo:
          gojoMode === 'purple'
            ? purpleEnd
              ? targetOrigin +
                ' → ' +
                purpleEnd +
                ' · Под ударом вертикали ' +
                [targetOrigin, StandGame.purpleBand(targetOrigin, purpleEnd)[8]]
                  .map((sq) => sq[0])
                  .join(' и ') +
                '.'
              : 'Выберите вертикаль для выстрела от 1-й горизонтали до 8-й.'
            : gojoMode === 'infinity'
              ? 'Бесконечность · выберите фигуру для защиты.'
              : targetOrigin
                ? 'Выберите подсвеченную клетку назначения.'
                : techniqueNames[gojoMode] + ' · выберите фигуру.',
        todo: targetOrigin ? 'Выберите вторую свою фигуру для обмена.' : 'Выберите первую свою фигуру для Буги-вуги.',
        megumi: (targetOrigin ? 'Вторая тень' : 'Первая тень') + ' · выберите пустую клетку в пяти или более клетках от своего короля.',
        echoes: 'Выберите фигуру соперника, которую прижмёт Echoes.',
        diamond: 'Выберите стартовую клетку для восстановления.',
        gold: 'Выберите свою пешку.',
        kiss: targetOrigin
          ? 'Выберите соседнюю клетку для копии.'
          : 'Выберите свою фигуру для копирования.',
        heaven: 'Выберите фигуру в радиусе трёх клеток от своего короля.',
        dust: 'Выберите свою фигуру для тайной метки.',
        sticky:
          'Выберите свою или чужую фигуру, кроме короля. Она станет прозрачной и неподвижной. Затем можно сделать ход другой фигурой.',
      }[s.stands[targeting]];
    if (gojoMode && targeting) {
      const hint = $('target-hint');
      if (purpleEnd) {
        const fire = node('button', 'gojo-confirm', 'Выпустить Фиолетовый');
        fire.onclick = () =>
          useStand(targeting, targetOrigin, 'purple:' + purpleEnd);
        hint.append(' ', fire);
      }
      const cancel = node('button', 'gojo-cancel', 'Отмена');
      cancel.onclick = () => {
        resetSelection();
        render();
      };
      hint.append(' ', cancel);
    }
  }
  function renderPowers(game = displayed(), result = game.result()) {
    const s = game.state,
      color = game.turn();
    $('stand-cost').textContent = ['w', 'b'].every((c) =>
      s.stands[c] === 'house',
    )
      ? 'Пассивные стенды действуют с начала партии'
      : '+10 маны за свой ход';
    for (const side of ['w', 'b']) {
      const id = s.stands[side],
        stand = STANDS[id],
        card = $('card-' + side);
      if (card.dataset.stand !== id) {
        card.dataset.stand = id;
        card.className = 'stand-card ' + id;
        const portrait = card.querySelector('.stand-portrait');
        portrait.style.backgroundImage = 'url("assets/art/' + stand.art + '-avatar.webp")';
        portrait.setAttribute('aria-label', (side === 'w' ? 'Белые' : 'Чёрные') + ' · ' + stand.name + ' · описание способности');
        card.querySelector('.art-scene img').src =
          'assets/art/' + stand.art + '.webp';
        card.querySelector('h3').textContent = stand.name;
        card.querySelector('.power-name').innerHTML =
          '<i>' + icon(stand.icon) + '</i>' + stand.power;
        card.querySelector('.stand-body p').textContent = stand.description;
      }
      if (id === 'wonder') {
        const counter = s.position?.wonder?.[side] || 0;
        card.querySelector('.power-name').innerHTML =
          '<i>' +
          icon(stand.icon) +
          '</i>' +
          stand.power +
          (counter
            ? ' · ещё ' +
              counter +
              ' ' +
              plural(counter, 'ход', 'хода', 'ходов') +
              ' соперника'
            : '');
      }
      const meter = $('mana-' + side);
      const passive = id === 'house';
      const towerToggle = $('tower-zone-' + side);
      towerToggle.hidden = id !== 'superfly';
      if (id === 'superfly') {
        towerToggle.textContent = showTowerZone ? 'Скрыть зону' : 'Показать зону';
        towerToggle.setAttribute('aria-pressed', String(showTowerZone));
        const lock = (s.position || s).towerCaptures?.[side];
        if (lock) towerToggle.textContent += ' · ' + lock.left + ' ' + plural(lock.left,'ход','хода','ходов');
        card.querySelector('.power-name').textContent = lock ? 'Захват · осталось ходов соперника: ' + lock.left : stand.power;
      }
      const max = stand.cost || MAX_MANA;
      const capacity = stand.manaCap || max;
      const stage = s.position?.gojo?.[side];
      const technique = ['Бесконечность', 'Синий или Красный', 'Фиолетовый'][stage];
      const ultimate = id === 'gojo' && stage === 2;
      if (id === 'gojo') {
        card.querySelector('.power-name').textContent = 'Техника ' + (stage + 1) + '/3 · ' + technique;
        card.classList.toggle('ultimate-ready', ultimate);
      }
      const mergeButton = $('merge-' + side);
      mergeButton.hidden = !s.position?.links.some((l) => l.owner === side);
      mergeButton.disabled =
        !!review ||
        !!result ||
        (online.id &&
          (online.side !== side || online.busy || !online.connected)) ||
        !game.canMerge?.(side);
      if (id === 'megumi') {
        const pair = s.position.shadows?.[side];
        card.querySelector('.power-name').textContent = pair ? 'Тени · ' + pair.join(' ↔ ') : stand.power;
      }
      const privateMana = id === 'dust' && side !== (online.side || color);
      meter.hidden = passive || privateMana;
      const powerButton = $('power-' + side);
      powerButton.hidden = privateMana;
      if (privateMana) {
        meter.removeAttribute('aria-valuenow');
        meter.style.removeProperty('--mana-fill');
        meter.querySelector('b').textContent = '';
        powerButton.disabled = true;
        powerButton.removeAttribute('title');
        powerButton.removeAttribute('aria-label');
        powerButton.textContent = stand.action;
        continue;
      }
      const blocked = game.abilityBlock(side),
        btn = $('power-' + side);
      if (passive) {
        btn.innerHTML = '<i>' + icon('board') + '</i>Показать комнату';
        btn.disabled = false;
        btn.title = 'Призрачные клетки i3–i5';
        btn.removeAttribute('aria-pressed');
        btn.setAttribute('aria-label', 'Показать призрачную комнату');
        continue;
      }
      btn.removeAttribute('aria-pressed');
      btn.disabled =
        Boolean(blocked) || !mayPlay() || (online.id && online.side !== side);
      btn.title = blocked || 'Потратить ' + max + ' маны';
      let action = targeting === side ? 'Отмена выбора' : stand.action;
      if (id === 'gojo' && targeting !== side) action = technique + ' · ' + max + ' маны';
      if (blocked) {
        if (result) action = 'Партия завершена';
        else if (s.freeze) action = 'Время остановлено';
        else if (s.mana[side] < max) action = 'Нужно ' + max + ' маны';
        else if (color !== side)
          action = side === 'w' ? 'В ход белых' : 'В ход чёрных';
        else action = blocked;
      }
      btn.replaceChildren(node('i', '', ''), document.createTextNode(action));
      btn.firstChild.innerHTML = icon(blocked ? 'clock' : 'zap');
      btn.setAttribute('aria-label', stand.name + ' · ' + (blocked || action));
      if (id === 'tohth' && color === side && window.TohthBook.available()) {
        btn.disabled = false;
        btn.replaceChildren(node('i', '', ''), document.createTextNode('Достать книгу'));
        btn.firstChild.innerHTML = icon('book');
        btn.title = 'Посмотреть предсказания · осталось ходов ' + s.position.prophecy[side];
        btn.setAttribute('aria-label', 'Достать книгу Тота');
      }
      const value = s.mana[side];
      meter.setAttribute('aria-valuenow', String(value));
      meter.setAttribute('aria-valuemax', String(capacity));
      meter.style.setProperty('--mana-fill', value / capacity);
      meter.querySelector('b').textContent = value + ' / ' + capacity;
    }
  }
  function makeMove(from, to, promotion, pose) {
    if (!mayPlay()) return;
    if (online.id) {
      if (pose) motion.drop(from, to, pose, true);
      online
        .act({ type: 'move', from, to, promotion })
        .then((ok) => {
          if (!ok) motion.clear();
        })
        .catch((error) => {
          motion.clear();
          roomActionError(error);
        });
      return;
    }
    const wasFrozen = game.state.freeze > 0;
    const move = game.move(from, to, promotion);
    if (!move) {
      return;
    }
    moveSound(move.captured);
    changed(game.state.events.at(-1), pose);
    if (playCalamity(game.state.events.at(-1)?.calamity)) return;
    if (move.detonation) {
      playStand('detonate', move.detonation.square, move.detonation);
      return;
    }
    if (move.shot)
      playStand('shot', to, {
        type: move.walk || move.piece,
        color: move.color,
      });
    else if (move.exit) playStand('megumi', to, move);
    else if (to[0] === 'i') playStand('house', to);
    if (wasFrozen && (!game.state.freeze || game.result()))
      window.StandEffects.play('resume', sound);
  }
  function gojoOptions() {
    return game
      .choices(targeting)
      .filter((o) => o.choice.split(':')[0] === gojoMode);
  }
  function chooseOption(title, items, onPick) {
    const dialog = $('stand-choice'),
      list = $('stand-options');
    $('stand-choice-title').textContent = title;
    list.replaceChildren();
    for (const [key, label] of items) {
      const btn = node('button', 'tool-button', label);
      btn.dataset.choice = key;
      btn.onclick = () => {
        dialog.close();
        onPick(key);
      };
      list.append(btn);
    }
    dialog.showModal();
  }
  function chooseUnit(keys, onPick) {
    if (keys.length === 1) return onPick(keys[0]);
    if (keys.length)
      chooseOption(
        'Выберите фигуру на ' + cellOf(keys[0]),
        keys.map((key) => {
          const unit = game.p.units[key];
          return [
            key,
            sides[unit.color] +
              ' · ' +
              pieces[unit.walk || unit.type] +
              (key.length > 2 ? ' · ∞' : ''),
          ];
        }),
        onPick,
      );
  }
  function chooseSquare(square, pose, unitKey) {
    focusSquare = square;
    if (game.result() || !mayPlay()) return;
    if (targeting) {
      const id = game.state.stands[targeting];
      if (id === 'gojo') {
        const opts = gojoOptions();
        if (gojoMode === 'purple') {
          const line = opts.find((o) => o.target[0] === square[0]);
          if (!line) return;
          targetOrigin = line.target;
          purpleEnd = line.choice.split(':')[1];
          render();
          return;
        }
        if (targetOrigin) {
          if (
            !opts.some(
              (o) =>
                o.target === targetOrigin &&
                o.choice === gojoMode + ':' + square,
            )
          )
            return;
          useStand(targeting, targetOrigin, gojoMode + ':' + square);
          return;
        }
        const keys = [
          ...new Set(
            opts
              .filter((o) => cellOf(o.target) === square)
              .map((o) => o.target),
          ),
        ];
        chooseUnit(keys, (key) => {
          if (gojoMode === 'infinity') useStand(targeting, key, 'infinity');
          else {
            targetOrigin = key;
            render();
          }
        });
        return;
      }
      if (targetOrigin) {
        const options = game.choices(targeting).filter(o => o.target === targetOrigin && cellOf(o.choice) === square);
        const keys = options.map(o => o.choice);
        if (keys.length) chooseUnit(keys, key => useStand(targeting, targetOrigin, key));
        return;
      }
      if (!unitKey && game.p?.gojo) {
        const keys = game
          .targets(targeting)
          .filter((key) => cellOf(key) === square);
        chooseUnit(keys, (key) => chooseSquare(square, pose, key));
        return;
      }
      square = unitKey || square;
      if (!game.targets(targeting).includes(square)) return;
      if (['kiss', 'todo', 'megumi'].includes(id)) {
        targetOrigin = square;
        render();
        return;
      }
      if (id === 'heaven' || id === 'gold') {
        const dialog = $('stand-choice'),
          opts = $('stand-options');
        opts.replaceChildren();
        $('stand-choice-title').textContent =
          id === 'gold'
            ? 'В кого превратить пешку?'
            : 'Как будет ходить фигура?';
        for (const o of game
          .choices(targeting)
          .filter((o) => o.target === square)) {
          const btn = node('button', 'tool-button', pieces[o.choice]);
          btn.dataset.choice = o.choice;
          btn.onclick = () => {
            dialog.close();
            useStand(targeting, square, o.choice);
          };
          opts.append(btn);
        }
        dialog.showModal();
        return;
      }
      useStand(targeting, square);
      return;
    }
    const legal = candidates.filter((m) => m.to === square);
    if (selected && legal.length) {
      if (legal.some((m) => m.promotion)) {
        promote = { from: selected, to: square };
        const opts = $('promotion-options');
        opts.replaceChildren();
        for (const m of legal) {
          const btn = node('button', '', pieces[m.promotion]);
          btn.dataset.piece = m.promotion;
          const img = document.createElement('img');
          img.src = pieceImage(game.turn(), m.promotion);
          img.alt = '';
          btn.prepend(img);
          opts.append(btn);
        }
        $('promotion').showModal();
      } else makeMove(selected, square, undefined, pose);
      return;
    }
    if (game.p?.gojo) {
      const keys = game
        .pieceKeys(square)
        .filter((key) => selectablePiece(game, key, game.p.units[key]));
      if (keys.length) {
        chooseUnit(keys, (key) => {
          if (selected === key) resetSelection();
          else {
            selected = key;
            candidates = game.moves(key);
          }
          paintSelection();
        });
      } else {
        resetSelection();
        paintSelection();
      }
      return;
    }
    if (
      selected !== square &&
      selectablePiece(game, square, game.chess.get(square))
    ) {
      selected = square;
      candidates = game.moves(square);
    } else resetSelection();
    paintSelection();
  }
  function paintSelection() {
    for (const cell of boardElement.querySelectorAll(
      '.selected,.legal,.capture,.enigma-risk,[tabindex="0"]',
    )) {
      cell.classList.remove('selected', 'legal', 'capture', 'enigma-risk');
      cell.tabIndex = -1;
      cell.setAttribute('aria-pressed', 'false');
    }
    const current = boardElement.querySelector(
      '[data-square="' + cellOf(selected) + '"]',
    );
    if (current) {
      current.classList.add('selected');
      current.setAttribute('aria-pressed', 'true');
    }
    const focus = boardElement.querySelector(
      '[data-square="' + focusSquare + '"]',
    );
    if (focus) focus.tabIndex = 0;
    for (const move of candidates) {
      const cell = boardElement.querySelector(
        '[data-square="' + move.to + '"]',
      );
      cell?.classList.add(move.captured ? 'capture' : 'legal');
      if (move.shot) cell?.classList.add('enigma-risk');
    }
  }
  function releaseGesture() {
    const g = gesture;
    if (!g) return;
    gesture = null;
    clearTimeout(g.holdTimer);
    if (g.ghost) {
      suppressDragClick = true;
      g.ghost.remove();
      g.ring.remove();
      g.origin.classList.remove('lifted');
      boardElement.classList.remove('dragging');
    }
    if (boardElement.hasPointerCapture(g.id))
      boardElement.releasePointerCapture(g.id);
  }
  function cancelGesture() {
    const dragging = Boolean(gesture?.ghost);
    releaseGesture();
    if (dragging) {
      resetSelection();
      paintSelection();
    }
  }
  function dropSquare(x, y) {
    const cell = document.elementFromPoint(x, y)?.closest('.sq');
    return cell?.parentElement === boardElement ? cell : null;
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.isPrimary) suppressDragClick = false;
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      // A completed drag produces a compatibility click. Keyboard clicks have detail 0.
      if (suppressDragClick && e.detail > 0) {
        suppressDragClick = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  boardElement.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || gesture) return;
    const origin = e.target.closest('.sq.movable');
    if (!origin) return;
    const image =
      e.target.closest('img[data-unit]') || origin.querySelector('img');
    if (
      origin.classList.contains('shared-square') &&
      !e.target.closest('img[data-unit]')
    )
      return;
    const from = image.dataset.unit || origin.dataset.square;
    if (game.p?.gojo && !selectablePiece(game, from, game.p.units[from]))
      return;
    gesture = {
      id: e.pointerId,
      from,
      origin,
      image,
      startX: e.clientX,
      startY: e.clientY,
      rect: image.getBoundingClientRect(),
      ghost: null,
      target: null,
    };
    const g = gesture;
    if (e.pointerType !== 'mouse')
      g.holdTimer = setTimeout(() => {
        if (gesture === g && g.origin.isConnected) lift(g, g.startX, g.startY);
      }, 125);
  });
  function positionDrag(g, x, y) {
    const size = g.rect.width;
    g.ghost.style.transform =
      'translate3d(' +
      (x - size / 2) +
      'px,' +
      (y - size * 1.07) +
      'px,0) scale(1.35)';
    const col = Math.floor(((x - g.grid.left) * g.cols) / g.grid.width);
    const row = Math.floor(((y - g.grid.top) * 8) / g.grid.height);
    const tile =
      col >= 0 && col < g.cols && row >= 0 && row < 8
        ? boardElement.children[row * g.cols + col]
        : null;
    const cell = tile?.dataset.square ? tile : null;
    if (g.target === cell) return;
    g.target = cell;
    g.ring.hidden = !cell;
    if (cell) {
      g.ring.style.transform =
        'translate3d(' +
        (g.grid.left + (col - 0.5) * size) +
        'px,' +
        (g.grid.top + (row - 0.5) * size) +
        'px,0)';
    }
  }
  function lift(g, x, y) {
    clearTimeout(g.holdTimer);
    g.grid = boardElement.getBoundingClientRect();
    g.cols = boardElement.classList.contains('house-board') ? 9 : 8;
    motion.clear();
    boardElement.setPointerCapture(g.id);
    selected = g.from;
    focusSquare = cellOf(g.from);
    candidates = game.moves(g.from);
    paintSelection();
    g.origin.classList.add('lifted');
    g.ring = document.createElement('span');
    g.ring.className = 'drag-ring';
    g.ring.hidden = true;
    g.ring.setAttribute('aria-hidden', 'true');
    g.ring.style.width = g.ring.style.height = 2 * g.rect.width + 'px';
    g.ghost = g.image.cloneNode(false);
    g.ghost.classList.remove('piece');
    g.ghost.classList.add('drag-ghost');
    g.ghost.setAttribute('aria-hidden', 'true');
    g.ghost.style.width = g.rect.width + 'px';
    g.ghost.style.height = g.rect.height + 'px';
    document.body.append(g.ring, g.ghost);
    boardElement.classList.add('dragging');
    positionDrag(g, x, y);
  }
  window.addEventListener('pointermove', (e) => {
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    if (Math.hypot(e.clientX - g.startX, e.clientY - g.startY) >= 4)
      g.moved = true;
    if (!g.ghost) {
      if (!g.moved) return;
      if (!(e.buttons & 1) || !g.origin.isConnected) {
        cancelGesture();
        return;
      }
      lift(g, e.clientX, e.clientY);
    } else positionDrag(g, e.clientX, e.clientY);
  });
  window.addEventListener('pointerup', (e) => {
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    const target = g.ghost && dropSquare(e.clientX, e.clientY);
    const pose = g.ghost?.getBoundingClientRect();
    releaseGesture();
    if (!pose) return;
    if (target?.matches('.legal,.capture'))
      chooseSquare(target.dataset.square, pose);
    else {
      if (target !== g.origin || g.moved) resetSelection();
      paintSelection();
      motion.drop(g.from, g.from, pose, false);
    }
  });
  window.addEventListener('pointercancel', (e) => {
    if (e.pointerId === gesture?.id) cancelGesture();
  });
  boardElement.addEventListener('lostpointercapture', (e) => {
    if (e.target === boardElement && e.pointerId === gesture?.id)
      cancelGesture();
  });
  window.addEventListener('blur', cancelGesture);
  window.addEventListener('resize', cancelGesture);
  window.addEventListener('scroll', cancelGesture, { passive: true });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && targeting) {
        resetSelection();
        render();
      }
      if (e.key === 'Escape' && gesture) cancelGesture();
    },
    true,
  );
  $('board').addEventListener('click', (e) => {
    const sq = e.target.closest('[data-square]');
    if (sq) chooseSquare(sq.dataset.square);
  });
  $('board').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      resetSelection();
      renderBoard();
      return;
    }
    const offsets = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    if (!offsets[e.key]) return;
    e.preventDefault();
    const cells = Array.from($('board').children),
      index = cells.indexOf(e.target);
    if (index < 0) return;
    const cols = boardElement.classList.contains('house-board') ? 9 : 8;
    const [dx, dy] = offsets[e.key],
      col = (index % cols) + dx,
      row = Math.floor(index / cols) + dy;
    if (col < 0 || col >= cols || row < 0 || row > 7) return;
    const next = cells[row * cols + col];
    if (!next.dataset.square) return;
    e.target.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
    focusSquare = next.dataset.square;
  });
  $('promotion-options').addEventListener('click', (e) => {
    const piece = e.target.closest('button')?.dataset.piece;
    if (!piece || !promote) return;
    const { from, to } = promote;
    $('promotion').close();
    makeMove(from, to, piece);
  });
  function playCalamity(victims) {
    if (!victims?.length) return false;
    if (window.GojoFX.afterFlight(() => playCalamity(victims))) return true;
    window.StandEffects.stop();
    playClip('calamity');
    window.BoardStandFX.playCalamities(victims);
    return true;
  }
  function playStand(id, target, expected) {
    if (window.GojoFX.afterFlight(() => playStand(id, target, expected))) return;
    if (id === 'house' && !expected?.preview) {
      window.BoardStandFX.play(id, target);
      return;
    }
    window.GojoFX.stop();
    if (id === 'dust') {
      playClip('dust');
      return;
    }
    window.StandEffects.stop();
    window.BoardStandFX.stop();
    stopAudio();
    if (id === 'gojo' && expected?.choice) {
      playClip('gojo-' + expected.choice.split(':')[0]);
      window.GojoFX.play(
        expected,
        clip['gojo-' + expected.choice.split(':')[0]],
      );
      return;
    }
    if (id === 'world' || id === 'crimson' || id === 'resume') {
      window.StandEffects.play(
        id === 'world' ? 'b' : id === 'crimson' ? 'w' : id,
        sound,
      );
      if (id !== 'resume') playClip(id === 'world' ? 'world-call' : 'diavolo');
      return;
    }
    if (id === 'tohth' && expected?.color === game.turn() && window.TohthBook.available())
      window.TohthBook.open();
    playClip(
      id === 'shot' ? 'enigma-shot' : id === 'detonate' ? 'dust-trigger' :
        id === 'megumi' && expected?.exit ? 'megumi-travel' : id,
    );
    if (extraStands.includes(id) || id === 'shot' || id === 'detonate') {
      window.BoardStandFX.play(
        id,
        target ||
          (id === 'superfly'
            ? game.state.tower
            : id === 'house' && game.state.position
              ? 'i4'
              : null) ||
          'e4',
        expected,
      );
      return;
    }
    const piece = target && game.chess.get(target);
    if (
      piece &&
      (!expected ||
        (piece.type === expected.type && piece.color === expected.color))
    )
      window.PieceEffects.play(id, target);
  }
  function effectSquare(id, color, target, choice) {
    if (id === 'dust') return 'e4';
    if (id === 'kiss') return choice;
    if (id === 'wonder' || id === 'tohth')
      return Object.entries(game.state.position.units).find(
        ([, piece]) => piece.type === 'k' && piece.color === color,
      )?.[0];
    return target;
  }
  function useStand(color, target, choice) {
    if (online.id) {
      if (online.side === color) {
        const stand = game.state.stands[color];
        online
          .act({ type: 'ability', target, choice })
          .then((applied) => {
            if (applied && stand === 'dust') playClip('dust');
          })
          .catch(roomActionError);
      }
      return;
    }
    if (!game.activate(color, target, choice)) {
      return;
    }
    changed();
    const event = game.state.events.at(-1);
    if (!event.choice?.startsWith('purple:') && playCalamity(event.calamity)) return;
    const id = game.state.stands[color];
    playStand(
      id,
      effectSquare(id, color, target, choice),
      ['gojo', 'todo', 'megumi', 'tohth'].includes(id) ? event : undefined,
    );
  }
  for (const color of ['w', 'b']) {
    const zone = node('button', 'tool-button tower-zone-toggle', 'Скрыть зону');
    zone.id = 'tower-zone-' + color;
    zone.hidden = true;
    $('power-' + color).after(zone);
    zone.onclick = () => {
      showTowerZone = !showTowerZone;
      render();
    };
    const btn = node('button', 'tool-button', 'Снять наклейку');
    btn.id = 'merge-' + color;
    $('power-' + color).after(btn);
    btn.hidden = true;
    btn.onclick = () => {
      if (online.id) {
        online.act({ type: 'merge' }).catch(roomActionError);
        return;
      }
      const l = game.state.position?.links.find((l) => l.owner === color);
      if (!l || !game.canMerge(color)) return;
      if (game.merge(color)) {
        changed();
        if (!playCalamity(game.state.events.at(-1)?.calamity))
          playStand('kiss', l.original);
      }
    };
  }
  for (const color of ['w', 'b'])
    $('power-' + color).addEventListener('click', () => {
      if (game.state.stands[color] === 'house') {
        playStand('house', 'i4', { preview: true });
        return;
      }
      if (game.state.stands[color] === 'tohth' && game.turn() === color && window.TohthBook.available()) {
        window.TohthBook.open();
        return;
      }
      if (game.abilityBlock(color) || !mayPlay()) return;
      if (game.state.stands[color] === 'gojo') {
        if (targeting === color) {
          resetSelection();
          render();
          return;
        }
        const begin = (mode) => {
          resetSelection();
          targeting = color;
          gojoMode = mode;
          render();
        };
        if (game.p.gojo[color] === 0) begin('infinity');
        else if (game.p.gojo[color] === 2) begin('purple');
        else {
          const modes = new Set(
            game.choices(color).map((o) => o.choice.split(':')[0]),
          );
          const labels = {
            blue: 'Синий · сместить чужую на 1 клетку',
            red: 'Красный · сместить свою на 2 клетки',
          };
          chooseOption(
            'Техника Годжо · 50 маны',
            Object.entries(labels).filter(([mode]) => modes.has(mode)),
            begin,
          );
        }
        return;
      }
      if (
        [
          'diamond',
          'echoes',
          'todo', 'megumi',
          'kiss',
          'gold',
          'heaven',
          'sticky',
          'dust',
        ].includes(game.state.stands[color])
      ) {
        const next = targeting === color ? null : color;
        resetSelection();
        targeting = next;
        render();
        if (next)
          boardElement
            .querySelector('.stand-target')
            ?.focus({ preventScroll: false });
        return;
      }
      useStand(color);
    });
  $('flip').onclick = () => {
    cancelGesture();
    motion.clear();
    flipped = !flipped;
    if (!online.id) storage.write('flipped', flipped ? 'yes' : 'no');
    renderBoard();
  };
  $('sound-toggle').onclick = () => {
    sound = !sound;
    storage.write('sound', sound ? 'on' : 'off');
    if (!sound) stopAudio();
    window.StandEffects.setSound(sound);
    renderSound();
    $('setting-sound').checked = sound;
  };
  $('setting-sound').onchange = () => $('sound-toggle').click();
  const nativeAlerts = /StandChessAndroid\/(\d+)\.(\d+)/.exec(
    navigator.userAgent,
  );
  $('android-alerts').hidden =
    !nativeAlerts || (+nativeAlerts[1] === 1 && +nativeAlerts[2] < 2);
  document.addEventListener('standchess-alerts', ({ detail }) => {
    $('setting-updates').checked = detail.enabled;
    $('system-alerts').hidden = !detail.enabled || detail.allowed;
  });
  $('setting-updates').onchange = () => {
    location.href =
      'standchess://updates/' +
      ($('setting-updates').checked ? 'enable' : 'disable');
  };
  for (const button of document.querySelectorAll('[data-panel]'))
    button.onclick = () => {
      button.closest('dialog')?.close();
      if (button.dataset.panel === 'phone-history') renderLog();
      $(button.dataset.panel).showModal();
    };
  for (const button of document.querySelectorAll('[data-command]'))
    button.onclick = () => {
      button.closest('dialog')?.close();
      $(button.dataset.command).click();
    };
  for (const portrait of document.querySelectorAll('.stand-portrait'))
    portrait.onclick = () => {
      const card = portrait.closest('.stand-card');
      $('stand-info-name').textContent = card.querySelector('h3').textContent;
      $('stand-info-description').textContent = card.querySelector('.power-name').textContent +
        '. ' + card.querySelector('.stand-body p').textContent;
      $('stand-info').showModal();
    };
  $('phone-flip').onclick = () => $('flip').click();
  $('phone-menu').addEventListener(
    'click',
    (e) => {
      if (e.target.closest('#new-game,#online-open,.rail a'))
        $('phone-menu').close();
    },
    true,
  );
  $('phone-history').addEventListener(
    'click',
    (e) => {
      if (e.target.closest('#open-report')) $('phone-history').close();
    },
    true,
  );
  function roomURL(id) {
    const url = new URL(location.href);
    url.searchParams.delete('duel');
    url.searchParams.delete('room');
    url.searchParams.delete('cup');
    if (id)
      url.searchParams.set(
        online.tournament ? 'cup' : online.duel ? 'duel' : 'room',
        id,
      );
    url.searchParams.delete('online');
    url.hash = id ? 'arena' : 'home';
    return url;
  }
  function roomFeedback(text = '') {
    $('online-feedback').hidden = !text;
    $('online-feedback').textContent = text;
  }
  let inviteMode = StandRoom.inAndroidApp ? 'qr' : 'link';
  function renderInvitation(id) {
    const link = StandRoom.invitation(id);
    const qr = inviteMode === 'qr';
    $('invite-url').value = link;
    $('invite-link').hidden = qr;
    $('invite-qr').hidden = !qr;
    $('invite-link-mode').setAttribute('aria-pressed', String(!qr));
    $('invite-qr-mode').setAttribute('aria-pressed', String(qr));
    const canvas = $('invite-qr').querySelector('canvas');
    if (!qr || canvas.dataset.invite === link) return;
    const code = qrcodegen.QrCode.encodeText(link, qrcodegen.QrCode.Ecc.MEDIUM);
    const scale = 8,
      margin = 4;
    canvas.width = canvas.height = (code.size + margin * 2) * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111';
    for (let y = 0; y < code.size; y++) {
      for (let x = 0; x < code.size; x++) {
        if (code.getModule(x, y))
          ctx.fillRect(
            (x + margin) * scale,
            (y + margin) * scale,
            scale,
            scale,
          );
      }
    }
    canvas.dataset.invite = link;
  }
  for (const mode of ['link', 'qr']) {
    $('invite-' + mode + '-mode').onclick = () => {
      inviteMode = mode;
      renderRoomDialog();
    };
  }
  function renderRoomDialog() {
    const active = Boolean(online.id),
      invite = invitedRoom();
    $('invite-tools').hidden =
      !active || online.duel || Boolean(online.tournament);
    $('seat-stand-label').hidden = active || location.protocol === 'file:';
    $('room-enter').hidden = active || location.protocol === 'file:';
    $('online-public').hidden =
      location.protocol !== 'file:' &&
      !['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
    $('room-enter').disabled = enteringRoom || location.protocol === 'file:';
    $('room-board').hidden = !active;
    $('room-leave').hidden = !active && !invite;
    $('room-enter').textContent = enteringRoom
      ? 'Подключение…'
      : invite
        ? 'Войти за чёрных'
        : 'Создать комнату';
    if (active) {
      if (!online.duel && !online.tournament) renderInvitation(online.id);
      $('online-info').textContent = !online.connected
        ? 'Восстанавливаем связь с комнатой…'
        : online.ready
          ? 'Оба игрока в комнате. Вы играете за ' +
            (online.side === 'w' ? 'белых.' : 'чёрных.')
          : 'Вы играете за белых. Пригласите друга за чёрных.';
    } else {
      $('online-info').textContent =
        location.protocol === 'file:'
          ? 'Для игры по сети откройте StandChess на сервере.'
          : invite
            ? 'Вас пригласили в партию. Войдите в комнату, чтобы играть за чёрных.'
            : 'Создайте комнату и пригласите друга по ссылке или QR-коду. Вы играете за белых, друг — за чёрных.';
    }
  }
  function revealRoom() {
    $('seat-stand').value = invitedRoom() ? 'world' : 'crimson';
    roomFeedback();
    renderRoomDialog();
    if (!$('online').open) $('online').showModal();
  }
  function restoreLocalRoom() {
    window.GojoFX.stop();
    review = null;
    motion.clear();
    online.reset();
    history.replaceState(null, '', roomURL(null));
    window.StandHome.route();
    game = mainGame;
    flipped = storage.read('flipped') === 'yes';
    window.StandEffects.stop();
    resetSelection();
    render();
  }
  function roomConnectionChanged(message) {
    if (message) {
      detachMatch();
      toast(message);
    } else render();
  }
  function roomActionError(error) {
    toast(error.message || 'Не удалось передать ход.');
  }
  function applyRoomState(data, first) {
    if (first || !window.GojoFX.firing) window.GojoFX.stop();
    const previous = game.state;
    game = StandGame.restore(data.state);
    if (online.duel && game.result()) window.StandHome.finishDuel(online.id);
    if (data.clock?.ended?.reason === 'resign') {
      detachMatch();
      toast('Игрок вышел. Победа ' + (data.clock.ended.winner === 'w' ? 'белых.' : 'чёрных.'));
      window.StandCup?.open();
      return;
    }
    if (data.clock?.ended?.reason === 'timeout')
      game.result = () =>
        'Время истекло. Победа ' +
        (data.clock.ended.winner === 'w' ? 'белых' : 'чёрных');
    if (first) {
      motion.clear();
      review = null;
      flipped = data.side === 'b';
      showTowerZone = true;
      history.replaceState(null, '', roomURL(online.id));
      window.StandHome.route();
      window.StandEffects.stop();
    }
    resetSelection();
    render();
    if (!first && !review) {
      const updates = data.state.events.slice(previous.events.length);
      if (updates.length) motion.play(updates.length === 1 ? updates[0] : null);
      const hits = [];
      let explosion;
      let effect = null,
        target = null,
        expected = null;
      let frozen = previous.freeze;
      for (const event of data.state.events.slice(previous.events.length)) {
        if (event.detonation) explosion = event.detonation;
        if (event.calamity) hits.push(...event.calamity);
        if (event.kind === 'ability') {
          effect = game.state.stands[event.color];
          target = effectSquare(
            effect,
            event.color,
            event.target,
            event.choice,
          );
          expected = event.piece
            ? {
                type: event.piece,
                color:
                  effect === 'echoes'
                    ? event.color === 'w'
                      ? 'b'
                      : 'w'
                    : event.color,
              }
            : null;
          if (['gojo', 'todo', 'megumi', 'tohth'].includes(effect)) expected = event;
          frozen = effect === 'world' ? 2 : 0;
        } else if (event.kind === 'merge') {
          effect = 'kiss';
          target = event.target;
        } else if (event.kind === 'move') {
          moveSound(event.captured);
          if (event.shot) {
            effect = 'shot';
            target = event.to;
            expected = { color: event.color, type: event.walk || event.piece };
          } else if (event.exit) {
            effect = 'megumi'; target = event.to; expected = event;
          } else if (event.to?.[0] === 'i') {
            effect = 'house';
            target = event.to;
          }
          if (frozen && --frozen === 0) effect = 'resume';
        }
      }
      if (frozen && !data.state.freeze) effect = 'resume';
      const purple = updates.findLast(e => e.stand === 'gojo' && e.choice?.startsWith('purple:'));
      if (purple) playStand('gojo', purple.target, purple);
      else if (explosion) playStand('detonate', explosion.square, explosion);
      else if (!playCalamity(hits) && effect)
        playStand(effect, target, expected);
    }
    if (online.ready && (first || data.version === 2) && $('online').open)
      $('online').close();
    if (
      online.ready &&
      (first || data.version === 2) &&
      !game.state.events.length
    )
      passiveIntro();
  }
  async function enterRoom(op) {
    if (enteringRoom) return;
    const id = invitedRoom() || online.random(12);
    enteringRoom = true;
    roomFeedback();
    renderRoomDialog();
    try {
      await online.enter(id, op, $('seat-stand').value);
    } catch (e) {
      if (!$('online').open) $('online').showModal();
      if (e.status === 404 && !op)
        history.replaceState(null, '', roomURL(null));
      roomFeedback(
        e.status
          ? e.message
          : 'Не удалось связаться с сервером. Попробуйте ещё раз.',
      );
    } finally {
      enteringRoom = false;
      renderRoomDialog();
    }
  }
  $('online-open').onclick = revealRoom;
  $('room-enter').onclick = () => enterRoom(invitedRoom() ? 'join' : 'create');
  function detachMatch() {
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    restoreLocalRoom();
    stopAudio();
  }
  async function leaveMatch() {
    if (enteringRoom) return;
    const { id, duel, tournament } = online;
    enteringRoom = true;
    try {
      if (id) {
        const key = duel ? await (await window.StandProfile.load()).token() : online.key;
        await online.request(id, key, 'leave');
      }
    } catch (error) {
      if (![404, 410].includes(error.status)) {
        const message = error.message || 'Не удалось завершить партию. Повторите выход.';
        if ($('online').open) roomFeedback(message);
        else toast(message);
        return;
      }
    } finally {
      enteringRoom = false;
    }
    if (online.id !== id) return;
    detachMatch();
    if (tournament) window.StandCup?.open();
  }
  $('leave-match').onclick = leaveMatch;
  $('room-leave').onclick = leaveMatch;
  $('room-board').addEventListener('click', () => window.StandHome.board());
  window.StandDuels = {
    tournament: () => online.tournament,
    active: () => online.id,
    async enterTournament(id, token, data) {
      if (online.id === id && online.tournament) {
        window.StandHome.board();
        return;
      }
      if (enteringRoom || (online.id && !online.tournament?.clock?.ended))
        throw Error('Сначала выйдите из текущей онлайн-партии.');
      enteringRoom = true;
      try {
        if (data.clock?.ended?.reason === 'resign')
          throw Error('Игрок вышел. Эта турнирная партия завершена.');
        online.reset();
        online.id = id;
        online.tournament = { token, id };
        online.apply(data, true);
        online.schedule();
      } finally {
        enteringRoom = false;
      }
    },
    async enter(id, token) {
      if (online.id === id && online.duel) {
        window.StandHome.board();
        return;
      }
      if (enteringRoom || online.busy || (online.id && !online.duel))
        throw Error('Сначала выйдите из текущей онлайн-партии.');
      enteringRoom = true;
      try {
        await online.enterDuel(id, token);
      } finally {
        enteringRoom = false;
      }
    },
    leave() {
      if (online.duel || online.tournament) detachMatch();
    },
  };
  $('invite-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('invite-url').value);
      roomFeedback('Ссылка скопирована.');
    } catch {
      $('invite-url').select();
      roomFeedback('Ссылка выделена для копирования.');
    }
  };
  for (const field of ['pick-w', 'pick-b', 'seat-stand']) {
    for (const [id, stand] of Object.entries(STANDS))
      $(field).add(new Option(stand.name, id));
  }
  $('new-game').onclick = () => {
    for (const side of ['w', 'b'])
      $('pick-' + side).value = game.state.stands[side];
    $('restart').showModal();
  };
  $('restart-confirm').onclick = () => {
    window.GojoFX.stop();
    showTowerZone = true;
    game = new StandGame(undefined, 0, {
      w: $('pick-w').value,
      b: $('pick-b').value,
    });
    mainGame = game;
    window.StandHome.board();
    $('restart').close();
    stopAudio();
    changed();
    passiveIntro();
  };
  function passiveIntro() {
    const house = Object.values(game.state.stands).includes('house');
    if (game.state.tower) {
      playStand('superfly', game.state.tower);
      if (house) {
        const initial = game;
        setTimeout(() => {
          if (
            game === initial &&
            !game.state.events.length &&
            !document.querySelector('dialog[open]')
          )
            playStand('house', 'i4');
        }, 3150);
      }
    } else if (house) playStand('house', 'i4');
  }
  $('choose-stands').onclick = () => $('new-game').click();
  for (const el of document.querySelectorAll('.close'))
    el.onclick = () => el.closest('dialog').close();
  for (const dlg of document.querySelectorAll('dialog'))
    dlg.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open') {
        cancelGesture();
        window.GojoFX.stop();
        window.StandEffects.stop();
        stopAudio();
      }
    });
  for (const dlg of document.querySelectorAll('dialog'))
    dlg.addEventListener('click', (e) => {
      if (e.target !== dlg) return;
      const box = dlg.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      )
        dlg.close();
    });
  render();
  if (invitedRoom() && location.protocol !== 'file:') {
    revealRoom();
    if (online.saved(invitedRoom())) enterRoom('');
  } else if (new URL(location.href).searchParams.get('online') === '1') {
    history.replaceState(null, '', location.pathname);
    revealRoom();
  }
})();
