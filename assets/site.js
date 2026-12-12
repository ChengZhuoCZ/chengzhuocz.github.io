// The full lists are part of the HTML. Shorten only the home view on long lists.
(() => {
  const limit = 5;
  for (const section of document.querySelectorAll('.collection')) {
    const button = section.querySelector('.list-toggle');
    const list = document.getElementById(button.getAttribute('aria-controls'));
    const count = list.children.length;
    section.querySelector('.number').textContent = String(count).padStart(2, '0');
    if (count <= limit) continue;
    const overflow = Array.from(list.children).slice(limit);
    function show(expanded) {
      button.setAttribute('aria-expanded', String(expanded));
      for (const item of overflow) item.hidden = !expanded;
    }
    button.hidden = false;
    button.addEventListener('click', () => show(button.getAttribute('aria-expanded') !== 'true'));
    const isPapers = section.id === 'papers';
    if (isPapers) {
      document.querySelectorAll('a[href="#papers"]').forEach(a => a.addEventListener('click', () => show(true)));
      window.addEventListener('hashchange', () => {
        if (location.hash === '#papers') show(true);
      });
    }
    show(isPapers && location.hash === '#papers');
  }
})();
(() => {
  const header=document.querySelector('.site-header'), menu=header.querySelector('.menu');
  const panel=header.querySelector('#nav');
  const wide=matchMedia('(min-width:801px)');
  const setOpen=on=>{
    header.classList.toggle('open',on);
    menu.setAttribute('aria-expanded', String(on));
  };
  menu.hidden=false;
  header.classList.add('ready');
  menu.addEventListener('click',()=>{
    const open=!header.classList.contains('open');
    setOpen(open);
    if(open)panel.querySelector('a').focus({preventScroll:true});
  });
  panel.addEventListener('click',()=>setOpen(false));
  document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!menu.contains(e.target))setOpen(false)});
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))setOpen(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){setOpen(false);menu.focus()}});
  wide.addEventListener('change',()=>setOpen(false));
  const raise=()=>header.classList.toggle('raised',scrollY>10);
  addEventListener('scroll',raise,{passive:true});
  raise();
})();
(() => {
  const guides = document.querySelector('#guides');
  if (guides) {
    guides.hidden = false;
    guides.addEventListener('click', () => {
      const on = guides.getAttribute('aria-pressed') === 'true';
      guides.setAttribute('aria-pressed', String(!on));
      document.querySelector('.plate').classList.toggle('no-guides', on);
    });
  }
  const languageLink = document.querySelector('a.translate');
  const sections = [...document.querySelectorAll('main > section[id]')];
  if (!sections.length) return;
  const ids = sections.map(el => el.id);
  const links = [...document.querySelectorAll('.nav a')];
  const prefix = languageLink.getAttribute('href').split('#')[0];
  const update = () => {
    const target = location.hash.slice(1);
    const fixed = ids.includes(target) && Math.abs(document.getElementById(target).getBoundingClientRect().top - parseFloat(getComputedStyle(document.getElementById(target)).scrollMarginTop)) < 6;
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 3;
    let active = sections.filter(s => s.getBoundingClientRect().top <= innerHeight * .34).pop() || sections[0];
    if (fixed || (atBottom && ids.includes(target) && document.getElementById(target).getBoundingClientRect().top >= -2)) active = document.getElementById(target);
    else if (atBottom) active = sections[sections.length-1];
    links.forEach(a => a.hash.slice(1) === active.id ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    languageLink.setAttribute('href', prefix + (active === sections[0] ? '' : '#' + active.id));
  };
  window.addEventListener('hashchange',update);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
})();
