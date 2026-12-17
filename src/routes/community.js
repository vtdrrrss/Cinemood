// Доска объявлений (практическая №9) и голосование «Кино в компании»
const router = require('express').Router();
const crypto = require('crypto');
const { Message, User, Room, Vote, Movie } = require('../db');
const { wrap, fail, requireUser, text } = require('../util');

router.get('/messages', wrap(async (req, res) => {
  const list = await Message.findAll({ include: { model: User, attributes: ['login'] }, order: [['id', 'DESC']], limit: 100 });
  res.json(list.map(m => ({ id: m.id, text: m.text, login: m.user.login, date: m.createdAt, mine: !!req.user && req.user.id === m.userId })));
}));

// Изменять и удалять можно только свои сообщения
async function own(req) {
  const m = await Message.findByPk(req.params.id);
  if (!m) throw fail(404, 'Сообщение не найдено.');
  if (m.userId !== req.user.id) throw fail(403, 'Это чужое сообщение.');
  return m;
}
router.post('/messages', requireUser, wrap(async (req, res) => {
  const m = await Message.create({ text: text(req.body.text, 'Сообщение', 1, 500), userId: req.user.id });
  res.status(201).json({ id: m.id });
}));
router.put('/messages/:id', requireUser, wrap(async (req, res) => {
  await (await own(req)).update({ text: text(req.body.text, 'Сообщение', 1, 500) });
  res.json({ ok: true });
}));
router.delete('/messages/:id', requireUser, wrap(async (req, res) => {
  await (await own(req)).destroy();
  res.json({ ok: true });
}));

const findRoom = async code => {
  const room = await Room.findOne({ where: { code }, include: Vote });
  if (!room) throw fail(404, 'Голосование не найдено.');
  return room;
};
router.post('/rooms', wrap(async (req, res) => {
  const ids = [...new Set([].concat(req.body.movieIds || []).map(Number).filter(Number.isInteger))];
  if (ids.length < 2 || ids.length > 6) throw fail(400, 'Выберите от 2 до 6 фильмов.');
  if (await Movie.count({ where: { id: ids } }) !== ids.length) throw fail(400, 'Некоторые фильмы не найдены.');
  const room = await Room.create({ code: crypto.randomBytes(5).toString('hex'), title: text(req.body.title, 'Название вечера', 1, 60), movieIds: ids.join(',') });
  res.status(201).json({ code: room.code });
}));
router.get('/rooms/:code', wrap(async (req, res) => {
  const room = await findRoom(req.params.code);
  const movies = await Movie.findAll({ where: { id: room.movieIds.split(',') }, attributes: ['id', 'title'] });
  res.json({ code: room.code, title: room.title, movies, votes: room.votes.map(v => ({ name: v.name, mood: v.mood, movieId: v.movieId })) });
}));
router.post('/rooms/:code/vote', wrap(async (req, res) => {
  const room = await findRoom(req.params.code);
  const movieId = Number(req.body.movieId);
  if (!room.movieIds.split(',').map(Number).includes(movieId)) throw fail(400, 'Выберите фильм из списка.');
  await Vote.upsert({ roomId: room.id, name: text(req.body.name, 'Ваше имя', 1, 30), mood: String(req.body.mood || '').slice(0, 30), movieId },
    { conflictFields: ['roomId', 'name'] });
  res.json({ ok: true });
}));

module.exports = router;
