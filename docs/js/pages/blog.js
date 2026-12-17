// Блог: статьи и генератор случайных цитат
App.page(async main => {
  const { el, api, random } = App;
  const movies = await api('/movies');
  const quotes = [['Весь мир - театр, а люди в нём - актёры.', 'У. Шекспир'], ['Краткость - сестра таланта.', 'А. П. Чехов'],
    ['Счастливые часов не наблюдают.', 'А. С. Грибоедов'], ['Привычка свыше нам дана.', 'А. С. Пушкин'], ['Красота спасёт мир.', 'Ф. М. Достоевский']];
  const text = el('p', { style: 'font-size:18px' }), author = el('p', { class: 'muted' });
  let last = -1;
  const next = () => {
    let i;
    do { i = Math.floor(Math.random() * quotes.length); } while (i === last);
    last = i;
    text.textContent = `«${quotes[i][0]}»`;
    author.textContent = `- ${quotes[i][1]}`;
  };

  const posts = [
    ['p1', 'Что смотреть в этом месяце', 'Зимние вечера хороши для старой классики: комедия положений, мелодрама под плед и мультфильм для всей семьи.', ['his_girl_friday', 'penny_serenade', 'gullivers_travels1939']],
    ['p2', 'С чего начать немое кино', 'Начните с короткого «Путешествия на Луну», затем переходите к трюкам Бастера Китона и динозаврам «Затерянного мира».', ['ATripToTheMoon20Fps', 'The_General_Buster_Keaton', 'lost_world_ACM']],
    ['p3', 'Анимация, открытая для всех', 'Blender Foundation публикует свои мультфильмы по лицензии Creative Commons: их можно легально смотреть и показывать.', ['BigBuckBunny_124', 'Sintel']]
  ];
  main.append(el('h2', {}, 'Цитата дня'),
    el('div', { class: 'box yel' }, text, author, el('button', { class: 'btn', type: 'button', onclick: next }, 'Новая цитата')),
    el('h2', {}, 'Статьи'),
    el('div', { class: 'stack' }, posts.map(([color, title, body, ids]) => el('article', { class: `box ${color}` }, el('h3', {}, title), el('p', {}, body),
      el('div', { class: 'row' }, ids.map(v => movies.find(m => m.videoId === v)).filter(Boolean).map(m => el('a', { class: 'btn', href: `movie.html?id=${m.id}` }, `▶ ${m.title}`)))))));
  next();
});
