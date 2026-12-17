// Тест «Какой ты зритель?», проверка знаний и игра «Угадай год»
App.page(async main => {
  const { el, api, random } = App;
  const movies = await api('/movies');

  // Универсальный движок вопросов: пошагово, с кнопкой «Пройти заново»
  function quiz(box, questions, finish) {
    let step = 0;
    const answers = [];
    const show = () => {
      if (step === questions.length) {
        return box.replaceChildren(finish(answers), el('button', { class: 'btn', type: 'button', onclick: () => { step = 0; answers.length = 0; show(); } }, '↻ Пройти заново'));
      }
      const [question, options] = questions[step];
      box.replaceChildren(el('p', { class: 'muted' }, `Вопрос ${step + 1} из ${questions.length}`), el('h3', {}, question),
        ...options.map(([text, value]) => el('button', { class: 'btn', type: 'button', onclick: () => { answers.push(value); step++; show(); } }, text)));
    };
    show();
  }

  const types = {
    comedy: ['Весёлый зритель 😄', 'Вам важно уйти с фильма с улыбкой.'], drama: ['Душевный зритель 🎭', 'Вы цените героев и их истории.'],
    scifi: ['Исследователь 🚀', 'Вас тянет в будущее и неизвестное.'], adventure: ['Искатель приключений 🧭', 'Вам нужны движение и открытия.'],
    cartoon: ['Мечтатель 🎨', 'Вы любите яркие миры анимации.'], thriller: ['Детектив 🔍', 'Напряжение и загадки - ваша стихия.']
  };
  const profile = [
    ['Идеальный вечер - это…', [['Смех с друзьями', 'comedy'], ['Плед и чай', 'drama'], ['Звёздное небо', 'scifi'], ['Поход', 'adventure']]],
    ['Какой суперсилы не хватает?', [['Летать', 'adventure'], ['Читать мысли', 'thriller'], ['Оживлять рисунки', 'cartoon'], ['Путешествовать во времени', 'scifi']]],
    ['Любимый финал?', [['Все смеются', 'comedy'], ['Со слезами', 'drama'], ['Неожиданный', 'thriller'], ['Сказочный', 'cartoon']]],
    ['Что взять на необитаемый остров?', [['Карту', 'adventure'], ['Телескоп', 'scifi'], ['Краски', 'cartoon'], ['Дневник', 'drama']]],
    ['Попутчик мечты?', [['Комик', 'comedy'], ['Сыщик', 'thriller'], ['Поэт', 'drama'], ['Изобретатель', 'scifi']]]
  ];
  const typeBox = el('div', { class: 'box p1 stack' });
  quiz(typeBox, profile, answers => {
    const tally = {};
    answers.forEach(a => { tally[a] = (tally[a] || 0) + 1; });
    const top = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
    const [name, text] = types[top];
    const picks = movies.filter(m => m.genres.includes(top)).slice(0, 3);
    // Карточка результата: цвет меняется случайным HEX-кодом (только у карточки)
    const code = el('code', {}, '#FFE45E');
    const card = el('div', { class: 'sticker' }, el('h3', {}, name), el('p', {}, text), el('p', {}, 'Посмотрите: ' + picks.map(m => m.title).join(', ')));
    card.style.setProperty('--pc', '#FFE45E');
    const recolor = () => {
      // светлые оттенки, чтобы чёрный текст читался
      const hex = '#' + [0, 0, 0].map(() => (150 + Math.floor(Math.random() * 106)).toString(16)).join('').toUpperCase();
      card.style.setProperty('--pc', hex);
      code.textContent = hex;
    };
    const copy = async () => {
      try { await navigator.clipboard.writeText(`Мой тип зрителя на CineMood: ${name} ${location.href}`); App.toast('Результат скопирован.'); }
      catch { App.toast('Не удалось скопировать.'); }
    };
    return el('div', { class: 'stack' }, card,
      el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: recolor }, '🎨 Другой цвет карточки'), code,
        el('button', { class: 'btn', type: 'button', onclick: copy }, 'Поделиться')),
      el('div', { class: 'row' }, picks.map(m => el('a', { class: 'btn', href: `movie.html?id=${m.id}` }, `▶ ${m.title}`))));
  });

  const facts = [
    ['Кто снял «Путешествие на Луну» (1902)?', [['Жорж Мельес', 1], ['Чарли Чаплин', 0], ['Уолт Дисней', 0]]],
    ['Кто играет машиниста в фильме «Генерал»?', [['Гарольд Ллойд', 0], ['Бастер Китон', 1], ['Кэри Грант', 0]]],
    ['Чей роман лёг в основу «Затерянного мира»?', [['Жюля Верна', 0], ['Герберта Уэллса', 0], ['Артура Конан Дойла', 1]]],
    ['Какая студия создала «Синтел»?', [['Blender Foundation', 1], ['Pixar', 0], ['Союзмультфильм', 0]]]
  ];
  const factBox = el('div', { class: 'box p2 stack' });
  quiz(factBox, facts, answers => el('h3', {}, `Правильных ответов: ${answers.filter(Boolean).length} из ${facts.length}`));

  // Угадай год выхода фильма: подсказки «больше / меньше» и счётчик попыток
  const game = el('div', { class: 'box p3 stack' });
  const start = () => {
    if (!movies.length) return game.replaceChildren(el('p', {}, 'Каталог пуст.'));
    const film = random(movies);
    let tries = 0;
    const input = el('input', { type: 'number', min: 1888, max: 2030, 'aria-label': 'Ваш вариант' });
    const hint = el('p', { 'aria-live': 'polite' }, 'Введите год.');
    const send = el('button', { class: 'btn' }, 'Проверить');
    game.replaceChildren(el('h3', {}, `В каком году вышел фильм «${film.title}»?`),
      el('form', { class: 'row', noValidate: true, onsubmit: e => {
        e.preventDefault();
        const year = Number(input.value);
        if (!Number.isInteger(year) || year < 1888 || year > 2030) return (hint.textContent = 'Нужен год от 1888 до 2030.');
        tries++;
        if (year === film.year) { send.disabled = true; hint.textContent = `🎉 Верно! Попыток: ${tries}.`; }
        else hint.textContent = `${year < film.year ? 'Загаданный год позже ⬆' : 'Загаданный год раньше ⬇'} · попыток: ${tries}`;
        input.select();
      } }, input, send), hint, el('div', {}, el('button', { class: 'btn', type: 'button', onclick: start }, 'Новый фильм')));
  };
  start();

  main.append(el('h2', {}, 'Какой ты зритель?'), typeBox, el('h2', {}, 'Проверь себя'), factBox, el('h2', {}, 'Угадай год'), game);
});
