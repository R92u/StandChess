(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const panel = $('social-panel'),
    body = $('social-body'),
    feedback = $('social-feedback');
  let page = 'profile',
    account,
    loading,
    selected,
    drawn = '',
    previousUid = null,
    attemptedDuel = '';
  const currentDuel = () => new URL(location.href).searchParams.get('duel');
  function route() {
    const params = new URL(location.href).searchParams;
    const arena =
      location.hash === '#arena' ||
      (location.hash !== '#home' &&
        (params.has('room') || params.has('online')));
    document.documentElement.dataset.view = arena ? 'arena' : 'home';
    if (!arena) window.GojoFX?.stop();
  }
  function board() {
    if (location.hash !== '#arena') location.hash = 'arena';
    route();
  }
  window.StandHome = {
    board,
    route,
    finishDuel(id) {
      if (endedDuels.has(id)) return;
      endedDuels.add(id);
      paint();
    },
    position(label, started, finished) {
      $('home-position').textContent = label;
      $('dock-play').textContent = finished
        ? 'Посмотреть партию'
        : started
          ? 'Продолжить'
          : 'Играть';
      $('hero-play').firstChild.textContent = started ? 'К доске ' : 'Играть ';
    },
  };
  const initial = new URL(location.href);
  if ((!initial.hash || initial.hash === '#arena') &&
      !['room', 'duel', 'cup', 'online'].some(key => initial.searchParams.has(key))) {
    initial.hash = 'home';
    history.replaceState(null, '', initial);
  }
  route();
  window.addEventListener('hashchange', route);
  const titles = {
    profile: 'Профиль',
    friends: 'Друзья',
    inbox: 'Уведомления',
    send: 'Вызов на дуэль',
    accept: 'Принять вызов',
  };
  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function describe(error) {
    const messages = {
      'auth/popup-closed-by-user': 'Вы закрыли окно входа.',
      'auth/popup-blocked':
        'Разрешите всплывающее окно для входа через Google.',
      'auth/network-request-failed': 'Проверьте соединение и повторите вход.',
      'permission-denied':
        'Действие недоступно. Обновите список и проверьте аккаунт.',
      unavailable: 'Нет связи с Firebase. Попробуйте ещё раз.',
    };
    return (
      messages[error?.code] ||
      error?.message ||
      'Не удалось выполнить действие.'
    );
  }
  const say = (text) => {
    feedback.textContent = text;
  };
  function action(label, fn, primary = false) {
    const button = element(
      'button',
      label,
      'social-action' + (primary ? ' primary' : ''),
    );
    button.type = 'button';
    button.onclick = async () => {
      button.disabled = true;
      say('');
      try {
        await fn();
      } catch (e) {
        say(describe(e));
      } finally {
        button.disabled = false;
      }
    };
    return button;
  }
  function form(label, placeholder, button, fn) {
    const f = element('form'),
      l = element('label', label),
      input = element('input');
    input.required = true;
    input.placeholder = placeholder;
    input.autocomplete = 'off';
    input.spellcheck = false;
    const submit = element('button', button, 'social-action primary');
    f.onsubmit = async (e) => {
      e.preventDefault();
      submit.disabled = true;
      say('');
      try {
        await fn(input.value);
        input.value = '';
      } catch (error) {
        say(describe(error));
      } finally {
        submit.disabled = false;
      }
    };
    l.append(input);
    f.append(l, submit);
    return f;
  }
  const mine = () => account?.state.user?.uid;
  const other = (r) => (r.from === mine() ? r.to : r.from);
  let instance, checkingInstance, verifiedAt = 0, checkedIds = '', duelListKey = '';
  const endedDuels = new Set(), liveDuels = new Set();
  const fresh = (r) =>
    (!instance || r.status !== 'accepted' || r.instance === instance) &&
    (liveDuels.has(r.id) || (r.accepted || r.created)?.toMillis() > Date.now() - 86400000 || !r.created);
  function refreshInstance() {
    const ids = account?.state.duels.filter(r => r.status === 'accepted').map(r => r.id).sort() || [];
    const key = ids.join(',');
    if (!ids.length || checkingInstance || (key === checkedIds && Date.now() - verifiedAt < 30000)) return;
    checkedIds = key;
    verifiedAt = Date.now();
    const batches = [];
    for (let i = 0; i < ids.length; i += 48) {
      const url = window.StandRoom.backend + '/api/duels/instance?ids=' + ids.slice(i, i + 48).join(',');
      batches.push(fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15000) }).then(r => {
        if (!r.ok) throw Error();
        return r.json();
      }));
    }
    checkingInstance = Promise.all(batches).then(results => {
      instance = results[0].instance;
      liveDuels.clear();
      for (const result of results) {
        for (const id of result.live || []) liveDuels.add(id);
        for (const id of result.ended || []) endedDuels.add(id);
      }
    }).catch(() => {}).finally(() => { checkingInstance = null; paint(); });
  }
  const refreshHomeDuels = () => {
    if (!document.hidden && document.documentElement.dataset.view === 'home') refreshInstance();
  };
  setInterval(refreshHomeDuels, 30000);
  document.addEventListener('visibilitychange', refreshHomeDuels);
  window.addEventListener('hashchange', refreshHomeDuels);
  const alertBox = $('duel-alert');
  const hiddenInvites = new Set();
  let alertBusy = false;
  function showInvite() {
    if (alertBusy) return;
    const invite = account.state.duels.find(r =>
      fresh(r) && r.to === mine() && r.status === 'pending' && !hiddenInvites.has(r.id));
    const host = Array.from(document.querySelectorAll('dialog[open]')).at(-1) || document.body;
    if (invite && alertBox.parentNode !== host) host.append(alertBox);
    alertBox.hidden = !invite;
    if (!invite) {
      alertBox.replaceChildren();
      delete alertBox.dataset.id;
      return;
    }
    const nick = account.nickOf(invite.from);
    if (alertBox.dataset.id === invite.id) {
      alertBox.querySelector('strong').textContent = nick;
      return;
    }
    alertBox.dataset.id = invite.id;
    const head = element('header'), heading = element('h2', 'Вызов на дуэль'),
      close = element('button', '×', 'alert-close'),
      sender = element('strong', nick), label = element('label', 'Ваш стенд'),
      select = element('select'), controls = element('div', undefined, 'social-controls'),
      feedback = element('p');
    heading.setAttribute('role', 'status');
    close.setAttribute('aria-label', 'Скрыть приглашение');
    close.onclick = () => { hiddenInvites.add(invite.id); showInvite(); };
    for (const [id, stand] of Object.entries(window.StandChess.STANDS))
      select.add(new Option(stand.name, id));
    select.value = 'world';
    label.append(select);
    head.append(heading, close);
    feedback.setAttribute('role', 'status');
    function control(title, primary, run) {
      const button = element('button', title, 'social-action' + (primary ? ' primary' : ''));
      button.onclick = async () => {
        if (alertBusy) return;
        alertBusy = true;
        for (const el of alertBox.querySelectorAll('button,select')) el.disabled = true;
        feedback.textContent = '';
        try {
          await run();
        } catch (error) {
          feedback.textContent = describe(error);
          if (account.state.duels.some(r => r.id === invite.id && r.status === 'accepted')) {
            duelError(error);
          }
        } finally {
          alertBusy = false;
          for (const el of alertBox.querySelectorAll('button,select')) el.disabled = false;
          showInvite();
        }
      };
      controls.append(button);
    }
    control('Принять', true, async () => {
      if (window.StandDuels.active()) throw Error('Сначала выйдите из текущей онлайн-партии.');
      await account.acceptDuel(invite.id, select.value);
      await enter(invite.id);
      for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    });
    control('Отклонить', false, () => account.dismiss('duels', invite.id));
    alertBox.replaceChildren(head, sender, label, controls, feedback);
  }
  const modalObserver = new MutationObserver(() => { if (account) showInvite(); });
  for (const dialog of document.querySelectorAll('dialog'))
    modalObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  function duelError(error) {
    if (panel.open) panel.close();
    location.hash = 'home';
    $('active-duel-feedback').textContent = describe(error);
  }
  async function enter(id) {
    $('active-duel-feedback').textContent = '';
    attemptedDuel = id;
    const token = await account.token();
    await window.StandDuels.enter(id, token);
    paint();
    panel.close();
  }
  let patches = [], socialCount = 0, patchRequest, seenPatch = '';
  try { seenPatch = localStorage.getItem('standchess.patch-seen') || ''; } catch {}
  function updateBell() {
    const index = patches.findIndex(p => p.version === seenPatch);
    const unread = index < 0 ? patches.length : index;
    const badge = document.querySelector('.social-count');
    badge.textContent = String(socialCount + unread);
    badge.hidden = !socialCount && !unread;
  }
  function showPatches() {
    const list = $('patch-notices');
    list.hidden = page !== 'inbox' || !patches.length;
    if (!list.hidden && panel.open) {
      list.replaceChildren();
      for (const patch of patches) {
        const entry = element('article',undefined,'patch-entry'), changes = element('ul');
        entry.append(element('h3','Патч ' + patch.version), changes);
        for (const line of patch.changes) changes.append(element('li',line));
        list.append(entry);
      }
      seenPatch = patches[0].version;
      try { localStorage.setItem('standchess.patch-seen',seenPatch); } catch {}
    }
    updateBell();
  }
  async function refreshPatches() {
    if (patchRequest) return patchRequest;
    patchRequest = (async () => {
      const response = await fetch('assets/patches.json',{cache:'no-cache'});
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data)) return;
      patches = data.filter(p => typeof p.version === 'string' && Array.isArray(p.changes));
      showPatches();
    })().catch(() => {}).finally(() => { patchRequest = null; });
    return patchRequest;
  }
  refreshPatches();
  setInterval(() => { if (!document.hidden) refreshPatches(); },300000);
  document.addEventListener('visibilitychange',() => { if (!document.hidden) refreshPatches(); });
  window.addEventListener('storage',e => {
    if (e.key === 'standchess.patch-seen') { seenPatch = e.newValue || ''; updateBell(); }
  });
  function change(next, person) {
    page = next;
    selected = person;
    drawn = '';
    say('');
    $('social-title').textContent = titles[next];
    showPatches();
    if (next === 'inbox') refreshPatches();
    paint();
  }
  function row(label, ...buttons) {
    const r = element('div', undefined, 'social-row'),
      c = element('div', undefined, 'social-controls');
    c.append(...buttons);
    r.append(element('strong', label), c);
    return r;
  }
  function renderActiveDuels(records) {
    const section = $('active-duels'), list = $('active-duel-list');
    const active = records.filter(r => r.status === 'accepted' && fresh(r) && !endedDuels.has(r.id))
      .sort((a, b) => (b.accepted?.toMillis() || 0) - (a.accepted?.toMillis() || 0));
    section.hidden = !mine();
    const key = JSON.stringify([mine(), active.map(r => [r.id, account.nickOf(other(r)), r.hostStand, r.guestStand])]);
    if (key === duelListKey) return;
    duelListKey = key;
    list.replaceChildren();
    if (!active.length) list.append(element('p', 'Сейчас нет активных дуэлей.', 'duel-empty'));
    for (const r of active) {
      const white = r.from === mine(), stand = white ? r.hostStand : r.guestStand;
      const card = element('div', undefined, 'home-duel'), detail = element('div');
      const name = account.nickOf(other(r));
      detail.append(element('strong', name), element('small', (white ? 'Вы за белых' : 'Вы за чёрных') + ' · ' + window.StandChess.STANDS[stand].name));
      const join = element('button', 'К доске', 'home-play'), message = element('p');
      join.setAttribute('aria-label', 'К доске · ' + name);
      message.setAttribute('role', 'status');
      join.onclick = async () => {
        join.disabled = true;
        message.textContent = '';
        try { await enter(r.id); }
        catch (error) {
          message.textContent = describe(error);
          if (error.status === 410) { endedDuels.add(r.id); paint(); }
        } finally { join.disabled = false; }
      };
      card.append(detail, join, message);
      list.append(card);
    }
  }
  function invites() {
    const s = account.state;
    const requests = s.friends.filter((r) => r.status === 'pending');
    const duels = s.duels.filter(r => r.status === 'pending' && fresh(r));
    if (!requests.length && !duels.length)
      body.append(
        element('p', 'Здесь появятся заявки в друзья и вызовы на дуэль.'),
      );
    for (const r of requests) {
      const incoming = r.to === mine(),
        controls = [];
      if (incoming)
        controls.push(
          action('Принять', () => account.acceptFriend(r.id), true),
        );
      controls.push(
        action(incoming ? 'Отклонить' : 'Отозвать', () =>
          account.dismiss('friends', r.id),
        ),
      );
      body.append(
        row(
          account.nickOf(other(r)) +
            (incoming ? ' · в друзья' : ' · заявка отправлена'),
          ...controls,
        ),
      );
    }
    for (const r of duels) {
      const incoming = r.to === mine(),
        controls = [];
      if (incoming)
        controls.push(action('Принять вызов', () => change('accept', r), true));
      controls.push(action(incoming ? 'Отклонить' : 'Отозвать', () => account.dismiss('duels', r.id)));
      body.append(
        row(
          account.nickOf(other(r)) +
            (incoming ? ' вызывает на дуэль' : ' · ожидаем ответа'),
          ...controls,
        ),
      );
    }
  }
  function paint() {
    if (!account) return;
    const s = account.state;
    showInvite();
    refreshInstance();
    const friends = s.friends.filter((r) => r.status === 'friends');
    const count =
      s.friends.filter((r) => r.to === mine() && r.status === 'pending')
        .length +
      s.duels.filter(r => r.status === 'pending' && r.to === mine() && fresh(r)).length;
    renderActiveDuels(s.duels);
    $('home-nickname').textContent =
      s.nick || (s.user ? 'Выберите ник' : 'Гость');
    socialCount = count;
    updateBell();
    const cards = $('home-friends');
    if (friends.length || !cards.querySelector('.friend-empty')) {
      cards.replaceChildren();
      for (const r of friends) {
        const id = other(r),
          name = account.nickOf(id),
          button = element('button', undefined, 'friend-card');
        button.append(
          element('span', name.substring(0, 1), 'friend-avatar'),
          element('strong', name),
        );
        button.onclick = () => open('send', id);
        cards.append(button);
      }
      if (!friends.length) {
        const button = element('button', undefined, 'friend-empty');
        button.append(
          element('span', '+', 'friend-avatar'),
          element('span', 'Добавить друга'),
        );
        button.onclick = () => open('friends');
        cards.append(button);
      }
    }
    if (!panel.open) return;
    const key = JSON.stringify([
      page,
      selected,
      mine(),
      s.ready,
      s.nick,
      ...s.friends.map((r) => [r.id, r.status, account.nickOf(other(r))]),
      ...s.duels
        .filter(fresh)
        .map((r) => [r.id, r.status, account.nickOf(other(r))]),
    ]);
    if (key === drawn) return;
    drawn = key;
    const focused =
      body.contains(document.activeElement) &&
      document.activeElement.tagName === 'INPUT'
        ? document.activeElement
        : null;
    body.replaceChildren();
    if (!s.ready) body.append(element('p', 'Загрузка профиля…'));
    else if (!s.user) {
      body.append(
        element(
          'p',
          page === 'profile'
            ? 'Войдите через Google и выберите игровой ник.'
            : 'Войдите, чтобы добавлять друзей и играть с ними в дуэли.',
        ),
      );
      if (account.embedded) {
        const link = element(
          'a',
          'Открыть вход Google в браузере',
          'auth-external',
        );
        link.href = 'https://standchess-r92u.onrender.com/signin.html';
        body.append(
          link,
          form(
            'Одноразовый код из браузера',
            'Вставьте код',
            'Войти',
            account.redeemLoginCode,
          ),
        );
      } else
        body.append(action('Войти через Google', account.browserLogin, true));
    } else if (!s.nick) {
      body.append(
        form(
          'Игровой ник',
          'От 3 до 20 букв, цифр или _',
          'Сохранить ник',
          account.chooseNick,
        ),
        action('Выйти из аккаунта', account.logout),
      );
    } else if (page === 'profile') {
      body.append(
        element('h3', s.nick),
        element('p', 'Вход через Google'),
        action('Друзья', () => change('friends')),
        action('Выйти из аккаунта', account.logout),
      );
    } else if (page === 'send' || page === 'accept') {
      const accept = page === 'accept';
      const id = accept ? other(selected) : selected;
      const label = element('label', 'Ваш стенд'),
        select = element('select');
      for (const [key, stand] of Object.entries(window.StandChess.STANDS))
        select.add(new Option(stand.name, key));
      select.value = accept ? 'world' : 'crimson';
      label.append(select);
      body.append(
        element('p', 'Соперник · ' + account.nickOf(id)),
        label,
        action(
          accept ? 'Принять и играть' : 'Вызвать на дуэль',
          async () => {
            if (accept) {
              const duelId = selected.id;
              await account.acceptDuel(duelId, select.value);
              await enter(duelId).catch(duelError);
            } else {
              await account.challenge(id, select.value);
              change('inbox');
              say('Вызов отправлен.');
            }
          },
          true,
        ),
        action('Назад', () => change(accept ? 'inbox' : 'friends')),
      );
    } else if (page === 'friends') {
      body.append(
        form(
          'Добавить по нику',
          'Ник друга',
          'Отправить заявку',
          async (value) => {
            await account.addFriend(value);
            say('Заявка отправлена.');
          },
        ),
        action('Заявки и приглашения' + (count ? ' · ' + count : ''), () =>
          change('inbox'),
        ),
      );
      if (friends.length) body.append(element('h3', 'Мои друзья'));
      for (const r of friends) {
        const id = other(r);
        body.append(
          row(
            account.nickOf(id),
            action('Вызвать на дуэль', () => change('send', id), true),
          ),
        );
      }
    } else invites();
    if (focused) {
      const input = body.querySelector('input');
      if (input && input.placeholder === focused.placeholder) {
        input.value = focused.value;
        input.focus();
      }
    }
  }
  function load() {
    if (!loading)
      loading = import('./social.js')
        .then((api) => {
          account = api;
          api.start();
          return api;
        })
        .catch((e) => {
          loading = null;
          throw e;
        });
    return loading;
  }
  async function open(next, person) {
    if (!panel.open) panel.showModal();
    change(next, person);
    if (!account) body.textContent = 'Загрузка…';
    try {
      await load();
      paint();
    } catch (e) {
      body.textContent = '';
      say(describe(e));
    }
  }
  $('home-profile').onclick = () => open('profile');
  window.StandProfile={load,open:()=>open('profile'),notifications:()=>open('inbox')};
  document
    .querySelectorAll('[data-social]')
    .forEach((b) => (b.onclick = () => open(b.dataset.social)));
  window.addEventListener('stand-social-error', (e) => say(describe(e.detail)));
  window.addEventListener('stand-social-change', () => {
    const state = account.state,
      uid = mine();
    if (previousUid && previousUid !== uid) {
      hiddenInvites.clear();
      $('active-duel-feedback').textContent = '';
      window.StandDuels?.leave();
    }
    previousUid = uid || null;
    try {
      if (uid) localStorage.setItem('standchess.profile', '1');
      else if (state.ready) localStorage.removeItem('standchess.profile');
    } catch {}
    paint();
    const id = currentDuel();
    if (
      id &&
      state.ready &&
      state.nick &&
      attemptedDuel !== id &&
      /^[a-f0-9]{24}$/.test(id)
    ) {
      attemptedDuel = id;
      enter(id).catch(duelError);
    } else if (id && state.ready && !state.nick && !panel.open) {
      open('profile');
    }
  });
  try {
    if (location.hash === '#updates') open('inbox');
    else if (currentDuel() || localStorage.getItem('standchess.profile'))
      load().catch((e) => say(describe(e)));
  } catch {}
})();
