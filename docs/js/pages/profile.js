// Профиль: приветствие с сервера, личные списки и дневник настроения (стикеры)
App.page(async main => {
  const { el, api, grid, store } = App;
  main.append(el('h2', {}, 'Мой профиль'));
  if (!App.user) {
    main.append(el('div', { class: 'box p1 stack' }, el('p', {}, 'Войдите, чтобы сохранять фильмы и оценки.'),
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => App.authModal() }, 'Войти'),
        el('button', { class: 'btn', type: 'button', onclick: () => App.authModal('register') }, 'Регистрация'))));
  } else {
    const data = await api('/profile');
    main.append(el('div', { class: 'box yel' }, el('h3', {}, App.greeting), App.user.isAdmin && el('a', { class: 'btn', href: 'admin.html' }, '⚙ Управление каталогом')),
      el('h2', {}, 'Хочу посмотреть'), grid(data.want, 'Список пуст. Нажмите «Хочу посмотреть» на странице фильма.'),
      el('h2', {}, 'Просмотрено'), grid(data.watched, 'Вы ещё ничего не отметили.'),
      el('h2', {}, 'Мои оценки'), el('div', { class: 'box p2' }, data.ratings.length
        ? data.ratings.map(r => el('p', {}, el('a', { href: `movie.html?id=${r.movieId}` }, r.title), ` - ${'★'.repeat(r.stars)}`))
        : el('p', {}, 'Оценок пока нет.')));
  }

  // Стикеры хранятся в браузере, отдельно для каждого пользователя
  const key = `diary:${App.user?.id || 'guest'}`;
  const colors = ['#FF9ECF', '#9EC5FF', '#8CF2C8', '#FFB36B', '#FFE45E', '#C8B3FF'];
  let notes = store.get(key, []);
  const wall = el('div', { class: 'g c4' });
  const draw = () => {
    wall.replaceChildren(...notes.map((n, i) => {
      const sticker = el('div', { class: 'sticker' }, el('b', {}, n.date), el('p', {}, n.text),
        el('button', { class: 'btn', type: 'button', onclick: () => { notes.splice(i, 1); draw(); } }, 'Удалить'));
      sticker.style.setProperty('--pc', n.color);
      return sticker;
    }));
    store.set(key, notes);
  };
  const input = el('input', { maxLength: 140, placeholder: 'Что запомнилось после фильма?' });
  main.append(el('h2', {}, 'Дневник настроения'),
    el('form', { class: 'row', onsubmit: e => {
      e.preventDefault();
      if (!input.value.trim()) return;
      notes.unshift({ text: input.value.trim(), date: new Date().toLocaleDateString('ru'), color: App.random(colors) });
      input.value = '';
      draw();
    } }, el('label', { class: 'field grow' }, 'Новая заметка', input), el('button', { class: 'btn' }, 'Создать')),
    el('p'), wall);
  draw();
});
