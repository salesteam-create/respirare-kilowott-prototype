/* Hero: zoom-through slideshow, drifting light specks, and scroll zoom into the arched window. */
{
  const hx = document.querySelector('.hx');
  if (hx) {
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const pin = hx.querySelector('.hx-pin'), win = hx.querySelector('.hx-window'), frame = hx.querySelector('.hx-frame');
    const text = hx.querySelector('.hx-text'), nav = hx.querySelector('.hx-nav'), badge = hx.querySelector('.hx-badge');
    const slides = [...hx.querySelectorAll('.hx-slide')];
    const countEl = hx.querySelector('.hx-count b'), capEl = hx.querySelector('.hx-cap');
    const caps = ['Teamet i Stavanger', 'Regnskapskontoret i Kristiansand', 'Rådgivere i arbeid'];
    let cur = 0, warp = 0, timer = null;

    // entrance
    if (root.classList.contains('motion')) {
      const img = slides[0].querySelector('img');
      const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded')));
      const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
      const pic = img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; });
      Promise.race([Promise.all([fonts, pic]), new Promise(r => setTimeout(r, 1500))]).then(ready);
    }

    // slideshow with zoom-through
    const go = n => {
      const next = (n + slides.length) % slides.length;
      if (next === cur) return;
      const out = slides[cur];
      out.classList.remove('is-on'); out.classList.add('is-out');
      setTimeout(() => out.classList.remove('is-out'), 1400);
      slides[next].classList.add('is-on');
      cur = next; warp = 1;
      countEl.textContent = String(cur + 1).padStart(2, '0');
      capEl.textContent = caps[cur];
      window.respirareI18n?.apply(capEl);
    };
    let paused = false;
    const play = () => { if (reduce || paused) return; clearInterval(timer); timer = setInterval(() => go(cur + 1), 6500); };
    const pbtn = hx.querySelector('.hx-pause');
    if (pbtn) pbtn.addEventListener('click', () => {
      paused = !paused; hx.classList.toggle('is-paused', paused);
      pbtn.setAttribute('aria-pressed', paused); pbtn.setAttribute('aria-label', paused ? 'Spill av animasjon' : 'Pause animasjon');
      pbtn.firstChild.textContent = paused ? '▶' : '❚❚';
      window.respirareI18n?.apply(pbtn.parentElement);
      if (paused) clearInterval(timer); else play();
    });
    hx.querySelector('.hx-next').addEventListener('click', () => { go(cur + 1); play(); });
    hx.querySelector('.hx-prev').addEventListener('click', () => { go(cur - 1); play(); });
    win.addEventListener('pointerenter', () => clearInterval(timer));
    win.addEventListener('pointerleave', () => play());
    play();

    // light specks
    const cv = hx.querySelector('.hx-stars'), ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, stars = [];
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = pin.clientWidth; H = pin.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(180, W * H / 9000));
      stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), tw: Math.random() * 6.28, c: Math.random() < .18 ? '247,162,127' : '243,239,231' }));
    };
    size(); addEventListener('resize', size);

    // scroll zoom geometry (desktop)
    let base = null;
    const measure = () => {
      win.style.transform = ''; frame.style.borderRadius = '';
      const pr = pin.getBoundingClientRect(), wr = win.getBoundingClientRect();
      base = { cx: wr.left - pr.left + wr.width / 2, cy: wr.top - pr.top + wr.height / 2, w: wr.width, h: wr.height, r: parseFloat(getComputedStyle(frame).borderTopLeftRadius) };
    };
    const zoomOn = () => !reduce && root.classList.contains('motion') && innerWidth >= 961;
    addEventListener('resize', () => { base = null; });

    let mx = 0, my = 0, tmx = 0, tmy = 0, pz = 0;
    if (fine) pin.addEventListener('pointermove', e => { const r = pin.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width - .5; tmy = (e.clientY - r.top) / r.height - .5; });
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    let last = performance.now();
    const frameLoop = now => {
      const dt = Math.min(50, now - last) / 16.67; last = now;
      const r = hx.getBoundingClientRect(), vh = innerHeight;
      const visible = r.bottom > 0 && r.top < vh;
      if (visible) {
        mx += (tmx - mx) * .05; my += (tmy - my) * .05;
        // scroll progress through the pinned section
        let p = 0;
        if (zoomOn()) {
          if (!base) measure();
          p = Math.max(0, Math.min(1, -r.top / (r.height - vh)));
        }
        pz += (p - pz) * .12;
        const e = ease(pz);
        if (zoomOn() && base) {
          const s = Math.max(W / base.w, H / base.h) * 1.03;
          const dx = (W / 2 - base.cx) * e, dy = (H / 2 - base.cy) * e;
          win.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${(1 + (s - 1) * e).toFixed(4)})`;
          frame.style.borderRadius = `${(base.r * (1 - e)).toFixed(1)}px ${(base.r * (1 - e)).toFixed(1)}px ${(26 * (1 - e)).toFixed(1)}px ${(26 * (1 - e)).toFixed(1)}px`;
          const fade = Math.max(0, 1 - pz * 2.4);
          text.style.opacity = fade.toFixed(3); text.style.transform = `translate3d(${(-60 * pz).toFixed(1)}px,${(-40 * pz).toFixed(1)}px,0)`;
          nav.style.opacity = Math.max(0, 1 - pz * 3).toFixed(3);
          if (badge) badge.style.opacity = Math.max(0, 1 - pz * 3).toFixed(3);
        }
        // specks: twinkle, drift, rush outward from the window on slide change and while zooming
        warp += (0 - warp) * .035 * dt;
        const speed = (warp * 9 + pz * 14) * dt;
        const ox = base ? base.cx : W * .66, oy = base ? base.cy : H * .5;
        ctx.clearRect(0, 0, W, H);
        for (const st of stars) {
          if (!paused) st.tw += .03 * dt;
          if (!reduce) {
            if (!paused) st.y -= (.08 + st.z * .18) * dt;
            if (speed > .01) { const vx = st.x - ox, vy = st.y - oy, d = Math.hypot(vx, vy) || 1; st.x += vx / d * speed * (.4 + st.z); st.y += vy / d * speed * (.4 + st.z); }
            if (st.y < -4 || st.x < -4 || st.x > W + 4 || st.y > H + 4) {
              if (speed > .5) { st.x = ox + (Math.random() - .5) * 120; st.y = oy + (Math.random() - .5) * 90; }
              else { st.x = Math.random() * W; st.y = H + 4; }
            }
          }
          const px = st.x + mx * -30 * st.z, py = st.y + my * -22 * st.z;
          const a = (.25 + .55 * st.z) * (.6 + .4 * Math.sin(st.tw));
          const rad = .5 + st.z * 1.3;
          ctx.fillStyle = `rgba(${st.c},${a.toFixed(3)})`;
          if (speed > .6) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = rad; const vx = px - ox, vy = py - oy, d = Math.hypot(vx, vy) || 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - vx / d * speed * 2.2, py - vy / d * speed * 2.2); ctx.stroke(); }
          else { ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.283); ctx.fill(); }
        }
      }
      if (!reduce) requestAnimationFrame(frameLoop);
    };
    requestAnimationFrame(frameLoop);
  }
}
