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
  // the switch has to be slid; a tap or click only shows which way it goes
  const idleLabel = 'Slide to go off duty';
  if (swLabel) swLabel.textContent = idleLabel;
  const resetSwitch = () => { opening.classList.remove('switched'); enterBtn.classList.remove('is-on'); if (swLabel) swLabel.textContent = idleLabel; };
  // The switch can be slid across: the thumb stays under the finger, flips only at the far end, and springs back otherwise.
  let grab = null, slid = false, touchTap = false, fromSlide = false;
  const endSlide = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const done = e.type === 'pointerup' && grab.part >= .92;
    grab = null;
    enterBtn.classList.remove('is-sliding');
    enterBtn.style.removeProperty('--slide'); enterBtn.style.removeProperty('--part');
    if (done) { fromSlide = true; enterBtn.click(); fromSlide = false; }
    setTimeout(() => { touchTap = false; }, 700);
    setTimeout(() => { slid = false; });   // after the browser's own click for this press
  };
  enterBtn?.addEventListener('pointerdown', (e) => {
    if (grab || e.button || enterBtn.disabled || opening.classList.contains('switched')) return;
    const thumb = enterBtn.querySelector('.sw-thumb');
    slid = false; touchTap = true;   // every press, mouse included: only a slide (or the keyboard) flips it
    grab = { id: e.pointerId, x: e.clientX, part: 0, room: enterBtn.clientWidth - thumb.offsetWidth - 12 };
    enterBtn.setPointerCapture(e.pointerId);
  });
  enterBtn?.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    let moved = e.clientX - grab.x;
    if (!slid) {
      if (Math.abs(moved) < 6) return;
      slid = true;
      grab.x = e.clientX; moved = 0;   // start from where the finger is now, so the thumb never jumps
    }
    const at = Math.min(grab.room, Math.max(0, moved));
    grab.part = at / grab.room;
    enterBtn.classList.add('is-sliding');
    enterBtn.style.setProperty('--slide', at + 'px'); enterBtn.style.setProperty('--part', grab.part);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) enterBtn?.addEventListener(type, endSlide);
  document.addEventListener('click', (e) => {
    // a slide that stopped short must not count as a tap
    if (!fromSlide && (slid || touchTap) && e.target.closest?.('#enter')) {
      e.stopImmediatePropagation(); e.preventDefault();
      touchTap = false;
      return;
    }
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
    for (const src of [...SHOW.map((s) => s[0]), WELCOME_BG]) { const im = new Image(); im.src = src; im.decode?.().catch(() => {}); }   // decoded ahead, so no photo stutters in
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

/* The Getaway cards: click / tap / Enter on the front card opens its whole video (uncropped, with controls) */
{
  const stack = document.querySelector('.classic-stack');
  const viewer = document.getElementById('video-viewer');
  if (stack && viewer?.showModal) {
    const player = viewer.querySelector('video');
    const title = viewer.querySelector('h3');
    const text = viewer.querySelector('figcaption p');
    const cards = [...stack.querySelectorAll('.classic-card')];
    const frontCard = () => cards.find(c => c.dataset.position === 'front');
    let opener;

    // only the front card acts as a button
    const syncButtons = () => cards.forEach(card => {
      const front = card.dataset.position === 'front' && card.querySelector('video');
      card.classList.toggle('has-viewer', !!front);
      if (front) {
        card.setAttribute('role', 'button');
        card.tabIndex = 0;
        card.setAttribute('aria-label', 'Watch the full video: ' + card.querySelector('h3').textContent);
      } else {
        card.removeAttribute('role'); card.removeAttribute('tabindex'); card.removeAttribute('aria-label');
      }
    });
    new MutationObserver(syncButtons).observe(stack, { attributes: true, attributeFilter: ['data-position'], subtree: true });
    syncButtons();

    const open = card => {
      const source = card?.querySelector('video');
      if (!source) return;
      opener = card;
      player.poster = source.poster;
      player.src = source.getAttribute('src');
      title.textContent = card.querySelector('h3').textContent;
      text.textContent = card.querySelector('p')?.textContent || '';
      source.pause();
      viewer.showModal();
      player.currentTime = 0;
      player.play().catch(() => {});
    };

    stack.addEventListener('click', event => {
      const card = event.target.closest('.classic-card');
      if (card && card === frontCard()) open(card);
    });
    stack.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target === frontCard()) {
        event.preventDefault();
        open(event.target);
      }
    });

    viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());
    // click on the dark backdrop (outside the video) closes it
    viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('close', () => {
      player.pause();
      player.removeAttribute('src');
      player.load();
      if (opener === frontCard()) opener.querySelector('video')?.play().catch(() => {});
      opener?.focus({ preventScroll: true });
    });
  }
}

/* Phones & tablets: Menu sheet, floating action bar, and a few more sections that rise in */
{
  const header = document.querySelector('.main-header');
  const toggle = header?.querySelector('.menu-toggle');
  const menu = header?.querySelector('.main-header-links');
  if (toggle && menu) {
    const setOpen = (open) => {
      header.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.menu-toggle-label').textContent = open ? 'Close' : 'Menu';
    };
    toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a, button')) setOpen(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  // floating "Explore Escapes · Join" bar: shown once past the hero, hidden again at the contact section
  const dock = document.querySelector('.mobile-dock');
  const film = document.querySelector('#film');
  const contact = document.querySelector('#contact');
  if (dock && film && 'IntersectionObserver' in window) {
    let heroOnScreen = true, contactOnScreen = false;
    const sync = () => dock.classList.toggle('is-on', !heroOnScreen && !contactOnScreen && !document.querySelector('#experience').hidden);
    new IntersectionObserver(([e]) => { heroOnScreen = e.isIntersecting; sync(); }, { threshold: .25 }).observe(film);
    if (contact) new IntersectionObserver(([e]) => { contactOnScreen = e.isIntersecting; sync(); }, { threshold: .05 }).observe(contact);
  }

  // more content glides up into place as you scroll (same motion as the desktop sections)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.experience-stage-copy, .scenic-copy, .decor-strip, .closing-cards, .community-arc, .workation-copy, .workation-reels').forEach((t) => {
      if (t.classList.contains('rise')) return;
      t.classList.add('rise'); io.observe(t);
    });
  }
}

/* The phone's Back button (and Instagram's in-app browser) closes an open pop-up instead of leaving the site */
{
  const openOnes = () => [...document.querySelectorAll('dialog[open]')];
  new MutationObserver((changes) => {
    if (!changes.some((c) => c.target.open)) return;
    // one history step per stack of pop-ups; reuse a leftover step from a pop-up closed by its own button
    if (history.state?.odPopup) history.replaceState({ odPopup: true }, '');
    else history.pushState({ odPopup: true }, '');
  }).observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true });
  let fromBack = false;
  addEventListener('popstate', () => {
    const top = openOnes().pop();
    if (!top) return;
    fromBack = true; top.close(); fromBack = false;
    if (openOnes().length) history.pushState({ odPopup: true }, '');   // a pop-up underneath keeps its own step
  });
  // closed by its own button: use up the step, so the next Back is not a dead press
  document.addEventListener('close', (e) => {
    if (fromBack || !(e.target instanceof HTMLDialogElement) || openOnes().length || !history.state?.odPopup) return;
    history.back();
  }, true);
}
