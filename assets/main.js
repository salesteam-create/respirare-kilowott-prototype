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
    const draw = () => {
      const W = hub.clientWidth, H = hub.clientHeight, cx = W / 2, cy = H / 2;
      const nr = Math.max(44, Math.min(W, H) * 0.115), R = Math.min(W, H) / 2 - nr - 4;
      const small = W < 420;
      let s = `<circle class="breath" cx="${cx}" cy="${cy}" r="${R * 0.62}" fill="none" stroke="#c9d4bf" stroke-opacity=".35" stroke-width="1.5"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgb(255 255 255 / .14)" stroke-dasharray="3 6"/>`;
      const pts = items.map((it, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / items.length; return [cx + R * Math.cos(a), cy + R * Math.sin(a), it]; });
      // clock dial: 60 ticks between the centre and the orbit, 12 of them longer
      const t0 = nr * 1.25 + 14, t1 = R - nr - 10;
      let ticks = '';
      for (let k = 0; k < 60; k++) {
        const ang = k * Math.PI / 30, major = k % 5 === 0;
        const r0 = major ? t1 - 14 : t1 - 7, x0 = cx + r0 * Math.cos(ang), y0 = cy + r0 * Math.sin(ang), x1 = cx + t1 * Math.cos(ang), y1 = cy + t1 * Math.sin(ang);
        ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="rgb(243 239 231 / ${major ? .5 : .2})" stroke-width="${major ? 2 : 1}" stroke-linecap="round"/>`;
      }
      s += `<g class="hub-dial">${ticks}</g>`;
      s += `<g class="hub-orbit" data-cx="${cx}" data-cy="${cy}">`;
      pts.forEach(([x, y]) => s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgb(255 255 255 / .22)" stroke-width="1.5"/>`);
      pts.forEach(([x, y, [t, sub]], k) => {
        s += `<g class="hub-node" style="--i:${k}" data-a="${(-90 + k * 360 / items.length)}">`;
        s += `<circle cx="${x}" cy="${y}" r="${nr}" fill="#3d4538" stroke="rgb(255 255 255 / .2)"/>`;
        s += `<text x="${x}" y="${y + (small ? 5 : -2)}" text-anchor="middle" fill="#f3efe7" style="font-size:${small ? 12.5 : 14.5}px">${t}</text>`;
        if (!small) s += `<text x="${x}" y="${y + 17}" text-anchor="middle" fill="#d3ccbf" style="font-weight:400;font-size:12px">${sub}</text>`;
        s += `</g>`;
      });
      s += `</g>`;
      const cr = nr * 1.25;
      // clock hand: from the centre to just inside the orbit, with a coral tip
      s += `<g class="hub-hand"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - (R - nr - 4)}" stroke="#f58358" stroke-width="2" stroke-linecap="round"/><circle cx="${cx}" cy="${cy - (R - nr - 4)}" r="5" fill="#f58358"/></g>`;
      s += `<g class="hub-core">`;
      s += `<circle cx="${cx}" cy="${cy}" r="${cr}" fill="#f58358"/>`;
      s += `<text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#20120a" style="font-size:${small ? 13 : 16}px;font-weight:700">Din bedrift</text>`;
      s += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#3a1d0c" style="font-size:${small ? 11.5 : 13}px;font-weight:500">én kontaktperson</text>`;
      s += `</g>`;
      hub.querySelector('svg').innerHTML = s;
      window.respirareI18n?.apply(hub);
    };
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
