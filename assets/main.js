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
    // labels sit in pills under each disc; widths follow the (possibly translated) text
    const fitPills = () => hub.querySelectorAll('.hub-node').forEach(g => {
      const ts = [...g.querySelectorAll('text')], rect = g.querySelector('.hub-pill');
      if (!rect || !ts.length) return;
      const w = Math.max(...ts.map(t => t.getComputedTextLength())) + 26;
      rect.setAttribute('width', w.toFixed(1)); rect.setAttribute('x', (+rect.dataset.cx - w / 2).toFixed(1));
    });
    const draw = () => {
      const W = hub.clientWidth, H = hub.clientHeight, cx = W / 2, cy = H / 2;
      const small = W < 420, m = Math.min(W, H);
      const rd = Math.max(22, m * 0.052);                 // icon disc radius
      const ph = small ? 26 : 44;                          // pill height
      const R = Math.min(m / 2 - rd - ph - 14, W / 2 - (small ? 58 : 92));
      const cr = small ? m * 0.1 : Math.max(44, m * 0.125);                  // centre sun radius
      let s = '<defs><radialGradient id="hubSun" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f9a888"/><stop offset=".6" stop-color="#f58358"/><stop offset="1" stop-color="#d9653c"/></radialGradient>'
        + '<radialGradient id="hubGlow"><stop offset="0" stop-color="#f58358" stop-opacity=".35"/><stop offset="1" stop-color="#f58358" stop-opacity="0"/></radialGradient></defs>';
      s += `<circle cx="${cx}" cy="${cy}" r="${(cr * 2.6).toFixed(1)}" fill="url(#hubGlow)"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgb(243 239 231 / .16)" stroke-dasharray="2 7" stroke-linecap="round"/>`;
      const pts = items.map((it, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / items.length; return [cx + R * Math.cos(a), cy + R * Math.sin(a), it]; });
      // clock dial between the sun and the orbit
      const t1 = R - rd - 12;
      let ticks = '';
      for (let k = 0; k < 60; k++) {
        const ang = k * Math.PI / 30, major = k % 5 === 0;
        const r0 = major ? t1 - 12 : t1 - 6;
        ticks += `<line x1="${(cx + r0 * Math.cos(ang)).toFixed(1)}" y1="${(cy + r0 * Math.sin(ang)).toFixed(1)}" x2="${(cx + t1 * Math.cos(ang)).toFixed(1)}" y2="${(cy + t1 * Math.sin(ang)).toFixed(1)}" stroke="rgb(243 239 231 / ${major ? .42 : .14})" stroke-width="${major ? 1.8 : 1}" stroke-linecap="round"/>`;
      }
      s += `<g class="hub-dial">${ticks}</g>`;
      // clock hand
      const hl = t1 - 16;
      s += `<g class="hub-hand"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${(cy - hl).toFixed(1)}" stroke="#f58358" stroke-width="2" stroke-linecap="round"/><circle cx="${cx}" cy="${(cy - hl).toFixed(1)}" r="4.5" fill="#f58358"/></g>`;
      s += `<g class="hub-orbit" data-cx="${cx}" data-cy="${cy}">`;
      pts.forEach(([x, y]) => s += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgb(243 239 231 / .1)" stroke-width="1"/>`);
      pts.forEach(([x, y, [t, sub]], k) => {
        const py = y + rd + 8;
        s += `<g class="hub-node" style="--i:${k}" data-a="${(-90 + k * 360 / items.length)}">`;
        s += `<circle class="hub-disc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rd.toFixed(1)}"/>`;
        const sc = (rd * 1.05 / 24).toFixed(3);
        s += `<g class="hub-ico" transform="translate(${(x - rd * 0.525).toFixed(1)} ${(y - rd * 0.525).toFixed(1)}) scale(${sc})">${icons[k]}</g>`;
        s += `<rect class="hub-pill" data-cx="${x.toFixed(1)}" x="${(x - 60).toFixed(1)}" y="${py.toFixed(1)}" width="120" height="${ph}" rx="${ph / 2}"/>`;
        s += `<text class="hub-t" x="${x.toFixed(1)}" y="${(py + (small ? 17 : 19)).toFixed(1)}" text-anchor="middle">${t}</text>`;
        if (!small) s += `<text class="hub-s" x="${x.toFixed(1)}" y="${(py + 35).toFixed(1)}" text-anchor="middle">${sub}</text>`;
        s += `</g>`;
      });
      s += `</g>`;
      // the sun: halo rings that breathe, then the core
      s += `<g class="hub-core">`;
      s += `<circle class="hub-halo h1" cx="${cx}" cy="${cy}" r="${(cr * 1.22).toFixed(1)}"/><circle class="hub-halo h2" cx="${cx}" cy="${cy}" r="${(cr * 1.45).toFixed(1)}"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="${cr.toFixed(1)}" fill="url(#hubSun)"/>`;
      s += `<text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#20120a" style="font-size:${small ? 11.5 : 16}px;font-weight:700">Din bedrift</text>`;
      s += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#3a1d0c" style="font-size:${small ? 9.5 : 13}px;font-weight:500">én kontaktperson</text>`;
      s += `</g>`;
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
