const search = document.querySelector('#escape-search');
const month = document.querySelector('#escape-month');
const filterButton = document.querySelector('#escape-filters');
const filterSheet = document.querySelector('#escape-filter-sheet');
const mobileMonth = document.querySelector('#escape-mobile-month');
const detail = document.querySelector('#escape-detail');
const cards = [...document.querySelectorAll('.escape-card')];

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function applyFilters() {
  const query = normalize(search.value);
  let visible = 0;
  for (const card of cards) {
    const matchesMonth = !month.value || card.dataset.departure?.slice(5, 7) === month.value;
    card.hidden = !matchesMonth || !normalize(card.dataset.search).includes(query);
    if (!card.hidden) visible += 1;
  }
  document.querySelector('#escape-count').textContent = visible + (visible === 1 ? ' escape' : ' escapes');
  document.querySelector('#escape-empty').hidden = visible !== 0;
  filterButton.textContent = month.value ? 'Filters (1)' : 'Filters';
}

function restoreFilters() {
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') || '';
  month.value = params.get('month') || '';
  applyFilters();
}

function updateFilters() {
  const url = new URL(location.href);
  for (const [key, value] of [['q', search.value.trim()], ['month', month.value]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
  applyFilters();
}

search.addEventListener('input', updateFilters);
month.addEventListener('change', updateFilters);
filterButton.addEventListener('click', () => {
  mobileMonth.value = month.value;
  filterSheet.returnValue = '';
  filterSheet.showModal();
});
filterSheet.addEventListener('close', () => {
  if (filterSheet.returnValue === 'apply') month.value = mobileMonth.value;
  if (filterSheet.returnValue === 'clear') month.value = '';
  updateFilters();
});

for (const card of cards) {
  card.querySelector('[data-view-escape]').addEventListener('click', () => {
    document.querySelector('#escape-detail-title').textContent = card.querySelector('h2').textContent;
    document.querySelector('#escape-detail-region').textContent = card.querySelector('.escape-region').textContent;
    const photo = document.querySelector('#escape-detail-photo');
    photo.src = card.querySelector('.escape-card-photo img').src;
    const join = document.querySelector('#escape-detail-join');
    join.dataset.destination = card.querySelector('[data-destination]')?.dataset.destination || '';
    const days = [...detail.querySelectorAll('details')];
    days.forEach((day, i) => { day.open = i === 0; });
    detail.showModal();
    detail.scrollTop = 0;
  });
}

// one day open at a time, and "Notify me" swaps the itinerary for the signup
detail.querySelectorAll('details').forEach((day) => day.addEventListener('toggle', () => {
  if (day.open) for (const other of detail.querySelectorAll('details')) if (other !== day) other.open = false;
}));
document.querySelector('#escape-detail-join').addEventListener('click', () => detail.close());

addEventListener('popstate', restoreFilters);
restoreFilters();

/* ---------- escape films ---------- */
const canHover = matchMedia('(hover: hover) and (pointer: fine)');
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const play = (video) => { const attempt = video.play(); if (attempt) attempt.catch(() => {}); };
const loadClip = (video, clip) => { if (!video.getAttribute('src')) { video.src = `/${clip}.mp4`; video.preload = 'auto'; } };

// each card: the clip fades in over its photo on hover (desktop) or while it is centred on screen (touch)
for (const card of cards) {
  const film = card.querySelector('.escape-card-film');
  if (!film) continue;
  film.addEventListener('playing', () => card.classList.add('is-playing'));
  const start = () => { if (calmMotion.matches) return; loadClip(film, card.dataset.clip); play(film); };
  const stop = () => { card.classList.remove('is-playing'); film.pause(); };
  card.addEventListener('pointerenter', () => { if (canHover.matches) start(); });
  card.addEventListener('pointerleave', () => { if (canHover.matches) stop(); });
  card.addEventListener('focusin', start);
  card.addEventListener('focusout', (e) => { if (!card.contains(e.relatedTarget)) stop(); });
  card._film = { start, stop };
}
if ('IntersectionObserver' in window) {
  const inView = new IntersectionObserver((entries) => {
    if (canHover.matches) return;
    for (const e of entries) e.isIntersecting ? e.target._film?.start() : e.target._film?.stop();
  }, { rootMargin: '-30% 0px -30% 0px' });
  cards.forEach((card) => inView.observe(card));
}

// itinerary pop-up: the escape's own clip plays behind the title
const detailHero = detail.querySelector('.itin-hero');
const detailFilm = document.createElement('video');
Object.assign(detailFilm, { muted: true, loop: true, playsInline: true, preload: 'none' });
detailFilm.className = 'itin-film'; detailFilm.setAttribute('aria-hidden', 'true');
detailHero.prepend(detailFilm);
detailFilm.addEventListener('playing', () => detailHero.classList.add('is-playing'));
let detailClip = '';
for (const card of cards) {
  card.querySelector('[data-view-escape]').addEventListener('click', () => {
    detailHero.classList.remove('is-playing');
    detailClip = card.dataset.clip;
    detailFilm.src = `/${detailClip}.mp4`;
    if (!calmMotion.matches) play(detailFilm);
  });
}
detail.addEventListener('close', () => { detailFilm.pause(); detailHero.classList.remove('is-playing'); });

// "Now showing" reel in the page header: cycles through the escapes, crossfading between two players
const reel = document.querySelector('.escapes-reel');
if (reel) {
  const screens = [...reel.querySelectorAll('video')];
  const bars = reel.querySelector('.escapes-reel-bars');
  const picks = ['esc-manali', 'esc-bir', 'esc-rishikesh', 'esc-nainital', 'esc-mcleod', 'esc-sissu']
    .map((clip) => cards.find((c) => c.dataset.clip === clip)).filter(Boolean);
  bars.innerHTML = picks.map(() => '<i><b></b></i>').join('');
  const barEls = [...bars.children];
  let at = 0, front = 0, timer, visible = true;
  const caption = (card) => {
    reel.querySelector('#reel-title').textContent = card.querySelector('h2').textContent;
    reel.querySelector('#reel-region').textContent = card.querySelector('.escape-region').textContent;
  };
  const show = (i) => {
    const card = picks[i], next = screens[1 - front];
    next.src = `/${card.dataset.clip}.mp4`;
    next.currentTime = 0;
    const swap = () => {
      next.classList.add('is-on'); screens[front].classList.remove('is-on');
      const old = screens[front]; setTimeout(() => old.pause(), 1200);
      front = 1 - front; at = i; caption(card);
      barEls.forEach((b, k) => { b.classList.toggle('is-done', k < i); b.classList.toggle('is-now', k === i); });
    };
    next.addEventListener('playing', swap, { once: true });
    play(next);
  };
  const run = () => {
    clearInterval(timer);
    if (!visible || document.hidden || calmMotion.matches) { screens[front].pause(); return; }
    play(screens[front]);
    timer = setInterval(() => show((at + 1) % picks.length), 6000);
  };
  // first shot
  screens[0].src = `/${picks[0].dataset.clip}.mp4`; caption(picks[0]);
  barEls[0].classList.add('is-now');
  screens[0].addEventListener('playing', () => reel.classList.add('is-ready'), { once: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(reel);
  document.addEventListener('visibilitychange', run);
  reel.querySelector('#reel-open').addEventListener('click', () => picks[at].querySelector('[data-view-escape]').click());
}
