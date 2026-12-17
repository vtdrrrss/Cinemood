// CineMood Player: свой HTML5-плеер (пуск/пауза, перемотка, громкость, полный экран)
// Источники: файл на сайте, Internet Archive (файл берётся из его открытого каталога), Google Drive (ссылка для скачивания).
// YouTube остаётся встроенным плеером YouTube: прямого файла у него нет.
(() => {
  const { el } = App;
  const fmt = t => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };

  // Лучший играбельный файл из каталога Internet Archive (MP4 H.264, затем другие MP4, затем WebM/OGV)
  async function archiveFile(id) {
    const r = await fetch(`https://archive.org/metadata/${encodeURIComponent(id)}`);
    if (!r.ok) throw new Error('metadata');
    const files = ((await r.json()).files || []).filter(f => /\.(mp4|m4v|webm|ogv)$/i.test(f.name) && !/_thumb|\.gif/i.test(f.name));
    const score = f => (/h\.?264/i.test(f.format || '') ? 30 : /mpeg4|\.mp4$/i.test(f.name + (f.format || '')) ? 20 : /webm/i.test(f.name) ? 10 : 0) + (/512kb/i.test(f.format || f.name) ? -5 : 0);
    files.sort((a, b) => score(b) - score(a) || (+b.size || 0) - (+a.size || 0));
    if (!files.length) throw new Error('no-files');
    return `https://archive.org/download/${encodeURIComponent(id)}/${files[0].name.split('/').map(encodeURIComponent).join('/')}`;
  }

  function player(m) {
    const root = el('div', { class: 'player cmp', tabindex: 0, 'aria-label': `Плеер CineMood: ${m.title}` });
    if (m.source === 'youtube') {
      root.append(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${m.videoId}`, title: `Плеер: ${m.title}`, allow: 'fullscreen; autoplay; encrypted-media', allowFullscreen: true }));
      return root;
    }
    const message = el('div', { class: 'cmp-msg', hidden: true });
    const video = el('video', { preload: 'metadata', playsInline: true, poster: m.poster && m.poster.startsWith('https://') ? m.poster : '' });
    const big = el('button', { class: 'cmp-big', type: 'button', 'aria-label': 'Смотреть' }, '▶');
    const play = el('button', { class: 'cmp-b cmp-play', type: 'button', 'aria-label': 'Пуск и пауза' }, '▶ Смотреть');
    const back = el('button', { class: 'cmp-b', type: 'button', 'aria-label': 'Назад на 10 секунд' }, '⏪ 10');
    const fwd = el('button', { class: 'cmp-b', type: 'button', 'aria-label': 'Вперёд на 10 секунд' }, '10 ⏩');
    const seek = el('input', { class: 'cmp-seek', type: 'range', min: 0, max: 1000, value: 0, step: 1, 'aria-label': 'Перемотка' });
    const time = el('span', { class: 'cmp-time' }, '0:00 / 0:00');
    const mute = el('button', { class: 'cmp-b', type: 'button', 'aria-label': 'Звук' }, '🔊');
    const vol = el('input', { class: 'cmp-vol', type: 'range', min: 0, max: 100, value: 80, 'aria-label': 'Громкость' });
    const full = el('button', { class: 'cmp-b', type: 'button', 'aria-label': 'На весь экран' }, '⛶');
    const speed = el('button', { class: 'cmp-b cmp-speed', type: 'button', 'aria-label': 'Скорость воспроизведения', title: 'Скорость' }, '1x');
    const volBox = el('div', { class: 'cmp-volbox' }, mute, el('div', { class: 'cmp-pop' }, vol));
    const bar = el('div', { class: 'cmp-bar' },
      el('div', { class: 'cmp-row cmp-top' }, seek),
      el('div', { class: 'cmp-row' }, play, el('div', { class: 'cmp-grp' }, back, fwd, time), el('span', { class: 'cmp-sp' }), el('div', { class: 'cmp-grp' }, volBox, speed, full)));
    root.append(video, big, message, bar);
    video.volume = 0.8;

    const toggle = () => (video.paused ? video.play().catch(() => {}) : video.pause());
    const sync = () => { const p = video.paused; play.textContent = p ? '▶ Смотреть' : '⏸ Пауза'; big.hidden = !p || !message.hidden; root.classList.toggle('playing', !p); };
    play.onclick = big.onclick = toggle; video.onclick = toggle;
    back.onclick = () => { video.currentTime = Math.max(0, video.currentTime - 10); };
    fwd.onclick = () => { video.currentTime = Math.min(video.duration || 1e9, video.currentTime + 10); };
    video.addEventListener('play', sync); video.addEventListener('pause', sync); video.addEventListener('ended', sync);
    const tick = () => { if (video.duration) seek.value = Math.round(video.currentTime / video.duration * 1000); time.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration)}`; };
    video.addEventListener('timeupdate', tick); video.addEventListener('loadedmetadata', tick);
    seek.oninput = () => { if (video.duration) video.currentTime = seek.value / 1000 * video.duration; };
    vol.oninput = () => { video.volume = vol.value / 100; video.muted = video.volume === 0; };
    mute.onclick = () => { video.muted = !video.muted; };
    video.addEventListener('volumechange', () => { mute.textContent = video.muted || video.volume === 0 ? '🔇' : '🔊'; });
    const rates = [1, 1.25, 1.5, 2, 0.5, 0.75];
    speed.onclick = () => { const i = rates.indexOf(video.playbackRate); video.playbackRate = rates[(i + 1) % rates.length]; speed.textContent = video.playbackRate + 'x'; };
    full.onclick = () => {
      if (document.fullscreenElement) return document.exitFullscreen();
      if (root.requestFullscreen) root.requestFullscreen(); else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    };
    root.addEventListener('keydown', e => {
      if (e.target.matches('input')) return;
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
      if (e.key === 'ArrowRight') fwd.click();
      if (e.key === 'ArrowLeft') back.click();
      if (e.key === 'f') full.click();
    });

    const fail = (text, extra) => { message.replaceChildren(el('p', {}, text), ...(extra || [])); message.hidden = false; big.hidden = true; };
    video.addEventListener('error', () => {
      if (m.source === 'gdrive') return fail('Google Drive не отдал это видео в плеер. Он не рассчитан на показ фильмов: большие файлы и частые просмотры блокируются, а перемотка может не работать.',
        [el('a', { class: 'btn', href: `https://drive.google.com/file/d/${m.videoId}/view`, target: '_blank', rel: 'noopener' }, 'Открыть файл в Google Drive ↗'),
         el('p', { class: 'muted' }, 'Бесплатно и стабильно: положите MP4 в папку public/videos (источник «Файл из папки videos») или загрузите свой фильм на Internet Archive.')]);
      if (m.source === 'file') return fail('Файл не открывается. Нужен MP4 (H.264 + AAC) или WebM.');
      archiveFallback();
    });
    let triedFallback = false;
    function archiveFallback() {
      if (triedFallback) return; triedFallback = true;
      video.remove(); bar.remove(); big.remove();
      root.classList.remove('cmp');
      root.append(el('iframe', { src: `https://archive.org/embed/${m.videoId}`, title: `Плеер: ${m.title}`, allow: 'fullscreen; autoplay', allowFullscreen: true }));
    }

    if (m.source === 'file') video.src = `/videos/${encodeURIComponent(m.videoId)}`;
    else if (m.source === 'gdrive') video.src = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(m.videoId)}`;
    else archiveFile(m.videoId).then(url => { video.src = url; }, archiveFallback);
    sync();
    return root;
  }
  App.player = player;
})();
