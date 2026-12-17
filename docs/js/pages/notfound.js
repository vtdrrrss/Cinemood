// Страница 404
App.page(main => main.append(App.el('h2', {}, 'Страница не найдена'),
  App.el('div', { class: 'box p1' }, App.el('p', {}, 'Такого адреса нет.'), App.el('a', { class: 'btn', href: 'movies.html' }, 'Перейти в кинотеатр'))));
