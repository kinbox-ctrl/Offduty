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

  // desktop: the wheel and the page keys glide one full screen at a time
  const paged = matchMedia('(min-width:900px) and (min-height:560px)');
  const root = document.documentElement;
  const GLIDE = 900, REST = 260;
  let gliding = false, restUntil = 0;
  const pageTops = () => [...main.querySelectorAll(':scope > section')]
    .filter((s) => s.offsetHeight > 0)
    .map((s) => Math.round(s.getBoundingClientRect().top + scrollY));
  const glideTo = (top) => {
    const from = scrollY, dist = top - from;
    if (Math.abs(dist) < 2) return;
    gliding = true;
    root.style.scrollSnapType = 'none'; root.style.scrollBehavior = 'auto';
    const t0 = performance.now();
    const ease = (t) => (t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);   // slow start, long soft landing
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / GLIDE);
      scrollTo(0, from + dist * ease(t));
      if (t < 1) return requestAnimationFrame(frame);
      root.style.scrollSnapType = ''; root.style.scrollBehavior = '';
      gliding = false; restUntil = performance.now() + REST;
    };
    requestAnimationFrame(frame);
  };
  const turnPage = (dir) => {
    const tops = pageTops();
    if (!tops.length) return;
    let at = 0;
    tops.forEach((t, i) => { if (Math.abs(t - scrollY) < Math.abs(tops[at] - scrollY)) at = i; });
    const next = Math.max(0, Math.min(tops.length - 1, at + dir));
    glideTo(Math.min(tops[next], root.scrollHeight - innerHeight));
  };
  const pagingOff = () => reduced || !paged.matches || main.hidden || main.inert || document.querySelector('dialog[open]') || root.classList.contains('xp-lock');
  const scrollsInside = (el, dy) => {                 // let lists and panels that scroll on their own keep the wheel
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const o = getComputedStyle(el).overflowY;
      if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1 &&
        (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true;
    }
    return false;
  };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || pagingOff() || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || scrollsInside(e.target, e.deltaY)) return;
    e.preventDefault();
    if (gliding || performance.now() < restUntil || Math.abs(e.deltaY) < 4) return;
    turnPage(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  addEventListener('keydown', (e) => {
    if (pagingOff() || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = document.activeElement;
    const busy = el && el !== document.body && el.matches('input, textarea, select, button, a, [tabindex], [contenteditable]');
    const dir = e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -1
      : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!dir || (busy && !e.key.startsWith('Page'))) return;
    e.preventDefault();
    if (!gliding) turnPage(dir);
  });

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
  const STEP = 700, WELCOME = 2400;
  // warm the photos up while the visitor is still reading the intro
  if (!reduced) addEventListener('load', () => setTimeout(() => {
    for (const src of [...SHOW.map((s) => s[0]), WELCOME_BG]) new Image().src = src;
  }, 600));

  const HOLD = 800;

  function playWall() {
    const perks = [...opening.querySelectorAll('.opening-badges li')].slice(0, SHOW.length);
    const n = perks.length;
    const el = document.createElement('div');
    el.className = 'od-show od-wall';
    el.innerHTML = `
      <div class="od-bg" aria-hidden="true"><img class="is-on" src="${WELCOME_BG}" alt=""></div>
      <button type="button" class="skip od-skip">Skip</button>
      <div class="od-strips" aria-live="polite">
        ${perks.map((li, i) => `<figure class="od-strip" aria-hidden="true" style="--i:${i}"><img src="${SHOW[i][0]}" alt=""><figcaption><span class="od-num">${String(i + 1).padStart(2, '0')}</span><span class="od-pin">${li.querySelector('svg').outerHTML}</span><strong></strong><small></small></figcaption></figure>`).join('')}
      </div>
      <p class="od-count" aria-hidden="true"><i></i> / ${String(n).padStart(2, '0')}</p>
      <div class="od-step od-welcome" aria-hidden="true"><img src="logo.webp" alt="OFF DUTY"><strong>Welcome to <em>Off Duty.</em></strong><p>Take a break. Make memories.</p></div>`;
    const strips = [...el.querySelectorAll('.od-strip')];
    const count = el.querySelector('.od-count i');
    const welcome = el.querySelector('.od-welcome');
    perks.forEach((li, i) => {
      strips[i].querySelector('strong').textContent = li.textContent.trim();
      strips[i].querySelector('small').textContent = SHOW[i][1];
    });
    document.body.append(el);
    let timer, ended = false;
    const show = (i) => {
      if (i < n) {                                     // the next panel slides in and takes the spotlight
        strips.forEach((s, k) => { s.classList.toggle('is-on', k <= i); s.classList.toggle('is-new', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
        count.textContent = String(i + 1).padStart(2, '0');
        timer = setTimeout(() => show(i + 1), STEP);
        return;
      }
      if (i === n) {                                   // all seven side by side for a beat
        strips.forEach((s) => { s.classList.remove('is-new'); s.querySelector('img').style.filter = 'none'; });
        timer = setTimeout(() => show(i + 1), HOLD);
        return;
      }
      el.classList.add('is-welcome');                  // the wall parts and the welcome steps forward
      strips.forEach((s) => s.setAttribute('aria-hidden', 'true'));
      welcome.classList.add('is-on'); welcome.setAttribute('aria-hidden', 'false');
      timer = setTimeout(finish, WELCOME);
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
  // Where each snapshot lands on the table: [x %, y %, tilt] — wide screens, then phones.
  const SPOTS = small
    ? [[29, 24, -7], [71, 27, 5], [28, 50, 6], [72, 53, -5], [29, 76, -4], [71, 79, 7], [50, 51, -2]]
    : [[15, 33, -7], [38, 30, 4], [62, 33, -3], [85, 30, 6], [27, 71, 5], [50, 69, -4], [73, 71, 3]];
  const PILE_HOLD = 900, PILE_STEP = 620, PILE_WELCOME = 2300;

  function playPile() {
    const perks = [...opening.querySelectorAll('.opening-badges li')].slice(0, SHOW.length);
    const n = perks.length;
    const el = document.createElement('div');
    el.className = 'od-show od-pile';
    el.innerHTML = `
      <div class="od-bg" aria-hidden="true"><img class="is-on" src="${WELCOME_BG}" alt=""></div>
      <button type="button" class="skip od-skip">Skip</button>
      <p class="od-head"><span>Out of office</span><b>Your weekend, in ${n} snapshots.</b></p>
      <div class="od-table" aria-live="polite">
        ${perks.map((li, i) => `<figure class="od-snap" aria-hidden="true" style="--x:${SPOTS[i][0]}%;--y:${SPOTS[i][1]}%;--r:${SPOTS[i][2]}deg;--fx:${(SPOTS[i][0] - 50) * 2.4}vw;--fy:${(SPOTS[i][1] - 50) * 2.4}vh;z-index:${i + 1}"><span class="od-pin">${li.querySelector('svg').outerHTML}</span><img src="${SHOW[i][0]}" alt=""><figcaption><strong></strong><small></small></figcaption></figure>`).join('')}
      </div>
      <p class="od-count" aria-hidden="true"><i></i> / ${String(n).padStart(2, '0')}</p>
      <div class="od-step od-welcome" aria-hidden="true"><img src="logo.webp" alt="OFF DUTY"><strong>Welcome to <em>Off Duty.</em></strong><p>Take a break. Make memories.</p></div>`;
    const snaps = [...el.querySelectorAll('.od-snap')];
    const count = el.querySelector('.od-count i');
    const welcome = el.querySelector('.od-welcome');
    perks.forEach((li, i) => {
      snaps[i].querySelector('strong').textContent = li.textContent.trim();
      snaps[i].querySelector('small').textContent = SHOW[i][1];
    });
    document.body.append(el);
    let timer, ended = false;
    const show = (i) => {
      if (i < n) {                                     // drop the next snapshot onto the table
        snaps.forEach((s, k) => { s.classList.toggle('is-on', k <= i); s.classList.toggle('is-new', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
        count.textContent = String(i + 1).padStart(2, '0');
        timer = setTimeout(() => show(i + 1), i === n - 1 ? PILE_STEP + PILE_HOLD : PILE_STEP);
        return;
      }
      el.classList.add('is-welcome');                  // the pile scatters and the welcome steps forward
      snaps.forEach((s) => s.setAttribute('aria-hidden', 'true'));
      welcome.classList.add('is-on'); welcome.setAttribute('aria-hidden', 'false');
      timer = setTimeout(finish, PILE_WELCOME);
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
  // Which showcase plays after the switch: 'pile' (polaroid snapshots, current) or 'wall' (photo panels, kept as a backup).
  // Add ?intro=wall or ?intro=pile to the address to preview the other one.
  const INTRO_STYLE = 'pile';
  function playShow() {
    const pick = new URLSearchParams(location.search).get('intro') || INTRO_STYLE;
    (pick === 'wall' ? playWall : playPile)();
  }

  // Replay intro: back to the opening screen with the switch reset
  document.querySelector('#replay')?.addEventListener('click', () => {
    resetSwitch();
    main.hidden = true; opening.hidden = false; enterBtn.disabled = false;
    window.scrollTo(0, 0); enterBtn.focus({ preventScroll: true });
  });
  document.querySelector('#skip')?.addEventListener('click', resetSwitch);
})();

/* Section bar: hidden while the first page (the film) fills the screen */
{
  const bar = document.querySelector('.slide-nav');
  const second = document.getElementById('getaway');
  if (bar && second) {
    const syncBar = () => {
      const away = second.getBoundingClientRect().top > innerHeight * .5 && !bar.contains(document.activeElement);
      bar.classList.toggle('nav-away', away);
    };
    addEventListener('scroll', syncBar, { passive: true });
    addEventListener('resize', syncBar);
    document.getElementById('replay')?.addEventListener('click', () => setTimeout(syncBar, 0));
    new MutationObserver(syncBar).observe(document.getElementById('experience'), { attributes: true, attributeFilter: ['hidden'] });
    syncBar();
  }
}

/* About Us: the full story opens in a pop-up from the card on the last page */
{
  const about = document.getElementById('about');
  if (about) {
    for (const opener of document.querySelectorAll('[data-open-about]')) {
      opener.addEventListener('click', () => { about.showModal(); about.scrollTop = 0; });
    }
    about.querySelector('[data-about-close]')?.addEventListener('click', () => about.close());
  }
}

/* The Getaway cards: play the front card's video while the section is on screen */
{
  const stack = document.querySelector('.classic-stack');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  if (stack && 'IntersectionObserver' in window) {
    const cards = [...stack.querySelectorAll('.classic-card')];
    let onScreen = false;
    const sync = () => {
      for (const card of cards) {
        const video = card.querySelector('video');
        if (!video) continue;
        const front = card.dataset.position === 'front';
        if (front && onScreen && !still.matches && !document.hidden) {
          video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
          video.play().catch(() => {});
        } else {
          video.pause();
          if (!front) { video.classList.remove('is-playing'); try { video.currentTime = 0; } catch (e) {} }
        }
      }
    };
    new MutationObserver(sync).observe(stack, { attributes: true, attributeFilter: ['data-position'], subtree: true });
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }, { threshold: .3 }).observe(stack);
    document.addEventListener('visibilitychange', sync);
    still.addEventListener('change', sync);
  }
}
