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
    // each chip = rounded pill with an icon disc and one label; widths follow the (possibly translated) text
    const fitPills = () => {
      if (!geo) return;
      hub.querySelectorAll('.hub-node').forEach(g => {
        const t = g.querySelector('.hub-t'), rect = g.querySelector('.hub-pill'), disc = g.querySelector('.hub-disc'), ico = g.querySelector('.hub-ico');
        if (!t || !rect) return;
        const w = geo.fixed ? geo.maxW : Math.min(geo.maxW, t.getComputedTextLength() + geo.ph + 22);
        const x = +g.dataset.x - w / 2, y = +g.dataset.y - geo.ph / 2;
        rect.setAttribute('x', x.toFixed(1)); rect.setAttribute('y', y.toFixed(1)); rect.setAttribute('width', w.toFixed(1));
        const icx = x + geo.ph / 2, icy = +g.dataset.y;
        disc.setAttribute('cx', icx.toFixed(1)); disc.setAttribute('cy', icy.toFixed(1));
        ico.setAttribute('transform', `translate(${(icx - geo.is * 12).toFixed(1)} ${(icy - geo.is * 12).toFixed(1)}) scale(${geo.is.toFixed(3)})`);
        t.setAttribute('x', (x + geo.ph + 4).toFixed(1));
      });
    };
    const draw = () => {
      const W = hub.clientWidth, H = hub.clientHeight, cx = W / 2, cy = H / 2;
      const small = W < 440, m = Math.min(W, H);
      const ph = small ? 40 : 50;                        // chip height
      const fs = small ? 12.5 : 15;                      // label size
      const estW = 15 * fs * 0.56 + ph + 22;             // widest label ("ERP og systemer")
      const R = Math.max(small ? 100 : 150, Math.min((W / 2 - estW / 2 - 4) / 0.866, H / 2 - ph / 2 - 6));
      const cr = W < 440 ? Math.min(54, W * 0.15) : Math.max(42, Math.min(R * 0.46, m * 0.15));
      geo = { ph, maxW: (W / 2 - 0.866 * R - 4) * 2, is: (ph * 0.36) / 24 };
      let s = '<defs><radialGradient id="hubSun" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#fab49a"/><stop offset=".55" stop-color="#f58358"/><stop offset="1" stop-color="#dc6a42"/></radialGradient>'
        + '<radialGradient id="hubGlow"><stop offset="0" stop-color="#f58358" stop-opacity=".22"/><stop offset="1" stop-color="#f58358" stop-opacity="0"/></radialGradient></defs>';
      // phones: the sun on top, the services in a two-column grid below
      const stack = W < 440, colW = (W - 10) / 2, sunY = stack ? cr + 14 : cy;
      if (stack) { geo.maxW = colW - 6; geo.fixed = true; }
      const pos = k => stack
        ? [colW / 2 + (k % 2) * (colW + 10), sunY + cr + 40 + Math.floor(k / 2) * (ph + 12)]
        : [cx + R * Math.cos(-Math.PI / 2 + k * Math.PI / 3), cy + R * Math.sin(-Math.PI / 2 + k * Math.PI / 3)];
      s += `<circle cx="${cx}" cy="${sunY}" r="${(cr * 2.2).toFixed(1)}" fill="url(#hubGlow)"/>`;
      if (!stack) {
        s += `<circle class="hub-ring" cx="${cx}" cy="${cy}" r="${R.toFixed(1)}"/>`;
        s += `<circle class="hub-ring inner" cx="${cx}" cy="${cy}" r="${(cr + (R - cr) * 0.42).toFixed(1)}"/>`;
      }
      s += `<g class="hub-orbit" data-cx="${cx}" data-cy="${cy}">`;
      items.forEach(([t], k) => {
        const a = -Math.PI / 2 + k * Math.PI * 2 / items.length, [x, y] = pos(k);
        s += `<circle class="hub-dot" cx="${(cx + R * Math.cos(a)).toFixed(1)}" cy="${(cy + R * Math.sin(a)).toFixed(1)}" r="0"/>`;
        s += `<g class="hub-node" style="--i:${k}" data-k="${k}" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}">`;
        s += `<rect class="hub-pill" x="${(x - 70).toFixed(1)}" y="${(y - ph / 2).toFixed(1)}" width="140" height="${ph}" rx="${ph / 2}"/>`;
        s += `<circle class="hub-disc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(ph / 2 - 6).toFixed(1)}"/>`;
        s += `<g class="hub-ico">${icons[k]}</g>`;
        s += `<text class="hub-t" x="${x.toFixed(1)}" y="${(y + fs * 0.36).toFixed(1)}" style="font-size:${fs}px">${t}</text>`;
        s += `</g>`;
      });
      s += `</g>`;
      s += `<g class="hub-core">`;
      s += `<circle class="hub-halo h1" cx="${cx}" cy="${sunY}" r="${(cr * 1.18).toFixed(1)}"/>`;
      s += `<circle cx="${cx}" cy="${sunY}" r="${cr.toFixed(1)}" fill="url(#hubSun)"/>`;
      s += `<text x="${cx}" y="${sunY - 2}" text-anchor="middle" fill="#20120a" style="font-size:${small ? 13 : 17}px;font-weight:700">Din bedrift</text>`;
      s += `<text x="${cx}" y="${sunY + (small ? 15 : 19)}" text-anchor="middle" fill="#4a2414" style="font-size:${small ? 10.5 : 13}px;font-weight:500">én kontaktperson</text>`;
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
