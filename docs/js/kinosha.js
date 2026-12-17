// Помощник Kinosha: подбирает фильмы по ключевым словам (без нейросети)
(() => {
  const { el, api, GENRES, duration } = App;
  let panel, log, movies;
  const rules = [
    [/комед|смешн|весел|посмея|настроен|смеять/i, m => m.genres.includes('comedy'), 'Для лёгкого настроения:'],
    [/драм|груст|поплак|трогат/i, m => m.genres.includes('drama'), 'Трогательные истории:'],
    [/фантаст|космос|будущ|удив/i, m => m.genres.includes('scifi'), 'Фантастика:'],
    [/приключ|путешеств/i, m => m.genres.includes('adventure'), 'Приключения:'],
    [/мульт|дет|семь|уют/i, m => m.genres.includes('cartoon'), 'Мультфильмы:'],
    [/триллер|страш|детектив|напряж/i, m => m.genres.includes('thriller'), 'Пощекотать нервы:'],
    [/коротк|быстр|перерыв/i, m => m.duration <= 20, 'Короткое, до 20 минут:'],
    [/двоих|вдво|свидан|пар/i, m => m.genres.some(g => g === 'comedy' || g === 'drama'), 'Для двоих:'],
    [/сегодня|посоветуй|что.*посмотреть|случайн/i, () => true, 'Мой выбор на сегодня:']
  ];

  const say = (content, me) => { log.append(el('div', { class: `msg${me ? ' me' : ''}` }, content)); log.scrollTop = log.scrollHeight; };

  async function ask(text) {
    say(text, true);
    try { movies ||= await api('/movies'); } catch (e) { return say(e.message); }
    const byTitle = movies.filter(m => text.length > 2 && m.title.toLowerCase().includes(text.toLowerCase()));
    const rule = rules.find(r => r[0].test(text));
    const found = byTitle.length ? byTitle : rule ? movies.filter(rule[1]) : [];
    if (!found.length) return say(['Не понял запрос. Напишите жанр, «что-то короткое» или название фильма.', el('a', { href: 'movies.html' }, 'Открыть каталог →')]);
    const picks = [...found].sort(() => Math.random() - .5).slice(0, 3);
    say([byTitle.length ? 'Нашёл:' : rule[2], ...picks.map(m => el('a', { href: `movie.html?id=${m.id}` }, `🎬 ${m.title} - ${duration(m.duration)}`))]);
  }

  const ICON = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/></svg>';
  const CLOSE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  let fab;
  function setOpen(on) {
    if (!panel) build();
    panel.hidden = !on;
    fab.innerHTML = on ? CLOSE : ICON;
    fab.setAttribute('aria-expanded', on);
    fab.setAttribute('aria-label', on ? 'Закрыть чат' : 'Открыть чат с помощником Kinosha');
    if (on) panel.querySelector('input').focus();
  }
  function build() {
    const input = el('input', { class: 'grow', placeholder: 'Что хочется посмотреть?', 'aria-label': 'Сообщение' });
    log = el('div', { class: 'log', 'aria-live': 'polite' });
    panel = el('aside', { class: 'chat', 'aria-label': 'Помощник Kinosha', hidden: true },
      el('div', { class: 'row' }, el('h3', { class: 'grow' }, 'Kinosha'), el('button', { class: 'btn', type: 'button', 'aria-label': 'Закрыть', onclick: () => setOpen(false) }, '✕')),
      log,
      el('div', { class: 'row' }, ['😄 Хочу смеяться', '🥹 Хочу трогательное', '🚀 Хочу удивиться', '🧭 Хочу приключений', '🧸 Хочу уюта', '😱 Хочу напряжения', 'Фильм на двоих', 'Что-то короткое'].map(t => el('button', { class: 'btn', type: 'button', onclick: () => ask(t) }, t))),
      el('form', { class: 'row', onsubmit: e => { e.preventDefault(); const t = input.value.trim(); if (t) { input.value = ''; ask(t); } } }, input, el('button', { class: 'btn' }, '➤')));
    document.body.append(panel);
    say('Привет! Какое у тебя сегодня настроение? Выбери вариант ниже или напиши своими словами: подберу фильм из каталога.');
  }
  fab = el('button', { class: 'chat-fab', type: 'button', 'aria-expanded': 'false', onclick: () => setOpen(!panel || panel.hidden) });
  fab.innerHTML = ICON; fab.setAttribute('aria-label', 'Открыть чат с помощником Kinosha');
  document.body.append(fab);
  const open = () => setOpen(true);
  // Ссылка вида /movies?kinosha=вопрос открывает чат сразу
  const q = new URLSearchParams(location.search).get('kinosha');
  if (q !== null) { open(); if (q) ask(q); }
})();
