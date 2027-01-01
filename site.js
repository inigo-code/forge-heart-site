// The picture forming on both screens, the way the app shows it: 20 steps, a fresh preview every third one.
// Without this file, or with less motion asked for, the finished picture is shown.
(() => {
  const show = document.querySelector('[data-show]');
  if (!show || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEPS = 20, EACH = 260;
  const at = { pc: show.querySelector('.pc-screen > .at'), ph: show.querySelector('.hand-screen > .at') };
  const lives = [...show.querySelectorAll('.live')], tries = document.querySelector('.tries'), buttons = [...tries.querySelectorAll('button')];
  const src = (scene, part) => `assets/${scene}${part}.webp`;
  const load = (url) => { const i = new Image(); i.src = url; return i.decode().catch(() => {}); };

  // The noise a picture starts from.
  for (const c of show.querySelectorAll('canvas')) {
    const x = c.getContext('2d'), d = x.createImageData(c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 90 + Math.random() * 90;
      d.data[i] = v - 30 + Math.random() * 50; d.data[i + 1] = v - 6; d.data[i + 2] = v + Math.random() * 46; d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
  }

  let run = 0;
  const step = (n) => {
    const left = Math.round(((STEPS - n) * EACH) / 1000);
    for (const e of show.querySelectorAll('.says b')) e.textContent = n;
    for (const e of show.querySelectorAll('.says span')) e.textContent = left < 5 ? 'A few seconds left' : `About ${left} seconds left`;
    show.style.setProperty('--p', `${(n / STEPS) * 100}%`);
    if (n % 3 === 1 || n === STEPS) {
      const rest = 1 - n / STEPS;
      show.style.setProperty('--soft', (rest * 26).toFixed(1));
      show.style.setProperty('--noise', Math.max(0, 1 - n / 9).toFixed(2));
    }
  };

  async function make(scene) {
    const mine = ++run;
    // The page takes its light from the picture, as the app does.
    document.documentElement.dataset.scene = scene;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.scene === scene));
    const parts = ['-pc-mid', '-ph-mid', '-pc-done', '-ph-done', ''].map((p) => src(scene, p));
    await Promise.all(parts.map(load));
    if (mine !== run) return;
    step(1);
    lives.forEach((l, i) => {
      l.querySelector('.under').src = parts[i];
      for (const im of l.querySelectorAll('.forms img')) im.src = parts[4];
      l.hidden = false; l.classList.remove('is-done');
    });
    for (let n = 1; n <= STEPS; n++) {
      step(n);
      await new Promise((r) => setTimeout(r, EACH));
      if (mine !== run) return;
    }
    at.pc.src = parts[2]; at.ph.src = parts[3];
    await Promise.all([at.pc.decode(), at.ph.decode()]).catch(() => {});
    if (mine !== run) return;
    lives.forEach((l) => l.classList.add('is-done'));
  }

  tries.hidden = false;
  for (const b of buttons) b.addEventListener('click', () => {
    make(b.dataset.scene);
    // On a phone the buttons can sit below the screens they change.
    if (show.getBoundingClientRect().top < -120) show.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  make('harbour');
})();

// The line across the upscaled picture.
for (const box of document.querySelectorAll('[data-compare]')) {
  const slide = box.querySelector('input'), move = () => box.style.setProperty('--at', slide.value);
  slide.hidden = false; slide.addEventListener('input', move); move();
}
