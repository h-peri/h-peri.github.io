import { play, setSound } from './sound.js';
import { text, textWidth } from '../lib/pixel.js';

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

// ---------- Ouvrir / fermer les panneaux ----------
let lastTrigger = null;

function selectVinyl(index) {
  const panel = document.getElementById('panel-vinyls');
  panel.querySelectorAll('[data-vinyl-item]').forEach((el) => {
    el.hidden = el.dataset.vinylItem !== String(index);
    el.classList.remove('spin-in');
    if (!el.hidden) requestAnimationFrame(() => el.classList.add('spin-in'));
  });
  panel.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pick === String(index))));
}

function openPanel(trigger) {
  const name = trigger.dataset.open;
  const dialog = document.getElementById(`panel-${name}`);
  if (!dialog) return;
  lastTrigger = trigger;
  play(trigger.dataset.sound);
  if (name === 'vinyls') selectVinyl(trigger.dataset.vinyl ?? 0);
  dialog.querySelectorAll('[data-book-item]').forEach((el) =>
    el.classList.toggle('picked', el.dataset.bookItem === trigger.dataset.book));
  if ('flash' in trigger.dataset) {
    const flash = document.querySelector('.flash');
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
  }
  dialog.showModal();
  dialog.querySelector('.sheet').scrollTop = 0;
  dialog.querySelector('.picked')?.scrollIntoView({ block: 'nearest' });
}

document.querySelectorAll('[data-open]').forEach((el) => {
  el.addEventListener('click', () => openPanel(el));
  el.addEventListener('keydown', (e) => {
    if (el.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPanel(el); }
  });
});

document.querySelectorAll('dialog.panel').forEach((dialog) => {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => { play('blip'); lastTrigger?.focus({ preventScroll: true }); });
});

document.querySelectorAll('[data-pick]').forEach((b) =>
  b.addEventListener('click', () => { play('vinyl'); selectVinyl(b.dataset.pick); }),
);

// ---------- Son ----------
const soundBtn = document.querySelector('[data-sound-toggle]');
let soundOn = store.get('sound') === 'on';
const renderSound = () => {
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  soundBtn.querySelector('.txt').textContent = soundOn ? soundBtn.dataset.on : soundBtn.dataset.off;
};
renderSound();
soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  store.set('sound', soundOn ? 'on' : 'off');
  setSound(soundOn);
  renderSound();
  if (soundOn) play('blip');
});
// Les navigateurs exigent un geste avant de jouer du son : on reprend au premier clic.
if (soundOn) {
  const resume = (e) => { if (!e.target.closest('[data-sound-toggle]')) setSound(true); };
  window.addEventListener('pointerdown', resume, { once: true });
}

// ---------- Langue ----------
document.querySelectorAll('[data-lang-link]').forEach((a) =>
  a.addEventListener('click', () => store.set('lang', a.dataset.langLink)),
);

// ---------- Mobile : centrer la scène ----------
const wrap = document.querySelector('.scene-wrap');
if (wrap && wrap.scrollWidth > wrap.clientWidth) {
  wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
  // on attend un peu : le centrage ci-dessus déclenche lui aussi un événement scroll
  setTimeout(() => wrap.addEventListener('scroll', () => wrap.classList.add('scrolled'), { once: true }), 400);
}

// Couleurs réduites + tramage (matrice de Bayer 4x4), comme dans les vieux jeux en pixel art
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pixelate(ctx, w, h) {
  let img;
  try { img = ctx.getImageData(0, 0, w, h); } catch { return; }
  const d = img.data, step = 20;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, t = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * step;
    // lumière : forte au centre (l'écran), sombre sur les bords, verte à droite (néon)
    const dx = (x - w / 2) / (w * 0.62), dy = (y - h * 0.43) / (h * 0.8);
    const f = Math.max(0.32, Math.min(1.05, 1.08 - 0.8 * (dx * dx + dy * dy)));
    const glow = Math.max(0, (x - w * 0.72) / (w * 0.28)) * 34;
    const rgb = [d[i] * f + glow * 0.15, d[i + 1] * f + glow, d[i + 2] * f + glow * 0.3];
    for (let c = 0; c < 3; c++) d[i + c] = Math.max(0, Math.min(255, Math.round((rgb[c] + t) / step) * step));
  }
  ctx.putImageData(img, 0, 0);
}

// ---------- Bureau : peindre le dessin en 384 x 216 pour de vrais gros pixels ----------
const desk = document.querySelector('[data-desk]');
if (desk) {
  const art = desk.querySelector('[data-art]');
  const canvas = desk.querySelector('[data-canvas]');
  const ctx = canvas.getContext('2d');
  const load = (src) => new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = src; });
  const svg = new XMLSerializer().serializeToString(art);
  load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
    .then(async (im) => {
      ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
      const { cover, coverX, coverY, coverSize } = canvas.dataset;
      if (cover) {
        try {
          const c = await load(cover);
          const n = Number(coverSize), x = Number(coverX), y = Number(coverY);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(c, x, y, n, n);
          ctx.fillStyle = '#ffffff30'; ctx.fillRect(x, y, n, 1);
          ctx.fillStyle = '#00000070'; ctx.fillRect(x, y + n - 1, n, 1);
        } catch {}
      }
      pixelate(ctx, canvas.width, canvas.height);
      canvas.hidden = false;
      desk.classList.add('painted');
    })
    .catch(() => {}); // si ça échoue, le dessin SVG reste affiché
}


// ---------- Écran rétro : ligne sélectionnée + horloge en direct ----------
const os = document.querySelector('[data-os]');
if (os) {
  const select = (item) => {
    os.querySelectorAll('.menu-item.on, .os-detail.on').forEach((el) => el.classList.remove('on'));
    item.classList.add('on');
    os.querySelector(`.os-detail[data-for="${item.dataset.open}"]`)?.classList.add('on');
  };
  os.querySelectorAll('.menu-item').forEach((item) => {
    item.addEventListener('pointerenter', () => select(item));
    item.addEventListener('focus', () => select(item));
  });

  const clock = os.querySelector('[data-clock]');
  const { x, r, y, c } = clock.dataset;
  const tick = () => {
    const d = new Date();
    const date = `${d.getDate()}-${d.toLocaleString('en', { month: 'short' }).toUpperCase()}-${String(d.getFullYear()).slice(2)}`;
    const time = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
    clock.innerHTML = text(date, +x, +y, c) + text(time, +r - textWidth(time), +y, c);
  };
  tick();
  setInterval(tick, 15000);
}
