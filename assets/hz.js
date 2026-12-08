/* Hero: places the headline just above the row of heads, runs the entrance,
   and on desktop pushes the camera in while the headline scatters into letters. */
(() => {
  const hz = document.querySelector('.hz');
  if (!hz) return;
  {
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const scene = hz.querySelector('.hz-scene'), head = hz.querySelector('.hz-head'), title = hz.querySelector('.hz-title');
    const layers = [...hz.querySelectorAll('.hz-bg, .hz-fg, .hz-wash')];
    const bar = hz.querySelector('.hz-bar'), bgImg = hz.querySelector('.hz-bg');
    const IW = 1400, IH = 934, POSY = 0.62, HEADS = 432;   // photo size, vertical crop position, y of the head row in the photo

    // keep the headline's baseline just above the heads, whatever the screen shape
    const fit = () => {
      title.style.fontSize = '';
      const avail = head.clientWidth, need = Math.max(...[...title.querySelectorAll('.w1, .hz-l2')].map(e => e.scrollWidth + e.offsetLeft));
      if (need > avail) title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * avail / need * 0.98).toFixed(1) + 'px';
    };
    const size = () => {
      if (innerWidth >= 900) {
        const need = head.offsetTop + head.offsetHeight + 40;   // headline + chips always fit inside the photo area
        scene.style.height = Math.max(560, need, Math.min(1000, innerHeight - hz.getBoundingClientRect().top - scrollY)) + 'px';
      }
      else scene.style.height = '';
    };
    const place = () => {
      size(); fit();
      const W = scene.clientWidth, H = scene.clientHeight;
      const sc = Math.max(W / IW, H / IH), oy = (H - IH * sc) * POSY;
      const headY = oy + HEADS * sc;
      head.style.setProperty('--hz-bottom', Math.max(12, H - headY + (W < 900 ? 4 : 0)).toFixed(1) + 'px');
    };
    place(); addEventListener('resize', place); document.addEventListener('click', e => { if (e.target.closest('.lang button')) setTimeout(place, 40); });

    // entrance
    if (root.classList.contains('motion')) {
      const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
      const pic = bgImg.complete ? Promise.resolve() : new Promise(r => { bgImg.onload = r; bgImg.onerror = r; });
      Promise.race([Promise.all([fonts, pic]), new Promise(r => setTimeout(r, 1500))]).then(() => { place(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded'))); });
    }
    if (reduce || !root.classList.contains('motion')) return;

    // scattered-letter copy of the headline (decorative; rebuilt if the language changes)
    let scatter = null, built = '';
    const build = () => {
      if (scatter) scatter.remove();
      scatter = document.createElement('div'); scatter.className = 'hz-scatter'; scatter.setAttribute('aria-hidden', 'true');
      const hr = head.getBoundingClientRect();
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      let n; const range = document.createRange();
      while ((n = walker.nextNode())) {
        const cs = getComputedStyle(n.parentElement);
        for (let i = 0; i < n.length; i++) {
          const ch = n.data[i]; if (!ch.trim()) continue;
          range.setStart(n, i); range.setEnd(n, i + 1);
          const r = range.getBoundingClientRect();
          const el = document.createElement('i'); el.textContent = ch;
          el.style.cssText = `left:${(r.left - hr.left).toFixed(1)}px;top:${(r.top - hr.top).toFixed(1)}px;font:${cs.font};letter-spacing:${cs.letterSpacing};color:${cs.color};-webkit-text-stroke:${cs.webkitTextStroke || '0'};text-shadow:${cs.textShadow}`;
          const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 380;
          el.dataset.dx = (Math.cos(ang) * dist).toFixed(1); el.dataset.dy = (Math.sin(ang) * dist - 160).toFixed(1); el.dataset.r = (Math.random() * 140 - 70).toFixed(1);
          scatter.appendChild(el);
        }
      }
      head.appendChild(scatter); built = title.textContent; scatter.hidden = true;
    };

    let p = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
    if (fine) scene.addEventListener('pointermove', e => { const r = scene.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width - .5; tmy = (e.clientY - r.top) / r.height - .5; });
    const loop = () => {
      const r = hz.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom > 0 && r.top < vh) {
        const desktop = innerWidth >= 900;
        const target = desktop ? Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - (vh - 76)))) : 0;
        p += (target - p) * .1; mx += (tmx - mx) * .06; my += (tmy - my) * .06;
        if (root.classList.contains('loaded')) {
          const cam = `translate3d(${(mx * -10).toFixed(2)}px,${(my * -6 - p * 30).toFixed(2)}px,0) scale(${(1 + p * .14).toFixed(4)})`;
          layers.forEach(l => { l.style.transition = 'none'; l.style.transform = cam; });
          head.style.transform = `translate3d(${(mx * -26).toFixed(2)}px,${(my * -14 - p * 90).toFixed(2)}px,0)`;
          bar.style.opacity = Math.max(0, 1 - p * 2.2).toFixed(3);
          // headline breaks into letters as the visitor scrolls on
          if (desktop && p > .02) {
            if (!scatter || built !== title.textContent) build();
            scatter.hidden = false; title.style.visibility = 'hidden';
            const e = p * p * (3 - 2 * p);
            scatter.childNodes.forEach(el => { el.style.transform = `translate3d(${(el.dataset.dx * e).toFixed(1)}px,${(el.dataset.dy * e).toFixed(1)}px,0) rotate(${(el.dataset.r * e).toFixed(1)}deg)`; el.style.opacity = Math.max(0, 1 - e * 1.4).toFixed(3); });
          } else if (scatter) { scatter.hidden = true; title.style.visibility = ''; }
        }
      }
      requestAnimationFrame(loop);
    };
    // the entrance uses CSS transitions; take over only once it has finished
    setTimeout(() => requestAnimationFrame(loop), 2700);
    addEventListener('resize', () => { if (scatter) { scatter.remove(); scatter = null; } });
  }
})();
