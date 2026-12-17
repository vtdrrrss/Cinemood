// Общий каркас страниц сайта
const nav = [['mood', 'Погода'], ['movies', 'Кинотеатр'], ['together', 'Вместе'], ['blog', 'Блог'], ['about', 'О проекте']];
const tabs = [['/', '🎞️', 'Кинотеатр'], ['/mood', '🎭', 'Погода'], ['/together', '🍿', 'Вместе'], ['/profile', '👤', 'Профиль']];

module.exports = function layout(page, title) {
  const current = p => (p === page || (p === 'movies' && page === 'movie') || (p === '' && page === 'movies') ? ' aria-current="page"' : '');
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} - CineMood</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Manrope:wght@400;600;800&display=swap">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/css/app.css">
<script src="/js/theme.js"></script>
</head>
<body class="app" data-page="${page}">
<div class="wrap">
  <div class="screen">
      <div class="topnav"><a class="logo" href="/">🎬 CineMood</a>
        <nav class="only-d">${nav.map(([p, t]) => `<a href="/${p}"${current(p)}>${t}</a>`).join('')}</nav>
        <div class="ctl"><a class="ico only-d" href="/profile" title="Мой профиль" aria-label="Мой профиль">👤</a><button class="ico" id="userBtn" type="button" title="Войти" aria-label="Войти">🔑</button><button class="ico" id="th" type="button" title="Сменить тему" aria-label="Сменить тему">🌓</button><button type="button" class="burger only-m" id="burger" aria-expanded="false" aria-label="Меню">☰</button></div></div>
      <nav class="drop only-m" id="drop" hidden>${nav.concat([['quiz', 'Тест зрителя'], ['profile', 'Мой профиль']]).map(([p, t]) => `<a href="/${p}"${current(p)}>${t}</a>`).join('')}</nav>
      <main id="main"><noscript>Для работы сайта нужен JavaScript.</noscript></main>
      <footer class="foot"><a href="/quiz">Тест «Какой ты зритель?»</a> · <a href="/time">Время сервера</a></footer>
      <nav class="tabbar only-m">${tabs.map(([h, i, t]) => `<a href="${h}"${current(h.slice(1))}><em>${i}</em>${t}</a>`).join('')}</nav>
    </div>
</div>
<script src="/js/common.js"></script>
<script src="/js/player.js"></script>
<script src="/js/kinosha.js"></script>
<script src="/js/pages/${page}.js"></script>
</body>
</html>`;
};
