(() => {
  const links = [...document.querySelectorAll('.bar nav a[href^="#"]')];
  const sections = links.map((link) => document.querySelector(link.hash)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const mark = (entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    };
    const observer = new IntersectionObserver((entries) => entries.sort((a, b) => b.intersectionRatio - a.intersectionRatio).slice(0, 1).forEach(mark), { rootMargin: '-35% 0px -55%', threshold: [0, .1, .5] });
    sections.forEach((section) => observer.observe(section));
  }

  document.addEventListener('focusin', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.matches('input, textarea, select')) return;
    target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' });
  });

  const visual = document.querySelector('.triptych');
  const pause = visual?.querySelector('.triptych-pause');
  const sets = visual ? [...visual.querySelectorAll('.triptych-set')] : [];
  if (!visual || !pause || sets.length < 2) return;
  let at = 0;
  let held = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0;
  const draw = () => sets.forEach((set, index) => {
    const active = index === at;
    set.classList.toggle('is-active', active);
    set.setAttribute('aria-hidden', String(!active));
  });
  const run = () => {
    clearInterval(timer);
    if (held) return;
    timer = setInterval(() => {
      at = (at + 1) % sets.length;
      draw();
    }, 2800);
  };
  pause.setAttribute('aria-pressed', String(held));
  pause.innerHTML = `<span aria-hidden="true">${held ? '▶' : 'Ⅱ'}</span>`;
  pause.addEventListener('click', () => {
    held = !held;
    pause.setAttribute('aria-pressed', String(held));
    pause.setAttribute('aria-label', held ? 'Play product screens' : 'Pause product screens');
    pause.innerHTML = `<span aria-hidden="true">${held ? '▶' : 'Ⅱ'}</span>`;
    run();
  });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
    held = event.matches;
    pause.setAttribute('aria-pressed', String(held));
    run();
  });
  run();
})();
