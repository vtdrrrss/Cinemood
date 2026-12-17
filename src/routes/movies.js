// Каталог фильмов (CRUD), оценки и личные списки
const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const { Movie, Rating, Mark, User } = require('../db');
const { wrap, fail, requireUser, requireAdmin, text } = require('../util');
const poster = require('../posters');

// Свои видеофайлы лежат в public/videos
const VIDEO_DIR = path.join(__dirname, '..', '..', 'public', 'videos');
const videoFiles = () => (fs.existsSync(VIDEO_DIR) ? fs.readdirSync(VIDEO_DIR).filter(f => /\.(mp4|webm)$/i.test(f)) : []);

const GENRES = ['comedy', 'drama', 'scifi', 'adventure', 'cartoon', 'thriller'];

function toJSON(m) {
  const stars = (m.ratings || []).map(r => r.stars);
  const { ratings, createdAt, updatedAt, ...d } = m.get({ plain: true });
  return {
    ...d,
    genres: d.genres.split(','),
    tags: d.tags ? d.tags.split(',') : [],
    poster: d.poster || `/posters/${d.id}.svg`,
    rating: stars.length ? +(stars.reduce((a, b) => a + b, 0) / stars.length).toFixed(1) : 0,
    votes: stars.length
  };
}

// Проверка данных фильма из формы администратора
// ID файла из ссылки Google Drive: .../file/d/ID/view, ...?id=ID или просто ID
const driveId = s => {
  const v = String(s || '').trim();
  const m = v.match(/\/d\/([\w-]{10,})/) || v.match(/[?&]id=([\w-]{10,})/) || v.match(/^([\w-]{20,})$/);
  return m ? m[1] : null;
};

function read(body, isNew) {
  const year = Number(body.year), duration = Number(body.duration);
  if (!Number.isInteger(year) || year < 1888 || year > 2100) throw fail(400, 'Год: число от 1888 до 2100.');
  if (body.duration !== '' && body.duration != null && (!Number.isInteger(duration) || duration < 1 || duration > 600)) throw fail(400, 'Длительность: от 1 до 600 минут (можно оставить пустой).');
  const genres = [].concat(body.genres || []).filter(g => GENRES.includes(g));
  if (!genres.length) throw fail(400, 'Выберите хотя бы один жанр.');
  const source = ['youtube', 'file', 'gdrive'].includes(body.source) ? body.source : 'archive';
  let videoId;
  if (source === 'gdrive') {
    videoId = driveId(body.driveUrl || body.videoId);
    if (!videoId) throw fail(400, 'Вставьте ссылку на файл Google Drive (https://drive.google.com/file/d/.../view).');
  } else videoId = text(body.videoId, 'ID видео или имя файла', 2, 200);
  if (source === 'gdrive') { /* проверено выше */ } else if (source === 'file') {
    // Принимаем только имя файла, который действительно есть в папке
    if (!videoFiles().includes(videoId)) throw fail(400, 'Такого файла нет в папке public/videos (нужен .mp4 или .webm).');
  } else if (!(source === 'youtube' ? /^[\w-]{11}$/ : /^[\w.-]+$/).test(videoId)) throw fail(400, 'Неверный ID видео: укажите только идентификатор, без ссылки.');
  const posterUrl = String(body.poster || '').trim();
  if (isNew && !posterUrl) throw fail(400, 'Добавьте ссылку на постер (https://...).');
  if (posterUrl && !/^(https:\/\/|\/posters\/)/.test(posterUrl)) throw fail(400, 'Постер: ссылка должна начинаться с https://');
  return {
    title: text(body.title, 'Название', 1, 100), original: String(body.original || '').trim().slice(0, 100),
    year, duration: body.duration === '' || body.duration == null ? 0 : duration, genres: genres.join(','), source, videoId,
    description: text(body.description, 'Описание', 10, 600),
    language: String(body.language || '').trim().slice(0, 60) || 'Не указан',
    tags: String(body.tags || '').replace(/\s/g, '').slice(0, 100),
    poster: posterUrl.startsWith('/posters/') ? null : posterUrl || null
  };
}

const find = async id => {
  const m = await Movie.findByPk(id, { include: Rating });
  if (!m) throw fail(404, 'Фильм не найден.');
  return m;
};

router.get('/videos', requireAdmin, (req, res) => res.json(videoFiles()));

router.get('/movies', wrap(async (req, res) =>
  res.json((await Movie.findAll({ include: Rating, order: [['id', 'ASC']] })).map(toJSON))));

router.get('/movies/:id', wrap(async (req, res) => {
  const movie = await find(req.params.id);
  const reviews = await Rating.findAll({ where: { movieId: movie.id }, include: { model: User, attributes: ['login'] }, order: [['updatedAt', 'DESC']] });
  const mine = req.user && reviews.find(r => r.userId === req.user.id);
  const mark = req.user && await Mark.findOne({ where: { userId: req.user.id, movieId: movie.id } });
  res.json({
    ...toJSON(movie),
    reviews: reviews.filter(r => r.review).map(r => ({ login: r.user.login, stars: r.stars, review: r.review })),
    myStars: mine ? mine.stars : 0, myReview: mine ? mine.review || '' : '', myMark: mark ? mark.status : null
  });
}));

router.post('/movies', requireAdmin, wrap(async (req, res) => {
  const m = await Movie.create(read(req.body, true));
  res.status(201).json(toJSON(m));
}));
router.put('/movies/:id', requireAdmin, wrap(async (req, res) => {
  const m = await find(req.params.id);
  await m.update(read(req.body));
  res.json(toJSON(m));
}));
router.delete('/movies/:id', requireAdmin, wrap(async (req, res) => {
  await (await find(req.params.id)).destroy();
  res.json({ ok: true });
}));

router.put('/movies/:id/rating', requireUser, wrap(async (req, res) => {
  const movie = await find(req.params.id);
  const stars = Number(req.body.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw fail(400, 'Оценка: от 1 до 5.');
  const review = String(req.body.review || '').trim().slice(0, 500);
  await Rating.upsert({ userId: req.user.id, movieId: movie.id, stars, review }, { conflictFields: ['userId', 'movieId'] });
  res.json({ ok: true });
}));

router.put('/movies/:id/mark', requireUser, wrap(async (req, res) => {
  const movie = await find(req.params.id);
  const where = { userId: req.user.id, movieId: movie.id };
  const { status } = req.body;
  if (status === null) await Mark.destroy({ where });
  else if (['want', 'watched'].includes(status)) await Mark.upsert({ ...where, status }, { conflictFields: ['userId', 'movieId'] });
  else throw fail(400, 'Неизвестный список.');
  res.json({ ok: true });
}));

router.get('/profile', requireUser, wrap(async (req, res) => {
  const marks = await Mark.findAll({ where: { userId: req.user.id }, include: { model: Movie, include: Rating } });
  const ratings = await Rating.findAll({ where: { userId: req.user.id }, include: Movie });
  res.json({
    want: marks.filter(m => m.status === 'want').map(m => toJSON(m.movie)),
    watched: marks.filter(m => m.status === 'watched').map(m => toJSON(m.movie)),
    ratings: ratings.map(r => ({ movieId: r.movieId, title: r.movie.title, stars: r.stars }))
  });
}));

const posterRoute = wrap(async (req, res) => {
  const m = await find(parseInt(req.params.file, 10));
  res.type('svg').send(poster(m));
});

module.exports = { router, posterRoute };
