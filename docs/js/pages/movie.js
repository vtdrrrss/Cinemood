// Страница фильма: плеер, вкладки, звёздная оценка, личные списки
App.page(async main => {
  const { el, api, run, toast, duration, GENRES } = App;
  const id = new URLSearchParams(location.search).get('id');
  const m = await api(`/movies/${id}`);
  document.title = `${m.title} - CineMood`;

  // CineMood Player (public/js/player.js)
  const local = m.source === 'file';
  const link = local ? `/videos/${encodeURIComponent(m.videoId)}` : m.source === 'youtube' ? `https://www.youtube.com/watch?v=${m.videoId}`
    : m.source === 'gdrive' ? `https://drive.google.com/file/d/${m.videoId}/view` : `https://archive.org/details/${m.videoId}`;
  const player = App.player(m);
  const full = run(async () => {
    if (!player.requestFullscreen) return toast('Используйте кнопку ⛶ внутри плеера.');
    await player.requestFullscreen();
  });

  const mark = (status, label) => el('button', {
    class: 'btn', type: 'button', 'aria-pressed': m.myMark === status,
    onclick: run(async e => {
      if (!App.needAuth()) return;
      const next = m.myMark === status ? null : status;
      await api(`/movies/${id}/mark`, 'PUT', { status: next });
      m.myMark = next;
      [...e.target.parentNode.querySelectorAll('[data-s]')].forEach(b => b.setAttribute('aria-pressed', b.dataset.s === next));
    }), 'data-s': status
  }, label);

  // Звёзды: подсветка при наведении, выбор по клику
  let chosen = m.myStars;
  const stars = [1, 2, 3, 4, 5].map(n => el('button', {
    type: 'button', 'aria-label': `Оценка ${n}`,
    onmouseenter: () => paint(n), onmouseleave: () => paint(chosen), onclick: () => { chosen = n; paint(n); }
  }, '★'));
  const paint = n => stars.forEach((s, i) => { s.classList.toggle('lit', i < n); s.setAttribute('aria-pressed', i < chosen); });
  paint(chosen);
  const review = el('textarea', { maxLength: 500, value: m.myReview, placeholder: 'Отзыв (необязательно)' });
  const save = run(async () => {
    if (!App.needAuth()) return;
    if (!chosen) return toast('Сначала выберите количество звёзд.');
    await api(`/movies/${id}/rating`, 'PUT', { stars: chosen, review: review.value });
    location.hash = 'reviews';
    location.reload();
  });

  const panels = {
    about: ['Описание', el('div', {}, el('p', {}, m.description), el('p', {}, `Жанр: ${m.genres.map(g => GENRES[g]).join(', ')}`),
      el('p', {}, `Год: ${m.year} · Продолжительность: ${duration(m.duration)}`), el('p', {}, `Язык: ${m.language}`),
      m.original && el('p', {}, `Оригинальное название: ${m.original}`))],
    reviews: [`Оценки (${m.votes})`, el('div', { class: 'stack' },
      el('p', {}, m.votes ? `Средняя оценка: ★ ${m.rating}` : 'Оценок пока нет.'),
      el('div', { class: 'stars', role: 'group', 'aria-label': 'Ваша оценка' }, stars), review,
      el('div', {}, el('button', { class: 'btn', type: 'button', onclick: save }, 'Сохранить оценку')),
      m.reviews.map(r => el('div', { class: 'box p2' }, el('b', {}, `${r.login} · ${'★'.repeat(r.stars)}`), el('p', {}, r.review))))],
    source: ['Источник', el('div', {}, el('p', {}, local ? 'Видеофайл хранится на этом сайте.' : m.source === 'gdrive' ? 'Видеофайл добавлен ссылкой на Google Drive.' : m.source === 'youtube' ? 'Видео встроено с YouTube.' : 'Видео встроено из Internet Archive.'),
      el('p', {}, 'Если плеер не загрузился, проверьте интернет или откройте фильм на сайте источника.'),
      el('a', { class: 'btn', href: link, target: '_blank', rel: 'noopener' }, 'Открыть на сайте источника ↗'))]
  };
  const content = el('div', { class: 'box', role: 'tabpanel' });
  const tabs = el('div', { class: 'row', role: 'tablist' }, Object.entries(panels).map(([key, [label]]) =>
    el('button', { class: 'btn', type: 'button', role: 'tab', 'data-tab': key, onclick: () => open(key) }, label)));
  const open = key => {
    content.replaceChildren(panels[key][1]);
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === key));
  };

  main.append(el('h2', {}, `${m.title} (${m.year})`),
    el('div', { class: 'stack' }, player,
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: full }, '⛶ На весь экран'),
        mark('want', '🔖 Хочу посмотреть'), mark('watched', '✅ Просмотрено'), el('a', { class: 'btn', href: 'movies.html' }, '← К каталогу')),
      tabs, content));
  open(location.hash === '#reviews' ? 'reviews' : 'about');
});
