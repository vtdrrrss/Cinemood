// Общие функции всех внутренних страниц
const App = (() => {
  const GENRES = { comedy: 'Комедия', drama: 'Драма', scifi: 'Фантастика', adventure: 'Приключения', cartoon: 'Мультфильмы', thriller: 'Триллер' };
  const app = { GENRES, user: null, greeting: null };
  const $ = (sel, root = document) => root.querySelector(sel);

  // Создание DOM-элементов без innerHTML: пользовательский текст не превращается в разметку
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || (value === false && !key.startsWith('aria-'))) continue;
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else if (key === 'class') node.className = value;
      else if (key in node && key !== 'list') node[key] = value;
      else node.setAttribute(key, value);
    }
    node.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
    return node;
  }

  // Запросы к серверу: async/await + обработка ошибок
  async function api(url, method = 'GET', body) {
    const res = await fetch('/api' + url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Не удалось выполнить запрос.');
    return data;
  }

  // localStorage с защитой от переполнения и приватного режима
  const store = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* память недоступна */ } }
  };

  function toast(text) {
    $('.toast')?.remove();
    const t = el('div', { class: 'toast', role: 'status' }, text);
    document.body.append(t);
    setTimeout(() => t.remove(), 3000);
  }
  // Выполнить действие и показать ошибку, если она случилась
  const run = fn => async (...args) => { try { await fn(...args); } catch (e) { toast(e.message); } };

  // Модальное окно: закрывается крестиком, кликом по фону и клавишей Esc
  function modal(title, content) {
    const close = () => { overlay.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => e.key === 'Escape' && close();
    const overlay = el('div', { class: 'overlay', onclick: e => e.target === overlay && close() },
      el('div', { class: 'box modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        el('button', { class: 'btn x', type: 'button', 'aria-label': 'Закрыть', onclick: close }, '✕'),
        el('h3', {}, title), content));
    document.addEventListener('keydown', onKey);
    document.body.append(overlay);
    overlay.querySelector('input')?.focus();
    return close;
  }

  // Вход и регистрация с проверкой полей до отправки
  function authModal(mode = 'login') {
    const reg = mode === 'register';
    const rules = [
      ['login', 'Логин', 'text', /^[\p{L}\d_]{3,20}$/u, '3–20 букв, цифр или _', 'username'],
      reg && ['email', 'Email', 'email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Нужен адрес вида name@mail.com', 'email'],
      ['password', 'Пароль', 'password', reg ? /^.{6,72}$/ : /.+/, reg ? 'Минимум 6 символов' : 'Введите пароль', reg ? 'new-password' : 'current-password']
    ].filter(Boolean);
    const fields = rules.map(([name, label, type, re, hint, auto]) => {
      const input = el('input', { name, type, autocomplete: auto });
      const error = el('span', { class: 'err' });
      const check = () => { const ok = re.test(input.value.trim()); input.classList.toggle('bad', !ok); error.textContent = ok ? '' : hint; return ok; };
      input.addEventListener('input', () => input.classList.contains('bad') && check());
      return { input, check, node: el('label', { class: 'field' }, label, input, error) };
    });
    const error = el('p', { class: 'err', role: 'alert' });
    const form = el('form', {
      class: 'stack', noValidate: true,
      onsubmit: async e => {
        e.preventDefault();
        if (!fields.map(f => f.check()).every(Boolean)) return;
        try {
          await api(reg ? '/register' : '/login', 'POST', Object.fromEntries(new FormData(form)));
          location.reload();
        } catch (err) { error.textContent = err.message; }
      }
    }, fields.map(f => f.node), error,
      el('button', { class: 'btn' }, reg ? 'Зарегистрироваться' : 'Войти'),
      el('button', { class: 'btn', type: 'button', onclick: () => { close(); authModal(reg ? 'login' : 'register'); } }, reg ? 'У меня есть аккаунт' : 'Создать аккаунт'));
    const close = modal(reg ? 'Регистрация' : 'Вход', form);
  }

  // true, если пользователь вошёл; иначе открывает окно входа
  app.needAuth = () => { if (app.user) return true; authModal(); return false; };

  const duration = min => (!min ? 'длительность не указана' : min >= 60 ? `${Math.floor(min / 60)} ч ${min % 60} мин` : `${min} мин`);

  // Постер по ссылке; если картинка не загрузилась, показываем запасной постер без эмодзи
  const posterImg = (m, props = {}) => el('img', { src: m.poster, alt: `Постер: ${m.title}`, ...props, onerror: e => { if (!e.target.dataset.fb) { e.target.dataset.fb = 1; e.target.src = `/posters/${m.id}.svg`; } } });
  const movieCard = m => el('article', { class: 'box movie' },
    posterImg(m, { loading: 'lazy' }),
    el('h3', {}, m.title),
    el('p', {}, `${m.year} • ${duration(m.duration)}${m.votes ? ` • ★ ${m.rating}` : ''}`),
    el('p', {}, m.genres.map(g => el('span', { class: 'tag' }, GENRES[g]))),
    el('p', { class: 'muted' }, m.description),
    el('a', { class: 'btn', href: `/movies/${m.id}` }, '▶ Смотреть фильм'));

  const grid = (list, empty = 'Ничего не найдено.') => el('div', { class: 'movies' }, list.length ? list.map(movieCard) : el('p', {}, empty));

  const random = list => list[Math.floor(Math.random() * list.length)];

  Object.assign(app, { $, el, api, store, toast, run, modal, authModal, duration, movieCard, posterImg, grid, random });

  // Шапка: меню-бургер, кнопка входа
  const burger = $('#burger'), drop = $('#drop');
  burger.addEventListener('click', () => { drop.hidden = !drop.hidden; burger.setAttribute('aria-expanded', !drop.hidden); });
  app.ready = api('/me').then(({ user, greeting }) => {
    Object.assign(app, { user, greeting });
    const btn = $('#userBtn');
    btn.textContent = user ? '🚪' : '🔑';
    btn.title = user ? `Выйти (${user.login})` : 'Войти';
    btn.setAttribute('aria-label', btn.title);
    btn.addEventListener('click', run(async () => {
      if (!app.user) return authModal();
      await api('/logout', 'POST');
      location.reload();
    }));
  });

  // Запуск страницы: дождаться пользователя и показать ошибку, если сервер недоступен
  app.page = render => app.ready.then(() => render($('#main'))).catch(e => $('#main').append(el('p', { class: 'err' }, e.message)));
  return app;
})();
