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
  // background videos stay still for visitors who prefer reduced motion
  if (reduce) document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

  /* ---------- decorative layers (visual only, aria-hidden) ---------- */
  const hero = $('.hero');
  if (hero) {
    const glow = document.createElement('div'); glow.className = 'm-glow'; glow.setAttribute('aria-hidden', 'true'); hero.prepend(glow);
    const vis = $('.hero-stage', hero) || $('.hero-visual', hero);
    if (vis) {
      ['m-back'].forEach(c => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); vis.prepend(d); });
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
      }));
      const img = $('.hero-photo img', hero);
      const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
      const pic = img && !img.complete ? new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); }) : Promise.resolve();
      Promise.race([Promise.all([fonts, pic]), new Promise(r => setTimeout(r, 1400))]).then(go);
    }


    /* ================= living details ================= */
    // client logos: a slow, endless ribbon (pauses on hover)
    $$('.logos').forEach(box => {
      const items = [...box.children];
      if (!items.length) return;
      const g1 = document.createElement('div'); g1.className = 'm-group'; items.forEach(i => g1.appendChild(i));
      const g2 = g1.cloneNode(true); g2.setAttribute('aria-hidden', 'true'); $$('img', g2).forEach(i => i.alt = '');
      const track = document.createElement('div'); track.className = 'm-track'; track.append(g1, g2);
      box.appendChild(track); box.classList.add('m-marquee');
      const lbl = box.parentElement.querySelector(':scope > span');
      const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'm-pause'; pb.setAttribute('aria-pressed', 'false'); pb.setAttribute('aria-label', 'Pause animasjon');
      pb.innerHTML = '<span aria-hidden="true">❚❚</span>';
      pb.addEventListener('click', () => { const on = box.classList.toggle('paused'); pb.setAttribute('aria-pressed', on); pb.setAttribute('aria-label', on ? 'Spill av animasjon' : 'Pause animasjon'); pb.firstChild.textContent = on ? '▶' : '❚❚'; window.respirareI18n?.apply(pb.parentElement); });
      /* pause button removed on request; the ribbon still pauses on hover */
    });

    // accounting panel: let the photo break out above the card
    $$('.svc.feature > img, .svc.feature > video').forEach(img => {
      const wrap = document.createElement('div'); wrap.className = 'm-imgwrap';
      img.replaceWith(wrap); wrap.appendChild(img);
    });

    // hero scroll cue
    if (hero) { const cue = document.createElement('div'); cue.className = 'm-cue'; cue.setAttribute('aria-hidden', 'true'); cue.innerHTML = '<i></i>'; hero.appendChild(cue); }

    // switching process: a coral line fills across the steps while scrolling
    const stepRails = $$('.steps').map(st => {
      const line = document.createElement('div'); line.className = 'm-line'; line.setAttribute('aria-hidden', 'true'); line.innerHTML = '<i></i>';
      st.appendChild(line);
      return { st, fill: line.firstChild, steps: $$('.step', st), cur: 0, axis: st.classList.contains('vert') ? 'Y' : 'X' };
    });

    // decorative cursor extras (portrait peek, magnetic buttons) are switched off to keep motion focused
    if (false) {
      const peek = document.createElement('div'); peek.className = 'm-peek'; peek.setAttribute('aria-hidden', 'true'); peek.innerHTML = '<img alt="">';
      document.body.appendChild(peek);
      const pimg = peek.firstChild; const pk = { x: 0, y: 0, tx: 0, ty: 0, on: false };
      $$('.g-row').forEach(row => {
        const src = row.querySelector('.g-who img');
        if (!src) return;
        row.addEventListener('pointerenter', e => { pimg.src = src.src; pk.x = pk.tx = e.clientX + 28; pk.y = pk.ty = e.clientY - 100; pk.on = true; peek.classList.add('on'); });
        row.addEventListener('pointermove', e => { pk.tx = e.clientX + 28; pk.ty = e.clientY - 100; });
        row.addEventListener('pointerleave', () => { pk.on = false; peek.classList.remove('on'); });
      });
      const loop = () => {
        if (pk.on || peek.classList.contains('on')) {
          const dx = pk.tx - pk.x;
          pk.x += dx * 0.16; pk.y += (pk.ty - pk.y) * 0.16;
          peek.style.transform = `translate3d(${pk.x.toFixed(1)}px, ${pk.y.toFixed(1)}px, 0) rotate(${Math.max(-8, Math.min(8, dx * 0.12)).toFixed(2)}deg)`;
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);

      // main buttons lean gently toward the cursor
      $$('.hero .btn, .quote-band .btn-act, .cta-band .btn, .consult .btn-act').forEach(b => {
        b.addEventListener('pointermove', e => {
          const r = b.getBoundingClientRect();
          const x = Math.max(-7, Math.min(7, (e.clientX - r.left - r.width / 2) * 0.18));
          const y = Math.max(-5, Math.min(5, (e.clientY - r.top - r.height / 2) * 0.25));
          b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        });
        b.addEventListener('pointerleave', () => { b.style.translate = ''; });
      });
    }

    // step rail progress (own light loop)
    if (stepRails.length) {
      const railLoop = () => {
        const vh = innerHeight;
        stepRails.forEach(rl => {
          const r = rl.st.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          const target = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.55)));
          rl.cur += (target - rl.cur) * 0.08;
          rl.fill.style.transform = `scale${rl.axis}(${rl.cur.toFixed(4)})`;
          rl.steps.forEach((s, i) => s.classList.toggle('reached', rl.cur > i / rl.steps.length + 0.01));
        });
        requestAnimationFrame(railLoop);
      };
      requestAnimationFrame(railLoop);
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
    tag('.sec-head h2, .dark h2, .grow-intro h2, .faq h2, .team h2, .incl h2, .lp-hero h1, .quote-intro h2', 'mask');
    group('.quote-intro', ':scope > *:not(h2)', 'up', 0.1);
    tag('.cine-title', 'mask');
    tag('.cine .kicker', 'fade');
    group('.cine-text', 'p', 'up', 0.1);
    tag('.quote-band .form-card', 'up', 0, 0.15);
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
    tag('.vs-us', 'left', 0, 0.05); tag('.vs-diy', 'right', 0, 0.2); tag('.vs-mid', 'pop', 0, 0.45);
    group('.steps', '.step', 'up', 0.14);
    group('.plans', '.plan', 'up', 0.12);
    // about
    group('.team > div:first-child', ':scope > *:not(h2)', 'up', 0.08);
    group('.figs', ':scope > div', 'up', 0.1);
    // proof, logos
    group('.proof .wrap', ':scope > *', 'fade', 0.1);
    tag('.logos', 'fade', 0, 0.1);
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
        let host = el.parentElement;
        while (host.parentElement && getComputedStyle(host).display === 'contents') host = host.parentElement;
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

    /* ---------- depth: eased parallax, scroll tilt, hover tilt, section curtains, progress bar ---------- */
    const bar = document.createElement('div'); bar.className = 'm-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    const lerp = (a, b, t) => a + (b - a) * t;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // drifting layers: [selector, speed, reference element]
    const drift = [];
    const addDrift = (sel, k, ref = el => el.parentElement) => $$(sel).forEach((el, i) => {
      const kk = typeof k === 'function' ? k(i) : k;
      el.setAttribute('data-px', ''); drift.push({ el, k: kk, ref: ref(el), cur: 0 });
    });
    addDrift('.hero-bg', 0.05, el => el.parentElement);
    addDrift('.h-orb.o1', 0.16, el => el.parentElement); addDrift('.h-orb.o2', -0.1, el => el.parentElement); addDrift('.h-orb.o3', 0.26, el => el.parentElement);
    addDrift('.m-glow', 0.06);
    addDrift('.svc.feature video', -0.05); addDrift('.ref.big img', -0.045); addDrift('.team .ph img', -0.045);
    addDrift('.svc.feature .txt', 0.022, el => el.parentElement); addDrift('.ref.big .ref-txt', 0.02, el => el.parentElement);
    addDrift('.grow-ph', 0.025); addDrift('.incl img', -0.03);
    addDrift('#hub', 0.03);
    addDrift('.cine-bg', -0.1, el => el.parentElement);
    // selected images zoom gently while they cross the screen: [selector, scale entering, scale leaving]
    const zooms = [['.svc.feature video', 1.06, 1], ['.ref.big img', 1.06, 1.16]]
      .flatMap(([sel, a, b]) => $$(sel).map(el => ({ el, a, b, cur: a, ref: el.parentElement })));
    zooms.forEach(z => z.el.style.scale = z.a);
    const heroEl = $('.hero'), heroImg = $('.hero-stage .hero-photo img');
    let hp = 0;

    // tilting panels: scroll tilt (flat when centred) plus pointer tilt
    const tilts = [];
    const addTilt = (sel, sx, sy, hover) => $$(sel).forEach(el => {
      el.setAttribute('data-tilt', ''); const t = { el, sx, sy, hx: 0, hy: 0, rx: 0, ry: 0, ref: el.parentElement };
      tilts.push(t);
      if (hover && fine) {
        el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); t.hx = -((e.clientY - r.top) / r.height - 0.5) * hover; t.hy = ((e.clientX - r.left) / r.width - 0.5) * hover * 1.3; });
        el.addEventListener('pointerleave', () => { t.hx = 0; t.hy = 0; });
      }
    });
    addTilt('.svc.feature', 3, 0, 0);
    addTilt('.ref.big', 3, 0, 0);
    addTilt('.team .ph', 2, -4, 3);
    addTilt('.grow-ph', 2, 4, 3);
    addTilt('#hub', 8, 0, 0);
    addTilt('.incl img', 2, -3, 3);

    // hero stage depth
    const stage = $('.hero-stage');
    const hs = { rx: 0, ry: 0, trx: 0, try: 0, sep: 0, mx: 0, my: 0, tmx: 0, tmy: 0 };
    if (heroEl && fine) {
      heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); hs.tmx = (e.clientX - r.left) / r.width - 0.5; hs.tmy = (e.clientY - r.top) / r.height - 0.5; });
      heroEl.addEventListener('pointerleave', () => { hs.tmx = 0; hs.tmy = 0; });
    }
    if (stage && fine) {
      const vis = stage.parentElement;
      vis.addEventListener('pointermove', e => {
        const r = vis.getBoundingClientRect();
        hs.try = ((e.clientX - r.left) / r.width - 0.5) * 6;
        hs.trx = -((e.clientY - r.top) / r.height - 0.5) * 4;
      });
      vis.addEventListener('pointerleave', () => { hs.trx = 0; hs.try = 0; });
    }

    const curtains = $$('.dark, .cine');
    const frame = () => {
      const vh = innerHeight, small = innerWidth < 760;
      // read phase
      const dTargets = drift.map(d => {
        const r = d.ref.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return null;
        return ((r.top + r.height / 2) - vh / 2) * d.k * (small ? 0.5 : 1);
      });
      const tTargets = tilts.map(t => {
        const r = t.ref.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return null;
        const p = clamp(((r.top + r.height / 2) - vh / 2) / (vh * 0.75), -1, 1);
        const f = small ? 0.5 : 1;
        return [t.sx * p * f + t.hx, t.sy * p * f + t.hy];
      });
      const heroH = stage ? stage.parentElement.getBoundingClientRect() : null;
      const curt = curtains.map(el => el.getBoundingClientRect().top);
      const max = document.documentElement.scrollHeight - vh;
      // write phase (eased)
      drift.forEach((d, i) => {
        const tgt = dTargets[i]; if (tgt === null) return;
        d.cur = lerp(d.cur, tgt, 0.09);
        d.el.style.translate = `0 ${d.cur.toFixed(2)}px`;
      });
      tilts.forEach((t, i) => {
        const tgt = tTargets[i]; if (tgt === null) return;
        t.rx = lerp(t.rx, tgt[0], 0.08); t.ry = lerp(t.ry, tgt[1], 0.08);
        const ang = Math.hypot(t.rx, t.ry);
        t.el.style.rotate = ang < 0.02 ? 'none' : `${(t.rx / ang).toFixed(4)} ${(t.ry / ang).toFixed(4)} 0 ${ang.toFixed(3)}deg`;
      });
      zooms.forEach(z => {
        const r = z.ref.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const prog = clamp((vh - r.top) / (vh + r.height), 0, 1);
        z.cur = lerp(z.cur, z.a + (z.b - z.a) * prog, 0.08);
        z.el.style.scale = z.cur.toFixed(4);
      });
      if (heroEl) {
        const r = heroEl.getBoundingClientRect();
        if (r.bottom > -100) {
          hp = lerp(hp, clamp(-r.top / (r.height * 0.9), 0, 1), 0.09);
          heroEl.style.setProperty('--hp', hp.toFixed(4));
          hs.mx = lerp(hs.mx, hs.tmx, 0.05); hs.my = lerp(hs.my, hs.tmy, 0.05);
          heroEl.style.setProperty('--mx', hs.mx.toFixed(4)); heroEl.style.setProperty('--my', hs.my.toFixed(4));
          if (heroImg) heroImg.style.scale = (1 + hp * 0.06).toFixed(4);
        }
      }
      if (stage && heroH) {
        hs.rx = lerp(hs.rx, hs.trx, 0.07); hs.ry = lerp(hs.ry, hs.try, 0.07);
        hs.sep = lerp(hs.sep, clamp(-heroH.top / (heroH.height * 1.1), 0, 1), 0.09);
        stage.style.setProperty('--rx', hs.rx.toFixed(3) + 'deg');
        stage.style.setProperty('--ry', hs.ry.toFixed(3) + 'deg');
        stage.style.setProperty('--sep', hs.sep.toFixed(4));
      }
      curtains.forEach((el, i) => {
        const p = clamp((vh - curt[i]) / (vh * 0.7), 0, 1);
        const x = ((1 - p) * (small ? 3 : 5)).toFixed(2), rad = small ? 28 : 44;
        el.style.clipPath = p >= 1 ? '' : `inset(0 ${x}% 0 ${x}% round ${rad}px ${rad}px 0 0)`;
      });
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    const onScroll = () => {};


    /* ---------- clock: dial hand ticks round, services orbit the centre, the passed node lights up ---------- */
    const hubEl = $('#hub');
    const cine = $('.cine'), cineTitle = $('.cine-title'), cineImg = $('.cine-bg img');
    let ctx = 0;
    if (hubEl || cine) {
      const start = performance.now();
      const ORBIT = Infinity; // services stay still
      const TICK = 0.5;       // seconds per tick of the hand (60 ticks = 30 s per turn)
      const ease = f => 1 - Math.pow(1 - Math.min(1, f / 0.28), 3);
      const clockFrame = now => {
        const t = (now - start) / 1000, vh = innerHeight;
        const svg = hubEl && hubEl.querySelector('svg');
        const orbit = svg && svg.querySelector('.hub-orbit');
        if (orbit) {
          const r = hubEl.getBoundingClientRect();
          if (r.bottom > -100 && r.top < vh + 100) {
            const cx = orbit.dataset.cx, cy = orbit.dataset.cy;
            const a = (t / ORBIT) * 360;
            const k = Math.floor(t / TICK), h = ((k + ease(t / TICK - k)) * 6) % 360;
            orbit.style.transformBox = 'view-box'; orbit.style.transformOrigin = `${cx}px ${cy}px`; orbit.style.rotate = a.toFixed(3) + 'deg';
            const hand = svg.querySelector('.hub-hand');
            if (hand) { hand.style.transformBox = 'view-box'; hand.style.transformOrigin = `${cx}px ${cy}px`; hand.style.rotate = h.toFixed(2) + 'deg'; }
            svg.querySelectorAll('.hub-node').forEach(n => {
              n.style.rotate = (-a).toFixed(3) + 'deg';
              const na = ((+n.dataset.a + 90 + a) % 360 + 360) % 360;
              const d = Math.abs(((na - h + 540) % 360) - 180);
              n.classList.toggle('lit', Math.floor(t / 2.4) % 6 === +n.dataset.k);
            });
          }
        }
        if (cine && cineTitle) {
          const r = cine.getBoundingClientRect();
          if (r.bottom > 0 && r.top < vh) {
            const p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - vh / 2) / vh));
            ctx = ctx + (p * 90 - ctx) * 0.08;
            cineTitle.style.translate = `${ctx.toFixed(1)}px 0`;
            if (cineImg) cineImg.style.scale = (1.08 + p * 0.05).toFixed(4);
          }
        }
        requestAnimationFrame(clockFrame);
      };
      requestAnimationFrame(clockFrame);
    }

    /* ---------- quote form: confetti when the enquiry is sent ---------- */
    const qcard = $('.quote-band .form-card');
    if (qcard) {
      new MutationObserver(() => {
        if (!qcard.querySelector('.done') || qcard.querySelector('.q-confetti')) return;
        const c = document.createElement('div'); c.className = 'q-confetti'; c.setAttribute('aria-hidden', 'true');
        const cols = ['#f58358', '#c9d4bf', '#2f352c', '#f7a27f', '#e9e3d9'];
        for (let i = 0; i < 46; i++) {
          const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
          const el = document.createElement('i');
          el.style.cssText = `background:${cols[i % cols.length]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 60}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * .12}s;border-radius:${i % 3 ? '2px' : '50%'}`;
          c.appendChild(el);
        }
        qcard.appendChild(c);
        setTimeout(() => c.remove(), 1800);
      }).observe(qcard, { childList: true, subtree: true });
    }

    /* ---------- versus match-up plays once when it scrolls into view ---------- */
    const vsEl = $('.vs');
    if (vsEl) {
      const vio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { vsEl.classList.add('play'); vio.disconnect(); } }), { threshold: 0.3 });
      vio.observe(vsEl);
    }

    /* ---------- smooth scrolling ---------- */
    if (window.Lenis && fine) {
      const lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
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
        // measure from the real scroll position: Lenis's own count can drift after an earlier jump
        lenis.scrollTo(Math.max(0, target.getBoundingClientRect().top + scrollY - 90), { duration: 1.4 });
      });
    }
  }
}
