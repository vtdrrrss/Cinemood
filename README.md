# CineMood

Сайт для подбора и просмотра фильмов. HTML, CSS, JavaScript + Node.js, Express, Sequelize (ORM), SQLite.

База `data/cinemood.sqlite` и 14 фильмов создаются автоматически при первом запуске.
**Первый зарегистрированный пользователь становится администратором** (раздел /admin).
Открывать `index.html` двойным кликом не нужно: сайт работает только через сервер.
Другой порт: в PowerShell `$env:PORT=4000; npm start`. Сбросить данные: удалить папку `data`.

## Структура
    server.js            сервер Express, страницы, /time
    src/db.js            модели ORM (User, Message, Movie, Rating, Mark, Room, Vote)
    src/seed.js          начальный каталог фильмов
    src/layout.js        общий каркас внутренних страниц
    src/posters.js       постеры (SVG) в палитре сайта
    src/routes/          API: auth, movies, community
    public/style.css     ваш стиль, без изменений
    public/css/app.css   только новые элементы, на тех же переменных
    public/js/           общие скрипты и по файлу на страницу

## Где что из практических работ
| Задание | Где на сайте |
|---|---|
| Таймер обратного отсчёта | Кинотеатр |
| Случайные цитаты | Блог |
| Модальное окно | Вход и регистрация |
| Калькулятор (как ИМТ: ввод, формула, if/else) | Погода и киновечер → калькулятор |
| Аккордеон FAQ | О проекте |
| Звёздная оценка | Страница фильма → Оценки |
| Угадай число | Тест → «Угадай год» |
| Валидация формы | Регистрация |
| Конвертер валют | Вместе → бюджет вечера |
| Доска стикеров | Профиль → дневник настроения |
| Счётчик | Вместе → «Сколько нас» |
| Случайный HEX-цвет | Тест → цвет карточки результата (фон сайта не меняется) |
| Бургер-меню | Мобильная шапка |
| Список задач + localStorage | Вместе → список покупок |
| Живой поиск | Кинотеатр |
| Слайдер | Кинотеатр → «Рекомендуем» |
| Вкладки | Страница фильма |
| Погода (fetch, async/await) | Погода и киновечер. Взят Open-Meteo вместо OpenWeatherMap: ему не нужен ключ |
| Тест-опросник | Тест «Какой ты зритель?» |
| Express: время сервера, автообновление | /time |
| Приветствие с сервера | Профиль |
| Доска объявлений: свои сообщения | Вместе |
| Пользователи, ORM, hasMany / belongsTo | src/db.js, src/routes/auth.js |

## Видео
Плеер Internet Archive: пуск/пауза, перемотка, громкость, полный экран. Нужен интернет.
Фильмы отмечены на archive.org как общественное достояние или Creative Commons; правовой статус
в разных странах может отличаться. «Большой Бак», «Синтел» и «Путешествие на Луну» - короткометражки.

| Фильм | Страница источника |
|---|---|
| Его девушка Пятница (1940) | https://archive.org/details/his_girl_friday |
| Генерал (1926) | https://archive.org/details/The_General_Buster_Keaton |
| Познакомьтесь с Джоном Доу (1941) | https://archive.org/details/meet_john_doe |
| Серенада за пенни (1941) | https://archive.org/details/penny_serenade |
| Звезда родилась (1937) | https://archive.org/details/AStarIsBorn |
| Последний человек на Земле (1964) | https://archive.org/details/lastmanonearth-1964 |
| Путешествие на Луну (1902) | https://archive.org/details/ATripToTheMoon20Fps |
| Затерянный мир (1925) | https://archive.org/details/lost_world_ACM |
| Знак Зорро (1920) | https://archive.org/details/markofzorro-1920 |
| Путешествия Гулливера (1939) | https://archive.org/details/gullivers_travels1939 |
| Большой Бак (2008) | https://archive.org/details/BigBuckBunny_124 |
| Синтел (2010) | https://archive.org/details/Sintel |
| Мёртв по прибытии (1949) | https://archive.org/details/doa_ipod |
| Ночь живых мертвецов (1968) | https://archive.org/details/night-of-the-living-dead-1968_202312 |

