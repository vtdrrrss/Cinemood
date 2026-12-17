// Запасной постер 2:3 в палитре сайта: показывается, только если картинка по ссылке не загрузилась (без эмодзи)
const palette = ['#FF9ECF', '#9EC5FF', '#8CF2C8', '#FFB36B', '#FFE45E', '#C8B3FF'];
const esc = s => String(s).replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`);

function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + w).length > max) lines.push(w);
    else lines[lines.length - 1] = (last + ' ' + w).trim();
  }
  return lines.slice(0, 5);
}

module.exports = function poster(m) {
  const bg = palette[m.id % palette.length];
  const title = wrap(m.title, 12);
  const size = Math.min(34, Math.floor(440 / Math.max(...title.map(l => l.length), 10)));
  const y0 = 225 - ((title.length - 1) * (size + 8)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450">
<rect width="300" height="450" fill="${bg}"/>
<rect x="14" y="14" width="272" height="422" rx="18" fill="none" stroke="#111" stroke-width="5"/>
<g font-family="Unbounded,Arial Black,Arial,sans-serif" font-weight="800" fill="#111" text-anchor="middle">
${title.map((l, i) => `<text x="150" y="${y0 + i * (size + 8)}" font-size="${size}">${esc(l)}</text>`).join('')}
<text x="150" y="410" font-size="18">${m.year}</text></g>
</svg>`;
};
