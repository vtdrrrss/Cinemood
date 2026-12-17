// Управление каталогом: добавление, изменение и удаление фильмов (CRUD)
App.page(async main => {
  const { el, api, run, toast, GENRES } = App;
  main.append(el('h2', {}, 'Управление каталогом'));
  if (!App.user?.isAdmin) return main.append(el('div', { class: 'box p1' }, 'Раздел доступен только администратору (первый зарегистрированный аккаунт).'));

  let movies = [], editing = null;
  const input = (label, name, props = {}) => el('label', { class: 'field' }, label, el(props.tag || 'input', { name, ...props, tag: null }));
  const genreBoxes = el('div', { class: 'row' }, Object.entries(GENRES).map(([k, v]) => el('label', {}, el('input', { type: 'checkbox', name: 'genres', value: k }), ' ', v)));
  const source = el('select', { name: 'source' }, el('option', { value: 'archive' }, 'Internet Archive'), el('option', { value: 'youtube' }, 'YouTube'), el('option', { value: 'file' }, 'Файл из папки videos'), el('option', { value: 'gdrive' }, 'Google Drive'));
  const files = el('datalist', { id: 'videoFiles' }, (await api('/videos')).map(f => el('option', { value: f })));
  const heading = el('h3');
  const error = el('p', { class: 'err', role: 'alert' });
  const form = el('form', { class: 'box p2 stack', noValidate: true }, heading,
    el('div', { class: 'g c2' }, input('Название', 'title'), input('Оригинальное название', 'original'), input('Год', 'year', { type: 'number' }), input('Минут (можно пусто)', 'duration', { type: 'number' }),
      input('Язык (можно пусто)', 'language'), el('label', { class: 'field' }, 'Источник', source), input('ID видео или имя файла (Archive, YouTube, videos)', 'videoId', { list: 'videoFiles' }), input('Ссылка на Google Drive (если источник Google Drive)', 'driveUrl', { placeholder: 'https://drive.google.com/file/d/.../view' }), input('Постер: ссылка https://... (обязательно)', 'poster'),
      input('Теги через запятую (необязательно)', 'tags')),
    el('p', {}, 'Жанры:'), genreBoxes, input('Описание', 'description', { tag: 'textarea' }),
    el('p', { class: 'muted' }, 'Google Drive: файл должен быть открыт «всем, у кого есть ссылка». Drive не рассчитан на показ фильмов, поэтому большие файлы могут не играть: тогда используйте папку videos или Internet Archive. Добавляйте только то, что разрешено показывать. Не выдавайте трейлер за полный фильм.'), error,
    el('div', { class: 'row' }, el('button', { class: 'btn' }, 'Сохранить'), el('button', { class: 'btn', type: 'button', onclick: () => fill(null) }, 'Очистить')));
  const table = el('table', { class: 'table' });

  function fill(m) {
    form.reset();
    editing = m?.id || null;
    error.textContent = '';
    heading.textContent = m ? `Изменить: ${m.title}` : 'Новый фильм';
    if (!m) return;
    for (const field of form.elements) {
      if (field.name === 'genres') field.checked = m.genres.includes(field.value);
      else if (field.name === 'tags') field.value = m.tags.join(',');
      else if (field.name === 'poster') field.value = !m.poster.startsWith('https://') ? '' : m.poster;
      else if (field.name === 'driveUrl') field.value = m.source === 'gdrive' ? `https://drive.google.com/file/d/${m.videoId}/view` : '';
      else if (field.name === 'duration') field.value = m.duration || '';
      else if (field.name) field.value = m[field.name] ?? '';
    }
    form.scrollIntoView({ behavior: 'smooth' });
  }

  async function load() {
    movies = await api('/movies');
    table.replaceChildren(...movies.map(m => el('tr', {}, el('td', {}, el('a', { href: `movie.html?id=${m.id}` }, m.title), ` (${m.year})`),
      el('td', {}, el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => fill(m) }, '✏ Изменить'),
        el('button', { class: 'btn', type: 'button', onclick: run(async () => {
          if (!confirm(`Удалить «${m.title}»?`)) return;
          await api(`/movies/${m.id}`, 'DELETE');
          toast('Фильм удалён.');
          if (editing === m.id) fill(null);
          await load();
        }) }, '🗑 Удалить'))))));
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);
    const body = { ...Object.fromEntries(data), genres: data.getAll('genres') };
    try {
      await api(editing ? `/movies/${editing}` : '/movies', editing ? 'PUT' : 'POST', body);
      toast('Сохранено.');
      fill(null);
      await load();
    } catch (err) { error.textContent = err.message; }
  });

  main.append(files, form, el('h2', {}, 'Фильмы'), table);
  fill(null);
  await load();
});
