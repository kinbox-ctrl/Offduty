(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  // ---- Intro curtain (once per session) ----
  const intro = $('#intro');
  let seen = false;
  try { seen = sessionStorage.getItem('od-intro') === '1'; } catch {}
  const finishIntro = () => {
    intro.classList.add('done');
    document.body.classList.add('loaded');
    setTimeout(() => intro.remove(), 1300);
    try { sessionStorage.setItem('od-intro', '1'); } catch {}
  };
  if (seen) { intro.style.transition = 'none'; finishIntro(); }
  else window.addEventListener('load', () => setTimeout(finishIntro, 1500));
  setTimeout(() => { if (document.body.contains(intro)) finishIntro(); }, 4000);

  // ---- Nav: scrolled state, hide on scroll down, active link ----
  const nav = $('#nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 400 && !menu.classList.contains('open'));
    lastY = y;
  }, { passive: true });

  const links = $$('.nav__links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));

  // ---- Mobile menu ----
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('locked', open);
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a, button', menu).forEach((el) => el.addEventListener('click', () => setMenu(false)));

  // ---- Reveal on scroll (staggered per parent) ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const siblings = $$('.reveal', e.target.parentElement);
      e.target.style.transitionDelay = Math.max(0, Math.min(siblings.indexOf(e.target), 5)) * 80 + 'ms';
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // =====================================================
  // MOTION LAYER
  // =====================================================
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---- Split headings into masked lines ----
  const splitIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); splitIO.unobserve(e.target); } });
  }, { threshold: 0.25 });
  $$('.display').forEach((h) => {
    io.unobserve(h);
    h.classList.remove('reveal');
    h.classList.add('lines');
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i)
      .map((l, i) => `<span class="ln"><span class="ln__in" style="transition-delay:${i * 110}ms">${l}</span></span>`).join('');
    splitIO.observe(h);
  });
  $$('.wipe').forEach((el) => splitIO.observe(el));

  // ---- Hero slideshow ----
  const slides = $$('.hero__slide');
  const dots = $$('.hero__dot');
  let cur = 0, slideTimer;
  const goSlide = (n) => {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === cur));
    dots.forEach((d, i) => d.classList.toggle('active', i === cur));
    clearInterval(slideTimer);
    if (!reduced) slideTimer = setInterval(() => goSlide(cur + 1), 6000);
  };
  dots.forEach((d, i) => d.addEventListener('click', () => goSlide(i)));
  goSlide(0);

  // ---- Pinned horizontal experiences (desktop) ----
  const moments = $('#moments');
  const exp = $('#experiences');
  let pinDist = 0;
  const setupPin = () => {
    const can = !reduced && innerWidth > 860 && innerHeight > 620;
    exp.classList.toggle('pinned', can);
    moments.style.transform = '';
    if (!can) { exp.style.height = ''; pinDist = 0; return; }
    const pad = parseFloat(getComputedStyle(moments).paddingLeft);
    pinDist = Math.max(0, moments.scrollWidth - innerWidth + pad);
    exp.style.height = `${innerHeight + pinDist}px`;
  };
  setupPin();
  window.addEventListener('resize', setupPin);
  window.addEventListener('load', setupPin);

  // drag-to-scroll fallback when not pinned
  let down = false, startX = 0, startLeft = 0;
  moments.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || pinDist) return;
    down = true; startX = e.clientX; startLeft = moments.scrollLeft;
    moments.classList.add('drag');
  });
  window.addEventListener('pointermove', (e) => { if (down) moments.scrollLeft = startLeft - (e.clientX - startX); });
  window.addEventListener('pointerup', () => { down = false; moments.classList.remove('drag'); });

  // ---- Cursor, destination preview, magnetic buttons, tilt ----
  const cursor = $('#cursor');
  const preview = $('#destPreview');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, px: 0, py: 0 };
  if (fine && !reduced) {
    window.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; cursor.classList.add('on'); });
    document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
    window.addEventListener('pointerdown', () => cursor.classList.add('down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('down'));
    document.addEventListener('pointerover', (e) => {
      cursor.classList.toggle('hover', !!e.target.closest('a, button, .opt, .moment, .chips span'));
    });

    $$('.dest-list li').forEach((li) => {
      li.addEventListener('pointerenter', () => { preview.style.backgroundImage = `url('${li.dataset.img}')`; preview.classList.add('on'); });
      li.addEventListener('pointerleave', () => preview.classList.remove('on'));
    });

    $$('.btn--solid, .btn--dark').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });

    $$('.card, .adv__item').forEach((c) => {
      c.addEventListener('pointerenter', () => { c.style.transition = 'transform .25s ease-out, background .5s, border-color .5s'; });
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `rotateX(${-y * 7}deg) rotateY(${x * 7}deg) translateY(-4px)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  // ---- One rAF loop for everything scroll-linked ----
  if (!reduced) {
    const progress = $('#progress');
    const heroSlides = $('#slides');
    const heroInner = $('.hero__inner');
    const film = $('#filmFrame');
    const filmText = $('.film__overlay');
    const marquee = $('.marquee');
    const track = $('.marquee__track');
    const giant = $('.footer__giant');
    const parallax = $$('[data-parallax]');
    marquee.classList.add('js');
    let sy = scrollY, lastSy = scrollY, vel = 0, mx = 0, pinX = 0, dir = 1;

    const tick = () => {
      const y = scrollY, vh = innerHeight;
      sy = lerp(sy, y, 0.12);
      vel = lerp(vel, sy - lastSy, 0.2);
      lastSy = sy;
      if (Math.abs(vel) > 0.2) dir = vel > 0 ? 1 : -1;

      progress.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`;

      if (sy < vh * 1.2) {
        heroSlides.style.translate = `0 ${sy * 0.28}px`;
        heroInner.style.translate = `0 ${sy * -0.12}px`;
        heroInner.style.opacity = clamp(1 - sy / (vh * 0.75));
      }

      // marquee: speeds up and leans with scroll
      const half = (track.scrollWidth + 48) / 2;
      mx = (mx + (0.7 + Math.abs(vel) * 0.35) * dir + half) % half;
      track.style.transform = `translate3d(${-mx}px,0,0) skewX(${clamp(vel * -0.35, -10, 10)}deg)`;

      // film grows into view
      const fr = film.getBoundingClientRect();
      if (fr.top < vh && fr.bottom > 0) {
        const p = clamp((vh - fr.top) / (vh * 0.85));
        film.style.transform = `scale(${lerp(0.78, 1, p)})`;
        film.style.borderRadius = `${lerp(48, 28, p)}px`;
        filmText.style.transform = `translateY(${(1 - p) * 70}px)`;
        filmText.style.opacity = clamp(p * 1.6 - 0.5);
      }

      // image parallax
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.top > vh || r.bottom < 0) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.translate = `0 ${p * -7}%`;
      });

      // pinned horizontal scroll
      if (pinDist) {
        const top = exp.getBoundingClientRect().top;
        pinX = lerp(pinX, clamp(-top / pinDist) * pinDist, 0.14);
        moments.style.transform = `translate3d(${-pinX}px,0,0)`;
      }

      // footer wordmark drifts
      const gr = giant.getBoundingClientRect();
      if (gr.top < vh) giant.style.transform = `translateX(${(gr.top / vh) * 8}%)`;

      // cursor + preview follow
      mouse.cx = lerp(mouse.cx, mouse.x, 0.22); mouse.cy = lerp(mouse.cy, mouse.y, 0.22);
      mouse.px = lerp(mouse.px, mouse.x, 0.1); mouse.py = lerp(mouse.py, mouse.y, 0.1);
      cursor.style.transform = `translate3d(${mouse.cx}px,${mouse.cy}px,0)`;
      preview.style.transform = `translate3d(${mouse.px}px,${mouse.py}px,0)`;

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---- Join modal ----
  const modal = $('#modal');
  const form = $('#joinForm');
  const steps = $$('.step', form);
  const stepTabs = $$('.steps span');
  const success = $('#success');
  let lastFocus = null;

  const showStep = (n) => {
    steps.forEach((s) => (s.hidden = s.dataset.step !== String(n)));
    stepTabs.forEach((t, i) => t.classList.toggle('active', i < n));
  };
  const clearErrors = () => $$('.err', modal).forEach((e) => (e.textContent = ''));
  const showErrors = (errs) => Object.entries(errs).forEach(([k, v]) => {
    const el = $(`[data-err="${k}"]`, modal); if (el) el.textContent = v;
  });

  const openModal = () => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('locked');
    setTimeout(() => $('#name').focus(), 50);
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('locked');
    if (!success.hidden) { form.reset(); form.hidden = false; success.hidden = true; $('.steps').hidden = false; $('#otherWrap').hidden = true; showStep(1); }
    lastFocus?.focus?.();
  };
  $$('[data-join]').forEach((b) => b.addEventListener('click', openModal));
  $$('[data-close]', modal).forEach((b) => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  $('#mobile').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });

  form.addEventListener('change', (e) => {
    if (e.target.name === 'destination') $('#otherWrap').hidden = e.target.value !== 'Somewhere Else';
  });

  $('#next').addEventListener('click', () => {
    clearErrors();
    const d = Object.fromEntries(new FormData(form));
    const errs = {};
    if ((d.name || '').trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[6-9]\d{9}$/.test(d.mobile || '')) errs.mobile = 'Enter a valid 10-digit mobile number.';
    if (!d.community) errs.community = 'Choose a community.';
    if (Object.keys(errs).length) return showErrors(errs);
    showStep(2);
  });
  $('#back').addEventListener('click', () => { clearErrors(); showStep(1); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    const data = Object.fromEntries(new FormData(form));
    if (!data.destination) return showErrors({ destination: 'Choose a destination.' });
    const btn = $('#submit');
    btn.disabled = true; btn.textContent = 'Joining…';
    try {
      const res = await fetch('/api/community', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.ok) {
        showErrors(json.errors || {});
        if (json.errors?.name || json.errors?.mobile || json.errors?.community) showStep(1);
        return;
      }
      $('#successTitle').textContent = json.message || "You're in.";
      form.hidden = true; $('.steps').hidden = true; success.hidden = false;
    } catch {
      showErrors({ form: 'Network error. Please try again.' });
    } finally {
      btn.disabled = false; btn.textContent = 'Join the community';
    }
  });
})();
