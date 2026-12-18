const opening = document.querySelector('#opening');
const enter = document.querySelector('#enter');
const mountainIntro = document.querySelector('#mountain-intro');
const introVideo = mountainIntro.querySelector('video');
const main = document.querySelector('#experience');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const fadeDuration = 500;
let introTimeout;
let finishTimer;

function reveal() {
  clearTimeout(introTimeout);
  clearTimeout(finishTimer);
  introVideo.pause();
  opening.hidden = mountainIntro.hidden = true;
  main.hidden = false;
  main.inert = false;
  startFilm();
  window.scrollTo(0, 0);
  document.querySelector('#reveal').focus({ preventScroll: true });
}

enter.addEventListener('click', () => {
  enter.disabled = true;
  if (reducedMotion.matches) {
    reveal();
    return;
  }

  enter.classList.add('is-off-duty');
  finishTimer = setTimeout(() => {
    if (!main.hidden) return;
    opening.hidden = true;
    mountainIntro.classList.remove('fading');
    mountainIntro.hidden = false;
    mountainIntro.focus({ preventScroll: true });
    introTimeout = setTimeout(reveal, 7500);
    introVideo.play().catch(reveal);
  }, 240);
});
introVideo.addEventListener('ended', () => {
  if (mountainIntro.hidden) return;
  clearTimeout(introTimeout);
  main.inert = true;
  main.hidden = false;
  mountainIntro.classList.add('fading');
  finishTimer = setTimeout(reveal, fadeDuration);
});
introVideo.addEventListener('error', () => {
  if (!mountainIntro.hidden) reveal();
});
document.querySelector('#skip').addEventListener('click', reveal);
document.querySelector('#skip-film').addEventListener('click', reveal);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches && enter.disabled && main.hidden) reveal();
});

if (['#destinations', '#about-us', '#contact', '#getaway', '#workation'].includes(location.hash)) {
  // Allow catalog links to return visitors directly to the relevant homepage section.
  opening.hidden = true;
  main.hidden = false;
  addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView(), { once: true });
}

const experiences = [
  {
    name: "Stay Experiences",
    clip: "exp-stays",
    headline: "Stay Somewhere Extraordinary.",
    effect: "stays",
    description: "From handpicked premium hotels and resorts to luxury domes, glamping and distinctive stays, discover places that make you want to stay a little longer.",
    photos: ["card-stays.webp", "hero-5.webp", "montage-camping-landscape-native.webp"],
  },
  {
    name: "Food Experiences",
    clip: "exp-food",
    headline: "Good Food. Better Company.",
    effect: "stays",
    description: "Enjoy thoughtfully curated meals, delicious breakfast spreads, group dining, evening snacks and refreshing refreshments. Because great conversations always happen around good food.",
    photos: ["montage-food-landscape-native.webp", "montage-food-portrait-native.webp", "film-cover.webp"],
  },
  {
    name: "Music & Party Experiences",
    clip: "exp-music",
    headline: "Turn Ordinary Nights Into Extraordinary Memories.",
    effect: "music",
    description: "Experience electrifying DJ nights, live singers, acoustic music, bonfire evenings and themed parties. Enjoy unlimited selected drinks and snacks during designated 2–3-hour party sessions, as included in your getaway package.",
    photos: ["montage-party-landscape-native.webp", "card-music.webp", "card-fire.webp"],
  },
  {
    name: "Adventure & Activity Experiences",
    clip: "exp-adventure",
    headline: "Explore More. Try Something Different.",
    effect: "games",
    description: "Discover scenic trails, local sightseeing, outdoor adventures, recreational games and exciting group challenges. Every destination brings a new opportunity to step outside your routine.",
    photos: ["card-games.webp", "montage-hills-landscape-native.webp", "destination-pines-2x.webp"],
  },
  {
    name: "Social & Community Experiences",
    clip: "exp-social",
    headline: "Meet People. Find Your Tribe.",
    effect: "fire",
    description: "Come solo or with friends. Break the ice through interactive games, social meetups, networking sessions and shared experiences. Connect with founders, professionals, creators and travellers who love experiencing more.",
    photos: ["montage-camping-landscape-native.webp", "montage-coach-landscape.webp", "journey-summit.webp"],
  },
  {
    name: "Memory Experiences",
    clip: "exp-memory",
    headline: "Make Moments Worth Remembering.",
    effect: "stays",
    description: "Capture the laughter, landscapes, celebrations and little moments that make every getaway special through professional photography, travel videos and shared memories.",
    photos: ["journey-summit.webp", "destination-peaks-2x.webp", "montage-camping-portrait-native.webp"],
  },
];
const cards = document.querySelector('#cards');
const detail = document.querySelector('#detail');
const stage = document.querySelector('.experience-stage');
let experienceBackdrop = stage.querySelector('.experience-backdrop');
const experienceCaption = stage.querySelector('.experience-stage-caption');
const experienceCount = stage.querySelector('.experience-picker-count');
const experienceOpen = stage.querySelector('.experience-showcase-open');
let activeExperience = 0;
let experienceSelection = 0;

// The big background is the experience's looping clip (Pexels, free licence) straight away;
// its photo only appears on the small card. Reduced motion (or a missing clip) keeps the photo.
// Phones get the 720p file, larger screens 1080p; a clip only loads once that experience is shown.
const smallScreen = matchMedia('(max-width: 760px)');
// Sharp, large screens (1440p and up, not on data saver) get the 4K file for the clips that have one.
const uhdScreen = Math.max(screen.width, screen.height) * devicePixelRatio >= 2560 && !navigator.connection?.saveData;
const uhdClips = new Set(['exp-adventure', 'exp-music', 'film-mountain']);
const clipSource = clip => clip + (smallScreen.matches ? '' : uhdScreen && uhdClips.has(clip) ? '-4k' : '-hd') + '.mp4';   // phones 720p, larger screens 1080p, big sharp screens 4K
let filmVisible = false;
function makeBackdrop(index, preload = 'auto') {
  const {clip, photos} = experiences[index];
  if (!clip || reducedMotion.matches) {
    const image = new Image();
    image.className = 'experience-backdrop';
    image.alt = '';
    image.src = photos[0];
    return {element: image, ready: image.decode()};
  }
  const film = document.createElement('video');
  film.className = 'experience-backdrop';
  film.muted = true;
  film.setAttribute('muted', '');
  film.setAttribute('aria-hidden', 'true');
  Object.assign(film, {loop: true, playsInline: true, preload});
  const ready = new Promise((resolve, reject) => {
    film.addEventListener('loadeddata', resolve, {once: true});
    film.addEventListener('error', reject, {once: true});
  });
  film.src = clipSource(clip);
  return {element: film, ready};
}
function playBackdrop() {
  if (!(experienceBackdrop instanceof HTMLVideoElement)) return;
  if (filmVisible && !document.hidden) experienceBackdrop.play().catch(() => {});
  else experienceBackdrop.pause();
}
{ // swap the page's placeholder photo for the first experience's clip before anyone scrolls to it
  const {element} = makeBackdrop(0, 'none');
  experienceBackdrop.replaceWith(element);
  experienceBackdrop = element;
}
document.addEventListener('visibilitychange', playBackdrop);

const experienceButtons = experiences.map(({name, photos}, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'experience-picker-tile';
  button.setAttribute('aria-pressed', String(index === 0));
  const image = new Image();
  image.src = photos[0];
  image.alt = '';
  image.loading = 'lazy';
  const label = document.createElement('span');
  label.textContent = name;
  button.append(image, label);
  button.addEventListener('click', () => selectExperience(index));
  cards.append(button);
  return button;
});

async function selectExperience(index) {
  if (index === activeExperience) return;
  const selection = ++experienceSelection;
  activeExperience = index;
  const {name, headline} = experiences[index];
  const button = experienceButtons[index];
  const {element: image, ready} = makeBackdrop(index);

  for (const [position, tile] of experienceButtons.entries()) {
    tile.setAttribute('aria-pressed', String(position === index));
  }
  experienceCaption.querySelector('h3').textContent = name;
  experienceCaption.querySelector('p').textContent = headline;
  experienceCount.textContent = String(index + 1).padStart(2, '0') + ' / ' +
    String(experienceButtons.length).padStart(2, '0');
  const tileBounds = button.getBoundingClientRect();
  stage.style.setProperty('--experience-progress', ((index + 1) / experiences.length * 100) + '%');
  const railBounds = cards.getBoundingClientRect();
  const positions = experienceButtons.map(tile => tile.getBoundingClientRect());
  for (let offset = 0; offset < experienceButtons.length; offset++) {
    const tile = experienceButtons[(index + offset) % experienceButtons.length];
    tile.style.order = offset;
  }
  if (!reducedMotion.matches) {
    for (const [position, tile] of experienceButtons.entries()) {
      const before = positions[position];
      const after = tile.getBoundingClientRect();
      const delta = before.left - after.left;
      for (const animation of tile.getAnimations()) animation.cancel();
      if (before.right >= railBounds.left && before.left < railBounds.right &&
          after.right >= railBounds.left && after.left < railBounds.right) {
        tile.animate([{transform: 'translateX(' + delta + 'px)'}, {transform: 'translateX(0)'}],
          {duration: 900, easing: 'cubic-bezier(.3,.0,.15,1)'});
      } else if (after.left < railBounds.right) {
        tile.animate([{transform: 'translateX(70%)', opacity: 0}, {transform: 'translateX(0)', opacity: 1}],
          {duration: 900, easing: 'cubic-bezier(.3,.0,.15,1)'});
      }
    }
  }

  // Put a backdrop on screen: the first one for a pick sweeps out from its card, a later one just fades in.
  const showBackdrop = (element, sweep) => {
    for (const old of stage.querySelectorAll('.experience-backdrop.previous')) old.remove();
    const previous = experienceBackdrop;
    previous.classList.add('previous');
    stage.insertBefore(element, stage.querySelector('.experience-stage-inner'));
    experienceBackdrop = element;
    playBackdrop();
    if (reducedMotion.matches || !element.animate) {
      previous.remove();
      return;
    }
    let frames = [{opacity: 0}, {opacity: 1}];
    let timing = {duration: 700, easing: 'ease'};
    if (sweep) {
      const scene = stage.getBoundingClientRect();
      const tile = tileBounds.left >= railBounds.left && tileBounds.right <= railBounds.right
        ? tileBounds : button.getBoundingClientRect();
      const reveal = [
        tile.top - scene.top, scene.right - tile.right,
        scene.bottom - tile.bottom, tile.left - scene.left,
      ].map(value => Math.max(0, value) + 'px').join(' ');
      experienceCaption.animate([
        {opacity: 0, transform: 'translateY(18px)'},
        {opacity: 1, transform: 'translateY(0)'},
      ], {duration: 760, delay: 220, fill: 'backwards', easing: 'cubic-bezier(.2,.7,.2,1)'});
      frames = [
        {clipPath: 'inset(' + reveal + ' round 12px)', opacity: 0},
        {opacity: 1, offset: .45},
        {clipPath: 'inset(0)', opacity: 1},
      ];
      timing = {duration: 1200, easing: 'cubic-bezier(.33,.0,.15,1)'};
    }
    const motion = element.animate(frames, timing);
    motion.finished.then(() => previous.remove(), () => previous.remove());
  };

  // The clip can take a while on a slow connection, so the background changes with the text straight away
  // using this experience's photo; the clip takes over as soon as it has loaded.
  let photoShown = false;
  if (image instanceof HTMLVideoElement) {
    const photo = new Image();
    photo.className = 'experience-backdrop';
    photo.alt = '';
    photo.src = experiences[index].photos[0];
    try { await photo.decode(); } catch {}
    if (selection !== experienceSelection) { image.removeAttribute('src'); image.load(); return; }
    if (photo.naturalWidth && image.readyState < 2) { showBackdrop(photo, true); photoShown = true; }
  }

  try {
    await ready;
  } catch {
    return;
  }
  if (selection !== experienceSelection) {   // a newer pick won: stop this clip downloading
    if (image instanceof HTMLVideoElement) { image.removeAttribute('src'); image.load(); }
    return;
  }
  showBackdrop(image, !photoShown);
}

function stepExperience(direction) {
  selectExperience((activeExperience + direction + experiences.length) % experiences.length);
}

for (const button of stage.querySelectorAll('[data-experience-step]')) {
  button.addEventListener('click', () => stepExperience(Number(button.dataset.experienceStep)));
}
cards.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  stepExperience(event.key === 'ArrowRight' ? 1 : -1);
  experienceButtons[activeExperience].focus({preventScroll: true});
});
let experienceSwipe;
cards.addEventListener('touchstart', event => {
  experienceSwipe = event.touches.length === 1 ? event.touches[0] : undefined;
}, {passive: true});
cards.addEventListener('touchcancel', () => { experienceSwipe = undefined; });
cards.addEventListener('touchend', event => {
  if (!experienceSwipe) return;
  const {clientX, clientY} = event.changedTouches[0];
  const dx = clientX - experienceSwipe.clientX;
  const dy = clientY - experienceSwipe.clientY;
  experienceSwipe = undefined;
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.3) stepExperience(dx < 0 ? 1 : -1);
}, {passive: true});
experienceOpen.addEventListener('click', () => {
  const {name, headline, description, photos} = experiences[activeExperience];
  detail.querySelector('#detail-photo').src = photos[0];
  const detailFilm = detail.querySelector('#detail-film');
  const {clip} = experiences[activeExperience];
  detailFilm.hidden = !clip || reducedMotion.matches;
  detailFilm.classList.remove('is-on');
  if (!detailFilm.hidden) {
    detailFilm.poster = photos[0];
    detailFilm.src = clipSource(clip);
    detailFilm.play().catch(() => {});
  }
  detail.querySelector('#detail-category').textContent = name;
  detail.querySelector('#detail-title').textContent = headline;
  detail.querySelector('#detail-text').textContent = description;
  detail.querySelector('.experience-filmstrip').replaceChildren(...photos.map(source => {
    const frame = new Image();
    frame.src = source;
    frame.alt = '';
    return frame;
  }));
  detail.showModal();
});
detail.querySelector('#detail-film').addEventListener('playing', event => event.target.classList.add('is-on'));
detail.addEventListener('close', () => { detail.querySelector('#detail-film').pause(); experienceOpen.focus(); });

let experienceVisible = false;
let experienceRotation;
function syncExperienceRotation() {
  clearInterval(experienceRotation);
  if (!experienceVisible || document.hidden || reducedMotion.matches || detail.open ||
      stage.querySelector(':focus-visible') || experienceSwipe) return;
  experienceRotation = setInterval(() => stepExperience(1), 7000);
}

new IntersectionObserver(([entry]) => {
  experienceVisible = entry.isIntersecting;
  filmVisible = entry.isIntersecting;
  playBackdrop();
  syncExperienceRotation();
}).observe(stage);
stage.addEventListener('focusin', syncExperienceRotation);
stage.addEventListener('click', syncExperienceRotation);
stage.addEventListener('focusout', () => requestAnimationFrame(syncExperienceRotation));
cards.addEventListener('touchstart', syncExperienceRotation, {passive: true});
cards.addEventListener('touchend', syncExperienceRotation, {passive: true});
cards.addEventListener('touchcancel', syncExperienceRotation);
experienceOpen.addEventListener('click', syncExperienceRotation);
detail.addEventListener('close', syncExperienceRotation);
document.addEventListener('visibilitychange', syncExperienceRotation);
reducedMotion.addEventListener('change', syncExperienceRotation);


// Hero film: six short cinematic shots that crossfade into one another.
// Each shot loads only just before it is needed; phones get the 720p cut.
const heroSlides = [...document.querySelectorAll('.film-slide')];
const heroSmall = matchMedia('(max-width: 760px)');
let heroIndex = 0;
let heroTimer;
let filmInView = false;

const heroSource = slide => slide.dataset.clip + (heroSmall.matches ? '-m' : uhdScreen && uhdClips.has(slide.dataset.clip) ? '-4k' : '') + '.mp4';
function primeSlide(slide) {
  if (!slide.getAttribute('src')) { slide.src = heroSource(slide); slide.preload = 'auto'; slide.load(); }
}
primeSlide(heroSlides[0]);

function playSlide(slide) {
  primeSlide(slide);
  const attempt = slide.play();
  if (attempt) attempt.catch(() => {});
}

function nextShot() {
  const current = heroSlides[heroIndex];
  const nextIndex = (heroIndex + 1) % heroSlides.length;
  const next = heroSlides[nextIndex];
  primeSlide(next);
  if (next.readyState < 3) return;          // not buffered yet: hold this shot a little longer
  next.currentTime = 0;
  playSlide(next);
  next.classList.add('is-on');
  current.classList.remove('is-on');
  heroIndex = nextIndex;
  setTimeout(() => { if (!current.classList.contains('is-on')) current.pause(); }, 1700);
  primeSlide(heroSlides[(nextIndex + 1) % heroSlides.length]);
}

function startFilm() {
  stopFilm();
  if (!filmInView || main.hidden || joinDialog.open || document.hidden) {
    heroSlides[heroIndex].pause();
    return;
  }
  playSlide(heroSlides[heroIndex]);
  if (reducedMotion.matches) return;        // reduced motion: one calm shot, no cuts
  primeSlide(heroSlides[(heroIndex + 1) % heroSlides.length]);
  heroTimer = setInterval(nextShot, 5600);
}

function stopFilm() {
  clearInterval(heroTimer);
}
for (const slide of heroSlides) slide.loop = true;

reducedMotion.addEventListener('change', startFilm);
document.addEventListener('visibilitychange', startFilm);
new IntersectionObserver(([entry]) => {
  filmInView = entry.isIntersecting;
  startFilm();
}).observe(document.querySelector('#film'));

joinDialog.addEventListener('focusin', stopFilm);
joinDialog.addEventListener('close', startFilm);

const heroHeadlines = document.querySelector('.hero-headlines');
const headlineText = heroHeadlines?.querySelector('.hero-headline-current');
const headlineLines = heroHeadlines ? [...heroHeadlines.querySelectorAll('.hero-headline-reserve')].map(line => line.textContent) : [];

if (heroHeadlines && 'IntersectionObserver' in window) {
  let visible = false;
  let index = 0;
  let length = headlineLines[0].length;
  let phase = 'hold';
  let headlineTimer;

  function updateHeadline() {
    const line = headlineLines[index];
    headlineText.textContent = line.slice(0, length);
    heroHeadlines.classList.toggle('is-rotating', phase !== 'hold');
  }

  function advanceHeadline() {
    if (phase === 'hold') phase = 'clear';
    if (phase === 'clear') {
      length = Math.max(0, length - 3);
      if (!length) {
        index = (index + 1) % headlineLines.length;
        phase = 'type';
      }
    } else {
      length++;
      if (length === headlineLines[index].length) phase = 'hold';
    }
    updateHeadline();
    scheduleHeadline();
  }

  function scheduleHeadline() {
    clearTimeout(headlineTimer);
    if (!visible || main.hidden || document.hidden || reducedMotion.matches) return;
    const delay = phase === 'hold' ? Math.max(3000, headlineLines[index].length * 95) : phase === 'clear' ? 23 : 24;
    headlineTimer = setTimeout(advanceHeadline, delay);
  }

  function syncHeadlineMotion() {
    if (reducedMotion.matches) {
      index = 0;
      length = headlineLines[0].length;
      phase = 'hold';
      updateHeadline();
    }
    scheduleHeadline();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scheduleHeadline();
  }, { threshold: .15 }).observe(document.querySelector('#film'));
  document.addEventListener('visibilitychange', scheduleHeadline);
  reducedMotion.addEventListener('change', syncHeadlineMotion);
  syncHeadlineMotion();
}

const communityArc = document.querySelector('.community-arc');
const communityTrack = communityArc.querySelector('.community-track');
const communityCards = [...communityTrack.querySelectorAll('.community-card')];
let activeCommunity = 0;
let communityTouch;
let communityVisible = false;
let communityPaused = false;
let communityTimer;
const communityAutoplay = communityArc.querySelector('.community-autoplay');

function scheduleCommunity() {
  clearTimeout(communityTimer);
  communityAutoplay.hidden = reducedMotion.matches;
  const paused = !communityVisible || document.hidden || reducedMotion.matches ||
    communityPaused || communityTouch || communityArc.querySelector(':focus-visible');
  communityTrack.setAttribute('aria-live', paused ? 'polite' : 'off');
  if (!paused) communityTimer = setTimeout(() => {
    moveCommunity(1);
    scheduleCommunity();
  }, 2500);
}

function moveCommunity(direction) {
  const count = communityCards.length;
  activeCommunity = (activeCommunity + direction + count) % count;
  communityCards.forEach((card, index) => {
    let offset = (index - activeCommunity + count) % count;
    if (offset > count / 2) offset -= count;
    card.dataset.offset = Math.max(-3, Math.min(3, offset));
    card.setAttribute('aria-hidden', String(offset !== 0));
  });
}

for (const control of communityArc.querySelectorAll('[data-community-step]')) {
  control.addEventListener('click', () => {
    moveCommunity(Number(control.dataset.communityStep));
    scheduleCommunity();
  });
}
communityArc.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveCommunity(event.key === 'ArrowRight' ? 1 : -1);
});
communityTrack.addEventListener('touchstart', event => {
  communityTouch = event.touches.length === 1 ? event.touches[0] : undefined;
  scheduleCommunity();
}, { passive: true });
communityTrack.addEventListener('touchcancel', () => {
  communityTouch = undefined;
  scheduleCommunity();
});
communityTrack.addEventListener('touchend', event => {
  if (!communityTouch) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - communityTouch.clientX;
  const dy = end.clientY - communityTouch.clientY;
  communityTouch = undefined;
  if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.25) moveCommunity(dx < 0 ? 1 : -1);
  scheduleCommunity();
}, { passive: true });



if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    communityVisible = entry.isIntersecting;
    scheduleCommunity();
  }).observe(communityTrack);
  communityAutoplay.addEventListener('click', () => {
    communityPaused = !communityPaused;
    communityAutoplay.textContent = communityPaused ? 'Resume rotation' : 'Pause rotation';
    scheduleCommunity();
  });
  communityArc.addEventListener('focusin', scheduleCommunity);
  communityArc.addEventListener('focusout', () => requestAnimationFrame(scheduleCommunity));
  document.addEventListener('visibilitychange', scheduleCommunity);
  reducedMotion.addEventListener('change', scheduleCommunity);
  scheduleCommunity();
}

const sectionLinks = [...document.querySelectorAll('.slide-nav a')];
function highlightSection() {
  const active = sectionLinks.findLast(link =>
    document.querySelector(link.hash)?.getBoundingClientRect().top <= 125);
  for (const link of sectionLinks) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, { passive: true });
