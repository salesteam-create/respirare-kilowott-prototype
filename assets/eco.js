/* Ecosystem: select a capability (click, keyboard, hero chip), gentle auto-tour until the visitor interacts, 3D tilt. */
(() => {
  const eco = document.querySelector('.eco');
  if (!eco) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const stage = eco.querySelector('.eco-stage'), tilt = eco.querySelector('.eco-3d');
  const tabs = [...eco.querySelectorAll('.eco-node')], panels = [...eco.querySelectorAll('.eco-panel')];
  const spokes = [...eco.querySelectorAll('.eco-spoke')], flows = [...eco.querySelectorAll('.eco-flow')];
  let cur = 0, timer = null, touched = false;

  const select = (k, focus) => {
    cur = (k + tabs.length) % tabs.length;
    const color = getComputedStyle(tabs[cur]).getPropertyValue('--cap').trim();
    tabs.forEach((t, i) => { const on = i === cur; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    panels.forEach((p, i) => { p.hidden = i !== cur; });
    spokes.forEach((l, i) => l.classList.toggle('on', i === cur));
    eco.querySelectorAll('.eco-link').forEach(l => { l.classList.remove('hot'); l.classList.toggle('on', +l.dataset.a === cur || +l.dataset.b === cur); });
    tabs.forEach((t, i) => t.classList.toggle('linked', i !== cur));
    stage.style.setProperty('--cap', color); eco.style.setProperty('--cap', color);
    window.respirareI18n?.apply(panels[cur]);
    document.querySelectorAll('.hz-cap').forEach(a => a.setAttribute('aria-current', +a.dataset.cap === cur ? 'true' : 'false'));
    if (focus) tabs[cur].focus();
  };
  const stop = () => { touched = true; clearInterval(timer); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      stop(); select(i);
      // phones: bring the panel into view when it sits below the screen
      const r = panels[i].getBoundingClientRect();
      if (innerWidth < 1100 && r.top > innerHeight * .75) panels[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); stop(); select(cur + d, true); }
      if (e.key === 'Home') { e.preventDefault(); stop(); select(0, true); }
      if (e.key === 'End') { e.preventDefault(); stop(); select(tabs.length - 1, true); }
    });
  });
  eco.querySelectorAll('.eco-panels').forEach(p => p.addEventListener('pointerenter', () => clearInterval(timer)));

  // auto-tour while the section is on screen, until the visitor takes over
  if (!reduce) {
    const run = () => { clearInterval(timer); if (!touched) timer = setInterval(() => select(cur + 1), 6500); };
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? run() : clearInterval(timer)), { threshold: .35 }).observe(eco);
  }

  // hero chips jump to the section with that capability open
  document.querySelectorAll('.hz-cap').forEach(a => a.addEventListener('click', () => { stop(); select(+a.dataset.cap); }));

  // orbit: the five services drift slowly around "your business"; lines follow them
  if (stage.classList.contains('v3')) {
    const svgLinks = [...eco.querySelectorAll('.eco-link')];
    const R = 200, C = 300, PERIOD = 120; // seconds per revolution
    let theta = 0, speed = 1, target = 1, last = 0, visible = false;
    const place = t => {
      const pts = tabs.map((n, i) => {
        const a = (-90 + i * 72) * Math.PI / 180 + theta;
        const bob = reduce ? 0 : Math.sin(t * 0.0011 + i * 1.3) * 5;
        const x = C + R * Math.cos(a), y = C + R * Math.sin(a) + bob;
        n.style.setProperty('--x', (x / 6).toFixed(3) + '%'); n.style.setProperty('--y', (y / 6).toFixed(3) + '%');
        return [x, y];
      });
      spokes.forEach((l, i) => { l.setAttribute('x2', pts[i][0].toFixed(1)); l.setAttribute('y2', pts[i][1].toFixed(1)); });
      svgLinks.forEach(l => { const a = pts[+l.dataset.a], b = pts[+l.dataset.b];
        l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1)); l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1)); });
    };
    place(0);
    if (!reduce) {
      stage.addEventListener('pointerenter', () => { target = .15; });
      stage.addEventListener('pointerleave', () => { target = 1; });
      stage.addEventListener('focusin', () => { target = 0; });
      stage.addEventListener('focusout', () => { target = 1; });
      new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { rootMargin: '100px' }).observe(stage);
      const loop = t => {
        const dt = Math.min(64, t - (last || t)); last = t;
        if (visible) { speed += (target - speed) * .04; theta += speed * dt / 1000 * (2 * Math.PI / PERIOD); place(t); }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }

  // hero chips follow the pointer for depth
  const hz = document.querySelector('.hz'), caps = document.querySelector('.hz-caps');
  if (false) {
    let mx = 0, my = 0, tx = 0, ty = 0;
    hz.addEventListener('pointermove', e => { const r = hz.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
    hz.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    const loop = () => { mx += (tx - mx) * .07; my += (ty - my) * .07; caps.style.setProperty('--mx', mx.toFixed(4)); caps.style.setProperty('--my', my.toFixed(4)); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  eco.querySelectorAll('.eco-links li').forEach(li => {
    const on = v => eco.querySelectorAll('.eco-link').forEach(l => { const a = +l.dataset.a, b = +l.dataset.b, j = +li.dataset.to; if ((a === cur && b === j) || (b === cur && a === j)) l.classList.toggle('hot', v); });
    li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false));
  });
  select(0);
})();
