// Погода (fetch + API) и калькулятор киновечера
App.page(async main => {
  const { el, api, grid, store, duration } = App;
  const movies = await api('/movies');
  // Погода: открытый API Open-Meteo (ключ не нужен), async/await и try/catch
  const city = el('input', { value: store.get('city', 'Бишкек'), 'aria-label': 'Город' });
  const weather = el('div', { 'aria-live': 'polite' });
  const getJSON = async url => { const r = await fetch(url); if (!r.ok) throw new Error('Сервис погоды недоступен.'); return r.json(); };
  const advise = (code, temp) => code >= 51 ? [['drama', 'cartoon'], '🌧 Дождливо - время уютного кино.']
    : temp < 5 ? [['comedy', 'cartoon'], '❄️ Холодно - согреемся комедией.']
    : temp > 27 ? [['comedy', 'adventure'], '🔥 Жарко - что-нибудь лёгкое.']
    : [['adventure', 'scifi'], '🌤 Хорошая погода - приключения!'];
  const loadWeather = async e => {
    e.preventDefault();
    const name = city.value.trim();
    if (!name) return;
    weather.textContent = 'Загрузка…';
    try {
      const geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=ru&name=${encodeURIComponent(name)}`);
      if (!geo.results?.length) throw new Error('Город не найден.');
      const { latitude, longitude, name: found } = geo.results[0];
      const { current } = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code`);
      const [genres, text] = advise(current.weather_code, current.temperature_2m);
      store.set('city', name);
      weather.replaceChildren(el('p', {}, el('b', {}, `${found}: ${Math.round(current.temperature_2m)}°C, влажность ${current.relative_humidity_2m}%`)), el('p', {}, text),
        grid(movies.filter(m => m.genres.some(g => genres.includes(g))).slice(0, 3)));
    } catch (err) {
      weather.textContent = err instanceof TypeError ? 'Нет связи с сервисом погоды.' : err.message;
    }
  };

  // Калькулятор киновечера (поля ввода, формула, условия)
  const hours = el('input', { type: 'number', min: 0.5, max: 24, step: 0.5, value: 3 });
  const pause = el('input', { type: 'number', min: 0, max: 60, value: 10 });
  const total = el('p', { 'aria-live': 'polite' });
  const calc = e => {
    e.preventDefault();
    const minutes = Number(hours.value) * 60, rest = Number(pause.value);
    if (!(minutes > 0 && minutes <= 1440 && rest >= 0 && rest <= 60)) return (total.textContent = 'Проверьте: часы 0.5–24, перерыв 0–60 минут.');
    let used = 0;
    const plan = [];
    for (const m of [...movies].sort(() => Math.random() - .5)) {
      const need = m.duration + (plan.length ? rest : 0);
      if (used + need <= minutes) { used += need; plan.push(m); }
    }
    const verdict = !plan.length ? 'Времени мало даже для короткометражки.' : plan.length === 1 ? 'Хватит на один фильм.' : `Получится марафон: ${plan.length} шт.`;
    total.replaceChildren(el('b', {}, verdict), ...plan.map(m => el('a', { href: `movie.html?id=${m.id}`, style: 'display:block' }, `${m.title} - ${duration(m.duration)}`)));
  };

  main.append(
    el('h2', {}, 'Кино по погоде'),
    el('div', { class: 'box p2' }, el('form', { class: 'row', onsubmit: loadWeather }, el('label', { class: 'field grow' }, 'Ваш город', city), el('button', { class: 'btn' }, 'Узнать погоду')), weather),
    el('h2', {}, 'Калькулятор киновечера'),
    el('div', { class: 'box p3' }, el('form', { class: 'row', noValidate: true, onsubmit: calc }, el('label', { class: 'field' }, 'Свободно часов', hours), el('label', { class: 'field' }, 'Перерыв, мин', pause), el('button', { class: 'btn' }, 'Рассчитать')), total));
});
