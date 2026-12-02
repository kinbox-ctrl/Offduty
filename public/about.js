const aboutMotion = matchMedia('(prefers-reduced-motion: reduce)');
const aboutFilms = [...document.querySelectorAll('main video')];
const aboutVisibleFilms = new Set();

function syncAboutFilms() {
  for (const video of aboutFilms) {
    if (aboutMotion.matches || document.hidden || !aboutVisibleFilms.has(video)) video.pause();
    else video.play().catch(() => {});
  }
}

if ('IntersectionObserver' in window) {
  document.body.classList.add('has-reveals');
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    }
  }, {threshold: .08});
  for (const element of document.querySelectorAll('[data-reveal]')) revealObserver.observe(element);

  const filmObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) aboutVisibleFilms.add(target);
      else aboutVisibleFilms.delete(target);
    }
    syncAboutFilms();
  });
  for (const video of aboutFilms) {
    filmObserver.observe(video);
    video.addEventListener('playing', () => video.parentElement.classList.add('is-playing'));
  }
}
document.addEventListener('visibilitychange', syncAboutFilms);
aboutMotion.addEventListener('change', () => {
  if (aboutMotion.matches) {
    for (const video of aboutFilms) video.parentElement.classList.remove('is-playing');
  }
  syncAboutFilms();
});

const journey = document.querySelector('.about-journey');
const journeyButtons = [...journey.querySelectorAll('button')];
const journeyMobile = matchMedia('(max-width: 760px)');
let scrollFrame;
let manualJourneyUntil = 0;
function activateAboutStep(index) {
  journeyButtons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
}
journeyButtons.forEach((button, index) => button.addEventListener('click', () => {
  manualJourneyUntil = performance.now() + 2600;
  activateAboutStep(index);
}));

function updateAboutJourney() {
  scrollFrame = undefined;
  if (aboutMotion.matches || performance.now() < manualJourneyUntil) return;
  const bounds = journey.getBoundingClientRect();
  if (bounds.bottom < 0 || bounds.top > innerHeight) return;
  const anchor = innerHeight * .55;
  if (journeyMobile.matches) {
    let nearest = 0;
    let distance = Infinity;
    for (const [index, button] of journeyButtons.entries()) {
      const frame = button.getBoundingClientRect();
      const nextDistance = Math.abs(frame.top + frame.height / 2 - anchor);
      if (nextDistance < distance) {
        distance = nextDistance;
        nearest = index;
      }
    }
    activateAboutStep(nearest);
  } else {
    const progress = Math.max(0, Math.min(.999, (anchor - bounds.top) / bounds.height));
    activateAboutStep(Math.floor(progress * journeyButtons.length));
  }
}
window.addEventListener('scroll', () => {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateAboutJourney);
}, {passive:true});
updateAboutJourney();

const visionButtons = [...document.querySelectorAll('.about-vision-controls button')];
const visionFrames = [...document.querySelectorAll('.about-vision-frame')];
const visionCaption = document.querySelector('.about-vision-caption');
visionButtons.forEach((button, index) => button.addEventListener('click', () => {
  visionButtons.forEach((item, position) => item.setAttribute('aria-pressed', String(position === index)));
  visionFrames.forEach((frame, position) => frame.classList.toggle('is-active', position === index));
  visionCaption.textContent = button.dataset.caption;
}));
