// О проекте: миссия, FAQ-аккордеон, обратная связь через доску объявлений
App.page(main => {
  const { el } = App;
  const faq = [
    ['Фильмы бесплатные и легальные?', 'Мы встраиваем плеер Internet Archive. Фильмы отмечены там как общественное достояние или Creative Commons. Правила в вашей стране могут отличаться.'],
    ['Нужна ли регистрация?', 'Смотреть можно без неё. Аккаунт нужен для списков, оценок и сообщений.'],
    ['Почему часть фильмов на английском или немые?', 'Это свободно доступная классика. У немых фильмов титры на английском.'],
    ['Где хранятся мои данные?', 'Аккаунт, оценки и сообщения - в базе SQLite на сервере; заметки и список покупок - в вашем браузере.'],
    ['Что такое Kinosha?', 'Помощник, который подбирает фильмы по ключевым словам. Нейросеть он не использует.']
  ];
  const items = faq.map(([q, a]) => {
    const item = el('div', { class: 'box' });
    const button = el('button', { class: 'q', type: 'button', 'aria-expanded': false, onclick: () => {
      const open = !item.classList.contains('open');
      items.forEach(other => { other.classList.remove('open'); other.firstChild.setAttribute('aria-expanded', false); });
      item.classList.toggle('open', open);
      button.setAttribute('aria-expanded', open);
    } }, q);
    item.append(button, el('div', { class: 'a' }, el('p', {}, a)));
    return item;
  });
  main.append(el('h2', {}, 'О проекте'),
    el('div', { class: 'box p3' }, el('h3', {}, 'Миссия'), el('p', {}, 'Помочь быстро выбрать фильм и посмотреть его сразу.'),
      el('p', {}, 'Источники: Internet Archive (видео), Open-Meteo (погода).')),
    el('h2', {}, 'Вопросы и ответы'), el('div', { class: 'stack faq' }, items),
    el('h2', {}, 'Обратная связь'), el('div', { class: 'box p4' }, el('p', {}, 'Напишите нам на общей доске.'), el('a', { class: 'btn', href: 'together.html' }, 'Открыть доску')));
});
