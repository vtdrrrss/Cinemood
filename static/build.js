// Сборка статической версии для GitHub Pages: node static/build.js  →  папка docs/
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), pub = path.join(root, 'public'), out = path.join(root, 'docs');
const layout = require('../src/layout');
fs.rmSync(out, { recursive: true, force: true });
const copy = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from, { withFileTypes: true })) {
  if (f.name === 'videos') continue;
  const a = path.join(from, f.name), b = path.join(to, f.name);
  f.isDirectory() ? copy(a, b) : fs.copyFileSync(a, b); } };
copy(pub, out);

function must(src, a, b, file) { if (!src.includes(a)) throw new Error(`Не найдено в ${file}: ${a}`); return src.split(a).join(b); }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]);

// ссылки в HTML
const html = s => s
  .replace(/(href|src)="\/"/g, '$1="index.html"')
  .replace(/href="\/(mood|movies|together|profile|quiz|blog|about|admin|time)(?=[?"])/g, 'href="$1.html')
  .replace(/(href|src)="\/(css\/|js\/|style\.css)/g, '$1="$2');
// ссылки в JS
const js = s => s
  .replace(/href: `\/movies\/\$\{/g, 'href: `movie.html?id=${')
  .replace(/location\.href = `\/movies\/\$\{/g, 'location.href = `movie.html?id=${')
  .replace(/location\.href = `\/together\?room=/g, 'location.href = `together.html?room=')
  .replace(/href: '\/(\w+)'/g, "href: '$1.html'");

for (const f of walk(out).filter(f => f.endsWith('.js'))) fs.writeFileSync(f, js(fs.readFileSync(f, 'utf8')));

// «сервер» в браузере вместо fetch('/api')
let common = fs.readFileSync(path.join(out, 'js/common.js'), 'utf8');
common = common.replace(/async function api\(url, method = 'GET', body\) \{[\s\S]*?\n  \}\n/, "async function api(url, method = 'GET', body) { return MockApi.handle(url, method, body); }\n");
if (!common.includes('MockApi.handle')) throw new Error('api() не заменена');
fs.writeFileSync(path.join(out, 'js/common.js'), common);

const seedSrc = fs.readFileSync(path.join(root, 'src/seed.js'), 'utf8');
const films = eval(seedSrc.match(/const films = (\[[\s\S]*?\n\]);/)[1]);
const seed = films.map(([title, original, year, duration, genres, videoId, language, tags, description]) => ({ title, original, year, duration, genres, videoId, language, tags, description, source: 'archive', poster: null }));
fs.writeFileSync(path.join(out, 'js/mockapi.js'), `window.CM_SEED = ${JSON.stringify(seed)};\n` + fs.readFileSync(path.join(__dirname, 'mockapi.js'), 'utf8'));

// страница фильма берёт номер из ?id=
let movie = fs.readFileSync(path.join(out, 'js/pages/movie.js'), 'utf8');
movie = must(movie, "location.pathname.split('/').pop()", "new URLSearchParams(location.search).get('id')", 'movie.js');
fs.writeFileSync(path.join(out, 'js/pages/movie.js'), movie);
let admin = fs.readFileSync(path.join(out, 'js/pages/admin.js'), 'utf8');
admin = must(admin, "m.poster.startsWith('/posters/')", "!m.poster.startsWith('https://')", 'admin.js');
fs.writeFileSync(path.join(out, 'js/pages/admin.js'), admin);

// внутренние страницы
const pages = { mood: 'Погода и киновечер', movies: 'Кинотеатр', movie: 'Просмотр фильма', together: 'Кино в компании', profile: 'Мой профиль', quiz: 'Тест зрителя', blog: 'Блог', about: 'О проекте', admin: 'Управление каталогом' };
const mock = '<script src="js/mockapi.js"></script>\n<script src="js/common.js">';
for (const [p, t] of Object.entries(pages)) fs.writeFileSync(path.join(out, p + '.html'), html(layout(p, t)).replace('<script src="js/common.js">', mock));
// главная страница = кинотеатр
fs.writeFileSync(path.join(out, 'index.html'), html(layout('movies', 'Кинотеатр')).replace('<script src="js/common.js">', mock));
fs.writeFileSync(path.join(out, '404.html'), html(layout('notfound', 'Страница не найдена')).replace('<script src="js/common.js">', mock));
fs.writeFileSync(path.join(out, 'time.html'), `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Время - CineMood</title><link rel="stylesheet" href="style.css"><script src="js/theme.js"></script></head>
<body><div class="wrap"><h2>Время</h2><p id="t"></p><p><a href="index.html" style="color:inherit">На главную</a></p></div><script>document.getElementById('t').textContent='Hello from CineMood. The time is '+new Date().toLocaleString('ru-RU',{timeZone:'Asia/Bishkek'})+' (Бишкек)';</script></body></html>`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
// конструктор (демо этапов создания сайта) лежит в static/ и копируется в docs/, чтобы не пропадал при пересборке
fs.copyFileSync(path.join(__dirname, 'constructor.html'), path.join(out, 'constructor.html'));
console.log('docs/ готова:', walk(out).length, 'файлов');
