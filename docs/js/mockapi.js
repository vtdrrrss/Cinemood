window.CM_SEED = [{"title":"Его девушка Пятница","original":"His Girl Friday","year":1940,"duration":92,"genres":"comedy,drama","videoId":"his_girl_friday","language":"Английский","tags":"rain,english","description":"Редактор газеты всеми способами пытается не отпустить бывшую жену и лучшего репортёра, подбрасывая ей сенсацию.","source":"archive","poster":null},{"title":"Генерал","original":"The General","year":1926,"duration":79,"genres":"comedy,adventure","videoId":"The_General_Buster_Keaton","language":"Немой, титры на английском","tags":"family","description":"Машинист в исполнении Бастера Китона в одиночку гонится за угнанным паровозом по вражеской территории.","source":"archive","poster":null},{"title":"Познакомьтесь с Джоном Доу","original":"Meet John Doe","year":1941,"duration":123,"genres":"drama,comedy","videoId":"meet_john_doe","language":"Английский","tags":"english","description":"Выдуманное газетное письмо превращает безработного бейсболиста в голос целой страны.","source":"archive","poster":null},{"title":"Серенада за пенни","original":"Penny Serenade","year":1941,"duration":119,"genres":"drama","videoId":"penny_serenade","language":"Английский","tags":"rain,english","description":"Супруги вспоминают свою жизнь под старые пластинки: встречу, надежды и испытания.","source":"archive","poster":null},{"title":"Звезда родилась","original":"A Star Is Born","year":1937,"duration":111,"genres":"drama","videoId":"AStarIsBorn","language":"Английский","tags":"rain,english","description":"Девушка из провинции становится звездой Голливуда, пока карьера любимого человека рушится.","source":"archive","poster":null},{"title":"Последний человек на Земле","original":"The Last Man on Earth","year":1964,"duration":86,"genres":"scifi,thriller","videoId":"lastmanonearth-1964","language":"Английский","tags":"english","description":"После эпидемии учёный остаётся один и каждую ночь обороняет свой дом от заражённых.","source":"archive","poster":null},{"title":"Путешествие на Луну","original":"Le Voyage dans la Lune","year":1902,"duration":11,"genres":"scifi,adventure","videoId":"ATripToTheMoon20Fps","language":"Немой","tags":"family,short","description":"Короткометражка Жоржа Мельеса: астрономы летят на Луну в пушечном снаряде.","source":"archive","poster":null},{"title":"Затерянный мир","original":"The Lost World","year":1925,"duration":68,"genres":"adventure,scifi","videoId":"lost_world_ACM","language":"Немой, титры на английском","tags":"family","description":"Экспедиция по роману Конан Дойла находит плато, где до сих пор живут динозавры.","source":"archive","poster":null},{"title":"Знак Зорро","original":"The Mark of Zorro","year":1920,"duration":107,"genres":"adventure","videoId":"markofzorro-1920","language":"Немой, титры на английском","tags":"family","description":"Тихоня дон Диего по ночам надевает маску и защищает жителей Калифорнии от тирании.","source":"archive","poster":null},{"title":"Путешествия Гулливера","original":"Gulliver's Travels","year":1939,"duration":73,"genres":"cartoon,adventure","videoId":"gullivers_travels1939","language":"Английский","tags":"family,english,rain","description":"Полнометражный мультфильм братьев Флейшер о великане в стране лилипутов.","source":"archive","poster":null},{"title":"Большой Бак","original":"Big Buck Bunny","year":2008,"duration":10,"genres":"cartoon,comedy","videoId":"BigBuckBunny_124","language":"Без слов","tags":"family,short","description":"Короткометражка Blender: добродушный кролик придумывает смешную месть лесным хулиганам.","source":"archive","poster":null},{"title":"Синтел","original":"Sintel","year":2010,"duration":15,"genres":"cartoon,adventure,drama","videoId":"Sintel","language":"Английский","tags":"short,english","description":"Короткометражка Blender: девушка отправляется в долгий путь на поиски своего друга-дракончика.","source":"archive","poster":null},{"title":"Мёртв по прибытии","original":"D.O.A.","year":1949,"duration":83,"genres":"thriller","videoId":"doa_ipod","language":"Английский","tags":"english","description":"Отравленному бухгалтеру остались считанные часы, чтобы найти собственного убийцу.","source":"archive","poster":null},{"title":"Ночь живых мертвецов","original":"Night of the Living Dead","year":1968,"duration":96,"genres":"thriller","videoId":"night-of-the-living-dead-1968_202312","language":"Английский","tags":"english","description":"Люди запираются в фермерском доме, спасаясь от оживших мертвецов. Фильм ужасов, 16+.","source":"archive","poster":null}];
// Статическая версия: «сервер» работает прямо в браузере, данные хранятся в localStorage.
// Те же маршруты и правила проверки, что и в Express-версии (src/routes/*).
const MockApi = (() => {
  const KEY = 'cinemood_static_db';
  const GENRES = ['comedy', 'drama', 'scifi', 'adventure', 'cartoon', 'thriller'];
  const err = (status, message) => Object.assign(new Error(message), { status });

  // --- Хранилище ---
  let mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY)); } catch { mem = null; }
    if (!mem || !mem.movies) {
      mem = { users: [], messages: [], movies: window.CM_SEED.map((m, i) => ({ id: i + 1, ...m })), ratings: [], marks: [], rooms: [], votes: [], session: null, next: { user: 1, message: 1, movie: window.CM_SEED.length + 1 } };
      save();
    }
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* память недоступна */ } }

  // --- Постеры (SVG в палитре сайта) ---
  const palette = ['#FF9ECF', '#9EC5FF', '#8CF2C8', '#FFB36B', '#FFE45E', '#C8B3FF'];
  const icons = { comedy: '😄', drama: '🎭', scifi: '🚀', adventure: '🧭', cartoon: '🎨', thriller: '🔪' };
  const esc = s => String(s).replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`);
  function wrapText(text, max) {
    const lines = [''];
    for (const w of text.split(/\s+/)) {
      const last = lines[lines.length - 1];
      if (last && (last + ' ' + w).length > max) lines.push(w); else lines[lines.length - 1] = (last + ' ' + w).trim();
    }
    return lines.slice(0, 4);
  }
  function poster(m) {
    const bg = palette[m.id % palette.length], accent = palette[(m.id + 3) % palette.length];
    const title = wrapText(m.title, 12);
    const size = Math.min(34, Math.floor(440 / Math.max(...title.map(l => l.length), 10)));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450"><rect width="300" height="450" fill="${bg}"/><circle cx="150" cy="145" r="92" fill="${accent}" stroke="#111" stroke-width="5"/><text x="150" y="178" font-size="92" text-anchor="middle">${icons[m.genres.split(',')[0]] || '🎬'}</text><rect x="18" y="262" width="264" height="168" rx="16" fill="#111"/><g font-family="Unbounded,Arial Black,Arial,sans-serif" font-weight="800" fill="#D7FF3F" text-anchor="middle">${title.map((l, i) => `<text x="150" y="${303 + i * (size + 6)}" font-size="${size}">${esc(l)}</text>`).join('')}<text x="150" y="418" font-size="16" fill="#fff">${m.year}</text></g></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // --- Помощники ---
  const text = (value, name, min, max) => {
    const s = typeof value === 'string' ? value.trim() : '';
    if (s.length < min || s.length > max) throw err(400, `${name}: от ${min} до ${max} символов.`);
    return s;
  };
  async function hash(login, password) {
    const data = new TextEncoder().encode('cinemood:' + login + ':' + password);
    if (window.crypto?.subtle) return [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map(b => b.toString(16).padStart(2, '0')).join('');
    return btoa(unescape(encodeURIComponent(login + password)));
  }
  const user = db => db.users.find(u => u.id === db.session) || null;
  const pub = u => u && { id: u.id, login: u.login, isAdmin: u.isAdmin };
  const needUser = db => { const u = user(db); if (!u) throw err(401, 'Сначала войдите или зарегистрируйтесь.'); return u; };
  const needAdmin = db => { const u = user(db); if (!u || !u.isAdmin) throw err(403, 'Доступно только администратору.'); return u; };

  // Свои афиши: вставьте ссылку между кавычками. Пусто = картинка с archive.org
  const POSTERS = {
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQc36Xg40htuvTidoF_QnyKz0kzsS7YMp8F0IuX5mAbHw&s=10': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQz_DAdbGlOVFNeveh2FtpmSTsXiMvU81fMWjGgmcWkPQ&s=10': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTG2ROj5c3wf7AHVQEFH1bGvJ-YDCbJ6VxIjG9vhlbAEJCZZWGJmBtDqO4&s=10': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ470Vc1fAkRC24bMrOWhVdfi02x6qgw5LXrsJvGxOfS8koY7ncnBRV4zrw&s=10': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaG0xMQVXDi_WF0fMlC2rxyl2K4mfzyvOekpH1GrqKnGMJk9aR1ErhtiQ&s=10': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYSvIIimNp4--9zAajP8ZS1vM9FBS8ef1m0lu6uuDX8w&s=10': '',
    'https://i.pinimg.com/originals/e7/a6/a0/e7a6a00c3b80701ec3b090c7edc09aa5.jpg': '',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/The_Lost_World_%281925%29_-_film_poster.jpg/960px-The_Lost_World_%281925%29_-_film_poster.jpg?utm_source=ru.wikipedia.org&utm_campaign=index&utm_content=thumbnail': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTc7gU5hGGls8sk47qswdK3cf_gbIhvy0CqOHNaUl4ZWzk4trm2SJ0Ep_g&s=10': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKGoO0XHq_omC8D2VQJ1U-kz7p6xWnA3sLNeEl10HZVg&s=10': '',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/250px-Big_buck_bunny_poster_big.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail': '',
    'https://upload.wikimedia.org/wikipedia/commons/8/8f/Sintel_poster.jpg?utm_source=ru.wikipedia.org&utm_campaign=index&utm_content=original': '',
    'https://avatars.mds.yandex.net/get-kinopoisk-image/1900788/f0cb62b0-6d5b-4e10-a856-6802dc452dca/576x': '',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ4n-MpWdR_DsDuLL6PacXMcg6OfUc5HyffUeLHwsEQ7KTVmYedpivuskk&s=10': '',
  };

  function toJSON(db, m) {
    const stars = db.ratings.filter(r => r.movieId === m.id).map(r => r.stars);
    return { ...m, genres: m.genres.split(','), tags: m.tags ? m.tags.split(',') : [], poster: POSTERS[m.videoId] || m.poster || (m.source === 'archive' ? `https://archive.org/services/img/${m.videoId}` : poster(m)),
      rating: stars.length ? +(stars.reduce((a, b) => a + b, 0) / stars.length).toFixed(1) : 0, votes: stars.length };
  }
  function findMovie(db, id) { const m = db.movies.find(x => x.id === Number(id)); if (!m) throw err(404, 'Фильм не найден.'); return m; }

  function readMovie(body) {
    const year = Number(body.year), duration = Number(body.duration);
    if (!Number.isInteger(year) || year < 1888 || year > 2100) throw err(400, 'Год: число от 1888 до 2100.');
    if (!Number.isInteger(duration) || duration < 1 || duration > 600) throw err(400, 'Длительность: от 1 до 600 минут.');
    const genres = [].concat(body.genres || []).filter(g => GENRES.includes(g));
    if (!genres.length) throw err(400, 'Выберите хотя бы один жанр.');
    const source = body.source === 'youtube' ? 'youtube' : body.source === 'file' ? 'file' : 'archive';
    if (source === 'file') throw err(400, 'В версии для GitHub Pages свои файлы недоступны: выберите Internet Archive или YouTube.');
    const videoId = text(body.videoId, 'ID видео', 2, 200);
    if (!(source === 'youtube' ? /^[\w-]{11}$/ : /^[\w.-]+$/).test(videoId)) throw err(400, 'Неверный ID видео: укажите только идентификатор, без ссылки.');
    const posterUrl = String(body.poster || '').trim();
    if (posterUrl && !/^https:\/\//.test(posterUrl)) throw err(400, 'Постер: ссылка должна начинаться с https://');
    return { title: text(body.title, 'Название', 1, 100), original: String(body.original || '').trim().slice(0, 100), year, duration, genres: genres.join(','), source, videoId,
      description: text(body.description, 'Описание', 10, 600), language: text(body.language, 'Язык', 2, 60), tags: String(body.tags || '').replace(/\s/g, '').slice(0, 100), poster: posterUrl || null };
  }

  const loginOf = (db, id) => (db.users.find(u => u.id === id) || {}).login || '?';
  const code = () => [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(16).padStart(2, '0')).join('');

  // --- Маршруты ---
  async function route(path, method, body = {}) {
    const db = load();
    let m;
    if (path === '/me') { const u = user(db); return { user: pub(u), greeting: u ? `Привет, ${u.login}! Приятного просмотра.` : null }; }
    if (path === '/register' && method === 'POST') {
      const login = text(body.login, 'Логин', 3, 20), email = text(body.email, 'Email', 5, 80);
      const password = typeof body.password === 'string' ? body.password : '';
      if (!/^[\p{L}\d_]+$/u.test(login)) throw err(400, 'Логин: только буквы, цифры и _.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw err(400, 'Введите корректный email.');
      if (password.length < 6 || password.length > 72) throw err(400, 'Пароль: от 6 до 72 символов.');
      if (db.users.some(u => u.login === login)) throw err(409, 'Такой логин уже занят.');
      const u = { id: db.next.user++, login, email, password: await hash(login, password), isAdmin: db.users.length === 0 };
      db.users.push(u); db.session = u.id; save();
      return { user: pub(u) };
    }
    if (path === '/login' && method === 'POST') {
      const login = String(body.login || '').trim();
      const u = db.users.find(x => x.login === login);
      if (!u || u.password !== await hash(login, String(body.password || ''))) throw err(401, 'Неверный логин или пароль.');
      db.session = u.id; save();
      return { user: pub(u) };
    }
    if (path === '/logout') { db.session = null; save(); return { ok: true }; }
    if (path === '/videos') { needAdmin(db); return []; }

    if (path === '/movies' && method === 'GET') return db.movies.map(x => toJSON(db, x));
    if (path === '/movies' && method === 'POST') { needAdmin(db); const x = { id: db.next.movie++, ...readMovie(body) }; db.movies.push(x); save(); return toJSON(db, x); }
    if ((m = path.match(/^\/movies\/(\d+)$/))) {
      const x = findMovie(db, m[1]);
      if (method === 'GET') {
        const u = user(db);
        const reviews = db.ratings.filter(r => r.movieId === x.id).sort((a, b) => b.at - a.at);
        const mine = u && reviews.find(r => r.userId === u.id);
        const mark = u && db.marks.find(k => k.userId === u.id && k.movieId === x.id);
        return { ...toJSON(db, x), reviews: reviews.filter(r => r.review).map(r => ({ login: loginOf(db, r.userId), stars: r.stars, review: r.review })),
          myStars: mine ? mine.stars : 0, myReview: mine ? mine.review || '' : '', myMark: mark ? mark.status : null };
      }
      needAdmin(db);
      if (method === 'PUT') { Object.assign(x, readMovie(body)); save(); return toJSON(db, x); }
      if (method === 'DELETE') {
        db.movies = db.movies.filter(k => k.id !== x.id); db.ratings = db.ratings.filter(k => k.movieId !== x.id); db.marks = db.marks.filter(k => k.movieId !== x.id);
        save(); return { ok: true };
      }
    }
    if ((m = path.match(/^\/movies\/(\d+)\/rating$/)) && method === 'PUT') {
      const u = needUser(db), x = findMovie(db, m[1]), stars = Number(body.stars);
      if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw err(400, 'Оценка: от 1 до 5.');
      const review = String(body.review || '').trim().slice(0, 500);
      db.ratings = db.ratings.filter(r => !(r.userId === u.id && r.movieId === x.id));
      db.ratings.push({ userId: u.id, movieId: x.id, stars, review, at: Date.now() }); save();
      return { ok: true };
    }
    if ((m = path.match(/^\/movies\/(\d+)\/mark$/)) && method === 'PUT') {
      const u = needUser(db), x = findMovie(db, m[1]);
      db.marks = db.marks.filter(k => !(k.userId === u.id && k.movieId === x.id));
      if (body.status === null) { /* убрали из списка */ }
      else if (['want', 'watched'].includes(body.status)) db.marks.push({ userId: u.id, movieId: x.id, status: body.status });
      else throw err(400, 'Неизвестный список.');
      save(); return { ok: true };
    }
    if (path === '/profile') {
      const u = needUser(db);
      const list = s => db.marks.filter(k => k.userId === u.id && k.status === s).map(k => db.movies.find(x => x.id === k.movieId)).filter(Boolean).map(x => toJSON(db, x));
      return { want: list('want'), watched: list('watched'),
        ratings: db.ratings.filter(r => r.userId === u.id).map(r => ({ movieId: r.movieId, title: (db.movies.find(x => x.id === r.movieId) || {}).title, stars: r.stars })) };
    }

    if (path === '/messages' && method === 'GET') {
      const u = user(db);
      return db.messages.slice().reverse().slice(0, 100).map(x => ({ id: x.id, text: x.text, login: loginOf(db, x.userId), date: x.date, mine: !!u && u.id === x.userId }));
    }
    if (path === '/messages' && method === 'POST') { const u = needUser(db); const x = { id: db.next.message++, text: text(body.text, 'Сообщение', 1, 500), userId: u.id, date: new Date().toISOString() }; db.messages.push(x); save(); return { id: x.id }; }
    if ((m = path.match(/^\/messages\/(\d+)$/))) {
      const u = needUser(db), x = db.messages.find(k => k.id === Number(m[1]));
      if (!x) throw err(404, 'Сообщение не найдено.');
      if (x.userId !== u.id) throw err(403, 'Это чужое сообщение.');
      if (method === 'PUT') { x.text = text(body.text, 'Сообщение', 1, 500); save(); return { ok: true }; }
      if (method === 'DELETE') { db.messages = db.messages.filter(k => k !== x); save(); return { ok: true }; }
    }

    if (path === '/rooms' && method === 'POST') {
      const ids = [...new Set([].concat(body.movieIds || []).map(Number).filter(Number.isInteger))];
      if (ids.length < 2 || ids.length > 6) throw err(400, 'Выберите от 2 до 6 фильмов.');
      if (!ids.every(i => db.movies.some(x => x.id === i))) throw err(400, 'Некоторые фильмы не найдены.');
      const room = { code: code(), title: text(body.title, 'Название вечера', 1, 60), movieIds: ids }; db.rooms.push(room); save();
      return { code: room.code };
    }
    if ((m = path.match(/^\/rooms\/([^/]+)(\/vote)?$/))) {
      const room = db.rooms.find(r => r.code === decodeURIComponent(m[1]));
      if (!room) throw err(404, 'Голосование не найдено.');
      if (!m[2]) return { code: room.code, title: room.title, movies: room.movieIds.map(i => db.movies.find(x => x.id === i)).filter(Boolean).map(x => ({ id: x.id, title: x.title })),
        votes: db.votes.filter(v => v.code === room.code).map(v => ({ name: v.name, mood: v.mood, movieId: v.movieId })) };
      if (method === 'POST') {
        const movieId = Number(body.movieId);
        if (!room.movieIds.includes(movieId)) throw err(400, 'Выберите фильм из списка.');
        const name = text(body.name, 'Ваше имя', 1, 30);
        db.votes = db.votes.filter(v => !(v.code === room.code && v.name === name));
        db.votes.push({ code: room.code, name, mood: String(body.mood || '').slice(0, 30), movieId }); save();
        return { ok: true };
      }
    }
    throw err(404, 'Не найдено.');
  }

  return { handle: async (url, method = 'GET', body) => { const r = await route(url.split('?')[0], method, body); return JSON.parse(JSON.stringify(r)); } };
})();
