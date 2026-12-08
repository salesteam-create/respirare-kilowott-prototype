{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* header border + mobile sticky CTA */
  const top = $('.top'), mcta = $('.mcta');
  const onScroll = () => {
    const y = window.scrollY;
    top && top.classList.toggle('scrolled', y > 8);
    if (mcta) {
      const forms = $$('[data-hide-mcta]');
      const overForm = forms.some(f => { const r = f.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      mcta.classList.toggle('show', y > 500 && !overForm);
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const mb = $('.menu-btn'), mn = $('.mnav');
  if (mb && mn) {
    mb.addEventListener('click', () => { const o = mn.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
    $$('a', mn).forEach(a => a.addEventListener('click', () => mn.classList.remove('open')));
  }

  /* price indication (sample figures, to be replaced with Respirare's real price list) */
  const estimate = f => {
    const d = new FormData(f);
    const svc = d.getAll('tjeneste');
    const form = d.get('selskapsform') || 'AS';
    const bilag = +(d.get('bilag') || 50);
    const ans = +(d.get('ansatte') || 0);
    let m = form === 'ENK' ? 1490 : 2490;
    m += Math.max(0, bilag - 30) * 22;
    if (svc.includes('Lønn')) m += 390 + ans * 145;
    if (svc.includes('CFO-rådgivning')) m += 2500;
    if (svc.includes('HR og HMS')) m += 1200;
    const lo = Math.round(m * 0.9 / 100) * 100, hi = Math.round(m * 1.15 / 100) * 100;
    const nf = n => n.toLocaleString('nb-NO');
    return `kr ${nf(lo)} – ${nf(hi)}`;
  };

  /* multi-step + single-step lead forms */
  $$('form.lf').forEach(f => {
    const steps = $$('.stp', f), bars = $$('.prog i', f);
    let i = 0;
    const show = n => {
      steps.forEach((s, k) => s.hidden = k !== n);
      bars.forEach((b, k) => b.classList.toggle('on', k <= n));
      i = n;
      const est = $('[data-estimate]', steps[n]);
      if (est) est.textContent = estimate(f);
    };
    const valid = () => {
      const s = steps[i] || f;
      let ok = true;
      $$('[required]', s).forEach(el => {
        const good = el.type === 'checkbox' ? el.checked : el.checkValidity();
        el.setAttribute('aria-invalid', !good);
        el.style.borderColor = good ? '' : '#c0392b';
        if (!good) ok = false;
      });
      $$('[data-need]', s).forEach(g => {
        const has = $$('input:checked', g).length > 0;
        const e = $('.err[data-for="' + g.dataset.need + '"]', s);
        if (e) e.classList.toggle('show', !has);
        if (!has) ok = false;
      });
      return ok;
    };
    if (steps.length) show(0);
    f.addEventListener('click', e => {
      const t = e.target.closest('[data-next],[data-back]');
      if (!t) return;
      e.preventDefault();
      if (t.hasAttribute('data-back')) return show(Math.max(0, i - 1));
      if (valid()) show(Math.min(steps.length - 1, i + 1));
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!valid()) return;
      const name = (new FormData(f).get('navn') || '').toString().split(' ')[0];
      const box = f.closest('.form-card');
      const done = document.createElement('div');
      done.className = 'done';
      done.innerHTML = '<div class="ok"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12.5l4.5 4.5L19 7"/></svg></div><h3></h3><p>Du får en bekreftelse på e-post, og en autorisert regnskapsfører tar kontakt med deg.</p><p style="font-size:13px">Prototype: ingenting er sendt. I ferdig løsning går skjemaet rett inn i CRM med kilde (Google Ads, organisk, LinkedIn).</p>';
      done.querySelector('h3').textContent = name ? `Takk, ${name}!` : 'Takk for henvendelsen!';
      f.replaceWith(done);
      window.respirareI18n?.apply(done);
      box && box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $$('input,select', f).forEach(el => el.addEventListener('input', () => { el.style.borderColor = ''; $$('.err', f).forEach(e => e.classList.remove('show')); }));
  });

  /* "one partner" hub diagram */
  const hub = $('#hub');
  if (hub) {
    const items = [
      ['Regnskap', 'Løpende bokføring'], ['Lønn', 'Lønn og A-melding'], ['Årsoppgjør', 'Skatt og årsregnskap'],
      ['CFO Partner', 'Rådgivning og styring'], ['HR og HMS', 'Personal og arbeidsmiljø'], ['ERP og systemer', 'Business Central m.fl.']
    ];
    const icons = [
      '<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>',
      '<rect x="3" y="7" width="18" height="12" rx="2.5"/><path d="M16 13h2M3 10h18"/>',
      '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M8.5 15l2 2 4-4"/>',
      '<path d="M4 20V10M10 20V5M16 20v-7M21 20H3"/>',
      '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.7-3.4 3-5.3 6-5.3s5.3 1.9 6 5.3"/><path d="M16 5a3 3 0 010 6M18 14c1.8.6 2.8 2.3 3.2 4.8"/>',
      '<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>'
    ];
    let geo = null;
    // label backgrounds follow the (possibly translated) text width
    const fitPills = () => hub.querySelectorAll('.hub-node').forEach(g => {
      const t = g.querySelector('.hub-lbl'), r = g.querySelector('.hub-lblbg');
      if (!t || !r) return;
      const w = t.getComputedTextLength() + 20;
      r.setAttribute('width', w.toFixed(1)); r.setAttribute('x', (+t.getAttribute('x') - w / 2).toFixed(1));
    });
    const draw = () => {
      const W = hub.clientWidth, H = hub.clientHeight, cx = W / 2, cy = H / 2;
      const small = W < 460;
      const nr = small ? 21 : 30;                         // node circle radius
      const fs = small ? 11.5 : 14;                       // label size
      const lblH = fs + 12, halfLbl = (small ? 15 : 16) * fs * 0.3;
      const R = Math.min((W / 2 - halfLbl - 4) / 0.866, H / 2 - nr - lblH - 14, small ? 130 : 210);
      const cr = R * (small ? 0.3 : 0.27);
      let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const P = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const ang = k => -Math.PI / 2 + k * Math.PI / 3;
      let s = '<defs>'
        + '<radialGradient id="nCore" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fbbfa8"/><stop offset=".55" stop-color="#f58358"/><stop offset="1" stop-color="#cf5d36"/></radialGradient>'
        + '<radialGradient id="nGlow"><stop offset="0" stop-color="#f58358" stop-opacity=".45"/><stop offset=".45" stop-color="#f58358" stop-opacity=".12"/><stop offset="1" stop-color="#f58358" stop-opacity="0"/></radialGradient>'
        + '<radialGradient id="nSage"><stop offset="0" stop-color="#c9d4bf" stop-opacity=".22"/><stop offset="1" stop-color="#c9d4bf" stop-opacity="0"/></radialGradient>'
        + '<filter id="nBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>'
        + '<filter id="nSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>'
        + '</defs>';
      // bokeh backdrop
      s += '<g class="net-bokeh" filter="url(#nBlur)">';
      for (let i = 0; i < (small ? 22 : 40); i++) {
        const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * (small ? 7 : 11), warm = rnd() < .3;
        s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${warm ? '#f58358' : '#c9d4bf'}" opacity="${(.05 + rnd() * .14).toFixed(2)}"/>`;
      }
      s += '</g>';
      s += `<circle cx="${cx}" cy="${cy}" r="${(R * 1.25).toFixed(1)}" fill="url(#nSage)"/>`;
      // rings
      s += `<circle class="net-ring" cx="${cx}" cy="${cy}" r="${(R * 1.14).toFixed(1)}" stroke-dasharray="1 7"/>`;
      s += `<circle class="net-ring" cx="${cx}" cy="${cy}" r="${R.toFixed(1)}"/>`;
      s += `<circle class="net-ring warm spin" cx="${cx}" cy="${cy}" r="${(R * 0.68).toFixed(1)}" stroke-dasharray="2 9"/>`;
      s += `<circle class="net-ring" cx="${cx}" cy="${cy}" r="${(cr * 1.55).toFixed(1)}"/>`;
      s += `<circle class="net-ring warm spin rev" cx="${cx}" cy="${cy}" r="${(cr * 1.28).toFixed(1)}" stroke-dasharray="14 6 2 6"/>`;
      // network: spokes, inner web and outer chords
      s += '<g class="net-lines">';
      const mid = R * 0.68;
      for (let k = 0; k < 6; k++) {
        const [x, y] = P(R - nr, ang(k)), [ix, iy] = P(cr * 1.28, ang(k));
        s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${ix.toFixed(1)}" y2="${iy.toFixed(1)}"/>`;
        const [m1x, m1y] = P(mid, ang(k) + Math.PI / 6), [m2x, m2y] = P(mid, ang(k + 1) - Math.PI / 6);
        const [ax, ay] = P(R, ang(k)), [bx, by] = P(R, ang(k + 1));
        s += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} L${m1x.toFixed(1)} ${m1y.toFixed(1)}"/>`;
        s += `<path d="M${bx.toFixed(1)} ${by.toFixed(1)} L${m2x.toFixed(1)} ${m2y.toFixed(1)}"/>`;
      }
      s += '</g>';
      // light travelling inward along each spoke
      s += '<g class="net-flow">';
      for (let k = 0; k < 6; k++) {
        const [x, y] = P(R - nr, ang(k)), [ix, iy] = P(cr * 1.28, ang(k));
        s += `<line pathLength="100" style="--d:${(k * .55).toFixed(2)}s" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${ix.toFixed(1)}" y2="${iy.toFixed(1)}"/>`;
      }
      s += '</g>';
      // junction sparks
      s += '<g class="net-sparks">';
      for (let k = 0; k < 12; k++) {
        const [x, y] = P(k % 2 ? R * 0.68 : R * 1.14, ang(0) + k * Math.PI / 6 + (k % 2 ? 0 : Math.PI / 12));
        const warm = k % 3 === 0;
        s += `<circle class="${warm ? 'w' : ''}" style="--d:${(k * .37).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${warm ? 3.2 : 2.2}"/>`;
      }
      s += '</g>';
      // service nodes
      s += `<g class="hub-orbit" data-cx="${cx}" data-cy="${cy}">`;
      items.forEach(([t], k) => {
        const [x, y] = P(R, ang(k));
        const is = nr * 0.95 / 24;
        s += `<g class="hub-node" data-k="${k}">`;
        s += `<circle class="hub-halo2" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(nr + 7).toFixed(1)}"/>`;
        s += `<circle class="hub-c" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${nr}"/>`;
        s += `<g class="hub-ic" transform="translate(${(x - 12 * is).toFixed(1)} ${(y - 12 * is).toFixed(1)}) scale(${is.toFixed(3)})">${icons[k]}</g>`;
        const ly = y + nr + 10;
        s += `<rect class="hub-lblbg" x="${(x - 50).toFixed(1)}" y="${ly.toFixed(1)}" width="100" height="${lblH}" rx="${lblH / 2}"/>`;
        s += `<text class="hub-lbl" x="${x.toFixed(1)}" y="${(ly + lblH / 2 + fs * .35).toFixed(1)}" text-anchor="middle" style="font-size:${fs}px">${t}</text>`;
        s += '</g>';
      });
      s += '</g>';
      // core
      s += '<g class="hub-core">';
      s += `<circle cx="${cx}" cy="${cy}" r="${(cr * 2.6).toFixed(1)}" fill="url(#nGlow)"/>`;
      s += `<circle class="hub-halo h1" cx="${cx}" cy="${cy}" r="${(cr * 1.1).toFixed(1)}"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${cr.toFixed(1)}" fill="url(#nCore)"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${(cr * .82).toFixed(1)}" fill="none" stroke="rgb(255 255 255 / .35)" stroke-width="1"/>`;
      s += `<text x="${cx}" y="${cy - 1}" text-anchor="middle" fill="#20120a" style="font-size:${small ? 11.5 : 15}px;font-weight:700">Din bedrift</text>`;
      s += `<text x="${cx}" y="${cy + (small ? 13 : 17)}" text-anchor="middle" fill="#4a2414" style="font-size:${small ? 9 : 11.5}px;font-weight:500">én kontaktperson</text>`;
      s += '</g>';
      hub.querySelector('svg').innerHTML = s;
      window.respirareI18n?.apply(hub);
      fitPills();
    };
    document.addEventListener('click', e => { if (e.target.closest('.lang button')) setTimeout(fitPills, 30); });
    const hubRO = new ResizeObserver(draw); hubRO.observe(hub);
  }

  /* landing page message match: #stavanger, #linkedin, #kristiansand */
  const lp = $('[data-lp]');
  if (lp) {
    const variants = {
      kristiansand: { city: 'Kristiansand', h: 'Regnskapsfører i Kristiansand med fast pris og fast kontaktperson' },
      stavanger: { city: 'Stavanger', h: 'Regnskapsfører i Stavanger med fast pris og fast kontaktperson' },
      linkedin: { city: 'Agder og Rogaland', h: 'Mer tid til å lede. Vi tar regnskapet, lønnen og tallene.' }
    };
    const apply = () => {
      const v = variants[location.hash.slice(1)] || variants.kristiansand;
      $$('[data-city]').forEach(el => el.textContent = v.city);
      const h = $('[data-headline]'); if (h) h.textContent = v.h;
      $$('[data-variant]').forEach(b => b.setAttribute('aria-pressed', b.getAttribute('href') === '#' + (location.hash.slice(1) || 'kristiansand')));
    };
    addEventListener('hashchange', () => { apply(); window.respirareI18n?.apply(document.body); }); apply();
  }

  /* "room to grow" rows pre-select the topic in the consultation form */
  $$('[data-topic]').forEach(a => a.addEventListener('click', () => {
    const r = document.querySelector('input[name="tema"][value="' + a.dataset.topic + '"]');
    if (r) r.checked = true;
  }));
}
