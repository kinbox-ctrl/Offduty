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
      e.target.style.transitionDelay = Math.min(siblings.indexOf(e.target), 5) * 80 + 'ms';
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // ---- Hero parallax ----
  const heroMedia = $('.hero__media');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) heroMedia.style.translate = `0 ${y * 0.25}px`;
    }, { passive: true });
  }

  // ---- Drag-to-scroll moments ----
  const moments = $('#moments');
  let down = false, startX = 0, startLeft = 0;
  moments.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; startX = e.clientX; startLeft = moments.scrollLeft;
    moments.classList.add('drag');
  });
  window.addEventListener('pointermove', (e) => { if (down) moments.scrollLeft = startLeft - (e.clientX - startX); });
  window.addEventListener('pointerup', () => { down = false; moments.classList.remove('drag'); });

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
