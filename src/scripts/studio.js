import { play, setSound } from './sound.js';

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

// ---------- Chambre : l'image s'incline un peu avec la souris ou le téléphone ----------
const room = document.querySelector('[data-room3d]');
const view = room?.querySelector('.view');
if (view && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const tilt = (x, y) => { view.style.transform = `scale(1.04) rotateX(${x}deg) rotateY(${y}deg)`; };
  room.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = room.getBoundingClientRect();
    tilt(-((e.clientY - r.top) / r.height - 0.5) * 7, ((e.clientX - r.left) / r.width - 0.5) * 10);
  });
  room.addEventListener('pointerleave', () => tilt(0, 0));
  window.addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    tilt(Math.max(-6, Math.min(6, -(e.beta - 45) / 6)), Math.max(-8, Math.min(8, e.gamma / 4)));
  });
}
