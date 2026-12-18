// OFF DUTY Workations: the "day on a workation" reel carousel and the Explore Workations pop-up.
(() => {
  const workation = document.querySelector('#workation');
  if (!workation) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const play = (video) => {
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    const attempt = video.play();
    if (attempt) attempt.catch(() => {});
  };

  /* ---------- reel carousel: seven highlights, one in focus ---------- */
  const track = workation.querySelector('.workation-reel-track');
  const reels = [...track.children];
  const count = workation.querySelector('.workation-reel-count');
  const blurb = workation.querySelector('.workation-reel-description');
  const detail = workation.querySelector('.workation-detail');
  const SHOT = 6000;
  let active = 0, visible = false, hovering = false, timer, touch;

  function sync() {
    clearTimeout(timer);
    const running = visible && !detail.open && !document.hidden;
    reels.forEach((reel, i) => {
      const video = reel.querySelector('video');
      if (!video) return;   // a reel can be a still photo
      if (i === active && running && !calm.matches) play(video);
      else video.pause();
    });
    // move on to the next moment on its own, unless someone is looking closely
    workation.classList.toggle('is-auto', running && !hovering && !calm.matches);
    if (running && !hovering && !calm.matches) timer = setTimeout(() => select(active + 1), SHOT);
  }

  function select(index) {
    active = (index + reels.length) % reels.length;
    reels.forEach((reel, position) => {
      let slot = (position - active + reels.length) % reels.length;
      if (slot > reels.length / 2) slot -= reels.length;
      reel.dataset.slot = slot;
      reel.tabIndex = Math.abs(slot) <= 1 ? 0 : -1;
      reel.setAttribute('aria-pressed', String(slot === 0));
      reel.setAttribute('aria-hidden', String(Math.abs(slot) > 1));
      // restart the progress line on the reel in focus
      const bar = reel.querySelector('.workation-reel-bar');
      bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    });
    // the next reel starts downloading early so the swap is instant
    const next = reels[(active + 1) % reels.length].querySelector('video');
    if (next && !next.getAttribute('src')) { next.src = next.dataset.src; next.preload = 'auto'; }
    count.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(reels.length).padStart(2, '0');
    blurb.textContent = reels[active].dataset.description;
    sync();
  }

  reels.forEach((reel, i) => reel.addEventListener('click', () => select(i)));
  workation.querySelectorAll('[data-reel-step]').forEach((button) =>
    button.addEventListener('click', () => select(active + Number(button.dataset.reelStep))));
  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
    reels[active].focus({ preventScroll: true });
  });
  track.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovering = true; sync(); } });
  track.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovering = false; sync(); } });
  track.addEventListener('touchstart', (e) => { touch = e.touches.length === 1 ? e.touches[0] : undefined; }, { passive: true });
  track.addEventListener('touchcancel', () => { touch = undefined; });
  track.addEventListener('touchend', (e) => {
    if (!touch) return;
    const end = e.changedTouches[0], dx = end.clientX - touch.clientX, dy = end.clientY - touch.clientY;
    touch = undefined;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.25) select(active + (dx < 0 ? 1 : -1));
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .35 }).observe(track);
  }
  calm.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  select(0);

  /* ---------- Explore Workations pop-up ---------- */
  const heroFilm = detail.querySelector('.wd-hero video');
  workation.querySelector('[data-workation-explore]').addEventListener('click', () => {
    detail.showModal();
    detail.scrollTop = 0;
    if (!calm.matches) play(heroFilm);
    sync();
  });
  detail.addEventListener('close', () => { heroFilm.pause(); sync(); });
  // "Notify me" buttons inside the pop-up hand over to the signup
  detail.querySelectorAll('[data-open-join]').forEach((b) => b.addEventListener('click', () => detail.close()));
  // click on the dark backdrop closes it
  detail.addEventListener('click', (e) => { if (e.target === detail) detail.close(); });

  // package inclusions: swipeable panels, the photo follows the panel in view
  const rail = detail.querySelector('.workation-panels');
  const panels = [...rail.children];
  const photo = detail.querySelector('.workation-panel-photo');
  const counter = detail.querySelector('.workation-count');
  const dots = [...detail.querySelectorAll('.workation-dots i')];
  let current = -1, request = 0, frame;
  async function refresh() {
    frame = undefined;
    // the pop-up may still be closed (zero width): treat that as the first panel
    const width = rail.clientWidth;
    const next = width ? Math.max(0, Math.min(panels.length - 1, Math.round(rail.scrollLeft / width))) : 0;
    if (next === current) return;
    current = next;
    counter.textContent = String(next + 1).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
    dots.forEach((d, i) => d.classList.toggle('is-on', i === next));
    const ticket = ++request, img = new Image();
    img.src = panels[next].dataset.photo;
    try { await img.decode(); } catch { return; }
    if (ticket !== request) return;
    photo.src = img.src;
    if (!calm.matches) photo.animate?.([{ opacity: .3, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.1,1)' });
  }
  rail.addEventListener('scroll', () => { if (frame === undefined) frame = requestAnimationFrame(refresh); }, { passive: true });
  detail.querySelectorAll('[data-workation-step]').forEach((button) => button.addEventListener('click', () => {
    const index = (current + Number(button.dataset.workationStep) + panels.length) % panels.length;
    rail.scrollTo({ left: index * rail.clientWidth, behavior: calm.matches ? 'instant' : 'smooth' });
  }));
  refresh();

  // itinerary: one day open at a time
  const days = [...detail.querySelectorAll('.workation-itinerary details')];
  days.forEach((day) => day.addEventListener('toggle', () => {
    if (day.open) days.forEach((other) => { if (other !== day) other.open = false; });
  }));
})();
