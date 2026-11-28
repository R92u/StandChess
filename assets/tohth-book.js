(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const book = byId('tohth-book'), grid = byId('tohth-grid'), options = byId('tohth-options');
  const status = byId('tohth-status');
  let game = null, position = null, flipped = false, rows = null, choice = 0;
  let worker = null, timer = null, request = 0;

  function stop() {
    request++;
    worker?.terminate();
    worker = null;
    clearTimeout(timer);
    timer = null;
  }
  function element(type, className, text) {
    const el = document.createElement(type);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  function inkPiece(unit) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 45 45');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('tohth-unit');
    const use = document.createElementNS(svgNS, 'use');
    use.setAttribute('href', 'assets/tohth-pieces.svg#' + unit.color + (unit.walk || unit.type));
    svg.append(use);
    return svg;
  }
  function inkArrow(nodes, cells, columns, move) {
    const squares = Array.from(cells, tile => tile.dataset.square);
    const start = squares.indexOf(move.from.slice(0, 2)), end = squares.indexOf(move.to);
    if (start < 0 || end < 0 || start === end) return;
    const x = i => (i % columns + .5) * 100, y = i => (Math.floor(i / columns) + .5) * 100;
    const dx = x(end) - x(start), dy = y(end) - y(start), length = Math.hypot(dx, dy);
    const ux = dx / length, uy = dy / length;
    const a = [x(start) + ux * 26, y(start) + uy * 26];
    const b = [x(end) - ux * 22, y(end) - uy * 22];
    const mid = [(a[0] + b[0]) / 2 - uy * 14, (a[1] + b[1]) / 2 + ux * 14];
    const arrow = document.createElementNS(svgNS, 'svg');
    arrow.classList.add('tohth-arrow');
    arrow.setAttribute('viewBox', '0 0 ' + columns * 100 + ' 800');
    arrow.setAttribute('aria-hidden', 'true');
    const stroke = document.createElementNS(svgNS, 'path');
    stroke.setAttribute('d', 'M' + a + ' Q' + mid + ' ' + b + ' m' +
      (-ux * 16 - uy * 9) + ',' + (-uy * 16 + ux * 9) + ' L' + b + ' l' +
      (-ux * 16 + uy * 9) + ',' + (-uy * 16 - ux * 9));
    arrow.append(stroke);
    nodes.append(arrow);
  }
  function drawBoard() {
    const nodes = document.createDocumentFragment();
    const cells = byId('board').children;
    const columns = cells.length / 8;
    grid.style.setProperty('--files', columns);
    const destinations = new Map();
    for (const row of rows || []) if (!destinations.has(row.to)) destinations.set(row.to, row);
    const selected = rows?.[choice];
    for (let index = 0; index < cells.length; index++) {
      const original = cells[index], square = original.dataset.square;
      const tile = element('span', 'tohth-tile');
      nodes.append(tile);
      if (!square) { tile.classList.add('void'); continue; }
      tile.dataset.square = square;
      tile.classList.toggle('dark', original.classList.contains('dark'));
      if (original.classList.contains('last')) tile.classList.add('last');
      const occupants = game.pieceKeys(square);
      for (const key of occupants) {
        const unit = position.units[key], sketch = inkPiece(unit);
        if (unit.transparent || key.length > 2) sketch.classList.add('spectral');
        tile.append(sketch);
      }
      if (occupants.length > 1) tile.classList.add('shared');
      if (original.querySelector('.tower-marker')) tile.append(element('b', 'tohth-mark', '♜'));
      else if (original.querySelector('.shadow-mark')) tile.append(element('b', 'tohth-mark', '◉'));
      if (square[0] !== 'i') {
        if (square[0] === (flipped ? 'h' : 'a')) tile.append(element('small', 'tohth-rank', square[1]));
        if (square[1] === (flipped ? '8' : '1')) tile.append(element('small', 'tohth-file', square[0]));
      }
      if (selected?.from.slice(0, 2) === square) tile.classList.add('origin');
      if (selected?.to === square) tile.classList.add('destination');
      const row = selected?.to === square ? selected : destinations.get(square);
      if (row) {
        const badge = element('b', 'tohth-badge', (row.brilliant ? '!! ' : '') + row.quality + '%');
        tile.append(badge);
      }
    }
    if (selected) inkArrow(nodes, cells, columns, selected);
    grid.replaceChildren(nodes);
    byId('tohth-caption').textContent = selected
      ? selected.name + ' · ' + (selected.brilliant ? 'Бриллиантовый ход' : 'Качество ' + selected.quality + '%')
      : 'Снимок текущей позиции';
  }
  function draw() {
    const left = game.state.position.prophecy[game.turn()];
    byId('tohth-page').textContent = 'Предсказание ' + (6 - left) + ' из 5';
    status.textContent = rows === null ? 'Тот изучает позицию…'
      : rows.length ? 'Лучший найденный ход — 100%.' : 'В этой позиции нет доступных ходов фигурой.';
    const buttons = (rows || []).map((row, i) => {
      const btn = element('button', 'tohth-option');
      btn.type = 'button';
      btn.dataset.index = i;
      btn.setAttribute('aria-pressed', String(choice === i));
      const label = (row.brilliant ? 'Бриллиантовый · ' : '') + row.name;
      btn.setAttribute('aria-label', label + ', ' + row.quality + '%');
      btn.append(element('span', '', (row.brilliant ? '!! ' : '') + row.name), element('b', '', row.quality + '%'));
      return btn;
    });
    options.replaceChildren(...buttons);
    drawBoard();
  }
  function analyse() {
    if (rows !== null || worker || timer !== null) return;
    const version = ++request, snapshot = game.snapshot();
    const finish = data => {
      if (version !== request || !book.open || !game) return;
      stop();
      if (!Array.isArray(data)) {
        status.textContent = 'Не удалось прочесть позицию. Откройте книгу ещё раз.';
        return;
      }
      rows = data;
      draw();
    };
    const fallback = () => {
      if (version !== request) return;
      worker?.terminate();
      worker = null;
      timer = setTimeout(() => {
        try { finish(StandAnalysis.forecast(snapshot)); }
        catch { finish(null); }
      }, 0);
    };
    try {
      worker = new Worker('analysis-worker.js?v=10');
      worker.onmessage = ({ data }) => data.error ? fallback() : finish(data.rows);
      worker.onerror = fallback;
      worker.postMessage({ kind: 'forecast', state: snapshot });
    } catch { fallback(); }
  }
  options.addEventListener('click', event => {
    const btn = event.target.closest('.tohth-option');
    if (!btn || !game) return;
    choice = Number(btn.dataset.index);
    for (const option of options.children) option.setAttribute('aria-pressed', String(option === btn));
    drawBoard();
  });
  book.addEventListener('close', () => { if (!book.open) stop(); });
  window.addEventListener('hashchange', () => {
    if (book.open && document.documentElement.dataset.view !== 'arena') book.close();
  });
  window.TohthBook = {
    available: () => !!game,
    sync(next, orientation) {
      const changed = position !== next?.state.position;
      const turned = flipped !== orientation;
      flipped = orientation;
      game = next;
      position = next?.state.position;
      if (changed) {
        stop();
        rows = null;
        choice = 0;
        grid.replaceChildren();
        options.replaceChildren();
        status.textContent = '';
        byId('tohth-caption').textContent = '';
      }
      if (!next) {
        if (book.open) book.close();
      } else if (book.open && (changed || turned)) {
        draw();
        analyse();
      }
    },
    open() {
      if (!game || document.documentElement.dataset.view !== 'arena') return;
      if (!book.open) book.showModal();
      draw();
      analyse();
    },
  };
})();
