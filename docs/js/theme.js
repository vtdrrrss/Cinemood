// Тема: сохраняется в localStorage и применяется до отрисовки страницы
(function () {
  var root = document.documentElement;
  try { var saved = localStorage.getItem('theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('th');
    if (btn) btn.addEventListener('click', function () {
      var next = getComputedStyle(root).colorScheme.indexOf('dark') > -1 ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  });
})();
