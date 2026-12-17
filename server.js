// CineMood: сервер на Express (практическая №9)
const express = require('express');
const session = require('express-session');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { sequelize, dataDir, User } = require('./src/db');
const seed = require('./src/seed');
const layout = require('./src/layout');
const { router: movies, posterRoute } = require('./src/routes/movies');
const { wrap } = require('./src/util');

// Секрет сессий создаётся один раз и хранится локально
function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const file = path.join(dataDir, '.secret');
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  return fs.readFileSync(file, 'utf8');
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));
const SqliteStore = require('./src/sessionStore');
app.use(session({ store: new SqliteStore(), secret: secret(), resave: false, rolling: true, saveUninitialized: false, cookie: { sameSite: 'lax', httpOnly: true, maxAge: 7 * 864e5 } }));
app.use(wrap(async (req, res, next) => {
  req.user = req.session.userId ? await User.findByPk(req.session.userId) : null;
  next();
}));

app.use('/api', require('./src/routes/auth'), movies, require('./src/routes/community'));
app.get('/posters/:file', posterRoute);

// Задания №1–2: время сервера, страница перезагружается каждые 5 секунд
app.get('/time', (req, res) => res.send(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Время сервера - CineMood</title><link rel="stylesheet" href="/style.css"><script src="/js/theme.js"></script></head>
<body><div class="wrap"><h2>Время сервера</h2><p>Hello from the CineMood server. The server time is ${new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Bishkek' })} (Бишкек)</p><p><a href="/" style="color:inherit">На главную</a></p></div></body></html>`));

// Страницы по карте сайта
const pages = { '/': ['movies', 'Кинотеатр'], '/mood': ['mood', 'Погода и киновечер'], '/movies': ['movies', 'Кинотеатр'], '/movies/:id': ['movie', 'Просмотр фильма'],
  '/together': ['together', 'Кино в компании'], '/profile': ['profile', 'Мой профиль'],
  '/quiz': ['quiz', 'Тест зрителя'], '/blog': ['blog', 'Блог'], '/about': ['about', 'О проекте'], '/admin': ['admin', 'Управление каталогом'] };
for (const [url, [page, title]] of Object.entries(pages)) app.get(url, (req, res) => res.send(layout(page, title)));

app.use((req, res) => res.status(404).send(layout('notfound', 'Страница не найдена')));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Ошибка сервера.' : err.message });
});

const PORT = process.env.PORT || 3000;
sequelize.sync().then(seed).then(() => app.listen(PORT, () => console.log(`CineMood запущен: http://localhost:${PORT}`)));
