// OFF DUTY — small motion helpers: section rise-in, nav highlight, soft arrival after the intro.
(() => {
  const main = document.querySelector('#experience');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // soft fade when the main site appears after the intro
  new MutationObserver(() => {
    if (main.hidden || main.inert) return;
    main.classList.remove('arriving'); void main.offsetWidth; main.classList.add('arriving');
  }).observe(main, { attributes: true, attributeFilter: ['hidden', 'inert'] });

  // sections rise in as you reach them
  const targets = document.querySelectorAll('.getaway .slide-heading, .destinations .slide-heading, .explore .slide-heading, .destination-deck, .package-note, .experience-lenses, .xp, .community-layout');
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((t) => { t.classList.add('rise'); io.observe(t); });
  }

  // nav shows which section you are in, and keeps that link in view on phones
  const nav = document.querySelector('.slide-nav');
  const links = [...nav.querySelectorAll('a')];
  const glider = document.createElement('span');
  glider.className = 'nav-glider'; glider.setAttribute('aria-hidden', 'true');
  nav.prepend(glider);
  const moveGlider = (link) => {
    if (!link) return;
    glider.style.width = link.offsetWidth + 'px';
    glider.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    glider.classList.add('is-on');
  };
  addEventListener('resize', () => moveGlider(nav.querySelector('a.is-current')));
  document.fonts?.ready.then(() => moveGlider(nav.querySelector('a.is-current')));
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const a of links) {
        const on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('is-current', on);
        if (on) moveGlider(a);
        if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

  // hero slideshow: sharp stills, slow GPU-driven drift (replaces the old baked video)
  const slides = [...document.querySelectorAll('.film-slide')];
  const filmEl = document.querySelector('#film');
  if (slides.length > 1 && !reduced) {
    let i = 0, timer, onScreen = false;
    const next = () => {
      slides[i].classList.remove('is-on');
      i = (i + 1) % slides.length;
      const img = slides[i].querySelector('img'); img.loading = 'eager';
      slides[i].classList.add('is-on');
      const after = slides[(i + 1) % slides.length].querySelector('img'); after.loading = 'eager';
    };
    const sync = () => {
      clearInterval(timer);
      filmEl.classList.toggle('film-paused', !onScreen);
      if (onScreen && !main.hidden && !document.hidden) timer = setInterval(next, 5200);
    };
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(filmEl);
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ['hidden'] });
  }

  // intro: flipping the switch plays a short "going off duty" moment, then enters the site
  const opening = document.querySelector('#opening');
  const enterBtn = document.querySelector('#enter');
  const swLabel = enterBtn?.querySelector('.sw-label');
  const passing = false;
  const resetSwitch = () => { opening.classList.remove('switched'); enterBtn.classList.remove('is-on'); if (swLabel) swLabel.textContent = 'Flip the switch'; };
  document.addEventListener('click', (e) => {
    if (!enterBtn || !e.target.closest?.('#enter') || passing || reduced) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (opening.classList.contains('switched')) return;
    opening.classList.add('switched'); enterBtn.classList.add('is-on');
    if (swLabel) swLabel.textContent = 'You’re off duty';
    // straight into the site once the switch has flipped (no in-between montage)
    setTimeout(() => { document.querySelector('#skip').click(); }, 900);
  }, true);
  document.querySelector('#replay')?.addEventListener('click', resetSwitch);
  document.querySelector('#skip')?.addEventListener('click', resetSwitch);
})();
