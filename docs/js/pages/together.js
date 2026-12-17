// Кино в компании: голосование по ссылке, доска объявлений, бюджет и список покупок
App.page(async main => {
  const { el, api, run, toast, store } = App;
  const movies = await api('/movies');

  // --- Голосование ---
  const vote = el('div', { class: 'box p1 stack' });
  const code = new URLSearchParams(location.search).get('room');
  async function renderRoom() {
    const room = await api(`/rooms/${encodeURIComponent(code)}`);
    const name = el('input', { maxLength: 30, value: store.get('voter', App.user?.login || ''), required: true });
    const mood = el('select', {}, ['😄 Весёлое', '🥹 Душевное', '🚀 Фантастическое', '😱 Напряжённое'].map(t => el('option', {}, t)));
    const film = el('select', {}, room.movies.map(m => el('option', { value: m.id }, m.title)));
    const score = id => room.votes.filter(v => v.movieId === id).length;
    const best = Math.max(0, ...room.movies.map(m => score(m.id)));
    const share = run(async () => {
      try { await navigator.clipboard.writeText(location.href); toast('Ссылка скопирована.'); } catch { prompt('Скопируйте ссылку:', location.href); }
    });
    vote.replaceChildren(el('h3', {}, room.title),
      ...room.movies.map(m => el('div', {}, el('a', { href: `movie.html?id=${m.id}` }, m.title), ` - голосов: ${score(m.id)}${best && score(m.id) === best ? ' 🏆' : ''}`)),
      el('p', { class: 'muted' }, room.votes.map(v => `${v.name} (${v.mood})`).join(', ') || 'Пока никто не голосовал.'),
      el('form', { class: 'row', onsubmit: e => { e.preventDefault(); run(async () => {
        await api(`/rooms/${room.code}/vote`, 'POST', { name: name.value, mood: mood.value, movieId: film.value });
        store.set('voter', name.value.trim());
        await renderRoom();
      })(); } }, el('label', { class: 'field' }, 'Ваше имя', name), el('label', { class: 'field' }, 'Настроение', mood), el('label', { class: 'field' }, 'Фильм', film), el('button', { class: 'btn' }, 'Голосовать')),
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: share }, '🔗 Ссылка для друзей'),
        el('button', { class: 'btn', type: 'button', onclick: run(renderRoom) }, '↻ Обновить'), el('a', { class: 'btn', href: 'together.html' }, 'Новое голосование')));
  }
  function renderCreate() {
    const title = el('input', { maxLength: 60, value: 'Вечер кино' });
    const boxes = movies.map(m => el('label', {}, el('input', { type: 'checkbox', value: m.id }), ' ', m.title));
    vote.replaceChildren(el('form', { class: 'stack', onsubmit: e => { e.preventDefault(); run(async () => {
      const movieIds = boxes.map(b => b.firstChild).filter(c => c.checked).map(c => +c.value);
      const room = await api('/rooms', 'POST', { title: title.value, movieIds });
      location.href = `together.html?room=${room.code}`;
    })(); } }, el('label', { class: 'field' }, 'Название вечера', title), el('p', {}, 'Выберите от 2 до 6 фильмов:'),
      el('div', { class: 'g c3' }, boxes), el('div', {}, el('button', { class: 'btn' }, 'Создать голосование'))));
  }

  // --- Счётчик гостей: зелёный выше нуля, красный ниже ---
  let people = store.get('people', 0);
  const num = el('strong', { style: 'font-size:28px' });
  const price = 300;
  const currency = el('select', { onchange: () => money() }, [['сом', 1], ['RUB', 0.94], ['KZT', 5.33], ['USD', 0.01144]].map(([c, r]) => el('option', { value: r }, c)));
  const sum = el('input', { type: 'number', min: 0, oninput: () => money() });
  const result = el('p', { 'aria-live': 'polite' });
  const money = () => {
    const total = Number(sum.value), name = currency.options[currency.selectedIndex].text;
    if (!(total >= 0)) return (result.textContent = 'Введите сумму.');
    const value = total * currency.value;
    result.textContent = `${value.toFixed(2)} ${name}` + (people > 0 ? ` · с человека ${(value / people).toFixed(2)} ${name}` : '');
  };
  const count = step => {
    people = step === 0 ? 0 : people + step;
    drawCount();
  };
  const drawCount = () => {
    num.textContent = people;
    num.style.color = people > 0 ? '#128a3a' : people < 0 ? '#d1242f' : 'inherit';
    sum.value = Math.max(0, people) * price;
    store.set('people', people);
    money();
  };

  // --- Список покупок к киновечеру (localStorage) ---
  let todos = store.get('snacks', []);
  const list = el('ul');
  const drawTodos = () => {
    list.replaceChildren(...todos.map((t, i) => el('li', {}, t, ' ', el('button', { class: 'btn', type: 'button', onclick: () => { todos.splice(i, 1); drawTodos(); } }, 'Удалить'))));
    store.set('snacks', todos);
  };
  const todo = el('input', { maxLength: 80, placeholder: 'Попкорн, чай…', 'aria-label': 'Что купить' });
  const addTodo = e => { e.preventDefault(); if (todo.value.trim()) { todos.push(todo.value.trim()); todo.value = ''; drawTodos(); } };

  // --- Доска объявлений: добавить, изменить и удалить свои сообщения ---
  const board = el('div', { class: 'stack' });
  async function drawBoard() {
    const messages = await api('/messages');
    board.replaceChildren(...(messages.length ? messages.map(note) : [el('p', {}, 'Сообщений пока нет.')]));
  }
  function note(m) {
    const box = el('div', { class: 'box p3' });
    const view = () => box.replaceChildren(el('b', {}, m.login), el('span', { class: 'muted' }, ` · ${new Date(m.date).toLocaleString('ru')}`), el('p', {}, m.text),
      m.mine && el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: edit }, '✏ Изменить'),
        el('button', { class: 'btn', type: 'button', onclick: run(async () => { if (!confirm('Удалить сообщение?')) return; await api(`/messages/${m.id}`, 'DELETE'); await drawBoard(); }) }, '🗑 Удалить')));
    const edit = () => {
      const area = el('textarea', { maxLength: 500, value: m.text });
      box.replaceChildren(area, el('div', { class: 'row' },
        el('button', { class: 'btn', type: 'button', onclick: run(async () => { await api(`/messages/${m.id}`, 'PUT', { text: area.value }); await drawBoard(); }) }, 'Сохранить'),
        el('button', { class: 'btn', type: 'button', onclick: view }, 'Отмена')));
    };
    view();
    return box;
  }
  const message = el('textarea', { maxLength: 500, placeholder: 'Кто идёт на киновечер в пятницу?', 'aria-label': 'Сообщение' });
  const post = e => { e.preventDefault(); if (!App.needAuth()) return; run(async () => { await api('/messages', 'POST', { text: message.value }); message.value = ''; await drawBoard(); })(); };

  main.append(el('h2', {}, 'Кино в компании'), vote,
    el('h2', {}, 'Бюджет вечера'),
    el('div', { class: 'box p4 stack' }, el('div', { class: 'row' }, el('span', {}, 'Сколько нас:'), el('button', { class: 'btn', type: 'button', onclick: () => count(-1) }, '−'), num,
      el('button', { class: 'btn', type: 'button', onclick: () => count(1) }, '+'), el('button', { class: 'btn', type: 'button', onclick: () => count(0) }, 'Сброс')),
      el('div', { class: 'row' }, el('label', { class: 'field' }, 'Расходы, сом (≈300 на человека)', sum), el('label', { class: 'field' }, 'Показать в', currency)), result,
      el('p', { class: 'muted' }, 'Курс фиксированный, примерный (учебный).')),
    el('h2', {}, 'Список покупок'),
    el('div', { class: 'box p2' }, el('form', { class: 'row', onsubmit: addTodo }, el('label', { class: 'field grow' }, 'Что купить', todo), el('button', { class: 'btn' }, 'Добавить')), list),
    el('h2', {}, 'Доска объявлений'),
    el('form', { class: 'stack', onsubmit: post }, message, el('div', {}, el('button', { class: 'btn' }, 'Опубликовать'))), el('p'), board);
  drawCount(); drawTodos();
  if (code) await run(renderRoom)(); else renderCreate();
  if (code && !vote.childElementCount) renderCreate();
  await drawBoard();
});
