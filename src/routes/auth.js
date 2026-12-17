// Регистрация, вход, выход
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { User } = require('../db');
const { wrap, fail, text } = require('../util');

const pub = u => u && { id: u.id, login: u.login, isAdmin: u.isAdmin };

// Новый идентификатор сессии после входа (защита от фиксации сессии)
const signIn = (req, user) => new Promise((ok, no) =>
  req.session.regenerate(err => { if (err) return no(err); req.session.userId = user.id; ok(); }));

router.get('/me', (req, res) => res.json({
  user: pub(req.user) || null,
  greeting: req.user ? `Привет, ${req.user.login}! Приятного просмотра.` : null
}));

router.post('/register', wrap(async (req, res) => {
  const login = text(req.body.login, 'Логин', 3, 20);
  const email = text(req.body.email, 'Email', 5, 80);
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!/^[\p{L}\d_]+$/u.test(login)) throw fail(400, 'Логин: только буквы, цифры и _.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail(400, 'Введите корректный email.');
  if (password.length < 6 || password.length > 72) throw fail(400, 'Пароль: от 6 до 72 символов.');
  if (await User.findOne({ where: { login } })) throw fail(409, 'Такой логин уже занят.');
  // Первый зарегистрированный пользователь становится администратором каталога
  const user = await User.create({ login, email, password: await bcrypt.hash(password, 10), isAdmin: (await User.count()) === 0 });
  await signIn(req, user);
  res.status(201).json({ user: pub(user) });
}));

router.post('/login', wrap(async (req, res) => {
  const user = await User.findOne({ where: { login: String(req.body.login || '').trim() } });
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) throw fail(401, 'Неверный логин или пароль.');
  await signIn(req, user);
  res.json({ user: pub(user) });
}));

router.post('/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

module.exports = router;
