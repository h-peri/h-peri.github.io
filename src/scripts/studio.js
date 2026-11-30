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

// ---------- Chambre 3D : tourner autour en glissant, inclinaison avec la souris ----------
const room = document.querySelector('[data-room3d]');
if (room) {
  const views = [...room.querySelectorAll('.view')];
  const dots = [...document.querySelectorAll('[data-go]')];
  const n = views.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, p = 0, tiltX = 0, tiltY = 0;

  const wrapRel = (d) => ((d % n) + n + n / 2) % n - n / 2; // ramène dans [-n/2, n/2)

  function render() {
    views.forEach((v, i) => {
      const d = wrapRel(i - cur) + p;
      const a = Math.abs(d);
      const tilt = a < 0.5 && !reduce ? ` rotateX(${tiltX}deg) rotateY(${tiltY}deg)` : '';
      v.style.transform = reduce
        ? 'none'
        : `translateX(${d * 58}%) rotateY(${d * 55}deg) scale(${1 - Math.min(a, 1) * 0.18})${tilt}`;
      v.style.opacity = String(Math.max(0, 1 - a * 1.3));
      v.style.zIndex = String(10 - Math.round(a * 4));
    });
  }

  function go(i) {
    cur = ((i % n) + n) % n;
    p = 0;
    views.forEach((v, j) => {
      const on = j === cur;
      v.toggleAttribute('inert', !on);
      if (on) v.removeAttribute('aria-hidden'); else v.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, j) => d.setAttribute('aria-selected', String(j === cur)));
    render();
  }

  // Glisser pour tourner
  let startX = null, startY = 0, moved = false, width = 1;
  room.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    startX = e.clientX; startY = e.clientY; moved = false; width = room.clientWidth;
  });
  window.addEventListener('pointermove', (e) => {
    if (startX === null) {
      // Pas de glissement : la chambre suit la souris
      if (e.pointerType === 'mouse') {
        const r = room.getBoundingClientRect();
        tiltY = ((e.clientX - r.left) / r.width - 0.5) * 10;
        tiltX = -((e.clientY - r.top) / r.height - 0.5) * 7;
        render();
      }
      return;
    }
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
      moved = true;
      room.classList.add('dragging');
      room.closest('.stage')?.classList.add('explored');
    }
    if (moved) { p = Math.max(-1, Math.min(1, dx / (width * 0.6))); render(); }
  });
  const end = () => {
    if (startX === null) return;
    startX = null;
    room.classList.remove('dragging');
    if (!moved) return;
    // un glissement ne doit pas ouvrir l'objet sous le doigt
    const block = (e) => { e.stopPropagation(); e.preventDefault(); };
    window.addEventListener('click', block, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', block, { capture: true }), 60);
    if (p < -0.18) go(cur + 1); else if (p > 0.18) go(cur - 1); else { p = 0; render(); }
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  room.addEventListener('dragstart', (e) => e.preventDefault());
  room.addEventListener('pointerleave', () => { if (startX === null) { tiltX = tiltY = 0; render(); } });

  // Clavier et points
  room.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  dots.forEach((d) => d.addEventListener('click', () => { play('blip'); go(Number(d.dataset.go)); }));

  // Téléphone : la chambre s'incline quand on penche l'appareil
  if (!reduce) {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || startX !== null) return;
      tiltY = Math.max(-8, Math.min(8, e.gamma / 4));
      tiltX = Math.max(-6, Math.min(6, -(e.beta - 45) / 6));
      render();
    });
  }

  go(0);
  requestAnimationFrame(() => room.classList.add('ready'));
}
