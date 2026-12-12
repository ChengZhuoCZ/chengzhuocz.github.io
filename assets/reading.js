// Reading the statement, equations and citations never requires JavaScript.
(() => {
  const panel = document.querySelector('.reading-index');
  if (!panel) return;
  const compact = matchMedia('(max-width: 1020px)');
  const header = document.querySelector('.site-header');
  const lang = document.querySelector('a.translate');
  const links = [...panel.querySelectorAll('a')];
  const headings = links.map(a => document.getElementById(a.hash.slice(1)));
  function layout() {
    panel.open = !compact.matches;
    panel.classList.add('enabled');
  }
  layout();
  compact.addEventListener('change', layout);
  panel.addEventListener('click', e => {
    if (compact.matches && e.target.closest('a')) panel.open = false;
  });
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.open) {
      panel.open = false;
      panel.querySelector('summary').focus({preventScroll:true});
    }
  });
  function switchLanguage() {
    const id = location.hash.slice(1);
    lang.hash = id && document.getElementById(id) ? id : '';
  }
  window.addEventListener('hashchange', switchLanguage);
  switchLanguage();
  let active, pending = false;
  function mark() {
    pending = false;
    const limit = header.offsetHeight + (compact.matches ? 70 : 30);
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    let next = 0;
    for (let i=1; i<headings.length; i++) {
      if (headings[i].getBoundingClientRect().top > limit && !atEnd) break;
      next = i;
    }
    if (active === next) return;
    if (active !== undefined) links[active].removeAttribute('aria-current');
    links[next].setAttribute('aria-current','location');
    active = next;
  }
  function queue() {
    if (!pending) { pending = true; requestAnimationFrame(mark); }
  }
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue);
  document.fonts.ready.then(queue);
  mark();
})();
