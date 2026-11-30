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
  const targets = document.querySelectorAll('.getaway .slide-heading, .explore .slide-heading, .package-deck, .package-final, .xp, .escape-banner, .audience-heading, .audience-grid, .community-intro, .brand-info-panel, .closing-invitation-copy');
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
    // once the switch has flipped: a short showcase of everything OFF DUTY does, then the welcome
    setTimeout(playShow, 700);
  }, true);

  // ---- the "you're off duty" showcase: one perk per beat, then "Welcome", then the site ----
  const small = matchMedia('(max-width: 760px)').matches;
  const SHOW = [   // [backdrop, one line] in the same order as the perks on the intro
    ['card-stays.webp', 'Mountain-view rooms to wake up in.'],
    [small ? 'montage-coach-portrait.webp' : 'montage-coach-landscape.webp', 'A comfortable ride, there and back.'],
    ['montage-food-landscape-native.webp', 'Shared tables and food worth the trip.'],
    ['montage-party-landscape-native.webp', 'The dance floor after sunset.'],
    ['music-2x.webp', 'Live sets under open skies.'],
    ['montage-food-portrait-native.webp', 'Something in hand, all evening.'],
    ['card-games.webp', 'Where strangers become a crew.'],
  ];
  const WELCOME_BG = small ? 'hero-1-m.webp' : 'hero-1.webp';
  const STEP = 800, WELCOME = 2000;
  // warm the photos up while the visitor is still reading the intro
  if (!reduced) addEventListener('load', () => setTimeout(() => {
    for (const src of [...SHOW.map((s) => s[0]), WELCOME_BG]) new Image().src = src;
  }, 600));

  function playShow() {
    const perks = [...opening.querySelectorAll('.opening-badges li')].slice(0, SHOW.length);
    const n = perks.length;
    const el = document.createElement('div');
    el.className = 'od-show';
    el.style.setProperty('--od-step', STEP + 'ms');
    el.innerHTML = `
      <div class="od-bg" aria-hidden="true">${SHOW.slice(0, n).map((s) => `<img src="${s[0]}" alt="">`).join('')}<img src="${WELCOME_BG}" alt=""></div>
      <button type="button" class="skip od-skip">Skip</button>
      <div class="od-stage" aria-live="polite">
        ${perks.map((li, i) => `<div class="od-step" aria-hidden="true"><span class="od-num">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span><span class="od-icon">${li.querySelector('svg').outerHTML}</span><strong></strong><p></p></div>`).join('')}
        <div class="od-step od-welcome" aria-hidden="true"><img src="logo.webp" alt="OFF DUTY"><strong>Welcome to <em>Off Duty.</em></strong><p>Take a break. Make memories.</p></div>
      </div>
      <ol class="od-track" aria-hidden="true">${perks.map(() => '<li></li>').join('')}</ol>`;
    const steps = [...el.querySelectorAll('.od-step')];
    const bgs = [...el.querySelectorAll('.od-bg img')];
    const dots = [...el.querySelectorAll('.od-track li')];
    perks.forEach((li, i) => {
      steps[i].querySelector('strong').textContent = li.textContent.trim();
      steps[i].querySelector('p').textContent = SHOW[i][1];
    });
    document.body.append(el);
    let timer, ended = false;
    const show = (i) => {
      steps.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.classList.toggle('is-past', k < i); s.setAttribute('aria-hidden', String(k !== i)); });
      bgs.forEach((b, k) => b.classList.toggle('is-on', k === i));
      dots.forEach((d, k) => { d.classList.toggle('is-done', k < i); d.classList.toggle('is-on', k === i); });
      el.classList.toggle('is-welcome', i === n);
      timer = setTimeout(i < n ? () => show(i + 1) : finish, i < n ? STEP : WELCOME);
    };
    const finish = () => {
      if (ended) return;
      ended = true; clearTimeout(timer);
      document.querySelector('#skip').click();        // the site appears underneath…
      el.classList.add('is-leaving');                  // …and the showcase fades away over it
      setTimeout(() => el.remove(), 1100);
    };
    el.querySelector('.od-skip').addEventListener('click', finish);
    void el.offsetWidth;                               // commit the hidden state so the fade-in runs
    el.classList.add('is-in'); show(0);
  }
  // Replay intro: back to the opening screen with the switch reset
  document.querySelector('#replay')?.addEventListener('click', () => {
    resetSwitch();
    main.hidden = true; opening.hidden = false; enterBtn.disabled = false;
    window.scrollTo(0, 0); enterBtn.focus({ preventScroll: true });
  });
  document.querySelector('#skip')?.addEventListener('click', resetSwitch);
})();
