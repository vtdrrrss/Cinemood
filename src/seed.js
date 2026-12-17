// Начальный каталог. Все видео - с Internet Archive (общественное достояние или Creative Commons).
const { Movie } = require('./db');

// [название, оригинал, год, минуты, жанры, идентификатор archive.org, язык, подборки, описание]
const films = [
  ['Его девушка Пятница', 'His Girl Friday', 1940, 92, 'comedy,drama', 'his_girl_friday', 'Английский', 'rain,english',
    'Редактор газеты всеми способами пытается не отпустить бывшую жену и лучшего репортёра, подбрасывая ей сенсацию.'],
  ['Генерал', 'The General', 1926, 79, 'comedy,adventure', 'The_General_Buster_Keaton', 'Немой, титры на английском', 'family',
    'Машинист в исполнении Бастера Китона в одиночку гонится за угнанным паровозом по вражеской территории.'],
  ['Познакомьтесь с Джоном Доу', 'Meet John Doe', 1941, 123, 'drama,comedy', 'meet_john_doe', 'Английский', 'english',
    'Выдуманное газетное письмо превращает безработного бейсболиста в голос целой страны.'],
  ['Серенада за пенни', 'Penny Serenade', 1941, 119, 'drama', 'penny_serenade', 'Английский', 'rain,english',
    'Супруги вспоминают свою жизнь под старые пластинки: встречу, надежды и испытания.'],
  ['Звезда родилась', 'A Star Is Born', 1937, 111, 'drama', 'AStarIsBorn', 'Английский', 'rain,english',
    'Девушка из провинции становится звездой Голливуда, пока карьера любимого человека рушится.'],
  ['Последний человек на Земле', 'The Last Man on Earth', 1964, 86, 'scifi,thriller', 'lastmanonearth-1964', 'Английский', 'english',
    'После эпидемии учёный остаётся один и каждую ночь обороняет свой дом от заражённых.'],
  ['Путешествие на Луну', 'Le Voyage dans la Lune', 1902, 11, 'scifi,adventure', 'ATripToTheMoon20Fps', 'Немой', 'family,short',
    'Короткометражка Жоржа Мельеса: астрономы летят на Луну в пушечном снаряде.'],
  ['Затерянный мир', 'The Lost World', 1925, 68, 'adventure,scifi', 'lost_world_ACM', 'Немой, титры на английском', 'family',
    'Экспедиция по роману Конан Дойла находит плато, где до сих пор живут динозавры.'],
  ['Знак Зорро', 'The Mark of Zorro', 1920, 107, 'adventure', 'markofzorro-1920', 'Немой, титры на английском', 'family',
    'Тихоня дон Диего по ночам надевает маску и защищает жителей Калифорнии от тирании.'],
  ['Путешествия Гулливера', "Gulliver's Travels", 1939, 73, 'cartoon,adventure', 'gullivers_travels1939', 'Английский', 'family,english,rain',
    'Полнометражный мультфильм братьев Флейшер о великане в стране лилипутов.'],
  ['Большой Бак', 'Big Buck Bunny', 2008, 10, 'cartoon,comedy', 'BigBuckBunny_124', 'Без слов', 'family,short',
    'Короткометражка Blender: добродушный кролик придумывает смешную месть лесным хулиганам.'],
  ['Синтел', 'Sintel', 2010, 15, 'cartoon,adventure,drama', 'Sintel', 'Английский', 'short,english',
    'Короткометражка Blender: девушка отправляется в долгий путь на поиски своего друга-дракончика.'],
  ['Мёртв по прибытии', 'D.O.A.', 1949, 83, 'thriller', 'doa_ipod', 'Английский', 'english',
    'Отравленному бухгалтеру остались считанные часы, чтобы найти собственного убийцу.'],
  ['Ночь живых мертвецов', 'Night of the Living Dead', 1968, 96, 'thriller', 'night-of-the-living-dead-1968_202312', 'Английский', 'english',
    'Люди запираются в фермерском доме, спасаясь от оживших мертвецов. Фильм ужасов, 16+.']
];

// Постер: официальная картинка страницы фильма на archive.org (у каждого фильма свой адрес)
const posterUrl = id => `https://archive.org/services/img/${id}`;

module.exports = async function seed() {
  if (!(await Movie.count())) {
    await Movie.bulkCreate(films.map(([title, original, year, duration, genres, videoId, language, tags, description]) =>
      ({ title, original, year, duration, genres, videoId, language, tags, description, source: 'archive', poster: posterUrl(videoId) })));
    return;
  }
  // База уже есть: добавляем постеры тем фильмам, у которых их ещё нет (данные не удаляются)
  for (const m of await Movie.findAll()) {
    if (!m.poster && m.source === 'archive') await m.update({ poster: posterUrl(m.videoId) });
  }
};
module.exports.posterUrl = posterUrl;
