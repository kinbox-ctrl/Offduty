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
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      for (const a of links) {
        const on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('is-current', on);
        if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
})();
