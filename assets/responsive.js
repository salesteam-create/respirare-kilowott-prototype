/* Mobile menu: open/close icon, height under the header, scroll lock, Escape and outside close. */
(() => {
  const btn = document.querySelector('.menu-btn'), nav = document.querySelector('.mnav'), top = document.querySelector('.top');
  if (!btn || !nav || !top) return;
  btn.innerHTML = '<svg class="i-open" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
    + '<svg class="i-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const sync = () => {
    const open = nav.classList.contains('open');
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Lukk meny' : 'Meny');
    document.body.classList.toggle('menu-open', open);
    document.documentElement.style.setProperty('--hdr', Math.round(top.getBoundingClientRect().bottom) + 'px');
  };
  // main.js toggles the class; we follow it
  new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.focus(); } });
  addEventListener('resize', () => { if (innerWidth >= 1200) nav.classList.remove('open'); sync(); });
  sync();
})();
