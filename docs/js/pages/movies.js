// Кинотеатр: таймер, слайдер, живой поиск, фильтр по жанрам, сортировка
App.page(async main => {
  const { el, api, grid, store, GENRES, duration, random } = App;
  const movies = await api('/movies');
  const saved = store.get('filters', {});
  const state = { q: saved.q || '', genre: saved.genre || '', sort: saved.sort || 'default' };

  // Таймер обратного отсчёта до новогоднего киномарафона
  const timer = el('strong');
  const target = new Date(new Date().getFullYear() + 1, 0, 1);
  const two = n => String(n).padStart(2, '0');
  const tick = () => {
    const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    timer.textContent = `${Math.floor(s / 86400)} дн ${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
    if (!s) clearInterval(interval);
  };
  const interval = setInterval(tick, 1000);
  tick();

  // Слайдер с автопрокруткой
  const slides = movies.slice(0, 5);
  let index = 0, auto;
  const slide = el('div', { class: 'slider' });
  const dots = el('div', { class: 'dotsnav' });
  const show = i => {
    if (!slides.length) return;
    index = (i + slides.length) % slides.length;
    const m = slides[index];
    slide.replaceChildren(App.posterImg(m, { alt: '' }), el('div', {}, el('h3', {}, m.title),
      el('p', {}, `${m.year} • ${duration(m.duration)}`), el('p', {}, m.description), el('a', { class: 'btn', href: `movie.html?id=${m.id}` }, '▶ Смотреть фильм')));
    slide.classList.remove('fade'); void slide.offsetWidth; slide.classList.add('fade');
    [...dots.querySelectorAll('.dot')].forEach((d, n) => d.setAttribute('aria-current', n === index));
  };
  const restart = () => { clearInterval(auto); auto = setInterval(() => !banner.matches(':hover, :focus-within') && show(index + 1), 6000); };
  const go = i => { show(i); restart(); };
  dots.append(el('button', { class: 'btn', type: 'button', 'aria-label': 'Назад', onclick: () => go(index - 1) }, '‹'),
    ...slides.map((m, n) => el('button', { class: 'dot', type: 'button', 'aria-label': `Слайд ${n + 1}`, onclick: () => go(n) })),
    el('button', { class: 'btn', type: 'button', 'aria-label': 'Вперёд', onclick: () => go(index + 1) }, '›'));
  const banner = el('section', { class: 'box p1' }, slide, dots);

  // Поиск, жанры и сортировка работают без перезагрузки страницы
  const results = el('div');
  const count = el('p', { class: 'muted', role: 'status' });
  const sorters = {
    default: () => 0, title: (a, b) => a.title.localeCompare(b.title, 'ru'), new: (a, b) => b.year - a.year,
    old: (a, b) => a.year - b.year, short: (a, b) => a.duration - b.duration, rating: (a, b) => b.rating - a.rating
  };
  const render = () => {
    const q = state.q.trim().toLowerCase();
    const list = movies
      .filter(m => (m.title + ' ' + (m.original || '')).toLowerCase().includes(q) && (!state.genre || m.genres.includes(state.genre)))
      .sort(sorters[state.sort]);
    results.replaceChildren(grid(list));
    count.textContent = `Фильмов: ${list.length}`;
    chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === state.genre));
    store.set('filters', state);
  };
  const chips = el('div', { class: 'row' }, [['', 'Все'], ...Object.entries(GENRES)].map(([key, name]) =>
    el('button', { class: 'btn', type: 'button', 'data-g': key, onclick: () => { state.genre = key; render(); } }, name)));
  const search = el('input', { type: 'search', value: state.q, placeholder: 'Название фильма…', oninput: e => { state.q = e.target.value; render(); } });
  const sort = el('select', { onchange: e => { state.sort = e.target.value; render(); } },
    [['default', 'По порядку'], ['title', 'По названию'], ['new', 'Сначала новые'], ['old', 'Сначала старые'], ['short', 'Сначала короткие'], ['rating', 'По рейтингу']]
      .map(([v, t]) => el('option', { value: v }, t)));
  sort.value = state.sort;

  main.append(el('h2', {}, 'Кинотеатр'),
    el('div', { class: 'box yel' }, '🎄 До новогоднего киномарафона: ', timer),
    el('h2', {}, 'Рекомендуем'), banner,
    el('h2', {}, 'Все фильмы'),
    el('div', { class: 'stack' },
      el('div', { class: 'row' }, el('label', { class: 'field grow' }, 'Поиск по названию', search), el('label', { class: 'field' }, 'Сортировка', sort),
        el('button', { class: 'btn', type: 'button', onclick: () => movies.length && (location.href = `movie.html?id=${random(movies).id}`) }, '🎲 Случайный фильм'),
        App.user?.isAdmin && el('a', { class: 'btn', href: 'admin.html' }, '⚙ Управление каталогом')),
      chips, count, results));
  show(0); restart(); render();
});
