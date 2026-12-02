/* Motion layer for the Respirare prototype: layered hero decor, cinematic reveals,
   parallax, section transitions, hover tilt and smooth scrolling.
   Content, colours and fonts are untouched. Loaded after main.js and i18n.js. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = !reduce && 'IntersectionObserver' in window;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (motion) root.classList.add('motion');

  /* ---------- decorative layers (visual only, aria-hidden) ---------- */
  const hero = $('.hero');
  if (hero) {
    const ns = 'http://www.w3.org/2000/svg';
    const rings = document.createElementNS(ns, 'svg');
    rings.setAttribute('viewBox', '0 0 200 200'); rings.setAttribute('class', 'm-rings'); rings.setAttribute('aria-hidden', 'true');
    rings.innerHTML = '<g><circle cx="100" cy="100" r="98"/><circle cx="100" cy="100" r="78"/><circle class="r-coral" cx="100" cy="100" r="60"/><circle cx="100" cy="100" r="42"/></g>';
    hero.prepend(rings);
    const glow = document.createElement('div'); glow.className = 'm-glow'; glow.setAttribute('aria-hidden', 'true'); hero.prepend(glow);
    const vis = $('.hero-visual', hero);
    if (vis) {
      ['m-back', 'm-frame', 'm-dot'].forEach(c => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); vis.prepend(d); });
    }
  }

  if (motion) {
    /* ---------- hero entrance (homepage) ---------- */
    if (hero) {
      root.classList.add('m-prep'); // apply hidden start states instantly, without a fade-out
      const h1 = $('h1', hero);
      if (h1) {
        [...h1.childNodes].forEach(n => {
          if (n.nodeType === 3 && n.nodeValue.trim()) {
            const line = document.createElement('span'); line.className = 'h-line';
            const inner = document.createElement('span'); line.appendChild(inner);
            n.replaceWith(line); inner.appendChild(n);
          } else if (n.nodeName === 'BR') n.remove();
        });
        $$('.h-line > span', h1).forEach((s, i) => s.style.transitionDelay = (0.25 + i * 0.14) + 's');
      }
      const seq = [$('.kicker', hero), $('.lead', hero), $('.hero-ctas', hero), ...$$('.ticks li', hero)].filter(Boolean);
      seq.forEach((el, i) => { el.classList.add('h-in'); el.style.transitionDelay = (i === 0 ? 0.1 : 0.55 + i * 0.1) + 's'; });
      void root.offsetWidth;
      root.classList.remove('m-prep');
      const go = () => requestAnimationFrame(() => requestAnimationFrame(() => {
        root.classList.add('loaded');
        // after the entrance, let the badge follow the pointer without the entrance delay
        setTimeout(() => $$('.hero .float').forEach(f => f.style.transition = 'opacity .4s ease, translate .7s cubic-bezier(.19,1,.22,1)'), 2600);
      }));
      const img = $('.hero-photo img', hero);
      const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
      const pic = img && !img.complete ? new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }) : Promise.resolve();
      Promise.race([Promise.all([fonts, pic]), new Promise(r => setTimeout(r, 1400))]).then(go);
    }

    /* ---------- scroll reveals ---------- */
    const tag = (sel, kind, step = 0, base = 0) => $$(sel).forEach((el, i) => {
      if (el.hasAttribute('data-r') || el.closest('.hero')) return;
      el.setAttribute('data-r', kind);
      el.style.setProperty('--d', (base + i * step).toFixed(2) + 's');
    });
    const group = (parentSel, childSel, kind, step) => $$(parentSel).forEach(p => {
      $$(childSel, p).forEach((el, i) => {
        if (el.hasAttribute('data-r') || el.closest('.hero')) return;
        el.setAttribute('data-r', kind); el.style.setProperty('--d', (i * step).toFixed(2) + 's');
      });
    });
    // headings and intro text
    tag('.sec-head h2, .dark h2, .grow-intro h2, .faq h2, .team h2, .incl h2, .lp-hero h1', 'mask');
    group('.sec-head', '.lead', 'up', 0);
    $$('.sec-head .lead').forEach(el => el.style.setProperty('--d', '.15s'));
    // landing page hero
    group('.lp-hero .wrap > div:first-child', ':scope > *', 'up', 0.09);
    tag('.lp-hero .form-card', 'right', 0, 0.3);
    // feature blocks
    tag('.svc.feature, .ref.big', 'scale');
    group('.refs', '.ref:not(.big)', 'up', 0.12);
    // room to grow
    group('.grow-intro', ':scope > :not(.grow-ph)', 'up', 0.08);
    tag('.grow-ph, .team .ph, .incl img', 'clip');
    group('.g-list', '.g-row', 'right', 0.07);
    // why, compare, steps, plans
    group('.why', ':scope > div', 'up', 0.1);
    group('.cmp tbody', 'tr', 'left', 0.06);
    group('.steps', '.step', 'up', 0.14);
    group('.plans', '.plan', 'up', 0.12);
    // about
    group('.team > div:first-child', ':scope > *:not(h2)', 'up', 0.08);
    group('.figs', ':scope > div', 'up', 0.1);
    group('.mosaic', ':scope > *', 'pop', 0.035);
    // proof, logos
    group('.proof .wrap', ':scope > *', 'fade', 0.1);
    group('.logos', 'img', 'pop', 0.05);
    tag('.clients .wrap > span', 'fade');
    // faq, contact, footer, landing extras
    group('.faq > div:first-child', ':scope > *:not(h2)', 'up', 0.1);
    group('.faq > div:last-child', 'details', 'up', 0.07);
    group('.consult > div:first-child', ':scope > *:not(h2)', 'up', 0.08);
    tag('.consult .form-card', 'right', 0, 0.15);
    group('.ccards', '.ccard', 'up', 0.1);
    group('.contact-list', ':scope > div', 'up', 0.08);
    group('footer .cols', ':scope > div', 'up', 0.08);
    group('.ben', ':scope > div', 'up', 0.12);
    group('.checks', 'li', 'up', 0.05);
    group('.incl > div', ':scope > *:not(h2)', 'up', 0.08);
    tag('.cta-band', 'up', 0, 0.1);
    tag('.note', 'fade');

    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('in');
      io.unobserve(el);
      // once revealed, hand the element back to its normal transitions so hovers respond instantly
      if (el.hasAttribute('data-r')) {
        const d = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
        setTimeout(() => { el.removeAttribute('data-r'); el.classList.remove('in'); }, 2300 + d * 1000);
      }
      if (el.matches('.figs > div')) countUp($('b', el));
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    // fully masked headings have zero visible area, so watch their container and reveal them through it
    const proxies = new Map();
    $$('[data-r], #hub').forEach(el => {
      if (el.getAttribute('data-r') === 'mask' && el.parentElement) {
        const host = el.parentElement;
        if (!proxies.has(host)) proxies.set(host, []);
        proxies.get(host).push(el);
      } else io.observe(el);
    });
    const pio = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      pio.unobserve(e.target);
      (proxies.get(e.target) || []).forEach(el => {
        el.classList.add('in');
        const d = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
        setTimeout(() => { el.removeAttribute('data-r'); el.classList.remove('in'); }, 2300 + d * 1000);
      });
    }), { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    proxies.forEach((_, host) => pio.observe(host));

    /* ---------- count-up on the about figures (restores the exact text) ---------- */
    function countUp(b) {
      if (!b) return;
      const txt = b.textContent, m = txt.match(/^(\d+)(.*)$/);
      if (!m) return;
      const end = +m[1], t0 = performance.now(), dur = 1400;
      const tick = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        b.textContent = Math.round(end * e) + m[2];
        if (p < 1) requestAnimationFrame(tick); else b.textContent = txt;
      };
      requestAnimationFrame(tick);
    }

    /* ---------- parallax, section curtains, progress bar ---------- */
    const bar = document.createElement('div'); bar.className = 'm-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    const px = [
      ['.hero-photo img', -0.05], ['.m-back', 0.06], ['.m-frame', -0.09], ['.m-rings', 0.14], ['.m-glow', 0.1],
      ['.svc.feature img', -0.07], ['.ref.big img', -0.06], ['.team .ph img', -0.06], ['.grow-ph', 0.04], ['.incl img', -0.04]
    ].flatMap(([s, k]) => $$(s).map(el => { el.setAttribute('data-px', ''); return { el, k }; }));
    $$('.svc.feature img, .ref.big img, .team .ph img').forEach(el => el.style.scale = '1.14');
    const curtains = $$('.dark');
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = innerHeight, small = innerWidth < 760;
      for (const { el, k } of px) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const y = ((r.top + r.height / 2) - vh / 2) * k * (small ? 0.5 : 1);
        el.style.translate = `0 ${y.toFixed(1)}px`;
      }
      for (const el of curtains) {
        const r = el.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.7)));
        const x = ((1 - p) * (small ? 3 : 5)).toFixed(2);
        const rad = small ? 28 : 44;
        el.style.clipPath = p >= 1 ? '' : `inset(0 ${x}% 0 ${x}% round ${rad}px ${rad}px 0 0)`;
      }
      const max = document.documentElement.scrollHeight - vh;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();

    /* ---------- hero depth: gentle tilt following the pointer ---------- */
    const vis = $('.hero-visual');
    if (vis && fine) {
      const photo = $('.hero-photo', vis), back = $('.m-back', vis), frame = $('.m-frame', vis), badge = $('.float', vis);
      let raf = 0;
      vis.addEventListener('pointermove', e => {
        const r = vis.getBoundingClientRect();
        const mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          if (photo) photo.style.transform = `perspective(1100px) rotateY(${(mx * 4).toFixed(2)}deg) rotateX(${(-my * 3).toFixed(2)}deg)`;
          if (back) back.style.rotate = `${(mx * -1.5).toFixed(2)}deg`;
          if (frame) frame.style.rotate = `${(mx * 2).toFixed(2)}deg`;
          if (badge) badge.style.translate = `${(mx * -14).toFixed(1)}px ${(my * -10).toFixed(1)}px`;
        });
      });
      vis.addEventListener('pointerleave', () => {
        if (photo) photo.style.transform = '';
        if (back) back.style.rotate = '';
        if (frame) frame.style.rotate = '';
        if (badge) badge.style.translate = '';
      });
      if (photo) photo.style.transition = 'clip-path 1.6s cubic-bezier(.77,0,.18,1), transform .8s cubic-bezier(.19,1,.22,1)';
    }

    /* ---------- smooth scrolling ---------- */
    if (window.Lenis && fine) {
      const lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1 });
      lenis.on('scroll', onScroll);
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute('href').slice(1);
        const target = id && document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -90, duration: 1.4 });
      });
    }
  }
}
